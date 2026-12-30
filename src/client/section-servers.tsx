import { Fragment, useRef, useState } from 'react'
import type { EntryIntent, FreePortResult, ServerEntry, ServerEntryPatch, ServerEntryView } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { EntryDraft } from './entry-editor.js'
import { createBodyFromDraft, draftFromEntry, EntryEditor, patchFromDraft } from './entry-editor.js'
import { dash, EMPTY, shortenPath } from './format.js'
import { IconLayers } from './icons.js'
import type { Runner, ServersSectionProps } from './props.js'
import { healthLine, restartLine } from './server-facts.js'
import { serversRunning } from './status.js'
import { Button, Chip, Code, Details, FailureNote, Hint, Link, Note, Section, Spec } from './ui.js'

/**
 * Every `servers.*` call is workspace-scoped at the payload level: a server id
 * is only unique inside one, so the workspace travels with the id, never beside
 * it as an optional extra.
 */
export function lifecyclePayload(workspace: string, id: string): { workspace: string, id: string } {
  return { workspace, id }
}

export function createPayload(workspace: string, entry: ServerEntry): { workspace: string, entry: ServerEntry } {
  return { workspace, entry }
}

export function updatePayload(workspace: string, id: string, patch: ServerEntryPatch): { workspace: string, id: string, patch: ServerEntryPatch } {
  return { workspace, id, patch }
}

export function deletePayload(workspace: string, id: string): { workspace: string, id: string } {
  return { workspace, id }
}

/** A busy key names the workspace too: a server id is only unique inside one. */
function busyKey(workspace: string, action: string, id: string): string {
  return `${action}:${workspace}/${id}`
}

/** A contextual selection: the workspace it was made in, and what it names. */
export interface ScopedSelection<T> {
  workspace: string
  value: T
}

/**
 * Read a contextual selection, or `null` when the context has moved on.
 *
 * This section is **not remounted** when the viewed workspace changes, and a server id is only
 * unique *inside* a workspace: an editor opened on `web` in A would otherwise re-bind to `web` in
 * B, and a save would write A's values over B's.
 */
export function scopedSelection<T>(workspace: string, selection: ScopedSelection<T> | null): T | null {
  return selection !== null && selection.workspace === workspace ? selection.value : null
}

/** One server's action buttons, identical in both styles. */
function ServerActions({ handoff, t, workspace, server, run, busy, offline, onEdit, onDelete, onFreePort }: {
  handoff: boolean
  t: ServersSectionProps['t']
  workspace: string
  server: ServerEntryView
  run: Runner
  busy: string | null
  /** Panel unreachable, or another mutation in flight. */
  offline: boolean
  onEdit: () => void
  onDelete: () => void
  onFreePort: () => void
}) {
  const running = server.status === 'running'
  return (
    <>
      {handoff ? null : <Button
        variant="ghost"
        disabled={offline || running}
        busy={busy === busyKey(workspace, 'servers.start', server.id)}
        onClick={() => { void run(busyKey(workspace, 'servers.start', server.id), () => rpc('servers.start', lifecyclePayload(workspace, server.id))) }}
      >
        {t('serversStart')}
      </Button>}
      <Button
        variant="ghost"
        disabled={offline || !running}
        busy={busy === busyKey(workspace, 'servers.stop', server.id)}
        onClick={() => { void run(busyKey(workspace, 'servers.stop', server.id), () => rpc('servers.stop', lifecyclePayload(workspace, server.id))) }}
      >
        {t('serversStop')}
      </Button>
      <Button
        variant="ghost"
        disabled={offline || (!running && !handoff)}
        busy={busy === busyKey(workspace, 'servers.restart', server.id)}
        onClick={() => {
          if (handoff && !window.confirm(t('restartDshConfirm', { id: server.id }))) return
          void run(busyKey(workspace, 'servers.restart', server.id), () =>
            rpc('servers.restart', { ...lifecyclePayload(workspace, server.id), ...(handoff ? { handoff: true } : {}) }))
        }}
      >
        {t('serversRestart')}
      </Button>
      <Button variant="ghost" disabled={offline || server.status === 'unknown'} onClick={onEdit}>
        {t('serversEdit')}
      </Button>
      <Button variant="ghost" disabled={offline} onClick={onDelete}>
        {t('serversDelete')}
      </Button>
      {handoff || server.config.port == null
        ? null
        : (
            <Button variant="ghost" disabled={offline} onClick={onFreePort}>
              {t('serversFreePort')}
            </Button>
          )}
    </>
  )
}

