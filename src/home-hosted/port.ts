/**
 * Finding — and, on request, freeing — whatever holds a TCP port.
 *
 * The case this exists for: the panel will not start because `control port 3999 is already in use
 * — another home-hosted, or something else on this port`. The panel knows the holding pid and says
 * so in its own log, but that line never reaches the plugin: `up` exits non-zero and the caller
 * sees only the sentence. Without this module the only advice the page could give was "find it
 * yourself", which on Desktop means a terminal the person may not have.
 *
 * **Discovery is per-platform, because there is no portable answer.**
 * - Windows: `Get-NetTCPConnection -LocalPort n -State Listen` owns the mapping, and
 *   `Get-Process -Id` names it. `netstat -ano` is the fallback when the cmdlet is missing.
 * - POSIX: `lsof -nP -iTCP:n -sTCP:LISTEN` — one call for the pid *and* the program name.
 *   `/proc/net/tcp*` plus `/proc/*\/fd` is the fallback for a machine without lsof, which is
 *   common in containers.
 *
 * **Killing is deliberately narrow.** The panel's *own* supervisor and this plugin are never
 * targets: a stale panel process is a thing to stop through `down`, not to `kill -9`, and killing
 * the dsh that hosts the page would end the session the person is clicking in. Everything else
 * gets a graceful terminate first and a forced kill only if that failed.
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { run } from '../util/exec.js'

/** What is listening on a port, as the OS reports it. */
export interface PortHolder {
  pid: number
  /** The executable's name as the OS reports it, or `null` when it could not be read. */
  name: string | null
  /** The full command line when cheaply available (Windows), so the page can say *what* it is. */
  command: string | null
  /** The working directory or first path argument, when known. */
  detail: string | null
}

export interface PortLookup {
  /** The holders found. Empty means the port looked free — the caller has no conflict after all. */
  holders: PortHolder[]
  /** Why discovery produced nothing it trusts; `null` when the lookup itself succeeded. */
  failure: string | null
}

export interface PortControlDeps {
  port: number
  /**
   * Pids that must never be killed: this process, the plugin's own children, the panel's current
   * supervisor. Checked as a *refusal*, not a filter, so the page can explain rather than silently
   * skipping the only holder and reporting a mysterious port that is "still held".
   */
  protect?: readonly number[]
}

const LOOKUP_TIMEOUT_MS = 8000
const KILL_TIMEOUT_MS = 8000
/** How long the port has to read free after the kill, before we call it still held. */
const FREE_POLL_MS = 200
const FREE_POLL_ATTEMPTS = 15

/** `Get-NetTCPConnection`/`lsof` output is not always UTF-8; the pid is what matters. */
function numberOrNull(text: string | null | undefined): number | null {
  const trimmed = (text ?? '').trim()
  if (!/^\d+$/.test(trimmed))
    return null
  const value = Number(trimmed)
  return value > 0 && value <= 0x7FFF_FFFF ? value : null
}

async function execText(command: string, args: string[]): Promise<string | null> {
  try {
    const result = await run(command, args, { timeoutMs: LOOKUP_TIMEOUT_MS })
    /**
     * `run` reports a **missing binary** through `result.error`, not by throwing, so `stdout` is an
     * empty string for a command that never ran. Returning that as success is what made a machine
     * without `lsof` look like a machine with a free port: the lsof branch was taken, read an empty
     * list, and the `/proc` fallback never ran. A command that did not run is `null`.
     *
     * A tool that exits non-zero on "nothing found" is normal (`lsof` does exactly that), which is
     * why an exit code alone is not a failure here — only a spawn error is.
     */
    /**
     * `error` is `string | null` and a **successful** run sets it to `null`, not `undefined` — so
     * testing only for `undefined` marked every command as a failure and every lookup as "nothing
     * is listening". Both `null` and `undefined` mean the command ran.
     */
    return result.error === null || result.error === undefined ? result.stdout : null
  }
  catch {
    return null
  }
}

