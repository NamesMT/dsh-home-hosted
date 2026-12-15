/**
 * The settings groups the page shows below the panel card.
 *
 * **Panel settings** is one card holding two things a person thinks about together: how the
 * panel is started, and what this plugin manages inside it. They were two sibling cards
 * ("Autostart" and "Managed entry"), which made a reader decide up front whether a question
 * belongs to one or the other — when in fact "will it be running" is answered by both.
 *
 * **Plugin settings** holds the choices about this plugin's own behaviour, separate from the
 * panel's. The distinction is worth a card of its own: the panel's autostart outlives dsh and can
 * need elevation, while these only change what the plugin does while dsh runs.
 */
import { APPROVAL_CLASSES } from '../shared/contracts.js'
import type { BootMechanism } from '../shared/contracts.js'
import { IconPower, IconTerminal } from './icons.js'
import type { SectionProps } from './props.js'
import { agentAutoApprovedCount, AgentsSettingsBody } from './section-agents.js'
import { BootSettingsBody, bootMechanismOptions } from './section-boot.js'
import { EntriesSettingsBody } from './section-entries.js'
import { SkillsSettingsBody } from './section-skills.js'
import { Chip, Hint, Section, Select, Subsection, Switch } from './ui.js'

export function PanelSettingsSection({ t, status, run, updateSettings, busy, uiStyle }: SectionProps) {
  const autostart = status.settings.autostart
  const installing = busy === 'boot.install' || busy === 'boot.uninstall'
  const installed = status.boot.mechanism !== null

  return (
    <Section
      icon={<IconPower />}
      title={t('panelSettingsTitle')}
      action={(
        <Select
          value={autostart.mechanism}
          options={bootMechanismOptions(status, t)}
          label={t('bootMechanism')}
          disabled={busy === 'settings' || installing || !installed}
          onChange={mechanism => updateSettings(current => ({
            ...current,
            autostart: { ...current.autostart, mechanism: mechanism as 'auto' | BootMechanism },
          }))}
        />
      )}
    >
      {/*
        The mechanism selector lives on the card head instead of inside the subsection, so the
        group keeps one chrome row and the subsection stays about the on/off decision. It only
        applies to an *installed* entry, so it is disabled until one exists.
      */}
      <Subsection title={t('bootTitle')} note={t('bootSubsectionNote')}>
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
      action={<Chip>{t('agentCount', { enabled: agentAutoApprovedCount(status), total: APPROVAL_CLASSES.length })}</Chip>}
    >
      {/*
        The plugin's own behaviour first: it is what a person comes to this page for, and the
        panel's settings below are about a separate thing that outlives dsh.
      */}
      <Subsection title={t('pluginStartupTitle')}>
        <Switch
          label={t('pluginStartWithDsh')}
          checked={settings.autostartWithDsh === true}
          disabled={busy === 'settings'}
          onChange={checked => updateSettings(current => ({ ...current, autostartWithDsh: checked }))}
        />
        <Hint>{t('pluginStartWithDshHint')}</Hint>
        {/*
          Said plainly, because the two toggles look alike and are not: this one cannot survive dsh
          closing, and the panel autostart can. A person who wants the panel up without dsh is
          looking for the other switch, and guessing wrong leaves them with a panel that keeps dying.
        */}
        <Hint>{t('pluginStartWithDshVsBoot')}</Hint>
        {status.startupStart === undefined || status.startupStart === null || status.startupStart.length === 0
          ? null
          : <Hint>{t('pluginStartWithDshLast', { detail: status.startupStart })}</Hint>}
      </Subsection>
      <Subsection title={t('agentTitle')}>
        <AgentsSettingsBody t={t} status={status} run={run} updateSettings={updateSettings} busy={busy} uiStyle={uiStyle} />
      </Subsection>
      {/*
        The skill sits beside the agent tools because it is the same question — "can an agent act on
        this panel?" — answered for a wider audience: the tools only reach a model inside dsh.
      */}
      <Subsection title={t('skillsTitle')}>
        <SkillsSettingsBody t={t} status={status} run={run} busy={busy} updateSettings={updateSettings} />
      </Subsection>
    </Section>
  )
}
