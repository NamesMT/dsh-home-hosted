/**
 * A stand-in for the home-hosted panel: the real routes and envelope, a real
 * HTTP listener on an ephemeral loopback port (never a fixed one), and a
 * request log so a test can assert what was actually sent.
 */
import http from 'node:http'
import type { AddressInfo } from 'node:net'

export interface StubServerRecord {
  id: string
  /** The workspace it belongs to; omitted means the default one. */
  workspace?: string
  status?: string
  pid?: number | null
  panelStopAction?: string
  restartRequired?: boolean
  url?: string | null
  config: Record<string, unknown>
}

export interface StubWorkspaceRecord {
  id: string
  configError?: string
  label?: string
}

export interface RecordedRequest {
  method: string
  /** The path, without the query string. */
  path: string
  /** The raw query string, `''` when there was none. */
  query: string
  /** The `?workspace=` a call named, or null when it named none. */
  workspace: string | null
  body: unknown
  authorized: boolean
}

export interface StubPanel {
  url: string
  /** The state root it answers for on `/healthz`, as a fingerprint. */
  home: string
  /** The one token the panel accepts; assignable so a test can rotate it. */
  token: string
  servers: StubServerRecord[]
  /** Extra workspaces the registry lists; servers imply their own. */
  workspaces: StubWorkspaceRecord[]
  requests: RecordedRequest[]
  /** How many of the next `/healthz` requests are cut off without an answer. */
  dropHealth: number
  stop: () => Promise<void>
}

const DEFAULT_WORKSPACE = 'default'

const workspaceOf = (record: StubServerRecord): string => record.workspace ?? DEFAULT_WORKSPACE

function view(record: StubServerRecord) {
  return {
    id: record.id,
    workspace: workspaceOf(record),
    status: record.status ?? 'stopped',
    pid: record.pid ?? null,
    panelStopAction: record.panelStopAction,
    restartRequired: record.restartRequired,
    url: record.url ?? null,
    config: record.config,
  }
}

/**
 * A `POST`/`PATCH` answer, as the real panel sends it: the stored entry itself,
 * flat. It is deliberately not `view()` — GET nests the entry under `config`
 * while these two do not, and only exercising both shapes catches a client that
 * assumes one of them.
 */
function stored(record: StubServerRecord) {
  return { ...record.config, id: record.id, workspaceId: workspaceOf(record) }
}

