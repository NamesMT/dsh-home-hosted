// @vitest-environment happy-dom
/**
 * A give-up must not look like a deliberate stop.
 *
 * 0.9.4 stops an entry outright once its health-restart budget is spent and reports it `stopped`
 * with `stoppedByPanel: true`. The raw status chip rendered that identically to a server someone
 * switched off — a broken service presented as a choice. Driven through the real component, because
 * the failure was in the rendering, not in a helper.
 */
import { act } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { afterEach, describe, expect, it } from 'vitest'
import { englishTranslator as t } from '../../src/client/locales.js'
import type { SectionProps } from '../../src/client/props.js'
import { ServersSection } from '../../src/client/section-servers.js'
import type { HomeHostedStatus, ServerEntryView } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

function status(): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces: [{ id: 'default', label: 'default', servers: 1, running: 0, source: 'api' }],
    panel: {
      home: '/home/mt/.home-hosted',
      reachable: true,
      url: 'http://127.0.0.1:3999',
      version: '0.9.4',
      pid: 42,
      writeVia: 'api',
      token: 'enrolled',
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
  } satisfies HomeHostedStatus
}

function server(overrides: Partial<ServerEntryView> = {}): ServerEntryView {
  return {
    id: 'web',
    workspace: 'default',
    status: 'stopped',
    pid: null,
    url: null,
    config: { id: 'web', command: 'node', port: 8080 },
    ...overrides,
  }
}

let host: HTMLDivElement | null = null
let root: ReturnType<typeof createRoot> | null = null

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  host = null
  root = null
})

function mount(servers: ServerEntryView[], snapshot = status(), uiStyle: SectionProps['uiStyle'] = 'compact', workspace = 'default', refreshing = false): HTMLDivElement {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const props: SectionProps & { workspace: string, servers: ServerEntryView[], serversError: null } = {
    t,
    status: snapshot,
    run: async () => ({ ok: true, value: null }),
    updateSettings: () => {},
    busy: null,
    uiStyle,
    workspace,
    servers,
    serversError: null,
  }
  act(() => root!.render(<ServersSection {...props} refreshing={refreshing} />))
  return host
}

describe('an entry the panel stopped', () => {
  it('says the panel stopped it, rather than showing a bare "stopped"', () => {
    const host = mount([server({ stoppedByPanel: true })])
    expect(host.textContent, 'the chip must name the panel as the cause').toContain('Stopped by the panel')
    // …and it must not read as an ordinary stop.
    expect(host.textContent).not.toMatch(/\bstopped\b(?!\s*by the panel)/i)
  })

  it('leaves a deliberate stop looking ordinary', () => {
    const host = mount([server()])
    expect(host.textContent).toContain('stopped')
    expect(host.textContent, 'a stop someone asked for is not the panel giving up').not.toContain('Stopped by the panel')
  })

  it('still shows a plain chip when an older panel sends no flag', () => {
    // The field is optional: a 0.9.2 panel never sends it, and must not be reported as a give-up.
    const host = mount([server({ stoppedByPanel: undefined })])
    expect(host.textContent).toContain('stopped')
    expect(host.textContent).not.toContain('Stopped by the panel')
  })
})

it('shows failing health and pending fields together on a running server', () => {
  const page = mount([server({ status: 'running', health: 'unhealthy', restartRequired: true, restartFields: ['port', 'args'] })])
  expect(page.textContent).toContain(t('serversUnhealthy'))
  expect(page.textContent).toContain(t('serversPendingRestart'))
  expect(page.textContent).toContain('port, args')
})

it('ignores a stale health reading after a deliberate stop', () => {
  expect(mount([server({ health: 'unhealthy' })]).textContent).not.toContain(t('serversUnhealthy'))
})

it.each([true, false])('locks only policies actually managed by the plugin (managed=%s)', (managed) => {
  const snapshot = status()
  snapshot.entries = [{
    intent: { id: 'dsh', persistent: true, autostart: true, onPortConflict: 'block', stopKillPortHolders: false },
    managed, exists: true, drift: [], live: null, snapshot: null,
  }]
  const page = mount([server({ id: 'dsh', config: { id: 'dsh', command: 'node' } })], snapshot)
  act(() => Array.from(page.querySelectorAll('button')).find(button => button.textContent === t('serversEdit'))!.click())
  expect(page.querySelectorAll('select:disabled')).toHaveLength(managed ? 3 : 0)
})

it('shows recent deployment outcomes in detailed view', () => {
  const page = mount([server({ recentEvents: [{ ts: 1000, type: 'deploy', outcome: 'failed', actor: 'agent', via: 'cli' }] })], status(), 'detailed')
  expect(page.textContent).toContain(t('serversRecentEvents'))
  expect(page.textContent).toContain('deploy · failed · agent · cli')
})

