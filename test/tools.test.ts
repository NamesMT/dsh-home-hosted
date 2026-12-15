import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { AgentToolName, InstanceView, RpcEndpoint } from '../src/shared/contracts.js'
import { AGENT_TOOL_NAMES, BOOT_MECHANISM_NAMES } from '../src/shared/contracts.js'
import { PanelError } from '../src/home-hosted/panel.js'
import type { HomeHostedService } from '../src/service.js'
import { SettingsStore } from '../src/settings.js'
import { redactForAgent, registerAgentTools, toolNameFor } from '../src/tools.js'
import { panelEntryFields, panelNullablePatchFields } from './helpers/panel-schema.js'
import { tempDir } from './helpers/temp.js'

interface RegisteredTool {
  name: string
  parameters?: Record<string, unknown>
  execute: (args: unknown, exec?: unknown) => Promise<string>
}

/** What the tool asked the user; the harness answers from `answer`. */
interface AskRequest {
  questions: Array<{ id: string, question: string, detail?: string, options?: Array<{ label: string, description?: string }> }>
}

type AskAnswer = { answers: Array<{ id: string, selected: string[], custom?: string }> }

interface Harness {
  tools: RegisteredTool[]
  calls: Array<{ endpoint: RpcEndpoint, payload: unknown }>
  approvals: Array<{ toolName: string, reason?: string }>
  asks: AskRequest[]
  settings: SettingsStore
  /** Flip settings and let the store's listener re-register. */
  update: (patch: Parameters<SettingsStore['update']>[0]) => void
  registeredNames: () => string[]
  /**
   * Invoke a registered tool, naming the managed workspace unless the call says
   * otherwise. Every server call has to carry one; the default here is the same
   * id a model would get from `home_hosted_workspaces_list`.
   */
  execute: (index: number, input: Record<string, unknown>, exec?: unknown) => Promise<string>
  /** Run one tool by name; the order tools register in is not interesting. */
  run: (name: AgentToolName, input: Record<string, unknown>, exec?: unknown) => Promise<string>
}

const MANAGED_WORKSPACE = 'default'

/** Tools whose arguments name the workspace a server id is unique inside. */
const WORKSPACE_TOOLS: AgentToolName[] = ['servers_list', 'servers_lifecycle', 'servers_edit']

function harness(options: {
  approval?: (toolName: string) => string
  /** Tools that run without asking. Every tool is always registered. */
  autoApprove?: AgentToolName[]
  enabled?: boolean
  sandbox?: string | null
  /** The panel inventory the service reports; `undefined` means a host without one. */
  instances?: InstanceView[]
  /** Scripted answer to the panel question; a returned Error is thrown instead. */
  answer?: (request: AskRequest) => AskAnswer | Error
  /** Scripted panel behaviour; the default answers every call with its own payload. */
  call?: (endpoint: RpcEndpoint, payload: unknown) => Promise<unknown>
} = {}): Harness {
  const scratch = tempDir()
  const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
  settings.update({ agentTools: { enabled: options.enabled ?? true, autoApprove: options.autoApprove ?? [] } })
  // Every tool registers now, so index 0 is `status` and means nothing. A test that says
  // `execute(0, …)` is naming the tool it declared in `autoApprove`, and that is what it gets.
  const declared = options.autoApprove?.[0]

  const tools: RegisteredTool[] = []
  const calls: Harness['calls'] = []
  const approvals: Harness['approvals'] = []
  const asks: AskRequest[] = []

  const scoped = {
    tools: {
      register(definition: RegisteredTool) {
        tools.push(definition)
        return () => {
          const index = tools.indexOf(definition)
          if (index >= 0)
            tools.splice(index, 1)
        }
      },
    },
    get(name: string) {
      if (name === 'sandboxPolicy') {
        if (options.sandbox === null)
          return undefined
        return { resolve: () => ({ mode: options.sandbox ?? 'workspace-write' }) }
      }
      if (name === 'userQuestions') {
        if (options.answer === undefined)
          return undefined
        return {
          ask: async (request: AskRequest) => {
            asks.push(request)
            const outcome = options.answer!(request)
            if (outcome instanceof Error)
              throw outcome
            return outcome
          },
        }
      }
      if (name !== 'approval')
        return undefined
      if (options.approval === undefined)
        return undefined
      return {
        request: async (request: { toolName: string, reason?: string }) => {
          approvals.push({ toolName: request.toolName, reason: request.reason })
          return options.approval!(request.toolName)
        },
      }
    },
    effect(body: () => unknown) {
      body()
    },
  }

  const ctx = {
    inject(_deps: string[], callback: (scopedContext: unknown) => void) {
      callback(scoped)
    },
  }

  const service = {
    call: async (endpoint: RpcEndpoint, payload: unknown) => {
      calls.push({ endpoint, payload })
      return options.call === undefined ? { endpoint, payload } : await options.call(endpoint, payload)
    },
    ...(options.instances === undefined ? {} : { instances: async () => options.instances! }),
  }

  registerAgentTools(ctx as unknown as Context, service as unknown as HomeHostedService, settings)

  return {
    tools,
    calls,
    approvals,
    asks,
    settings,
    update: patch => settings.update(patch),
    registeredNames: () => tools.map(tool => tool.name),
    execute: async (index, input, exec = { agent: 'a' }) => {
      const resolved = declared === undefined
        ? index
        : tools.findIndex(tool => tool.name === toolNameFor(declared))
      const tool = tools[resolved]
      if (tool === undefined)
        throw new Error(`execute(${index}) names no registered tool`)
      const needsWorkspace = WORKSPACE_TOOLS.some(candidate => tool.name === toolNameFor(candidate))
      const withWorkspace = needsWorkspace && !('workspace' in input)
        ? { workspace: MANAGED_WORKSPACE, ...input }
        : input
      return await tool.execute(withWorkspace, exec)
    },
    // Every tool is registered now, so an index says nothing about *which* tool ran. Addressing by
    // name is what the tests mean, and it cannot silently point at a different tool after a merge.
    run: async (name: AgentToolName, input: Record<string, unknown>, exec: unknown = { agent: 'a' }) => {
      const tool = tools.find(candidate => candidate.name === toolNameFor(name))
      if (tool === undefined)
        throw new Error(`${name} is not registered`)
      // The same workspace default `execute` applies, so one helper is not stricter than the other.
      const needsWorkspace = WORKSPACE_TOOLS.some(candidate => candidate === name)
      return await tool.execute(needsWorkspace && !('workspace' in input) ? { workspace: MANAGED_WORKSPACE, ...input } : input, exec)
    },
  }
}