export async function startStubPanel(options: { token?: string, acceptAnyToken?: boolean, failCreate?: boolean, workspaces?: StubWorkspaceRecord[] } = {}): Promise<StubPanel> {
  // A holder, not a local: a test rotates the token on the returned object and
  // the listener starts accepting the new one without a restart.
  const state = { token: options.token ?? 'stub-panel-token', home: '', dropHealth: 0 }
  const acceptAny = options.acceptAnyToken === true
  const servers: StubServerRecord[] = []
  const workspaces: StubWorkspaceRecord[] = options.workspaces ?? []
  const requests: RecordedRequest[] = []

  const server = http.createServer((request, response) => {
    const chunks: Buffer[] = []
    request.on('data', chunk => chunks.push(chunk as Buffer))
    request.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      let body: unknown
      try {
        body = raw.length > 0 ? JSON.parse(raw) : undefined
      }
      catch {
        body = raw
      }

      const authorization = request.headers.authorization ?? ''
      // The panel's own rule (`accountFromBearer`): a bearer value splits on the **first colon**
      // into an account id and its secret, and one without a colon is refused.
      const bearer = /^Bearer\s+(.+)$/.exec(authorization)?.[1] ?? null
      const colon = bearer === null ? -1 : bearer.indexOf(':')
      const credential = bearer !== null && colon > 0 && colon < bearer.length - 1
        ? { id: bearer.slice(0, colon), secret: bearer.slice(colon + 1) }
        : null
      const authorized = acceptAny
        ? credential !== null
        : credential !== null && credential.secret === state.token
      const url = new URL(request.url ?? '/', 'http://127.0.0.1')
      const path = url.pathname
      const method = request.method ?? 'GET'
      const workspace = url.searchParams.get('workspace')
      requests.push({ method, path, query: url.search, workspace, body, authorized })

      const send = (status: number, value: unknown): void => {
        response.writeHead(status, { 'content-type': 'application/json' })
        response.end(JSON.stringify(value))
      }

      if (path === '/healthz') {
        if (state.dropHealth > 0) {
          state.dropHealth -= 1
          request.socket.destroy()
          return
        }
        send(200, { ok: true, home: state.home })
        return
      }

      // Public, and it says who is asking.
      if (path === '/api/auth/session') {
        send(200, { authenticated: authorized, credential: { kind: authorized ? 'token' : 'local' } })
        return
      }

      if (!authorized) {
        send(401, { message: 'authentication required', code: 'AUTH_REQUIRED' })
        return
      }

      const idMatch = /^\/api\/servers\/([^/]+)(?:\/(start|stop|restart|free-port))?$/.exec(path)

      if (path === '/api/state' && method === 'GET') {
        const ids = new Set([DEFAULT_WORKSPACE, ...servers.map(workspaceOf)])
        send(200, { workspaces: [...ids].map(id => ({ id, servers: servers.filter(row => workspaceOf(row) === id).map(view) })) })
        return
      }

      if (path === '/api/workspaces' && method === 'GET') {
        const ids = new Set<string>([DEFAULT_WORKSPACE, ...workspaces.map(entry => entry.id), ...servers.map(workspaceOf)])
        const labels = new Map(workspaces.map(entry => [entry.id, entry.label ?? entry.id]))
        send(200, {
          workspaces: [...ids].map((id) => {
            const inWorkspace = servers.filter(record => workspaceOf(record) === id)
            return {
              id,
              label: labels.get(id) ?? id,
              configError: workspaces.find(entry => entry.id === id)?.configError,
              serverCount: inWorkspace.length,
              runningCount: inWorkspace.filter(record => (record.status ?? 'stopped') === 'running').length,
              crashedCount: 0,
            }
          }),
        })
        return
      }

      if (path === '/api/servers' && method === 'GET') {
        send(200, { servers: servers.filter(record => workspaceOf(record) === (workspace ?? DEFAULT_WORKSPACE)).map(view) })
        return
      }

      if (path === '/api/servers' && method === 'POST') {
        if (options.failCreate === true) {
          send(500, { message: 'the panel refused to add the server', code: 'CREATE_FAILED' })
          return
        }
        const entry = body as Record<string, unknown>
        const record: StubServerRecord = { id: String(entry.id), workspace: workspace ?? DEFAULT_WORKSPACE, config: entry }
        servers.push(record)
        send(201, { server: stored(record) })
        return
      }

      if (idMatch !== null) {
        const id = decodeURIComponent(idMatch[1] ?? '')
        const action = idMatch[2]
        const found = servers.find(entry => entry.id === id && workspaceOf(entry) === (workspace ?? DEFAULT_WORKSPACE))

        if (action === undefined && method === 'GET') {
          if (found === undefined) {
            send(404, { message: `unknown server "${id}"`, code: 'UNKNOWN_SERVER' })
            return
          }
          send(200, { server: view(found) })
          return
        }

        if (action === undefined && method === 'PATCH') {
          if (found === undefined) {
            send(404, { message: `unknown server "${id}"`, code: 'UNKNOWN_SERVER' })
            return
          }
          const patch = body as Record<string, unknown>
          const next: Record<string, unknown> = { ...found.config, ...patch }
          if (typeof patch.stop === 'object' && patch.stop !== null && typeof found.config.stop === 'object' && found.config.stop !== null)
            next.stop = { ...(found.config.stop as object), ...(patch.stop as object) }
          found.config = next
          send(200, { server: stored(found) })
          return
        }

        if (action === undefined && method === 'DELETE') {
          const index = servers.findIndex(entry => entry.id === id && workspaceOf(entry) === (workspace ?? DEFAULT_WORKSPACE))
          if (index >= 0)
            servers.splice(index, 1)
          send(200, { ok: true })
          return
        }

        if (action !== undefined && method === 'POST') {
          if (found === undefined) {
            send(404, { message: `unknown server "${id}"`, code: 'UNKNOWN_SERVER' })
            return
          }
          if (action === 'start' || action === 'restart')
            found.status = 'running'
          if (action === 'stop')
            found.status = 'stopped'
          send(200, action === 'free-port' ? { ok: true, port: null, terminated: [], forced: [], skipped: [], free: true } : { ok: true })
          return
        }
      }

      send(404, { message: 'not found', code: 'NOT_FOUND' })
    })
  })

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve())
  })
  const address = server.address() as AddressInfo

  return {
    url: `http://127.0.0.1:${address.port}`,
    get home() { return state.home },
    set home(value: string) { state.home = value },
    get token() { return state.token },
    set token(value: string) { state.token = value },
    get dropHealth() { return state.dropHealth },
    set dropHealth(value: number) { state.dropHealth = value },
    servers,
    workspaces,
    requests,
    stop: async () => await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error)
          reject(error)
        else resolve()
      })
    }),
  }
}
