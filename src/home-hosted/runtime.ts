/**
 * Facts about the running home-hosted panel, read from the `run.json` it writes
 * at startup. Its token field is deliberately never read: the plugin
 * authenticates with its own enrolled API token instead.
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import process from 'node:process'
import { readJson } from '../util/fsx.js'
import { runFile } from './layout.js'

export interface PanelRuntime {
  version: string
  pid: number
  startedAt?: number
  url: string
  probeUrl?: string
  protocol?: string
  port: number
  bindHost?: string
  projectDir?: string
  dataRoot?: string
  configPath?: string
  logFile?: string
}

export function readRuntime(home: string): PanelRuntime | null {
  const raw = readJson<Record<string, unknown>>(runFile(home))
  if (raw === null)
    return null
  const url = typeof raw.url === 'string' ? raw.url : null
  const pid = typeof raw.pid === 'number' ? raw.pid : null
  if (url === null || pid === null)
    return null
  return {
    version: typeof raw.version === 'string' ? raw.version : 'unknown',
    pid,
    startedAt: typeof raw.startedAt === 'number' ? raw.startedAt : undefined,
    url: url.replace(/\/+$/, ''),
    probeUrl: typeof raw.probeUrl === 'string' ? raw.probeUrl : undefined,
    protocol: typeof raw.protocol === 'string' ? raw.protocol : undefined,
    port: typeof raw.port === 'number' ? raw.port : 0,
    bindHost: typeof raw.bindHost === 'string' ? raw.bindHost : undefined,
    projectDir: typeof raw.projectDir === 'string' ? raw.projectDir : undefined,
    dataRoot: typeof raw.dataRoot === 'string' ? raw.dataRoot : undefined,
    configPath: typeof raw.configPath === 'string' ? raw.configPath : undefined,
    logFile: typeof raw.logFile === 'string' ? raw.logFile : undefined,
  }
}

/**
 * Whether a pid still exists. Signal 0 is only a probe, so `EPERM` means the
 * process is there and we simply may not signal it — reading that as "dead"
 * would make a panel owned by another account look stopped, and offer to start
 * a second one over it. home-hosted's own runtime probe agrees.
 */
export function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  }
  catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

const HEALTH_TIMEOUT_MS = 2000

/**
 * What `/healthz` said at each address during one status refresh. Made by that refresh and passed
 * down its reads, never stored: an action, or another refresh, has to ask the panel itself.
 */
export type HealthReads = Map<string, Promise<string | null>>

/**
 * Ask the panel's public health route whether it is answering. Uses the raw
 * http/https modules so a self-signed TLS pair answers too.
 */
export async function probePanel(url: string, reads?: HealthReads): Promise<boolean> {
  return await healthBody(url, reads) !== null
}

/** Where a credential may go: the loopback address when the panel names one, never its LAN address. */
export function credentialOrigin(runtime: PanelRuntime): string {
  return (runtime.probeUrl ?? runtime.url).replace(/\/+$/, '')
}

/** The name a panel gives its state root on `/healthz`, to a caller on this machine. */
export function homeFingerprint(home: string): string {
  let resolved = home
  try {
    resolved = fs.realpathSync(home)
  }
  catch {
    // A root that is not there yet names no panel.
  }
  return createHash('sha256').update(resolved).digest('hex').slice(0, 16)
}

/**
 * Whether `run.json` still describes the panel of this root: its process is alive and the listener
 * names the same root. Asked without a credential, before one is sent, because a record outlives its
 * panel and another program can take the port.
 */
export async function answersForHome(home: string, runtime: PanelRuntime, reads?: HealthReads): Promise<boolean> {
  if (!pidAlive(runtime.pid))
    return false
  const origin = credentialOrigin(runtime)
  const body = await healthBody(origin, reads)
  try {
    const health = JSON.parse(body ?? 'null') as { home?: unknown, uptimeMs?: unknown } | null
    if (health?.home !== undefined)
      return health.home === homeFingerprint(home)
    return !isLoopbackOrigin(origin) && startedWhenRecorded(health?.uptimeMs, runtime)
  }
  catch {
    return false
  }
}

function isLoopbackOrigin(origin: string): boolean {
  return /^(?:127\.|localhost$|\[::1\]$)/.test(new URL(origin).hostname)
}

/**
 * Releases up to 0.24 name their root to a loopback caller only, so one bound to a LAN address alone
 * never does. Its uptime still has to match the start `run.json` recorded, which no other program's
 * would.
 */
function startedWhenRecorded(uptimeMs: unknown, runtime: PanelRuntime): boolean {
  return typeof uptimeMs === 'number' && runtime.startedAt !== undefined
    && Math.abs(Date.now() - uptimeMs - runtime.startedAt) < 30_000
}

/** What `/healthz` answered, or `null` when nothing did. */
function healthBody(url: string, reads?: HealthReads): Promise<string | null> {
  const target = `${url.replace(/\/+$/, '')}/healthz`
  const known = reads?.get(target)
  if (known !== undefined)
    return known
  // Silence is not kept: one lost request must not show a running panel as down.
  const asked = askHealth(target).then((body) => {
    if (body === null)
      reads?.delete(target)
    return body
  })
  reads?.set(target, asked)
  return asked
}

async function askHealth(target: string): Promise<string | null> {
  return await new Promise<string | null>((resolve) => {
    let settled = false
    const done = (value: string | null): void => {
      if (settled)
        return
      settled = true
      resolve(value)
    }

    let parsed: URL
    try {
      parsed = new URL(target)
    }
    catch {
      done(null)
      return
    }

    const transport = parsed.protocol === 'https:' ? https : http
    const request = transport.get(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: `${parsed.pathname}${parsed.search}`,
        timeout: HEALTH_TIMEOUT_MS,
        rejectUnauthorized: false,
      },
      (response) => {
        let body = ''
        response.setEncoding('utf8')
        response.on('data', (chunk: string) => { body = body.length < 65_536 ? body + chunk : body })
        response.on('end', () => done(body))
        // Cut off part-way: it answered, but said nothing usable.
        response.on('close', () => done(''))
      },
    )
    request.on('timeout', () => {
      request.destroy()
      done(null)
    })
    request.on('error', () => done(null))
  })
}
