// @vitest-environment happy-dom
/**
 * `BootSettingsBody` keeps a "fresh attempt" in local state, so it is the third place a
 * stored value could describe a context that moved on. `visibleBootAttempt` already
 * gates it on the live `state`/`mechanism`; this drives the real component to show that
 * gate is actually applied, rather than trusting the helper's shape.
 */
import { act } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { englishTranslator as t } from '../../src/client/locales.js'
import type { SectionProps } from '../../src/client/props.js'
import { BootSettingsBody } from '../../src/client/section-boot.js'
import type { HomeHostedStatus } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS, RPC_VERSION } from '../../src/shared/contracts.js'

function status(state: HomeHostedStatus['boot']['state'], mechanism: HomeHostedStatus['boot']['mechanism'], recorded: HomeHostedStatus['boot']['mechanism'] = mechanism): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces: [],
    panel: { home: '/h', reachable: true, url: 'http://p', version: '1', pid: 1, writeVia: 'api', token: 'enrolled', detail: '' },
    boot: {
      platform: 'linux', mechanism, recommended: 'systemd-system', state,
      bootCapable: true, privileged: false, unitPath: null, commands: [], detail: '',
      candidates: [],
    },
    entries: [], servers: [], lastError: null,
    settings: {
      ...DEFAULT_SETTINGS,
      autostart: { ...DEFAULT_SETTINGS.autostart, mechanism: mechanism ?? 'auto', lastAttempt: { ok: false, action: 'install', mechanism: recorded, detail: 'the mechanism refused', commands: [], at: 1 } },
    },
  } as unknown as HomeHostedStatus
}

let host: HTMLDivElement | null = null
let root: ReturnType<typeof createRoot> | null = null

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  host = null
  root = null
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function render(state: HomeHostedStatus['boot']['state'], mechanism: HomeHostedStatus['boot']['mechanism'], recorded: HomeHostedStatus['boot']['mechanism'] = mechanism): HTMLDivElement {
  const props = { t, status: status(state, mechanism, recorded), run: async () => ({ ok: true, value: null }), updateSettings: () => {}, busy: null, uiStyle: 'detailed' }
  if (root === null) {
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  }
  act(() => root!.render(<BootSettingsBody {...props} />))
  return host!
}

/**
 * The mechanism options *are* internal names — `systemd-system`, `xdg-autostart` — because
 * that is what the setting stores. The host already sends a sentence explaining each one
 * (`BootCandidate.reason`) and the page was dropping it, so the reader had to know what the
 * identifier meant. This drives the real component, because the interesting part is the
 * rendering, not a helper's return value.
 */
