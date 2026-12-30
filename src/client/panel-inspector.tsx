import { useEffect, useRef, useState } from 'react'
import type { Envelope, InstanceView, ServerEntryView, WorkspaceSummary } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { TranslateFn } from './context.js'
import { StatusChip } from './section-servers.js'
import { countsText } from './section-workspaces.js'
import { Button, Code, Hint, Link, Note, Spec } from './ui.js'

interface Target {
  home: string
  url?: string | null
  t: TranslateFn
}

function logUrlFor(panelUrl: string | null | undefined, workspace: string | undefined, serverId: string): string | null {
  if (!panelUrl || !workspace || !/^https?:\/\//i.test(panelUrl))
    return null
  return `${panelUrl.replace(/\/+$/, '')}/w/${encodeURIComponent(workspace)}/logs?server=${encodeURIComponent(serverId)}`
}

function WorkspaceRows({ home, url, t, workspace }: Target & { workspace: WorkspaceSummary }) {
  const [open, setOpen] = useState(false)
  const [servers, setServers] = useState<Envelope<ServerEntryView[]> | null>()
  async function load() {
    setOpen(true)
    setServers(null)
    setServers(await rpc('servers.list', { home, workspace: workspace.id }))
  }
  return (
    <div>
      <div className="hh-btn-row">
        <button type="button" className="hh-btn" aria-expanded={open} onClick={() => {
          if (open) setOpen(false)
          else if (servers === null) setOpen(true)
          else void load()
        }}>
          <span aria-hidden="true">{open ? '▾ ' : '▸ '}</span>
          {workspace.label && workspace.label !== workspace.id ? `${workspace.label} (${workspace.id})` : workspace.id}
        </button>
        {!workspace.incomplete && !open && servers === undefined && <span>{countsText(workspace, t)}</span>}
        {open && <Button variant="ghost" busy={servers === null} onClick={() => { void load() }}>{t('refresh')}</Button>}
      </div>
      {workspace.incomplete && servers?.ok !== false && <Note tone="warn">{t('inventoryIncomplete')}</Note>}
      {open && servers?.ok === false && <Note tone="warn">{servers.error.message}</Note>}
      {open && !workspace.incomplete && servers?.ok && servers.value.length === 0 && <Hint>{t('serversEmpty')}</Hint>}
      {open && servers?.ok && servers.value.map(server => {
        const logs = logUrlFor(url, workspace.id, server.id)
        return (
          <Spec key={server.id} label={server.id}>
            {server.status === 'unknown' ? t('panelConfigOnly') : <StatusChip server={server} t={t} />}
            {server.config.port != null && <> · <Code>{server.config.port}</Code></>}
            {logs && <> · <Link href={logs}>{t('serverLogs')}</Link></>}
          </Spec>
        )
      })}
    </div>
  )
}

/** Omit via so inspection never provisions an account on another panel. */
function Snapshot({ home, url, t }: Target) {
  const [workspaces, setWorkspaces] = useState<Envelope<WorkspaceSummary[]> | null>()
  async function inspect() {
    setWorkspaces(null)
    setWorkspaces(await rpc('workspaces.list', { home }))
  }
  return (
    <div>
      <Button variant="ghost" busy={workspaces === null} onClick={() => { void inspect() }}>
        {t(workspaces ? 'refresh' : 'panelInspect')}
      </Button>
      {workspaces?.ok === false && <Note tone="warn">{workspaces.error.message}</Note>}
      {workspaces?.ok && workspaces.value.length === 0 && <Hint>{t('workspacesEmpty')}</Hint>}
      {workspaces?.ok && workspaces.value.map(workspace => (
        <WorkspaceRows key={workspace.id} home={home} url={url} t={t} workspace={workspace} />
      ))}
    </div>
  )
}

export function PanelInspector({ instance, t }: { instance: Pick<InstanceView, 'home' | 'pid' | 'running'> & { url?: string | null }, t: TranslateFn }) {
  return <Snapshot key={JSON.stringify([instance.home, instance.pid, instance.running])} home={instance.home} url={instance.url} t={t} />
}

interface InventoryGroup {
  home: string
  workspace?: string
  incomplete?: boolean
  error?: string
  servers?: ServerEntryView[]
}

async function inventory(home: string, signal: AbortSignal, t: TranslateFn, onlyWorkspace?: string): Promise<InventoryGroup[]> {
  const options = () => ({ signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]) })
  const request = options()
  const workspaces = onlyWorkspace === undefined
    ? await rpc('workspaces.list', { home }, request)
    : { ok: true as const, value: [{ id: onlyWorkspace, incomplete: undefined }] }
  if (!workspaces.ok)
    return [{ home, error: request.signal.aborted ? t('inventoryTimeout') : workspaces.error.message }]
  const groups: InventoryGroup[] = []
  for (const { id: workspace, incomplete } of workspaces.value) {
    if (signal.aborted) break
    const next = options()
    const response = await rpc('servers.list', { home, workspace }, next)
    groups.push(response.ok
      ? { home, workspace, incomplete, servers: response.value }
      : { home, workspace, incomplete, error: next.signal.aborted ? t('inventoryTimeout') : response.error.message })
  }
  return groups
}