describe('agent tools', () => {
  /**
   * A `mechanism` a model can name is one that exists.
   *
   * The parameter was a free `string` documented "e.g. systemd-system", so a model could send
   * anything; the host then answered a mistyped name with "no boot mechanism is available on
   * linux" — false, since mechanisms are available. It is enumerated from the shared list now,
   * which is the same constant the host's refusal reads, so the two cannot drift.
   */
  it('enumerates exactly the mechanisms the host accepts', () => {
    const h = harness({ autoApprove: ['maintenance'] })
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('maintenance'))!
    const properties = (tool.parameters as { properties: Record<string, { enum?: string[] }> }).properties
    expect(properties.mechanism?.enum).toEqual([...BOOT_MECHANISM_NAMES])
    // `auto` is the settings file's own value, not a mechanism: the page sends `{}` for it.
    expect(properties.mechanism?.enum).not.toContain('auto')
  })

  /**
   * The tool named 15 of the panel's 23 entry fields, so `persistent`, `bootstrap`,
   * `dependsOn`, `envFile`, `resources`, `backupPaths`, `logBufferLines` and
   * `backupIgnoreGenerated` were accepted and stored but **invisible to a model** — a
   * capability that existed with nothing able to reach it. This reads the panel's own
   * `serverSchema`, from the installed dependency's sourcemap, so the two cannot drift
   * apart silently again: a field the panel grows fails here until it is advertised.
   */
  /**
   * The schema advertises the seven fields that decide whether a server runs, not all 27 the panel
   * accepts: the whole set cost ~4.5 KB of every request. What matters is that the cut is only to
   * what is *advertised* — a model that knows a field can still send it, and the panel still
   * accepts it. This asserts both halves against the panel itself.
   */
  /**
   * The schema names no entry field at all, on purpose: the panel takes 27, their full shape cost
   * ~4.5 KB of every request, and the installed skill already teaches them. What must hold is that
   * the cut is only to what is *announced* — any field the panel accepts still passes through.
   */
  it('announces no entry fields, and still accepts every one the panel takes', () => {
    const h = harness({ autoApprove: ['servers_edit'] })
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('servers_edit'))!
    const params = (tool.parameters as {
      properties: Record<string, { properties?: Record<string, unknown>, additionalProperties?: boolean, description?: string }>
    }).properties

    for (const name of ['entry', 'patch']) {
      // Open, so nothing the panel accepts is refused for not being listed.
      expect(params[name]?.additionalProperties, name).toBe(true)
      expect(params[name]?.description, name).toContain('home-hosted skill')
    }
    // And the cap this exists to protect: the whole schema is small enough to ignore per turn.
    // Bounded, not exact: a budget that would notice the 27-field shape coming back (~4.5 KB).
    expect(JSON.stringify(tool.parameters).length).toBeLessThan(900)
  })

  it('registers every tool whatever is auto-approved, and follows the master switch', () => {
    const h = harness({ autoApprove: [] })
    // Nothing ticked still means every tool, in a stable order.
    expect(h.registeredNames()).toEqual(AGENT_TOOL_NAMES.map(toolNameFor))

    h.update({ agentTools: { enabled: true, autoApprove: ['servers_lifecycle'] } })
    expect(h.registeredNames()).toEqual(AGENT_TOOL_NAMES.map(toolNameFor))

    h.update({ agentTools: { enabled: false, autoApprove: [] } })
    expect(h.registeredNames()).toEqual([])

    h.update({ agentTools: { enabled: true, autoApprove: [] } })
    expect(h.registeredNames()).toEqual(AGENT_TOOL_NAMES.map(toolNameFor))
  })

  it('registers nothing while the feature is off', () => {
    const h = harness({ enabled: false })
    expect(h.tools).toHaveLength(0)
  })

  it('ships every tool available and nothing auto-approved', () => {
    const scratch = tempDir()
    const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
    // The master switch is on, so the tools are in the model's context...
    expect(settings.get().agentTools.enabled).toBe(true)
    // ...and none of them changes this machine without being asked first.
    expect(settings.get().agentTools.autoApprove).toEqual([])
  })

  it('answers a read-only tool without asking for approval', async () => {
    const h = harness({ autoApprove: ['status'] })
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('status'))!
    const answer = await tool.execute({}, { agent: 'agent-1' })
    expect(h.approvals).toHaveLength(0)
    expect(h.calls[0]?.endpoint).toBe('status')
    expect(answer).toContain('"endpoint": "status"')
  })

  /**
   * The console read is the diagnostic that still works when the panel's API does
   * not, so it must not be gated behind approval or an API token — a token is
   * hardest to come by in exactly the case it exists for.
   */
  it('reads the panel console without approval, and parses its line count', async () => {
    const h = harness({ autoApprove: ['panel_logs'] })
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('panel_logs'))!
    expect(tool).toBeDefined()

    await tool.execute({}, { agent: 'a' })
    expect(h.approvals).toHaveLength(0)
    expect(h.calls[0]).toEqual({ endpoint: 'panel.console', payload: {} })

    await tool.execute({ lines: '12' }, { agent: 'a' })
    expect(h.calls[1]).toEqual({ endpoint: 'panel.console', payload: { lines: 12 } })

    // `all` is the whole log, which the endpoint spells as `0`.
    await tool.execute({ lines: 'all' }, { agent: 'a' })
    expect(h.calls[2]).toEqual({ endpoint: 'panel.console', payload: { lines: 0 } })

    // A count that is not a number is refused rather than silently defaulted.
    expect(await tool.execute({ lines: 'lots' }, { agent: 'a' })).toContain('lines must be a decimal integer')
  })

  /**
   * `Number.parseInt` stops at the first character it cannot use, so a *partly*
   * numeric argument became a number nobody asked for — and `0` is the "whole log"
   * sentinel, so `0x10` turned a bounded request into an unbounded read. Verified
   * against the real tool before the fix: `1e3` → `{lines:1}`, `0x10` → `{lines:0}`,
   * `12abc` → `{lines:12}`. The whole trimmed argument must be a decimal integer.
   */
  it('refuses a partly numeric line count instead of parsing its prefix', async () => {
    const h = harness({ autoApprove: ['panel_logs'] })
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('panel_logs'))!
    for (const raw of ['1e3', '0x10', '0b11', '0o17', '12abc', '10.5', '1_000', '  1 2  ', '+', '-', '--3', '1e', 'NaN', 'Infinity']) {
      const answer = await tool.execute({ lines: raw }, { agent: 'a' })
      expect(answer, `${JSON.stringify(raw)} should be refused`).toContain('lines must be a decimal integer')
    }
    // Nothing was sent: a refused count must never reach the endpoint.
    expect(h.calls).toHaveLength(0)

    // The forms that are genuinely decimal integers still work, including signs.
    for (const [raw, expected] of [['12', 12], [' 007 ', 7], ['+5', 5], ['-5', 0], ['0', 0]] as const) {
      await tool.execute({ lines: raw }, { agent: 'a' })
      expect(h.calls[h.calls.length - 1]).toEqual({ endpoint: 'panel.console', payload: { lines: expected } })
    }

    // And `all` keeps meaning the whole log, in either case.
    for (const raw of ['all', 'ALL', ' All ']) {
      await tool.execute({ lines: raw }, { agent: 'a' })
      expect(h.calls[h.calls.length - 1]).toEqual({ endpoint: 'panel.console', payload: { lines: 0 } })
    }

    // A count past the safe-integer range is refused too: it cannot be honoured.
    expect(await tool.execute({ lines: '99999999999999999999' }, { agent: 'a' })).toContain('out of range')
  })

  it('maps a lifecycle action onto its endpoint', async () => {
    for (const action of ['start', 'stop', 'restart']) {
      const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access' })
      const answer = await h.execute(0, { action, id: 'other' }, { agent: 'a' })
      expect(h.calls[0]).toEqual({ endpoint: `servers.${action}`, payload: { id: 'other', workspace: 'default' } })
      expect(answer).toContain(`servers.${action}`)
    }
  })

  it('checks the arguments of the merged edit tool', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    expect(await h.execute(0, { action: 'create' })).toContain('entry must be a JSON object to create a server (received: missing)')
    expect(await h.execute(0, { action: 'update', id: 'x' })).toContain('patch must be a JSON object to update a server (received: missing)')
    expect(await h.execute(0, { action: 'delete' })).toContain('id is required')
    expect(await h.execute(0, { action: 'nope' })).toContain('action must be')
    expect(h.calls).toHaveLength(0)

    await h.execute(0, { action: 'create', entry: { id: 'x', command: 'sleep' } })
    expect(h.calls[0]).toEqual({ endpoint: 'servers.create', payload: { entry: { id: 'x', command: 'sleep' }, workspace: 'default' } })
  })

  it('maps autostart and ui actions', async () => {
    const autostart = harness({ autoApprove: ['maintenance'], sandbox: 'danger-full-access' })
    await autostart.execute(0, { action: 'boot-install', mechanism: 'launchd-daemon' }, { agent: 'a' })
    expect(autostart.calls[0]).toEqual({ endpoint: 'boot.install', payload: { mechanism: 'launchd-daemon' } })
    await autostart.execute(0, { action: 'boot-uninstall' }, { agent: 'a' })
    expect(autostart.calls[1]).toEqual({ endpoint: 'boot.uninstall', payload: {} })

    const ui = harness({ autoApprove: ['maintenance'], sandbox: 'danger-full-access' })
    await ui.execute(0, { action: 'ui-switch', file: '/tmp/x.zip' }, { agent: 'a' })
    expect(ui.calls[0]).toEqual({ endpoint: 'ui.manage', payload: { action: 'switch', file: '/tmp/x.zip' } })
    expect(await ui.execute(0, { action: 'delete' }, { agent: 'a' })).toContain('action must be')
  })

  it('passes an official UI asset through instead of a downloaded zip', async () => {
    const ui = harness({ autoApprove: ['maintenance'], sandbox: 'danger-full-access' })
    await ui.execute(0, { action: 'ui-switch', asset: 'noc-console' })
    expect(ui.calls[0]).toEqual({ endpoint: 'ui.manage', payload: { action: 'switch', asset: 'noc-console' } })

    await ui.execute(0, { action: 'ui-switch', asset: 'noc-console', repo: 'acme/console', tag: 'v2' })
    expect(ui.calls[1]).toEqual({
      endpoint: 'ui.manage',
      payload: { action: 'switch', asset: 'noc-console', repo: 'acme/console', tag: 'v2' },
    })
  })

  it('drops an argument a call did not give, rather than sending an empty one', async () => {
    const ui = harness({ autoApprove: ['maintenance'], sandbox: 'danger-full-access' })
    await ui.execute(0, { action: 'ui-update', file: '' })
    expect(ui.calls[0]).toEqual({ endpoint: 'ui.manage', payload: { action: 'update' } })
  })

  it('requires the workspace on every server call, so an id is never ambiguous', async () => {
    const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access' })
    // By name: every tool registers, so index 0 is `status`.
    const tool = h.tools.find(candidate => candidate.name === toolNameFor('servers_lifecycle'))!
    const parameters = tool.parameters as { required?: string[] }
    // Requiredness is announced where a model reads it, and enforced before the
    // handler: both halves have to agree or the model gets no signal at all.
    expect(parameters.required).toContain('workspace')
    await expect(tool.execute({ action: 'start', id: 'x' }, { agent: 'a' }))
      .rejects.toThrow(/"workspace"/)
  })

  it('does not ask for approval for a read-only ui status call', async () => {
    const h = harness({ autoApprove: ['maintenance'], sandbox: 'workspace-write' })
    const answer = await h.execute(0, { action: 'ui-status' }, { agent: 'a' })
    expect(h.approvals).toHaveLength(0)
    expect(h.calls[0]).toEqual({ endpoint: 'ui.manage', payload: { action: 'status' } })
    expect(answer).toContain('ui.manage')
  })

  it('still asks before a ui action that changes the panel', async () => {
    // Auto-approving `maintenance` is what makes this the asking path's opposite, so the list is
    // empty on purpose: the gate is the subject.
    const h = harness({ autoApprove: [], sandbox: 'workspace-write' })
    for (const action of ['ui-update', 'ui-revert', 'ui-switch']) {
      expect(await h.run('maintenance', { action }, { agent: 'a' })).toContain('refused')
    }
    // An unknown action is a bad input, not a read-only one: it is rejected
    // before any permission prompt, and nothing runs.
    expect(await h.run('maintenance', { action: 'Status' }, { agent: 'a' })).toContain('action must be')
    expect(h.approvals).toHaveLength(0)
    expect(h.calls).toHaveLength(0)
  })

  it('fails closed when the deployment has no approval service', async () => {
    // Not auto-approved: the gate is exactly what is under test.
    const h = harness({ autoApprove: [] })
    const answer = await h.run('servers_lifecycle', { action: 'start', id: 'other' }, { agent: 'agent-1' })
    expect(answer).toContain('refused')
    expect(h.calls).toHaveLength(0)
  })

  it('refuses when approval rejects or cancels', async () => {
    for (const outcome of ['rejected', 'cancelled', 'unavailable']) {
      const h = harness({ autoApprove: [], approval: () => outcome })
      const answer = await h.run('servers_edit', { action: 'delete', id: 'other' }, { agent: 'agent-1' })
      expect(answer).toContain(`refused: approval answered "${outcome}"`)
      expect(answer).toContain('Full access')
      expect(h.calls).toHaveLength(0)
    }
  })

  /**
   * The headline of `autoApprove`, in the direction nothing covered: a *mutating* tool below Full
   * access. The existing approval tests all sit above Full access or use read-only tools, so
   * deleting the auto-approve check entirely would have changed nothing they assert.
   */
  it('skips the prompt for an auto-approved mutating tool below Full access', async () => {
    const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'workspace-write' })
    const answer = await h.run('servers_lifecycle', { action: 'stop', id: 'web' }, { agent: 'a' })
    expect(h.approvals).toHaveLength(0)
    expect(h.calls[0]).toEqual({ endpoint: 'servers.stop', payload: { id: 'web', workspace: 'default' } })
    expect(answer).toContain('servers.stop')
  })

  it('still asks below Full access when the same tool is not ticked', async () => {
    // The other half, so a regression that makes autoApprove meaningless fails one way or the other.
    const h = harness({ autoApprove: [], sandbox: 'workspace-write', approval: () => 'allowed-once' })
    await h.run('servers_lifecycle', { action: 'stop', id: 'web' }, { agent: 'a' })
    expect(h.approvals).toHaveLength(1)
    expect(h.approvals[0]?.toolName).toBe('home_hosted_servers_lifecycle')
  })

  /**
   * A read-only action must never reach the approval service: the page reads a status on open, and
   * a session below Full access with no approval service would otherwise fail to render it. Nothing
   * exercised the exemption, so deleting it changed no test.
   */
  it('answers a read-only action below Full access with no approval service at all', async () => {
    const h = harness({ autoApprove: [], sandbox: 'workspace-write' })
    // No approval provider is registered by the harness, which is the case that used to refuse.
    const answer = await h.run('maintenance', { action: 'ui-status' }, { agent: 'a' })
    expect(answer).not.toContain('refused')
    expect(h.approvals).toHaveLength(0)
    expect(h.calls[0]).toEqual({ endpoint: 'ui.manage', payload: { action: 'status' } })
  })

  it('runs a mutating tool once approval allows it', async () => {
    const h = harness({ autoApprove: [], approval: () => 'allowed-once' })
    const answer = await h.run('servers_edit', { action: 'update', id: 'dsh', patch: { autostart: false } }, { agent: 'agent-1' })
    expect(h.approvals).toHaveLength(1)
    expect(h.approvals[0]?.toolName).toBe('home_hosted_servers_edit')
    expect(h.calls[0]).toEqual({ endpoint: 'servers.update', payload: { id: 'dsh', patch: { autostart: false }, workspace: 'default' } })
    expect(answer).toContain('servers.update')
  })

  it('reports a failed call as a tool result instead of throwing', async () => {
    const scratch = tempDir()
    const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
    settings.update({ agentTools: { enabled: true, autoApprove: ['servers_lifecycle'] } })
    const tools: RegisteredTool[] = []
    const scoped = {
      tools: { register: (definition: RegisteredTool) => { tools.push(definition); return () => {} } },
      get: (name: string) => (name === 'sandboxPolicy' ? { resolve: () => ({ mode: 'danger-full-access' }) } : undefined),
      effect: (body: () => unknown) => body(),
    }
    registerAgentTools(
      { inject: (_deps: string[], callback: (value: unknown) => void) => callback(scoped) } as unknown as Context,
      { call: async () => { throw new Error('panel unavailable') } } as unknown as HomeHostedService,
      settings,
    )
    const answer = await tools[0]!.execute({ action: 'start', id: 'x', workspace: 'default' }, {})
    expect(answer).toContain('failed: panel unavailable')
  })
})

