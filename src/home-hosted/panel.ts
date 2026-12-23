/**
 * The home-hosted HTTP API client.
 *
 * Every call carries the credential this plugin holds; the panel verifies it from its
 * secrets file on each request. A write through this client is the safe path:
 * the config store records the bytes it wrote, so the panel's own file watcher
 * never treats the change as an external edit.
 */
import type { FreePortResult, ServerEntry, ServerEntryPatch, ServerEntryView } from '../shared/contracts.js'
import { isRecord } from '../shared/contracts.js'

/**
 * What `GET /api/servers*` answers with: a live *view*, which nests the entry
 * under `config` and names the workspace `workspaceId`.
 */
interface ApiServerView extends Omit<ServerEntryView, 'workspace'> {
  workspaceId?: string
}

/**
 * What `POST` and `PATCH /api/servers/:id` answer with: the stored entry itself,
 * flat — no `config` wrapper, no `workspaceId`, no live status.
 *
 * The two shapes are not one shape with a missing field; they are different
 * objects, and treating a flat config as a view yields `config: undefined` and a
 * status that never existed. `create`/`update` therefore build the view
 * themselves from the echoed entry.
 */
type ApiServerConfig = ServerEntry & { workspaceId?: string }

/** What this plugin calls itself in the panel's audit log. A claim, not a proof: the account is what is proven. */
export const CLIENT_LABEL = 'dsh'

export class PanelError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number | null = null,
    /** The panel's own diagnostic, when it sent one. */
    readonly detail: unknown = undefined,
  ) {
    super(message)
    this.name = 'PanelError'
  }
}

export interface PanelClientOptions {
  baseUrl: string
  token: string
  timeoutMs?: number
  /** The workspace every call acts on unless it names another one. */
  workspace?: string
  /** Called when the panel refuses this credential, so nothing keeps believing in it. */
  onRefused?: () => void
}

export class PanelClient {
  private readonly baseUrl: string
  private readonly token: string
  private readonly timeoutMs: number
  private readonly workspace: string | null
  private readonly onRefused: (() => void) | undefined

