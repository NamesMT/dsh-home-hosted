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
  const tools = new Map<string, (args: unknown) => Promise<string>>()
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
    for (const name of ['HHOSTED_HOME', 'HHOSTED_TOKEN', 'HHOSTED_PROJECT', 'HHOSTED_SECRET', 'HHOSTED_SERVER_ID'])
      vi.stubEnv(name, undefined)
    const settings = new SettingsStore(path.join(scratch.path, 'settings.json'), 'dsh')
    settings.update({ panel: { port: await freePort(6900) } })
    service = new HomeHostedService(new Context(), {
      home,
      stateDir: path.join(scratch.path, 'state'),
      dshHome: path.join(user, '.dsh'),
      homeHostedCommand: cli,
      defaultEntryId: 'dsh',
      envHome: null,
      homeDir: user,
      projectDir: scratch.path,
      settings,
      createLadder: () => ladder,
      execControl: refused,
      spawnActivation: refused,
      installGlobal: refused,
      preflight: async () => null,
    })
    const scoped = {
      tools: { register: (tool: { name: string, execute: (args: unknown, exec: unknown) => Promise<string> }) => {
        tools.set(tool.name, async args => await tool.execute(args, {}))
        return () => {}
      } },
      get: (name: string) => name === 'sandboxPolicy' ? { resolve: () => ({ mode: 'danger-full-access' }) } : undefined,
      effect: (body: () => unknown) => body(),
    }
    registerAgentTools({ inject: (_names: string[], body: (context: unknown) => void) => body(scoped) } as unknown as Context, service, settings)
  }, 60_000)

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

  it('starts it, signs in with the shared account, and drives one server', async () => {
    expect(await service.call('panel.start', {})).toMatchObject({ ok: true })
    expect(await call(['account', 'shared', '--json'])).toMatch(/"state":"ready"/)
    // The account, and not merely an open loopback port.
    expect(await api('GET', '/api/meta')).toContain('"actor":"agent"')
    expect(JSON.parse(await api('GET', '/openapi/index.json'))).toMatchObject({ '/api/state': ['GET'] })

    const port = await freePort(6950)
    const listen = `require('node:http').createServer((_, answer) => answer.end('ok')).listen(${port}, '127.0.0.1')`
    expect(await call(['add', 'web', '--port', String(port), '--cwd', scratch.path, '--', process.execPath, '-e', listen])).toMatch(/^exit 0/)
    expect(await call(['start', 'web'])).toMatch(/^exit 0/)
    const pidOf = async (): Promise<unknown> => (JSON.parse(await api('GET', '/api/servers/web')) as { server?: { pid?: unknown }, pid?: unknown }).server?.pid
    const before = await pidOf()
    expect(before).toEqual(expect.any(Number))
    expect(await call(['restart', 'web'])).toMatch(/^exit 0/)
    expect(await pidOf()).not.toBe(before)

    const now = await status()
    expect(now).toMatchObject({ running: true, answering: true, servers: { total: 1, running: 1 } })
    // Releases before the inspection commands have no `entries`.
    if (now.entries !== undefined)
      expect(now.entries).toEqual([expect.objectContaining({ workspaceId: 'default', id: 'web', status: 'running' })])
  }, 90_000)

  it('refuses by the CLI what the panel refuses the narrowed account', async () => {
    expect((await owner('account', 'edit', 'agents', '--scope', 'read')).code).toBe(0)
    expect(await call(['stop', 'web'])).toMatch(/^refused: this needs the lifecycle scope/)
    expect(await api('POST', '/api/servers/web/stop')).toMatch(/^failed: .*lifecycle/)
    expect(await status()).toMatchObject({ servers: { running: 1 } })
  }, 60_000)
})
