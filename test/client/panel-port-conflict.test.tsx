/**
 * A failed start that is really a port conflict.
 *
 * The panel prints `control port 3999 is already in use — another home-hosted, or something else
 * on this port` and exits; the pid it knows goes only to its log, so the page recovers the port
 * from the sentence and asks the host who holds it. Without this the advice was "find it
 * yourself", which on Desktop means a terminal the person may not have.
 */
import { createElement } from 'react'
// @vitest-environment happy-dom
import { createRoot } from '../helpers/react-root.js'
import { renderToStaticMarkup } from 'react-dom/server'
import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { en } from '../../src/client/locales.js'
import { portConflictFrom, PanelSection } from '../../src/client/section-panel.js'
import { OutputNote, stripAnsi } from '../../src/client/ui.js'
import { sectionProps } from '../helpers/section-props.js'
import type { Envelope, HomeHostedStatus } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

const asMarkup = (text: string): string => text.replace(/'/g, '&#x27;').replace(/"/g, '&quot;')

function status(): HomeHostedStatus {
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
    boot: { platform: 'linux', mechanism: null, recommended: null, state: 'not-installed', bootCapable: true, privileged: false, unitPath: null, commands: [], detail: '', candidates: [] },
    entries: [],
    servers: [],
    settings: DEFAULT_SETTINGS,
    lastError: null,
  }
}

describe('recognising a port conflict', () => {
  it('reads the port out of the CLI sentence', () => {
    expect(portConflictFrom('control port 3999 is already in use — another home-hosted, or something else on this port')).toBe(3999)
    expect(portConflictFrom('port 6301 is already in use')).toBe(6301)
  })

  it('leaves every other failure alone', () => {
    // The action must only ever be offered for a conflict; a wrong offer kills an innocent process.
    expect(portConflictFrom('the CLI exited 1')).toBeNull()
    expect(portConflictFrom('the panel did not start: EACCES')).toBeNull()
    expect(portConflictFrom('port 99999 is already in use')).toBeNull()
  })
})

describe('rendering multi-line output', () => {
  it('keeps the log line breaks instead of collapsing them into one line', () => {
    const html = renderToStaticMarkup(createElement(OutputNote, {
      title: 'Panel output',
      output: 'line one\nline two\nline three',
    }))
    // A <pre> is what preserves them; a <p> collapses all three into a single run.
    expect(html).toContain('<pre')
    expect(html).toContain('line one\nline two\nline three')
  })

  it('strips the ANSI escapes a logger writes', () => {
    // Captured from the panel's own log: bold/red/yellow wraps every line.
    expect(stripAnsi('\u001B[41m\u001B[30m ERROR \u001B[39m\u001B[49m control port 3999 is already in use'))
      .toBe(' ERROR  control port 3999 is already in use')
    expect(stripAnsi('plain text')).toBe('plain text')
    // An OSC sequence, terminated by BEL rather than ST, must not leak its body.
    expect(stripAnsi('\u001B]0;title\u0007after')).toBe('after')
  })
})

describe('the conflict note on the page', () => {
  it('renders nothing when a start succeeds', () => {
    const html = renderToStaticMarkup(createElement(PanelSection, sectionProps(status())))
    expect(html).not.toContain(asMarkup(en.panelPortConflictTitle.replace('{port}', '3999')))
  })

  /**
   * The whole interaction, because every part of it failed silently once.
   *
   * The follow-up call bypassed the section's own runner, so it hit the network instead of the
   * injected one and the conflict panel simply never appeared — a server-rendered assertion could
   * not have caught that. Clicking is the only check that proves the wiring.
   */
  it('offers the claim behind a confirm, and claims only after it', async () => {
    const calls: string[] = []
    const container = document.createElement('div')
    document.body.appendChild(container)
    const run = async (key: string): Promise<Envelope<unknown>> => {
      calls.push(key)
      if (key === 'panel.start')
        return { ok: true, value: { ok: false, detail: 'control port 4788 is already in use — another home-hosted' } }
      if (key === 'panel.portHolders')
        return { ok: true, value: { port: 4788, holders: [{ pid: 4242, name: 'python3', command: null, detail: null }], failure: null } }
      return { ok: true, value: { ok: true, detail: 'stopped' } }
    }
    const root = createRoot(container)
    await act(async () => {
      root.render(createElement(PanelSection, {
        ...sectionProps(status()),
        run: run as unknown as ReturnType<typeof sectionProps>['run'],
      }))
    })
    const buttons = (): HTMLButtonElement[] => Array.from(container.querySelectorAll('button'))
    await act(async () => { buttons().find(button => button.textContent?.includes('Start the panel'))!.click() })
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 30)) })

    // The conflict is recognised and the holder named.
    expect(calls).toContain('panel.portHolders')
    expect(container.textContent).toContain('Port 4788 is in use')
    expect(container.textContent).toContain('python3')

    // Offering the action must not have done it yet.
    expect(calls).not.toContain('panel.claimPort')
    await act(async () => { buttons().find(button => button.textContent?.includes('Free port 4788'))!.click() })
    expect(container.textContent).toContain('Stop what holds port 4788?')
    expect(calls).not.toContain('panel.claimPort')

    await act(async () => { buttons().find(button => button.textContent?.includes('Stop it and start the panel'))!.click() })
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 30)) })
    expect(calls).toContain('panel.claimPort')
    // And it retries the start, so the person does not have to click twice.
    expect(calls.filter(call => call === 'panel.start')).toHaveLength(2)
    act(() => root.unmount())
  }, 30_000)
})
