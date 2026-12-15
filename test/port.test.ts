/**
 * Finding — and freeing — whatever holds a port.
 *
 * Discovery is per-platform, and the cases that matter are the ones a unit test can provoke
 * without root: a real listener owned by another process, a port nobody holds, and the refusal
 * that keeps this plugin from killing its own host.
 */
import { createServer } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'
import { claimPort, portBusy, portHolders } from '../src/home-hosted/port.js'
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

async function listen(port: number): Promise<void> {
  server = createServer().listen(port, '127.0.0.1')
  await new Promise<void>(resolve => server!.once('listening', () => resolve()))
}

describe('port holders', () => {
  it('reports the process listening on a port', async () => {
    await listen(4790)
    const lookup = await portHolders(4790)
    expect(lookup.failure).toBeNull()
    // This test process owns the listener, so it is the holder — proof the OS mapping is read,
    // not guessed from a port being non-zero.
    expect(lookup.holders.map(holder => holder.pid)).toContain(process.pid)
    expect(await portBusy(4790)).toBe(true)
  })

  it('reads a free port as free, and says so without inventing a holder', async () => {
    const lookup = await portHolders(4791)
    expect(lookup.failure).toBeNull()
    expect(lookup.holders).toEqual([])
    expect(await portBusy(4791)).toBe(false)
  })

  it('rejects something that is not a port', async () => {
    expect((await portHolders(0)).failure).toContain('not a port')
    expect((await portHolders(70_000)).failure).toContain('not a port')
  })
})

describe('claiming a port', () => {
  it('does nothing, successfully, when the port is already free', async () => {
    const result = await claimPort({ port: 4792, protect: [process.pid] })
    expect(result.ok).toBe(true)
    expect(result.stopped).toEqual([])
  })

  /**
   * The refusal that keeps this feature from ending the session it runs in: killing the dsh that
   * hosts the page would close the window the person is clicking in.
   */
  it('refuses to stop a protected process, and says which one', async () => {
    await listen(4793)
    const result = await claimPort({ port: 4793, protect: [process.pid] })
    expect(result.ok).toBe(false)
    expect(result.detail).toContain(String(process.pid))
    expect(result.stopped).toEqual([])
    // Still listening: a refusal must not have half-killed anything.
    expect(await portBusy(4793)).toBe(true)
  })
})
