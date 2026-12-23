/**
 * A process that is already root must not need `sudo`: a minimal server or container often has none.
 *
 * The artifacts live under `/etc` and `/Library`, so ownership is kept in memory here: a suite that
 * runs as root must never write there.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createLaunchdDaemonProvider } from '../../src/boot/launchd.js'
import { createSystemdSystemProvider, createSystemdUserProvider } from '../../src/boot/systemd.js'
import { ctxFor, fakeRun, spec } from './harness.js'

const files = vi.hoisted(() => new Map<string, string>())

vi.mock('../../src/boot/common.js', async importOriginal => ({
  ...await importOriginal<typeof import('../../src/boot/common.js')>(),
  inspectOwned: (file: string) => ({ exists: files.has(file), owned: files.has(file), text: files.get(file) ?? null, reason: null }),
  writeOwned: (file: string, _marker: string, content: string) => {
    const changed = files.get(file) !== content
    files.set(file, content)
    return { changed, refusal: null }
  },
  removeOwned: (file: string) => ({ removed: files.delete(file), refusal: null }),
}))

const UNIT = 'home-hosted.service'
const UNIT_FILE = `/etc/systemd/system/${UNIT}`

beforeEach(() => files.clear())

/** A systemd that follows `enable`/`disable`, on a machine without `sudo`. */
function rootSystemd(failing?: string) {
  let enabled = false
  const runner = fakeRun((command, args) => {
    if (command === 'sudo')
      return { code: null, error: 'spawn sudo ENOENT' }
    if (failing !== undefined && args.includes(failing))
      return { code: 5, stderr: 'refused' }
    if (args.includes('enable'))
      enabled = true
    if (args.includes('disable'))
      enabled = false
    if (args.includes('is-enabled'))
      return enabled ? { code: 0, stdout: 'enabled\n' } : { code: 4 }
    return { code: 0, stdout: enabled ? `LoadState=loaded\nFragmentPath=${UNIT_FILE}\nUnitFileState=enabled\nActiveState=active\nResult=success\n` : '' }
  })
  return { runner, provider: createSystemdSystemProvider(ctxFor({ home: '/root', run: runner.run, isRoot: true, sudo: async () => true })) }
}

describe('systemd as root', () => {
  it('installs and removes the unit without sudo', async () => {
    const { runner, provider } = rootSystemd()
    expect(await provider.install(spec())).toMatchObject({ ok: true, commands: [] })
    expect(files.has(UNIT_FILE)).toBe(true)
    expect(runner.lines()).toContain('systemctl daemon-reload')
    expect(runner.lines()).toContain(`systemctl enable --now ${UNIT}`)

    expect(await provider.uninstall(spec())).toMatchObject({ ok: true, changed: true })
    expect(files.has(UNIT_FILE)).toBe(false)
    expect(runner.lines()).toContain(`systemctl disable --now ${UNIT}`)
    expect(runner.find('sudo')).toEqual([])
  })

  it('shows a step that failed as the command root would run', async () => {
    const reload = await rootSystemd('daemon-reload').provider.install(spec())
    expect(reload).toMatchObject({ ok: false, commands: ['systemctl daemon-reload'] })
    expect(reload.detail).toContain('refused')
    files.clear()
    expect(await rootSystemd('enable').provider.install(spec())).toMatchObject({ ok: false, commands: [`systemctl enable --now ${UNIT}`] })
    files.set(UNIT_FILE, 'ours')
    expect(await rootSystemd('disable').provider.uninstall(spec())).toMatchObject({ ok: false, commands: [`systemctl disable --now ${UNIT}`] })
  })

  it('shows no sudo in the commands of a hand-over', async () => {
    const { provider } = rootSystemd()
    await provider.install(spec())
    const shown = [
      (await provider.activate!(spec()))!,
      (await provider.stopCommands!(spec()))!,
      (await provider.startCommands!(spec()))!,
      (await provider.retireCommands!(spec()))!,
    ].flatMap(plan => plan.display)
    expect(shown).toHaveLength(6)
    expect(shown.join('\n')).not.toContain('sudo')
  })

  it('offers the linger command without sudo', async () => {
    const runner = fakeRun((_command, args) => args[0] === 'enable-linger' ? { code: 1 } : { code: 0, stdout: 'enabled\nLinger=no\n' })
    const provider = createSystemdUserProvider(ctxFor({ home: '/root', run: runner.run, isRoot: true }))
    expect((await provider.status(spec())).commands).toEqual(['loginctl enable-linger tester'])
    expect((await provider.install(spec())).commands).toEqual(['loginctl enable-linger tester'])
  })
})

describe('launchd as root', () => {
  it('drives the daemon without sudo', async () => {
    const runner = fakeRun()
    const provider = createLaunchdDaemonProvider(ctxFor({ home: '/var/root', platform: 'darwin', run: runner.run, isRoot: true, sudo: async () => true }))
    const plans = [
      (await provider.activate!(spec()))!,
      (await provider.stopCommands!(spec()))!,
      (await provider.startCommands!(spec()))!,
      (await provider.retireCommands!(spec()))!,
    ]
    for (const plan of plans) {
      expect(plan.commands.length).toBeGreaterThan(0)
      expect(plan.commands.flat()).not.toContain('sudo')
      expect(plan.display.join('\n')).not.toContain('sudo')
    }
  })
})
