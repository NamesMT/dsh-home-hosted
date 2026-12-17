import { describe, expect, it } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { ApprovalClass, RpcEndpoint } from '../src/shared/contracts.js'
import { AGENT_TOOL_NAMES } from '../src/shared/contracts.js'
import { PanelError } from '../src/home-hosted/panel.js'
import type { HomeHostedService } from '../src/service.js'
import { SettingsStore } from '../src/settings.js'
import type { RunResult } from '../src/util/exec.js'
import { planApi, planCli, redactForAgent, redactSecrets, registerAgentTools, toolNameFor } from '../src/tools.js'
import { tempDir } from './helpers/temp.js'

const FACTS = { home: '/srv/panel', entryId: 'dsh' }

interface RegisteredTool {
  name: string
  parameters?: Record<string, unknown>
  execute: (args: unknown, exec?: unknown) => Promise<string>
}

function result(stdout: string, code = 0): RunResult {
  return { command: 'node', args: [], code, signal: null, stdout, stderr: '', timedOut: false, error: null }
}

/** The tools with a fake host: what ran, what was asked, and what the panel answered. */
function harness(options: {
  autoApprove?: ApprovalClass[]
  enabled?: boolean
  sandbox?: string | null
  approval?: (reason: string) => string
  stopOk?: boolean
  api?: (method: string, path: string, body: unknown) => Promise<unknown>
} = {}) {
  const scratch = tempDir()
  const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
  settings.update({ agentTools: { enabled: options.enabled ?? true, autoApprove: options.autoApprove ?? [] } })
  const tools: RegisteredTool[] = []
  const cli: Array<{ args: string[], stdin?: string }> = []
  const api: Array<{ method: string, path: string }> = []
  const calls: RpcEndpoint[] = []
  const approvals: string[] = []

  const scoped = {
    tools: {
      register(definition: RegisteredTool) {
        tools.push(definition)
        return () => tools.splice(tools.indexOf(definition), 1)
      },
    },
    get(name: string) {
      if (name === 'sandboxPolicy')
        return options.sandbox === null ? undefined : { resolve: () => ({ mode: options.sandbox ?? 'workspace-write' }) }
      if (name === 'approval' && options.approval !== undefined) {
        return {
          request: async (request: { reason?: string }) => {
            approvals.push(request.reason ?? '')
            return options.approval!(request.reason ?? '')
          },
        }
      }
      return undefined
    },
    effect(body: () => unknown) {
      body()
    },
  }
  const ctx = { inject: (_deps: string[], callback: (scopedContext: unknown) => void) => callback(scoped) }
  const service = {
    panelHome: () => FACTS.home,
    harnessEntryId: () => FACTS.entryId,
    runCli: async (args: string[], stdin?: string) => {
      cli.push({ args, ...(stdin === undefined ? {} : { stdin }) })
      return result(`ran ${args.join(' ')}`)
    },
    apiRequest: async (method: string, path: string, body: unknown) => {
      api.push({ method, path })
      return options.api === undefined ? { ok: true } : await options.api(method, path, body)
    },
    call: async (endpoint: RpcEndpoint) => {
      calls.push(endpoint)
      if (endpoint === 'panel.stop') return { ok: options.stopOk ?? true, detail: 'stop result' }
      return endpoint === 'status' ? { panel: { token: 'stale' } } : { endpoint }
    },
  }
  registerAgentTools(ctx as unknown as Context, service as unknown as HomeHostedService, settings)
  const run = async (name: 'cli' | 'api', input: Record<string, unknown>): Promise<string> => {
    const tool = tools.find(candidate => candidate.name === toolNameFor(name))
    if (tool === undefined)
      throw new Error(`${name} is not registered`)
    return await tool.execute(input, { agent: 'a' })
  }
  return { tools, cli, api, calls, approvals, settings, run }
}

