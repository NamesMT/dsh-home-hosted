/**
 * The one implementation behind both surfaces: the browser page and the agent
 * tools call the same endpoints, so they cannot drift apart.
 *
 * Writes prefer the panel API (the store ignores its own writes, so nothing is
 * restarted behind the user's back) and fall back to an atomic config-file write
 * only when the panel is not answering.
 */
import { Service, type Context } from '@deepseek-ai/cordis'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import type { CliSource, BootInstallResult, BootMechanism, BootStatus, EntryIntent, ForeignMechanism, HomeHostedStatus, InstanceView, PanelControlResult, PanelStatus, RpcEndpoint, ServerEntry, ServerEntryPatch, ServerEntryView, UiAction, UiResult, SkillsAction, SkillsResult } from './shared/contracts.js'
import { BOOT_MECHANISM_NAMES, FOREIGN_MECHANISMS, isBootMechanismName, isWorkspaceId, RPC_ENDPOINT_NAMES } from './shared/contracts.js'
import { nullGroupRefusal, schemaRefusal, SERVER_MERGE_KEYS } from './home-hosted/config-file.js'
import { defaultWorkspace, isLegacyRoot } from './home-hosted/layout.js'
import { canonicalPath, discoverInstances } from './home-hosted/instances.js'
import { CALL_TIMEOUT_MS, CLIENT_LABEL, PanelClient, PanelError } from './home-hosted/panel.js'
import { type HealthReads, readRuntime } from './home-hosted/runtime.js'
import { defaultAccountId, resetPanelPassword } from './home-hosted/panel-password.js'
import { readPanelConsole } from './home-hosted/panel-console.js'
import { positionals } from './tools.js'
import { peelDirFlags } from './util/args.js'
import type { AccountLimits } from './home-hosted/account-limits.js'
import { limitRefusal, readAccountLimits } from './home-hosted/account-limits.js'
import { PROGRAM_ACCOUNT_IDS, tokenSlot } from './home-hosted/token.js'
import type { SettingsStore } from './settings.js'
import { bootUnitName } from './util/paths.js'
import type { RunResult } from './util/exec.js'
import { errorMessage } from './util/error.js'
import { failureOutput } from './util/exec.js'
import { suggestName } from './util/suggest.js'
import { BootEntry } from './service/boot-entry.js'
import { PanelCli } from './service/cli.js'
import { PanelConnection } from './service/connection.js'
import { HomeHostedError } from './service/error.js'
import { ENTRY_ID_PATTERN, managedWorkspace, selfEntryId } from './service/facts.js'
import { PanelLifecycle } from './service/lifecycle.js'
import { ManagedEntries } from './service/managed-entries.js'
import type { HomeHostedServiceOptions } from './service/options.js'
import { createForeign, deleteForeign, fileServers, listForeign, updateForeign, workspaceSummaries } from './service/panel-files.js'
import { AgentSkills } from './service/skills.js'
import { PanelUi } from './service/ui.js'

/** What a boot install/uninstall answers with; the one shared shape, re-exported. */
export type { BootInstallResult } from './shared/contracts.js'
export { HomeHostedError } from './service/error.js'
export type { BootLadderLike, HomeHostedServiceOptions } from './service/options.js'

/** How much of the panel console a call reads when it names no count. */
const CONSOLE_DEFAULT_LINES = 50
/** A ceiling, so `lines: 1e9` cannot ask the plugin to read a whole disk into memory. */
const CONSOLE_MAX_LINES = 5000

/** How long a panel inventory stands before the next read re-scans the disk. */
const INSTANCES_CACHE_MS = 10_000

/** This plugin's own package root, used as a search hint for the pinned CLI. */
function pluginRoot(): string | null {
  try {
    return path.dirname(path.dirname(fileURLToPath(import.meta.url)))
  }
  catch {
    return null
  }
}

export class HomeHostedService extends Service {
  /** The last panel inventory, so a model-step assembly never reads the disk. */
  private instanceCache: { at: number, list: InstanceView[] } | null = null

  private readonly cli: PanelCli
  private readonly ui: PanelUi
  private readonly skills: AgentSkills
  private readonly connection: PanelConnection
  private readonly entries: ManagedEntries
  private readonly boot: BootEntry
  private readonly lifecycle: PanelLifecycle

