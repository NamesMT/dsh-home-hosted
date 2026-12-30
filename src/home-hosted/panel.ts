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
import { errorMessage } from '../util/error.js'

/**
 * What `GET /api/servers*` answers with: a live *view*, which nests the entry
 * under `config` and names the workspace `workspaceId`.
 */
interface ApiServerView extends Omit<ServerEntryView, 'workspace' | 'recentEvents'> {
  history?: { events?: ServerEntryView['recentEvents'] }
  workspaceId?: string
}

/**
 * What `POST` and `PATCH /api/servers/:id` answer with: the stored entry itself,
 * flat — no `config` wrapper, no `workspaceId`, no live status.
 *
 * Treating it as a view yields `config: undefined`, so `written` builds the view from it.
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

/** How long a tool's CLI or API call may take. */
export const CALL_TIMEOUT_MS = 150_000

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
   * The panel names a server's workspace `workspaceId`; the plugin's view calls it
   * `workspace`. One mapping, so a caller never has to know both spellings.
   */
  private view(raw: ApiServerView, workspace?: string | null): ServerEntryView {
    const { workspaceId, history, ...rest } = raw
    // Launch details can contain arguments. Keep only the event timeline.
    const recentEvents = Array.isArray(history?.events)
      ? history.events.slice(-5).reverse().map(({ ts, type, outcome, actor, via }) => ({
          ts, type, outcome,
          actor: actor && ['policy', 'user', 'agent', 'boot'].includes(actor) ? actor : undefined,
          via: via && ['ui', 'api', 'cli', 'mcp', 'open', 'file', 'hook'].includes(via) ? via : undefined,
        }))
      : []
    return {
      ...rest,
      workspace: workspaceId ?? workspace ?? this.workspace ?? '',
      ...(recentEvents.length ? { recentEvents } : {}),
    }
  }

  /**
   * A `POST`/`PATCH` answer: a view when it carries a `config` object, else the flat entry.
   *
   * A flat entry has no live status, so it is reported as `unknown`; a caller that needs one
   * re-reads the list.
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

  /** A path for one workspace: server ids are only unique inside one. */
  private ws(path: string, workspace?: string | null): string {
    const id = workspace ?? this.workspace
    if (id === null || id === undefined || id.length === 0)
      return path
    return `${path}${path.includes('?') ? '&' : '?'}workspace=${encodeURIComponent(id)}`
  }

  private async request<T>(method: string, path: string, body?: unknown, timeoutMs = this.timeoutMs, signal?: AbortSignal): Promise<T> {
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
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs),
      })
    }
    catch (error) {
      throw new PanelError(
        errorMessage(error),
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

  /**
   * Any `/api` call, answered as the panel's JSON; a refusal throws a `PanelError`. As long as a CLI call
   * may take: a deploy waits for its server, and a backup test unpacks the archive.
   */
  async raw(method: string, path: string, body?: unknown): Promise<unknown> {
    return await this.request<unknown>(method, path, body, CALL_TIMEOUT_MS)
  }

  /** A single account-filtered snapshot. Never return the config or history to discovery. */
  async findServer(id: string, allowed: readonly string[] | null, signal?: AbortSignal) {
    const state = await this.request<unknown>('GET', '/api/state', undefined, 5000, signal)
    if (!isRecord(state) || !Array.isArray(state.workspaces))
      throw new Error('Missing workspace inventory')
    const matches = []
    const incompleteWorkspaces: string[] = []
    for (const workspace of state.workspaces) {
      if (!isRecord(workspace) || typeof workspace.id !== 'string' || !workspace.id.trim() || !Array.isArray(workspace.servers))
        throw new Error('Incomplete workspace inventory')
      if (allowed !== null && !allowed.includes(workspace.id))
        continue
      if (workspace.configError) incompleteWorkspaces.push(workspace.id)
      for (const server of workspace.servers) {
        if (!isRecord(server) || typeof server.id !== 'string' || !server.id.trim())
          throw new Error('Incomplete server inventory')
        if (server.id === id) {
          matches.push({
            workspaceId: workspace.id,
            status: typeof server.status === 'string' ? server.status : 'unknown',
            health: typeof server.health === 'string' ? server.health : undefined,
            restartRequired: server.restartRequired === true || undefined,
          })
        }
      }
    }
    return { matches, incompleteWorkspaces: incompleteWorkspaces.length ? incompleteWorkspaces : undefined }
  }

  async listServers(workspace?: string): Promise<ServerEntryView[]> {
    const answer = await this.request<{ servers: ApiServerView[], fileError?: string }>('GET', this.ws('/api/servers', workspace))
    if (answer.fileError && !answer.servers.length)
      throw new PanelError(answer.fileError, 'CONFIG_UNREADABLE', 200)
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

  async lifecycle(id: string, action: 'start' | 'stop' | 'restart', workspace?: string): Promise<void> {
    await this.request('POST', this.ws(`/api/servers/${encodeURIComponent(id)}/${action}`, workspace))
  }

  /** The workspaces this panel serves, as its registry reports them. */
  async listWorkspaces() {
    const answer = await this.request<{ workspaces: Array<{ id: string, label: string, serverCount: number, runningCount: number, configError?: string | null }> }>('GET', '/api/workspaces')
    return answer.workspaces
  }

  /** The panel's own settings: `control` is the listener block a port change edits. */
  async settings(): Promise<{ control?: Record<string, unknown> }> {
    return await this.request<{ control?: Record<string, unknown> }>('GET', '/api/settings')
  }

  /** Re-list the port's listeners and stop what is not the panel's own tree. */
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
