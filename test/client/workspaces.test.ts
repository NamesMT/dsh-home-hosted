import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  EMPTY_DRAFT,
  createBodyFromDraft,
  draftFromEntry,
  parseArgs,
  parsePort,
  patchFromDraft,
} from '../../src/client/entry-editor.js'
import { en, englishTranslator } from '../../src/client/locales.js'
import { sectionProps as props } from '../helpers/section-props.js'
import {
  createPayload,
  deletePayload,
  lifecyclePayload,
  ServersSection,
  scopedSelection,
  updatePayload,
} from '../../src/client/section-servers.js'
import { WorkspacesSection } from '../../src/client/section-workspaces.js'
import type { HomeHostedStatus, ManagedEntryStatus, ServerEntryView, WorkspaceSummary } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

const t = englishTranslator

const workspaces: WorkspaceSummary[] = [
  { id: 'default', label: 'default', servers: 2, running: 1, source: 'api' },
  { id: 'edge', label: 'edge', servers: 1, running: 0, source: 'file' },
]

function status(overrides: Partial<HomeHostedStatus> = {}): HomeHostedStatus {
  return {
    defaultEntryId: 'dsh',
    workspace: 'default',
    workspaces,
    panel: {
      home: '/home/mt/.home-hosted',
      reachable: true,
      url: 'http://127.0.0.1:3999',
      version: '0.7.1',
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
    ...overrides,
  }
}


function server(id: string, workspace: string, running = true): ServerEntryView {
  return {
    id,
    workspace,
    status: running ? 'running' : 'stopped',
    pid: running ? 7 : null,
    url: null,
    config: { id, command: 'node', port: 8080 },
  }
}

function entry(intent: ManagedEntryStatus['intent']): ManagedEntryStatus {
  return { intent, exists: true, managed: true, drift: [], live: null, snapshot: null }
}

describe('the workspace picker', () => {
  it('lists every workspace with its counts and marks the managed one', () => {
    const markup = renderToStaticMarkup(createElement(WorkspacesSection, {
      ...props(status()),
      viewing: 'default',
      onView: () => {},
    }))
    expect(markup).toContain('default')
    expect(markup).toContain('edge')
    expect(markup).toContain(en.workspacesManagedTag)
    expect(markup).toContain(t('workspacesCounts', { servers: 2, running: 1 }))
    // The managed workspace is marked, never chosen: it is the panel's default.
    expect(markup).not.toContain('Workspace the plugin manages')
  })

  it('says a file-sourced list is not live state', () => {
    const markup = renderToStaticMarkup(createElement(WorkspacesSection, {
      ...props(status()),
      viewing: 'edge',
      onView: () => {},
    }))
    expect(markup).toContain(en.workspacesDegraded)
    expect(markup).toContain(t('workspacesCountsFile', { servers: 1 }))
    // The file source never claims a live running count.
    expect(markup).not.toContain(t('workspacesCounts', { servers: 1, running: 0 }))
  })

  it('explains a pre-0.7 root, and offers no action that cannot work', () => {
    // 0.8 dropped the relocation, so the only remedy is an older release — a button
    // here could not do it, and its absent detail was the whole point.
    const legacy = renderToStaticMarkup(createElement(WorkspacesSection, {
      ...props(status({ legacyRoot: true })),
      viewing: 'default',
      onView: () => {},
    }))
    expect(legacy).toContain(en.workspaceLegacyTitle)
    expect(legacy).toContain(en.workspaceLegacyBody)
    expect(legacy).toContain('latest 0.7.x')
    expect(legacy).not.toContain('<button')

    const current = renderToStaticMarkup(createElement(WorkspacesSection, {
      ...props(status()),
      viewing: 'default',
      onView: () => {},
    }))
    expect(current).not.toContain(en.workspaceLegacyTitle)
  })
})

describe('the servers section follows the viewed workspace', () => {
  it('names the workspace its entries were read from', () => {
    const markup = renderToStaticMarkup(createElement(ServersSection, {
      ...props(status()),
      workspace: 'edge',
      servers: [server('web', 'edge')],
      serversError: null,
    }))
    expect(markup).toContain(en.serversWorkspace)
    expect(markup).toContain('edge')
    expect(markup).toContain('web')
  })

  it('keeps the managed entry badge off a same-named entry in another workspace', () => {
    const managed = status({
      entries: [entry({ id: 'web', persistent: true, autostart: true, onPortConflict: 'block', stopKillPortHolders: false })],
    })
    const onManaged = renderToStaticMarkup(createElement(ServersSection, {
      ...props(managed),
      workspace: 'default',
      servers: [server('web', 'default')],
      serversError: null,
    }))
    expect(onManaged).toContain(en.serversPersistent)

    const onOther = renderToStaticMarkup(createElement(ServersSection, {
      ...props(managed),
      workspace: 'edge',
      servers: [server('web', 'edge')],
      serversError: null,
    }))
    expect(onOther).not.toContain(en.serversPersistent)
  })

  it('surfaces the list failure instead of an empty page', () => {
    const markup = renderToStaticMarkup(createElement(ServersSection, {
      ...props(status()),
      workspace: 'edge',
      servers: [],
      serversError: { code: 'PANEL_UNAVAILABLE', message: 'no panel is running' },
    }))
    expect(markup).toContain('PANEL_UNAVAILABLE')
    expect(markup).toContain('no panel is running')
  })
})

/**
 * The section is **not remounted** when the viewed workspace changes — the page
 * re-renders it with a new `workspace` prop and no `key` — so its own state outlives
 * the context that gave it meaning. A server id is only unique *inside* a workspace
 * (the invariant `busyKey` already encodes for the in-flight key), so a selection made
 * in workspace A used to stay live in B: with a same-named entry there the editor
 * re-bound to it, and saving wrote A's values over B's.
 *
 * The fix is at the **state**, not the display: each selection carries the workspace it
 * was made in, so a foreign one is inert rather than merely hidden.
 */
describe('a contextual selection goes inert when the workspace changes', () => {
  it('reads a selection made in another workspace as nothing', () => {
    const madeInA = { workspace: 'a', value: 'web' }
    expect(scopedSelection('a', madeInA)).toBe('web')
    expect(scopedSelection('b', madeInA)).toBeNull()
  })

  it('treats "nothing selected" as nothing, in every workspace', () => {
    expect(scopedSelection('a', null)).toBeNull()
    expect(scopedSelection('b', null)).toBeNull()
  })

  /**
   * The state carries the context, so a future reader cannot pick up a foreign value:
   * clearing a separate flag would leave the stale value itself reachable.
   */
  it('keeps the context on the value, so no reader can see a foreign one', () => {
    const selection = { workspace: 'a', value: 'web' }
    expect(selection).toHaveProperty('workspace', 'a')
    expect(scopedSelection('b', selection)).toBeNull()
  })
})

describe('every servers call carries its workspace', () => {
  it('builds the payload with the workspace beside the id', () => {
    expect(lifecyclePayload('edge', 'web')).toEqual({ workspace: 'edge', id: 'web' })
    expect(deletePayload('edge', 'web')).toEqual({ workspace: 'edge', id: 'web' })
    expect(createPayload('edge', { id: 'web', command: 'node' })).toEqual({
      workspace: 'edge',
      entry: { id: 'web', command: 'node' },
    })
    expect(updatePayload('edge', 'web', { port: 9090 })).toEqual({
      workspace: 'edge',
      id: 'web',
      patch: { port: 9090 },
    })
  })

  it('routes every `servers.*` rpc call in the section through one of them', () => {
    const source = readFileSync('src/client/section-servers.tsx', 'utf8')
    const calls = [...source.matchAll(/rpc\('servers\.[A-Za-z]+',\s*([^)]*)/g)]
    expect(calls.length).toBeGreaterThanOrEqual(7)
    // The first argument is the workspace the section was handed, never a
    // literal or the managed workspace the status snapshot carries.
    for (const call of calls) expect(call[1]).toContain('Payload(workspace')
  })

  it('only reuses the managed snapshot in its own workspace', () => {
    const source = readFileSync('src/client/page.tsx', 'utf8')
    expect(source).toContain('activeWorkspace === data?.workspace')
    expect(source).toContain('useWorkspaceServers(managed ? null : activeWorkspace,')
    expect(source).toContain('servers={managed ? data.servers : servers}')
  })
})

describe('the entry editor', () => {
  it('creates only what the person decided', () => {
    expect(createBodyFromDraft({ ...EMPTY_DRAFT, id: 'web', command: 'node' }))
      .toEqual({ id: 'web', command: 'node' })
    expect(createBodyFromDraft({
      ...EMPTY_DRAFT,
      id: 'web',
      command: 'node',
      args: 'server.js\n--port\n8080',
      port: '8080',
      autostart: 'on',
      onPortConflict: 'reclaim',
    })).toEqual({
      id: 'web',
      command: 'node',
      args: ['server.js', '--port', '8080'],
      port: 8080,
      autostart: true,
      onPortConflict: 'reclaim',
    })
  })

  it('refuses an unusable create body', () => {
    expect(createBodyFromDraft({ ...EMPTY_DRAFT, id: 'Web', command: 'node' })).toBeNull()
    expect(createBodyFromDraft({ ...EMPTY_DRAFT, id: 'web', command: '  ' })).toBeNull()
  })

  it('keeps unusual arguments unchanged when editing persistence and respects explicit off', () => {
    const stored = { id: 'web', command: 'node', args: ['', ' a ', 'b\nc'] }
    expect(patchFromDraft(stored, { ...draftFromEntry(stored), persistent: 'on' })).toEqual({ persistent: true })
    expect(createBodyFromDraft({ ...EMPTY_DRAFT, id: 'web', command: 'node', persistent: 'off', autostart: 'off' }))
      .toEqual({ id: 'web', command: 'node', persistent: false, autostart: false })
  })

  it('sends only the fields an edit changed', () => {
    const stored = { id: 'web', command: 'node', args: ['server.js'], port: 8080, autostart: true }
    const draft = draftFromEntry(stored)
    expect(patchFromDraft(stored, draft)).toBeNull()
    expect(patchFromDraft(stored, { ...draft, port: '9090' })).toEqual({ port: 9090 })
    // An empty port clears it; the panel's patch schema carries `null`.
    expect(patchFromDraft(stored, { ...draft, port: '' })).toEqual({ port: null })
    expect(patchFromDraft(stored, { ...draft, args: '' })).toEqual({ args: [] })
  })

  it('clears a label with null, never with an empty string', () => {
    const stored = { id: 'web', command: 'node', label: 'Demo' }
    const draft = draftFromEntry(stored)
    // `''` is a *value*: the panel stores it and every `label ?? id` display then shows a blank
    // label instead of the id. Only `null` deletes the key, which is why 0.7.21 widened the patch
    // schema to accept it (`1681a62`).
    expect(patchFromDraft(stored, { ...draft, label: '' })).toEqual({ label: null })
    expect(patchFromDraft(stored, { ...draft, label: '   ' })).toEqual({ label: null })
    expect(patchFromDraft(stored, { ...draft, label: 'Renamed' })).toEqual({ label: 'Renamed' })
    // A stored blank label and an empty draft agree, so no patch is sent.
    expect(patchFromDraft({ id: 'web', command: 'node', label: '' }, { ...draft, label: '' })).toBeNull()
  })

  it('reads ports and arguments tolerantly', () => {
    expect(parsePort('')).toBeNull()
    expect(parsePort('8080')).toBe(8080)
    expect(parsePort('0')).toBe('invalid')
    expect(parsePort('70000')).toBe('invalid')
    expect(parsePort('80.5')).toBe('invalid')
    expect(parseArgs(' a \n\nb\n')).toEqual(['a', 'b'])
  })
})
