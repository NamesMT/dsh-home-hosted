import { useEffect, useState } from 'react'
import type { Envelope, HomeHostedStatus, PanelStatus, TokenState } from '../shared/contracts.js'

/** One process holding the panel's port, as the host reports it. */
export interface PortHolderView {
  pid: number
  name: string | null
  command: string | null
  detail: string | null
  /** The plugin refuses to stop this one: it is this dsh or the panel itself. */
  protected?: boolean
}
import { rpc } from './api.js'
import type { TranslateFn } from './context.js'
import { CLI_SOURCE_KEYS, dash, effectiveCandidates, shortenPath, TOKEN_KEYS, WRITE_VIA_KEYS } from './format.js'
import { IconPanel, IconWarning } from './icons.js'
import type { SectionProps } from './props.js'
import { Button, Chip, Code, CommandBox, Details, Hint, Link, Note, Option, OutputNote, Section, Spec, Tag } from './ui.js'

/** The measured token states a person must act on, whether or not the panel answers. */
const TOKEN_WARNING_KEYS: Partial<Record<TokenState, string>> = {
  absent: 'panelTokenWarnAbsent',
  present: 'panelTokenWarnPresent',
  stale: 'panelTokenWarnStale',
}

/**
 * Whether the token is the reason this page cannot reach the panel. A measured
 * `absent`/`present`/`stale` always warns; an unmeasured `unknown` warns only
 * when the panel process was started (`url` is known) — its silence is then
 * token-shaped. An `enrolled` token, or a panel that was never started (no
 * `url`, so no token could have been enrolled against it), does not warn.
 */
function tokenWarningKey(panel: Pick<PanelStatus, 'reachable' | 'token' | 'url'>): string | undefined {
  if (panel.token === 'enrolled') return undefined
  if (panel.token !== 'unknown') return TOKEN_WARNING_KEYS[panel.token]
  return panel.url === null ? undefined : 'panelTokenWarnUnreachable'
}

/**
 * The outcome note for a reclaim: the host's own settled detail is shown when it
 * has one, so a panel that never answered is reported as "not proved yet" rather
 * than claiming an acceptance that never happened.
 */
export function reclaimNote(envelope: Envelope<unknown>, t: TranslateFn): string {
  if (!envelope.ok) return t('panelTokenRegenerateFailed', { message: envelope.error.message })
  const settled = (envelope.value as HomeHostedStatus | null | undefined)?.panel
  return settled !== undefined && settled.detail.length > 0
    ? settled.detail
    : t('panelTokenRegenerated')
}

/**
 * The code a *dropped transport* carries, as a value rather than a message.
 *
 * `rpc()` catches its own fetch failure and returns `failure('network', …)` — it never throws —
 * so `'network'` is what a stop arrives as when the caller's own connection dies, and it has to
 * be named here. The check used to be `code === 'client'`, which only `page.tsx`'s `run()` catch
 * produces (when the *call* throws rather than returning an envelope) and which `rpc` never can:
 * the branch was unreachable on the real path, so stopping the panel showed
 * **"The panel did not stop: Failed to fetch"** — the false claim this function exists to avoid.
 *
 * A dropped transport is not a failure, so it reads as "stopping" rather than "did not stop".
 * A persistent entry survives `down` and the panel usually answers, but a non-persistent entry,
 * or a panel that is already wedged, still loses the connection — hence the defensive branch.
 */
const DROPPED_TRANSPORT = new Set(['network', 'no-fetch', 'client'])

/** The note a stop attempt leaves behind. */
export function stopNoteFor(envelope: Envelope<unknown>, t: TranslateFn): string {
  if (!envelope.ok)
    return DROPPED_TRANSPORT.has(envelope.error.code) ? t('panelStopping') : t('panelStopFailed', { message: envelope.error.message })
  return (envelope.value as { detail?: string } | null)?.detail || t('panelStopped')
}

/**
 * Does this failure detail say the panel could not bind its port because something else holds it?
 *
 * Matching the CLI's own words rather than an exit code, because an exit code is 1 for every
 * failure. home-hosted 0.20.2 prints `control port 3999 is already in use — another home-hosted,
 * or something else on this port`, and the pid it names goes only to the panel's log — so the page
 * recovers the port from the sentence and looks the holder up itself.
 */
