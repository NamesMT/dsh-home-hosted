import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'
import { PanelClient, PanelError, probeToken } from '../src/home-hosted/panel.js'
import { startStubPanel } from './helpers/stub-panel.js'
import type { StubPanel } from './helpers/stub-panel.js'

const panels: StubPanel[] = []
const extra: http.Server[] = []

afterEach(async () => {
  while (panels.length > 0)
    await panels.pop()!.stop()
  while (extra.length > 0) {
    const server = extra.pop()!
    await new Promise<void>(resolve => server.close(() => resolve()))
  }
})

async function stub(options?: { token?: string, acceptAnyToken?: boolean }): Promise<StubPanel> {
  const panel = await startStubPanel(options)
  panels.push(panel)
  return panel
}

async function listenPlain(body: string, contentType = 'text/plain'): Promise<string> {
  const server = http.createServer((_request, response) => {
    response.writeHead(200, { 'content-type': contentType })
    response.end(body)
  })
  extra.push(server)
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
  const address = server.address() as AddressInfo
  return `http://127.0.0.1:${address.port}`
}

describe('panel client', () => {
  it('projects only matches in allowed workspaces and distinguishes malformed inventories', async () => {
    const servers = [{ id: 'web', status: 'running', config: { command: 'private' }, restartRequired: true }, { id: 'db' }]
    const state = { workspaces: ['prod', 'hidden', 'media'].map(id => ({ id, servers, configError: id === 'media' ? null : 'private details' })) }
    const client = new PanelClient({ baseUrl: await listenPlain(JSON.stringify(state), 'application/json'), token: 'test' })
    expect(await client.findServer('web', ['media', 'prod'])).toEqual({ incompleteWorkspaces: ['prod'], matches: [
      { workspaceId: 'prod', status: 'running', restartRequired: true },
      { workspaceId: 'media', status: 'running', restartRequired: true },
    ] })
    expect(await client.findServer('missing', null)).toEqual({ matches: [], incompleteWorkspaces: ['prod', 'hidden'] })
    const broken = new PanelClient({ baseUrl: await listenPlain('{}', 'application/json'), token: 'test' })
    await expect(broken.findServer('web', null)).rejects.toThrow('inventory')
  })

  it('rejects blank inventory identities and an empty list caused by a configuration error', async () => {
    const client = async (body: object) => new PanelClient({ baseUrl: await listenPlain(JSON.stringify(body), 'application/json'), token: 'test' })
    for (const workspace of [{ id: ' ', servers: [] }, { id: 'dev', servers: [{ id: '' }] }])
      await expect((await client({ workspaces: [workspace] })).findServer('web', null)).rejects.toThrow('inventory')
    const invalid = await client({ servers: [], fileError: 'broken workspace' })
    await expect(invalid.listServers()).rejects.toMatchObject({ code: 'CONFIG_UNREADABLE' })
  })

  it('reads, creates, patches, acts on and deletes entries', async () => {
    const panel = await stub({ token: 'secret' })
    const client = new PanelClient({ baseUrl: panel.url, token: 'acct:secret' })

    expect(await client.listServers()).toEqual([])

    const created = await client.createServer({ id: 'dsh', command: 'dsh', args: ['web'] })
    expect(created.id).toBe('dsh')
    // POST and PATCH answer the stored entry *flat* — no `config` wrapper — while
    // GET answers a view. Reading a flat entry as a view left `config` undefined
    // and reported a status the panel never sent.
    expect(created.config).toBeDefined()
    expect(created.config.command).toBe('dsh')
    expect(created.config.args).toEqual(['web'])
    expect(created.status).toBe('unknown')
    expect(created.pid).toBeNull()

    const patched = await client.updateServer('dsh', { onPortConflict: 'kill', stop: { killPortHolders: true } })
    expect(patched.config).toBeDefined()
    expect(patched.config.onPortConflict).toBe('kill')
    expect(patched.config.stop).toEqual({ killPortHolders: true })
    // The id is the entry's, and the flat shape must not leak it into the config.
    expect(patched.id).toBe('dsh')
    expect((patched.config as Record<string, unknown>).id).toBeUndefined()

    await client.lifecycle('dsh', 'start')
    expect((await client.getServer('dsh')).status).toBe('running')
    await client.lifecycle('dsh', 'stop')
    expect((await client.getServer('dsh')).status).toBe('stopped')
    await client.lifecycle('dsh', 'restart')
    await client.freePort('dsh')

    await client.deleteServer('dsh')
    expect(await client.listServers()).toEqual([])

    // Every call after /healthz carried the bearer token.
    expect(panel.requests.filter(entry => entry.path !== '/healthz').every(entry => entry.authorized)).toBe(true)
  })

  it('maps an auth failure to AUTH_REQUIRED with its status', async () => {
    const panel = await stub({ token: 'secret' })
    const client = new PanelClient({ baseUrl: panel.url, token: 'acct:wrong' })
    await expect(client.listServers()).rejects.toMatchObject({ code: 'AUTH_REQUIRED', status: 401 })
  })

  it('maps an unknown entry to UNKNOWN_SERVER', async () => {
    const panel = await stub({ token: 'secret' })
    const client = new PanelClient({ baseUrl: panel.url, token: 'acct:secret' })
    await expect(client.getServer('nope')).rejects.toMatchObject({ code: 'UNKNOWN_SERVER', status: 404 })
  })

  it('reports an unreachable panel as PANEL_UNREACHABLE', async () => {
    const client = new PanelClient({ baseUrl: 'http://127.0.0.1:1', token: 'acct:secret', timeoutMs: 1000 })
    const error = await client.listServers().catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(PanelError)
    expect((error as PanelError).code).toBe('PANEL_UNREACHABLE')
  })

  it('refuses a non-JSON body instead of returning nonsense', async () => {
    const url = await listenPlain('<html>login</html>')
    const client = new PanelClient({ baseUrl: url, token: 'acct:secret', timeoutMs: 2000 })
    await expect(client.listServers()).rejects.toMatchObject({ code: 'PANEL_BAD_RESPONSE', status: 200 })
  })

  it('keeps the panel\'s own reason when an action fails', async () => {
    // home-hosted answers a failed start/stop/restart with `{ ok: false, error }`
    // on a 409 (src/helpers/action-result.ts). Without the fallback the page shows
    // `the panel answered 409` and the reason a person needs is gone.
    const server = http.createServer((_request, response) => {
      response.writeHead(409, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ ok: false, error: 'server "gitea" is disabled' }))
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    const address = server.address() as AddressInfo
    const client = new PanelClient({ baseUrl: `http://127.0.0.1:${address.port}`, token: 'acct:secret', timeoutMs: 2000 })

    await expect(client.lifecycle('gitea', 'start')).rejects.toMatchObject({
      message: 'server "gitea" is disabled',
      status: 409,
    })
  })

  /**
   * The panel names a server's workspace `workspaceId`; the plugin's view calls it
   * `workspace`. A live panel is the only place that spelling shows up, so it is
   * pinned against a raw payload rather than through the stub.
   */
  it('maps the panel\'s workspaceId onto the view and sends the workspace', async () => {
    const seen: string[] = []
    let withWorkspaceId = true
    const server = http.createServer((request, response) => {
      seen.push(request.url ?? '')
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({
        servers: [{
          id: 'worker',
          ...(withWorkspaceId ? { workspaceId: 'alpha' } : {}),
          status: 'running',
          pid: 12,
          history: { events: Array.from({ length: 6 }, (_, ts) => ({ ts, type: 'start', actor: 'agent', via: 'cli', client: 'private label', account: 'private account', detail: 'private args' })) },
          url: null,
          config: { id: 'worker', command: 'node' },
        }],
      }))
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

    const client = new PanelClient({ baseUrl: url, token: 'acct:secret', workspace: 'default' })
    const servers = await client.listServers('alpha')

    expect(servers[0]?.workspace).toBe('alpha')
    expect(servers[0]?.status).toBe('running')
    expect(servers[0]?.recentEvents?.map(event => event.ts)).toEqual([5, 4, 3, 2, 1])
    expect(servers[0]?.recentEvents?.[0]).toMatchObject({ actor: 'agent', via: 'cli' })
    expect(JSON.stringify(servers)).not.toContain('private ')
    expect(seen[0]).toBe('/api/servers?workspace=alpha')

    // A payload with no workspace at all falls back to the client's own.
    withWorkspaceId = false
    const fallback = new PanelClient({ baseUrl: url, token: 'acct:secret', workspace: 'alpha' })
    expect((await fallback.listServers())[0]?.workspace).toBe('alpha')
  })

  /**
   * A write answers the stored entry flat, and a read answers a view. The client
   * decides which it was given rather than assuming, so both raw bodies are pinned
   * here — one panel generation sends each, and a future one may send either.
   *
   * `serverSchema` rejects undeclared keys and declares no `config`, so a stored
   * entry can never be mistaken for a view: the presence of `config` is the whole
   * discriminator.
   */
  it('reads a flat stored entry and a nested view from the same write call', async () => {
    let flat = true
    const server = http.createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({
        server: flat
          // What `addServer`/`updateServer` return: the committed entry, flat.
          ? { id: 'worker', command: 'node', args: ['x.js'], port: 4000, autostart: true }
          // A view, for a panel that answers one: the same entry under `config`.
          : { id: 'worker', workspaceId: 'alpha', status: 'running', pid: 7, url: null, config: { id: 'worker', command: 'node' } },
      }))
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

    const client = new PanelClient({ baseUrl: url, token: 'acct:secret', workspace: 'default' })

    const stored = await client.updateServer('worker', { autostart: true })
    expect(stored.id).toBe('worker')
    expect(stored.config).toEqual({ command: 'node', args: ['x.js'], port: 4000, autostart: true })
    // The flat entry's own id is the view's id, not a field inside the config.
    expect((stored.config as Record<string, unknown>).id).toBeUndefined()
    // No live state was sent, so none is invented.
    expect(stored.status).toBe('unknown')
    expect(stored.pid).toBeNull()
    expect(stored.workspace).toBe('default')

    flat = false
    const view = await client.updateServer('worker', { autostart: true })
    expect(view.config).toEqual({ id: 'worker', command: 'node' })
    expect(view.status).toBe('running')
    expect(view.workspace).toBe('alpha')
  })
})