describe('the mechanism a person picked explains itself', () => {
  function withCandidates(selected: string): HomeHostedStatus {
    const base = status('enabled-running', 'systemd-system')
    base.boot.candidates = [
      { mechanism: 'systemd-system', available: true, bootCapable: true, privileged: false, reason: 'systemd is not the init system here (no /run/systemd/system)' },
      { mechanism: 'launchd-agent', available: false, bootCapable: false, privileged: false, reason: 'launchd is macOS-only' },
    ]
    base.settings.autostart.mechanism = selected as never
    return base
  }

  function mount(next: HomeHostedStatus): HTMLDivElement {
    const props = { t, status: next, run: async () => ({ ok: true, value: null }), updateSettings: () => {}, busy: null, uiStyle: 'detailed' }
    if (root === null) {
      host = document.createElement('div')
      document.body.append(host)
      root = createRoot(host)
    }
    act(() => root!.render(<BootSettingsBody {...props} />))
    return host!
  }

  it('shows the host\'s own explanation for the selected mechanism', () => {
    const text = mount(withCandidates('systemd-system')).textContent ?? ''
    // The raw identifier is still there (it is the stored value), and now so is the why.
    expect(text).toContain('systemd-system')
    expect(text).toContain('systemd is not the init system here')
  })

  /**
   * The second rendering of the same name. `boot.mechanism` is the mechanism that is
   * *installed*, which is a different one while a switch is pending — and the `Details`
   * block named it without saying anything about it. Both places now read the same
   * `reasonFor`, so they cannot drift into describing the mechanism differently.
   */
  it('explains the installed mechanism too, which can differ from the selected one', () => {
    const next = withCandidates('systemd-system')
    next.boot.mechanism = 'launchd-agent'
    next.boot.candidates = [
      { mechanism: 'systemd-system', available: true, bootCapable: true, privileged: false, reason: 'systemd is not the init system here (no /run/systemd/system)' },
      { mechanism: 'launchd-agent', available: true, bootCapable: false, privileged: true, reason: 'launchd-agent loads at login, not at boot' },
    ]
    const text = mount(next).textContent ?? ''
    // The installed one is described in the Details block...
    expect(text).toContain('launchd-agent loads at login, not at boot')
    // ...and the selected one under the picker, which is what the switch is about.
    expect(text).toContain('systemd is not the init system here')
  })

  /**
   * `auto` is not a mechanism, it is "let the host decide" — and the host decides with
   * `recommend()`, whose answer travels as `BootStatus.recommended` and which `install()`
   * resolves to when nothing is installed. So the page can name what Automatic would
   * install, rather than leaving a person to install it and read the result.
   */
  it('names the mechanism Automatic would install', () => {
    const next = withCandidates('auto')
    next.boot.recommended = 'systemd-system'
    // Nothing installed: this is the state where `install()` falls through to the
    // recommendation, which is exactly what the sentence predicts.
    next.boot.mechanism = null
    next.boot.state = 'not-installed'
    const text = mount(next).textContent ?? ''
    expect(text).toContain('The next install would use systemd-system')
  })

  it('does not promise a mechanism that is already installed', () => {
    // Nothing to predict once the recommendation *is* what runs: saying it would
    // install what is already there is noise, and the switch warning covers the rest.
    const next = withCandidates('auto')
    next.boot.recommended = 'systemd-system'
    next.boot.mechanism = 'systemd-system'
    const text = mount(next).textContent ?? ''
    expect(text).not.toContain('The next install would use')
  })

  /**
   * The page is bundled separately from the host, so a new page can meet a panel that
   * never sent `recommended` — the repo's rule for response fields. Reading it into a
   * sentence produced the literal string "would use undefined", so the check is on the
   * value rather than on the key being present.
   */
  it('says nothing rather than "undefined" when the field is absent', () => {
    for (const missing of [undefined, null, '']) {
      const next = withCandidates('auto')
      next.boot.mechanism = null
      next.boot.state = 'not-installed'
      next.boot.recommended = missing as never
      const text = mount(next).textContent ?? ''
      expect(text).not.toContain('undefined')
      expect(text).not.toContain('The next install would use')
      // The plain hint is still there, so the picker is never left unexplained.
      expect(text).toContain('what this machine can actually use')
    }
  })

  it('keeps the plain hint when the host recommended nothing', () => {
    const next = withCandidates('auto')
    next.boot.recommended = null
    const text = mount(next).textContent ?? ''
    expect(text).toContain('what this machine can actually use')
    expect(text).not.toContain('The next install would use')
  })

  it('explains `auto` too, which has no candidate behind it', () => {
    const text = mount(withCandidates('auto')).textContent ?? ''
    expect(text).toContain('what this machine can actually use')
  })

  it('stays silent rather than inventing a reason the host did not give', () => {
    const next = withCandidates('launchd-daemon')
    next.boot.candidates = []
    const text = mount(next).textContent ?? ''
    expect(text).not.toContain('what this machine can actually use')
  })

  it('installs Automatic rather than sending a mechanism this platform does not have', async () => {
    const next = status('not-installed', null)
    next.boot.platform = 'win32'
    next.boot.recommended = 'windows-run'
    next.boot.candidates = [
      { mechanism: 'windows-run', available: true, bootCapable: false, privileged: true, reason: 'Run key' },
      { mechanism: 'windows-task', available: false, bootCapable: false, privileged: false, reason: 'needs admin' },
    ]
    next.settings.autostart = { enabled: false, mechanism: 'launchd-daemon' }
    const requests: unknown[] = []
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(String(init.body)))
      return new Response(JSON.stringify({ v: RPC_VERSION, result: { ok: true, value: { result: { ok: true }, status: next.boot } } }))
    })
    const props: SectionProps = { t, status: next, run: async (_key, call) => await call(), updateSettings: () => {}, busy: null, uiStyle: 'detailed' }
    if (root === null) {
      host = document.createElement('div')
      document.body.append(host)
      root = createRoot(host)
    }
    act(() => root!.render(<BootSettingsBody {...props} />))
    const button = Array.from(host!.querySelectorAll('button')).find(candidate => candidate.textContent === 'Enable autostart')
    expect(button).toBeDefined()
    await act(async () => { button!.click() })
    expect(requests).toContainEqual({ v: RPC_VERSION, endpoint: 'boot.install', payload: {} })
    expect(JSON.stringify(requests)).not.toContain('launchd-daemon')
  })

  it('keeps a known but unavailable mechanism explicit, so the host explains the refusal', async () => {
    const next = status('not-installed', null)
    next.boot.candidates = [
      { mechanism: 'systemd-user', available: false, bootCapable: false, privileged: false, reason: 'systemd is not the init system here' },
      { mechanism: 'xdg-autostart', available: true, bootCapable: false, privileged: true, reason: 'runs at login' },
    ]
    next.settings.autostart = { enabled: false, mechanism: 'systemd-user' }
    const requests: unknown[] = []
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(String(init.body)))
      return new Response(JSON.stringify({ v: RPC_VERSION, result: { ok: true, value: { result: { ok: true }, status: next.boot } } }))
    })
    const props: SectionProps = { t, status: next, run: async (_key, call) => await call(), updateSettings: () => {}, busy: null, uiStyle: 'detailed' }
    if (root === null) {
      host = document.createElement('div')
      document.body.append(host)
      root = createRoot(host)
    }
    act(() => root!.render(<BootSettingsBody {...props} />))
    expect(host!.textContent).toContain('systemd is not the init system here')
    const button = Array.from(host!.querySelectorAll('button')).find(candidate => candidate.textContent === 'Enable autostart')
    await act(async () => { button!.click() })
    expect(requests).toContainEqual({ v: RPC_VERSION, endpoint: 'boot.install', payload: { mechanism: 'systemd-user' } })
  })
})

