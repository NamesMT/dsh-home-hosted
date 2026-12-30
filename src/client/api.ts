/**
 * The one transport this page speaks: `POST /api/home-hosted` with the
 * frozen envelope from `src/shared/contracts.ts`. Plain `fetch` with
 * `credentials: 'same-origin'` — the page's own session cookie authorises
 * it, and the harness fence rejects anything cross-origin.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  BootControlResult,
  EndpointPayloads,
  Envelope,
  FreePortResult,
  HomeHostedStatus,
  ManagedEntryStatus,
  PanelControlResult,
  RpcEndpoint,
  RpcError,
  RpcRequest,
  ServerEntryView,
  SettingsPatch,
  UiResult,
  WorkspaceSummary,
} from '../shared/contracts.js'
import { isRecord, RPC_PATH, RPC_VERSION } from '../shared/contracts.js'
import { errorMessage } from '../util/error.js'

/** Authenticated harness channel prefix. */
export const API_BASE = '/api'

/** `cli.installGlobal` adds the command output to the panel-control result. */
export type CliInstallResult = PanelControlResult & { output?: string }

/** Result payload of each endpoint this page calls. */
export interface EndpointResults {
  'status': HomeHostedStatus
  'servers.list': ServerEntryView[]
  'servers.create': ServerEntryView
  'servers.update': ServerEntryView
  'servers.delete': { id: string, workspace?: string }
  'servers.freePort': FreePortResult
  'workspaces.list': WorkspaceSummary[]
  'entries.apply': ManagedEntryStatus[]
  'entries.remove': ManagedEntryStatus[]
  'panel.start': PanelControlResult
  'panel.stop': PanelControlResult
  'panel.takeover': PanelControlResult
  'cli.installGlobal': CliInstallResult
  'boot.install': BootControlResult
  'boot.uninstall': BootControlResult
  'ui.manage': UiResult
}

export type RpcValue<E extends RpcEndpoint> = E extends keyof EndpointResults
  ? EndpointResults[E]
  : unknown

function failure(code: string, message: string, detail?: unknown): Envelope<never> {
  const error: RpcError = detail === undefined ? { code, message } : { code, message, detail }
  return { ok: false, error }
}

/** Unwrap one `{ v, endpoint, result }` response body; never throws. */
export function parseResponse(json: unknown): Envelope<unknown> {
  if (!isRecord(json)) return failure('bad-response', 'The panel returned a non-object response')
  if (typeof json.v === 'number' && json.v !== RPC_VERSION) {
    return failure(
      'version-mismatch',
      `Response protocol v${json.v} does not match the expected v${RPC_VERSION}`,
    )
  }
  const result = json.result
  if (!isRecord(result)) return failure('bad-response', 'The panel returned no result')
  if (result.ok === true) {
    if (!('value' in result)) return failure('bad-response', 'A successful response carried no value')
    return { ok: true, value: result.value }
  }
  if (result.ok === false) {
    const error = result.error
    if (isRecord(error) && typeof error.message === 'string') {
      return failure(
        typeof error.code === 'string' ? error.code : 'error',
        error.message,
        error.detail,
      )
    }
    return failure('error', 'The panel reported a failure without a message')
  }
  return failure('bad-response', 'The panel returned an unrecognised result')
}

export interface RpcOptions {
  /** Injectable fetch (tests, alternative transports). */
  fetch?: typeof fetch
  signal?: AbortSignal
}

