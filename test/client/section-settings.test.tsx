/**
 * The two settings cards below the panel card.
 *
 * "Panel settings" exists because *will the panel be running* is answered by two different
 * switches that were previously two sibling cards, and a reader had to decide up front which one
 * a question belonged to. "Plugin settings" is separate on purpose: the panel's machine-level
 * autostart outlives dsh and can need elevation, while these only change what the plugin does
 * while dsh runs — a distinction the page has to make or the two toggles look interchangeable.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en } from '../../src/client/locales.js'
import { PanelSettingsSection, PluginSettingsSection } from '../../src/client/section-settings.js'
import { sectionProps } from '../helpers/section-props.js'
import type { HomeHostedStatus } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

const asMarkup = (text: string): string => text.replace(/'/g, '&#x27;').replace(/"/g, '&quot;')

function status(overrides: Partial<HomeHostedStatus> = {}): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces: [],
    panel: {
      home: '/h',
      reachable: false,
      url: null,
      version: null,
      pid: null,
      writeVia: 'file',
      token: 'unknown',
      detail: '',
    },
    boot: {
      platform: 'linux',
      mechanism: null,
      recommended: null,
      state: 'not-installed',
      bootCapable: true,
      privileged: false,
      unitPath: null,
      commands: [],
      detail: '',
      candidates: [],
    },
    entries: [],
    servers: [],
    settings: DEFAULT_SETTINGS,
    lastError: null,
    ...overrides,
  }
}

const panelSettings = (s: HomeHostedStatus): string =>
  renderToStaticMarkup(createElement(PanelSettingsSection, sectionProps(s)))

const pluginSettings = (s: HomeHostedStatus): string =>
  renderToStaticMarkup(createElement(PluginSettingsSection, sectionProps(s)))

describe('panel settings', () => {
  it('groups autostart and the managed entry under one card', () => {
    const html = panelSettings(status())

    expect(html).toContain(asMarkup(en.panelSettingsTitle))
    // Both former cards are now subsections of it.
    expect(html).toContain(asMarkup(en.bootTitle))
    expect(html).toContain(asMarkup(en.entriesTitle))
    // One card, so the two no longer stand as sibling sections of the page.
    expect(html.match(/class="hh-section"/g)).toHaveLength(1)
    expect(html.match(/class="hh-subsection"/g)).toHaveLength(2)
  })

  it('says what each subsection covers, since the names alone do not', () => {
    const html = panelSettings(status())
    expect(html).toContain(asMarkup(en.bootSubsectionNote))
    expect(html).toContain(asMarkup(en.entriesSubsectionNote.replace('{id}', 'dsh')))
  })

  it('offers the mechanism before installation and disables a healthy no-op', () => {
    const idle = panelSettings(status())
    expect(idle).toContain(asMarkup(en.bootMechanism))
    expect(idle).not.toMatch(/<select[^>]*disabled/)
    expect(idle.indexOf('<select')).toBeGreaterThan(idle.indexOf(asMarkup(en.bootTitle)))

    const installed = panelSettings(status({
      boot: { ...status().boot, mechanism: 'systemd-system', state: 'enabled-running' },
    }))
    expect(installed).not.toMatch(/<select[^>]*disabled/)
    expect(installed).toMatch(/<button[^>]*disabled[^>]*>Enable autostart<\/button>/)
  })

  it('does not offer a stored mechanism this platform does not have', () => {
    const html = panelSettings(status({
      boot: {
        ...status().boot,
        platform: 'win32',
        recommended: 'windows-run',
        candidates: [{ mechanism: 'windows-run', available: true, bootCapable: false, privileged: true, reason: '' }],
      },
      settings: { ...DEFAULT_SETTINGS, autostart: { enabled: false, mechanism: 'launchd-daemon' } },
    }))
    expect(html).not.toContain('launchd-daemon')
    expect(html).toContain('windows-run')
    expect(html).toMatch(/<option[^>]*value="auto"[^>]*>Automatic<\/option>/)
  })
})

describe('plugin settings', () => {
  it('offers the start-with-dsh toggle, on by default', () => {
    const html = pluginSettings(status())
    expect(html).toContain(asMarkup(en.pluginSettingsTitle))
    expect(html).toContain(asMarkup(en.pluginStartWithDsh))
    // `Switch` renders a role=switch button whose aria-checked carries the state.
    expect(html).toMatch(/role="switch"[^>]*aria-checked="true"/)
  })

  it('shows the toggle off when the person turned it off', () => {
    const html = pluginSettings(status({ settings: { ...DEFAULT_SETTINGS, autostartWithDsh: false } }))
    expect(html).toMatch(/role="switch"[^>]*aria-checked="false"/)
  })

  /**
   * The two autostarts look alike and behave differently, so the card has to say which one a
   * person wants when they ask "keep the panel up without dsh".
   */
  it('points at the panel autostart for a panel that must outlive dsh', () => {
    const html = pluginSettings(status())
    expect(html).toContain(asMarkup(en.pluginStartWithDshVsBoot))
    expect(html).toContain(asMarkup(en.bootTitle))
  })

  it('reports the last automatic start once it has run', () => {
    const quiet = pluginSettings(status())
    expect(quiet).not.toContain('Last automatic start')

    const ran = pluginSettings(status({ startupStart: 'the panel is answering' }))
    expect(ran).toContain(asMarkup(en.pluginStartWithDshLast.replace('{detail}', 'the panel is answering')))
  })
})

/**
 * The page order is a claim about what matters, not a preference.
 *
 * Plugin settings answered the question a person opens this page for — what does the plugin do —
 * and the panel's own settings outlive dsh, so they sit below it.
 */
describe('page order', () => {
  it('puts Plugin settings above Panel settings', async () => {
    const fs = await import('node:fs')
    const source = fs.readFileSync(new URL('../../src/client/page.tsx', import.meta.url), 'utf8')
    const pluginAt = source.indexOf('<PluginSettingsSection')
    const panelAt = source.indexOf('<PanelSettingsSection')
    expect(pluginAt).toBeGreaterThan(-1)
    expect(panelAt).toBeGreaterThan(-1)
    expect(pluginAt).toBeLessThan(panelAt)
    // Agent tools are a subsection of Plugin settings, not a card of their own.
    expect(source).not.toContain('<AgentsSettingsBody')
  })

  it('renders the plugin subsections in reading order, startup first', () => {
    const html = pluginSettings(status())
    expect(html).toContain(asMarkup(en.agentTitle))
    // Startup behavior, then the agent tools, then the skill that reaches agents outside dsh.
    expect(html.match(/class="hh-subsection"/g)).toHaveLength(3)
    const at = (text: string): number => html.indexOf(asMarkup(text))
    expect(at(en.pluginStartupTitle)).toBeGreaterThan(-1)
    expect(at(en.agentTitle)).toBeGreaterThan(at(en.pluginStartupTitle))
    expect(at(en.skillsTitle)).toBeGreaterThan(at(en.agentTitle))
  })
})
