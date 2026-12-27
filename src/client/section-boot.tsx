import { useState } from 'react'
import type { Envelope } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { FreshBootAttempt } from './boot.js'
import { bootAttemptView, bootMechanisms, bootRefusal, effectiveBootMechanism, isSwitchingMechanism, visibleBootAttempt } from './boot.js'
import { BOOT_STATE_KEYS, dash } from './format.js'
import type { SectionProps } from './props.js'
import { Button, Code, CommandBox, Details, FailureNote, Hint, Note, Spec } from './ui.js'

/**
 * The mechanisms this platform can actually use, as selector options for the group that owns the
 * selector.
 */
export function bootMechanismOptions(status: SectionProps['status'], t: SectionProps['t']): Array<{ value: string, label: string }> {
  const candidates = status.boot.candidates ?? []
  return bootMechanisms(candidates, status.settings.autostart.mechanism).map(mechanism => ({
    value: mechanism,
    label: mechanism === 'auto' ? t('bootMechanismAuto') : mechanism,
  }))
}

/** What the Autostart controls do, without the outer card: a subsection of Panel settings. */
export function BootSettingsBody({ t, status, run, busy, uiStyle }: SectionProps) {
  const boot = status.boot
  const autostart = status.settings.autostart
  const candidates = boot.candidates ?? []
  const selected = effectiveBootMechanism(candidates, autostart.mechanism)
  const commands = boot.commands ?? []
  const [freshFailure, setFreshFailure] = useState<FreshBootAttempt | null>(null)
  const installing = busy === 'boot.install' || busy === 'boot.uninstall'

  const switching = selected !== 'auto' && isSwitchingMechanism(boot.mechanism, selected)

  // The option values are internal names (`systemd-system`), so the page shows the host's own
  // sentence for each: under the picker for the selected one, in `Details` for the installed one.
  const reasonFor = (mechanism: string): string | null =>
    candidates.find(candidate => candidate.mechanism === mechanism)?.reason ?? null
  // What Automatic would install next: the host resolves `auto` to `recommended`. The field may be
  // absent, because the page is bundled separately from the host and can meet an older one.
  const autoTarget = typeof boot.recommended === 'string'
    && boot.recommended.length > 0
    && boot.recommended !== boot.mechanism
    ? boot.recommended
    : null
  const autoNote = autoTarget === null
    ? t('bootMechanismAutoHint')
    : `${t('bootMechanismAutoHint')} ${t('bootMechanismAutoPicks', { mechanism: autoTarget })}`
  const mechanismNote = selected === 'auto'
    ? autoNote
    : reasonFor(selected)
  const installedNote = boot.mechanism === null ? null : reasonFor(boot.mechanism)
  const installed = boot.mechanism !== null

  // Enabling an entry that does not start anything proves nothing, so the host
  // hands the running panel to it; the page says so before the button is pressed.
  // The panel stops, but a persistent entry (what this plugin writes) keeps this
  // session alive, so the page keeps working and re-reads the panel afterwards.
  const handover = status.panel.reachable && !switching && !installed
  const switchWarning = status.panel.reachable && switching

  const actionLabel = (action: 'install' | 'uninstall'): string =>
    t(action === 'install' ? 'bootActionInstall' : 'bootActionUninstall')

  const attempt = async (action: 'install' | 'uninstall'): Promise<void> => {
    const envelope = await run(`boot.${action}`, async (): Promise<Envelope<unknown>> => action === 'install'
      ? rpc('boot.install', selected === 'auto' ? {} : { mechanism: selected })
      : rpc('boot.uninstall', {}))
    if (!envelope.ok) {
      setFreshFailure(null)
      return
    }
    const refusal = bootRefusal(envelope.value)
    setFreshFailure(refusal === null
      ? null
      : { ok: false, action, detail: refusal.detail, commands: refusal.commands, state: boot.state, mechanism: boot.mechanism })
  }

  // A persisted failure the live state contradicts is history, not news; a fresh
  // one stops being news as soon as that state moves.
  const persisted = bootAttemptView(autostart.lastAttempt)
  const shown = visibleBootAttempt(freshFailure, persisted, boot.state, boot.mechanism, selected)

  return (
    <>
      {mechanismNote !== null && mechanismNote.length > 0 ? <Hint>{mechanismNote}</Hint> : null}
      {handover ? <Hint>{t('bootHandover')}</Hint> : null}
      {switchWarning ? <Note tone="warn">{t('bootSwitchRetires')}</Note> : null}

      <div className="hh-btn-row">
        <Button
          variant={installed ? 'default' : 'primary'}
          disabled={installing || busy === 'settings' || selected === 'unsupported' || (installed && !switching && boot.state === 'enabled-running')}
          busy={busy === 'boot.install'}
          onClick={() => { void attempt('install') }}
        >
          {switching ? t('bootSwitchMode') : t('bootEnabled')}
        </Button>
        <Button
          disabled={!installed || installing}
          busy={busy === 'boot.uninstall'}
          onClick={() => { void attempt('uninstall') }}
        >
          {t('bootUninstall')}
        </Button>
        <Button
          variant="ghost"
          busy={busy === 'boot.verify'}
          onClick={() => { void run('boot.verify', () => rpc('boot.verify', {})) }}
        >
          {t('bootRecheck')}
        </Button>
      </div>

      {autostart.enabled && boot.state === 'not-installed'
        ? <Note tone="warn">{t('bootRequestedNotInstalled')}</Note>
        : null}

      {shown !== null && !shown.ok
        ? (
            <div className="hh-section-body">
              <FailureNote
                title={t('bootAttemptFailed', { action: actionLabel(shown.action) })}
                detail={shown.detail.length > 0 ? shown.detail : t('bootAttemptNoDetail')}
              />
              {shown.commands.length > 0
                ? (
                    <>
                      <Hint>{t('bootAttemptCommands')}</Hint>
                      <CommandBox
                        text={shown.commands.join('\n')}
                        copyLabel={t('copy')}
                        copiedLabel={t('copied')}
                      />
                    </>
                  )
                : null}
            </div>
          )
        : null}

      {shown !== null && shown.ok
        ? <Hint>{t('bootAttemptSucceeded', { action: actionLabel(shown.action), detail: shown.detail })}</Hint>
        : null}

      {commands.length > 0
        ? (
            <Details label={t('bootCommandsLabel')} open={uiStyle === 'detailed'}>
              <Hint>{t('bootCommandsExplain')}</Hint>
              <CommandBox text={commands.join('\n')} copyLabel={t('copy')} copiedLabel={t('copied')} />
            </Details>
          )
        : null}

      <Details label={t('details')} open={uiStyle === 'detailed'}>
        <Spec label={t('bootState')}>{t(BOOT_STATE_KEYS[boot.state] ?? 'bootStateUnsupported')}</Spec>
        <Spec label={t('bootBootCapable')}>{boot.bootCapable ? t('yes') : t('no')}</Spec>
        <Spec label={t('bootPrivileged')}>{boot.privileged ? t('yes') : t('no')}</Spec>
        <Spec label={t('bootUnitPath')}><Code>{dash(boot.unitPath)}</Code></Spec>
        <Spec label={t('bootMechanism')}>{dash(boot.mechanism)}</Spec>
        {installedNote === null ? null : <Hint>{installedNote}</Hint>}
        {boot.detail.length > 0 ? <Hint>{boot.detail}</Hint> : null}
      </Details>
    </>
  )
}