/** Call one endpoint and resolve its envelope; transport failures stay in-band. */
export async function rpc<E extends RpcEndpoint>(
  endpoint: E,
  payload: EndpointPayloads[E],
  options: RpcOptions = {},
): Promise<Envelope<RpcValue<E>>> {
  const doFetch = options.fetch ?? globalThis.fetch
  if (typeof doFetch !== 'function') return failure('no-fetch', 'No fetch implementation is available')
  const request: RpcRequest = { v: RPC_VERSION, endpoint, payload }
  let response: Response
  try {
    response = await doFetch(`${API_BASE}${RPC_PATH}`, {
      method: 'POST',
      credentials: 'same-origin',
      signal: options.signal,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
    })
  }
  catch (error) {
    return failure('network', errorMessage(error))
  }
  if (!response.ok) {
    const suffix = response.statusText.length > 0 ? ` ${response.statusText}` : ''
    return failure('http', `HTTP ${response.status}${suffix}`)
  }
  let json: unknown
  try {
    json = await response.json()
  }
  catch {
    return failure('bad-json', 'The panel returned invalid JSON')
  }
  return parseResponse(json) as Envelope<RpcValue<E>>
}

/** `settings.update` with a deep partial; the host merges key by key. */
export function rpcSettingsUpdate(patch: SettingsPatch, options: RpcOptions = {}): Promise<Envelope<unknown>> {
  return rpc('settings.update', { patch }, options)
}

/** Refresh cadence while the settings page is mounted. */
export const STATUS_POLL_MS = 5000

export interface StatusState {
  data: HomeHostedStatus | null
  error: RpcError | null
  refreshing: boolean
  loading: boolean
  refresh: (force?: boolean) => Promise<void>
}

function pollWhileVisible(pollMs: number, read: () => void) {
  const poll = () => {
    if (document.visibilityState !== 'hidden') read()
  }
  const timer = setInterval(poll, pollMs)
  document.addEventListener('visibilitychange', poll)
  return () => {
    document.removeEventListener('visibilitychange', poll)
    clearInterval(timer)
  }
}

/**
 * Live `status`: one read on mount, then one every `pollMs` while visible — and every read
 * after a mutation, because the host answer is the only truth.
 */
export function useStatus(pollMs: number = STATUS_POLL_MS): StatusState {
  const [data, setData] = useState<HomeHostedStatus | null>(null)
  const [error, setError] = useState<RpcError | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const sequence = useRef(0)
  const pending = useRef(false)

  const refresh = useCallback(async (force = false) => {
    const request = ++sequence.current
    pending.current = true
    setRefreshing(true)
    const envelope = await rpc('status', force ? { refresh: true } : {})
    if (request !== sequence.current) return
    pending.current = false
    setRefreshing(false)
    if (envelope.ok) {
      setData(envelope.value)
      setError(null)
    }
    else {
      setError(envelope.error)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
    const stop = pollWhileVisible(pollMs, () => {
      if (!pending.current) void refresh()
    })
    return () => {
      sequence.current++
      stop()
    }
  }, [refresh, pollMs])

  return { data, error, loading, refresh, refreshing }
}

/** A list is usable only in the workspace that answered the request. */
export function useWorkspaceServers(workspace: string | null, revision: number) {
  // Returning to the same workspace is a new visit, even at the same revision.
  const visit = useMemo(() => ({ workspace }), [workspace])
  const [snapshot, setSnapshot] = useState<{ visit: typeof visit, revision: number, servers: ServerEntryView[], error: RpcError | null } | null>(null)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    if (visit.workspace === null) return
    const selected = visit.workspace
    const controller = new AbortController()
    let reading = false
    const read = async () => {
      if (reading) return
      reading = true
      setPending(true)
      const result = await rpc('servers.list', { workspace: selected }, { signal: controller.signal })
      if (controller.signal.aborted) return
      reading = false
      setSnapshot(previous => ({
        visit,
        revision,
        servers: result.ok ? result.value : previous?.visit === visit ? previous.servers : [],
        error: result.ok ? null : result.error,
      }))
      setPending(false)
    }
    void read()
    const stop = pollWhileVisible(STATUS_POLL_MS, () => { void read() })
    return () => {
      stop()
      controller.abort()
    }
  }, [visit, revision])
  const result = snapshot?.visit === visit ? snapshot : null
  return {
    servers: result?.servers ?? [],
    serversError: result?.error ?? null,
    refreshingServers: workspace !== null && (pending || result === null || snapshot?.revision !== revision),
    loadingServers: workspace !== null && result === null,
  }
}
