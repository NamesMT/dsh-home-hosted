import type { ApprovalClass } from '../shared/contracts.js'
import { APPROVAL_CLASSES } from '../shared/contracts.js'
import { APPROVAL_CLASS_DESC_KEYS, APPROVAL_CLASS_KEYS } from './format.js'
import { IconSliders } from './icons.js'
import type { SectionProps } from './props.js'
import { toggleAllowed } from './settings.js'
import { Check, Chip, Hint, Switch } from './ui.js'

/** How many kinds of change run without asking, for the subsection heading: "1 of 3 on". */
export function agentAutoApprovedCount(status: SectionProps['status']): number {
  const autoApprove = status.settings.agentTools.autoApprove ?? []
  return APPROVAL_CLASSES.filter(name => autoApprove.includes(name)).length
}

/** The agent tool switches, without the outer card: a subsection of Plugin settings. */
export function AgentsSettingsBody({ t, status, updateSettings, busy, uiStyle }: SectionProps) {
  const agentTools = status.settings.agentTools
  const autoApprove = agentTools.autoApprove ?? []

  // The checkbox means "run this kind of change without asking". A read never asks, so it has none.
  const toggle = (name: ApprovalClass, enabled: boolean): void => {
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
              {APPROVAL_CLASSES.map(name => (
                <label className="hh-tool-card" key={name}>
                  <input
                    type="checkbox"
                    checked={autoApprove.includes(name)}
                    disabled={!agentTools.enabled || busy === 'settings'}
                    onChange={event => toggle(name, event.target.checked)}
                  />
                  <span className="hh-tool-card-body">
                    <span className="hh-tool-card-head">
                      <span className="hh-tool-card-name">{t(APPROVAL_CLASS_KEYS[name])}</span>
                      <Chip tone="warn">{autoApprove.includes(name) ? t('agentAutoApproved') : t('agentNeedsApproval')}</Chip>
                    </span>
                    <span className="hh-tool-card-desc">{t(APPROVAL_CLASS_DESC_KEYS[name])}</span>
                  </span>
                </label>
              ))}
            </div>
          )
        : (
            <div className="hh-tools">
              {APPROVAL_CLASSES.map(name => (
                <Check
                  key={name}
                  label={(
                    <>
                      <span className="hh-check-text">{t(APPROVAL_CLASS_KEYS[name])}</span>
                      <Chip tone="warn">{t('agentApprovalBadge')}</Chip>
                    </>
                  )}
                  checked={autoApprove.includes(name)}
                  disabled={!agentTools.enabled || busy === 'settings'}
                  onChange={enabled => toggle(name, enabled)}
                />
              ))}
            </div>
          )}
    </>
  )
}