describe('structured arguments through the bridge', () => {
  /**
   * The parameter schema is the model's contract, and the layer that used to be
   * untested: a `type: 'json'` parameter projected to a schema with no `type` at
   * all, and every real session then delivered something `create`/`update` could
   * not read. These assert the projection, not just the handler.
   */
  it('declares entry and patch as open objects that reach the panel untouched', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    // By name: every tool registers, so index 0 is `status`.
    const properties = (h.tools.find(tool => tool.name === toolNameFor('servers_edit'))!.parameters as {
      properties: Record<string, { type?: string, additionalProperties?: boolean }>
    }).properties
    for (const name of ['entry', 'patch']) {
      expect(properties[name]?.type, name).toBe('object')
      expect(properties[name]?.additionalProperties, name).toBe(true)
    }
    // A field the schema never mentions still reaches the panel: that is what makes the cut safe.
    await h.run('servers_edit', { action: 'create', entry: { id: 'x', command: 'node', health: { mode: 'http' } } })
    expect(h.calls[0]).toEqual({
      endpoint: 'servers.create',
      payload: { entry: { id: 'x', command: 'node', health: { mode: 'http' } }, workspace: 'default' },
    })
  })


  it('carries a real entry object through to the endpoint unchanged', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    const entry = { id: 'x', command: 'sleep', args: ['5'], env: { A: 'b' } }
    await h.execute(0, { action: 'create', entry }, { agent: 'a' })
    expect(h.calls[0]).toEqual({ endpoint: 'servers.create', payload: { entry, workspace: 'default' } })

    const patch = { autostart: false, stop: { killPortHolders: true } }
    await h.execute(0, { action: 'update', id: 'x', patch }, { agent: 'a' })
    expect(h.calls[1]).toEqual({ endpoint: 'servers.update', payload: { id: 'x', patch, workspace: 'default' } })
  })

  it('names the parameter and the received type when a value cannot be used', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    // The declared object type is what rejects a wrong shape, before the handler.
    await expect(h.execute(0, { action: 'create', entry: 'not json' }))
      .rejects.toThrow(/"entry" must be an object/)
    // And an absent one says so, instead of reading as a malformed payload.
    expect(await h.execute(0, { action: 'create' }))
      .toContain('entry must be a JSON object to create a server (received: missing)')
    expect(h.calls).toHaveLength(0)
  })
})