  constructor(ctx: Context, private readonly options: HomeHostedServiceOptions) {
    super(ctx, 'homeHosted')
    this.cli = new PanelCli(options, pluginRoot())
    this.ui = new PanelUi(options, this.cli)
    this.skills = new AgentSkills(options, this.cli)
    this.connection = new PanelConnection(options, this.cli)
    this.entries = new ManagedEntries(options, this.cli, this.connection, () => this.webServer())
    this.boot = new BootEntry(options, this.cli, this.connection)
    this.lifecycle = new PanelLifecycle(options, this.cli, this.connection, this.boot, this.entries)
  }

  // -------------------------------------------------------------------------
  // Panels on this machine
  // -------------------------------------------------------------------------

  /**
   * The panel inventory, cached for a short while: the page polls status and
   * the prompt provider reads it at every assembly. `refresh` (or an expired
   * cache) re-reads the disk.
   */
  async instances(refresh = false): Promise<InstanceView[]> {
    if (refresh || this.instanceCache === null || Date.now() - this.instanceCache.at >= INSTANCES_CACHE_MS)
      return this.measureInstances()
    return this.instanceCache.list
  }

  private refreshQueued = false

  /** Prompt assembly reads only the snapshot. Coalesce stale reads until the next event-loop turn. */
  instancesNow(): InstanceView[] {
    const cache = this.instanceCache
    if (!this.refreshQueued && (!cache || Date.now() - cache.at >= INSTANCES_CACHE_MS)) {
      this.refreshQueued = true
      setImmediate(() => {
        this.refreshQueued = false
        if (this.instanceCache === cache)
          this.measureInstances()
      })
    }
    return cache?.list ?? []
  }

  private measureInstances(): InstanceView[] {
    const now = Date.now()
    try {
      this.instanceCache = {
        at: now,
        list: discoverInstances({
          managedHome: this.options.home,
          extraRoots: this.options.instanceRoots,
          envHome: this.options.envHome === undefined ? process.env.HHOSTED_HOME ?? null : this.options.envHome,
          homeDir: this.options.homeDir,
          hostingEntryId: selfEntryId(),
        }),
      }
    }
    catch {
      // An unreadable machine is an empty inventory, never a failed model step.
      this.instanceCache = { at: now, list: [] }
    }
    return this.instanceCache.list
  }

  // -------------------------------------------------------------------------
  // Acting on another panel
  // -------------------------------------------------------------------------

  /**
   * The state root a call targets: the managed one unless it names another panel
   * discovery reported. A caller-supplied path is never acted on directly, so a
   * stray string cannot become a way to write anywhere on the disk.
   */
  private async targetHome(requested: unknown): Promise<{ home: string, foreign: boolean }> {
    if (requested === undefined || requested === null || requested === '')
      return { home: this.options.home, foreign: false }
    if (typeof requested !== 'string')
      throw new HomeHostedError('a panel target must be a state root path', 'INSTANCE_INVALID')
    if (requested.trim().length === 0)
      return { home: this.options.home, foreign: false }
    const home = canonicalPath(requested)
    if (home === canonicalPath(this.options.home))
      return { home: this.options.home, foreign: false }
    const instances = await this.instances()
    if (!instances.some(instance => instance.home === home && !instance.managed))
      throw new HomeHostedError(`"${requested}" is not a home-hosted panel this machine reports`, 'INSTANCE_UNKNOWN')
    return { home, foreign: true }
  }

  /**
   * How a call reaches another panel. `via` names it; without one the endpoint's
   * least invasive mechanism is used, which is the order the shared list keeps.
   */
  private mechanismFor(endpoint: RpcEndpoint, requested: unknown): ForeignMechanism {
    const allowed = FOREIGN_MECHANISMS[endpoint]
    if (allowed === undefined)
      throw new HomeHostedError(`"${endpoint}" cannot be aimed at another panel`, 'INSTANCE_UNSUPPORTED')
    if (requested === undefined || requested === null)
      return allowed[0] as ForeignMechanism
    if (typeof requested === 'string' && (allowed as readonly string[]).includes(requested))
      return requested as ForeignMechanism
    throw new HomeHostedError(
      `"${String(requested)}" is not a way to reach another panel for ${endpoint}; use one of ${allowed.join(', ')}`,
      'MECHANISM_UNSUPPORTED',
    )
  }

