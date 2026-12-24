import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PanelSection, reclaimNote } from '../../src/client/section-panel.js'
import { en, englishTranslator, zh } from '../../src/client/locales.js'
import type { SectionProps } from '../../src/client/props.js'
import { sectionProps } from '../helpers/section-props.js'
import type { HomeHostedStatus, TokenState } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

const PANEL_URL = 'http://127.0.0.1:3999'

/** `started` is what gives the panel a `url`: the process exists to enrol against. */
function status(token: TokenState, reachable: boolean, started: boolean, detail = ''): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces: [],
    panel: {
      home: '/home/mt/.home-hosted',
      reachable,
      url: started ? PANEL_URL : null,
      version: reachable ? '0.6.1' : null,
      pid: null,
      writeVia: 'none',
      token,
      detail,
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


/** This section is the compact row list. */
const props = (status: HomeHostedStatus, overrides: Partial<SectionProps> = {}): SectionProps =>
  sectionProps(status, { uiStyle: 'compact', ...overrides })

function panelMarkup(status_: HomeHostedStatus): string {
  return renderToStaticMarkup(createElement(PanelSection, props(status_)))
}

const STATE_KEYS: Record<'absent' | 'present' | 'stale', string> = {
  absent: en.panelTokenWarnAbsent,
  present: en.panelTokenWarnPresent,
  stale: en.panelTokenWarnStale,
}

/** React escapes apostrophes in static markup, so compare on the rendered text. */
const asMarkup = (text: string): string => text.replace(/'/g, '&#x27;')

describe('panel token warning', () => {
  for (const [token, text] of Object.entries(STATE_KEYS) as Array<['absent' | 'present' | 'stale', string]>) {
    it(`warns for a measured ${token} token, reachable or not`, () => {
      for (const reachable of [true, false]) {
        const markup = panelMarkup(status(token, reachable, true))
        expect(markup).toContain(en.panelTokenWarningTitle)
        expect(markup).toContain(asMarkup(text))
        expect(markup).toContain(en.panelTokenRegenerate)
      }
    })
  }

  it('says what each state is, and what setting it up grants or ends', () => {
    expect(panelMarkup(status('absent', true, true))).toContain('Configuring a server can run any command')
    expect(panelMarkup(status('absent', true, true))).toContain('publish them through the reverse proxy')
    expect(panelMarkup(status('present', true, true))).toContain('its secret is not kept on this machine')
    for (const token of ['present', 'stale'] as const)
      expect(panelMarkup(status(token, true, true))).toContain('disconnects anything that uses the old one')
  })

  // The user's case: the panel was started, has no usable token, and does not
  // answer — so the state was never measured and reads `unknown`.
  it('warns for an unknown token whose panel process was started', () => {
    const markup = panelMarkup(status('unknown', false, true, 'the panel process is alive but is not answering'))
    expect(markup).toContain(en.panelTokenWarningTitle)
    expect(markup).toContain(en.panelTokenWarnUnreachable)
    expect(markup).toContain(en.panelTokenRegenerate)
  })

  it('adds the start-the-panel line to a measured token while the panel is silent', () => {
    expect(panelMarkup(status('absent', false, true))).toContain(en.panelTokenWarnPanelDown)
  })

  it('does not repeat the start-the-panel line in the unmeasured branch', () => {
    const markup = panelMarkup(status('unknown', false, true))
    expect(markup).toContain('the panel may need starting')
    expect(markup).not.toContain(en.panelTokenWarnPanelDown)
  })

  it('keeps the extra line off a panel that is answering', () => {
    expect(panelMarkup(status('absent', true, true))).not.toContain(en.panelTokenWarnPanelDown)
  })

  it('stays silent for a healthy enrolled token', () => {
    const markup = panelMarkup(status('enrolled', true, true))
    expect(markup).not.toContain(en.panelTokenWarningTitle)
    expect(markup).not.toContain(en.panelTokenRegenerate)
  })

  it('stays silent for a panel that was never started', () => {
    // No `url` means no run.json: nothing could have been enrolled yet, so the
    // honest page is the panel signal plus the Start panel button.
    const markup = panelMarkup(status('unknown', false, false, 'no run.json: the panel is not running'))
    expect(markup).not.toContain(en.panelTokenWarningTitle)
    expect(markup).not.toContain(en.panelTokenRegenerate)
  })

  it('keeps the Chinese copy naming the shared account', () => {
    expect(zh.panelTokenRegenerate).toBe('设置共享账户')
    expect(zh.panelTokenWarnAbsent).toContain('共享代理账户')
    expect(zh.panelTokenWarnUnreachable).toContain('共享账户')
  })
})

describe('reclaimNote', () => {
  it('carries the host detail when the panel answered and proved the token', () => {
    const detail = 'enrolled a fresh panel API token; the panel accepted it'
    const envelope = { ok: true as const, value: status('enrolled', true, true, detail) }
    expect(reclaimNote(envelope, englishTranslator)).toBe(detail)
  })

  it('surfaces the host detail when the silent panel could not prove it', () => {
    const detail = 'enrolled a fresh panel API token; the panel is not answering, so it could not be proved yet'
    const envelope = { ok: true as const, value: status('unknown', false, true, detail) }
    expect(reclaimNote(envelope, englishTranslator)).toBe(detail)
  })

  it('falls back to the fixed success line without a settled status', () => {
    expect(reclaimNote({ ok: true, value: null }, englishTranslator)).toBe(en.panelTokenRegenerated)
  })

  it('carries the host error on a refusal', () => {
    const envelope = { ok: false as const, error: { code: 'PANEL_UNAVAILABLE', message: 'start it first' } }
    expect(reclaimNote(envelope, englishTranslator)).toBe('The shared account was not set up: start it first')
  })
})
