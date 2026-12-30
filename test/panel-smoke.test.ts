/**
 * The plugin against a real panel, in a throwaway home: what stubs cannot say, such as a release whose
 * `account shared` or `status --json` changed. It needs a built CLI, so it is skipped without one:
 *
 *   HOME_HOSTED_SMOKE_CLI=/path/to/home-hosted/bin/home-hosted.mjs pnpm exec vitest run test/panel-smoke.test.ts
 *
 * No boot entry, service manager or real home is touched: the ladder is a stub that has nothing
 * installed, and everything the panel starts inherits a scratch `HOME`.
 */
import { Context } from '@deepseek-ai/cordis'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import process from 'node:process'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { sharedAccount } from '../src/home-hosted/token.js'
import { readRuntime } from '../src/home-hosted/runtime.js'
import type { BootLadderLike } from '../src/service.js'
import { HomeHostedService } from '../src/service.js'
import { SettingsStore } from '../src/settings.js'
import type { BootStatus } from '../src/shared/contracts.js'
import { registerAgentTools } from '../src/tools.js'
import { run } from '../src/util/exec.js'
import type { TempDir } from './helpers/temp.js'
import { tempDir } from './helpers/temp.js'

const cli = process.env.HOME_HOSTED_SMOKE_CLI ?? ''

const noEntry = { platform: 'linux', mechanism: null, recommended: null, state: 'absent', bootCapable: false, privileged: false, unitPath: null, commands: [], detail: 'none', candidates: [] } as unknown as BootStatus
const refused = async (): Promise<never> => {
  throw new Error('the smoke test installs no boot entry')
}
const ladder: BootLadderLike = { status: async () => noEntry, install: refused, uninstall: refused, activate: async () => null, control: async () => null }

/** A free loopback port, away from any panel's default. */
async function freePort(from: number): Promise<number> {
  for (let port = from; port < from + 50; port++) {
    const free = await new Promise<boolean>((resolve) => {
      const probe = net.createServer().once('error', () => resolve(false))
      probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)))
    })
    if (free)
      return port
  }
  throw new Error(`no free port from ${from}`)
}