  constructor(options: PanelClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '')
    this.token = options.token
    this.timeoutMs = options.timeoutMs ?? 10_000
    this.workspace = options.workspace ?? null
    this.onRefused = options.onRefused
  }

  /**
   * A server path for one workspace. Server ids are only unique inside a
   * workspace, so `?workspace=` is what selects which one is meant; omitting it
   * on a panel that predates workspaces changes nothing.
   */
  /**
   * The panel names a server's workspace `workspaceId`; the plugin's view calls it
   * `workspace`. One mapping, so a caller never has to know both spellings.
   */
  private view(raw: ApiServerView, workspace?: string | null): ServerEntryView {
    const { workspaceId, ...rest } = raw
    return { ...rest, workspace: workspaceId ?? workspace ?? this.workspace ?? '' }
  }

  /**
   * A `POST`/`PATCH` answer.
   *
   * The real panel answers the stored entry *flat* here — no `config` wrapper, no
   * `workspaceId`, no live status — while `GET` answers a view. Both are accepted:
   * a body that already carries a `config` object is a view, and anything else is
   * the entry itself. Reading a flat entry as a view is what made `created.config`
   * `undefined`, so the shape is decided here rather than assumed.
   *
   * A flat entry carries no live status, so it is reported as `unknown`: the panel
   * has not said. Callers that need one re-read the list.
   */
  private written(raw: ApiServerView | ApiServerConfig, workspace?: string | null): ServerEntryView {
    const record = raw as Record<string, unknown>
    if (isRecord(record.config))
      return this.view(raw as ApiServerView, workspace)

    const { workspaceId, id, ...config } = record as ApiServerConfig & Record<string, unknown>
    return {
      id: typeof id === 'string' ? id : '',
      workspace: typeof workspaceId === 'string' ? workspaceId : workspace ?? this.workspace ?? '',
      status: 'unknown',
      pid: null,
      url: null,
      config: config as ServerEntry,
    }
  }

  private ws(path: string, workspace?: string | null): string {
    const id = workspace ?? this.workspace
    if (id === null || id === undefined || id.length === 0)
      return path
    return `${path}${path.includes('?') ? '&' : '?'}workspace=${encodeURIComponent(id)}`
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let response: Response
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          authorization: `Bearer ${this.token}`,
          // Every agent shares one account; this says in the panel's audit log which program asked.
          'x-home-hosted-client': CLIENT_LABEL,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        // The panel's API never redirects; following one would carry the credential along.
        redirect: 'error',
        signal: AbortSignal.timeout(this.timeoutMs),
      })
    }
    catch (error) {
      throw new PanelError(
        error instanceof Error ? error.message : String(error),
        'PANEL_UNREACHABLE',
      )
    }

    if (response.status === 401)
      this.onRefused?.()
    const text = await response.text()
    let parsed: unknown = null
    try {
      parsed = text.length > 0 ? JSON.parse(text) : null
    }
    catch {
      throw new PanelError(`the panel answered ${response.status} with a non-JSON body`, 'PANEL_BAD_RESPONSE', response.status)
    }

    if (!response.ok) {
      const record = parsed as { message?: unknown, error?: unknown, code?: unknown, detail?: unknown } | null
      // The panel's error envelope is `{ message, code }` for a refusal and
      // `{ ok: false, error }` for a failed server action — losing the second
      // spelling would replace the reason a person needs with the status code.
      const message = typeof record?.message === 'string'
        ? record.message
        : typeof record?.error === 'string' ? record.error : `the panel answered ${response.status}`
      const code = typeof record?.code === 'string' ? record.code : 'PANEL_ERROR'
      // What the shared account may do is the owner's choice, so say where it is made.
      const hint = code === 'TOKEN_SCOPE' ? ' — the panel\'s owner decides what this account may do, under Global settings → Accounts' : ''
      throw new PanelError(`${message}${hint}`, code, response.status, record?.detail)
    }

    return parsed as T
  }

  /** Who the panel takes this credential for. */
  async session(): Promise<{ authenticated?: boolean, credential?: { kind?: string } }> {
    return await this.request('GET', '/api/auth/session')
  }

  /** Any `/api` call, answered as the panel's JSON; a refusal throws a `PanelError`. */
  async raw(method: string, path: string, body?: unknown): Promise<unknown> {
    return await this.request<unknown>(method, path, body)
  }

  async listServers(workspace?: string): Promise<ServerEntryView[]> {
    const answer = await this.request<{ servers: ApiServerView[] }>('GET', this.ws('/api/servers', workspace))
    return answer.servers.map(server => this.view(server, workspace))
  }

  async getServer(id: string, workspace?: string): Promise<ServerEntryView> {
    const answer = await this.request<{ server: ApiServerView }>('GET', this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace))
    return this.view(answer.server, workspace)
  }

  async createServer(entry: ServerEntry, workspace?: string): Promise<ServerEntryView> {
    const answer = await this.request<{ server: ApiServerView | ApiServerConfig }>('POST', this.ws('/api/servers', workspace), entry)
    return this.written(answer.server, workspace)
  }

  async updateServer(id: string, patch: ServerEntryPatch, workspace?: string): Promise<ServerEntryView> {
    const answer = await this.request<{ server: ApiServerView | ApiServerConfig }>('PATCH', this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace), patch)
    return this.written(answer.server, workspace)
  }

  async deleteServer(id: string, workspace?: string): Promise<void> {
    await this.request('DELETE', this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace))
  }

  async startServer(id: string, workspace?: string): Promise<void> {
    await this.request('POST', this.ws(`/api/servers/${encodeURIComponent(id)}/start`, workspace))
  }

  async stopServer(id: string, workspace?: string): Promise<void> {
    await this.request('POST', this.ws(`/api/servers/${encodeURIComponent(id)}/stop`, workspace))
  }

  async restartServer(id: string, workspace?: string): Promise<void> {
    await this.request('POST', this.ws(`/api/servers/${encodeURIComponent(id)}/restart`, workspace))
  }

  /** The workspaces this panel serves, as its registry reports them. */
  async listWorkspaces(): Promise<{ id: string, label: string, serverCount: number, runningCount: number, crashedCount: number }[]> {
    const answer = await this.request<{ workspaces: Array<{ id: string, label: string, serverCount: number, runningCount: number, crashedCount: number }> }>('GET', '/api/workspaces')
    return answer.workspaces
  }

  /** The panel's own settings: `control` is the listener block a port change edits. */
  async settings(): Promise<{ control?: Record<string, unknown> }> {
    return await this.request<{ control?: Record<string, unknown> }>('GET', '/api/settings')
  }

  /**
   * Re-list the port's listeners and stop what is not the panel's own tree.
   *
   * The page reads `free`, `port` and `skipped`; `stopped` is what the panel
   * answers today. Declared as the shared contract so both halves agree on it.
   */
  async freePort(id: string, workspace?: string): Promise<FreePortResult> {
    return await this.request<FreePortResult>('POST', this.ws(`/api/servers/${encodeURIComponent(id)}/free-port`, workspace))
  }
}

/**
 * What a token probe measured: `ok` — the panel accepted it; `refused` — the
 * panel answered and rejected it; `unreachable` — the panel was not there to
 * ask, which is not the same as a refusal.
 */
export type TokenProbe = 'ok' | 'refused' | 'unreachable'

/**
 * Whether the panel signs this token in. Asked of the session route, which needs no scope and says who
 * is asking: with authentication off, every other route answers this machine whatever it presents.
 * A timeout or connection error must never be reported as a stale token.
 */
export async function probeToken(baseUrl: string, token: string, timeoutMs = 5000): Promise<TokenProbe> {
  try {
    const session = await new PanelClient({ baseUrl, token, timeoutMs }).session()
    return session.authenticated === true && session.credential?.kind === 'token' ? 'ok' : 'refused'
  }
  catch (error) {
    return error instanceof PanelError && (error.status === 401 || error.status === 403) ? 'refused' : 'unreachable'
  }
}