describe('panel targeting', () => {
  const instance = (over: Partial<InstanceView> & { home: string }): InstanceView => ({
    managed: false,
    hosting: false,
    url: null,
    port: null,
    pid: null,
    version: null,
    running: false,
    projectDir: null,
    servers: 0,
    source: 'configured',
    ...over,
  })
  const managed = instance({ home: '/managed', managed: true, url: 'http://127.0.0.1:3999', running: true })
  const other = instance({ home: '/other', url: 'http://127.0.0.1:4000' })
  const FILE_OPTION = 'Edit its config file'
  const CLI_OPTION = 'Run the home-hosted CLI'
  const API_OPTION = 'Generate a token and use its API'

  const fileAnswer = { answers: [{ id: 'home-hosted-foreign-panel', selected: [FILE_OPTION] }] }
  const cliAnswer = { answers: [{ id: 'home-hosted-foreign-panel', selected: [CLI_OPTION] }] }

  /** Answer the panel question and the mechanism question it leads to. */
  const answersByQuestion = (panel: string, mechanism: string) => (request: AskRequest) => ({
    answers: request.questions.map(question => ({
      id: question.id,
      selected: [question.id === 'home-hosted-instance' ? panel : mechanism],
    })),
  })

  it('refuses a target it cannot check when the host reports no inventory', async () => {
    // No inventory means no way to tell which panel is meant; falling back to the
    // managed panel would be the silent retarget this must not do.
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    const answer = await h.execute(0, { action: 'delete', id: 'dsh', instance: '/other' }, { agent: 'a' })
    expect(answer).toContain('refused: this host could not list the home-hosted panels')
    expect(h.calls).toHaveLength(0)
  })

  it('refuses a panel it cannot find', async () => {
    const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access', instances: [managed] })
    const answer = await h.execute(0, { action: 'start', id: 'x', instance: '/nope' }, { agent: 'a' })
    expect(answer).toContain('no home-hosted panel at "/nope"')
    expect(h.calls).toHaveLength(0)
  })

  it('accepts the managed panel named by path or url, and never sends the selector to the panel', async () => {
    for (const selector of ['/managed', 'http://127.0.0.1:3999']) {
      const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access', instances: [managed, other] })
      const answer = await h.execute(0, { action: 'start', id: 'x', instance: selector }, { agent: 'a' })
      expect(h.calls[0]).toEqual({ endpoint: 'servers.start', payload: { id: 'x', workspace: 'default' } })
      expect(h.asks).toHaveLength(0)
      expect(answer).toContain('servers.start')
    }
  })

  it('changes another panel through its config file once the user confirms', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => fileAnswer,
    })
    const answer = await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
    expect(h.asks).toHaveLength(1)
    expect(h.asks[0]?.questions[0]?.question).toContain('/other is not a panel this plugin manages. How should it be changed?')
    expect(h.calls[0]).toEqual({ endpoint: 'servers.delete', payload: { id: 'x', workspace: 'default', home: '/other', via: 'file' } })
    expect(answer).toContain('acted on /other')
    expect(answer).toContain('by editing its servers.config.json')
  })

  it('mints a token and uses another panel\'s API when the user picks that', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => ({ answers: [{ id: 'home-hosted-foreign-panel', selected: [API_OPTION] }] }),
    })
    const answer = await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
    expect(h.asks[0]?.questions[0]?.options?.map(option => option.label))
      .toEqual([FILE_OPTION, API_OPTION, 'Cancel'])
    expect(h.asks[0]?.questions[0]?.options?.[1]?.description).toContain('mints a token for it')
    expect(h.calls[0]).toEqual({ endpoint: 'servers.delete', payload: { id: 'x', workspace: 'default', home: '/other', via: 'api' } })
    expect(answer).toContain('by enrolling a token for it and using its API')
  })

  it('drives another panel through its own CLI once the user confirms', async () => {
    const h = harness({
      autoApprove: ['servers_lifecycle'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => cliAnswer,
    })
    await h.execute(0, { action: 'restart', id: 'web', instance: '/other' }, { agent: 'a' })
    expect(h.asks[0]?.questions[0]?.question).toContain('How should it be changed?')
    expect(h.calls[0]).toEqual({ endpoint: 'servers.restart', payload: { id: 'web', workspace: 'default', home: '/other', via: 'cli' } })
  })

  it('reads another panel without asking, and says where the answer came from', async () => {
    const h = harness({ autoApprove: ['servers_list'], instances: [managed, other] })
    const answer = await h.execute(0, { instance: '/other' }, { agent: 'a' })
    expect(h.asks).toHaveLength(0)
    expect(h.calls[0]).toEqual({ endpoint: 'servers.list', payload: { workspace: 'default', home: '/other', via: 'file' } })
    expect(answer).toContain('read from /other')
  })

  it('changes nothing when the user cancels the question about another panel', async () => {
    const cancelled = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => ({ answers: [{ id: 'home-hosted-foreign-panel', selected: ['Cancel'] }] }),
    })
    expect(await cancelled.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })).toContain('did not confirm')
    expect(cancelled.calls).toHaveLength(0)

    const dismissed = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => Object.assign(new Error('dismissed'), { code: 'ASK_ABORTED' }),
    })
    expect(await dismissed.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })).toContain('dismissed the panel question')
    expect(dismissed.calls).toHaveLength(0)
  })

  it('honours a typed answer that names the mechanism', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => ({ answers: [{ id: 'home-hosted-foreign-panel', selected: [], custom: 'yes, edit the config' }] }),
    })
    await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
    expect(h.calls[0]?.payload).toEqual({ id: 'x', workspace: 'default', home: '/other', via: 'file' })
  })

  it('lets a host with no answerer carry out an explicitly named panel, and says so', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => Object.assign(new Error('no answerer'), { code: 'NO_PROVIDER' }),
    })
    const answer = await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
    expect(h.calls[0]?.payload).toEqual({ id: 'x', workspace: 'default', home: '/other', via: 'file' })
    expect(answer).toContain('acted on /other')
  })

  it('refuses an endpoint that is about the managed panel, whichever panel is named', async () => {
    const h = harness({ autoApprove: ['status'], instances: [managed, other] })
    const answer = await h.execute(0, { instance: '/other' }, { agent: 'a' })
    expect(answer).toContain('describes the panel this plugin manages')
    expect(h.calls).toHaveLength(0)

    const boot = harness({ autoApprove: ['maintenance'], sandbox: 'danger-full-access', instances: [managed, other] })
    expect(await boot.run('maintenance', { action: 'boot-install', instance: '/other' }, { agent: 'a' })).toContain('one machine-wide entry')
    expect(boot.calls).toHaveLength(0)
  })

  it('asks which panel when several exist, naming how each would be reached', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => ({ answers: [{ id: 'home-hosted-instance', selected: ['/managed'] }] }),
    })
    const answer = await h.execute(0, { action: 'update', id: 'x', patch: { autostart: false } }, { agent: 'a' })
    expect(h.asks).toHaveLength(1)
    expect(h.asks[0]?.questions[0]?.question).toContain('2 home-hosted panels')
    expect(h.asks[0]?.questions[0]?.options?.map(option => option.label)).toEqual(['/managed', '/other', 'Cancel'])
    expect(h.asks[0]?.questions[0]?.options?.[1]?.description).toContain('by editing its servers.config.json')
    expect(h.calls[0]).toEqual({ endpoint: 'servers.update', payload: { id: 'x', patch: { autostart: false }, workspace: 'default' } })
    expect(answer).not.toContain('not the panel this plugin manages')
  })

  it('carries out a call the user redirected to another panel', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: answersByQuestion('/other', FILE_OPTION),
    })
    const answer = await h.execute(0, { action: 'update', id: 'x', patch: { autostart: false } }, { agent: 'a' })
    // Which panel, then how: one decision per question.
    expect(h.asks.map(request => request.questions[0]?.id)).toEqual(['home-hosted-instance', 'home-hosted-foreign-panel'])
    expect(h.calls[0]?.payload).toEqual({ id: 'x', patch: { autostart: false }, workspace: 'default', home: '/other', via: 'file' })
    expect(answer).toContain('acted on /other')
  })

  it('never reads a cancel, or a cancel plus free text, as consent', async () => {
    for (const selected of [['Cancel', FILE_OPTION], ['Cancel']]) {
      const h = harness({
        autoApprove: ['servers_edit'],
        sandbox: 'danger-full-access',
        instances: [managed, other],
        answer: () => ({ answers: [{ id: 'home-hosted-foreign-panel', selected, custom: 'no, do not edit the config' }] }),
      })
      const answer = await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
      expect(answer).toContain('did not confirm')
      expect(h.calls).toHaveLength(0)
    }
  })

  it('strips the id a patch may echo, because the panel rejects it', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    await h.execute(0, { action: 'update', id: 'web', patch: { id: 'web', port: null } }, { agent: 'a' })
    expect(h.calls[0]).toEqual({ endpoint: 'servers.update', payload: { id: 'web', patch: { port: null }, workspace: 'default' } })
  })

  /**
   * The reachability boundary that makes the `applyPatch` drift in 0.7.18 latent rather than live.
   *
   * A top-level `null` in a patch means "delete this key" to the panel, and this plugin's file
   * fallback now agrees. But only a field whose schema is `… | null` may carry one, and the tool's
   * own parameter types enforce that before the payload is ever built. The set is read from the
   * pinned release rather than listed: `['bootstrap', 'port']` was true at 0.7.20 and silently false
   * at 0.7.21, where `editableFields.label` became `labelOrNullSchema` so a cleared Label could be
   * sent at all (`1681a62`). A hardcoded list cannot notice that, which is why `label` reached us
   * as a bug: our own editor sent `''`, which stores a blank label rather than clearing it, and
   * every `label ?? id` display then shows the blank string instead of the id.
   */
  /**
   * The tool layer passes a patch through untouched, so it is neither stricter nor looser than the
   * panel: a `null` for a field the panel makes nullable is what clears it, and a `null` the panel
   * refuses is the panel's refusal to make. What used to be tested here was the tool's own refusal
   * list, which existed only because the schema named fields; with an open object there is nothing
   * to refuse, and asserting a refusal anyway would assert a behaviour the tool no longer has.
   */
  it('passes a patch through untouched, nullable or not', async () => {
    const nullable = panelNullablePatchFields()
    expect(nullable.length).toBeGreaterThan(0)

    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    const patch = Object.fromEntries(nullable.map(field => [field, null]))
    await h.run('servers_edit', { action: 'update', id: 'web', patch })
    // Exactly what was asked for, with nothing added and nothing dropped.
    expect(h.calls[0]).toEqual({ endpoint: 'servers.update', payload: { id: 'web', patch, workspace: 'default' } })

    // A field the panel does not make nullable also travels: the panel decides, not this layer.
    const notNullable = panelEntryFields().filter(field => field !== 'id' && !nullable.includes(field))
    expect(notNullable.length).toBeGreaterThan(0)
    const odd = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    await odd.run('servers_edit', { action: 'update', id: 'web', patch: { [notNullable[0]!]: null } })
    expect(odd.calls[0]).toEqual({
      endpoint: 'servers.update',
      payload: { id: 'web', patch: { [notNullable[0]!]: null }, workspace: 'default' },
    })
  })

  /**
   * Every spelling of "this field accepts null", not only the one the pinned release happens to
   * use today.
   *
   * The reader matched a bare `\w+` schema name, so a field written as a quoted union
   * (`'string | null'`) was invisible to it — the field would silently drop out of the nullable
   * list, and a `null` this plugin's file fallback is allowed to carry would then be refused by
   * the panel. Not live in 0.13.0 (every real field names a schema), which is exactly why it
   * needed a synthetic block: the real one cannot exercise it.
   */
  it('reads every spelling a nullable patch field may use', () => {
    const block = [
      'function editableFields() {',
      '  return {',
      '    named: someOrNullSchema,',
      '    wrapped: labelOrNullSchema.optional(),',
      "    quoted: 'string | null',",
      "    inline: type('string | null'),",
      "    union: type('string').or(type('null')),",
      "    notNullable: 'string?',",
      "    plainBoolean: 'boolean = true',",
      '  } as const',
      '}',
    ].join('\n')
    expect(panelNullablePatchFields(block).sort())
      .toEqual(['inline', 'named', 'quoted', 'union', 'wrapped'])
  })

  it('does not repair the managed token for a failure on another panel', async () => {
    const refused = new PanelError('authentication required', 'AUTH_REQUIRED', 401)
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => ({ answers: [{ id: 'home-hosted-foreign-panel', selected: [API_OPTION] }] }),
      call: async () => { throw refused },
    })
    const answer = await h.execute(0, { action: 'delete', id: 'x', instance: '/other' }, { agent: 'a' })
    expect(answer).toContain('failed: authentication required')
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.delete'])
  })

  it('refuses when the panel question fails for a reason that is not "no answerer"', async () => {
    const h = harness({
      autoApprove: ['servers_edit'],
      sandbox: 'danger-full-access',
      instances: [managed, other],
      answer: () => Object.assign(new Error('the question UI exploded'), { code: 'UI_FAILED' }),
    })
    const answer = await h.execute(0, { action: 'delete', id: 'x' }, { agent: 'a' })
    expect(answer).toContain('refused: the panel question could not be asked')
    expect(answer).toContain('the question UI exploded')
    expect(h.calls).toHaveLength(0)
  })

  it('declares the panel selector on every tool', () => {
    const h = harness({ autoApprove: [...AGENT_TOOL_NAMES], sandbox: 'danger-full-access' })
    expect(h.registeredNames().sort()).toEqual(AGENT_TOOL_NAMES.map(name => toolNameFor(name)).sort())
    for (const tool of h.tools) {
      // `defineTool` registers the projected JSON schema, not the spec.
      const properties = (tool.parameters as { properties?: Record<string, unknown> } | undefined)?.properties ?? {}
      expect(Object.keys(properties)).toContain('instance')
    }
  })

  it('does not ask for a read-only call, or when the setting is off', async () => {
    const read = harness({ autoApprove: ['status'], instances: [managed, other] })
    await read.execute(0, {}, { agent: 'a' })
    expect(read.asks).toHaveLength(0)
    expect(read.calls[0]?.endpoint).toBe('status')

    const off = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access', instances: [managed, other] })
    off.update({ instancesNotice: false })
    await off.execute(0, { action: 'start', id: 'x' }, { agent: 'a' })
    expect(off.asks).toHaveLength(0)
    expect(off.calls[0]).toEqual({ endpoint: 'servers.start', payload: { id: 'x', workspace: 'default' } })
  })

  it('does not put the panel question before the session may act', async () => {
    // No approval service and a sandbox below Full access: the call is refused,
    // and the user is never asked which panel a refused call should have hit.
    const h = harness({ autoApprove: [], instances: [managed, other] })
    const answer = await h.run('servers_lifecycle', { action: 'start', id: 'x' }, { agent: 'a' })
    expect(answer).toContain('no approval service')
    expect(h.asks).toHaveLength(0)
    expect(h.calls).toHaveLength(0)
  })

  it('does not ask a host that reports no inventory', async () => {
    const h = harness({ autoApprove: ['servers_lifecycle'], sandbox: 'danger-full-access' })
    await h.execute(0, { action: 'start', id: 'x' }, { agent: 'a' })
    expect(h.asks).toHaveLength(0)
    expect(h.calls[0]?.endpoint).toBe('servers.start')
  })
})