  /**
   * Start, stop or restart one entry through that panel's own CLI: this plugin
   * holds no API token for a panel it does not manage, and a config edit cannot
   * start anything.
   *
   * `restart` stays one command: a stop then a start is not atomic, and could leave the entry down.
   */
  private async lifecycleForeign(home: string, action: 'start' | 'stop' | 'restart', id: string, workspace: string = defaultWorkspace(home)): Promise<{ home: string, workspace: string, id: string, action: string, via: 'cli' }> {
    const result = await this.cli.exec([action, id, '--workspace', workspace, '--home', home], { ...process.env, HHOSTED_HOME: home })
    if (result.code !== 0) {
      const output = failureOutput(result)
      throw new HomeHostedError(output ?? `home-hosted ${action} ${id} exited ${String(result.code)}`, 'CLI_FAILED')
    }
    return { home, workspace, id, action, via: 'cli' }
  }

  // -------------------------------------------------------------------------
  // The harness
  // -------------------------------------------------------------------------

  private webServer(): { port: number | null } {
    const service = this.ctx.get('webServer') as { port?: unknown } | undefined
    const port = typeof service?.port === 'number' ? service.port : null
    return { port }
  }

  // -------------------------------------------------------------------------
  // Panel
  // -------------------------------------------------------------------------

  /** The panel page showing this session's log, where its tokenised URL is. */
  panelLogUrl(): string | null {
    const url = readRuntime(this.options.home)?.url
    if (url === undefined || url.length === 0)
      return null
    // The workspace is part of the URL; the legacy `/logs` path would land on the
    // panel's default workspace, which is not necessarily the managed one.
    return `${url.replace(/\/+$/, '')}/w/${encodeURIComponent(managedWorkspace())}/logs?server=${encodeURIComponent(this.options.defaultEntryId)}`
  }

  /** A start a person asked for, or dsh made, ends with an account to use the panel with. */
  private async thenSharedAccount(start: Promise<PanelControlResult>): Promise<PanelControlResult> {
    const result = await start
    if (result.ok)
      await this.connection.ensureSharedAccount()
    return result
  }

  // -------------------------------------------------------------------------
  // What an agent tool runs
  // -------------------------------------------------------------------------

  /**
   * Run a CLI command for an agent, against this panel. `--home` is added unless the caller named
   * another panel. A tool, not the page, is the caller: the tool asked whatever needed asking.
   */
  async runCli(args: readonly string[], stdin?: string): Promise<RunResult & { cliSource?: CliSource }> {
    const home = this.options.home
    // Only a `--home` of the CLI's own counts, in either spelling; one after `--` is the server's.
    const { home: other, rest } = peelDirFlags(args)
    const named = other !== undefined
    // First, as a global flag: after a `--` it would become the declared server's own argument.
    const words = named ? [...args] : ['--home', home, ...args]
    // The panel's audit log then names dsh. Not on a call that starts the panel: its servers would inherit it.
    const startsPanel = rest[0] === 'up' || (rest[0] === 'restart' && positionals(rest).length === 1)
    const label = startsPanel ? {} : { HHOSTED_CLIENT: CLIENT_LABEL }
    return await this.cli.exec(words, { ...process.env, ...(named ? {} : { HHOSTED_HOME: home }), ...label }, CALL_TIMEOUT_MS, stdin, rest[0] === 'status' ? 4 * 1024 * 1024 : undefined)
  }

  /** What agents may do on a panel (this one, or the one a call names), read afresh each time. */
  agentLimits(named?: string): { limits: AccountLimits, defaultWorkspace: string } {
    const managed = named === undefined || canonicalPath(named) === canonicalPath(this.options.home)
    const home = managed ? this.options.home : named
    const slot = managed ? undefined : tokenSlot(home, this.options.stateDir)
    return { limits: readAccountLimits(home, this.options.stateDir, slot), defaultWorkspace: defaultWorkspace(home) }
  }

  /** The managed panel's state root. */
  panelHome(): string {
    return this.options.home
  }

  /** The entry the running harness is, in the managed workspace: a tool never stops it unasked. */
  harnessEntryId(): string {
    return this.options.defaultEntryId
  }

  /** Discovery only uses existing connections, including on the managed home. */
  async locateServer(home: string, id: string, signal?: AbortSignal) {
    const target = await this.targetHome(home)
    const { limits, defaultWorkspace } = this.agentLimits(target.home)
    if (!limits.known || limitRefusal({ scope: 'read', reads: true }, limits, defaultWorkspace))
      return null
    const client = target.foreign
      ? await this.connection.storedForeignClient(target.home)
      : await this.connection.tryClient()
    return client === null || signal?.aborted ? null : await client.findServer(id, limits.workspaces, signal)
  }

