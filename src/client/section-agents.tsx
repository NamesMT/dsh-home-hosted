import { AGENT_TOOL_NAMES, MUTATING_AGENT_TOOLS } from '../shared/contracts.js'
import { AGENT_TOOL_DESC_KEYS, AGENT_TOOL_KEYS, isMutatingTool } from './format.js'
import { IconSliders } from './icons.js'
import type { SectionProps } from './props.js'
import { toggleAllowed } from './settings.js'
import { Check, Chip, Hint, Switch } from './ui.js'

/** How many tools run without asking, for the subsection heading: "1 of 3 on". */
export function agentAutoApprovedCount(status: SectionProps['status']): number {
  const autoApprove = status.settings.agentTools.autoApprove ?? []
  return MUTATING_AGENT_TOOLS.filter(name => autoApprove.includes(name)).length
}

/** The agent tool switches, without the outer card: a subsection of Plugin settings. */
export function AgentsSettingsBody({ t, status, updateSettings, busy, uiStyle }: SectionProps) {
  const agentTools = status.settings.agentTools
  const autoApprove = agentTools.autoApprove ?? []

  // The checkbox means "run this one without asking". Only a mutating tool can be ticked: a
  // read-only call never asks, so a checkbox for it would be permanently on and mean nothing.
  const toggle = (name: typeof AGENT_TOOL_NAMES[number], enabled: boolean): void => {
    updateSettings(current => ({
      ...current,
      agentTools: {
        ...current.agentTools,
        autoApprove: toggleAllowed(current.agentTools.autoApprove ?? [], name, enabled),
      },
    }))
  }

  return (
    <>
      <Switch
        label={t('agentMaster')}
        checked={agentTools.enabled}
        disabled={busy === 'settings'}
        onChange={enabled => updateSettings(current => ({
          ...current,
          agentTools: { ...current.agentTools, enabled },
        }))}
      />
      <div className="hh-field-block">
        <Switch
          label={t('reclaimAutoLabel')}
          checked={status.settings.reclaimToken !== false}
          disabled={busy === 'settings'}
          onChange={checked => updateSettings(current => ({ ...current, reclaimToken: checked }))}
        />
        <Hint>{t('reclaimAutoHint')}</Hint>
      </div>
      <div className="hh-field-block">
        <Switch
          label={t('instancesNoticeLabel')}
          checked={status.settings.instancesNotice !== false}
          disabled={busy === 'settings'}
          onChange={checked => updateSettings(current => ({ ...current, instancesNotice: checked }))}
        />
        <Hint>{t('instancesNoticeHint')}</Hint>
      </div>
      <Hint>{t('agentApproval')}</Hint>

      {uiStyle === 'detailed'
        ? (
            <div className="hh-tool-cards">
              {AGENT_TOOL_NAMES.map(name => (
                <label className="hh-tool-card" key={name}>
                  <input
                    type="checkbox"
                    checked={autoApprove.includes(name)}
                    disabled={!agentTools.enabled || !isMutatingTool(name)}
                    onChange={event => toggle(name, event.target.checked)}
                  />
                  <span className="hh-tool-card-body">
                    <span className="hh-tool-card-head">
                      <span className="hh-tool-card-name">{t(AGENT_TOOL_KEYS[name])}</span>
                      {isMutatingTool(name)
                        ? <Chip tone="warn">{autoApprove.includes(name) ? t('agentAutoApproved') : t('agentNeedsApproval')}</Chip>
                        : <Chip tone="ok">{t('agentReadOnly')}</Chip>}
                    </span>
                    <span className="hh-tool-card-desc">{t(AGENT_TOOL_DESC_KEYS[name])}</span>
                  </span>
                </label>
              ))}
            </div>
          )
        : (
            <div className="hh-tools">
              {AGENT_TOOL_NAMES.map(name => (
                <Check
                  key={name}
                  label={(
                    <>
                      <span className="hh-check-text">{t(AGENT_TOOL_KEYS[name])}</span>
                      {isMutatingTool(name) ? <Chip tone="warn">{t('agentApprovalBadge')}</Chip> : null}
                    </>
                  )}
                  checked={autoApprove.includes(name)}
                  disabled={!agentTools.enabled || !isMutatingTool(name)}
                  onChange={enabled => toggle(name, enabled)}
                />
              ))}
            </div>
          )}
    </>
  )
}