describe('token reclaim', () => {
  const refused = (): PanelError => new PanelError('authentication required', 'AUTH_REQUIRED', 401)

  it('is on by default', () => {
    const scratch = tempDir()
    const settings = new SettingsStore(`${scratch.path}/settings.json`, 'dsh')
    expect(settings.get().reclaimToken).toBe(true)
  })

  it('reclaims a refused token and retries the call once', async () => {
    let attempts = 0
    const h = harness({
      autoApprove: ['servers_list'],
      call: async (endpoint, payload) => {
        if (endpoint === 'servers.list' && attempts++ === 0)
          throw refused()
        return { endpoint, payload }
      },
    })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list', 'panel.reclaimToken', 'servers.list'])
    expect(h.calls[1]?.payload).toEqual({})
    expect(answer).toContain('"endpoint": "servers.list"')
  })

  it('reclaims when a client could not be built but the token is measured stale', async () => {
    let attempts = 0
    const h = harness({
      autoApprove: ['servers_list'],
      call: async (endpoint, payload) => {
        if (endpoint === 'status')
          return { panel: { token: 'stale', tokenVerified: true } }
        if (attempts++ === 0)
          throw Object.assign(new Error('the panel refused this plugin\'s API token'), { code: 'PANEL_UNAVAILABLE' })
        return { endpoint, payload }
      },
    })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list', 'status', 'panel.reclaimToken', 'servers.list'])
    expect(answer).toContain('"endpoint": "servers.list"')
  })

  it('reports the original failure and reclaims nothing while the setting is off', async () => {
    const h = harness({ autoApprove: ['servers_list'], call: async () => { throw refused() } })
    h.update({ reclaimToken: false })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(answer).toBe('failed: authentication required')
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list'])
  })

  it('does not reclaim for a panel that is down or a bad request', async () => {
    const failures = [
      new PanelError('fetch failed', 'PANEL_UNREACHABLE'),
      new PanelError('unknown server "x"', 'UNKNOWN_SERVER', 404),
      Object.assign(new Error('"x" is not a valid server id'), { code: 'INVALID_ID' }),
    ]
    for (const failure of failures) {
      const h = harness({ autoApprove: ['servers_list'], call: async () => { throw failure } })
      const answer = await h.execute(0, {}, { agent: 'agent-1' })
      expect(answer).toContain('failed:')
      expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list'])
    }
  })

  it('does not reclaim an ambiguous client failure when the token is not stale', async () => {
    const h = harness({
      autoApprove: ['servers_list'],
      call: async (endpoint) => {
        if (endpoint === 'status')
          return { panel: { token: 'unknown', tokenVerified: false } }
        throw Object.assign(new Error('the panel is not running'), { code: 'PANEL_UNAVAILABLE' })
      },
    })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(answer).toContain('failed: the panel is not running')
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list', 'status'])
  })

  it('reports the retry failure and never reclaims twice', async () => {
    let attempts = 0
    const h = harness({
      autoApprove: ['servers_list'],
      call: async (endpoint) => {
        if (endpoint === 'panel.reclaimToken')
          return { panel: { token: 'enrolled' } }
        if (attempts++ === 0)
          throw refused()
        throw new PanelError('the panel refused the replacement token', 'AUTH_REQUIRED', 401)
      },
    })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(answer).toBe('failed: the panel refused the replacement token')
    expect(h.calls.filter(call => call.endpoint === 'panel.reclaimToken')).toHaveLength(1)
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list', 'panel.reclaimToken', 'servers.list'])
  })

  it('reports the original failure when the reclaim itself fails', async () => {
    const h = harness({
      autoApprove: ['servers_list'],
      call: async (endpoint) => {
        if (endpoint === 'panel.reclaimToken')
          throw new PanelError('could not clear the old API token', 'TOKEN_RECLAIM_FAILED')
        throw refused()
      },
    })
    const answer = await h.execute(0, {}, { agent: 'agent-1' })
    expect(answer).toContain('failed: authentication required')
    expect(answer).toContain('token reclaim failed: could not clear the old API token')
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.list', 'panel.reclaimToken'])
  })

  it('reclaims behind the existing approval gate without asking again', async () => {
    let attempts = 0
    const h = harness({
      // Not auto-approved: the point is that the retry does not ask a *second* time.
      autoApprove: [],
      approval: () => 'allowed-once',
      call: async (endpoint, payload) => {
        if (endpoint === 'servers.start' && attempts++ === 0)
          throw refused()
        return { endpoint, payload }
      },
    })
    const answer = await h.run('servers_lifecycle', { action: 'start', id: 'other' }, { agent: 'agent-1' })
    expect(h.approvals).toHaveLength(1)
    expect(h.calls.map(call => call.endpoint)).toEqual(['servers.start', 'panel.reclaimToken', 'servers.start'])
    expect(answer).toContain('servers.start')
  })
})

