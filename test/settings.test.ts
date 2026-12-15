import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { SettingsStore } from '../src/settings.js'
import { isRecord } from '../src/shared/contracts.js'
import type { AgentToolName } from '../src/shared/contracts.js'
import { APPROVAL_CLASSES, DEFAULT_SETTINGS, SETTINGS_VERSION } from '../src/shared/contracts.js'
import { tempDir, writeJsonFile } from './helpers/temp.js'
import type { TempDir } from './helpers/temp.js'

let scratch: TempDir | null = null

afterEach(() => {
  scratch?.cleanup()
  scratch = null
})

function store(): SettingsStore {
  scratch = tempDir()
  return new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
}

describe('settings store', () => {
  it('starts with boot autostart off, start-with-dsh on, every tool available and none auto-approved', () => {
    const s = store()
    expect(s.get()).toEqual({
      version: 4,
      autostart: { enabled: false, mechanism: 'auto' },
      manageDsh: false,
      entries: [],
      panel: { port: null, home: null },
      dshSkill: true,
      authNotice: true,
      reclaimToken: true,
      instancesNotice: true,
      autostartWithDsh: true,
      uiStyle: 'detailed',
      // Available, so they are in the model's context; nothing runs without being asked.
      agentTools: { enabled: true, autoApprove: [] },
      cli: { prefer: 'pinned' },
    })
  })

  /**
   * The two autostarts are different promises, and the defaults say so: a machine-level boot entry
   * is off (it needs elevation and changes what the machine does outside dsh), while starting the
   * panel because dsh started is on (it only exists while dsh runs).
   */
  it('defaults start-with-dsh on but machine autostart off', () => {
    const s = store()
    expect(s.get().autostartWithDsh).toBe(true)
    expect(s.get().autostart.enabled).toBe(false)
  })

  /**
   * A settings file written by an earlier release has no `autostartWithDsh`, and must not read as
   * off: the install already wanted this behaviour, it just had to click Start for it.
   */
  it('reads an older file, which has no such key, as on', () => {
    const created = tempDir()
    scratch = created
    const file = path.join(created.path, 'older.json')
    writeJsonFile(file, { version: 3, autostart: { enabled: false, mechanism: 'auto' }, uiStyle: 'detailed' })
    const older = new SettingsStore(file, 'dsh')
    expect(older.get().autostartWithDsh).toBe(true)
  })

  it('keeps an explicit off, so opting out survives a reload and an upgrade', () => {
    const s = store()
    s.update({ autostartWithDsh: false })
    expect(s.get().autostartWithDsh).toBe(false)
    // Re-read from disk, as a restart would.
    expect(new SettingsStore(s.file, 'dsh').get().autostartWithDsh).toBe(false)
    // And an unrelated patch must not quietly turn it back on.
    s.update({ uiStyle: 'compact' })
    expect(s.get().autostartWithDsh).toBe(false)
  })

  it('defaults the panel notice on, and persists an explicit off', () => {
    const s = store()
    expect(s.get().instancesNotice).toBe(true)

    s.update({ instancesNotice: false })
    expect(new SettingsStore(s.file, 'dsh').get().instancesNotice).toBe(false)
    // A settings write that leaves it out keeps the choice.
    s.update({ autostart: { enabled: true } })
    expect(s.get().instancesNotice).toBe(false)
  })

  it('does not re-read a current-version allowlist as "nobody chose"', () => {
    // The pair the pre-0.2.0 release wrote for "unset" is also a legitimate
    // choice, and only a file older than that release may be read that way.
    scratch = tempDir()
    const file = path.join(scratch.path, 'settings.json')
    writeJsonFile(file, {
      version: 2,
      agentTools: { enabled: true, autoApprove: ['servers_lifecycle', 'servers_edit'] },
    })
    const s = new SettingsStore(file, 'dsh')
    expect(s.get().agentTools.autoApprove).toEqual(['lifecycle', 'config'])
    expect(s.get().instancesNotice).toBe(true)
  })

  it('defaults the token reclaim on, and persists an explicit off', () => {
    const s = store()
    expect(s.get().reclaimToken).toBe(true)

    s.update({ reclaimToken: false })
    expect(s.get().reclaimToken).toBe(false)
    expect(new SettingsStore(s.file, 'dsh').get().reclaimToken).toBe(false)

    // A settings write that leaves it out keeps the choice.
    s.update({ autostart: { enabled: true } })
    expect(s.get().reclaimToken).toBe(false)

    s.update({ reclaimToken: true })
    expect(new SettingsStore(s.file, 'dsh').get().reclaimToken).toBe(true)
  })

  it('materialises a default intent for an entry it has never seen', () => {
    const s = store()
    // POSIX recognises a detached restart of its own entry, so it follows; only
    // Windows needs the blunt policy.
    expect(s.intentFor('anything')).toEqual({
      id: 'anything',
      autostart: true,
      onPortConflict: process.platform === 'win32' ? 'kill' : 'follow',
      stopKillPortHolders: true,
      persistent: true,
    })
  })

  it('merges a partial patch and persists it 0600', () => {
    const s = store()
    s.update({ autostart: { enabled: true, mechanism: 'systemd-user' } })
    expect(s.get().autostart).toEqual({ enabled: true, mechanism: 'systemd-user' })

    s.update({ agentTools: { enabled: true, autoApprove: ['maintenance', 'lifecycle'] } })
    s.update({ entries: [{ id: 'dsh', autostart: false, onPortConflict: 'block', stopKillPortHolders: false, persistent: false }] })

    const file = path.join(path.dirname(s.file), 'settings.json')
    expect(fs.statSync(file).mode & 0o777).toBe(0o600)
    const reloaded = new SettingsStore(file, 'dsh')
    expect(reloaded.get().autostart.enabled).toBe(true)
    expect(reloaded.get().agentTools.autoApprove).toEqual(['maintenance', 'lifecycle'])
    expect(reloaded.intentFor('dsh')).toEqual({ id: 'dsh', autostart: false, onPortConflict: 'block', stopKillPortHolders: false, persistent: false })
    expect(reloaded.intentFor('other')).toEqual({ id: 'other', autostart: true, onPortConflict: process.platform === 'win32' ? 'kill' : 'follow', stopKillPortHolders: true, persistent: true })
  })

  it('defaults to the pinned CLI and keeps a chosen preference', () => {
    const s = store()
    expect(s.get().cli).toEqual({ prefer: 'pinned' })
    s.update({ cli: { prefer: 'global' } })
    expect(s.get().cli).toEqual({ prefer: 'global' })
    // A settings write that leaves cli out keeps the choice.
    s.update({ autostart: { enabled: true } })
    expect(s.get().cli).toEqual({ prefer: 'global' })
    expect(new SettingsStore(s.file, 'dsh').get().cli).toEqual({ prefer: 'global' })
  })

  it('keeps an explicitly empty tool list empty instead of turning every tool back on', () => {
    const s = store()
    s.update({ agentTools: { enabled: true, autoApprove: [] } })
    expect(s.get().agentTools.autoApprove).toEqual([])
    expect(new SettingsStore(s.file, 'dsh').get().agentTools.autoApprove).toEqual([])
  })

  it('never keeps a panel port the panel itself could not parse', () => {
    const s = store()
    s.update({ panel: { port: 3999.5 } })
    expect(s.get().panel.port).toBeNull()
    s.update({ panel: { port: 65536 } })
    expect(s.get().panel.port).toBeNull()
    s.update({ panel: { port: 3999 } })
    expect(s.get().panel.port).toBe(3999)
  })

  it('drops an unknown port-conflict policy instead of writing it into the panel config', () => {
    const s = store()
    s.update({ entries: [{ id: 'dsh', autostart: true, onPortConflict: 'explode' as never, stopKillPortHolders: true, persistent: true }] })
    expect(s.intentFor('dsh').onPortConflict).toBe(process.platform === 'win32' ? 'kill' : 'follow')
  })

  it('drops unknown tool names and notifies listeners', () => {
    const s = store()
    const seen: string[][] = []
    const off = s.onChange(next => seen.push([...next.agentTools.autoApprove]))
    s.update({ agentTools: { enabled: true, autoApprove: ['config', 'not_a_class' as never] } })
    expect(s.get().agentTools.autoApprove).toEqual(['config'])
    expect(seen).toHaveLength(1)
    off()
    s.update({ agentTools: { enabled: false, autoApprove: ['config'] } })
    expect(seen).toHaveLength(1)
  })
})

