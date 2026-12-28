import { describe, expect, it } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { ApprovalClass, RpcEndpoint } from '../src/shared/contracts.js'
import { AGENT_TOOL_NAMES } from '../src/shared/contracts.js'
import { PanelError } from '../src/home-hosted/panel.js'
import type { AccountLimits } from '../src/home-hosted/account-limits.js'
import type { HomeHostedService } from '../src/service.js'
import { SettingsStore } from '../src/settings.js'
import type { RunResult } from '../src/util/exec.js'
import { cliNeed, planApi, planCli, redactForAgent, redactSecrets, registerAgentTools, toolNameFor } from '../src/tools.js'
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
  limits?: AccountLimits
  stdout?: string
  api?: (method: string, path: string, body: unknown) => Promise<unknown>
} = {}) {
  const scratch = tempDir()
  const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
  settings.update({ agentTools: { enabled: options.enabled ?? true, autoApprove: options.autoApprove ?? [] } })
  const tools: RegisteredTool[] = []
  const cli: Array<{ args: string[], stdin?: string }> = []
  const api: Array<{ method: string, path: string }> = []
  /** `panel.start` must never be one: the page's start may make the shared account. */
  const calls: string[] = []
  const approvals: string[] = []
  /** The panels whose account was asked about; undefined is the managed one. */
  const limited: Array<string | undefined> = []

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
    agentLimits: (home?: string) => {
      limited.push(home)
      return { limits: options.limits ?? { known: true, who: 'the account', scopes: ['admin'], workspaces: null, servers: null }, defaultWorkspace: 'default' }
    },
    runCli: async (args: string[], stdin?: string) => {
      cli.push({ args, ...(stdin === undefined ? {} : { stdin }) })
      return result(options.stdout ?? `ran ${args.join(' ')}`)
    },
    apiRequest: async (method: string, path: string, body: unknown) => {
      api.push({ method, path })
      return options.api === undefined ? { ok: true } : await options.api(method, path, body)
    },
    startPanelNow: async () => {
      calls.push('startPanelNow')
      return { ok: true, detail: 'started' }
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
  return { tools, cli, api, calls, approvals, limited, settings, run }
}

describe('planCli', () => {
  it('reads without asking', () => {
    for (const args of [['ls'], ['status', '--json'], ['logs', 'web', '--lines', '50'], ['job', 'log', 'nightly'], ['secret', 'ls', 'web'], ['skills', 'status'], ['skills', 'export', '-'], ['migrate', '--dry-run'], ['start', '--help'], ['show', 'web'], ['edit', 'web', '--set', 'port=1', '--dry-run'], ['workspace', 'ls'], ['job', 'edit', 'n', '--set', 'enabled=false', '--dry-run'], ['doctor'], ['usage', 'web', '--since', '24h'], ['history', 'ls'], ['snooze', 'web'], ['deploy-hook', 'web'], ['proxy', 'ls'], ['proxy', 'status']])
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
    expect(kind(['snooze', 'web', 'off'])).toBe('lifecycle')
    expect(kind(['deploy-hook', 'web', '--off', '--yes'])).toBe('config')
    expect(kind(['proxy', 'rm', 'blog', '--yes'])).toBe('maintenance')
    expect(planCli(['proxy', 'edit', 'blog', '--open'], FACTS).verdict).toMatchObject({ kind: 'maintenance', always: expect.stringContaining('no sign-in') })
    expect(planCli(['proxy', 'edit', 'blog', '--networks', '10.0.0.0/8', '--sign-in'], FACTS).verdict).toEqual({ kind: 'maintenance' })
    for (const args of [['edit', 'blog', '--open=true'], ['add', 'blog', '--host', 'a.b', '--server', 'web'], ['edit', 'blog', '--networks', '10.0.0.0/8,0.0.0.0/0'], ['edit', 'blog', '--networks=::/0'], ['edit', 'blog', '--networks', '0.0.0.0/1, 128.0.0.0/1']])
      expect(planCli(['proxy', ...args], FACTS).verdict, args.join(' ')).toMatchObject({ always: expect.stringContaining('no sign-in') })
    for (const args of [['add', 'blog', '--host', 'a.b', '--server', 'web', '--sign-in'], ['add', 'blog', '--host', 'a.b', '--server', 'web', '--networks', '192.168.1.0/24'], ['edit', 'blog', '--path', '/1']])
      expect(planCli(['proxy', ...args], FACTS).verdict, args.join(' ')).toEqual({ kind: 'maintenance' })
    // A flag's value is never read as the subcommand or the id.
    expect(planCli(['edit', '--set', 'port=1', 'dsh'], FACTS).verdict).toMatchObject({ always: expect.stringContaining('harness') })
    expect(cliNeed(['edit', '--deploy-step', 'x', 'media/web'], false)).toMatchObject({ workspace: 'media' })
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
    // Releases up to 0.24 take this one as their own, and would write to a panel at /var/lib/gitea.
    expect(planCli(['add', 'gitea', '--', 'gitea', 'web', '--home', '/var/lib/gitea'], FACTS).verdict).toMatchObject({ kind: 'refuse', reason: expect.stringContaining('home_hosted_api') })
  })

  it('never starts or stops the managed panel for a call that says more than that', () => {
    for (const args of [['down', 'help'], ['up', 'help'], ['down', '--bogus'], ['down', '--with-persistent'], ['up', '--port', '4000'], ['restart', '--port', '4000']]) {
      const plan = planCli(args, FACTS)
      expect(plan.verdict.kind, args.join(' ')).toBe('refuse')
      expect(plan.panel, args.join(' ')).toBeUndefined()
    }
    expect(planCli(['down', '--home', FACTS.home], FACTS)).toMatchObject({ panel: 'stop' })
    expect(planCli(['up', '--port', '4000', '--home', '/elsewhere'], FACTS).verdict).toMatchObject({ kind: 'lifecycle' })
  })

  it('always asks before an undo, which can remove a server', () => {
    expect(planCli(['history', 'undo', 'c1', '--yes'], FACTS).verdict).toMatchObject({ kind: 'refuse', reason: expect.stringContaining('/api/config-history') })
    expect(planApi('POST', '/api/config-history/c1/undo', FACTS)).toMatchObject({ kind: 'config', always: expect.any(String) })
    expect(planApi('POST', '/api/settings/history/c1/undo', FACTS)).toMatchObject({ kind: 'maintenance', always: expect.any(String) })
  })

  it('never makes a webhook secret, which it would have to withhold', () => {
    expect(planCli(['deploy-hook', 'web', '--create'], FACTS).verdict.kind).toBe('refuse')
    expect(planApi('PUT', '/api/servers/web/deploy-hook', FACTS).kind).toBe('refuse')
    expect(planApi('DELETE', '/api/servers/web/deploy-hook', FACTS)).toEqual({ kind: 'config' })
    expect(redactSecrets('secret hhk_abcdefghijklmnopqrstuvwxyz')).toBe('secret hhk_…(withheld)')
  })

  it('refuses what a tool call cannot finish, saying what to do instead', () => {
    for (const args of [[], ['logs', 'web', '--follow'], ['logs', 'web', '--follow=true'], ['stop', '..'], ['import', 'pm2', 'a.cjs', '--dry-run', '--allow-js'], ['import', 'pm2', 'a.cjs', '--allow-js=true'], ['up', '--foreground'], ['mcp'], ['service', 'install'], ['secret', 'set', 'web', 'TOKEN'], ['init'], ['rm', '-rf']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('refuse')
  })
})

describe('planCli for ids, flags and the whole panel', () => {
  it('guards the harness by its full name as by its id', () => {
    for (const command of ['stop', 'restart', 'deploy', 'free-port', 'edit']) {
      for (const words of [['default/dsh'], [' default/dsh '], ['--', 'default/dsh'], ['default/dsh', '-w', 'default']])
        expect(planCli([command, ...words], FACTS).verdict, [command, ...words].join(' ')).toHaveProperty('always', expect.stringContaining('harness'))
      expect(planCli([command, 'staging/dsh'], FACTS).verdict, command).not.toHaveProperty('always')
    }
    expect(planCli(['start', 'default/dsh', '--free-port'], FACTS).verdict).toHaveProperty('always')
    expect(planCli(['rm', 'default/dsh', '--yes'], FACTS).verdict).toMatchObject({ kind: 'refuse', reason: expect.stringContaining('not removed') })
    expect(planCli(['rm', 'staging/dsh', '--yes'], FACTS).verdict.kind).toBe('config')
  })

  it('refuses an id that is blank, a path, or in two workspaces', () => {
    for (const args of [['restart', ''], ['restart', ' '], ['logs', ''], ['logs', '../../x'], ['logs', '..\\x'], ['logs', '/x'], ['job', 'log', '../../x'], ['stop', 'default/dsh', '-w', 'staging'], ['show', 'a/b', '-w', 'c']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('refuse')
    for (const args of [['logs', 'staging/web'], ['show', 'staging/web', '-w', 'staging'], ['job', 'log', 'staging/nightly', '--lines', '20']])
      expect(planCli(args, FACTS).verdict, args.join(' ')).toEqual({ kind: 'read' })
  })

  it('never takes a flag value for the server of a whole-panel restart', () => {
    for (const words of [['-p', '5000'], ['--port', '5000'], ['--host', 'lan']])
      expect(planCli(['restart', ...words], FACTS).verdict.kind, words.join(' ')).toBe('refuse')
    expect(planCli(['restart'], FACTS)).toMatchObject({ panel: 'restart', verdict: { always: expect.stringContaining('whole panel') } })
    for (const words of [['web'], ['--', 'web']])
      expect(planCli(['restart', ...words], FACTS), words.join(' ')).toEqual({ verdict: { kind: 'lifecycle' } })
  })

  it('reads with every inspection flag', () => {
    for (const args of [['ls', '--all'], ['ls', '--port', '3000'], ['logs', 'web', '--search', 'EADDRINUSE', '--since', '2h', '--stream', 'stderr', '--timestamps'], ['logs', '--search', 'x'], ['show', 'web', '--events', '20'], ['job', 'log', 'n', '--search', 'dsh', '--lines', '5']])
      expect(planCli(args, FACTS).verdict, args.join(' ')).toEqual({ kind: 'read' })
  })
})

describe('planApi', () => {
  it('reads every JSON GET, and refuses a stream, a file and anything outside /api', () => {
    expect(planApi('GET', '/api/servers?workspace=default', FACTS)).toEqual({ kind: 'read' })
    for (const [method, path] of [['GET', '/api/events'], ['GET', '/api/backups/x.zip/download'], ['GET', '/_hh/servers'], ['GET', '//evil.example/api/x'], ['POST', '/api/mcp'], ['TRACE', '/api/state']])
      expect(planApi(method!, path!, FACTS).kind, `${method} ${path}`).toBe('refuse')
  })

  it('reads the route list outside /api, and names it when asked for the rest of the document', () => {
    expect(planApi('GET', '/openapi/index.json', FACTS)).toEqual({ kind: 'read' })
    for (const path of ['/openapi/spec.json', '/openapi/ui', '/api/openapi/index.json', '/openapi/index.json?x=//evil.example'])
      expect(planApi('GET', path, FACTS), path).toMatchObject({ kind: 'refuse', reason: expect.stringContaining('GET /openapi/index.json') })
    expect(planApi('POST', '/openapi/index.json', FACTS).kind).toBe('refuse')
  })

  it('classes a change by its route', () => {
    expect(planApi('POST', '/api/servers/web/restart', FACTS)).toEqual({ kind: 'lifecycle' })
    expect(planApi('POST', '/api/jobs/nightly/run', FACTS)).toEqual({ kind: 'lifecycle' })
    for (const method of ['POST', 'DELETE'])
      expect(planApi(method, '/api/servers/web/snooze', FACTS)).toEqual({ kind: 'lifecycle' })
    expect(planApi('PATCH', '/api/servers/web', FACTS)).toEqual({ kind: 'config' })
    expect(planApi('DELETE', '/api/servers/web?workspace=staging', FACTS)).toMatchObject({ kind: 'config', always: expect.any(String) })
    expect(planApi('PATCH', '/api/settings', FACTS)).toEqual({ kind: 'maintenance' })
  })

  it('always asks before a route opens to everyone', () => {
    const plan = (method: string, path: string, body?: unknown) => planApi(method, `/api/proxy${path}`, FACTS, body)
    const asks = { kind: 'maintenance', always: expect.stringContaining('no sign-in') }
    expect(plan('PATCH', '/routes/blog', { access: null })).toMatchObject(asks)
    expect(plan('PATCH', '/routes/blog', { access: { signIn: true, networks: ['0.0.0.0/0'] } })).toMatchObject(asks)
    expect(plan('POST', '/routes', { id: 'blog', host: 'a.b' })).toMatchObject(asks)
    expect(plan('POST', '/routes')).toMatchObject(asks)
    expect(plan('PATCH', '', { routes: [{ id: 'blog', access: { signIn: true } }, { id: 'x' }] })).toMatchObject(asks)
    for (const [method, path, body] of [['PATCH', '/routes/blog', { tls: 'off' }], ['PATCH', '/routes/blog', { access: { signIn: true } }], ['POST', '/routes', { id: 'blog', access: { networks: ['10.0.0.0/8'] } }], ['PATCH', '', { httpPort: 80 }], ['DELETE', '/routes/blog', undefined], ['POST', '/start', undefined]] as const)
      expect(plan(method, path, body), `${method} ${path}`).toEqual({ kind: 'maintenance' })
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
    expect(h.calls).toEqual(['panel.stop', 'startPanelNow'])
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

  it('compacts JSON, and says what it cut: the head of a document, the oldest lines of a log', async () => {
    const pretty = (value: unknown): string => JSON.stringify(value, null, 2)
    const small = harness({ stdout: pretty({ servers: [{ id: 'web' }] }) })
    expect(await small.run('cli', { args: ['ls', '--json'] })).toBe('exit 0\n{"servers":[{"id":"web"}]}')

    const servers = Array.from({ length: 900 }, (_, index) => ({ id: `server-${index}`, status: 'running' }))
    const document = await harness({ stdout: pretty({ servers }) }).run('cli', { args: ['status'] })
    expect(document).toMatch(/^exit 0\n\(cut: the first 12000 of \d+ characters/)
    expect(document).toContain('{"servers":[{"id":"server-0"')
    expect(document.length).toBeLessThan(12_200)

    const lines = Array.from({ length: 3000 }, (_, index) => `line ${index}`)
    const log = JSON.parse((await harness({ stdout: pretty({ path: '/x', lines }) }).run('cli', { args: ['logs', 'web', '--json'] })).slice('exit 0\n'.length)) as { lines: string[], earlierLinesCut: number }
    expect(log.lines.at(-1)).toBe('line 2999')
    expect(log.earlierLinesCut + log.lines.length).toBe(3000)
    expect(JSON.stringify(log).length).toBeLessThanOrEqual(12_000)

    const text = await harness({ stdout: lines.join('\n') }).run('cli', { args: ['logs', 'web'] })
    expect(text).toMatch(/earlier characters cut\)[\s\S]*line 2999$/)
  })

  it('withholds a secret that follows a line break inside JSON', async () => {
    const secret = 'hh_abcdefghijklmnopqrstuvwxyz'
    expect(await harness({ stdout: JSON.stringify({ lines: [`token:\n${secret}`] }) }).run('cli', { args: ['logs', 'web', '--json'] })).not.toContain(secret)
    expect(await harness({ api: async () => ({ text: `token:\n${secret}` }) }).run('api', { method: 'GET', path: '/api/state' })).not.toContain(secret)
  })

  it('refuses what the shared account may not do before asking, even under Full access', async () => {
    const limits: AccountLimits = { known: true, who: 'the shared agent account', scopes: ['read'], workspaces: ['media'], servers: null }
    for (const sandbox of ['read-only', 'danger-full-access']) {
      const h = harness({ sandbox, limits, approval: () => 'allowed-once' })
      expect(await h.run('cli', { args: ['start', 'web', '-w', 'media'] })).toMatch(/^refused: this needs the lifecycle scope/)
      expect(await h.run('cli', { args: ['down'] })).toMatch(/^refused/)
      expect(await h.run('cli', { args: ['show', 'web', '--home', '/elsewhere'] })).toContain('may use only workspace media')
      expect([h.approvals, h.cli, h.calls]).toEqual([[], [], []])
      expect(h.limited.at(-1)).toBe('/elsewhere')
      expect(await h.run('cli', { args: ['show', 'web', '-w', 'media'] })).toContain('ran show')
    }
  })

  it('shows a workspace-limited account only its own rows in status', async () => {
    const h = harness({ limits: { known: true, who: 'a', scopes: ['read'], workspaces: ['media'], servers: null }, stdout: JSON.stringify({ entries: [{ workspaceId: 'media', id: 'a' }, { workspaceId: 'x', id: 'hidden' }] }) })
    expect(await h.run('cli', { args: ['status'] })).toBe('exit 0\n{"entries":[{"workspaceId":"media","id":"a"}],"limitedToWorkspaces":["media"]}')
  })

  it('passes stdin through, and withholds panel secrets from the output', async () => {
    const h = harness({ autoApprove: ['config'] })
    await h.run('cli', { args: ['secret', 'set', 'web', 'TOKEN', '--stdin'], stdin: 's3cret' })
    expect(h.cli[0]).toEqual({ args: ['secret', 'set', 'web', 'TOKEN', '--stdin'], stdin: 's3cret' })
    expect(redactSecrets('created bot\n  hh_abcdefghijklmnopqrstuvwxyz')).toBe('created bot\n  hh_…(withheld)')
  })

  it('reports a refused credential as text, and never makes or replaces one', async () => {
    const h = harness({ autoApprove: ['config', 'maintenance'], api: async () => { throw new PanelError('authentication required', 'AUTH_REQUIRED', 401) } })
    expect(await h.run('api', { method: 'PATCH', path: '/api/servers/web', body: { port: 8081 } })).toBe('failed: authentication required')
    expect(h.api).toHaveLength(1)
    expect(h.calls).not.toContain('panel.reclaimToken')

    const failing = harness({ api: async () => { throw new PanelError('unknown server "x"', 'UNKNOWN_SERVER', 404) } })
    expect(await failing.run('api', { method: 'GET', path: '/api/servers/x' })).toBe('failed: unknown server "x"')
  })

  it('looks an undo up first: says what it touches, and never removes the harness with it', async () => {
    const changes = [
      { id: 'c1', changes: [{ path: 'servers.dsh', after: {} }] },
      { id: 'c2', changes: [{ path: 'servers.web.port', before: 1, after: 2 }] },
    ]
    const h = harness({ autoApprove: ['config'], approval: () => 'allowed-once', api: async method => method === 'GET' ? { changes } : { ok: true } })
    const undo = async (id: string, query = ''): Promise<string> => await h.run('api', { method: 'POST', path: `/api/config-history/${id}/undo${query}` })
    expect(await undo('c1')).toMatch(/^refused: "dsh" is the dsh harness/)
    expect(await undo('c1', '?workspace=default')).toMatch(/^refused/)
    expect(await undo('nope')).toMatch(/^refused: no change/)
    expect(h.api.some(call => call.method === 'POST')).toBe(false)
    expect(await undo('c2', '?workspace=media')).toBe('{"ok":true}')
    expect(h.approvals).toEqual([expect.stringContaining('servers.web.port')])
    expect(h.api.at(-2)).toEqual({ method: 'GET', path: '/api/config-history?workspace=media' })
  })

  it('never makes, replaces or prints the shared credential, whatever the session may do', async () => {
    for (const args of [['account', 'shared'], ['account', 'shared', '--json'], ['--home', FACTS.home, 'account', 'shared']])
      expect(planCli(args, FACTS).verdict).toEqual({ kind: 'read' })
    const full = harness({ sandbox: 'danger-full-access', autoApprove: ['maintenance'] })
    for (const args of [
      ['account', 'shared', '--create', '--yes'],
      ['account', 'shared', '--create=true', '-y'],
      ['account', 'shared', '--rotate', '--yes'],
      ['account', 'shared', '--header', 'http://127.0.0.1:3999'],
      ['account', 'shared', '--', '--create'],
      // Words the CLI reads another way than they look.
      ['account', 'shared', '--create', '--yes', '--project', '--help'],
      ['account', 'shared', '--create', '--yes', '--home', '--version'],
      ['account', '-w', 'shared', 'ls', '--create', '--yes'],
      ['--json', 'account', 'shared'],
    ])
      expect(await full.run('cli', { args }), args.join(' ')).toContain('refused')
    expect(full.cli).toEqual([])
  })

  it('does not take a cancelled or swallowed --dry-run for a read', () => {
    for (const command of [['edit', 'web', '--set', 'command=x'], ['job', 'edit', 'n', '--set', 'command=x'], ['import', 'pm2'], ['migrate']]) {
      for (const flags of [['--dry-run', '--no-dry-run'], ['--no-dry-run', '--dry-run'], ['--dry-run=false'], ['--dry-run', '--dryRun=false'], ['--unset', '--dry-run']])
        expect(planCli([...command, ...flags], FACTS).verdict.kind, [...command, ...flags].join(' ')).toBe('config')
      expect(planCli([...command, '--json', '--dry-run'], FACTS).verdict.kind).toBe('read')
    }
  })

  it('refuses a workspace named twice or left empty, which the CLI reads another way', () => {
    for (const flags of [['--workspace', 'x', '--workspace', 'default'], ['-w', 'x', '--workspace=default'], ['--workspace='], ['-w', ''], ['--workspace']])
      expect(planCli(['stop', 'dsh', ...flags], FACTS).verdict.kind, flags.join(' ')).toBe('refuse')
  })

  it('sees the harness however the CLI lets its id and workspace be written', () => {
    for (const words of [[' dsh'], ['--', 'dsh'], ['--id', 'dsh'], ['--lines', '-w', 'dsh'], ['dsh', '--lines', '-w', 'other'], ['dsh', '--lines', '--workspace=other'], ['--zz', 'dsh'], ['dsh', '--', '-w', 'other']]) {
      for (const command of ['stop', 'restart', 'deploy', 'free-port', 'edit']) {
        if (command === 'restart' && words[0] === '--id')
          expect(planCli([command, ...words], FACTS).verdict.kind).toBe('refuse')
        else
          expect(planCli([command, ...words], FACTS).verdict, [command, ...words].join(' ')).toHaveProperty('always', expect.stringContaining('harness'))
      }
      expect(planCli(['rm', 'x', ...words], FACTS).verdict.kind, ['rm', ...words].join(' ')).toBe('refuse')
    }
    for (const flags of [['--w', 'default'], ['--w=default'], ['-wdefault'], ['-w=default'], ['-yw', 'default'], ['--no-workspace'], ['--workspace', ' '], ['--workspace', ' default'], ['-w', '--json'], ['-w', 'other', '--w', 'default']])
      expect(planCli(['stop', 'dsh', ...flags], FACTS).verdict.kind, flags.join(' ')).toBe('refuse')
    for (const flags of [['-w', 'staging'], ['--workspace=staging'], ['--json', '-w', 'staging']])
      expect(planCli(['stop', 'dsh', ...flags], FACTS).verdict, flags.join(' ')).toEqual({ kind: 'lifecycle' })
  })

  it('lets an account be limited to several workspaces, or to none', () => {
    for (const limit of ['', 'a, b', 'a,b'])
      expect(planCli(['account', 'edit', 'bot', '-w', limit], FACTS).verdict, limit).toEqual({ kind: 'maintenance' })
  })

  it('warns before a start that frees the harness port', () => {
    expect(planCli(['start', 'dsh'], FACTS).verdict).toEqual({ kind: 'lifecycle' })
    expect(planCli(['start', 'dsh', '--free-port'], FACTS).verdict).toHaveProperty('always')
  })

  it('takes a group\'s subcommand only right after it', () => {
    for (const args of [['job', '--json', 'ls'], ['backup', '--', 'restore', 'z'], ['skills', '--dir', 'x', 'status'], ['workspace', '-', 'rm', '--yes', '--', 'x'], ['job', '-', 'rm', '--yes', '--', 'j'], ['job', '-', 'run', '--', 'j']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('refuse')
    for (const args of [['backup'], ['backup', '--json'], ['job', 'ls', '--json'], ['skills', 'export', '-'], ['service']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('read')
    expect(planCli(['skills'], FACTS).verdict.kind).toBe('maintenance')
  })

  it('refuses the old token commands: accounts replaced them', () => {
    for (const args of [['token', 'ls'], ['token', 'create', '--name', 'monitor']])
      expect(planCli(args, FACTS).verdict.kind).toBe('refuse')
  })

  it('never changes the shared account through the ordinary account commands', () => {
    for (const args of [['reset', 'agents'], ['create', 'agents', '--scope', 'admin'], ['edit', '--scope', 'admin', 'agents'], ['revoke', 'agents'], ['reset', '--', 'agents']])
      expect(planCli(['account', ...args], FACTS).verdict.kind, args.join(' ')).toBe('refuse')
    expect(planCli(['account', 'create', 'bot'], FACTS).verdict.kind).toBe('maintenance')
  })

  it('refuses a leading flag, which the CLI runs as `up`', () => {
    for (const args of [['--foreground'], ['--no-autostart', 'version'], ['-p', '4000', '--help'], ['--host', '0.0.0.0', 'ls', '-h'], ['--home', FACTS.home, '--open']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('refuse')
    for (const args of [['--help'], ['-h'], ['--version'], ['-v'], ['help', 'up'], ['version']])
      expect(planCli(args, FACTS).verdict.kind, args.join(' ')).toBe('read')
  })

  it('reads status as one JSON document, whatever follows it', async () => {
    const h = harness()
    await h.run('cli', { args: ['status', '--', '--json'] })
    await h.run('cli', { args: ['--home', '/elsewhere', 'status'] })
    expect(h.cli.map(call => call.args)).toEqual([['status', '--json'], ['--home', '/elsewhere', 'status', '--json']])
  })

  it('asks for a restore and a stop-all in every spelling the panel accepts', () => {
    for (const path of ['/api/backups/restore?confirm=1', '/api/backups/restore?confirm=0&confirm=true', '/api/servers/stop-all', '/api/servers/stop-all?workspace=default'])
      expect(planApi('POST', path, FACTS), path).toMatchObject({ always: expect.any(String) })
    expect(planApi('POST', '/api/servers/stop-all?workspace=staging', FACTS)).toEqual({ kind: 'lifecycle' })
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