describe('session sandbox', () => {
  it('does not ask for approval when the session is already full access', async () => {
    const h = harness({ autoApprove: ['servers_edit'], sandbox: 'danger-full-access' })
    const answer = await h.execute(0, { action: 'create', entry: { id: 'x', command: 'sleep' } }, { agent: 'agent-1' })
    expect(h.approvals).toHaveLength(0)
    expect(h.calls).toHaveLength(1)
    expect(answer).toContain('servers.create')
  })

  it('still asks — and fails closed — below full access', async () => {
    // Not auto-approved: these tests are about the prompt, so nothing may skip it.
    const readOnly = harness({ autoApprove: [], sandbox: 'read-only' })
    const answer = await readOnly.run('servers_edit', { action: 'create', entry: { id: 'x', command: 'sleep' } }, { agent: 'a' })
    expect(answer).toContain('refused')
    expect(answer).toContain('Full access')
    expect(readOnly.calls).toHaveLength(0)

    const denied = harness({ autoApprove: [], sandbox: 'workspace-write', approval: () => 'rejected' })
    const deniedAnswer = await denied.run('servers_edit', { action: 'create', entry: { id: 'x', command: 'sleep' } }, { agent: 'a' })
    expect(deniedAnswer).toContain('workspace-write')
    expect(denied.calls).toHaveLength(0)
  })

  it('runs when the sandbox is unknown but approval is granted', async () => {
    const h = harness({ autoApprove: [], sandbox: null, approval: () => 'allowed-once' })
    const answer = await h.run('servers_lifecycle', { action: 'start', id: 'other' }, { agent: 'a' })
    expect(h.approvals).toHaveLength(1)
    expect(answer).toContain('servers.start')
  })
})