  /** One call on the managed panel's `/api`, with the credential this plugin holds. */
  async apiRequest(method: string, apiPath: string, body?: unknown): Promise<unknown> {
    return await (await this.connection.requireClient()).raw(method, apiPath, body)
  }

  // -------------------------------------------------------------------------
  // Repairs at plugin start
  // -------------------------------------------------------------------------

  /**
   * Re-assert an entry that is already installed: a node or CLI upgrade moves the
   * paths a unit was written with, and the fix is to rewrite it.
   *
   * Never installs one that is not there. Installing is a deliberate act — it can
   * need root and it makes this machine start something at boot — so it happens on
   * an explicit click or an approved tool call, not as a side effect of startup.
   */
  async reconcile(): Promise<void> {
    // Desktop boots its own profile, so there is no harness entry to put back or
    // re-point. The panel's own autostart is a separate thing and still applies.
    if (this.options.surface === 'desktop') {
      await this.boot.repairBootEntry()
      await this.boot.migrateBootEntryName()
      return
    }
    // A managed entry that someone deleted (by mistake, from the panel or by hand)
    // stays "managed" in settings with nothing to manage, which is the state the
    // page reports as a missing entry. Recreate it — the toggle is the intent.
    await this.entries.ensureManagedEntry()
    await this.entries.repairManagedCommand()
    await this.boot.repairBootEntry()
    await this.boot.migrateBootEntryName()
  }

  // -------------------------------------------------------------------------
  // Status
  // -------------------------------------------------------------------------

  async status(refresh = false): Promise<HomeHostedStatus> {
    // A person pressing Refresh wants the panel asked now, not what it said a while ago.
    if (refresh)
      this.connection.askRefusedAgain()
    // Resolve the client first: the credential it proves decides which write path is
    // available, and the page should see the state after that, not before. A
    // failure here is not a failed read — the page polls this, and a mistyped
    // `homeHostedCommand` must degrade to the config file rather than blank it.
    const reads: HealthReads = new Map()
    let client: PanelClient | null = null
    let clientError: string | null = null
    try {
      client = await this.connection.tryClient(reads)
    }
    catch (error) {
      clientError = errorMessage(error)
    }
    const panel = await this.connection.panelStatus(reads)
    const { resolution, launcher, launcherVersion } = await this.cli.resolve()
    const cliDetail = resolution.status.detail
    const panelVersion = panel.version
    const cli = {
      ...resolution.status,
      launcherPath: launcher,
      launcherVersion,
      // A panel left running from an older install is the usual reason to see
      // two versions on this page; say so instead of leaving it ambiguous.
      detail: panelVersion !== null && resolution.status.version !== null && panelVersion !== resolution.status.version
        ? `${cliDetail}; the running panel is ${panelVersion}`
        : cliDetail,
    }
    // Finish repairs first so the list and managed entry describe the same generation.
    await this.entries.ensureManagedEntry(reads)
    await this.entries.repairManagedCommand(reads)
    let managedCount: number | undefined
    let servers: ServerEntryView[] = []
    let lastError: string | null = null
    if (client !== null) {
      try {
        servers = await client.listServers(managedWorkspace())
      }
      catch (error) {
        lastError = errorMessage(error)
      }
    }
    if (client === null || lastError !== null) {
      if (panel.reachable)
        lastError ??= clientError ?? panel.detail
      const { servers: views, file } = fileServers(this.options.home, managedWorkspace())
      servers = views
      managedCount = views.length
      lastError ??= file.error
      // Report schema drift here without hiding entries on other panels.
      lastError ??= schemaRefusal(file.raw?.meta, `servers.config.json in ${managedWorkspace()}`, !file.exists)
    }

    return {
      defaultEntryId: this.options.defaultEntryId,
      // Reported, never re-run: a status read must not be able to start anything.
      ...(this.lifecycle.startupStart() === null ? {} : { startupStart: this.lifecycle.startupStart() }),
      lanAddress: detectLanAddress(),
      surface: this.options.surface ?? 'web',
      workspace: managedWorkspace(),
      workspaces: await workspaceSummaries(this.options.home, client, { managedCount }).catch(() => []),
      legacyRoot: isLegacyRoot(this.options.home),
      panel,
      panelRoot: this.options.home,
      panelRootSource: this.options.panelHomeSource ?? 'instance',
      bootUnitName: bootUnitName(this.options.stateDir),
      instances: await this.instances(refresh),
      boot: await this.boot.bootStatus(),
      entries: this.entries.describeEntries(new Map(servers.map(view => [view.id, { view, config: view.config }]))),
      servers,
      settings: this.options.settings.get(),
      cli,
      lastError,
    }
  }