export function portConflictFrom(detail: string): number | null {
  const match = /(?:control )?port (\d{1,5}) is already in use/i.exec(detail)
  if (match === null)
    return null
  const port = Number(match[1])
  return port >= 1 && port <= 65535 ? port : null
}

/**
 * The note a start/replace attempt leaves behind.
 *
 * The host answers a *successful* envelope whose payload is
 * `PanelControlResult { ok: false, detail }` — a CLI that exited non-zero, or a
 * helper that never spawned. Reading only `envelope.ok` would let the button
 * return in silence, which is exactly the failure this exists to surface.
 */
export function controlNoteFor(
  envelope: Envelope<unknown>,
  t: TranslateFn,
  action: 'start' | 'replace',
): string | null {
  const failed = action === 'start' ? 'panelStartFailed' : 'panelReplaceFailed'
  if (!envelope.ok)
    return t(failed, { message: envelope.error.message })
  const value = envelope.value as { ok?: boolean, detail?: string } | null | undefined
  if (value?.ok === false)
    return t(failed, { message: value.detail ?? '' })
  return value?.detail && value.detail.length > 0 ? value.detail : null
}

/** Draft-then-commit numeric field: empty means `null`, invalid reverts. */
/**
 * The panel's state root. Blank means automatic; Enter or Apply commits, because a change reloads
 * the plugin onto another panel and must not happen on a stray blur.
 */
function HomeField({ value, current, label, hint, applyLabel, disabled, onChange }: {
  value: string | null
  /** The root in use, shown as the placeholder of a blank field. */
  current: string
  label: string
  hint: string
  applyLabel: string
  disabled: boolean
  onChange: (home: string | null) => void
}) {
  const [draft, setDraft] = useState(value ?? '')
  useEffect(() => {
    setDraft(value ?? '')
  }, [value])
  const next = draft.trim() === '' ? null : draft.trim()
  const commit = (): void => {
    if (next !== value) onChange(next)
  }

  return (
    <div className="hh-field-block">
      <div className="hh-field hh-field-home">
        <label className="hh-field-label" htmlFor="hh-panel-home">{label}</label>
        <input
          id="hh-panel-home"
          className="hh-input"
          type="text"
          spellCheck={false}
          value={draft}
          placeholder={current}
          disabled={disabled}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') commit() }}
        />
        <Button disabled={disabled || next === value} onClick={commit}>{applyLabel}</Button>
      </div>
      <Hint>{hint}</Hint>
    </div>
  )
}

function PortField({ value, label, hint, invalidLabel, placeholder, disabled, onChange }: {
  value: number | null
  label: string
  hint: string
  invalidLabel: string
  /** What an empty field falls back to, so blank is not a mystery. */
  placeholder?: string
  disabled: boolean
  onChange: (port: number | null) => void
}) {
  const [draft, setDraft] = useState(value === null ? '' : String(value))
  useEffect(() => {
    setDraft(value === null ? '' : String(value))
  }, [value])

  const parsed = draft.trim() === '' ? null : Number(draft)
  const invalid = parsed !== null && (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535)
  const commit = (): void => {
    if (invalid) {
      setDraft(value === null ? '' : String(value))
      return
    }
    if (parsed !== value) onChange(parsed)
  }

  return (
    <div className="hh-field-block">
      <div className="hh-field">
        <label className="hh-field-label" htmlFor="hh-panel-port">{label}</label>
        <input
          id="hh-panel-port"
          className="hh-input"
          type="number"
          value={draft}
          placeholder={placeholder}
          disabled={disabled}
          onChange={event => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => { if (event.key === 'Enter') commit() }}
        />
      </div>
      <Hint>{invalid ? invalidLabel : hint}</Hint>
    </div>
  )
}