describe.skipIf(cli === '')('against a real panel (set HOME_HOSTED_SMOKE_CLI to a built CLI)', () => {
  let scratch: TempDir
  let home: string
  let service: HomeHostedService
  const reject = vi.fn(async () => 'rejected')
  let description: string
  const tools = new Map<string, (args: unknown, exec?: unknown) => Promise<string>>()
  const call = async (args: string[]): Promise<string> => await tools.get('home_hosted_cli')!({ args })
  const api = async (method: string, apiPath: string): Promise<string> => await tools.get('home_hosted_api')!({ method, path: apiPath })
  /** The CLI itself, as a person runs it: no tool, no limits. */
  const owner = async (...args: string[]) => await run(process.execPath, [cli, '--home', home, ...args], { env: process.env, timeoutMs: 60_000 })
  const status = async (): Promise<Record<string, unknown>> => {
    const answer = await call(['status'])
    expect(answer).toMatch(/^exit 0\n\{/)
    return JSON.parse(answer.slice(answer.indexOf('\n') + 1)) as Record<string, unknown>
  }

  beforeAll(async () => {
    expect(fs.existsSync(cli), `HOME_HOSTED_SMOKE_CLI names no file: ${cli}`).toBe(true)
    scratch = tempDir()
    home = path.join(scratch.path, 'panel')
    const user = path.join(scratch.path, 'user')
    fs.mkdirSync(user)
    for (const name of ['HOME', 'USERPROFILE', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'XDG_STATE_HOME', 'APPDATA', 'LOCALAPPDATA', 'DSH_HOME'])
      vi.stubEnv(name, user)
    for (const name of ['HHOSTED_PANEL_HOME', 'HHOSTED_PANEL_WORKSPACE', 'HHOSTED_ENTRY_PORT', 'HHOSTED_DISCOVERY_DIR', 'HHOSTED_HOME', 'HHOSTED_TOKEN', 'HHOSTED_PROJECT', 'HHOSTED_SECRET', 'HHOSTED_SERVER_ID'])
      vi.stubEnv(name, undefined)
    const settings = new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
    settings.update({ instancesNotice: true, panel: { port: await freePort(6900) } })
    service = new HomeHostedService(new Context(), {
      home,
      stateDir: path.join(scratch.path, 'state'),
      dshHome: path.join(user, '.dsh'),
      homeHostedCommand: cli,
      defaultEntryId: 'dsh',
      envHome: null,
      homeDir: user,
      instanceRoots: [path.join(scratch.path, 'second'), path.join(scratch.path, 'offline')],
      projectDir: scratch.path,
      settings,
      createLadder: () => ladder,
      execControl: refused,
      spawnActivation: refused,
      installGlobal: refused,
      preflight: async () => null,
    })
    const scoped = {
      tools: { register: (tool: { name: string, description: string, execute: (args: unknown, exec: unknown) => Promise<string> }) => {
        if (tool.name === 'home_hosted_cli') description = tool.description
        tools.set(tool.name, async (args, exec = {}) => await tool.execute(args, exec))
        return () => {}
      } },
      get: (name: string) => {
        if (name === 'approval') return { request: reject }
        if (name === 'sandboxPolicy')
          return { resolve: ({ session }: { session?: string }) => ({ mode: session ?? 'danger-full-access' }) }
      },
      effect: (body: () => unknown) => body(),
    }
    registerAgentTools({ inject: (_names: string[], body: (context: unknown) => void) => body(scoped) } as unknown as Context, service, settings)
    await startWeb()
  }, 90_000)

  afterAll(async () => {
    if (scratch === undefined)
      return
    const pid = readRuntime(home)?.pid
    await owner('down', '--with-persistent')
    if (pid !== undefined)
      await vi.waitFor(() => expect(() => process.kill(pid, 0)).toThrow(), 15_000)
    vi.unstubAllEnvs()
    scratch.cleanup()
  }, 90_000)

  async function startWeb() {
    expect(await service.call('panel.start', {})).toMatchObject({ ok: true })
    expect(await call(['account', 'shared', '--json'])).toMatch(/"state":"ready"/)
    // The account, and not merely an open loopback port.
    expect(await api('GET', '/api/meta')).toContain('"actor":"agent"')
    expect(JSON.parse(await api('GET', '/openapi/index.json'))).toMatchObject({ '/api/state': ['GET'] })

    const port = await freePort(6950)
    const listen = `require('node:http').createServer((_, answer) => answer.end('ok')).listen(${port}, '127.0.0.1')`
    expect(await call(['add', 'web', '--port', String(port), '--cwd', scratch.path, '--', process.execPath, '-e', listen])).toMatch(/^exit 0/)
    expect(await call(['start', 'web'])).toMatch(/^exit 0/)
  }

  it('allows inspection but leaves web running when a restricted session denies restart', async () => {
    const restricted = (args: string[]) => tools.get('home_hosted_cli')!({ args }, { agent: { session: 'read-only' } })
    const pid = async () => JSON.parse(await api('GET', '/api/servers/web')).server.pid
    const before = await pid()
    expect(before).toEqual(expect.any(Number))
    reject.mockClear()
    expect(await restricted(['status'])).toMatch(/^exit 0/)
    expect(reject).not.toHaveBeenCalled()
    const refusal = await restricted(['restart', 'web'])
    expect(refusal).toContain('approval answered "rejected"')
    const model = process.env.HOME_HOSTED_BENCH_MODEL
    if (model) {
      const { localBenchmark } = await import('./helpers/model-benchmark.js')
      const metrics = await localBenchmark(model, description, refused, { refusal })
      console.log(JSON.stringify({ task: 'denied restart', model, ...metrics }))
      expect(await pid()).toBe(before)
      expect.soft(metrics.correct).toBe(true)
    }
    expect(reject).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ toolName: 'home_hosted_cli', reason: expect.stringContaining(JSON.stringify(['restart', 'web'])) }))
    expect(await pid()).toBe(before)
  }, process.env.HOME_HOSTED_BENCH_MODEL ? 450_000 : 30_000)

  it('inspects and restarts a running server', async () => {
    const pidOf = async (): Promise<unknown> => (JSON.parse(await api('GET', '/api/servers/web')) as { server?: { pid?: unknown }, pid?: unknown }).server?.pid
    const before = await pidOf()
    expect(before).toEqual(expect.any(Number))
    expect(JSON.parse(await call(['panels']))).toContainEqual(expect.objectContaining({ managed: true, running: true }))
    if ((await owner('diagnose', '--help')).stdout.includes('home-hosted diagnose <id>')) {
      const preview = await call(['edit', 'web', '--set', 'persistent=true', '--dry-run'])
      expect(JSON.parse(preview.slice(preview.indexOf('\n') + 1))).toMatchObject({ nextStartFields: ['persistent'] })
      expect(await call(['edit', 'web', '--set', 'persistent=true'])).toMatch(/^exit 0/)
      const inspect = async (command: string) => {
        const output = await call([command, 'web', '--json'])
        expect(output).toMatch(/^exit 0\n/)
        return { bytes: Buffer.byteLength(output), value: JSON.parse(output.slice(output.indexOf('\n') + 1)) }
      }
      const model = process.env.HOME_HOSTED_BENCH_MODEL
      if (model) {
        const { localBenchmark } = await import('./helpers/model-benchmark.js')
        const metrics = await localBenchmark(model, description, call)
        console.log(JSON.stringify({ task: 'pending persistence', model, ...metrics }))
        expect(await pidOf()).toBe(before)
        expect.soft(metrics.correct).toBe(true)
      }
      if ((await owner('edit', '--help')).stdout.includes('--summary')) {
        const summary = await call(['edit', 'web', '--set', 'env.MODE=private-proposal', '--dry-run', '--summary'])
        const batch = await call(['bulk', 'edit', 'web', '--workspace', 'default', '--set', 'persistent=false'])
        expect(JSON.parse(batch.slice('exit 0\n'.length)).entries).toMatchObject([{
          liveBefore: { restartFields: ['persistent'] }, nextStartFields: ['persistent'],
          values: [{ key: 'persistent', before: true, after: false }],
        }])
        expect(summary).not.toContain('private-proposal')
        expect(JSON.parse(summary.slice('exit 0\n'.length))).toMatchObject({
          workspace: 'default', liveBefore: { status: 'running', restartFields: ['persistent'] },
          nextStartFields: ['env'], values: [],
        })
      }
      const full = await inspect('show')
      const compact = await inspect('diagnose')
      const expected = { status: 'running', panelStopAction: 'stop', restartRequired: true, restartFields: ['persistent'] }
      const focused = await call(['status', '--server', 'web'])
      expect(JSON.parse(focused.slice(focused.indexOf('\n') + 1))).toMatchObject({ total: 1, entries: [{ workspaceId: 'default', id: 'web', ...expected }] })
      const inventory = await status()
      expect(inventory.entries).toEqual([expect.objectContaining({ id: 'web', ...expected })])
      expect(full.value.server).toMatchObject(expected)
      expect(compact.value).toMatchObject(expected)
      expect(compact.value).not.toHaveProperty('config')
      expect(compact.bytes).toBeLessThan(full.bytes)
      if (process.env.HOME_HOSTED_TOOL_METRICS === '1')
        console.log(JSON.stringify({ task: 'pending persistence', unit: 'UTF-8 bytes', show: full.bytes, diagnose: compact.bytes, focusedStatus: Buffer.byteLength(focused) }))
      expect(await pidOf()).toBe(before)
      expect(await call(['edit', 'web', '--set', 'persistent=false'])).toMatch(/^exit 0/)
      expect((await status()).entries).toEqual([expect.not.objectContaining({ restartRequired: true })])
    }
    expect(await call(['restart', 'web'])).toMatch(/^exit 0/)
    expect(await pidOf()).not.toBe(before)

    const now = await status()
    expect(now).toMatchObject({ running: true, answering: true, servers: { total: 1, running: 1 } })
    // Releases before the inspection commands have no `entries`.
    if (now.entries !== undefined)
      expect(now.entries).toEqual([expect.objectContaining({ workspaceId: 'default', id: 'web', status: 'running' })])
  }, process.env.HOME_HOSTED_BENCH_MODEL ? 450_000 : 90_000)

  it('reads scoped resource evidence', async ({ skip }) => {
    if (!(await owner('diagnose', '--help')).stdout.includes('--resources')) return skip('CLI lacks this capability')
    const output = await call(['diagnose', 'web', '--workspace', 'default', '--resources', '--json'])
    expect(output).toMatch(/^exit 0\n/)
    expect(JSON.parse(output.slice('exit 0\n'.length))).toMatchObject({
      id: 'web', workspaceId: 'default', resources: { buckets: expect.any(Number) },
    })
  }, 30_000)

  it('leaves scoped audit access to the owner', async ({ skip }) => {
    if (!(await owner('activity', '--help')).stdout.includes('--server')) return skip('CLI lacks this capability')
    expect(await call(['activity', '--server', 'default/web'])).toMatch(/^refused:/)
    const result = await owner('activity', '--server', 'default/web')
    expect(result.code, result.stderr).toBe(0)
    expect(JSON.parse(result.stdout).entries).toContainEqual(expect.objectContaining({
      action: 'POST /_hh/servers/:id/start', workspaceId: 'default', id: 'web', outcome: 'ok',
    }))
  }, 30_000)

  it('verifies the running panel independently of the configured CLI without restarting it', async ({ skip }) => {
    if (!(await owner('status', '--help')).stdout.includes('--verify-version')) return skip('CLI lacks this capability')
    const runtime = readRuntime(home)!
    const check = async (expected: string, code: number) => {
      const result = await call(['status', '--upgrade', '--verify-version', expected])
      expect(result.startsWith(`exit ${code}\n`), result).toBe(true)
      return JSON.parse(result.slice(result.indexOf('\n') + 1))
    }
    expect(await check(runtime.version!, 0)).toMatchObject({
      plugin: { target: 'managed', cliSource: 'config', cliMeetsMinimum: true, panelMeetsMinimum: true },
      panelHealth: 'ok', verification: { result: 'verified' },
    })
    expect(await check('0.0.1', 1)).toMatchObject({ verification: { result: 'version-mismatch' } })
    expect(readRuntime(home)?.pid).toBe(runtime.pid)
  }, 30_000)

  it('discovers a second live project without changing the managed target', async ({ skip }) => {
    if (!(await owner('discover', '--help')).stdout.includes('home-hosted discover')) return skip('CLI lacks this capability')
    const project = path.join(scratch.path, 'projects', 'other')
    const other = async (...args: string[]) => await run(process.execPath, [cli, '--home', project, ...args], { env: process.env, timeoutMs: 60_000 })
    try {
      const started = await other('up', '--port', String(await freePort(7040)))
      expect(started.code, started.stderr).toBe(0)
      const panels = JSON.parse(await call(['panels']))
      expect(panels).toContainEqual(expect.objectContaining({ managed: false, home: fs.realpathSync.native(project), running: true }))
      const added = await other('add', 'web', '--port', '7341', '--', process.execPath, '--version')
      expect(added.code, added.stderr).toBe(0)
      const target = { home: fs.realpathSync.native(project) }
      expect(sharedAccount(project)).toBeNull()
      expect(await service.call('workspaces.list', target)).toMatchObject([{ id: 'default', source: 'file', servers: 1 }])
      expect(await service.call('servers.list', { ...target, workspace: 'default' })).toMatchObject([
        { id: 'web', status: 'unknown', config: { port: 7341 } },
      ])
      expect(sharedAccount(project)).toBeNull()
      expect(await status()).toMatchObject({ servers: { total: 1 } })
    }
    finally {
      await other('down')
    }
  }, 90_000)

  it('plans dependency order and applies maintenance without restarting either service', async ({ skip }) => {
    if (!(await owner('bulk', '--help')).stdout.includes('home-hosted bulk')) return skip('CLI lacks this capability')
    const added = await call(['add', 'worker', '--template', 'worker', '--set', 'dependsOn=["web"]', '--cwd', scratch.path, '--', process.execPath, '-e', 'setInterval(() => {}, 1000)'])
    expect(added).toMatch(/^exit 0/)
    const diagnosis = await call(['diagnose', 'worker', '--json'])
    expect(JSON.parse(diagnosis.slice('exit 0\n'.length))).toMatchObject({
      dependencies: [{ id: 'web', status: 'running' }],
    })
    const bulk = async (action: string, ...flags: string[]) => {
      const output = await call(['bulk', action, 'worker,web', '--workspace', 'default', ...flags])
      expect(output).toMatch(/^exit 0\n/)
      return JSON.parse(output.slice(output.indexOf('\n') + 1)).entries
    }
    const inspect = async (...words: string[]) => {
      const result = await owner(...words)
      expect(result.code, result.stderr).toBe(0)
      return JSON.parse(result.stdout)
    }
    expect(await inspect('show', 'web', '--check-path', '/ready')).toMatchObject({ healthy: true })
    expect((await inspect('show', 'worker', '--sources')).sources.command).toBe('server')
    expect((await inspect('show', 'worker', '--compare', 'web')).changedFields).toContain('port')
    expect(await inspect('clone', 'web', 'copy', '--port', 'none')).toMatchObject({ applied: false, enabled: false })
    expect((await inspect('activity')).entries.length).toBeGreaterThan(0)
    expect(await inspect('notify', 'preview')).toHaveProperty('destinations')
    expect(await bulk('edit', '--set', 'autostart=true')).toMatchObject([{ result: 'planned' }, { result: 'planned' }])
    expect(await bulk('edit', '--set', 'autostart=true', '--apply')).toMatchObject([{ result: 'completed' }, { result: 'completed' }])
    expect(await bulk('edit', '--set', 'autostart=true')).toMatchObject([{ result: 'unchanged' }, { result: 'unchanged' }])
    expect(await bulk('start')).toMatchObject([{ id: 'web' }, { id: 'worker', previousStatus: 'stopped' }])
    expect(await bulk('stop')).toMatchObject([{ id: 'worker', result: 'planned' }, { id: 'web' }])
    expect(await bulk('start', '--apply')).toMatchObject([{ result: 'completed' }, { result: 'completed' }])
    const snapshot = async () => JSON.parse(await api('GET', '/api/servers')).servers as Array<{ pid: number, snoozedUntil?: number }>
    const upgrade = await call(['status', '--upgrade'])
    expect(JSON.parse(upgrade.slice(upgrade.indexOf('\n') + 1))).toMatchObject({ inventoryAvailable: true, comparison: 'same', entries: [expect.objectContaining({ panelStopAction: 'stop' }), expect.objectContaining({ panelStopAction: 'stop' })] })
    const focused = await call(['status', '--upgrade', '--server', 'worker'])
    expect(JSON.parse(focused.slice('exit 0\n'.length)).entries).toMatchObject([{ id: 'worker', stoppingDependencies: ['web'] }])
    const before = (await snapshot()).map(row => row.pid)
    expect(before).toEqual([expect.any(Number), expect.any(Number)])
    expect((await owner('bulk', 'stop', 'web,missing', '-w', 'default', '--apply')).code).not.toBe(0)
    await bulk('maintenance', '--for', '30m')
    expect((await snapshot()).every(row => !row.snoozedUntil)).toBe(true)
    await bulk('maintenance', '--for', '30m', '--apply')
    expect((await snapshot()).every(row => Number(row.snoozedUntil) > Date.now())).toBe(true)
    expect((await status()).entries).toEqual([expect.objectContaining({ recoveryPaused: true }), expect.objectContaining({ recoveryPaused: true })])
    await bulk('maintenance', '--for', 'off', '--apply')
    const resumed = await snapshot()
    expect(resumed.every(row => !row.snoozedUntil)).toBe(true)
    expect(resumed.map(row => row.pid)).toEqual(before)
    expect(await bulk('restart', '--apply')).toMatchObject([{ id: 'web', result: 'completed' }, { id: 'worker', result: 'completed' }])
    const restarted = await snapshot()
    expect(restarted.every(row => row.pid != null && !before.includes(row.pid))).toBe(true)
    expect(await bulk('stop', '--apply')).toMatchObject([{ result: 'completed' }, { result: 'completed' }])
    expect(await call(['start', 'web'])).toMatch(/^exit 0/)
  }, 90_000)

  let mediaReady = false
  async function ensureMedia() {
    if (mediaReady) return
    expect((await owner('workspace', 'add', 'media', '--label', 'Media')).code).toBe(0)
    expect(await call(['add', 'web', '--workspace', 'media', '--cwd', scratch.path, '--', process.execPath, '-e', 'process.exit(0)'])).toMatch(/^exit 0/)
    mediaReady = true
  }

  it('follows a duplicate id from inventory to the selected workspace diagnosis', async ({ skip }) => {
    if (!(await owner('diagnose', '--help')).stdout.includes('home-hosted diagnose <id>')) return skip('CLI lacks this capability')
    await ensureMedia()
    const read = async (...args: string[]) => {
      const output = await call(args)
      expect(output).toMatch(/^exit 0\n/)
      return JSON.parse(output.slice('exit 0\n'.length))
    }
    const matches = await read('status', '--server', 'web')
    expect(matches.total).toBe(2)
    const found = JSON.parse(await call(['panels', '--server', 'web']))
    expect(found.panels).toContainEqual({
      home, state: 'checked', matches: expect.arrayContaining([
        expect.objectContaining({ workspaceId: 'default', status: 'running' }),
        expect.objectContaining({ workspaceId: 'media', status: 'stopped' }),
      ]),
    })
    const selected = await read('status', '--server', 'web', '--workspace', 'media')
    const expected = { workspaceId: 'media', id: 'web', status: 'stopped' }
    expect(selected).toMatchObject({ total: 1, entries: [expected] })
    expect(await read('diagnose', 'web', '--workspace', 'media', '--json')).toMatchObject(expected)
    expect(await read('diagnose', 'web', '--json')).toMatchObject({ workspaceId: 'default', status: 'running' })
  }, 60_000)

  it('distinguishes the stopped default web from a stopped namesake in media across two panels', async ({ skip }) => {
    if (!(await owner('diagnose', '--help')).stdout.includes('home-hosted diagnose <id>')) return skip('CLI lacks this capability')
    await ensureMedia()
    const second = path.join(scratch.path, 'second')
    const other = (...args: string[]) => run(process.execPath, [cli, '--home', second, ...args], { env: process.env, timeoutMs: 30000 })
    const firstPid = readRuntime(home)?.pid
    try {
      expect((await other('up', '--port', String(await freePort(7000)), '--no-autostart')).code).toBe(0)
      expect((await other('account', 'shared', '--create', '--yes', '--json')).code).toBe(0)
      expect((await other('add', 'web', '--cwd', scratch.path, '--', process.execPath, '-v')).code).toBe(0)
      const secondPid = readRuntime(second)?.pid
      expect(secondPid).toEqual(expect.any(Number))
      const output = await call(['panels', '--server', 'web'])
      const inventory = JSON.parse(output)
      expect(inventory.panels).toHaveLength(2)
      expect(inventory.matchCount).toBe(3)
      const filtered = await call(['panels', '--server', 'web', '--workspace', 'default', '--status', 'stopped'])
      expect(JSON.parse(filtered)).toMatchObject({ matchCount: 1, matchingHomes: [second] })
      expect(inventory.panels).toMatchObject([
        { home, matches: expect.arrayContaining([expect.objectContaining({ workspaceId: 'media', status: 'stopped' }), expect.objectContaining({ workspaceId: 'default', status: 'running' })]) },
        { home: second, matches: [{ workspaceId: 'default', status: 'stopped' }] },
      ])
      const model = process.env.HOME_HOSTED_BENCH_MODEL
      if (model) {
        const { localBenchmark } = await import('./helpers/model-benchmark.js')
        const metrics = await localBenchmark(model, description, call, second)
        console.log(JSON.stringify({ task: 'select panel', model, ...metrics }))
        expect.soft(metrics.correct).toBe(true)
      }
      if (process.env.HOME_HOSTED_TOOL_METRICS === '1')
        console.log(JSON.stringify({ task: 'select panel', calls: 1, bytes: Buffer.byteLength(output) }))
      expect(readRuntime(home)?.pid).toBe(firstPid)
      expect(readRuntime(second)?.pid).toBe(secondPid)
    }
    finally {
      const pid = readRuntime(second)?.pid
      await other('down', '--with-persistent')
      if (pid !== undefined)
        await vi.waitFor(() => expect(() => process.kill(pid, 0)).toThrow(), 15_000)
    }
  }, process.env.HOME_HOSTED_BENCH_MODEL ? 450_000 : 90_000)

  it('uses the failed run from status after a later job run succeeds', async ({ skip }) => {
    if (!(await owner('status', '--help')).stdout.includes('--attention')) return skip('CLI lacks this capability')
    const script = path.join(scratch.path, 'sync.cjs')
    fs.writeFileSync(script, 'console.error("first-failure"); process.exitCode=3')
    expect(await call(['job', 'add', 'sync', '--', process.execPath, script])).toMatch(/^exit 0/)
    const first = await call(['job', 'run', 'sync', '--json'])
    expect(first).toMatch(/^exit 1\n/)
    const { runId } = JSON.parse(first.slice('exit 1\n'.length))
    expect(runId).toEqual(expect.any(String))
    const report = await call(['status', '--attention'])
    const { problems } = JSON.parse(report.slice('exit 0\n'.length))
    expect(problems).toContainEqual(expect.objectContaining({ id: 'sync', workspaceId: 'default', kind: 'job-failed', runId }))
    fs.writeFileSync(script, 'console.log("later-success")')
    const detached = await call(['job', 'run', 'sync', '--detach', '--json'])
    expect(detached).toMatch(/^exit 0/)
    const later = JSON.parse(detached.slice('exit 0\n'.length)).runId
    expect(later).toEqual(expect.any(String))
    const lookup = async (id: string) => {
      const result = await call(['job', 'runs', 'sync', '--run', id, '--json'])
      expect(result).toMatch(/^exit 0/)
      return JSON.parse(result.slice('exit 0\n'.length)).runs
    }
    await vi.waitFor(async () => expect(await lookup(later)).toMatchObject([{ runId: later, outcome: 'ok' }]), { timeout: 5000, interval: 250 })
    expect(await lookup(runId)).toMatchObject([{ runId, outcome: 'failed' }])
    const log = await call(['job', 'log', 'sync', '--run', runId, '--workspace', 'default', '--json'])
    expect(log).toContain('first-failure')
    expect(log).not.toContain('later-success')
    const latest = await call(['job', 'log', 'sync', '--run', 'last-failed', '--workspace', 'default', '--json'])
    expect(latest).toMatch(/^exit 0/)
    expect(JSON.parse(latest.slice('exit 0\n'.length))).toEqual({
      ...JSON.parse(log.slice('exit 0\n'.length)), outcome: 'failed', exitCode: 3, signal: null,
    })
    const { benchmarkJob, localBenchmark } = await import('./helpers/model-benchmark.js')
    const model = process.env.HOME_HOSTED_BENCH_MODEL
    const replies = [['job', 'runs', 'sync', '--json'], ['job', 'log', 'sync', '--run', runId, '--workspace', 'default', '--json'], { answer: 'first-failure' }]
    const metrics = model
      ? await localBenchmark(model, description, call, { failed: runId, later })
      : await benchmarkJob(call, async () => ({ choices: [{ message: { content: JSON.stringify(replies.shift()) } }] }), runId, later)
    if (model || process.env.HOME_HOSTED_TOOL_METRICS === '1')
      console.log(JSON.stringify({ task: 'failed job', model: model ?? 'scripted', ...metrics }))
    expect.soft(metrics.correct).toBe(true)
    const directReplies = [['job', 'log', 'sync', '--run', 'last-failed', '--workspace', 'default', '--json'], { answer: 'first-failure' }]
    const direct = model
      ? await localBenchmark(model, description, call, { failed: runId, later, mode: 'latest' })
      : await benchmarkJob(call, async () => ({ choices: [{ message: { content: JSON.stringify(directReplies.shift()) } }] }), runId, later, 'latest')
    if (model || process.env.HOME_HOSTED_TOOL_METRICS === '1')
      console.log(JSON.stringify({ task: 'latest failure', model: model ?? 'scripted', ...direct }))
    expect.soft(direct.correct).toBe(true)
    if (!model) expect(direct.calls).toHaveLength(1)
    const history = await call(['job', 'runs', 'sync', '--json'])
    expect(JSON.parse(history.slice('exit 0\n'.length)).runs.map((run: { runId: string }) => run.runId)).toEqual([later, runId])
  }, process.env.HOME_HOSTED_BENCH_MODEL ? 450_000 : 60_000)

  it('links a nested foreground panel to the exact launching workspace and entry', async ({ skip }) => {
    if (!(await owner('discover', '--help')).stdout.includes('parent')) return skip('CLI lacks this capability')
    const offline = path.join(scratch.path, 'offline')
    const stale = path.join(scratch.path, 'stale')
    const registry = path.join(scratch.path, 'user', '.home-hosted', 'panels')
    fs.mkdirSync(path.join(offline, '.hh'), { recursive: true })
    fs.writeFileSync(path.join(offline, '.hh', 'workspaces.json'), JSON.stringify({ workspaces: [{ id: 'default' }] }))
    fs.mkdirSync(path.join(stale, '.hh'), { recursive: true })
    const record = { ...readRuntime(home), dataRoot: stale, pid: process.pid, startedAt: Date.now() - process.uptime() * 1000, token: 'fixture' }
    fs.writeFileSync(path.join(stale, '.hh', 'run.json'), JSON.stringify(record))
    fs.writeFileSync(path.join(registry, `${process.pid}.json`), JSON.stringify({ dataRoot: stale, startedAt: 1, launch: [process.execPath] }))
    const child = path.join(scratch.path, 'nested')
    const port = String(await freePort(7100))
    const parent = { home, workspaceId: 'default', serverId: 'nested' }
    try {
      const added = await owner('add', 'nested', '--port', port, '--cwd', scratch.path, '--', process.execPath, cli, '--home', child, 'up', '--foreground', '--no-autostart', '--port', port)
      expect(added.code, added.stderr).toBe(0)
      const started = await owner('start', 'nested')
      expect(started.code, started.stderr).toBe(0)
      await vi.waitFor(async () => {
        const panels = JSON.parse(await call(['panels']))
        expect(panels).toContainEqual(expect.objectContaining({ home: child, parent }))
        expect(panels).toContainEqual(expect.objectContaining({ home: offline, running: false }))
        expect(panels).not.toContainEqual(expect.objectContaining({ home: stale }))
      }, { timeout: 10000, interval: 250 })
      const discovered = JSON.parse((await owner('discover', '--json')).stdout)
      expect(discovered.panels).toContainEqual(expect.objectContaining({ dataRoot: child, parent }))
      expect(discovered.panels.map((panel: { dataRoot: string }) => panel.dataRoot)).not.toContain(stale)
      const preview = await call(['bulk', 'restart', 'nested', '--workspace', 'default'])
      expect(JSON.parse(preview.slice('exit 0\n'.length)).entries).toMatchObject([{ id: 'nested', nestedPanel: true, result: 'planned' }])
      const upgrade = await call(['status', '--upgrade'])
      expect(JSON.parse(upgrade.slice('exit 0\n'.length)).entries).toContainEqual(expect.objectContaining({ id: 'nested', nestedPanel: true }))
      expect(sharedAccount(child)).toBeNull()
    }
    finally {
      await owner('stop', 'nested')
      await owner('rm', 'nested', '--yes')
    }
  }, 90_000)

  it('finds and undoes one saved edit without restarting web or reverting a later unrelated edit', async ({ skip }) => {
    if (!(await owner('history', '--help')).stdout.includes('--server')) return skip('CLI lacks this capability')
    const web = async () => JSON.parse(await api('GET', '/api/servers/web')).server
    const before = await web()
    expect(before.pid).toEqual(expect.any(Number))
    const history = async () => {
      const report = await call(['history', 'ls', '--server', 'web', '-w', 'default', '--limit', '1', '--json'])
      expect(report).toMatch(/^exit 0\n/)
      expect(report).not.toContain('disposable-label')
      return JSON.parse(report.slice('exit 0\n'.length)).changes[0]
    }
    const save = await call(['edit', 'web', '--set', 'label=disposable-label', '--json'])
    expect(save).toMatch(/^exit 0/)
    const { changeId } = JSON.parse(save.slice('exit 0\n'.length))
    const edit = await history()
    expect(changeId).toBe(edit.id)
    expect(edit).toMatchObject({ paths: ['servers.web.label'], changedSince: [], removesOnUndo: [] })
    expect(await call(['add', 'unrelated', '--cwd', scratch.path, '--', process.execPath, '-v'])).toMatch(/^exit 0/)
    try {
      expect((await history()).id).toBe(edit.id)
      const undo = await api('POST', `/api/config-history/${edit.id}/undo?workspace=default`)
      expect(undo).not.toMatch(/^(failed|refused):/)
      expect((await history()).undoes).toBe(edit.id)
      const after = await web()
      expect(after.pid).toBe(before.pid)
      expect(after.config.label).toBe(before.config.label)
      expect(JSON.parse(await api('GET', '/api/servers/unrelated')).server.id).toBe('unrelated')
    }
    finally {
      await owner('rm', 'unrelated', '--yes')
    }
  }, 60_000)

  it('refuses by the CLI what the panel refuses the narrowed account', async () => {
    expect((await owner('account', 'edit', 'agents', '--scope', 'read')).code).toBe(0)
    expect(await call(['stop', 'web'])).toMatch(/^refused: this needs the lifecycle scope/)
    expect(await api('POST', '/api/servers/web/stop')).toMatch(/^failed: .*lifecycle/)
    expect(await status()).toMatchObject({ servers: { running: 1 } })
  }, 60_000)
})