  // -------------------------------------------------------------------------
  // What the tools, the plugin entry and the page reach by name
  // -------------------------------------------------------------------------

  uiManage(...args: Parameters<PanelUi['uiManage']>): Promise<UiResult> {
    return this.ui.uiManage(...args)
  }

  skillsManage(action: SkillsAction): Promise<SkillsResult> {
    return this.skills.skillsManage(action)
  }

  ensureDshSkill(): Promise<void> {
    return this.skills.ensureDshSkill()
  }

  installGlobalCli(): Promise<PanelControlResult & { output?: string }> {
    return this.cli.installGlobalCli()
  }

  panelStatus(): Promise<PanelStatus> {
    return this.connection.panelStatus()
  }

  ensureSharedAccount(): Promise<void> {
    return this.connection.ensureSharedAccount()
  }

  async reclaimPanelToken(): Promise<HomeHostedStatus> {
    await this.connection.reclaimPanelToken()
    return await this.status()
  }

  bootStatus(mechanism?: BootMechanism): Promise<BootStatus> {
    return this.boot.bootStatus(mechanism)
  }

  installBoot(mechanism?: BootMechanism): Promise<{ result: BootInstallResult, status: BootStatus }> {
    return this.boot.installBoot(mechanism)
  }

  uninstallBoot(mechanism?: BootMechanism): Promise<{ result: BootInstallResult, status: BootStatus }> {
    return this.boot.uninstallBoot(mechanism)
  }

  startPanelNow(): Promise<PanelControlResult> {
    return this.lifecycle.startPanelNow()
  }

  stopPanelNow(): Promise<PanelControlResult> {
    return this.lifecycle.stopPanelNow()
  }

  startPanelWithDsh(): Promise<PanelControlResult> {
    return this.lifecycle.startPanelWithDsh()
  }

  takeoverPanel(force = false): Promise<PanelControlResult> {
    return this.lifecycle.takeoverPanel(force)
  }

  startupStart(): string | null {
    return this.lifecycle.startupStart()
  }

  // -------------------------------------------------------------------------
  // Endpoint dispatch
  // -------------------------------------------------------------------------

  /**
   * Which workspace an endpoint call acts on. A caller may name any workspace the
   * panel serves; omitted means the one this plugin manages, which for another
   * panel is its default.
   */
  private callWorkspace(input: Record<string, unknown>, home: string, foreign: boolean): string {
    const named = typeof input.workspace === 'string' ? input.workspace.trim() : ''
    if (named.length > 0) {
      if (!isWorkspaceId(named))
        throw new HomeHostedError(`"${named}" is not a workspace id (expected ^[a-z0-9][a-z0-9_-]*$)`, 'INVALID_WORKSPACE')
      return named
    }
    return foreign ? defaultWorkspace(home) : managedWorkspace()
  }

  /**
   * A mechanism a caller named, or `undefined` for "let the host choose".
   *
   * An unknown one is refused by name: the ladder would only say no mechanism is available.
   */
  private mechanismArg(requested: unknown): BootMechanism | undefined {
    if (requested === undefined || requested === null || requested === '')
      return undefined
    if (!isBootMechanismName(requested)) {
      const known = BOOT_MECHANISM_NAMES.join(', ')
      throw new HomeHostedError(
        `${JSON.stringify(requested)} is not a boot mechanism; one of ${known} — omit it to let the host choose`,
        'INVALID_MECHANISM',
      )
    }
    return requested
  }