/**
 * `lastAttempt?: BootAttempt` means absent or a record. Spreading a non-record through
 * `normalize` broke that, and the page reads `.ok` off the result: a stored `null` — what
 * a cleared optional looks like written back — crashed the Boot section on render, and an
 * array rendered a *failure report* for an attempt that never happened.
 */
/**
 * The one shared predicate seven files used to define privately — including one that
 * accepted an array, because `typeof [] === 'object'`. The array case is the reason the
 * `!Array.isArray` half exists: without it an array narrows to a record and
 * `Object.entries` silently yields its *indices*.
 */
describe('isRecord', () => {
  it('accepts a plain object and refuses everything else', () => {
    expect(isRecord({})).toBe(true)
    expect(isRecord({ a: 1 })).toBe(true)
    expect(isRecord(Object.create(null) as object)).toBe(true)
    for (const value of [null, undefined, [], [1], 'x', 0, true, () => {}, Symbol('s')])
      expect(isRecord(value), `${String(value)} should not be a record`).toBe(false)
  })
})

describe('a lastAttempt that is not a record', () => {
  let dir: TempDir

  afterEach(() => dir?.cleanup())

  it('is kept as "no attempt", never stored as null or an array', () => {
    for (const stored of [null, undefined, 'nonsense', 42, [], true]) {
      dir = tempDir()
      const file = path.join(dir.path, 'settings.json')
      writeJsonFile(file, { version: SETTINGS_VERSION, autostart: { enabled: false, mechanism: 'auto', lastAttempt: stored } })
      expect(new SettingsStore(file, 'dsh').get().autostart.lastAttempt, `${JSON.stringify(stored)} should not be kept`).toBeUndefined()
    }
  })

  it('still keeps a real attempt', () => {
    dir = tempDir()
    const file = path.join(dir.path, 'settings.json')
    const attempt = { ok: false, action: 'install', mechanism: null, detail: 'the mechanism refused', commands: [], at: 1 }
    writeJsonFile(file, { version: SETTINGS_VERSION, autostart: { enabled: false, mechanism: 'auto', lastAttempt: attempt } })
    expect(new SettingsStore(file, 'dsh').get().autostart.lastAttempt).toEqual(attempt)
  })
})

