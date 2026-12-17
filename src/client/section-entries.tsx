import type { EntryIntent } from '../shared/contracts.js'
import { rpc } from './api.js'
import { DshNetwork } from './dsh-network.js'
import { dash, formatDrift } from './format.js'
import { IconTerminal } from './icons.js'
import type { SectionProps } from './props.js'
import { Button, Chip, Hint, Note, Section, Switch } from './ui.js'

/**
 * The entry this page manages — the harness itself. Its id comes from the host
 * (`defaultEntryId`, an operator override); `dsh` is only the fallback for a
 * host older than that field.
 */
function managedId(status: SectionProps['status']): string {
  return status.defaultEntryId ?? 'dsh'
}

/** The managed entry's controls, without the outer card: a subsection of Panel settings. */
export function EntriesSettingsBody({ t, status, run, busy }: SectionProps) {
  const entries = (status.entries ?? []).filter(entry => entry.intent.id !== managedId(status) || (status.settings.manageDsh && status.surface !== 'desktop'))
  const manageDsh = status.settings.manageDsh === true
  const windows = status.boot.platform === 'win32'
  const desktop = status.surface === 'desktop'
  const id = managedId(status)

  const managed = entries.find(entry => entry.intent.id === id && entry.managed)?.live

  const setManage = (enabled: boolean): void => {
    if (enabled) {
      // The host fills the platform defaults for the keys this draft omits.
      const intent = { id, autostart: true } as unknown as EntryIntent
      void run('entries.apply', () => rpc('entries.apply', { intents: [intent] }))
    }
    else {
      void run('entries.remove', () => rpc('entries.remove', { id }))
    }
  }

  return (
    <>
      <Switch
        label={t('entriesManage', { id })}
        checked={desktop ? false : manageDsh}
        disabled={busy !== null || desktop}
        onChange={setManage}
      />
      {desktop
        ? <Note tone="warn">{t('entriesManageDesktop', { id })}</Note>
        : <Hint>{t('entriesManageNote', { id })}</Hint>}

      {windows && manageDsh && !desktop ? <Note tone="warn">{t('entriesManageWinWarning', { id })}</Note> : null}

      {entries.length === 0
        ? null
        : (
            <div className="hh-list">
              {entries.map((entry) => {
                const live = entry.live
                return (
                  <div className="hh-item" key={entry.intent.id}>
                    <span className="hh-item-main">
                      <span className="hh-item-name">{entry.intent.id}</span>
                      <Chip tone={entry.exists ? 'ok' : 'bad'}>
                        {entry.exists ? t('entriesExists') : t('entriesMissing')}
                      </Chip>
                      <Chip>{entry.managed ? t('entriesManaged') : t('entriesUnmanaged')}</Chip>
                      {entry.drift.length > 0
                        ? <Chip tone="warn">{`${t('entriesDrift')} ${formatDrift(entry.drift)}`}</Chip>
                        : null}
                    </span>
                    <span className="hh-item-spacer" />
                    {entry.intent.id === id && entry.managed && live?.status === 'conflict'
                      ? (
                          <Button disabled={busy !== null} onClick={() => {
                            if (window.confirm(t('restartDshConfirm', { id })))
                              void run('servers.restart', () => rpc('servers.restart', { id, workspace: status.workspace, handoff: true }))
                          }}>
                            {t('serversRestart')} {id}
                          </Button>
                        )
                      : null}
                    <span className="hh-item-meta">
                      {live === null
                        ? t('entriesNotRunning')
                        : `${dash(live.status)}${live.pid === null ? '' : ` · pid ${live.pid}`}`}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
      {manageDsh && !desktop && managed?.config && (
        <DshNetwork key={JSON.stringify([status.workspace, id, managed.config.bind, managed.config.args])}
          config={managed.config} t={t} status={status} busy={busy} run={run} />
      )}
    </>
  )
}