it('shows each side of a startup dependency on the corresponding card', () => {
  const page = mount([
    server({ config: { id: 'web', command: 'node', dependsOn: ['db'] } }),
    server({ id: 'db', config: { id: 'db', command: 'postgres' } }),
  ], status(), 'detailed')
  const cards = page.querySelectorAll('article')
  expect(cards[0]?.textContent).toMatch(/Depends on\s*db/)
  expect(cards[1]?.textContent).toMatch(/Required by\s*web/)
  cards[0]!.querySelector<HTMLButtonElement>('.hh-relation-jump')!.click()
  expect(document.activeElement).toBe(cards[1]!.querySelector('.hh-server-target'))
  cards[1]!.querySelector<HTMLButtonElement>('.hh-relation-jump')!.click()
  expect(document.activeElement).toBe(cards[0]!.querySelector('.hh-server-target'))
})

it('keeps maintenance visible alongside the failure it silences', () => {
  const page = mount([server({ stoppedByPanel: true, snoozedUntil: Date.now() + 60000 })])
  expect(page.textContent).toContain('Alerts paused until')
  expect(page.textContent).toContain('Stopped by the panel')
})

it.each(['compact', 'detailed'] as const)('links failures to the selected workspace in %s mode', (style) => {
  const page = mount([server({ workspace: 'media', status: 'crashed', exitCode: 3 })], status(), style, 'media')
  expect(page.textContent).toContain('Exit code 3')
  expect(page.querySelector('a[href*="/logs?"]')?.getAttribute('href')).toBe('http://127.0.0.1:3999/w/media/logs?server=web')
})

it.each(['compact', 'detailed'] as const)('shows the terminating signal in %s mode', (style) => {
  const page = mount([server({ status: 'crashed', exitSignal: 'SIGTERM', exitCode: null })], status(), style)
  expect(page.textContent).toContain('Terminated by SIGTERM')
  expect(page.textContent).not.toContain('Exit code')
})

it('does not advertise a retry while recovery is paused', () => {
  const page = mount([server({ status: 'backoff', nextRetryAt: Date.now() + 10000, recoveryPaused: true })])
  expect(page.textContent).not.toContain('Next retry')
})

it('does not link stale failures after the panel goes offline', () => {
  const snapshot = status()
  snapshot.panel.reachable = false
  const page = mount([server({ status: 'crashed', exitCode: 1 })], snapshot)
  expect(page.textContent).not.toContain('View logs')
  expect(page.textContent).not.toContain('Exit code 1')
})

it('keeps a previous failure out of a healthy service', () => {
  const page = mount([server({ status: 'running', health: 'healthy', exitCode: 3, unhealthySince: 1000 })])
  expect(page.textContent).not.toContain('View logs')
  expect(page.textContent).not.toContain('Exit code 3')
})

function dependencyRows() {
  return [
    server({ config: { id: 'web', command: 'node', dependsOn: ['db', 'cache', 'db', 'old', 'queue', 'absent', 'web'] } }),
    server({ id: 'db', status: 'running', health: 'unhealthy' }),
    server({ id: 'cache', status: 'running', health: 'healthy' }),
    server({ id: 'old', status: 'stopped', health: 'unhealthy' }),
    server({ id: 'queue', config: { id: 'queue', command: 'node', enabled: false } }),
  ]
}

it('compact mode flags only dependency problems and makes only existing targets interactive', () => {
  const page = mount(dependencyRows())
  const items = [...page.querySelectorAll('.hh-relation')]
  expect(items.map(item => item.textContent)).toEqual(['dbRunning but unhealthy', 'queuedisabled', 'absentnot listed'])
  expect(items[2]!.querySelector('button')).toBeNull()
  items[0]!.querySelector('button')!.click()
  expect(document.activeElement?.textContent).toBe('db')
})

it.each(['refreshing', 'offline', 'failed'])('withholds dependency warnings when %s', (reason) => {
  const snapshot = status()
  if (reason === 'offline') snapshot.panel.reachable = false
  if (reason === 'failed') snapshot.lastError = 'failed'
  const page = mount(dependencyRows(), snapshot, 'detailed', 'default', reason === 'refreshing')
  expect(page.querySelector('.hh-relation .hh-chip')).toBeNull()
  expect(page.querySelector('.hh-relation-jump')?.textContent).toBe('db')
})

it('does not link to a dependency from another workspace', () => {
  const page = mount([
    server({ config: { id: 'web', command: 'node', dependsOn: ['db'] } }),
    server({ id: 'db', workspace: 'elsewhere', status: 'crashed' }),
  ], status(), 'detailed')
  expect(page.querySelector('.hh-relation')?.textContent).toContain('not listed')
  expect(page.querySelector('.hh-relation-jump')).toBeNull()
})

it('keeps the compact dependency button focused while a poll withholds stale warnings', () => {
  const page = mount(dependencyRows())
  const button = page.querySelector<HTMLButtonElement>('.hh-relation-jump')!
  button.focus()
  act(() => root!.render(<ServersSection
    t={t} status={status()} run={async () => ({ ok: true, value: null })} updateSettings={() => {}}
    busy={null} uiStyle="compact" workspace="default" servers={dependencyRows()} serversError={null} refreshing
  />))
  expect(document.activeElement).toBe(button)
  expect(page.querySelector('.hh-relation .hh-chip')).toBeNull()
})