  async call(endpoint: RpcEndpoint, payload: unknown): Promise<unknown> {
    const input = (payload ?? {}) as Record<string, unknown>
    // A target names a panel; an endpoint with no way to reach another one must
    // refuse it rather than quietly act somewhere else.
    if (typeof input.home === 'string' && input.home.trim().length > 0 && FOREIGN_MECHANISMS[endpoint] === undefined) {
      throw new HomeHostedError(
        `"${endpoint}" is about the panel this plugin manages and cannot be aimed at another one`,
        'INSTANCE_UNSUPPORTED',
      )
    }
    switch (endpoint) {
      case 'status':
        return await this.status(input.refresh === true)

      case 'settings.update': {
        const patch = (input.patch ?? {}) as Parameters<SettingsStore['update']>[0]
        this.options.settings.update(patch)
        if (patch.dshSkill !== undefined)
          await this.skills.skillSync
        return await this.status()
      }

      case 'workspaces.list': {
        const target = await this.targetHome(input.home)
        if (target.foreign) {
          this.mechanismFor(endpoint, input.via)
          return await workspaceSummaries(target.home, input.via === 'file' ? null : await this.connection.storedForeignClient(target.home), { foreign: true })
        }
        return await workspaceSummaries(target.home, await this.connection.tryClient().catch(() => null))
      }

      case 'servers.list': {
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign) {
          // A panel that is not answering is still a readable config: the page's
          // degraded view must not turn into an empty list.
          const client = await this.connection.tryClient()
          return client === null ? fileServers(target.home, workspace).servers : await client.listServers(workspace)
        }
        const via = this.mechanismFor('servers.list', input.via)
        // A read never mints a credential: it uses one this plugin already holds
        // for that panel, and otherwise reads the config file it can always read.
        if (via === 'api')
          return await (await this.connection.foreignClient(target.home)).listServers(workspace)
        const client = input.via === undefined ? await this.connection.storedForeignClient(target.home) : null
        if (client !== null) {
          // The requested GET proves the token. Preserve diagnostics for an invalid workspace.
          try {
            return await client.listServers(workspace)
          }
          catch (error) {
            if (error instanceof PanelError && error.status !== null && error.status < 500
              && error.status !== 401 && error.status !== 403 && error.code !== 'AUTH_REQUIRED')
              throw error
          }
        }
        return listForeign(target.home, workspace)
      }

      case 'servers.get':
        return await (await this.connection.requireClient()).getServer(String(input.id), this.callWorkspace(input, this.options.home, false))

      case 'servers.create': {
        const entry = input.entry as ServerEntry
        if (typeof entry?.id !== 'string' || !ENTRY_ID_PATTERN.test(entry.id))
          throw new HomeHostedError('a server entry needs an id matching ^[a-z0-9][a-z0-9_-]*$', 'INVALID_ID')
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign)
          return await (await this.connection.requireClient()).createServer(entry, workspace)
        return this.mechanismFor('servers.create', input.via) === 'api'
          ? await (await this.connection.foreignClient(target.home)).createServer(entry, workspace)
          : createForeign(target.home, entry, workspace)
      }