/**
 * The status chip. An entry the panel gave up on is `stopped`, exactly like one switched off on
 * purpose, so `stoppedByPanel` separates them.
 */
export function StatusChip({ t, server }: { t: ServersSectionProps['t'], server: ServerEntryView }) {
  const alerts = server.snoozedUntil && server.snoozedUntil > Date.now()
    ? <Chip tone="warn">{t(server.recoveryPaused ? 'serversMaintenance' : 'serversAlertsPaused', { until: new Date(server.snoozedUntil).toLocaleString() })}</Chip>
    : null
  if (server.stoppedByPanel === true && server.status === 'stopped') {
    return (
      <span title={t('serversStoppedByPanel')}>
        <Chip tone="warn">{t('serversStopped')}</Chip>
        {alerts}
      </span>
    )
  }
  const running = server.status === 'running'
  const unhealthy = running && server.health === 'unhealthy'
  const warning = unhealthy || server.status === 'crashed' || server.status === 'conflict' || server.status === 'backoff'
  return (
    <>
      <Chip tone={warning ? 'warn' : running ? 'ok' : 'idle'}>
        {unhealthy ? t('serversUnhealthy') : server.status}
      </Chip>
      {alerts}
      {server.restartRequired && (
        <Chip tone="warn">
          {t('serversPendingRestart')}{server.restartFields?.length ? ` · ${server.restartFields.join(', ')}` : ''}
        </Chip>
      )}
    </>
  )
}

function Troubleshooting({ t, server, workspace, panelUrl }: {
  t: ServersSectionProps['t']
  server: ServerEntryView
  workspace: string
  panelUrl: string | null
}) {
  const unhealthy = server.status === 'running' && server.health === 'unhealthy'
  const retrying = server.status === 'backoff'
  const conflict = server.status === 'conflict'
  const gaveUp = server.status === 'stopped' && server.stoppedByPanel
  if (!unhealthy && !retrying && !conflict && !gaveUp && server.status !== 'crashed')
    return null
  const logs = panelUrl && /^https?:\/\//i.test(panelUrl)
    ? `${panelUrl.replace(/\/+$/, '')}/w/${encodeURIComponent(workspace)}/logs?server=${encodeURIComponent(server.id)}`
    : null
  const hint = unhealthy || gaveUp ? 'serverProbeHint' : conflict ? 'serverConflictHint' : 'serverCrashHint'
  return (
    <Note tone="warn" title={server.id}>
      <p>{t(hint)}</p>
      <div className="hh-btn-row">
        {(retrying || server.status === 'crashed') && (server.exitSignal
          ? t('serverExitSignal', { signal: server.exitSignal })
          : server.exitCode != null && t('serverExitCode', { code: String(server.exitCode) }))}
        {unhealthy && server.unhealthySince != null && t('serverUnhealthySince', { time: new Date(server.unhealthySince).toLocaleString() })}
        {retrying && !server.recoveryPaused && server.nextRetryAt != null && t('serverRetryAt', { time: new Date(server.nextRetryAt).toLocaleString() })}
        {logs && <Link href={logs}>{t('serverLogs')}</Link>}
      </div>
    </Note>
  )
}

/** One machine value on a single line; the full text lives in the title. */
function OneLine({ text }: { text: string }) {
  if (text.length === 0) return <>{EMPTY}</>
  return <span className="hh-nowrap" title={text}><Code>{text}</Code></span>
}

function dependencyWarning(target: ServerEntryView | undefined, t: ServersSectionProps['t']): string | null {
  if (!target) return t('serversNotListed')
  if (target.config.enabled === false) return t('serversDisabled')
  if (target.status === 'stopped' && target.stoppedByPanel) return t('serversStopped')
  if (target.status === 'running' && target.health === 'unhealthy') return t('serversUnhealthy')
  if (['crashed', 'conflict', 'backoff'].includes(target.status)) return target.status
  return null
}