describe('a refused first install after a reload', () => {
  /** What the host sends then: nothing installed, so only the preference names a mechanism. */
  function refused(selected: HomeHostedStatus['settings']['autostart']['mechanism'], recorded: HomeHostedStatus['boot']['mechanism']): string {
    const next = status('not-installed', null, recorded)
    next.settings.autostart.mechanism = selected
    next.settings.autostart.lastAttempt!.commands = ['sudo systemctl enable --now home-hosted.service']
    const props = { t, status: next, run: async () => ({ ok: true, value: null }), updateSettings: () => {}, busy: null, uiStyle: 'detailed' }
    if (root === null) {
      host = document.createElement('div')
      document.body.append(host)
      root = createRoot(host)
    }
    act(() => root!.render(<BootSettingsBody {...props} />))
    return host!.textContent ?? ''
  }

  it('keeps the reason and the commands for the selected mechanism', () => {
    const text = refused('systemd-system', 'systemd-system')
    expect(text).toContain('the mechanism refused')
    expect(text).toContain('sudo systemctl enable --now home-hosted.service')
  })

  it('keeps them for Automatic, which records no mechanism', () => {
    expect(refused('auto', null)).toContain('the mechanism refused')
  })

  it('drops them once the preference moves to another mechanism', () => {
    expect(refused('systemd-system', 'systemd-system')).toContain('the mechanism refused')
    for (const selected of ['xdg-autostart', 'auto'] as const) {
      const text = refused(selected, 'systemd-system')
      expect(text).not.toContain('the mechanism refused')
      expect(text).not.toContain('sudo systemctl enable')
    }
  })
})

describe('a persisted boot attempt is not shown against a state it does not describe', () => {
  it('shows a failed attempt while it still matches the live mechanism', () => {
    const host = render('not-installed', 'systemd-system')
    expect(host.textContent).toContain('the mechanism refused')
  })

  /**
   * `isStaleAttempt` is the rule: an attempt recorded for another mechanism describes
   * something that is no longer installed, so it must not be shown as the current one.
   */
  it('drops an attempt recorded for a mechanism that is no longer the live one', () => {
    const host = render('failed', 'systemd-system')
    // The live mechanism changes under the same mounted section.
    render('not-installed', 'xdg-autostart', 'systemd-system')
    expect(host.textContent, 'the stale attempt must not be shown').not.toContain('the mechanism refused')
  })
})