export function CombinedInventory({ instances, t }: { instances: InstanceView[], t: TranslateFn }) {
  const [results, setResults] = useState<Map<string, InventoryGroup[]>>()
  const [search, setSearch] = useState('')
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])
  const [retrying, setRetrying] = useState<InventoryGroup>()
  const loading = retrying !== undefined || (results !== undefined && results.size < instances.length)
  async function retry(group: InventoryGroup) {
    if (!group.workspace || group.incomplete) return load(group.home)
    const controller = active.current
    if (!controller) return
    setRetrying(group)
    try {
      const [next] = await inventory(group.home, controller.signal, t, group.workspace)
      if (controller.signal.aborted) return
      if (next) {
        setResults(previous => new Map(previous).set(group.home,
          (previous?.get(group.home) ?? []).map(row => row === group ? next : row)))
      }
    }
    finally {
      setRetrying(current => current === group ? undefined : current)
    }
  }
  async function load(only?: string) {
    active.current?.abort()
    setRetrying(undefined)
    const controller = new AbortController()
    active.current = controller
    const queue = instances.filter(item => only === undefined || item.home === only)
    setResults(previous => {
      const next = new Map(only === undefined ? [] : previous)
      if (only !== undefined) next.delete(only)
      return next
    })
    async function worker() {
      while (!controller.signal.aborted) {
        const item = queue.shift()
        if (!item) return
        const groups = await inventory(item.home, controller.signal, t)
        if (!controller.signal.aborted)
          setResults(previous => new Map(previous).set(item.home, groups))
      }
    }
    await Promise.all(Array.from({ length: Math.min(queue.length, 4) }, worker))
  }
  const children = new Map(instances.filter(item => item.running && item.pid != null).map(item => [item.pid, item.home]))
  const panelUrls = new Map(instances.map(item => [item.home, item.url]))
  const query = search.trim().toLowerCase()
  const groups = instances.flatMap(({ home }) => {
    const rows = results?.get(home)
    if (!rows) return []
    if (!query || home.toLowerCase().includes(query)) return rows.length ? rows : [{ home }]
    return rows.flatMap(group => {
      if (group.error || [home, group.workspace].some(value => value?.toLowerCase().includes(query))) return [group]
      const servers = group.servers?.filter(server => server.id.toLowerCase().includes(query) || String(server.config?.port ?? '').includes(query))
      return servers?.length || group.incomplete ? [{ ...group, servers }] : []
    })
  })
  return (
    <div>
      <div className="hh-btn-row">
        <Button variant="ghost" busy={loading} onClick={() => { void load() }}>
          {t(results ? 'panelInventoryRefresh' : 'panelInventory')}
        </Button>
        {results && loading && !retrying && <span role="status">{t('loading')} {results.size}/{instances.length}</span>}
      </div>
      {results && <input className="hh-input" type="search" aria-label={t('inventoryFilter')} placeholder={t('inventoryFilter')} value={search} onChange={event => setSearch(event.target.value)} />}
      {results && !loading && !groups.length && <Hint>{t(query ? 'inventoryEmpty' : 'workspacesEmpty')}</Hint>}
      {groups.map(group => {
        const panelUrl = panelUrls.get(group.home) ?? null
        const safePanelUrl = panelUrl && /^https?:\/\//i.test(panelUrl) ? panelUrl : null
        return (
          <div className="hh-card" key={JSON.stringify([group.home, group.workspace])}>
            <Code>{group.home}</Code>
            {group.workspace && <> · {group.workspace}</>}
            {safePanelUrl && <> · <Link href={safePanelUrl}>{safePanelUrl}</Link></>}
            {group.error && (
              <Note tone="warn">
                {group.error}
                <Button variant="ghost" busy={retrying === group} disabled={loading} onClick={() => { void retry(group) }}>{t('retry')}</Button>
              </Note>
            )}
            {!group.error && !group.workspace && <Hint>{t('workspacesEmpty')}</Hint>}
            {group.incomplete && !group.error && <Note tone="warn">{t('inventoryIncomplete')}</Note>}
            {!group.incomplete && group.servers?.length === 0 && <Hint>{t('serversEmpty')}</Hint>}
            {group.servers?.map(server => {
              const child = server.pid == null ? undefined : children.get(server.pid)
              const logs = logUrlFor(panelUrl, group.workspace, server.id)
              return (
                <Spec key={server.id} label={server.id}>
                  {server.status === 'unknown' ? t('panelConfigOnly') : <StatusChip server={server} t={t} />}
                  {server.config?.port != null && <> · <Code>{server.config.port}</Code></>}
                  {logs && <> · <Link href={logs}>{t('serverLogs')}</Link></>}
                  {child && child !== group.home && <Hint>{t('panelChild', { home: child })}</Hint>}
                </Spec>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
