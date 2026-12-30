/**
 * The credential this plugin presents to a panel: the machine's **shared account**, which every agent
 * and tool of this user signs in as. The panel's CLI makes it (`account shared`) and keeps it 0600 in
 * the panel's own state; this plugin only reads it, and asks for one when a person says so.
 *
 * Releases up to 0.12 minted an admin account of their own. One that still works is used, and never
 * made again. No credential here is ever sent to the browser.
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { errorMessage } from '../util/error.js'
import type { RunResult } from '../util/exec.js'
import { readJson, readText } from '../util/fsx.js'
import { canonicalPath } from './instances.js'
import { secretsFile, sharedCredentialFile } from './layout.js'

export type CliExecutor = (args: string[], env: Record<string, string | undefined>) => Promise<RunResult>

/** The account earlier releases minted for themselves. */
export const MANAGED_TOKEN_NAME = 'dsh-home-hosted'

/** The panel's id for the shared account. */
export const SHARED_ACCOUNT_ID = 'agents'

/** Accounts that belong to programs, so never the way in a locked-out person is given back. */
export const PROGRAM_ACCOUNT_IDS: readonly string[] = [MANAGED_TOKEN_NAME, SHARED_ACCOUNT_ID]

/** What it takes to install a server and publish it, as the panel's own default. Never `admin` — every agent gets these. */
export const SHARED_ACCOUNT_SCOPES = ['read', 'logs', 'lifecycle', 'config', 'proxy'] as const

/** A stable, unguessable file name for one state root's credential. */
export function tokenSlot(home: string, stateDir?: string): string {
  const slot = slotForPath(canonicalPath(home))
  if (stateDir && !fs.existsSync(storedTokenPath(stateDir, slot))) {
    const legacy = slotForPath(home)
    if (legacy !== slot && fs.existsSync(storedTokenPath(stateDir, legacy)))
      return legacy
  }
  return slot
}

function slotForPath(home: string): string {
  return createHash('sha256').update(path.resolve(home)).digest('hex').slice(0, 16)
}

export function storedTokenPath(stateDir: string, slot?: string): string {
  return slot === undefined
    ? path.join(stateDir, 'panel-token')
    : path.join(stateDir, 'panel-tokens', `${slot}.token`)
}

/** The credential an earlier release minted. Before 0.10.0 it was stored without its account id. */
export function readStoredToken(stateDir: string, slot?: string): string | null {
  const text = readText(storedTokenPath(stateDir, slot))?.trim()
  if (text === undefined || text.length === 0)
    return null
  return text.includes(':') ? text : `${MANAGED_TOKEN_NAME}:${text}`
}

/** Drop a refused one: presenting it on every poll counts towards the panel's lockout. */
export function forgetStoredToken(stateDir: string, slot?: string): void {
  fs.rmSync(storedTokenPath(stateDir, slot), { force: true })
}

/** `null` also for a link, or a file others can read: the CLI treats those as no credential too. */
export function readSharedToken(home: string): string | null {
  const file = sharedCredentialFile(home)
  const stat = fs.lstatSync(file, { throwIfNoEntry: false })
  if (stat === undefined || !stat.isFile() || (process.platform !== 'win32' && (stat.mode & 0o077) !== 0))
    return null
  const text = readText(file)?.trim() ?? ''
  return text.startsWith(`${SHARED_ACCOUNT_ID}:`) && /^\S+$/.test(text) ? text : null
}

/** Every credential held for one panel, in the order to try them; never one a person switched off. */
export function heldTokens(home: string, stateDir: string, slot?: string): string[] {
  return [readStoredToken(stateDir, slot), readSharedToken(home)]
    .filter(token => token !== null)
    .filter(token => accountRecord(home, accountOf(token))?.enabled !== false)
}

const accountOf = (token: string): string => token.slice(0, token.indexOf(':'))

interface SharedAccountRecord {
  enabled: boolean
  scopes: string[] | null
  workspaces: string[] | null
  /** The entries it is limited to, on a panel that has that limit. */
  servers: string[] | null
}

const strings = (value: unknown): string[] | null =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : null

