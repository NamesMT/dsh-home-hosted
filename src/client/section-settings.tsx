/**
 * The settings groups the page shows below the panel card.
 *
 * **Panel settings** holds how the panel is started and what this plugin manages inside it: both
 * answer "will it be running". That autostart outlives dsh and can need elevation.
 *
 * **Plugin settings** only changes what the plugin does while dsh runs.
 */
import type { BootMechanism } from '../shared/contracts.js'
import { IconPower, IconTerminal } from './icons.js'
import { effectiveBootMechanism } from './boot.js'
import type { SectionProps } from './props.js'
import { AgentsSettingsBody } from './section-agents.js'
import { BootSettingsBody, bootMechanismOptions } from './section-boot.js'
import { EntriesSettingsBody } from './section-entries.js'
import { SkillsSettingsBody } from './section-skills.js'
import { Hint, Section, Select, Subsection, Switch } from './ui.js'

export function PanelSettingsSection({ t, status, run, updateSettings, busy, uiStyle }: SectionProps) {
  const autostart = status.settings.autostart
  const mechanism = effectiveBootMechanism(status.boot.candidates ?? [], autostart.mechanism)
  const installing = busy === 'boot.install' || busy === 'boot.uninstall'

  return (
    <Section
      icon={<IconPower />}
      title={t('panelSettingsTitle')}
    >
      <Subsection
        title={t('bootTitle')}
        note={t('bootSubsectionNote')}
        action={(
          <Select
            value={mechanism}
            options={bootMechanismOptions(status, t)}
            label={t('bootMechanism')}
            disabled={busy === 'settings' || installing}
            onChange={mechanism => updateSettings(current => ({
              ...current,
              autostart: { ...current.autostart, mechanism: mechanism as 'auto' | BootMechanism },
            }))}
          />
        )}
      >
        <BootSettingsBody t={t} status={status} run={run} updateSettings={updateSettings} busy={busy} uiStyle={uiStyle} />
      </Subsection>
      <Subsection title={t('entriesTitle')} note={t('entriesSubsectionNote', { id: status.defaultEntryId ?? 'dsh' })}>
        <EntriesSettingsBody t={t} status={status} run={run} updateSettings={updateSettings} busy={busy} uiStyle={uiStyle} />
      </Subsection>
    </Section>
  )
}

export function PluginSettingsSection({ t, status, run, updateSettings, busy, uiStyle }: SectionProps) {
  const settings = status.settings

  return (
    <Section
      icon={<IconTerminal />}
      title={t('pluginSettingsTitle')}
    >
      <Subsection title={t('pluginStartupTitle')}>
        <Switch
          label={t('pluginStartWithDsh')}
          checked={settings.autostartWithDsh === true}
          disabled={busy === 'settings'}
          onChange={checked => updateSettings(current => ({ ...current, autostartWithDsh: checked }))}
        />
        <Hint>{t('pluginStartWithDshHint')}</Hint>
        {/* The two autostart toggles look alike: only the panel's own works without dsh. */}
        <Hint>{t('pluginStartWithDshVsBoot')}</Hint>
        {status.startupStart === undefined || status.startupStart === null || status.startupStart.length === 0
          ? null
          : <Hint>{t('pluginStartWithDshLast', { detail: status.startupStart })}</Hint>}
      </Subsection>
      <Subsection title={t('agentTitle')}>
        <AgentsSettingsBody t={t} status={status} run={run} updateSettings={updateSettings} busy={busy} uiStyle={uiStyle} />
      </Subsection>
      <Subsection title={t('skillsTitle')}>
        <SkillsSettingsBody t={t} status={status} run={run} busy={busy} updateSettings={updateSettings} />
      </Subsection>
    </Section>
  )
}