describe('upgrading an older settings file', () => {
  /**
   * `allow` named which tools existed and defaulted to *every* one. Reading it as `autoApprove`
   * would turn "these tools are available" into "run all of these without asking" — an upgrade
   * would silently stop asking before it changed a server, which is the one thing the gate is for.
   */
  it('does not read an old allow-list as permission to run without asking', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      agentTools: { enabled: true, allow: ['status', 'servers_list', 'servers_lifecycle', 'servers_edit'] },
    })
    const store = new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
    expect(store.get().agentTools.autoApprove).toEqual([])
  })

  it('keeps a genuinely narrow old file narrow, too', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      agentTools: { enabled: true, allow: ['status'] },
    })
    // A short list is still a list of what *existed*, not an approval.
    expect(new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh').get().agentTools.autoApprove).toEqual([])
  })

  it('honours an explicit autoApprove written by this release', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      version: SETTINGS_VERSION,
      agentTools: { enabled: true, autoApprove: ['lifecycle', 'not_a_class'] },
    })
    const store = new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
    expect(store.get().agentTools.autoApprove).toEqual(['lifecycle'])
  })

  it('keeps a stored master switch off as off', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      version: SETTINGS_VERSION,
      agentTools: { enabled: false, autoApprove: [] },
    })
    const store = new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
    expect(store.get().agentTools.enabled).toBe(false)
  })

  it('turns the tools on for a file that predates the flag', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {})
    expect(new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh').get().agentTools.enabled).toBe(true)
  })

  /**
   * The invariant that replaced "never grants a tool the selection did not name": no mutating tool
   * may start out auto-approved. Written against **whatever the lists hold**, so a tool added later
   * cannot quietly arrive pre-approved.
   */
  it('ships with nothing auto-approved', () => {
    expect(APPROVAL_CLASSES.length).toBeGreaterThan(0)
    for (const name of APPROVAL_CLASSES)
      expect(DEFAULT_SETTINGS.agentTools.autoApprove, `${name} is pre-approved`).not.toContain(name)
  })

  it('reads the tools a version-3 file auto-approved as the classes their changes belong to', () => {
    scratch = tempDir()
    const file = path.join(scratch.path, 'settings.json')
    writeJsonFile(file, { version: 3, agentTools: { enabled: true, autoApprove: ['servers_lifecycle', 'servers_edit', 'maintenance', 'status'] } })
    expect(new SettingsStore(file, 'dsh').get().agentTools.autoApprove).toEqual(['lifecycle', 'config', 'maintenance'])
  })

  it('keeps a chosen panel root, trimmed, and reads a blank one as automatic', () => {
    const s = store()
    s.update({ panel: { home: '  /srv/panel ' } })
    expect(s.get().panel.home).toBe('/srv/panel')
    s.update({ panel: { home: '   ' } })
    expect(s.get().panel.home).toBeNull()
  })
})

describe('upgrading the management flag', () => {
  it('reads a legacy file that holds the harness entry as managed', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      entries: [{ id: 'dsh', autostart: true, onPortConflict: 'follow', stopKillPortHolders: true, persistent: true }],
    })
    expect(new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh').get().manageDsh).toBe(true)
  })

  it('does not invent management for an entry that is not the harness', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      entries: [{ id: 'other', autostart: true, onPortConflict: 'follow', stopKillPortHolders: true, persistent: true }],
    })
    expect(new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh').get().manageDsh).toBe(false)
  })

  it('honours the flag once the file carries a version', () => {
    scratch = tempDir()
    writeJsonFile(path.join(scratch.path, 'settings.json'), {
      version: 2,
      manageDsh: false,
      entries: [{ id: 'dsh', autostart: true, onPortConflict: 'follow', stopKillPortHolders: true, persistent: true }],
    })
    expect(new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh').get().manageDsh).toBe(false)
  })
})
