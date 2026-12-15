/**
 * The agent skill: what lets a coding agent on this machine discover the panel.
 *
 * The plugin's own agent tools only reach a model running *inside dsh*. An agent in Claude Code,
 * Codex or Cursor finds nothing about the panel unless something tells it the panel exists, and the
 * panel CLI publishes exactly that — an Agent Skills folder every spec-following client scans. This
 * is the one control on the page whose effect reaches beyond a dsh session, so it says so.
 *
 * Read on mount rather than carried in `status`: it inspects the home directory, and the status
 * poll runs every few seconds.
 */
import { useEffect, useState } from 'react'
import type { SkillsResult, SkillTargetView } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { SectionProps } from './props.js'
import { Button, Chip, Hint } from './ui.js'

/** The two roots the panel CLI can write, as a person recognises them. */
const TARGET_LABEL: Record<string, string> = {
  agents: '~/.agents/skills',
  claude: '~/.claude/skills',
}

/**
 * One target's state, in the words the page shows.
 *
 * An installed version that differs from the CLI's is worth naming: it means the skill describes a
 * different release than the one running, which is what `home-hosted skills` exists to fix.
 */
export function skillTargetState(target: SkillTargetView, version: string | null): string {
  if (!target.installed)
    return 'not installed'
  if (target.installedVersion === null)
    return 'installed'
  if (version !== null && target.installedVersion !== version)
    return `installed ${target.installedVersion} — this release is ${version}`
  return `installed ${target.installedVersion}`
}

export function SkillsSettingsBody({ run, busy }: Pick<SectionProps, 'run' | 'busy'>) {
  const [state, setState] = useState<SkillsResult | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  const apply = (result: SkillsResult | null): void => {
    if (result !== null)
      setState(result)
  }

  useEffect(() => {
    void (async () => {
      const envelope = await run('skills.status', () => rpc('skills.manage', { action: 'status' }))
      if (envelope.ok)
        apply(envelope.value as SkillsResult)
      else
        setFailure(envelope.error.message)
    })()
    // One read for the page's lifetime; each action below reads again through its own `run`.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `run` is stable and re-reading on every render would poll the disk
  }, [])

  const act = async (action: 'install' | 'uninstall'): Promise<void> => {
    const envelope = await run(`skills.${action}`, () => rpc('skills.manage', { action }))
    if (envelope.ok) {
      apply(envelope.value as SkillsResult)
      setFailure(null)
    }
    else {
      setFailure(envelope.error.message)
    }
  }

  const targets = state?.targets ?? []
  const installed = targets.some(target => target.installed)
  const working = busy === 'skills.install' || busy === 'skills.uninstall'

  return (
    <>
      <Hint>
        A coding agent only looks for the panel if something tells it the panel exists. Installing writes
        the Agent Skills folder the panel publishes into `~/.agents/skills`, the root every
        spec-following agent scans — dsh included — so one install reaches all of them. What you are
        choosing is therefore machine-wide: an agent you never meant to configure reads it too.
      </Hint>
      {failure === null ? null : <Hint>{failure}</Hint>}
      {targets.map(target => (
        <div className="hh-field-block" key={target.id}>
          <Chip tone={target.installed ? 'ok' : 'idle'}>
            {`${TARGET_LABEL[target.id] ?? target.root} — ${skillTargetState(target, state?.version ?? null)}`}
          </Chip>
        </div>
      ))}
      <div className="hh-field-block">
        <Button
          variant={installed ? 'default' : 'primary'}
          busy={working}
          disabled={state === null}
          onClick={() => { void act(installed ? 'uninstall' : 'install') }}
        >
          {installed ? 'Remove it for every agent' : 'Install for every agent'}
        </Button>
      </div>
      {state === null ? null : <Hint>{state.detail}</Hint>}
    </>
  )
}