export function PanelSection({ t, status, run, updateSettings, busy, uiStyle }: SectionProps) {
  const panel = status.panel
  const cli = status.cli
  const instances = status.instances ?? []
  const preferred = cli?.prefer ?? status.settings.cli?.prefer ?? 'pinned'
  const [confirming, setConfirming] = useState(false)
  const [installOutput, setInstallOutput] = useState<string | null>(null)
  const [tokenNote, setTokenNote] = useState<string | null>(null)
  const [confirmingStop, setConfirmingStop] = useState(false)
  const [stopNote, setStopNote] = useState<string | null>(null)
  const [controlNote, setControlNote] = useState<string | null>(null)
  /** The port a failed start could not bind, once the holder is known and worth offering to stop. */
  const [conflict, setConflict] = useState<{ port: number, holders: PortHolderView[] } | null>(null)
  /** The claim popover, which is a confirm step: killing a process is not undoable. */
  const [confirmingClaim, setConfirmingClaim] = useState(false)
  /** A password generated by the reset button; shown once, never stored. */
  const [resetPassword, setResetPassword] = useState<string | null>(null)

  const tokenWarning = tokenWarningKey(panel)

  const cliVersion = cli?.version ?? null
  const versionsKnown = cliVersion !== null && panel.version !== null
  const needsReplace = panel.reachable && versionsKnown && cliVersion !== panel.version

  const { dependency, global } = cli === undefined
    ? { dependency: null, global: null }
    : effectiveCandidates(cli)
  const commands = cli === undefined
    ? []
    : [`pnpm add -g home-hosted@${cli.expectedRange}`, `npm install -g home-hosted@${cli.expectedRange}`]

  const choose = (prefer: 'pinned' | 'global'): void => {
    updateSettings(current => ({ ...current, cli: { ...current.cli, prefer } }))
  }

  const installGlobal = async (): Promise<void> => {
    const envelope = await run('cli.installGlobal', () => rpc('cli.installGlobal', {}))
    if (!envelope.ok) {
      setInstallOutput(t('panelInstallFailed', { message: envelope.error.message }))
      return
    }
    const value = envelope.value as { ok?: boolean, detail?: string, output?: string } | null
    // The installer's own output is the useful text; when it never ran there is
    // none, so the host's detail is what says why.
    if (value?.ok === false)
      setInstallOutput(value.output && value.output.length > 0 ? value.output : t('panelInstallFailed', { message: value.detail ?? '' }))
    else
      setInstallOutput(typeof value?.output === 'string' ? value.output : null)
  }

  const regenerate = async (): Promise<void> => {
    setTokenNote(reclaimNote(await run('panel.reclaimToken', () => rpc('panel.reclaimToken', {})), t))
  }

  /**
   * Set a new panel password through the panel's own CLI.
   *
   * This is the locked-out recovery path, so it must not depend on anything the panel could
   * refuse: the host runs `set-password` with a generated value and returns it here. The
   * password is dropped as soon as the section re-reads its status (a reload, or the next
   * refresh) — that is what "shown once" means, and nothing on either side stores it.
   */
  const resetPasswordNow = async (): Promise<void> => {
    const envelope = await run('panel.resetPassword', () => rpc('panel.resetPassword', {}))
    if (!envelope.ok) {
      setResetPassword(null)
      setControlNote(envelope.error.message)
      return
    }
    const value = envelope.value as { password?: unknown } | null
    setResetPassword(typeof value?.password === 'string' ? value.password : null)
    setControlNote(null)
  }

  /**
   * After a failed start, find out whether the failure was a port conflict and who holds it.
   *
   * Kept out of `controlNoteFor` so that stays a pure sentence: this makes a second round trip,
   * and only when the detail actually looks like a conflict.
   */
  const inspectConflict = async (note: string | null): Promise<void> => {
    const port = note === null ? null : portConflictFrom(note)
    if (port === null) {
      setConflict(null)
      return
    }
    /**
     * Through `run`, like every other call in this section. Calling `rpc` directly skipped the
     * section's own runner — so the failure was never surfaced, `busy` never covered it, the
     * status never refreshed afterwards, and the call could not be stubbed, which is how the
     * conflict panel silently failed to appear at all.
     */
    const envelope = await run('panel.portHolders', () => rpc('panel.portHolders', { port }))
    if (!envelope.ok) {
      setConflict(null)
      return
    }
    const value = envelope.value as { port: number, holders: PortHolderView[] }
    setConflict({ port: value.port, holders: value.holders })
  }

  /** Stop the holders and try again, so the person does not have to click Start twice. */
  const claimPort = async (): Promise<void> => {
    if (conflict === null)
      return
    setConfirmingClaim(false)
    const claimed = await run('panel.claimPort', () => rpc('panel.claimPort', { port: conflict.port }))
    if (!claimed.ok) {
      setControlNote(claimed.error.message)
      return
    }
    const value = claimed.value as { ok?: boolean, detail?: string }
    if (value?.ok === false) {
      setControlNote(value.detail ?? '')
      return
    }
    setConflict(null)
    await startPanel()
  }

  /**
   * Start, then follow up a port conflict.
   *
   * Declared after `inspectConflict` and `claimPort` on purpose: these are `const` bindings, so a
   * reference evaluated before the declaration is a temporal-dead-zone throw, and the catch in
   * `run` would swallow it as "the call failed" — the conflict panel simply never appeared.
   */
  const startPanel = async (): Promise<void> => {
    setConfirmingClaim(false)
    const note = controlNoteFor(await run('panel.start', () => rpc('panel.start', {})), t, 'start')
    setControlNote(note)
    await inspectConflict(note)
  }

  const replacePanel = async (): Promise<void> => {
    setConfirming(false)
    setControlNote(controlNoteFor(await run('panel.takeover', () => rpc('panel.takeover', {})), t, 'replace'))
  }

  const stopPanel = async (): Promise<void> => {
    setConfirmingStop(false)
    // If this harness is one of the panel's servers, the answer may never
    // arrive; say what is happening before asking, not after.
    setStopNote(t('panelStopping'))
    setStopNote(stopNoteFor(await run('panel.stop', () => rpc('panel.stop', {})), t))
  }

  return (
    <Section icon={<IconPanel />} title={t('panelTitle')}>
      {tokenWarning === undefined
        ? null
        : (
            <Note tone="warn" title={t('panelTokenWarningTitle')}>
              <p>{t(tokenWarning)}</p>
              {panel.sharedScopes === undefined ? null : <p>{t('panelTokenScopes', { scopes: panel.sharedScopes.join(', ') })}</p>}
              {/* The unmeasured branch already names the panel needing a start. */}
              {panel.reachable || panel.token === 'unknown' ? null : <p>{t('panelTokenWarnPanelDown')}</p>}
              <div className="hh-note-actions">
                <Button
                  variant="primary"
                  busy={busy === 'panel.reclaimToken'}
                  onClick={() => { void regenerate() }}
                >
                  {t('panelTokenRegenerate')}
                </Button>
              </div>
            </Note>
          )}
      {tokenNote === null ? null : <Hint>{tokenNote}</Hint>}

      {/*
        The panel's first-run password, which it prints once on the machine that started it and
        never sends over its API (`defaultPassword` is `null` on purpose). On Desktop this plugin
        *is* that machine, and the printed line goes to a console nobody is shown — so the person
        meets a login screen they cannot pass. Read from the secrets file, so it works while the
        panel is refusing every request.
      */}
      {/*
        A password set from this page is shown here instead of the recovered one, and only until
        the next refresh: nothing stores it, so a reload is what "shown once" means.
      */}
      {/* `warn`, not `bad`: the reset worked, but the password on screen is about to be gone. */}
      {resetPassword === null ? null : (
        <Note tone="warn" title={t('panelPasswordResetTitle')}>
          <p>{t('panelPasswordResetBody')}</p>
          <CommandBox text={resetPassword} copyLabel={t('copy')} copiedLabel={t('copied')} />
          <p>{t('panelPasswordResetOnce')}</p>
        </Note>
      )}

      {panel.firstRunPassword === undefined
        ? null
        : (
            <Note tone="warn" title={t('panelFirstRunPasswordTitle')}>
              {panel.firstRunPassword.state === 'recorded'
                ? (
                  <>
                    <p>{t('panelFirstRunPasswordBody')}</p>
                    {/*
                      The account id, because a password is not a way in on its own. The panel signs
                      in with `{ id, secret }` and one home holds several credentials — this plugin
                      adds its own `dsh-home-hosted` account — so showing `hh` alone left someone to
                      guess the id, and the nearest guess is the plugin's, which refuses it.
                    */}
                    <Spec label={t('panelFirstRunPasswordAccount')}>
                      <Code>{panel.firstRunPassword.account}</Code>
                    </Spec>
                    <CommandBox
                      text={panel.firstRunPassword.password}
                      copyLabel={t('copy')}
                      copiedLabel={t('copied')}
                    />
                    <p>{t('panelFirstRunPasswordChange', { account: panel.firstRunPassword.account })}</p>
                  </>
                  )
                : (
                    <>
                      <p>{t('panelFirstRunPasswordLost')}</p>
                      {/*
                        The advice must be something the person can *do*. Telling a Desktop user to
                        run a CLI command was wrong twice over: the panel is started by this plugin
                        so there is no terminal in front of them, and the command named was
                        `account reset`, which the release of the time did not have (`set-password`
                        was the one). So the button runs it, with a generated secret. As of
                        home-hosted 0.20.0 that is now `account reset`, this time aimed at the
                        person's own account by id — never at the plugin's API token.
                      */}
                      <div className="hh-note-actions">
                        <Button
                          variant="primary"
                          busy={busy === 'panel.resetPassword'}
                          onClick={() => { void resetPasswordNow() }}
                        >
                          {t('panelPasswordReset')}
                        </Button>
                      </div>
                    </>
                  )}
            </Note>
          )}

      {cli === undefined ? null : (
        <>
          <div className="hh-choice" role="radiogroup" aria-label={t('panelCopy')}>
            <Option
              label={t('optionsPreferPinned')}
              hint={<Tag>{t('optionsRecommended')}</Tag>}
              meta={dependency === null ? undefined : dash(dependency.version)}
              path={dependency?.path ?? undefined}
              checked={preferred === 'pinned'}
              disabled={dependency === null || busy === 'settings'}
              onChange={() => choose('pinned')}
            />
            <Option
              label={t('optionsPreferGlobal')}
              meta={global === null ? undefined : dash(global.version)}
              path={global?.path ?? undefined}
              checked={preferred === 'global'}
              disabled={global === null || busy === 'settings'}
              onChange={() => choose('global')}
            />
          </div>
          <Hint>{t('panelCopyHint')}</Hint>
          {cli.source === 'config' ? <Hint>{t('optionsConfigOverride')}</Hint> : null}
          {cli.source === 'path' && preferred !== 'global'
            ? <Hint>{t('panelCliNotPinned', { range: cli.expectedRange })}</Hint>
            : null}
          {cli.supported ? null : <Note tone="warn">{t('panelCliUnsupported')}</Note>}
          {cli.launcherPath != null && cli.launcherVersion == null
            ? <Note tone="warn">{t('panelCliLauncherFailed')}</Note>
            : null}
        </>
      )}

      {instances.length <= 1
        ? null
        : (
            <Details label={t('panelInstances', { count: instances.length })} open={uiStyle === 'detailed'}>
              {instances.map(instance => (
                <Spec
                  key={instance.home}
                  label={instance.managed ? t('panelInstanceManaged') : t('panelInstanceOther')}
                >
                  <Code>{instance.home}</Code>
                  {instance.url === null ? null : <>{' · '}<Link href={instance.url}>{instance.url}</Link></>}
                  {` · ${instance.running ? t('stateAnswering') : t('stateNotAnswering')}`}
                  {instance.version === null ? null : ` · ${instance.version}`}
                  {instance.hosting ? ` · ${t('panelInstanceHosts')}` : null}
                </Spec>
              ))}
              <Hint>{t('panelInstancesHint')}</Hint>
            </Details>
          )}

      {needsReplace ? <Hint>{t('panelOutdated')}</Hint> : null}

      <div className="hh-btn-row">
        {panel.reachable
          ? null
          : (
              <Button
                variant="primary"
                busy={busy === 'panel.start'}
                onClick={() => { void startPanel() }}
              >
                {t('panelStart')}
              </Button>
            )}
        {panel.reachable
          ? (
              <Button
                variant="danger"
                disabled={busy !== null}
                onClick={() => setConfirmingStop(true)}
              >
                {t('panelStop')}
              </Button>
            )
          : null}
        {needsReplace && !confirming
          ? (
              <Button variant="primary" onClick={() => setConfirming(true)}>
                {t('panelReplace', { copy: t(preferred === 'global' ? 'panelCopyGlobal' : 'panelCopyPinned') })}
              </Button>
            )
          : null}
      </div>

      {stopNote === null ? null : <Hint>{stopNote}</Hint>}
      {/*
        A failed start's detail is the CLI's own output — several lines, with ANSI escapes from the
        panel's logger. `Hint` put that in a paragraph, where newlines collapse and the log arrived
        as one run-on line, which is the opposite of readable at the moment it matters most.
      */}
      {controlNote === null ? null : <OutputNote title={t('panelActionOutput')} output={controlNote} />}

      {/*
        The remedy for a port conflict. Killing whatever holds the port is not undoable, so it is
        never one click: the offer names *what* would be stopped and asks first, and the safe
        choice (Cancel) comes first in tab order. A holder this plugin refuses to stop — this dsh,
        or the panel itself — is named and carries no button at all, because an action that would
        be refused should not be offered.
      */}
      {conflict === null
        ? null
        : (
            <div className="hh-note" data-tone="warn" role="note">
              <span className="hh-note-icon" aria-hidden="true"><IconWarning size={13} /></span>
              <div className="hh-note-body">
                <strong>{t('panelPortConflictTitle', { port: String(conflict.port) })}</strong>
                {conflict.holders.length === 0
                  ? <p>{t('panelPortConflictGone')}</p>
                  : (
                      <ul className="hh-holder-list">
                        {conflict.holders.map(holder => (
                          <li key={holder.pid}>
                            <Code>{holder.name ?? `pid ${String(holder.pid)}`}</Code>
                            <span className="hh-item-meta">{`pid ${String(holder.pid)}`}</span>
                            {holder.protected === true
                              ? <Chip tone="warn">{t('panelPortConflictProtected')}</Chip>
                              : null}
                          </li>
                        ))}
                      </ul>
                    )}
                {conflict.holders.length === 0 || conflict.holders.some(holder => holder.protected !== true)
                  ? (
                      confirmingClaim
                        ? (
                            <div className="hh-note" role="alertdialog" aria-label={t('panelPortClaimTitle', { port: String(conflict.port) })}>
                              <div className="hh-note-body">
                                <strong>{t('panelPortClaimTitle', { port: String(conflict.port) })}</strong>
                                <p>{t('panelPortClaimBody')}</p>
                                <div className="hh-note-actions">
                                  <Button onClick={() => setConfirmingClaim(false)}>{t('confirmCancel')}</Button>
                                  <Button
                                    variant="danger"
                                    busy={busy === 'panel.claimPort'}
                                    onClick={() => { void claimPort() }}
                                  >
                                    {t('confirmClaimPort')}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )
                        : (
                            <div className="hh-note-actions">
                              <Button onClick={() => { void startPanel() }}>{t('retry')}</Button>
                              <Button variant="danger" onClick={() => setConfirmingClaim(true)}>
                                {t('panelPortClaim', { port: String(conflict.port) })}
                              </Button>
                            </div>
                          )
                    )
                  : null}
              </div>
            </div>
          )}

      {confirmingStop
        ? (
            <div className="hh-note" role="alertdialog" aria-label={t('panelStopTitle')}>
              <div className="hh-note-body">
                <strong>{t('panelStopTitle')}</strong>
                <p>{t('panelStopBody')}</p>
                <div className="hh-note-actions">
                  <Button onClick={() => setConfirmingStop(false)}>{t('confirmCancel')}</Button>
                  <Button
                    variant="danger"
                    busy={busy === 'panel.stop'}
                    onClick={() => { void stopPanel() }}
                  >
                    {t('confirmStop')}
                  </Button>
                </div>
              </div>
            </div>
          )
        : null}

      {needsReplace && confirming
        ? (
            <div className="hh-note" role="alertdialog" aria-label={t('panelTakeoverTitle')}>
              <div className="hh-note-body">
                <strong>{t('panelTakeoverTitle')}</strong>
                <p>{t('panelTakeoverBody', { id: status.defaultEntryId ?? 'dsh' })}</p>
                <div className="hh-note-actions">
                  <Button onClick={() => setConfirming(false)}>{t('confirmCancel')}</Button>
                  <Button
                    variant="danger"
                    busy={busy === 'panel.takeover'}
                    onClick={() => { void replacePanel() }}
                  >
                    {t('confirmReplace')}
                  </Button>
                </div>
              </div>
            </div>
          )
        : null}

      {cli !== undefined && global === null
        ? (
            <Details label={t('optionsInstallLabel')} open={uiStyle === 'detailed'}>
              <Hint>{t('optionsInstallHint')}</Hint>
              <CommandBox text={commands.join('\n')} copyLabel={t('copy')} copiedLabel={t('copied')} />
              <div className="hh-btn-row">
                <Button busy={busy === 'cli.installGlobal'} onClick={() => { void installGlobal() }}>
                  {t('optionsInstall')}
                </Button>
              </div>
              {installOutput === null ? null : <pre className="hh-output">{installOutput}</pre>}
            </Details>
          )
        : null}

      <Details label={t('details')} open={uiStyle === 'detailed'}>
        <PortField
          value={status.settings.panel?.port ?? null}
          label={t('panelPort')}
          hint={panel.reachable ? t('panelPortHint') : t('panelPortFree')}
          invalidLabel={t('panelPortInvalid')}
          placeholder={panel.configPort == null ? undefined : String(panel.configPort)}
          disabled={panel.reachable || busy !== null}
          onChange={port => updateSettings(current => ({ ...current, panel: { ...current.panel, port } }))}
        />

        <HomeField
          value={status.settings.panel?.home ?? null}
          current={status.panelRoot ?? ''}
          label={t('panelHomeField')}
          hint={status.panelRootSource === 'env' ? t('panelHomeEnv') : t('panelHomeHint')}
          applyLabel={t('panelHomeApply')}
          disabled={status.panelRootSource === 'env' || busy !== null}
          onChange={home => updateSettings(current => ({ ...current, panel: { ...current.panel, home } }))}
        />

        {status.panelRootSource !== 'legacy' ? null : <Hint>{t('panelRootLegacy')}</Hint>}
        <Spec label={t('panelHome')}>
          <Code>{panel.home}</Code>
          {status.bootUnitName === undefined ? null : <>{' · '}{status.bootUnitName}</>}
        </Spec>
        <Spec label={t('panelUrl')}>
          {panel.url === null ? dash(panel.url) : <Link href={panel.url}>{panel.url}</Link>}
        </Spec>
        <Spec label={t('panelVersion')}>{dash(panel.version)}</Spec>
        <Spec label={t('panelPid')}>{dash(panel.pid)}</Spec>
        <Spec label={t('panelWriteVia')}>{t(WRITE_VIA_KEYS[panel.writeVia] ?? 'writeViaNone')}</Spec>
        <Spec label={t('panelToken')}>{t(TOKEN_KEYS[panel.token] ?? 'tokenUnknown')}</Spec>
        {cli === undefined
          ? null
          : (
              <>
                <Spec label={t('panelCliSource')}>
                  {`${t(CLI_SOURCE_KEYS[cli.source] ?? 'panelCliMissing')} · ${dash(cli.version)}`}
                </Spec>
                <Spec label={t('panelCliPath')}><Code>{dash(cli.path)}</Code></Spec>
                {/*
                  How the copy was chosen, in the plugin's own words. The hints above name the
                  *cases* this page anticipated; this line is what says why a fallback happened,
                  which a `hh.exe` found on PATH could otherwise do in silence.
                */}
                {cli.detail.length > 0 ? <Hint>{cli.detail}</Hint> : null}
              </>
            )}
        {panel.detail.length > 0 ? <Hint>{panel.detail}</Hint> : null}
      </Details>
    </Section>
  )
}
