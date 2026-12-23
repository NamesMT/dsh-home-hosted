import http from 'node:http'
import type { AddressInfo } from 'node:net'
import os from 'node:os'
import process from 'node:process'
import { afterEach, describe, expect, it } from 'vitest'
import { answersForHome, homeFingerprint } from '../src/home-hosted/runtime.js'
import type { PanelRuntime } from '../src/home-hosted/runtime.js'

const servers: http.Server[] = []
afterEach(() => {
  for (const server of servers.splice(0))
    server.close()
})

const HOME = os.tmpdir()
const LAN = Object.values(os.networkInterfaces()).flatMap(list => list ?? []).find(entry => entry.family === 'IPv4' && !entry.internal)?.address

/** A listener with this health document, and the record a panel started `ago` ms back would leave. */
async function listener(host: string, health: object, ago = 60_000): Promise<PanelRuntime> {
  const server = http.createServer((_request, response) => response.end(JSON.stringify(health)))
  servers.push(server)
  await new Promise<void>(resolve => server.listen(0, host, () => resolve()))
  const { port } = server.address() as AddressInfo
  return { version: '0.24.9', pid: process.pid, startedAt: Date.now() - ago, url: `http://${host}:${port}`, port }
}

describe('whether a listener is this root\'s panel', () => {
  it('goes by the root it names', async () => {
    expect(await answersForHome(HOME, await listener('127.0.0.1', { home: homeFingerprint(HOME) }))).toBe(true)
    expect(await answersForHome(HOME, await listener('127.0.0.1', { home: 'another' }))).toBe(false)
  })

  it('does not trust a loopback listener that names none', async () => {
    expect(await answersForHome(HOME, await listener('127.0.0.1', { uptimeMs: 60_000 }))).toBe(false)
  })

  it.skipIf(LAN === undefined)('takes an older panel on a LAN address alone by its start time', async () => {
    expect(await answersForHome(HOME, await listener(LAN!, { uptimeMs: 61_000 }))).toBe(true)
    expect(await answersForHome(HOME, await listener(LAN!, { uptimeMs: 600_000 }))).toBe(false)
    expect(await answersForHome(HOME, await listener(LAN!, {}))).toBe(false)
    expect(await answersForHome(HOME, await listener(LAN!, { home: 'another', uptimeMs: 60_000 }))).toBe(false)
  })
})