/**
 * The panel's first-run password is for the person, not for the model.
 *
 * `status` answers the whole `HomeHostedStatus`, and the panel section shows that password on
 * purpose — a locked-out person needs it, on their own machine, for their own panel. An agent is
 * a different audience with a different blast radius: it may summarise the payload into a
 * transcript, a log or another tool call, so the secret must not travel. The *state* does, because
 * an agent advising a locked-out user has to tell "the page shows it" apart from "only
 * `account reset` helps".
 *
 * This mirrors how the panel's own API token is reported everywhere else — as a word
 * (`enrolled`/`present`/`stale`), never as the value.
 */
describe('what an agent may see of the panel password', () => {
  it('withholds the text but keeps the state', () => {
    const seen = redactForAgent({ panel: { firstRunPassword: { state: 'recorded', password: 'ab12-cd34-ef56' }, home: '/h' } }) as {
      panel: { firstRunPassword: Record<string, unknown>, home: string }
    }
    expect(JSON.stringify(seen)).not.toContain('ab12-cd34-ef56')
    expect(seen.panel.firstRunPassword).toEqual({ state: 'recorded' })
    // Everything else in the payload survives, or status would lose its meaning.
    expect(seen.panel.home).toBe('/h')
  })

  /**
   * The account id is **not** a secret — `account ls` prints it to anyone — and an agent advising a
   * locked-out person needs it to say which account to sign in as. Only the text is withheld.
   */
  it('keeps the account id, which is not a secret', () => {
    const seen = redactForAgent({ panel: { firstRunPassword: { state: 'recorded', account: 'default', password: 'ab12-cd34-ef56' } } }) as {
      panel: { firstRunPassword: Record<string, unknown> }
    }
    expect(JSON.stringify(seen)).not.toContain('ab12-cd34-ef56')
    expect(seen.panel.firstRunPassword).toEqual({ state: 'recorded', account: 'default' })
  })

  it('leaves the unrecorded state, which carries no secret', () => {
    const seen = redactForAgent({ panel: { firstRunPassword: { state: 'unrecorded' } } }) as {
      panel: { firstRunPassword: Record<string, unknown> }
    }
    expect(seen.panel.firstRunPassword).toEqual({ state: 'unrecorded' })
  })

  it('passes a payload without the field straight through', () => {
    const payload = { panel: { home: '/h' }, entries: [] }
    expect(redactForAgent(payload)).toEqual(payload)
    // Non-object results are not rewritten, and nothing throws on one.
    expect(redactForAgent('a string')).toBe('a string')
    expect(redactForAgent(null)).toBeNull()
  })
})

/**
 * The test above pins the helper; this one pins that the tool **calls** it.
 *
 * Removing the call from both success paths left every test green, because nothing drove a real
 * `status` end to end. That is the difference between a guard and a decoration: a redaction the
 * agent path does not invoke is exactly as safe as no redaction at all.
 */
describe('the status tool a model actually receives', () => {
  it('never carries the panel password to the model', async () => {
    const h = harness({
      autoApprove: ['status'],
      call: async () => ({
        panel: { home: '/h', firstRunPassword: { state: 'recorded', password: 'zz99-top-secret' } },
        entries: [],
      }),
    })
    // `execute(index, input)`: the harness registers every allowed tool in order.
    const index = h.registeredNames().indexOf(toolNameFor('status'))
    expect(index).toBeGreaterThanOrEqual(0)
    const text = await h.execute(index, {})
    expect(text).not.toContain('zz99-top-secret')
    // The state still travels, so an agent can advise a locked-out user intelligently.
    expect(text).toContain('recorded')
    expect(text).toContain('/h')
  })
})