/** Windows: `Get-NetTCPConnection`, with `netstat -ano` as the fallback. */
async function holdersWindows(port: number): Promise<PortLookup> {
  const script = [
    `$conns = @(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue)`,
    'if ($conns.Count -eq 0) { exit 0 }',
    // pid|name|question-mark as a field separator, because a Windows path can hold any delimiter
    // a comma or a pipe cannot appear in a *name*, and the command line is last so it may.
    '$conns | ForEach-Object { $p = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; ',
    '  "PAIR|" + $_.OwningProcess + "|" + $(if ($p) { $p.ProcessName } else { "" }) + "|" + ',
    '  $(try { (Get-CimInstance Win32_Process -Filter ("ProcessId=" + $_.OwningProcess)).CommandLine } catch { "" }) }',
  ].join('\n')

  const out = await execText('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script])
  if (out !== null && out.includes('PAIR|')) {
    const holders: PortHolder[] = []
    for (const line of out.split(/\r?\n/)) {
      if (!line.startsWith('PAIR|'))
        continue
      const [, rawPid, name, command] = line.split('|')
      const pid = numberOrNull(rawPid)
      if (pid === null)
        continue
      holders.push({
        pid,
        name: (name ?? '').trim() || null,
        command: (command ?? '').trim() || null,
        detail: null,
      })
    }
    return { holders, failure: null }
  }

  // Fallback: `netstat -ano` prints `TCP  127.0.0.1:3999  0.0.0.0:0  LISTENING  1234`.
  const netstat = await execText('netstat', ['-ano'])
  if (netstat === null)
    return { holders: [], failure: 'neither Get-NetTCPConnection nor netstat answered' }
  const pattern = new RegExp(`:${port}\\s+\\S+\\s+LISTENING\\s+(\\d+)`, 'i')
  const holders: PortHolder[] = []
  for (const line of netstat.split(/\r?\n/)) {
    const match = pattern.exec(line)
    const pid = numberOrNull(match?.[1])
    if (pid !== null && !holders.some(holder => holder.pid === pid))
      holders.push({ pid, name: null, command: null, detail: null })
  }
  return { holders, failure: null }
}

/**
 * Parse `lsof -Fpc` output: one field per line, `p<pid>` then `c<command>`.
 *
 * The two are **not** reliably paired per block across implementations, and the macOS platform
 * gate caught exactly that: lsof repeats the pair once per matching file descriptor, and a block
 * can carry a `p` with no `c` at all when the command cannot be read. A parser that cleared the
 * pid after each `c` therefore dropped every holder on macOS, where a listening socket bound to
 * both an IPv4 and an IPv6 address produces two matches. Linux never showed it: `lsof` is often
 * absent there, so the `/proc` fallback answered instead.
 *
 * So a `p` starts a record and a later `c` fills in **that** record; nothing is cleared until the
 * next `p` arrives.
 */
export function parseLsofFields(out: string): PortHolder[] {
  const holders: PortHolder[] = []
  let current: PortHolder | null = null
  for (const raw of out.split('\n')) {
    const line = raw.trim()
    if (line.startsWith('p')) {
      const pid = numberOrNull(line.slice(1))
      current = pid === null || holders.some(holder => holder.pid === pid)
        ? null
        : { pid, name: null, command: null, detail: null }
      if (current !== null)
        holders.push(current)
    }
    else if (line.startsWith('c') && current !== null && current.name === null) {
      current.name = line.slice(1) || null
    }
  }
  return holders
}

/** POSIX: `lsof`, with `/proc` as the fallback. */
async function holdersPosix(port: number): Promise<PortLookup> {
  const out = await execText('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-Fpc'])
  if (out !== null) {
    // An empty answer is trustworthy only because `execText` already turned a spawn failure into
    // `null`: lsof exits 1 with no output for "no matching file", which is a free port.
    return { holders: parseLsofFields(out), failure: null }
  }

  // `/proc/net/tcp` lists listening sockets only as hex addresses; the owning socket then has to
  // be matched to a process through its fd table, which is only readable for our own processes.
  const inodes = new Set<string>()
  for (const file of ['/proc/net/tcp', '/proc/net/tcp6']) {
    let text: string
    try {
      text = fs.readFileSync(file, 'utf8')
    }
    catch {
      continue
    }
    for (const line of text.split('\n').slice(1)) {
      const fields = line.trim().split(/\s+/)
      // local_address, remote_address, state, …, inode; state 0A is LISTEN.
      if (fields.length < 10 || fields[3] !== '0A')
        continue
      if (Number.parseInt(fields[1]?.split(':')[1] ?? '', 16) === port)
        inodes.add(fields[9]!)
    }
  }
  if (inodes.size === 0)
    return { holders: [], failure: null }

  const holders: PortHolder[] = []
  let entries: string[]
  try {
    entries = fs.readdirSync('/proc')
  }
  catch {
    return { holders: [], failure: 'neither lsof nor /proc is available to inspect sockets' }
  }
  for (const entry of entries) {
    if (!/^\d+$/.test(entry))
      continue
    let fds: string[]
    try {
      fds = fs.readdirSync(path.join('/proc', entry, 'fd'))
    }
    catch {
      // Another user's process: unreadable, and therefore a holder we cannot attribute.
      continue
    }
    let owns = false
    for (const fd of fds) {
      let target: string
      try {
        target = fs.readlinkSync(path.join('/proc', entry, 'fd', fd))
      }
      catch {
        continue
      }
      const match = /^socket:\[(\d+)\]$/.exec(target)
      if (match !== null && inodes.has(match[1]!)) {
        owns = true
        break
      }
    }
    if (!owns)
      continue
    let name: string | null = null
    try {
      name = fs.readFileSync(path.join('/proc', entry, 'comm'), 'utf8').trim() || null
    }
    catch {
      name = null
    }
    holders.push({ pid: Number(entry), name, command: null, detail: null })
  }
  return { holders, failure: null }
}