describe('planCli', () => {
  it('reads without asking', () => {
    for (const args of [['ls'], ['status', '--json'], ['logs', 'web', '--lines', '50'], ['job', 'log', 'nightly'], ['secret', 'ls', 'web'], ['skills', 'status'], ['skills', 'export', '-'], ['migrate', '--dry-run'], ['start', '--help'], ['show', 'web'], ['edit', 'web', '--set', 'port=1', '--dry-run'], ['workspace', 'ls'], ['job', 'edit', 'n', '--set', 'enabled=false', '--dry-run']])
      expect(planCli(args, FACTS).verdict, args.join(' ')).toEqual({ kind: 'read' })
  })

  it('sorts a change into the class a person auto-approves', () => {
    const kind = (args: string[]): string => planCli(args, FACTS).verdict.kind
    expect(kind(['start', 'web'])).toBe('lifecycle')
    expect(kind(['restart', 'web', '--workspace', 'staging'])).toBe('lifecycle')
    expect(kind(['job', 'run', 'nightly'])).toBe('lifecycle')
    expect(kind(['add', 'api', '--port', '8080', '--', 'node', 'server.js'])).toBe('config')
    expect(kind(['job', 'disable', 'nightly'])).toBe('config')
    expect(kind(['secret', 'set', 'web', 'TOKEN', '--stdin'])).toBe('config')
    expect(kind(['backup', 'create'])).toBe('maintenance')
    expect(kind(['skills', 'install', '--target', 'agents'])).toBe('maintenance')
    expect(kind(['edit', 'web', '--set', 'env.A=1', '--unset', 'env.B'])).toBe('config')
    expect(kind(['job', 'add', 'n', '--schedule', '0 3 * * *', '--', 'node', 'x.js'])).toBe('config')
    expect(kind(['workspace', 'add', 'media'])).toBe('config')
    // A flag's value is never read as the subcommand or the id.
    expect(planCli(['edit', '--set', 'port=1', 'dsh'], FACTS).verdict).toMatchObject({ always: expect.stringContaining('harness') })
  })

  it('always asks before removing, and never removes the harness', () => {
    expect(planCli(['rm', 'web', '--yes'], FACTS).verdict).toMatchObject({ kind: 'config', always: expect.stringContaining('removes') })
    expect(planCli(['rm', 'dsh', '--yes'], FACTS).verdict.kind).toBe('refuse')
    expect(planCli(['rm', 'dsh', '--yes', '-w', 'staging'], FACTS).verdict.kind).toBe('config')
    expect(planCli(['workspace', 'rm', 'media', '--yes'], FACTS).verdict).toMatchObject({ always: expect.stringContaining('deletes') })
    expect(planCli(['job', 'rm', 'n', '--yes'], FACTS).verdict).toMatchObject({ kind: 'config', always: expect.any(String) })
  })

  it('always asks before stopping the harness or the whole panel, and before touching another panel', () => {
    expect(planCli(['stop', 'dsh'], FACTS).verdict).toMatchObject({ kind: 'lifecycle', always: expect.stringContaining('ends the session') })
    expect(planCli(['stop', 'dsh', '--workspace', 'staging'], FACTS).verdict).toEqual({ kind: 'lifecycle' })
    expect(planCli(['down'], FACTS)).toMatchObject({ panel: 'stop', verdict: { always: expect.any(String) } })
    expect(planCli(['restart'], FACTS)).toMatchObject({ panel: 'restart' })
    expect(planCli(['up'], FACTS)).toEqual({ verdict: { kind: 'lifecycle' }, panel: 'start' })
    expect(planCli(['start', 'web', '--home', '/elsewhere'], FACTS).verdict).toMatchObject({ always: expect.stringContaining('/elsewhere') })
    expect(planCli(['start', 'web', '--home', FACTS.home], FACTS).verdict).toEqual({ kind: 'lifecycle' })
    expect(planCli(['start', 'web', '--home=/elsewhere'], FACTS).verdict).toMatchObject({ always: expect.stringContaining('/elsewhere') })
    expect(planCli(['add', 'gitea', '--', 'gitea', 'web', '--home', '/var/lib/gitea'], FACTS).verdict).toEqual({ kind: 'config' })
  })

  it('refuses what a tool call cannot finish, saying what to do instead', () => {
    for (const args of [[], ['logs', 'web', '--follow'], ['up', '--foreground'], ['mcp'], ['service', 'install'], ['secret', 'set', 'web', 'TOKEN'], ['init'], ['rm', '-rf']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('refuse')
  })
})

describe('planApi', () => {
  it('reads every JSON GET, and refuses a stream, a file and anything outside /api', () => {
    expect(planApi('GET', '/api/servers?workspace=default', FACTS)).toEqual({ kind: 'read' })
    for (const [method, path] of [['GET', '/api/events'], ['GET', '/api/backups/x.zip/download'], ['GET', '/_hh/servers'], ['GET', '//evil.example/api/x'], ['POST', '/api/mcp'], ['TRACE', '/api/state']])
      expect(planApi(method!, path!, FACTS).kind, `${method} ${path}`).toBe('refuse')
  })

  it('classes a change by its route', () => {
    expect(planApi('POST', '/api/servers/web/restart', FACTS)).toEqual({ kind: 'lifecycle' })
    expect(planApi('POST', '/api/jobs/nightly/run', FACTS)).toEqual({ kind: 'lifecycle' })
    expect(planApi('PATCH', '/api/servers/web', FACTS)).toEqual({ kind: 'config' })
    expect(planApi('DELETE', '/api/servers/web?workspace=staging', FACTS)).toMatchObject({ kind: 'config', always: expect.any(String) })
    expect(planApi('PATCH', '/api/settings', FACTS)).toEqual({ kind: 'maintenance' })
  })

  it('never removes the harness entry, and always asks before stopping it', () => {
    expect(planApi('DELETE', '/api/servers/dsh', FACTS).kind).toBe('refuse')
    expect(planApi('POST', '/api/servers/dsh/stop?workspace=default', FACTS)).toMatchObject({ kind: 'lifecycle', always: expect.any(String) })
    expect(planApi('DELETE', '/api/servers/dsh?workspace=staging', FACTS)).toMatchObject({ kind: 'config', always: expect.stringContaining('removes') })
  })
})

describe('the agent tools', () => {
  it('registers exactly the two gates, and nothing while the master switch is off', () => {
    expect(harness().tools.map(tool => tool.name)).toEqual(AGENT_TOOL_NAMES.map(toolNameFor))
    expect(harness({ enabled: false }).tools).toEqual([])
  })

  it('runs a read at once, with no approval service at all', async () => {
    const h = harness({ sandbox: 'read-only' })
    expect(await h.run('cli', { args: ['ls'] })).toBe('exit 0\nran ls')
    expect(h.approvals).toEqual([])
  })

  it('asks before a change, and runs nothing when the answer is not yes', async () => {
    const refused = harness({ approval: () => 'rejected' })
    expect(await refused.run('cli', { args: ['start', 'web'] })).toContain('refused')
    expect(refused.cli).toEqual([])
    expect(refused.approvals[0]).toContain('lifecycle')

    const allowed = harness({ approval: () => 'allowed-once' })
    expect(await allowed.run('cli', { args: ['start', 'web'] })).toContain('ran start web')
  })

  it('fails closed without an approval service, and skips asking under Full access or an auto-approved class', async () => {
    expect(await harness().run('cli', { args: ['start', 'web'] })).toContain('no approval service')
    const full = harness({ sandbox: 'danger-full-access' })
    expect(await full.run('cli', { args: ['start', 'web'] })).toContain('ran start web')
    const auto = harness({ autoApprove: ['lifecycle'] })
    expect(await auto.run('cli', { args: ['restart', 'web'] })).toContain('ran restart web')
    // Auto-approving lifecycle says nothing about the harness: that still asks.
    expect(await auto.run('cli', { args: ['stop', 'dsh'] })).toContain('no approval service')
  })

  it('sends the panel itself through its supervisor, not the CLI', async () => {
    const h = harness({ sandbox: 'danger-full-access' })
    await h.run('cli', { args: ['restart'] })
    expect(h.calls).toEqual(['panel.stop', 'panel.start'])
    expect(h.cli).toEqual([])
  })

  it('returns a refused stop and does not restart over it', async () => {
    const h = harness({ sandbox: 'danger-full-access', stopOk: false })
    expect(JSON.parse(await h.run('cli', { args: ['restart'] }))).toEqual({ ok: false, detail: 'stop result' })
    expect(h.calls).toEqual(['panel.stop'])
  })

  it('uses the credential-free status output and scopes flags to the panel command', async () => {
    const h = harness()
    await h.run('cli', { args: ['status'] })
    expect(h.cli[0]?.args).toEqual(['status', '--json'])
    expect(planCli(['add', 'web', '--', 'node', '--help'], FACTS).verdict.kind).toBe('config')
    expect(planApi('GET', 'https://example.org/api/state', FACTS).kind).toBe('refuse')
    expect(planApi('GET', '/api/%zz', FACTS).kind).toBe('refuse')
    expect(planApi('POST', '/api/backups/restore?confirm=true', FACTS)).toMatchObject({ always: expect.any(String) })
  })

  it('passes stdin through, and withholds panel secrets from the output', async () => {
    const h = harness({ autoApprove: ['config'] })
    await h.run('cli', { args: ['secret', 'set', 'web', 'TOKEN', '--stdin'], stdin: 's3cret' })
    expect(h.cli[0]).toEqual({ args: ['secret', 'set', 'web', 'TOKEN', '--stdin'], stdin: 's3cret' })
    expect(redactSecrets('created bot\n  hh_abcdefghijklmnopqrstuvwxyz')).toBe('created bot\n  hh_…(withheld)')
  })

  it('calls the API, repairs a refused token once, and reports a refusal as text', async () => {
    let first = true
    const h = harness({
      autoApprove: ['config'],
      api: async () => {
        if (first) {
          first = false
          throw new PanelError('authentication required', 'AUTH_REQUIRED', 401)
        }
        return { server: { id: 'web' } }
      },
    })
    expect(await h.run('api', { method: 'PATCH', path: '/api/servers/web', body: { port: 8081 } })).toBe('{"server":{"id":"web"}}')
    expect(h.calls).toContain('panel.reclaimToken')
    expect(h.api).toHaveLength(2)

    const failing = harness({ api: async () => { throw new PanelError('unknown server "x"', 'UNKNOWN_SERVER', 404) } })
    expect(await failing.run('api', { method: 'GET', path: '/api/servers/x' })).toBe('failed: unknown server "x"')
  })

  it('refuses malformed arguments before anything runs', async () => {
    const h = harness({ sandbox: 'danger-full-access' })
    // The tool host checks the declared shape before the tool runs at all.
    await expect(h.run('cli', { args: 'ls' })).rejects.toThrow(/array/)
    expect(await h.run('cli', { args: ['x', 3] as unknown as string[] }).catch((error: Error) => error.message)).toMatch(/string/)
    expect(await h.run('api', { method: 'GET', path: 'servers' })).toContain('/api/')
    expect(h.cli).toEqual([])
    expect(h.api).toEqual([])
  })
})

describe('redactForAgent', () => {
  it('drops the first-run password and keeps its state', () => {
    const payload = { panel: { firstRunPassword: { state: 'available', password: 'hunter2' } } }
    expect(redactForAgent(payload)).toEqual({ panel: { firstRunPassword: { state: 'available' } } })
    const plain = { servers: [] }
    expect(redactForAgent(plain)).toBe(plain)
  })
})

describe('the declared parameters', () => {
  it('project the API body as an object and the CLI words as an array, each with a type', () => {
    const schemaOf = (name: 'cli' | 'api') => harness().tools.find(tool => tool.name === toolNameFor(name))!.parameters as { properties: Record<string, { type?: string }> }
    expect(schemaOf('api').properties.body?.type).toBe('object')
    expect(schemaOf('cli').properties.args?.type).toBe('array')
  })
})
