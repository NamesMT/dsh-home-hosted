/**
 * The panel's first-run password, on the page.
 *
 * home-hosted generates a random password on a fresh home and prints it **once**, on the machine
 * that started the panel. Its API answers `usingDefaultPassword: true` with `defaultPassword:
 * null` deliberately. On Desktop this plugin *is* the machine that started the panel, and that
 * printed line goes into a console nobody is shown — so without this the person meets a login
 * screen they cannot pass. The field comes from the secrets file, so it works while the panel is
 * refusing every request.
 *
 * The `unrecorded` case is the one that must not render as an empty box: a restored backup keeps
 * the hash without the text, so the way back is `account reset`, not a blank password.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PanelSection } from '../../src/client/section-panel.js'
import { en } from '../../src/client/locales.js'
import { sectionProps } from '../helpers/section-props.js'
import type { FirstRunPasswordView, HomeHostedStatus } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

function status(firstRunPassword?: FirstRunPasswordView): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces: [],
    panel: {
      home: '/home/mt/.dsh/dsh-home-hosted/panel',
      reachable: false,
      url: null,
      version: null,
      pid: null,
      writeVia: 'file',
      token: 'unknown',
      ...(firstRunPassword === undefined ? {} : { firstRunPassword }),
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
  }
}

const markup = (status_: HomeHostedStatus): string =>
  renderToStaticMarkup(createElement(PanelSection, sectionProps(status_)))

/** React escapes apostrophes and attribute-sensitive quotes, so compare on the rendered text. */
const asMarkup = (text: string): string => text.replace(/'/g, '&#x27;').replace(/"/g, '&quot;')

describe('the first-run password on the page', () => {
  it('shows the generated password, with the advice to change it', () => {
    const html = markup(status({ state: 'recorded', account: 'default', password: 'ab12-cd34-ef56' }))
    expect(html).toContain('ab12-cd34-ef56')
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordTitle))
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordChange.replace('{account}', 'default')))
  })

  /**
   * The account id must be on the page, not just in the status.
   *
   * A password alone is not a way in: the panel signs in with `{ id, secret }` and one home holds
   * several credentials — this plugin adds its own `dsh-home-hosted` account — so a person shown
   * only `hh` has to guess the id, and the nearest guess is the plugin's own, which refuses it.
   * Measured on a live panel: `default:hh` → 200, `dsh-home-hosted:hh` → 401.
   */
  it('names the account to sign in as, not just the password', () => {
    const html = markup(status({ state: 'recorded', account: 'default', password: 'ab12-cd34-ef56' }))
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordAccount))
    expect(html).toContain('<code class="hh-code">default</code>')
    // The instruction names the same account, so the two can never read as different credentials.
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordChange.replace('{account}', 'default')))
  })

  it('follows whatever id the panel actually used', () => {
    // A home whose boot account was not `default` must not be told `default`.
    const html = markup(status({ state: 'recorded', account: 'admin', password: 'ab12-cd34-ef56' }))
    expect(html).toContain('<code class="hh-code">admin</code>')
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordChange.replace('{account}', 'admin')))
  })

  /**
   * The remedy must be something the person can **do**.
   *
   * The first version told a Desktop user to run `home-hosted account reset` — wrong twice over:
   * this plugin starts the panel, so there is no terminal in front of them, and that command does
   * not exist in the pinned release at all (`set-password` is the one). A sentence naming a
   * command nobody can run is not a remedy, so this asserts the button and the absence of any
   * terminal instruction.
   */
  it('offers a button instead of a command the person cannot run', () => {
    const html = markup(status({ state: 'unrecorded' }))
    expect(html).toContain(asMarkup(en.panelFirstRunPasswordLost))
    expect(html).toContain(asMarkup(en.panelPasswordReset))
    // No CLI instruction: the page does the work.
    expect(html).not.toMatch(/home-hosted \w+/)
    expect(html).not.toContain('account reset')
    expect(html).not.toContain(asMarkup(en.panelFirstRunPasswordBody))
  })

  it('renders nothing when the panel is on the person\'s own password', () => {
    // The usual case: `firstRunPassword` is absent, so the section says nothing about it.
    const html = markup(status())
    expect(html).not.toContain(asMarkup(en.panelFirstRunPasswordTitle))
    expect(html).not.toContain('account reset')
  })
})