export function ServersSection({ t, status, run, busy, uiStyle, workspace, servers: rows, serversError, refreshing }: ServersSectionProps) {
  const servers = rows.filter(row => row.workspace === workspace)
  const unavailable = serversError !== null || (workspace === status.workspace && Boolean(status.lastError))
  const offline = unavailable || !status.panel.reachable || busy !== null
  // The intent belongs to the managed workspace only: a same-named entry in
  // another workspace is a different server, so it must not inherit its badge.
  const intents = new Map<string, EntryIntent>(
    workspace === status.workspace
      ? (status.entries ?? []).filter(entry => entry.managed).map(entry => [entry.intent.id, entry.intent])
      : [],
  )
  const live = !refreshing && !unavailable && status.panel.reachable
  const names = useRef(new Map<string, HTMLSpanElement>())
  const byId = new Map(servers.map(server => [server.id, server]))
  const dependencies = new Map<string, string[]>()
  const dependents = new Map<string, string[]>()
  for (const { id, config } of byId.values()) {
    if (!Array.isArray(config.dependsOn)) continue
    const ids = [...new Set(config.dependsOn.filter(value => typeof value === 'string' && value !== id))]
    dependencies.set(id, ids)
    for (const target of ids) {
      const callers = dependents.get(target) ?? []
      callers.push(id)
      dependents.set(target, callers)
    }
  }
  const serverName = (id: string) => (
    <span className="hh-item-name hh-server-target" tabIndex={-1} ref={node => {
      if (node) names.current.set(id, node)
      else names.current.delete(id)
    }}>{id}</span>
  )
  const related = (ids: string[] | undefined, requiredBy = false) => {
    if (!ids?.length) return null
    const items = ids.map(id => {
      const target = byId.get(id)
      const warning = !unavailable && status.panel.reachable && !requiredBy ? dependencyWarning(target, t) : null
      if (uiStyle === 'compact' && !warning) return null
      return (
        <span className="hh-relation" key={id}>
          {target
            ? <button type="button" className="hh-link hh-relation-jump" onClick={() => names.current.get(id)?.focus()}>{id}</button>
            : <span>{id}</span>}
          {live && warning && <Chip tone="warn">{warning}</Chip>}
        </span>
      )
    })
    return items.some(Boolean)
      ? <Spec label={t(requiredBy ? 'serversRequiredBy' : 'serversDependsOn')}><span className="hh-relations">{items}</span></Spec>
      : null
  }
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ScopedSelection<string> | null>(null)
  const [deleting, setDeleting] = useState<ScopedSelection<string> | null>(null)
  const [freeing, setFreeing] = useState<ScopedSelection<string> | null>(null)
  const [freeNote, setFreeNote] = useState<ScopedSelection<string> | null>(null)

  const editingId = scopedSelection(workspace, editing)
  const deletingId = scopedSelection(workspace, deleting)
  const freeingId = scopedSelection(workspace, freeing)
  const freeNoteText = scopedSelection(workspace, freeNote)

  const openCreate = (): void => {
    setCreating(true)
    setEditing(null)
    setDeleting(null)
    setFreeing(null)
  }

  const openEdit = (id: string): void => {
    setCreating(false)
    setEditing({ workspace, value: id })
    setDeleting(null)
    setFreeing(null)
  }

  const closeEditor = (): void => {
    setCreating(false)
    setEditing(null)
  }

  const submitCreate = async (draft: EntryDraft): Promise<void> => {
    const entry = createBodyFromDraft(draft)
    if (entry === null) return
    const envelope = await run('servers.create', () => rpc('servers.create', createPayload(workspace, entry)))
    if (envelope.ok) closeEditor()
  }

  const submitUpdate = async (id: string, draft: EntryDraft, stored: ServerEntryView): Promise<void> => {
    const patch = patchFromDraft(stored.config, draft)
    if (patch === null) {
      setEditing(null)
      return
    }
    const envelope = await run(busyKey(workspace, 'servers.update', id), () =>
      rpc('servers.update', updatePayload(workspace, id, patch)))
    if (envelope.ok) setEditing(null)
  }

  const removeEntry = async (id: string): Promise<void> => {
    setDeleting(null)
    await run(busyKey(workspace, 'servers.delete', id), () => rpc('servers.delete', deletePayload(workspace, id)))
  }

  const freePort = async (server: ServerEntryView): Promise<void> => {
    setFreeing(null)
    const envelope = await run(busyKey(workspace, 'servers.freePort', server.id), () =>
      rpc('servers.freePort', lifecyclePayload(workspace, server.id)))
    if (!envelope.ok) {
      setFreeNote({ workspace, value: t('serversPortRefused', { message: envelope.error.message }) })
      return
    }
    const value = envelope.value as FreePortResult | null
    const port = value?.port ?? server.config.port ?? EMPTY
    if (value?.free === true) {
      setFreeNote({ workspace, value: t('serversPortFreed', { port }) })
      return
    }
    setFreeNote({
      workspace,
      value: value?.skipped !== undefined && value.skipped.length > 0
        ? t('serversPortSkipped')
        : t('serversPortHeld', { port }),
    })
  }

  const freeTarget = freeingId === null ? null : servers.find(server => server.id === freeingId) ?? null

  return (
    <Section
      icon={<IconLayers />}
      title={t('serversTitle')}
      action={unavailable ? null : <Chip>{serversRunning(servers, t)}</Chip>}
    >
      <Hint>
        {`${t('serversWorkspace')} `}
        <Code>{workspace}</Code>
        {' · '}
        {status.panel.url === null
          ? t('serversHintNoPanel')
          : (
              <>
                {`${t('serversHintPanel')} `}
                <Link href={status.panel.url}>{status.panel.url}</Link>
              </>
            )}
      </Hint>

      {serversError === null
        ? null
        : (
            <FailureNote
              title={t('errorTitle')}
              detail={`${serversError.code} — ${serversError.message}`}
            />
          )}

      <div className="hh-btn-row">
        <Button
          variant="primary"
          disabled={offline || creating}
          onClick={openCreate}
        >
          {t('serversAdd')}
        </Button>
      </div>

      {creating
        ? (
            <EntryEditor
              key="create"
              t={t}
              title={t('serversCreateTitle')}
              initial={draftFromEntry({ id: '', command: '' })}
              submitLabel={t('serversCreate')}
              refreshing={offline || refreshing}
              busy={busy === 'servers.create'}
              lockId={false}
              onSubmit={draft => { void submitCreate(draft) }}
              onCancel={closeEditor}
            />
          )
        : null}

      {freeTarget === null
        ? null
        : (
            <Note tone="warn" title={t('serversFreePortTitle', { port: dash(freeTarget.config.port) })}>
              <p>{t('serversFreePortBody')}</p>
              <div className="hh-note-actions">
                <Button onClick={() => setFreeing(null)}>{t('confirmCancel')}</Button>
                <Button
                  variant="danger"
                  disabled={offline}
                  busy={busy === busyKey(workspace, 'servers.freePort', freeTarget.id)}
                  onClick={() => { void freePort(freeTarget) }}
                >
                  {t('serversFreePortGo')}
                </Button>
              </div>
            </Note>
          )}

      {freeNoteText === null ? null : <Hint>{freeNoteText}</Hint>}

      {servers.length === 0
        ? unavailable ? null : <Hint>{t('serversEmpty')}</Hint>
        : (
            <div className={uiStyle === 'detailed' ? 'hh-cards' : 'hh-list'}>
              {servers.map((server) => {
                const config = server.config
                const editor = editingId === server.id
                  ? (
                      <EntryEditor
                        key={`edit:${server.id}`}
                        t={t}
                        title={t('serversEditTitle', { id: server.id })}
                        initial={draftFromEntry(config)}
                        stored={config}
                        refreshing={refreshing || busy !== null}
                        offline={unavailable || !status.panel.reachable || server.status === 'unknown'}
                        managed={intents.has(server.id)}
                        submitLabel={t('serversSave')}
                        busy={busy === busyKey(workspace, 'servers.update', server.id)}
                        lockId
                        onSubmit={draft => { void submitUpdate(server.id, draft, server) }}
                        onCancel={() => setEditing(null)}
                      />
                    )
                  : null
                const confirmation = deletingId === server.id
                  ? (
                      <Note tone="warn" title={t('serversDeleteTitle', { id: server.id })}>
                        <p>{t('serversDeleteBody', { workspace })}</p>
                        <div className="hh-note-actions">
                          <Button onClick={() => setDeleting(null)}>{t('confirmCancel')}</Button>
                          <Button
                            variant="danger"
                            disabled={offline}
                            busy={busy === busyKey(workspace, 'servers.delete', server.id)}
                            onClick={() => { void removeEntry(server.id) }}
                          >
                            {t('serversDeleteGo')}
                          </Button>
                        </div>
                      </Note>
                    )
                  : null
                const actions = (
                  <ServerActions
                    handoff={server.status === 'conflict' && status.settings.manageDsh === true
                      && status.surface !== 'desktop' && workspace === status.workspace
                      && server.id === (status.defaultEntryId ?? 'dsh')}
                    t={t}
                    workspace={workspace}
                    server={server}
                    run={run}
                    busy={busy}
                    offline={offline}
                    onEdit={() => openEdit(server.id)}
                    onDelete={() => { setDeleting({ workspace, value: server.id }); setEditing(null); setCreating(false) }}
                    onFreePort={() => { setFreeing({ workspace, value: server.id }); setEditing(null); setCreating(false) }}
                  />
                )

                const troubleshooting = live
                  ? <Troubleshooting server={server} workspace={workspace} panelUrl={status.panel.url} t={t} />
                  : null
                if (uiStyle === 'detailed') {
                  const args = (config.args ?? []).join(' ')
                  const cwd = config.cwd ?? ''
                  const persistent = config.persistent ?? intents.get(server.id)?.persistent
                  return (
                    <article className="hh-card" key={server.id}>
                      <div className="hh-card-head">
                        {serverName(server.id)}
                        <StatusChip t={t} server={server} />
                        {persistent === true
                          ? (
                              <span title={t('serversPersistentHint')}>
                                <Chip tone="accent">{t('serversPersistent')}</Chip>
                              </span>
                            )
                          : null}
                        <span className="hh-item-spacer" />
                        <span className="hh-item-actions">{actions}</span>
                      </div>

                      {/* The card face is the server's live state; its config is one
                          disclosure down, not the first thing a person reads. */}
                      {troubleshooting}
                      <div className="hh-card-facts">
                        <Spec label={t('serversUrl')}>
                          {server.url === null ? dash(server.url) : <Link href={server.url}>{server.url}</Link>}
                        </Spec>
                        <Spec label={t('serversPid')}>{dash(server.pid)}</Spec>
                        <Spec label={t('serversPort')}>{dash(config.port)}</Spec>
                        <Spec label={t('serversAutostart')}>
                          {config.autostart === undefined ? EMPTY : config.autostart ? t('yes') : t('no')}
                        </Spec>
                      </div>

                      {related(dependencies.get(server.id))}
                      {related(dependents.get(server.id), true)}
                      {server.recentEvents?.length ? (
                        <Details label={t('serversRecentEvents')}>
                          {server.recentEvents.map(({ ts, type, outcome, actor, via }, index) => (
                            <Spec key={index} label={new Date(ts).toLocaleString()}>
                              {[type, outcome, actor, via].filter(Boolean).join(' · ')}
                            </Spec>
                          ))}
                        </Details>
                      ) : null}

                      <Details label={t('serversConfiguration')}>
                        <Spec label={t('serversCommand')}>
                          <OneLine text={config.command ?? ''} />
                        </Spec>
                        <Spec label={t('serversArgs')}><OneLine text={args} /></Spec>
                        <Spec label={t('serversCwd')}>
                          {cwd.length === 0
                            ? EMPTY
                            : (
                                <span className="hh-nowrap" title={cwd}>
                                  <Code>{shortenPath(cwd)}</Code>
                                </span>
                              )}
                        </Spec>
                        <Spec label={t('serversOnPortConflict')}>{dash(config.onPortConflict)}</Spec>
                        <Spec label={t('serversHealth')}>{healthLine(config.health, config.port ?? null, t)}</Spec>
                        <Spec label={t('serversRestartPolicy')}>{restartLine(config.restart, t)}</Spec>
                      </Details>

                      <Details label={t('serversRawConfig')}>
                        <pre className="hh-output">{JSON.stringify(config, null, 2)}</pre>
                      </Details>

                      {editor}
                      {confirmation}
                    </article>
                  )
                }
                return (
                  <Fragment key={server.id}>
                    <div className="hh-item">
                      <span className="hh-item-main">
                        {serverName(server.id)}
                        <StatusChip t={t} server={server} />
                        {server.url === null ? null : <Link href={server.url}>{server.url}</Link>}
                      </span>
                      <span className="hh-item-spacer" />
                      {server.pid === null
                        ? null
                        : <span className="hh-item-meta">{`${t('serversPid')} ${server.pid}`}</span>}
                      <span className="hh-item-actions">{actions}</span>
                    </div>
                    {related(dependencies.get(server.id))}
                    {troubleshooting}
                    {editor}
                    {confirmation}
                  </Fragment>
                )
              })}
            </div>
          )}
    </Section>
  )
}
