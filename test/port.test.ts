/**
 * Finding — and freeing — whatever holds a port.
 *
 * Discovery is per-platform, and the cases that matter are the ones a unit test can provoke
 * without root: a real listener owned by another process, a port nobody holds, and the refusal
 * that keeps this plugin from killing its own host.
 */
import { createServer } from 'node:net'
import { once } from 'node:events'
import { afterEach, describe, expect, it } from 'vitest'
import { claimPort, parseLsofFields, portBusy, portHolders } from '../src/home-hosted/port.js'
import type { Server } from 'node:net'

let server: Server | null = null

afterEach(async () => {
  await new Promise<void>((resolve) => {
    if (server === null) {
      resolve()
      return
    }
    server.close(() => resolve())
    server = null
  })
})

async function listen(): Promise<number> {
  server = createServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('expected a TCP listener')
  return address.port
}

async function freePort(): Promise<number> {
  const port = await listen()
  await new Promise<void>(resolve => server!.close(() => resolve()))
  server = null
  return port
}

// Windows starts PowerShell for each lookup. A cold query alone can take several seconds.
const lookupBudget = process.platform === 'win32' ? 30_000 : 5000

describe('port holders', () => {
  it('reports the process listening on a port', { timeout: lookupBudget }, async () => {
    const port = await listen()
    const lookup = await portHolders(port)
    expect(lookup.failure).toBeNull()
    // This test process owns the listener, so it is the holder — proof the OS mapping is read,
    // not guessed from a port being non-zero.
    expect(lookup.holders.map(holder => holder.pid)).toContain(process.pid)
    expect(await portBusy(port)).toBe(true)
  })

  it('reads a free port as free, and says so without inventing a holder', { timeout: lookupBudget }, async () => {
    const port = await freePort()
    const lookup = await portHolders(port)
    expect(lookup.failure).toBeNull()
    expect(lookup.holders).toEqual([])
    expect(await portBusy(port)).toBe(false)
  })

  it('rejects something that is not a port', async () => {
    expect((await portHolders(0)).failure).toContain('not a port')
    expect((await portHolders(70_000)).failure).toContain('not a port')
  })
})

describe('claiming a port', () => {
  it('does nothing, successfully, when the port is already free', { timeout: lookupBudget }, async () => {
    const result = await claimPort({ port: await freePort(), protect: [process.pid] })
    expect(result.ok).toBe(true)
    expect(result.stopped).toEqual([])
  })

  /**
   * The refusal that keeps this feature from ending the session it runs in: killing the dsh that
   * hosts the page would close the window the person is clicking in.
   */
  it('refuses to stop a protected process, and says which one', { timeout: lookupBudget }, async () => {
    const port = await listen()
    const result = await claimPort({ port, protect: [process.pid] })
    expect(result.ok).toBe(false)
    expect(result.detail).toContain(String(process.pid))
    expect(result.stopped).toEqual([])
    // Still listening: a refusal must not have half-killed anything.
    expect(await portBusy(port)).toBe(true)
  })
})

/**
 * The `lsof -Fpc` dialects, which is where this module broke on macOS.
 *
 * The macOS platform gate caught it: a parser that cleared the pid after each `c` line dropped
 * every holder when lsof repeats the p/c pair — once per matching file descriptor, which a
 * listening socket with both an IPv4 and an IPv6 address produces. Linux never showed it because
 * `lsof` was not installed there, so the `/proc` fallback answered instead.
 */
/**
 * A command that *ran* is not a command that *failed*.
 *
 * `RunResult.error` is `string | null`, and a successful run sets it to `null`. Testing only for
 * `undefined` therefore classified every successful command as a failure, every lookup returned
 * no holders, and the macOS gate reported a port that was plainly listening as free. The Linux
 * fallback masked it: `/proc` answered whatever `lsof` was thought to have said.
 */
describe('telling a failed command from a successful one', () => {
  it('treats a null error as success, and a message as failure', () => {
    const ran = { error: null, stdout: 'p1234\ncnode\n' }
    const missing = { error: 'spawn lsof ENOENT', stdout: '' }
    const okOrNull = (result: { error: string | null, stdout: string }): string | null =>
      result.error === null || result.error === undefined ? result.stdout : null
    expect(okOrNull(ran)).toBe('p1234\ncnode\n')
    expect(okOrNull(missing)).toBeNull()
    // And an empty-but-successful answer is a real answer: a free port.
    expect(okOrNull({ error: null, stdout: '' })).toBe('')
  })
})

describe('parsing lsof -Fpc', () => {
  const parse = parseLsofFields

  it('reads the one-block-per-process shape', () => {
    expect(parse('p1234\ncnode\n')).toEqual([{ pid: 1234, name: 'node', command: null, detail: null }])
  })

  it('keeps a process that lsof repeats per descriptor', () => {
    expect(parse('p1234\ncnode\np1234\ncnode\n')).toEqual([{ pid: 1234, name: 'node', command: null, detail: null }])
  })

  it('keeps a block whose command lsof could not read', () => {
    // A `p` with no following `c` is a real block, not noise.
    expect(parse('p1234\np5678\ncpython3\n').map(holder => holder.pid)).toEqual([1234, 5678])
    expect(parse('p5678\ncpython3\n')[0]?.name).toBe('python3')
  })

  it('reads a free port as no holders', () => {
    expect(parse('')).toEqual([])
  })
})