      case 'servers.update': {
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const patch = (input.patch ?? {}) as ServerEntryPatch
        // Refused before either path runs, so the API and the file give the same answer.
        const refusal = nullGroupRefusal(patch as Record<string, unknown>, SERVER_MERGE_KEYS)
        if (refusal !== null)
          throw new HomeHostedError(refusal, 'INVALID_PATCH')
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign)
          return await (await this.connection.requireClient()).updateServer(id, patch, workspace)
        return this.mechanismFor('servers.update', input.via) === 'api'
          ? await (await this.connection.foreignClient(target.home)).updateServer(id, patch, workspace)
          : updateForeign(target.home, id, patch, workspace)
      }

      case 'servers.delete': {
        const id = String(input.id)
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          return this.mechanismFor('servers.delete', input.via) === 'api'
            ? await (await this.connection.foreignClient(target.home)).deleteServer(id, workspace).then(() => ({ id, workspace, home: target.home, via: 'api' as const }))
            : deleteForeign(target.home, id, workspace)
        }
        if (id === selfEntryId()) {
          throw new HomeHostedError(
            `"${id}" is the entry this very process runs as, and deleting it stops this session; `
            + 'pause it (autostart off) or restore it instead',
            'SELF_ENTRY',
          )
        }
        await (await this.connection.requireClient()).deleteServer(id, workspace)
        return { id, workspace }
      }

      case 'servers.start':
      case 'servers.stop':
      case 'servers.restart': {
        const action = endpoint === 'servers.start' ? 'start' : endpoint === 'servers.stop' ? 'stop' : 'restart'
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          if (this.mechanismFor(endpoint, input.via) === 'api') {
            await (await this.connection.foreignClient(target.home)).lifecycle(id, action, workspace)
            return { home: target.home, workspace, id, action, via: 'api' }
          }
          return await this.lifecycleForeign(target.home, action, id, workspace)
        }
        if (action === 'restart' && input.handoff === true)
          return await this.entries.handoffDsh(id, workspace)
        await (await this.connection.requireClient()).lifecycle(id, action, workspace)
        return await this.entries.entriesStatus()
      }

      case 'servers.freePort':
        return await (await this.connection.requireClient()).freePort(String(input.id), this.callWorkspace(input, this.options.home, false))

      case 'entries.apply': {
        const intents = Array.isArray(input.intents) ? input.intents as EntryIntent[] : []
        return await this.entries.applyIntents(intents)
      }

      case 'entries.remove':
        return await this.entries.removeManagedEntry(String(input.id))

      case 'entries.restore':
        return await this.entries.restoreEntry(String(input.id))

      case 'ui.manage': {
        const target = await this.targetHome(input.home)
        if (target.foreign)
          this.mechanismFor('ui.manage', input.via)
        return await this.ui.uiManage(
          input.action as UiAction,
          {
            file: typeof input.file === 'string' ? input.file : undefined,
            asset: typeof input.asset === 'string' ? input.asset : undefined,
            repo: typeof input.repo === 'string' ? input.repo : undefined,
            tag: typeof input.tag === 'string' ? input.tag : undefined,
          },
          target.foreign ? target.home : undefined,
        )
      }

      case 'boot.install':
        return await this.boot.installBoot(this.mechanismArg(input.mechanism))

      case 'boot.uninstall':
        return await this.boot.uninstallBoot(this.mechanismArg(input.mechanism))

      case 'boot.verify':
        return await this.boot.bootStatus()

      case 'panel.start':
        return await this.thenSharedAccount(this.lifecycle.startPanelNow())

      case 'panel.stop':
        return await this.lifecycle.stopPanelForUser()

      case 'panel.takeover':
        return await this.thenSharedAccount(this.lifecycle.takeoverPanel(input.force === true))

      case 'panel.portHolders':
        return await this.lifecycle.portHoldersNow(typeof input.port === 'number' ? input.port : undefined)

      case 'panel.claimPort':
        return await this.lifecycle.claimPortNow(typeof input.port === 'number' ? input.port : undefined)

      case 'panel.reclaimToken':
        return await this.reclaimPanelToken()

      /**
       * The locked-out recovery path; returns the new secret once. The account is always named, for
       * the reason in `home-hosted/panel-password.ts`.
       */
      case 'panel.resetPassword': {
        const reset = await resetPanelPassword({
          home: this.options.home,
          accountId: defaultAccountId(this.options.home, PROGRAM_ACCOUNT_IDS),
          exec: async (args, env) => await this.cli.exec(args, env),
        })
        if (!reset.ok)
          throw new HomeHostedError(reset.detail, 'PASSWORD_NOT_RESET')
        return { ok: true, password: reset.password, detail: reset.detail }
      }

      case 'panel.console': {
        const requested = typeof input.lines === 'number' ? input.lines : Number.NaN
        const lines = Number.isFinite(requested)
          ? Math.min(Math.max(Math.trunc(requested), 0), CONSOLE_MAX_LINES)
          : CONSOLE_DEFAULT_LINES
        return readPanelConsole(this.options.home, { lines })
      }

      case 'skills.manage': {
        const action = input.action
        if (action !== 'status' && action !== 'install' && action !== 'uninstall')
          throw new HomeHostedError('skills.manage takes action status, install or uninstall', 'BAD_REQUEST')
        return await this.skills.skillsManage(action)
      }

      case 'cli.installGlobal':
        return await this.cli.installGlobalCli()

      default: {
        const suggestion = suggestName(String(endpoint), RPC_ENDPOINT_NAMES)
        throw new HomeHostedError(`unknown endpoint "${String(endpoint)}"${suggestion === null ? '' : `; did you mean "${suggestion}"?`}`, 'UNKNOWN_ENDPOINT')
      }
    }
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    homeHosted: HomeHostedService
  }
}

/** Match the panel's interface order. A failed lookup must not break the settings page. */
export function detectLanAddress(): string | null {
  try {
    for (const entries of Object.values(os.networkInterfaces())) {
      const ipv4 = entries?.find(entry => entry.family === 'IPv4' && !entry.internal)
      if (ipv4) return ipv4.address
    }
  }
  catch {
    // Some restricted environments cannot list interfaces.
  }
  return null
}
