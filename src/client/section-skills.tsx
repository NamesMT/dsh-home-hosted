/**
 * The agent skill: what tells a coding agent how to drive the panel.
 *
 * dsh sessions get it on their own: the plugin installs it into dsh's skills root while the
 * `dshSkill` setting is on. Other agents on the machine — Claude Code, Codex, Cursor, … — get it only
 * from the explicit install here, because that choice reaches beyond dsh.
 *
 * Read on mount rather than carried in `status`: it inspects the home directory, and the status
 * poll runs every few seconds.
 */
import { useEffect, useState } from 'react'
import type { SkillsResult, SkillTargetView } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { SectionProps } from './props.js'
import { Button, Chip, Hint, Switch } from './ui.js'

type T = SectionProps['t']

/** The roots, as a person recognises them. */
const TARGET_LABEL: Record<string, string> = {
  dsh: '~/.dsh/skills',
  agents: '~/.agents/skills',
  claude: '~/.claude/skills',
}

/** One target's state, in the words the page shows. */
export function skillTargetState(t: T, target: SkillTargetView, version: string | null): string {
  if (!target.installed)
    return t('skillsNotInstalled')
  if (target.installedVersion === null)
    return t('skillsInstalled')
  if (version !== null && target.installedVersion !== version)
    return t('skillsInstalledOther', { installed: target.installedVersion, version })
  return t('skillsInstalledVersion', { version: target.installedVersion })
}

export function SkillsSettingsBody({ t, status, run, busy, updateSettings }: Pick<SectionProps, 't' | 'status' | 'run' | 'busy' | 'updateSettings'>) {
  const [state, setState] = useState<SkillsResult | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  const read = async (): Promise<void> => {
    const envelope = await run('skills.status', () => rpc('skills.manage', { action: 'status' }))
    if (envelope.ok)
      setState(envelope.value as SkillsResult)
    else
      setFailure(envelope.error.message)
  }

  useEffect(() => {
    void read()
    // One read per mount, and again after the dsh switch moves; each action reads through its `run`.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `run` is stable and re-reading on every render would poll the disk
  }, [status.settings.dshSkill])

  const act = async (action: 'install' | 'uninstall'): Promise<void> => {
    const envelope = await run(`skills.${action}`, () => rpc('skills.manage', { action }))
    if (envelope.ok) {
      setState(envelope.value as SkillsResult)
      setFailure(null)
    }
    else {
      setFailure(envelope.error.message)
    }
  }

  const targets = state?.targets ?? []
  const others = targets.filter(target => target.id !== 'dsh')
  const othersInstalled = others.some(target => target.installed)
  const working = busy === 'skills.install' || busy === 'skills.uninstall'

  return (
    <>
      <Switch
        label={t('skillsDshLabel')}
        checked={status.settings.dshSkill !== false}
        disabled={busy === 'settings'}
        onChange={dshSkill => updateSettings(current => ({ ...current, dshSkill }))}
      />
      <Hint>{t('skillsDshHint')}</Hint>
      {failure === null ? null : <Hint>{failure}</Hint>}
      {targets.map(target => (
        <div className="hh-field-block" key={target.id}>
          <Chip tone={target.installed ? 'ok' : 'idle'}>
            {`${TARGET_LABEL[target.id] ?? target.root} — ${skillTargetState(t, target, state?.version ?? null)}`}
          </Chip>
        </div>
      ))}
      <Hint>{t('skillsOthersHint')}</Hint>
      <div className="hh-field-block">
        <Button
          variant={othersInstalled ? 'default' : 'primary'}
          busy={working}
          disabled={state === null}
          onClick={() => { void act(othersInstalled ? 'uninstall' : 'install') }}
        >
          {othersInstalled ? t('skillsOthersRemove') : t('skillsOthersInstall')}
        </Button>
      </div>
    </>
  )
}