describe('token probes', () => {
  it('tells a refusal from a panel that never answered', async () => {
    const panel = await stub({ token: 'secret' })
    expect(await probeToken(panel.url, 'acct:secret')).toBe('ok')
    expect(await probeToken(panel.url, 'acct:wrong')).toBe('refused')
    // No listener on this port: a failure to ask is not a refusal.
    expect(await probeToken('http://127.0.0.1:1', 'acct:secret', 1000)).toBe('unreachable')
  })

  it('does not take an anonymous answer for a proof while authentication is off', async () => {
    const server = http.createServer((request, response) => {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify(request.url === '/api/auth/session' ? { authenticated: false, credential: { kind: 'local' } } : { servers: [] }))
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    expect(await probeToken(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, 'agents:disabled')).toBe('refused')
  })

  it('says who can widen an account the panel only limits', async () => {
    const server = http.createServer((_request, response) => {
      response.writeHead(403, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ message: 'needs config', code: 'TOKEN_SCOPE' }))
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    await expect(new PanelClient({ baseUrl: url, token: 'agents:secret' }).listServers()).rejects.toThrow(/needs config.*owner decides/)
  })

  it('tells the panel which program asks', async () => {
    let label: string | string[] | undefined
    const server = http.createServer((request, response) => {
      label = request.headers['x-home-hosted-client']
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end('{"servers":[]}')
    })
    extra.push(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    await new PanelClient({ baseUrl: url, token: 'agents:secret' }).listServers()
    expect(label).toBe('dsh')
  })

  // The panel's API never redirects, so one that does is not followed: the next stop is not a panel.
  it('does not leak the panel token across a cross-origin redirect', async () => {
    let hits = 0
    let received: string | null | undefined
    const sink = http.createServer((request, response) => {
      hits += 1
      received = request.headers.authorization ?? null
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end('{"servers":[]}')
    })
    extra.push(sink)
    await new Promise<void>(resolve => sink.listen(0, '127.0.0.1', () => resolve()))
    const sinkPort = (sink.address() as AddressInfo).port

    const redirector = http.createServer((_request, response) => {
      response.writeHead(302, { location: `http://127.0.0.1:${sinkPort}/elsewhere` })
      response.end()
    })
    extra.push(redirector)
    await new Promise<void>(resolve => redirector.listen(0, '127.0.0.1', () => resolve()))
    const redirectorPort = (redirector.address() as AddressInfo).port

    const client = new PanelClient({ baseUrl: `http://127.0.0.1:${redirectorPort}`, token: 'secret-token' })
    await expect(client.listServers()).rejects.toMatchObject({ code: 'PANEL_UNREACHABLE' })
    expect(hits).toBe(0)
    expect(received).toBeUndefined()
  })
})