function accountRecord(home: string, id: string): Record<string, unknown> | null {
  const accounts = readJson<{ accounts?: unknown }>(secretsFile(home))?.accounts
  return (Array.isArray(accounts) ? accounts : [])
    .find((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null && (entry as { id?: unknown }).id === id) ?? null
}

/** Changes when the panel's answer to this credential could: its account's secret, or being switched on. */
export function accountStamp(home: string, token: string): string {
  const record = accountRecord(home, accountOf(token))
  return JSON.stringify([record?.hash, record?.enabled, record?.updatedAt])
}

/** The shared account as the panel's secrets file declares it; `null` when there is none. */
export function sharedAccount(home: string): SharedAccountRecord | null {
  const record = accountRecord(home, SHARED_ACCOUNT_ID)
  return record === null ? null : { enabled: record.enabled !== false, scopes: strings(record.scopes), workspaces: strings(record.workspaces), servers: strings(record.servers) }
}

/** Whether this credential may add, change and remove entries. A person decides what the shared account may do. */
export function mayWriteEntries(home: string, token: string, workspace: string): boolean {
  if (!token.startsWith(`${SHARED_ACCOUNT_ID}:`))
    return true
  const account = sharedAccount(home)
  if (account === null)
    return true
  const scoped = account.scopes === null || account.scopes.includes('config') || account.scopes.includes('admin')
  return scoped && account.servers === null && (account.workspaces === null || account.workspaces.length === 0 || account.workspaces.includes(workspace))
}

export interface SharedAccountOptions {
  home: string
  exec: CliExecutor
  /** Replace a secret nobody here holds. It breaks every copy of the old one, so only a person asks. */
  rotate: boolean
}

export interface SharedAccountResult {
  token: string | null
  detail: string
}

/** One `account shared` call: its JSON document, or why there is none. */
async function runShared(options: SharedAccountOptions, flags: string[]): Promise<{ state?: string, failure: string }> {
  // `--home` is explicit, so a stray environment variable cannot redirect a credential write.
  const args = ['account', 'shared', ...flags, '--json', '--home', options.home]
  let result: RunResult
  try {
    result = await options.exec(args, { ...process.env, HHOSTED_HOME: options.home })
  }
  catch (error) {
    return { failure: errorMessage(error) }
  }
  const failure = result.error?.trim() || result.stderr.trim() || `exit ${String(result.code)}`
  if (result.code !== 0)
    return { failure }
  try {
    const state = (JSON.parse(result.stdout) as { state?: unknown } | null)?.state
    if (typeof state === 'string')
      return { state, failure }
  }
  catch {
    // Reported below: this CLI does not answer the way the command does.
  }
  return { failure: 'the CLI did not report the shared account' }
}

/** Every change runs after the previous one settled, so two clicks cannot rotate each other's secret away. */
let queue: Promise<unknown> = Promise.resolve()

/** Says this root has had a shared account: made once by itself, never again once a person removed it. */
function sharedSeenFile(stateDir: string, home: string): string {
  return path.join(stateDir, 'shared-account', tokenSlot(home))
}

/** Whether this profile ever saw a shared account on this root. */
export function sharedWasSeen(home: string, stateDir: string): boolean {
  return fs.existsSync(sharedSeenFile(stateDir, home)) || fs.existsSync(path.join(stateDir, 'shared-account', slotForPath(home)))
}

/** Whether the plugin may make the shared account unasked: there never was one, nor a credential of its own. */
export function mayCreateUnasked(home: string, stateDir: string): boolean {
  return !rememberShared(home, stateDir) && !sharedWasSeen(home, stateDir) && readStoredToken(stateDir) === null
}

/** Records the account while it is there to see, whoever made it. Returns whether it is. */
export function rememberShared(home: string, stateDir: string): boolean {
  if (sharedAccount(home) === null)
    return false
  const file = sharedSeenFile(stateDir, home)
  try {
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
      fs.writeFileSync(file, '')
    }
  }
  catch {
    // Costs at most one account made again after its removal; never the read that noticed it.
  }
  return true
}

/**
 * Make the shared account usable: the first start of this plugin's own panel, the page's button, or a
 * call that chose another panel's API. Never from a read, a poll or a tool's retry.
 */
export async function setUpSharedAccount(options: SharedAccountOptions): Promise<SharedAccountResult> {
  const next = queue.then(async () => await setUp(options))
  queue = next.catch(() => undefined)
  return await next
}

async function setUp(options: SharedAccountOptions): Promise<SharedAccountResult> {
  const found = await runShared(options, [])
  if (found.state === undefined)
    return { token: null, detail: `could not read the shared account: ${found.failure}. It needs a home-hosted release with \`account shared\`; update home-hosted if yours has none` }

  let detail = 'using the shared agent account'
  if (found.state === 'none') {
    const created = await runShared(options, ['--create', '--yes', '--scope', SHARED_ACCOUNT_SCOPES.join(',')])
    if (created.state !== 'ready')
      return { token: null, detail: `could not create the shared account: ${created.failure}` }
    detail = `created the shared agent account (${SHARED_ACCOUNT_SCOPES.join(', ')})`
  }
  else if (found.state === 'unheld' || found.state === 'stale') {
    if (!options.rotate)
      return { token: null, detail: `the "${SHARED_ACCOUNT_ID}" account exists, but its current secret is not kept on this machine; \`home-hosted account shared --rotate\` replaces it` }
    const rotated = await runShared(options, ['--rotate', '--yes'])
    if (rotated.state !== 'ready')
      return { token: null, detail: `could not replace the shared account's secret: ${rotated.failure}` }
    detail = 'replaced the shared agent account\'s secret; copies of the old one no longer work'
  }
  else if (found.state !== 'ready') {
    return { token: null, detail: `the "${SHARED_ACCOUNT_ID}" account is ${found.state}; enable it in the panel's Accounts first` }
  }

  const token = readSharedToken(options.home)
  return token === null
    ? { token: null, detail: `the shared account is ready, but ${sharedCredentialFile(options.home)} could not be read` }
    : { token, detail }
}