/** Who is listening on `port`. Never throws: a failed lookup is reported, not raised. */
export async function portHolders(port: number): Promise<PortLookup> {
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    return { holders: [], failure: `"${String(port)}" is not a port number` }
  return process.platform === 'win32' ? await holdersWindows(port) : await holdersPosix(port)
}

/** Whether something is listening on `port` right now. */
export async function portBusy(port: number): Promise<boolean> {
  return (await portHolders(port)).holders.length > 0
}

function isAlive(pid: number): boolean {
  try {
    // Signal 0 asks "does this process exist" without touching it.
    process.kill(pid, 0)
    return true
  }
  catch (error) {
    // EPERM means it exists and is not ours to signal.
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

async function terminate(pid: number): Promise<void> {
  if (process.platform === 'win32')
    await execText('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Stop-Process -Id ${pid} -Force -ErrorAction SilentlyContinue`])
  else
    await execText('kill', ['-TERM', String(pid)])
}

async function forceKill(pid: number): Promise<void> {
  if (process.platform === 'win32')
    await execText('taskkill', ['/PID', String(pid), '/T', '/F'])
  else
    await execText('kill', ['-KILL', String(pid)])
}

const sleep = async (ms: number): Promise<void> => await new Promise(resolve => setTimeout(resolve, ms))

/**
 * Free `port` by stopping whatever holds it.
 *
 * Graceful first, forced only if the process survived — and never for a protected pid, which is
 * refused by name so the page can say why rather than leave the person with a port that is
 * "still held" for no visible reason. The answer is measured, not assumed: the port is re-read
 * after the kill, so a process that ignored the signal is reported as still holding it.
 */
export async function claimPort(deps: PortControlDeps): Promise<{ ok: boolean, detail: string, stopped: number[] }> {
  const { port } = deps
  const protect = new Set(deps.protect ?? [])
  const lookup = await portHolders(port)
  if (lookup.failure !== null)
    return { ok: false, detail: `the port could not be inspected: ${lookup.failure}`, stopped: [] }
  if (lookup.holders.length === 0)
    return { ok: true, detail: `nothing is listening on port ${String(port)} any more`, stopped: [] }

  const refused = lookup.holders.filter(holder => protect.has(holder.pid))
  if (refused.length > 0) {
    const names = refused.map(holder => `${holder.name ?? 'pid'} (${String(holder.pid)})`).join(', ')
    return {
      ok: false,
      detail: `port ${String(port)} is held by ${names}, which this plugin must not stop — it is this dsh or the panel itself`,
      stopped: [],
    }
  }

  const stopped: number[] = []
  for (const holder of lookup.holders) {
    await terminate(holder.pid)
    // Give it a moment to exit before escalating; a service that closes its socket cleanly on
    // SIGTERM should never be force-killed.
    for (let attempt = 0; attempt < 10 && isAlive(holder.pid); attempt++)
      await sleep(FREE_POLL_MS)
    if (isAlive(holder.pid))
      await forceKill(holder.pid)
    stopped.push(holder.pid)
  }

  for (let attempt = 0; attempt < FREE_POLL_ATTEMPTS; attempt++) {
    if (!(await portBusy(port))) {
      const what = lookup.holders.map(holder => holder.name ?? `pid ${String(holder.pid)}`).join(', ')
      return { ok: true, detail: `stopped ${what}; port ${String(port)} is free`, stopped }
    }
    await sleep(FREE_POLL_MS)
  }
  const remaining = await portHolders(port)
  const who = remaining.holders.map(holder => `${holder.name ?? 'pid'} (${String(holder.pid)})`).join(', ')
  return {
    ok: false,
    detail: `stopped ${stopped.length} process(es), but port ${String(port)} is still held${who.length > 0 ? ` by ${who}` : ' by an unattributable listener'}`,
    stopped,
  }
}
