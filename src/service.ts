/**
 * The one implementation behind both surfaces: the browser page and the agent
 * tools call the same endpoints, so they cannot drift apart.
 *
 * Writes prefer the panel API (the store ignores its own writes, so nothing is
 * restarted behind the user's back) and fall back to an atomic config-file write
 * only when the panel is not answering.
 */
import { Service, type Context } from '@deepseek-ai/cordis'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import type { BootInstallResult, BootMechanism, BootStatus, DshSurface, EntryIntent, ForeignMechanism, HomeHostedStatus, InstanceView, ManagedEntryStatus, PanelControlResult, PanelStatus, RpcEndpoint, ServerEntry, ServerEntryPatch, ServerEntryView, UiAction, UiResult, SkillsAction, SkillsResult, SkillTargetView, WorkspaceSummary } from './shared/contracts.js'
import { BOOT_MECHANISM_NAMES, FOREIGN_MECHANISMS, isBootMechanismName, isOnPortConflict, isRecord, isWorkspaceId, ON_PORT_CONFLICT_POLICIES, RPC_ENDPOINT_NAMES } from './shared/contracts.js'
import type { BootActivation, BootControlResult, BootSpec } from './boot/types.js'
import type { ActivationPlan } from './home-hosted/panel-control.js'
import { createBootLadder } from './boot/index.js'
import { accountOf } from './boot/index.js'
import { isInstalledState } from './boot/common.js'
import type { AccountInput, PasswdEntry } from './boot/index.js'
import { findEntry, nullGroupRefusal, patchEntry, readConfig, readGlobalSettings, removeEntry as removeConfigEntry, schemaRefusal, setControl, SERVER_MERGE_KEYS, upsertEntry, writeConfig } from './home-hosted/config-file.js'
import { DEFAULT_WORKSPACE, defaultWorkspace, hhDir, installedUiRecordFile, isLegacyRoot, readWorkspaces, serversFile } from './home-hosted/layout.js'
import type { ConfigReadResult, RawConfig } from './home-hosted/config-file.js'
import { buildDshEntry, detectProfile, launcherRepair, needsLauncherRepair, resolveDshLaunch } from './home-hosted/dsh-entry.js'
import type { DshLaunch } from './home-hosted/dsh-entry.js'
import { canonicalPath, discoverInstances } from './home-hosted/instances.js'
import { defaultIntent, isCreatedEntry, ownedDrift, ownedPatch, restorePatch, snapshotOwned } from './home-hosted/entries.js'
import { buildHomeHostedBootSpec, homeHostedEnv, LEGACY_BOOT_UNIT_NAME } from './home-hosted/launch.js'
import type { CliResolution } from './home-hosted/resolve.js'
import { EXPECTED_RANGE, MIN_SUPPORTED_VERSION, resolveCli } from './home-hosted/resolve.js'
import { preflightLauncher, writeLauncher } from './home-hosted/launcher.js'
import type { PanelControlDeps } from './home-hosted/panel-control.js'
import { claimPort, portHolders } from './home-hosted/port.js'
import type { PortHolder } from './home-hosted/port.js'
import { activationLogPath, installGlobal, spawnActivation, spawnDetached, spawnTakeover, startPanel as startPanelProcess, stopPanel as stopPanelProcess } from './home-hosted/panel-control.js'
import { launchArgv, NO_INTERPRETER_DETAIL, nodeInterpreter } from './home-hosted/node-interpreter.js'
import { readSkillTarget, skillTargets } from './home-hosted/agent-skill-state.js'
import type { NodeInterpreterSource } from './home-hosted/node-interpreter.js'
import { CLIENT_LABEL, PanelClient, PanelError, probeToken } from './home-hosted/panel.js'
import type { TokenProbe } from './home-hosted/panel.js'
import { answersForHome, credentialOrigin, type PanelRuntime, readRuntime, probePanel, pidAlive } from './home-hosted/runtime.js'
import { firstRunPassword } from './home-hosted/first-run-password.js'
import { defaultAccountId, resetPanelPassword } from './home-hosted/panel-password.js'
import { readPanelConsole } from './home-hosted/panel-console.js'
import { positionals } from './tools.js'
import { peelDirFlags } from './util/args.js'
import type { AccountLimits } from './home-hosted/account-limits.js'
import { readAccountLimits } from './home-hosted/account-limits.js'
import type { SharedAccountResult } from './home-hosted/token.js'
import { accountStamp, forgetStoredToken, heldTokens, mayCreateUnasked, mayWriteEntries, PROGRAM_ACCOUNT_IDS, rememberShared, setUpSharedAccount, sharedAccount, tokenSlot } from './home-hosted/token.js'
import type { SettingsStore } from './settings.js'
import { bootUnitName, dshHome } from './util/paths.js'
import type { RunResult } from './util/exec.js'
import { failureOutput, run } from './util/exec.js'
import { suggestName } from './util/suggest.js'
import { readJson, writeJsonAtomic } from './util/fsx.js'

const ENTRY_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/

/** A token probe is an auxiliary fact, not a user action: never let it stall a poll. */
const TOKEN_PROBE_TIMEOUT_MS = 3000

/** How much of the panel console a call reads when it names no count. */
const CONSOLE_DEFAULT_LINES = 50
/** A ceiling, so `lines: 1e9` cannot ask the plugin to read a whole disk into memory. */
const CONSOLE_MAX_LINES = 5000

/** How often a deleted managed entry may be put back from the status read. */
const ENTRY_RECOVERY_INTERVAL_MS = 30_000

/** How long a panel inventory stands before the next read re-scans the disk. */
const INSTANCES_CACHE_MS = 10_000

/** Ceiling on the `/healthz` poll after an entry start — not the time a start takes. */
const PANEL_CONTROL_WAIT_MS = 20_000
/**
 * Shorter: `systemctl stop` already blocked until the unit was down, and the panel
 * clears `run.json` first when shutting down, so this usually returns at once.
 */
const PANEL_STOP_WAIT_MS = 5_000
/** Between two `/healthz` probes while waiting. */
const PANEL_CONTROL_POLL_MS = 250
/** Twice systemd's 90 s `TimeoutStopUSec`, so the `systemctl` client is not killed mid-stop. */
const PANEL_CONTROL_STEP_TIMEOUT_MS = 180_000

/** This plugin's own package root, used as a search hint for the pinned CLI. */
function pluginRoot(): string | null {
  try {
    return path.dirname(path.dirname(fileURLToPath(import.meta.url)))
  }
  catch {
    return null
  }
}

/** What a boot install/uninstall answers with; the one shared shape, re-exported. */
export type { BootInstallResult } from './shared/contracts.js'

/** The subset of the boot ladder this service uses. */
export interface BootLadderLike {
  status: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootStatus>
  install: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootInstallResult>
  uninstall: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootInstallResult>
  activate: (spec: BootSpec, mechanism?: BootMechanism, from?: BootMechanism | null) => Promise<BootActivation | null>
  control: (spec: BootSpec, action: 'start' | 'stop', mechanism?: BootMechanism | null) => Promise<BootControlResult | null>
}

/**
 * Why no boot artifact could be built.
 *
 * `cli` and `node` are different statements about the machine, with different
 * remedies, so they are kept apart: reporting a missing node as "no home-hosted CLI
 * is available" would be false about a machine whose CLI resolved fine.
 */
interface BootArtifactFailure {
  reason: 'cli' | 'node'
  detail: string
}

/** A spec a provider can write, or the reason there is none. */
type BootArtifact = { spec: BootSpec } | { failure: BootArtifactFailure }

export class HomeHostedError extends Error {
  constructor(message: string, readonly code: string) {
    super(message)
    this.name = 'HomeHostedError'
  }
}

function foreignView(entry: ServerEntry, workspace: string): ServerEntryView {
  return { id: entry.id, workspace, status: 'unknown', pid: null, url: null, config: entry }
}

export interface HomeHostedServiceOptions {
  home: string
  /** How that root was chosen: an env var, the person's setting, an adopted legacy panel, or this instance's own. */
  panelHomeSource?: 'env' | 'setting' | 'legacy' | 'instance'
  /** Test seam: DeepSeek Harness's home (`$DSH_HOME`), where its skills root lives. */
  dshHome?: string
  stateDir: string
  homeHostedCommand?: string
  defaultEntryId: string
  /**
   * The dsh surface this host runs in. Desktop boots its reserved profile
   * itself, so the harness is never one of the panel's entries there.
   */
  surface?: DshSurface
  /** Other home-hosted state roots to report as panels; discovery finds the rest. */
  instanceRoots?: readonly string[]
  /** Test seam: this process's `$HHOSTED_HOME`; defaults to the environment. */
  envHome?: string | null
  /** Test seam: where `~/.home-hosted*` siblings are looked for; defaults to the user's home. */
  homeDir?: string
  settings: SettingsStore
  /** Test seam: run the home-hosted CLI without spawning it. */
  execCli?: (args: string[], env: Record<string, string | undefined>) => Promise<RunResult>
  /**
   * Test seam: the version the generated launcher answers, without running it.
   *
   * `preflightLauncher` spawns the real CLI, which loads the whole panel graph (~500 ms)
   * just to print a version — so a test that stubs `execCli` still paid for it, once per
   * `status()`. The preflight asks a real question (does the launcher the boot entry runs
   * actually work?), so production keeps running it; tests answer it directly.
   */
  preflight?: (stateDir: string) => Promise<string | null>
  /** Test seam: install the pinned CLI globally without spawning a package manager. */
  installGlobal?: (range: string) => Promise<{ ok: boolean, detail: string, output: string }>
  /** Test seam: supply the boot ladder instead of probing the real OS. */
  createLadder?: () => BootLadderLike
  /** Test seam: run an autostart entry's own start/stop step without spawning it. */
  execControl?: (argv: string[]) => Promise<RunResult>
  /** Test seam: how long a mechanism's start/stop is watched for, instead of 20 s. */
  controlWaitMs?: number
  /** Test seam: hand the panel to an autostart entry without spawning a helper. */
  spawnActivation?: (stateDir: string, plan: ActivationPlan) => PanelControlResult | Promise<PanelControlResult>
  /** The project the managed `dsh` row belongs to; defaults to this process's cwd. */
  projectDir?: string
  /** Test seam: resolve the running harness instead of reading this process. */
  resolveDsh?: (options: { dshHome: string, stateDir: string, projectDir?: string | null }) => Promise<DshLaunch | null>
  /** Test seam: the environment account resolution reads; defaults to this process's. */
  env?: Readonly<Record<string, string | undefined>>
  /** Test seam: this process's uid; defaults to `process.getuid()`. */
  uid?: number | null
  /** Test seam: the user database to resolve the entry's account against. */
  passwd?: readonly PasswdEntry[]
  /**
   * Test seam: the node that runs a JavaScript file, instead of resolving this
   * process's own. See `home-hosted/node-interpreter.ts`.
   */
  nodeInterpreter?: NodeInterpreterSource
  /** Test seam: the platform a boot artifact is generated for; defaults to this process's. */
  bootPlatform?: NodeJS.Platform
}

function samePanel(a: PanelRuntime, b: PanelRuntime): boolean {
  return a.url === b.url && a.pid === b.pid && a.startedAt === b.startedAt
}

interface CachedClient {
  runtime: PanelRuntime
  token: string
  client: PanelClient
  until: number
}

interface LiveEntry {
  view: ServerEntryView
  config: ServerEntry
}

export class HomeHostedService extends Service {
  private clientCache: CachedClient | null = null
  /** The last token this service proved against a panel, so a poll does not re-probe it. */
  private readonly refusals = new Map<string, { runtime: PanelRuntime, stamp: string, times: number, until: number }>()
  private tokenProof: { runtime: PanelRuntime, token: string, until: number } | null = null
  private tokenDetail = ''
  /** When a missing managed entry was last put back, so a poll cannot become a write loop. */
  private entryRecoveryAt = 0
  /** When a managed row was last re-pointed at the pinned dsh, for the same reason. */
  private commandRepairAt = 0
  /** The last panel inventory, so a model-step assembly never reads the disk. */
  private instanceCache: { at: number, list: InstanceView[] } | null = null
  /**
   * Set when the person stops the panel in this session.
   *
   * Startup-with-dsh must not resurrect a panel somebody deliberately stopped: a panel that
   * comes back by itself after Stop is exactly what makes an automatic behaviour untrustworthy,
   * and the fix is not a shorter delay but remembering the intent. Deliberately in memory only —
   * a fresh dsh start is a fresh decision.
   */
  private panelStoppedByUser = false
  /** What the last automatic start did, for the page to report without re-running it. */
  private startupStartDetail: string | null = null
  private readonly snapshotsFile: string

  constructor(ctx: Context, private readonly options: HomeHostedServiceOptions) {
    super(ctx, 'homeHosted')
    this.snapshotsFile = path.join(options.stateDir, 'snapshots.json')
  }

  private projectDir(): string {
    return this.options.projectDir ?? process.cwd()
  }

  /**
   * The workspace this plugin manages. Fixed to the panel's own default: one
   * workspace is what its intent (reconcile, the harness entry, snapshots) is
   * about, and a setting for it bought nothing but a way to write into the wrong
   * one. Every other workspace is still reachable per call.
   */
  private managedWorkspace(): string {
    return DEFAULT_WORKSPACE
  }

  private async resolveDsh(dshHome: string, projectDir: string | null = this.projectDir()): Promise<DshLaunch | null> {
    return await (this.options.resolveDsh ?? (options => resolveDshLaunch(options)))({
      dshHome,
      stateDir: this.options.stateDir,
      projectDir,
    })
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

  /**
   * The inventory for a caller that cannot await — a prompt provider runs
   * synchronously before a model step. Discovery is synchronous too, so this
   * re-measures a stale cache in place and never blocks the step.
   */
  instancesNow(): InstanceView[] {
    if (this.instanceCache !== null && Date.now() - this.instanceCache.at < INSTANCES_CACHE_MS)
      return this.instanceCache.list
    return this.measureInstances()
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
          hostingEntryId: this.selfEntryId(),
        }),
      }
    }
    catch {
      // An unreadable machine is an empty inventory, never a failed model step.
      this.instanceCache = { at: now, list: [] }
    }
    return this.instanceCache.list
  }

  /** The inventory as last measured, without touching the disk. */
  instancesSnapshot(): InstanceView[] {
    return this.instanceCache?.list ?? []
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
   * The first credential held for a panel that it accepts. It never makes one: a poll reaches this.
   * `probe` is what the panel said when none was accepted, or `null` when none is held.
   */
  private async acceptedToken(home: string, runtime: PanelRuntime, slot?: string, timeoutMs = 5000): Promise<{ token: string | null, probe: TokenProbe | null }> {
    rememberShared(home, this.options.stateDir)
    const held = heldTokens(home, this.options.stateDir, slot)
    if (held.length === 0)
      return { token: null, probe: null }
    if (!(await answersForHome(home, runtime)))
      return { token: null, probe: 'unreachable' }
    let refused = false
    let probe: TokenProbe | null = null
    for (const token of held) {
      const proven = this.tokenProven(runtime, token)
      const answer = proven
        ? 'ok'
        : this.tokenRefused(home, runtime, token) ? 'refused' : await probeToken(credentialOrigin(runtime), token, timeoutMs)
      if (answer === 'ok') {
        // The shared account took over from the one an earlier release minted.
        if (refused)
          forgetStoredToken(this.options.stateDir, slot)
        // Only the panel's own answer counts as proof, or a poll would extend an old one for ever.
        if (!proven)
          this.proveToken(runtime, token)
        return { token, probe: answer }
      }
      if (answer === 'refused') {
        refused = true
        this.refuseToken(home, runtime, token)
      }
      // One that could not be asked leaves the answer open, whatever another was told.
      probe = probe === 'unreachable' ? probe : answer
    }
    return { token: null, probe }
  }

  /** A client that reports a refusal back, so the proof and the cached client go with it. */
  private clientFor(home: string, runtime: PanelRuntime, token: string, options: { workspace?: string, timeoutMs?: number } = {}): PanelClient {
    return new PanelClient({
      baseUrl: credentialOrigin(runtime),
      token,
      ...options,
      onRefused: () => this.refuseToken(home, runtime, token),
    })
  }

  /** An automatic read uses a credential already held for that panel, and never makes one. */
  private async storedForeignClient(home: string): Promise<PanelClient | null> {
    const runtime = readRuntime(home)
    if (!runtime?.url)
      return null
    const slot = tokenSlot(home)
    const held = heldTokens(home, this.options.stateDir, slot)
    // One credential needs no separate proof: the read itself is one.
    const only = held.length === 1 && !this.tokenRefused(home, runtime, held[0]!) && await answersForHome(home, runtime) ? held[0]! : null
    const token = held.length > 1 ? (await this.acceptedToken(home, runtime, slot)).token : only
    return token === null ? null : this.clientFor(home, runtime, token, { timeoutMs: 5000 })
  }

  /**
   * A client for another panel, because the caller chose its API: that panel's shared account, created
   * when there is none. One that exists with a secret nobody here holds is left alone, since replacing
   * it would cut off whatever does.
   */
  private async foreignClient(home: string): Promise<PanelClient> {
    const runtime = readRuntime(home)
    if (runtime === null || runtime.url.length === 0 || !(await answersForHome(home, runtime)))
      throw new HomeHostedError(`no panel is running at ${home}, so its API cannot be used`, 'PANEL_UNAVAILABLE')
    const accepted = await this.acceptedToken(home, runtime, tokenSlot(home))
    if (accepted.probe === 'unreachable')
      throw new HomeHostedError(`the panel at ${home} did not say whether it accepts this credential`, 'PANEL_UNAVAILABLE')
    let { token } = accepted
    if (token === null) {
      const shared = await this.setUpShared(home, false)
      if (shared.token === null)
        throw new HomeHostedError(shared.detail, 'TOKEN_UNAVAILABLE')
      if (this.tokenRefused(home, runtime, shared.token))
        throw new HomeHostedError(`the panel at ${home} refuses its shared account's credential; try again in a few minutes`, 'TOKEN_UNAVAILABLE')
      token = shared.token
    }
    return this.clientFor(home, runtime, token, { workspace: this.managedWorkspace() })
  }

  /**
   * Another panel's own entries. Its managed workspace is not knowable from here,
   * so its default one is read and written.
   */
  private readForeignConfig(home: string, workspace: string = defaultWorkspace(home)): RawConfig {
    const read = readConfig(home, workspace)
    if (read.error !== null || read.raw === null)
      throw new HomeHostedError(read.error ?? `no servers config in ${home}`, 'CONFIG_UNREADABLE')
    return read.raw
  }

  /**
   * Every workspace a panel serves, with counts. The running panel answers with
   * live numbers; otherwise the registry plus each workspace's config file is
   * enough to name them and count their entries.
   */
  private async workspaceSummaries(home: string, client: PanelClient | null, managedCount?: number): Promise<WorkspaceSummary[]> {
    try {
      if (client !== null) {
        const live = await client.listWorkspaces()
        return live.map(entry => ({ id: entry.id, label: entry.label, servers: entry.serverCount, running: entry.runningCount, source: 'api' as const }))
      }
    }
    catch {
      // The files remain the best available truth.
    }
    const registry = readWorkspaces(home)
    return registry.workspaces.map(entry => ({
      id: entry.id,
      label: entry.label,
      servers: managedCount !== undefined && entry.id === this.managedWorkspace()
        ? managedCount
        : (readConfig(home, entry.id).raw?.servers ?? []).length,
      running: 0,
      source: 'file',
    }))
  }

  /** Another panel's entries as its config holds them: live status needs its API token. */
  private listForeign(home: string, workspace: string = defaultWorkspace(home)): ServerEntryView[] {
    return (this.readForeignConfig(home, workspace).servers ?? []).map(entry => foreignView(entry, workspace))
  }

  /**
   * A workspace's entries read from disk, for when no panel client is available.
   * The page shows them with `status: 'unknown'`, which is the truth: nothing is
   * supervising them from this process's point of view.
   */
  private fileServers(home: string, workspace: string): { servers: ServerEntryView[], file: ConfigReadResult } {
    const read = readConfig(home, workspace)
    return {
      servers: (read.raw?.servers ?? []).map(entry => foreignView(entry, workspace)),
      file: read,
    }
  }

  private createForeign(home: string, entry: ServerEntry, workspace: string = defaultWorkspace(home)): ServerEntryView {
    const raw = this.readForeignConfig(home, workspace)
    if (findEntry(raw, entry.id) !== null)
      throw new HomeHostedError(`"${entry.id}" already exists in ${serversFile(home, workspace)}`, 'DUPLICATE_SERVER')
    // The same two-phase add the managed path uses: that panel's watcher starts a
    // newly added `autostart` entry at once, while a changed definition is only
    // applied at that entry's next start.
    writeConfig(home, upsertEntry(raw, { ...entry, autostart: false }), this.writtenBy(home), workspace)
    const added = this.readForeignConfig(home, workspace)
    writeConfig(home, patchEntry(added, entry.id, { autostart: entry.autostart === true }), this.writtenBy(home), workspace)
    return this.writtenForeignEntry(home, entry.id, workspace)
  }

  private updateForeign(home: string, id: string, patch: ServerEntryPatch, workspace: string = defaultWorkspace(home)): ServerEntryView {
    const raw = this.readForeignConfig(home, workspace)
    if (findEntry(raw, id) === null)
      throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, 'UNKNOWN_SERVER')
    // A patch never renames: the id is the key it was found by.
    const next = patchEntry(raw, id, { ...patch, id })
    writeConfig(home, next, this.writtenBy(home), workspace)
    return this.writtenForeignEntry(home, id, workspace)
  }

  /** What a write actually left on disk, never what it was asked to write. */
  private writtenForeignEntry(home: string, id: string, workspace: string = defaultWorkspace(home)): ServerEntryView {
    const entry = findEntry(this.readForeignConfig(home, workspace), id)
    if (entry === null)
      throw new HomeHostedError(`the write to ${serversFile(home, workspace)} did not take`, 'FOREIGN_WRITE_LOST')
    return foreignView(entry, workspace)
  }

  private deleteForeign(home: string, id: string, workspace: string = defaultWorkspace(home)): { id: string, home: string, via: 'file' } {
    const raw = this.readForeignConfig(home, workspace)
    if (findEntry(raw, id) === null)
      throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, 'UNKNOWN_SERVER')
    writeConfig(home, removeConfigEntry(raw, id), this.writtenBy(home), workspace)
    return { id, home, via: 'file' }
  }

  /**
   * Start, stop or restart one entry through that panel's own CLI: this plugin
   * holds no API token for a panel it does not manage, and a config edit cannot
   * start anything.
   *
   * `restart <id>` is one command in every supported release, and it is what the
   * panel's own UI does. The stop-then-start pair it replaces was never equivalent:
   * it is not atomic, and a stop that is not followed by a start left the entry
   * **down**.
   */
  private async lifecycleForeign(home: string, action: 'start' | 'stop' | 'restart', id: string, workspace: string = defaultWorkspace(home)): Promise<{ home: string, workspace: string, id: string, action: string, via: 'cli' }> {
    const result = await this.cliExec([action, id, '--workspace', workspace, '--home', home], { ...process.env, HHOSTED_HOME: home })
    if (result.code !== 0) {
      const output = failureOutput(result)
      throw new HomeHostedError(output ?? `home-hosted ${action} ${id} exited ${String(result.code)}`, 'CLI_FAILED')
    }
    return { home, workspace, id, action, via: 'cli' }
  }

  // -------------------------------------------------------------------------
  // Facts
  // -------------------------------------------------------------------------

  private runtime() {
    return readRuntime(this.options.home)
  }

  /** The entry id this very process was started as, when the panel supervises us. */
  selfEntryId(): string | null {
    const id = process.env.HHOSTED_SERVER_ID
    return id !== undefined && id.length > 0 ? id : null
  }

  /** What the config's `meta.writtenBy` names: the panel release when we can read it. */
  private writtenBy(home = this.options.home): string {
    return readRuntime(home)?.version ?? 'dsh-home-hosted'
  }

  private webServer(): { port: number | null } {
    const service = this.ctx.get('webServer') as { port?: unknown } | undefined
    const port = typeof service?.port === 'number' ? service.port : null
    return { port }
  }

  private cliCache: { prefer: 'pinned' | 'global', resolution: CliResolution, launcher: string | null, launcherVersion: string | null, until: number } | null = null

  /**
   * Resolve the preferred CLI, refresh the stable launcher a boot entry runs, and
   * preflight that launcher the same way the entry will invoke it.
   */
  private async cli(): Promise<{ resolution: CliResolution, launcher: string | null, launcherVersion: string | null }> {
    const prefer = this.options.settings.get().cli.prefer
    if (this.cliCache !== null && this.cliCache.until > Date.now() && this.cliCache.prefer === prefer)
      return this.cliCache
    const resolution = await resolveCli({ override: this.options.homeHostedCommand, prefer })
    let launcher: string | null = null
    let launcherVersion: string | null = null
    if (resolution.launch !== null) {
      launcher = writeLauncher({
        stateDir: this.options.stateDir,
        dshHome: dshHome(),
        resolvedEntry: resolution.launch.cliEntry ?? resolution.launch.shimPath ?? null,
        resolvedVersion: resolution.status.version,
        pluginRoot: pluginRoot(),
        minVersion: MIN_SUPPORTED_VERSION,
      }).path
      launcherVersion = await (this.options.preflight ?? preflightLauncher)(this.options.stateDir)
    }
    this.cliCache = { prefer, resolution, launcher, launcherVersion, until: Date.now() + 60_000 }
    return this.cliCache
  }

  private async panelControlDeps(): Promise<PanelControlDeps> {
    const { resolution } = await this.cli()
    const launch = resolution.launch
    const projectDir = process.env.HHOSTED_PROJECT ?? this.runtime()?.projectDir ?? null
    return {
      launch,
      home: this.options.home,
      projectDir,
      stateDir: this.options.stateDir,
      env: launch === null ? {} : homeHostedEnv({ home: this.options.home, projectDir }, launch),
      exec: this.options.execCli,
      nodeInterpreter: this.options.nodeInterpreter ?? nodeInterpreter,
    }
  }

  private async cliExec(args: string[], env: Record<string, string | undefined>, timeoutMs = 30_000, input?: string) {
    if (this.options.execCli !== undefined)
      return await this.options.execCli(args, env)
    const { resolution } = await this.cli()
    const launch = resolution.launch
    if (launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')
    // One rule for every spawn of the CLI: a script entry runs under a real node (never this
    // process's executable, which is the Electron binary under Desktop) and a `.cmd` shim runs
    // through `cmd.exe`, because `spawn` without a shell can run neither directly.
    const argv = await launchArgv(launch, args, this.options.nodeInterpreter ?? nodeInterpreter)
    if (argv === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')
    return await run(argv[0] ?? '', argv.slice(1), { env, timeoutMs, ...(input === undefined ? {} : { input }) })
  }

  // -------------------------------------------------------------------------
  // Panel
  // -------------------------------------------------------------------------

  /** The panel page showing this session's log, where its tokenised URL is. */
  panelLogUrl(): string | null {
    const url = this.runtime()?.url
    if (url === undefined || url.length === 0)
      return null
    // The workspace is part of the URL; the legacy `/logs` path would land on the
    // panel's default workspace, which is not necessarily the managed one.
    return `${url.replace(/\/+$/, '')}/w/${encodeURIComponent(this.managedWorkspace())}/logs?server=${encodeURIComponent(this.options.defaultEntryId)}`
  }

  /** The port the panel's settings hold, without touching a running panel. */
  private configuredPort(): number | null {
    const control = readGlobalSettings(this.options.home).raw?.control as { port?: unknown } | undefined
    return typeof control?.port === 'number' ? control.port : null
  }

  /** Write the chosen panel port into the state the panel boots from. */
  private applyPanelPort(): void {
    const port = this.options.settings.get().panel.port
    if (port === null || port === this.configuredPort())
      return
    setControl(this.options.home, { port }, this.writtenBy())
  }

  /** Whether this exact token was already proved against this exact panel. */
  private tokenProven(runtime: PanelRuntime, token: string): boolean {
    return this.tokenProof !== null && this.tokenProof.until > Date.now()
      && samePanel(this.tokenProof.runtime, runtime) && this.tokenProof.token === token
  }

  /**
   * Whether this panel refused this token and nothing about its account changed since. Every refusal
   * counts towards the panel's lockout for this address, which a person on this machine shares, so it
   * is asked again ever more rarely. Not never: the panel also refuses a good one while locked out.
   */
  private tokenRefused(home: string, runtime: PanelRuntime, token: string): boolean {
    const known = this.refusals.get(token)
    return known !== undefined && known.until > Date.now() && samePanel(known.runtime, runtime)
      && known.stamp === accountStamp(home, token)
  }

  private refuseToken(home: string, runtime: PanelRuntime, token: string): void {
    if (this.tokenProof?.token === token)
      this.tokenProof = null
    if (this.clientCache?.token === token)
      this.clientCache = null
    if (this.tokenRefused(home, runtime, token))
      return
    const stamp = accountStamp(home, token)
    const known = this.refusals.get(token)
    const times = known !== undefined && known.stamp === stamp && samePanel(known.runtime, runtime) ? known.times + 1 : 0
    this.refusals.set(token, { runtime, stamp, times, until: Date.now() + Math.min(60_000 * 2 ** times, 3_600_000) })
  }

  private proveToken(runtime: PanelRuntime, token: string): void {
    this.refusals.delete(token)
    this.tokenProof = { runtime, token, until: Date.now() + 30_000 }
  }

  async panelStatus(): Promise<PanelStatus> {
    const runtime = this.runtime()
    // The panel is judged by whether it *answers*, never by whether its pid exists: the OS
    // recycles pids, so a live one is not an identity (home-hosted 0.7.20 fixes the same class).
    // A dead pid is only ever a fallback for something too wedged to answer, and the page
    // reports that separately as `reachable: false` with the token state measured below.
    const answered = runtime !== null && await probePanel(runtime.url)

    // The token state is measured, not assumed: when the panel answers, every credential held for it
    // is proved against it. A refusal is `stale`; a panel that would not answer the API call leaves
    // the state `unknown` rather than claiming a measurement that was never taken.
    let token: PanelStatus['token'] = 'unknown'
    let tokenVerified = false
    let mayWrite = false
    const shared = sharedAccount(this.options.home)
    if (answered) {
      const accepted = await this.acceptedToken(this.options.home, runtime, undefined, TOKEN_PROBE_TIMEOUT_MS)
      if (accepted.probe === null) {
        token = shared === null ? 'absent' : 'present'
      }
      else if (accepted.probe !== 'unreachable') {
        token = accepted.token === null ? 'stale' : 'enrolled'
        tokenVerified = true
      }
      mayWrite = accepted.token !== null && mayWriteEntries(this.options.home, accepted.token, this.managedWorkspace())
    }

    // Neither a refused token nor one the person did not grant `config` is a write path.
    const writeVia: PanelStatus['writeVia'] = mayWrite ? 'api' : 'file'

    /**
     * The first-run password, when the panel is still using it.
     *
     * The panel never sends it over the API — `GET /api/auth/session` answers
     * `usingDefaultPassword: true` with `defaultPassword: null` on purpose — because it prints the
     * text once on the machine that started it. This plugin *is* that machine when it starts the
     * panel as a managed entry, and nobody sees that console, so the text is read from the
     * secrets file and shown here. Both states are reported: `unrecorded` means the text is gone
     * (a restored `global:secrets` keeps the hash, not always the text), and for it the page offers
     * the `panel.resetPassword` button — never an empty field, and never a command to copy, since a
     * Desktop user has no terminal in front of them and this plugin owns the panel's process.
     */
    const password = firstRunPassword(this.options.home)

    return {
      home: this.options.home,
      reachable: answered,
      configPort: this.configuredPort(),
      url: runtime?.url ?? null,
      version: runtime?.version ?? null,
      pid: runtime?.pid ?? null,
      writeVia,
      token,
      tokenVerified,
      ...(token !== 'enrolled' && shared?.scopes ? { sharedScopes: shared.scopes } : {}),
      ...(password.state === 'recorded' || password.state === 'unrecorded'
        ? { firstRunPassword: password.state === 'recorded' ? { state: 'recorded' as const, account: password.account, password: password.password } : { state: 'unrecorded' as const } }
        : {}),
      // Reported, never re-run: a status read must not be able to start anything.
      ...(this.startupStartDetail === null ? {} : { startupStart: this.startupStartDetail }),
      detail: answered
        ? (token === 'enrolled'
            ? (mayWrite
                ? (this.tokenDetail || 'the panel is answering and accepts this plugin\'s credential')
                : 'the shared agent account may not change servers here, so entry changes go to the workspace config file; grant it `config` in the panel\'s Accounts to use the API')
            : token === 'stale'
              ? 'the panel refused this plugin\'s credential, so writes go straight to the workspace config file until the shared agent account is set up again'
              : token === 'present'
                ? shared?.enabled === false
                  ? 'the shared agent account is disabled; enable it in the panel\'s Accounts to use it'
                  : 'the panel is answering, but the shared agent account\'s secret is not kept on this machine'
                : token === 'absent'
                  ? 'the panel is answering but there is no shared agent account yet; writes go to the workspace config file until one is created'
                  : 'the panel answered, but this plugin\'s credential could not be checked')
        : (runtime === null
            ? 'no .hh/run.json: the panel is not running, so entries are written straight to the workspace config file'
            : token === 'present' || token === 'stale'
              ? 'the panel process is up but does not answer with this plugin\'s API token, so this page cannot reach it'
              : 'the panel process is alive but is not answering'),
    }
  }

  /**
   * Make the machine's shared agent account usable and prove it: create it, or replace a secret this
   * machine no longer holds. Only the page's button calls this.
   *
   * The panel is not required to be *answering*: a refused credential is a common reason it cannot be
   * reached. Only a panel that was never started is refused.
   */
  async reclaimPanelToken(): Promise<HomeHostedStatus> {
    const runtime = this.runtime()
    if (runtime === null) {
      throw new HomeHostedError(
        'the panel has not been started, so it has no accounts yet; start it first',
        'PANEL_UNAVAILABLE',
      )
    }
    const answering = await probePanel(runtime.url)

    const result = await this.setUpShared(this.options.home, true)
    // Whatever happened, nothing cached was built from the token in play now.
    this.clientCache = null
    this.tokenProof = null
    this.tokenDetail = result.detail
    if (result.token === null)
      throw new HomeHostedError(result.detail, 'TOKEN_RECLAIM_FAILED')

    if (!answering) {
      // Ready, but there is nothing to hand it to yet. The page says so
      // instead of claiming a verification it could not take.
      this.tokenDetail = `${result.detail}; the panel is not answering, so it could not be proved yet`
      return await this.status()
    }

    const probe = await answersForHome(this.options.home, runtime)
      ? await probeToken(credentialOrigin(runtime), result.token, TOKEN_PROBE_TIMEOUT_MS)
      : 'unreachable'
    if (probe !== 'ok') {
      throw new HomeHostedError(
        probe === 'refused'
          ? 'the shared account is ready, but the panel refused it; check the panel log before trying again'
          : 'the shared account is ready, but the panel stopped answering before it could be verified',
        'TOKEN_RECLAIM_UNVERIFIED',
      )
    }
    // An earlier release's own credential would still be tried first.
    forgetStoredToken(this.options.stateDir)
    this.proveToken(runtime, result.token)
    return await this.status()
  }

  /** Every way to the account passes here, so its removal is known for what it is, whoever made it. */
  private async setUpShared(home: string, rotate: boolean): Promise<SharedAccountResult> {
    const result = await setUpSharedAccount({ home, rotate, exec: (args, env) => this.cliExec(args, env) })
    rememberShared(home, this.options.stateDir)
    return result
  }

  /**
   * Make this panel's shared account the first time it runs here, so an install works without a visit to
   * the page. Only when there never was one: a person who removed or disabled it meant to. Never throws;
   * the page says what is missing, and its button says why.
   */
  async ensureSharedAccount(): Promise<void> {
    const { home, stateDir } = this.options
    try {
      const runtime = this.runtime()
      // The panel's first start makes the person's own account, and this must not come before it.
      if (runtime === null || !(await answersForHome(home, runtime)) || !mayCreateUnasked(home, stateDir))
        return
      const result = await this.setUpShared(home, false)
      if (result.token === null)
        return
      this.clientCache = null
      this.tokenDetail = result.detail
    }
    catch {
      // Left for the page's button.
    }
  }

  /** A start a person asked for, or dsh made, ends with an account to use the panel with. */
  private async thenSharedAccount(start: Promise<PanelControlResult>): Promise<PanelControlResult> {
    const result = await start
    if (result.ok)
      await this.ensureSharedAccount()
    return result
  }

  private async tryClient(): Promise<PanelClient | null> {
    const runtime = this.runtime()
    const cached = this.clientCache
    if (runtime && cached && cached.until > Date.now() && pidAlive(runtime.pid) && samePanel(cached.runtime, runtime)
      && heldTokens(this.options.home, this.options.stateDir).includes(cached.token))
      return cached.client
    this.clientCache = null
    if (runtime === null || !(await probePanel(runtime.url)))
      return null

    const { token } = await this.acceptedToken(this.options.home, runtime)
    if (token === null)
      return null
    const client = this.clientFor(this.options.home, runtime, token, { workspace: this.managedWorkspace() })
    this.clientCache = { client, runtime, token, until: Date.now() + 30_000 }
    return client
  }

  /** A client that may change entries; `null` means the caller writes the config file instead. */
  private async writeClient(): Promise<PanelClient | null> {
    const client = await this.tryClient()
    const token = this.clientCache?.token
    return client !== null && token !== undefined && mayWriteEntries(this.options.home, token, this.managedWorkspace()) ? client : null
  }

  private async requireClient(): Promise<PanelClient> {
    const client = await this.tryClient()
    if (client === null) {
      const status = await this.panelStatus()
      const repair = status.token === 'absent' || status.token === 'present' || status.token === 'stale'
        ? '. Ask the user to select "Set up shared account" on the plugin\'s Panel page'
        : ''
      throw new HomeHostedError(`${status.detail}${repair}`, 'PANEL_UNAVAILABLE')
    }
    return client
  }

  // -------------------------------------------------------------------------
  // Snapshot bookkeeping
  // -------------------------------------------------------------------------

  /**
   * What an adopted entry looked like before this plugin touched it, keyed by id
   * inside the workspace those snapshots belong to. A file from another workspace
   * is ignored: ids repeat across workspaces, and restoring the wrong one would
   * rewrite an entry this plugin never adopted.
   */
  private snapshots(): Record<string, ServerEntry> {
    const raw = readJson<Record<string, unknown>>(this.snapshotsFile)
    if (raw === null)
      return {}
    if (raw.version === 2 && isRecord(raw.entries))
      return raw.workspace === this.managedWorkspace() ? raw.entries as Record<string, ServerEntry> : {}
    // A file from before workspaces: there was one workspace, and it was `default`.
    return this.managedWorkspace() === DEFAULT_WORKSPACE ? raw as Record<string, ServerEntry> : {}
  }

  private saveSnapshots(snapshots: Record<string, ServerEntry>): void {
    writeJsonAtomic(this.snapshotsFile, { version: 2, workspace: this.managedWorkspace(), entries: snapshots }, 0o600)
  }

  // -------------------------------------------------------------------------
  // Entries
  // -------------------------------------------------------------------------

  private async liveEntries(): Promise<Map<string, LiveEntry>> {
    const map = new Map<string, LiveEntry>()
    const client = await this.tryClient()
    if (client !== null) {
      try {
        for (const view of await client.listServers())
          map.set(view.id, { view, config: view.config })
        return map
      }
      catch {
        // fall through to the file, which is still the best available truth
      }
    }
    const workspace = this.managedWorkspace()
    const read = readConfig(this.options.home, workspace)
    for (const entry of read.raw?.servers ?? [])
      map.set(entry.id, { view: foreignView(entry, workspace), config: entry })
    return map
  }

  private async createEntry(intent: EntryIntent, patch: ServerEntryPatch): Promise<ServerEntry | null> {
    if (intent.id !== this.options.defaultEntryId)
      return null
    const harnessHome = process.env.DSH_HOME ?? dshHome()
    // State dir and harness home are the plugin's own, not the defaults: an
    // override has to point the launcher at the same place everything else is.
    const dsh = await this.resolveDsh(harnessHome)
    const { port } = this.webServer()
    const generated = buildDshEntry({
      id: intent.id,
      port,
      profile: detectProfile(process.argv, process.env),
      dshHome: harnessHome,
      launch: dsh,
      launcherPath: dsh?.launcherPath ?? null,
      projectDir: this.projectDir(),
    })
    return { ...generated, ...patch }
  }

  /**
   * An entry written before the launcher existed still runs a clone's build
   * output directly. Point it at the stable launcher, or the fix would only
   * ever apply to freshly created entries — the plugin never rewrites an
   * existing entry's command.
   */
  private async dshCommandRepair(live: ServerEntry | null): Promise<{ command: string, args: string[] } | null> {
    if (live === null || !needsLauncherRepair(live))
      return null
    const harnessHome = process.env.DSH_HOME ?? dshHome()
    const dsh = await this.resolveDsh(harnessHome)
    // A row this plugin created carries `{ id }` as its snapshot; one it merely
    // adopted keeps the person's own command unless that command is a bare name.
    const owned = isCreatedEntry(this.snapshots()[live.id])
    return launcherRepair(live, dsh, { ownedCommand: owned, projectDir: this.projectDir() })
  }

  private async writeOwned(intent: EntryIntent): Promise<void> {
    const live = (await this.liveEntries()).get(intent.id) ?? null
    const snapshots = this.snapshots()
    if (snapshots[intent.id] === undefined) {
      snapshots[intent.id] = live === null ? { id: intent.id } : snapshotOwned(live.config)
      this.saveSnapshots(snapshots)
    }

    const patch = ownedPatch(intent, live?.config ?? null)
    const repair = intent.id === this.options.defaultEntryId ? await this.dshCommandRepair(live?.config ?? null) : null
    const client = await this.writeClient()
    if (client !== null) {
      if (live !== null) {
        await client.updateServer(intent.id, { ...patch, ...(repair ?? {}) })
        return
      }
      const entry = await this.createEntry(intent, patch)
      if (entry === null) {
        throw new HomeHostedError(
          `no server "${intent.id}" exists; create it first, then this plugin can adopt its autostart and conflict policy`,
          'ENTRY_MISSING',
        )
      }
      await client.createServer(entry)
      return
    }

    const workspace = this.managedWorkspace()
    const read = readConfig(this.options.home, workspace)
    if (read.error !== null)
      throw new HomeHostedError(read.error, 'CONFIG_UNREADABLE')
    let raw = read.raw ?? {}
    if (findEntry(raw, intent.id) !== null) {
      writeConfig(this.options.home, patchEntry(raw, intent.id, { ...patch, ...(repair ?? {}) }), this.writtenBy(), workspace)
      return
    }

    const entry = await this.createEntry(intent, patch)
    if (entry === null)
      throw new HomeHostedError(`no server "${intent.id}" exists in ${serversFile(this.options.home, workspace)}`, 'ENTRY_MISSING')

    // While a panel is running, an external write is a real change and a newly
    // added autostart entry would be started at once. Adding it disabled and
    // flipping autostart in a second write makes that a changed definition
    // instead, which only takes effect at that entry's next start.
    if (await this.panelRunning()) {
      writeConfig(this.options.home, upsertEntry(raw, { ...entry, autostart: false }), this.writtenBy(), workspace)
      raw = readConfig(this.options.home, workspace).raw ?? raw
      writeConfig(this.options.home, patchEntry(raw, intent.id, { autostart: intent.autostart }), this.writtenBy(), workspace)
      return
    }

    writeConfig(this.options.home, upsertEntry(raw, entry), this.writtenBy(), workspace)
  }

  /**
   * Is a panel up and watching this workspace's config?
   *
   * Deliberately still `pid alive OR answering`, unlike the status read: this only chooses between
   * one write and two, and a live pid errs toward the *cautious* two-step write (add disabled, then
   * flip autostart) for a panel too wedged to answer — whose watcher may still fire and would start
   * a new autostart entry at once. A recycled pid therefore costs a redundant second write, which is
   * the harmless direction; the harmful one was signalling it, which no helper here does any more.
   */
  private async panelRunning(): Promise<boolean> {
    const runtime = this.runtime()
    return runtime !== null && (pidAlive(runtime.pid) || await probePanel(runtime.url))
  }

  /**
   * The refusal a harness-entry mutation gets in Desktop, or null when the
   * surface can manage one. Desktop boots its own reserved profile, so there is
   * nothing for a server entry to start: `dsh --profile desktop` is refused by
   * the CLI, and dsh has no separate Desktop binary — Desktop *is* the web
   * surface, carried in Electron. A row this plugin wrote there could only ever
   * crash-loop. Server management is untouched.
   */
  private desktopEntryRefusal(): HomeHostedError | null {
    if (this.options.surface !== 'desktop')
      return null
    return new HomeHostedError(
      `the "${this.options.defaultEntryId}" entry is available for dsh web only, and this is the dsh Desktop client. `
      + 'Desktop starts its own profile, so it is never one of the panel\'s server entries; server management is unaffected.',
      'DESKTOP_ENTRY_UNSUPPORTED',
    )
  }

  private async applyIntents(intents: EntryIntent[]): Promise<ManagedEntryStatus[]> {
    for (const raw of intents) {
      if (!ENTRY_ID_PATTERN.test(raw.id))
        throw new HomeHostedError(`"${raw.id}" is not a valid server id`, 'INVALID_ID')
      // Only the harness entry is surface-bound; every other id is an ordinary
      // server, which Desktop manages like any other surface. A *paused* intent
      // is still a write of that entry, so it is refused here too: leaving it
      // through would put the crash-looping row the surface exists to prevent
      // into the panel.
      if (raw.id === this.options.defaultEntryId) {
        const refusal = this.desktopEntryRefusal()
        if (refusal !== null)
          throw refusal
      }
      const requested: unknown = raw.onPortConflict
      if (requested !== undefined && requested !== null && !isOnPortConflict(requested))
        throw new HomeHostedError(
          `"${String(requested)}" is not a port-conflict policy; use one of ${ON_PORT_CONFLICT_POLICIES.join(', ')}`,
          'INVALID_POLICY',
        )
      const fallback = defaultIntent(raw.id)
      const intent: EntryIntent = {
        id: raw.id,
        autostart: raw.autostart === true,
        onPortConflict: isOnPortConflict(requested) ? requested : fallback.onPortConflict,
        stopKillPortHolders: raw.stopKillPortHolders ?? fallback.stopKillPortHolders,
        persistent: raw.persistent ?? fallback.persistent,
      }
      await this.writeOwned(intent)
      const current = this.options.settings.get()
      const entries = current.entries.filter(entry => entry.id !== intent.id)
      entries.push(intent)
      this.options.settings.update({
        // The page's toggle reads this flag, so managing the harness has to record
        // itself; restoring or removing that entry clears it again. A paused intent
        // (`autostart: false`) is not management, or the toggle could never go off.
        ...(intent.id === this.options.defaultEntryId ? { manageDsh: intent.autostart } : {}),
        entries,
      })
    }
    return await this.entriesStatus()
  }

  /**
   * Stop managing an entry: restore what it was when we only adopted it, or
   * remove it when this plugin created it. Removing an entry the panel
   * supervises stops that process — which may be this session.
   */
  private async removeManagedEntry(id: string): Promise<ManagedEntryStatus[]> {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal()
      if (refusal !== null)
        throw refusal
    }
    const snapshots = this.snapshots()
    const snapshot = snapshots[id]
    const adopted = snapshot !== undefined && Object.keys(snapshot).some(key => key !== 'id')
    if (adopted)
      return await this.restoreEntry(id)

    // Deleting this entry stops the process running this session, and nothing
    // would start it again — so "stop managing" pauses it instead: the entry
    // stays, it is simply no longer started for us.
    if (id === this.selfEntryId())
      return await this.pauseManagedEntry(id)

    const client = await this.writeClient()
    if (client !== null) {
      try {
        await client.deleteServer(id)
      }
      catch (error) {
        // Already gone is the outcome we wanted.
        const missing = error instanceof PanelError && (error.status === 404 || error.code === 'UNKNOWN_SERVER')
        if (!missing)
          throw error
      }
    }
    else {
      const read = readConfig(this.options.home, this.managedWorkspace())
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? 'the config file is unreadable', 'CONFIG_UNREADABLE')
      writeConfig(this.options.home, removeConfigEntry(read.raw, id), this.writtenBy(), this.managedWorkspace())
    }
    delete snapshots[id]
    this.saveSnapshots(snapshots)
    const current = this.options.settings.get()
    this.options.settings.update({
      // Only the harness entry drives the page's manage toggle.
      ...(id === this.options.defaultEntryId ? { manageDsh: false } : {}),
      entries: current.entries.filter(entry => entry.id !== id),
    })
    return await this.entriesStatus()
  }

  /** Turn off the autostart intent for one entry, keeping the entry itself. */
  private async pauseManagedEntry(id: string): Promise<ManagedEntryStatus[]> {
    const intent = this.options.settings.intentFor(id)
    await this.applyIntents([{ ...intent, autostart: false }])
    const current = this.options.settings.get()
    this.options.settings.update({
      ...(id === this.options.defaultEntryId ? { manageDsh: false } : {}),
      entries: current.entries,
    })
    return await this.entriesStatus()
  }

  /**
   * Drive the panel's own UI through its CLI, and report what is installed.
   *
   * `ui-switch --asset` is preferred over a local zip for an official UI: the
   * panel's own CLI picks the release for its version, matches the asset name
   * and downloads it, so nothing here has to reimplement a GitHub lookup or
   * guess which release belongs to the running panel.
   */
  /** The skills roots, read from the same homes the CLI below is told to write. */
  private skillHomes(): { userHome: string, dshHome: string } {
    const userHome = this.options.homeDir ?? os.homedir()
    return { userHome, dshHome: this.options.dshHome ?? (this.options.homeDir === undefined ? dshHome() : path.join(userHome, '.dsh')) }
  }

  private readSkills(): SkillTargetView[] {
    const { userHome, dshHome: dsh } = this.skillHomes()
    return skillTargets(userHome, dsh).map(entry => readSkillTarget(entry))
  }

  /**
   * Run the panel CLI's `skills` command for this panel. `HOME` and `DSH_HOME` decide which roots
   * it writes, exactly as they decide what `readSkills` reads; the panel root rides in `--home`.
   */
  private async runSkillsCli(words: string[]): Promise<{ ok: boolean, output: string }> {
    const home = this.options.home
    const { userHome, dshHome: dsh } = this.skillHomes()
    const full = ['skills', ...words, '--home', home]
    const env = { ...process.env, HHOSTED_HOME: home, HOME: userHome, USERPROFILE: userHome, DSH_HOME: dsh }
    const result = await this.cliExec(full, env, 120_000)
    return { ok: result.code === 0, output: failureOutput(result) ?? '' }
  }

  /**
   * The agent skill home-hosted publishes, so a coding agent on this machine finds the panel.
   *
   * `status` reads the roots and never runs anything. `install`/`uninstall` act on the roots other
   * agents read (`agents`, `claude`) — the machine-wide choice the page offers. dsh's own root is
   * {@link ensureDshSkill}'s, driven by the `dshSkill` setting. Both run the panel CLI's own `skills`
   * command, so the target list and the file format have one owner.
   */
  async skillsManage(action: SkillsAction): Promise<SkillsResult> {
    const cli = await this.cli()
    const version = cli?.resolution.status.version ?? null
    if (action === 'status') {
      await this.skillSync
      const targets = this.readSkills()
      const installed = targets.filter(entry => entry.installed)
      return {
        ok: true,
        targets,
        version,
        detail: installed.length === 0
          ? 'no agent skill is installed, so coding agents do not know about this panel'
          : `installed for ${installed.map(entry => entry.id).join(', ')}`,
      }
    }
    const result = await this.runSkillsCli([action, '--target', 'agents,claude'])
    return {
      ok: result.ok,
      targets: this.readSkills(),
      version,
      output: result.output,
      detail: result.ok
        ? (action === 'uninstall' ? 'the agent skill was removed for other agents' : 'the agent skill is installed for other agents, for a new session to find')
        : `the ${action} did not run`,
    }
  }

  /** The last dsh-skill attempt, for the page: `null` until one ran. */
  dshSkillOutcome: { ok: boolean, detail: string } | null = null

  /**
   * Keep dsh's own skill in step with the `dshSkill` setting: installed and pointing at this panel
   * while it is on, gone while it is off. Runs at startup and when the setting changes; a copy that
   * is registered and current needs no subprocess. Once installed, the panel itself keeps it current.
   */
  ensureDshSkill(): Promise<void> {
    const task = this.skillSync.then(() => this.syncDshSkill())
    this.skillSync = task.catch(() => {})
    return task
  }

  private skillSync: Promise<void> = Promise.resolve()

  private async syncDshSkill(): Promise<void> {
    const want = this.options.settings.get().dshSkill
    const target = this.readSkills().find(entry => entry.id === 'dsh')
    if (!target) return
    const pointsHere = target.installedHome != null && path.resolve(target.installedHome) === path.resolve(this.options.home)
    if (want && pointsHere) {
      // Older installs used a named target. Register that existing directory once so
      // the panel refreshes it on upgrade, even when launched outside this profile.
      const tracked = readJson<{ dirs?: unknown }>(path.join(hhDir(this.options.home), 'agent-skills.json'))
      if (Array.isArray(tracked?.dirs) && tracked.dirs.includes(path.resolve(target.root)))
        return
    }
    if (!want && (!target.installed || (!pointsHere && target.installedHome !== null)))
      return
    try {
      const result = await this.runSkillsCli([want ? 'install' : 'uninstall', '--dir', target.root])
      this.dshSkillOutcome = {
        ok: result.ok,
        detail: result.ok ? (want ? 'installed for dsh' : 'removed from dsh') : result.output || 'the panel CLI refused',
      }
    }
    catch (error) {
      this.dshSkillOutcome = { ok: false, detail: error instanceof Error ? error.message : String(error) }
    }
  }

  /**
   * Run a CLI command for an agent, against this panel. `--home` is added unless the caller named
   * another panel. A tool, not the page, is the caller: the tool asked whatever needed asking.
   */
  async runCli(args: readonly string[], stdin?: string): Promise<RunResult> {
    const home = this.options.home
    // Only a `--home` of the CLI's own counts, in either spelling; one after `--` is the server's.
    const { home: other, rest } = peelDirFlags(args)
    const named = other !== undefined
    // First, as a global flag: after a `--` it would become the declared server's own argument.
    const words = named ? [...args] : ['--home', home, ...args]
    // The panel's audit log then names dsh. Not on a call that starts the panel: its servers would inherit it.
    const startsPanel = rest[0] === 'up' || (rest[0] === 'restart' && positionals(rest).length === 1)
    const label = startsPanel ? {} : { HHOSTED_CLIENT: CLIENT_LABEL }
    return await this.cliExec(words, { ...process.env, ...(named ? {} : { HHOSTED_HOME: home }), ...label }, 150_000, stdin)
  }

  /** What agents may do on a panel (this one, or the one a call names), read afresh each time. */
  agentLimits(named?: string): { limits: AccountLimits, defaultWorkspace: string } {
    const home = path.resolve(named ?? this.options.home)
    const slot = home === path.resolve(this.options.home) ? undefined : tokenSlot(home)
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

  /** One call on the managed panel's `/api`, with the credential this plugin holds. */
  async apiRequest(method: string, apiPath: string, body?: unknown): Promise<unknown> {
    return await (await this.requireClient()).raw(method, apiPath, body)
  }

  async uiManage(action: UiAction, options: { file?: string, asset?: string, repo?: string, tag?: string } = {}, target?: string): Promise<UiResult> {
    const home = target ?? this.options.home
    const cli = action === 'status' ? null : await this.cli()

    const runUi = async (args: string[]): Promise<{ code: number | null, output: string }> => {
      const launch = cli?.resolution.launch ?? null
      if (launch === null)
        throw new HomeHostedError(cli?.resolution.status.detail ?? 'no home-hosted CLI could be resolved', 'CLI_NOT_FOUND')
      const words = [...args, '--home', home]
      const full = [...launch.args, ...words]
      const env = { ...process.env, HHOSTED_HOME: home }
      const argv = await launchArgv(launch, words, this.options.nodeInterpreter ?? nodeInterpreter)
      if (argv === null)
        throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')
      const result = this.options.execCli !== undefined
        ? await this.options.execCli(full, env)
        : await run(argv[0] ?? '', argv.slice(1), { env, timeoutMs: 300_000 })
      // A CLI that never started has no stdout to show, so its spawn error is the
      // only thing that explains the failure.
      return { code: result.code, output: failureOutput(result) ?? '' }
    }

    interface ActiveUi { name: string | null, version: string | null, repo: string | null, tag: string | null }
    const active = (): ActiveUi | null => {
      const meta = readJson<{ name?: string, version?: string | null, repo?: string, tag?: string }>(installedUiRecordFile(home))
      return meta === null ? null : { name: meta.name ?? null, version: meta.version ?? null, repo: meta.repo ?? null, tag: meta.tag ?? null }
    }

    const releaseFlags = (): string[] => [
      ...(options.repo === undefined ? [] : ['--repo', options.repo]),
      ...(options.tag === undefined ? [] : ['--tag', options.tag]),
    ]

    switch (action) {
      case 'status': {
        const ui = active()
        return { ok: true, ui, detail: ui === null ? 'the panel is using its stock UI' : `${ui.name ?? 'a custom UI'}${ui.version === null ? '' : ` ${ui.version}`}` }
      }
      case 'update': {
        const result = await runUi(['ui-update', '--yes', ...releaseFlags()])
        return { ok: result.code === 0, detail: result.code === 0 ? 'the panel UI is up to date' : 'the update did not run', ui: active(), output: result.output }
      }
      case 'revert': {
        const result = await runUi(['ui-revert'])
        return { ok: result.code === 0, detail: result.code === 0 ? 'back to the stock UI' : 'the revert did not run', ui: active(), output: result.output }
      }
      case 'switch': {
        const file = options.file?.trim()
        const asset = options.asset?.trim()
        if (file === undefined || file.length === 0) {
          if (asset === undefined || asset.length === 0)
            throw new HomeHostedError('switching the UI needs an asset name or a local zip', 'UI_SOURCE_REQUIRED')
          const result = await runUi(['ui-switch', '--asset', asset, '--yes', ...releaseFlags()])
          return { ok: result.code === 0, detail: result.code === 0 ? `installed the ${asset} UI` : 'the switch did not run', ui: active(), output: result.output }
        }
        if (!fs.existsSync(file))
          throw new HomeHostedError(`no file at ${file}`, 'UI_FILE_MISSING')
        const result = await runUi(['ui-switch', '--file', file, '--yes'])
        return { ok: result.code === 0, detail: result.code === 0 ? 'the UI was replaced' : 'the switch did not run', ui: active(), output: result.output }
      }
      default:
        throw new HomeHostedError(`unknown ui action "${String(action)}"`, 'UNKNOWN_UI_ACTION')
    }
  }

  private async restoreEntry(id: string): Promise<ManagedEntryStatus[]> {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal()
      if (refusal !== null)
        throw refusal
    }
    const live = (await this.liveEntries()).get(id) ?? null
    if (live === null)
      throw new HomeHostedError(`no server "${id}" exists`, 'ENTRY_MISSING')
    const snapshots = this.snapshots()
    // A restore without a snapshot would write schema defaults over the person's
    // own autostart and conflict policy, silently and irreversibly.
    if (snapshots[id] === undefined)
      throw new HomeHostedError(`"${id}" was never adopted by this plugin, so there is nothing to restore; adopt it first`, 'NOT_ADOPTED')
    const patch = restorePatch(live.config, snapshots[id] ?? null)
    const client = await this.writeClient()
    if (client !== null)
      await client.updateServer(id, patch)
    else {
      const read = readConfig(this.options.home, this.managedWorkspace())
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? 'the config file is unreadable', 'CONFIG_UNREADABLE')
      writeConfig(this.options.home, patchEntry(read.raw, id, patch), this.writtenBy(), this.managedWorkspace())
    }
    delete snapshots[id]
    this.saveSnapshots(snapshots)
    const current = this.options.settings.get()
    this.options.settings.update({
      ...(id === this.options.defaultEntryId ? { manageDsh: false } : {}),
      entries: current.entries.filter(entry => entry.id !== id),
    })
    return await this.entriesStatus()
  }

  /** The current host cannot finish a second RPC after it exits. Queue start outside it. */
  private async handoffDsh(id: string, workspace: string): Promise<{ queued: true }> {
    if (this.options.surface === 'desktop' || id !== this.options.defaultEntryId
      || workspace !== this.managedWorkspace() || !this.options.settings.get().manageDsh
      || this.snapshots()[id] === undefined)
      throw new HomeHostedError('Only the managed web harness can be handed over.', 'BAD_REQUEST')

    const { resolution } = await this.cli()
    const source = this.options.nodeInterpreter ?? nodeInterpreter
    const node = await source()
    if (!node || !resolution.launch)
      throw new HomeHostedError('A working panel CLI and Node are required.', 'CLI_NOT_FOUND')
    const argv = await launchArgv(resolution.launch, ['start', id, '--workspace', workspace, '--home', this.options.home], source)
    if (!argv)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')

    const view = await (await this.requireClient()).getServer(id, workspace)
    const port = view.config.port
    if (view.status !== 'conflict' || !port)
      throw new HomeHostedError('The conflict changed. Refresh the page.', 'BAD_REQUEST')
    const lookup = await portHolders(port)
    if (lookup.failure || !lookup.holders.length || lookup.holders.some(holder => holder.pid !== process.pid))
      throw new HomeHostedError('Cannot verify this dsh owns the port. Nothing was stopped.', 'BAD_REQUEST')

    // Pass argv as data, never shell text. A slow shutdown must not launch a duplicate.
    const waitForExit = `
      const { spawnSync } = require('node:child_process')
      const [pid, program, ...args] = process.argv.slice(1)
      const deadline = Date.now() + 30000
      const timer = setInterval(() => {
        if (Date.now() > deadline) process.exit(1)
        try { process.kill(Number(pid), 0) }
        catch (error) {
          if (error.code !== 'ESRCH') process.exit(1)
          clearInterval(timer)
          process.exit(spawnSync(program, args, { windowsHide: true, timeout: 60000 }).status ?? 1)
        }
      }, 200)
    `
    const helper = spawnDetached(node.path, ['--input-type=commonjs', '-e', waitForExit, '--', String(process.pid), ...argv])
    await new Promise<void>((resolve, reject) => {
      helper.once('error', reject)
      helper.once('spawn', resolve)
    })
    helper.unref()
    setTimeout(() => process.kill(process.pid, 'SIGTERM'), 500).unref()
    return { queued: true }
  }

  async entriesStatus(): Promise<ManagedEntryStatus[]> {
    return this.describeEntries(await this.liveEntries())
  }

  private describeEntries(live: Map<string, LiveEntry>): ManagedEntryStatus[] {
    const settings = this.options.settings.get()
    const snapshots = this.snapshots()
    const ids = new Set<string>([this.options.defaultEntryId, ...settings.entries.map(entry => entry.id)])
    return [...ids].map((id) => {
      const intent = this.options.settings.intentFor(id)
      const entry = live.get(id) ?? null
      return {
        intent,
        exists: entry !== null,
        managed: snapshots[id] !== undefined,
        drift: entry === null ? ['missing entry'] : ownedDrift(entry.config, intent),
        live: entry?.view ?? null,
        snapshot: snapshots[id] ?? null,
      }
    })
  }

  // -------------------------------------------------------------------------
  // Boot autostart
  // -------------------------------------------------------------------------

  /**
   * Everything account resolution reads.
   *
   * The state paths matter: they name the person the panel belongs to, so a root
   * process launched at boot (a system unit that names no `User=`) can still be
   * told whose panel it is running.
   */
  /** This process's environment, from the test seam when one is supplied. */
  private processEnv(): Readonly<Record<string, string | undefined>> {
    return this.options.env ?? process.env
  }

  private accountFacts(): Omit<AccountInput, 'warn'> {
    return {
      env: this.processEnv() as Record<string, string | undefined>,
      uid: this.options.uid,
      ownerPaths: [this.options.home, this.options.stateDir],
      passwd: this.options.passwd,
    }
  }

  /**
   * The ladder resolves the account per provider, and the spec below resolves it
   * for the entry's environment. Both are handed the *same* facts, so the `User=`
   * line and the `HOME=` line can never describe two different people.
   */
  private ladder(): BootLadderLike {
    if (this.options.createLadder !== undefined)
      return this.options.createLadder()
    return createBootLadder(this.accountFacts())
  }

  /**
   * Everything a boot artifact needs, or why it cannot be built.
   *
   * The two failures are kept apart because they are different statements about the
   * machine with different remedies: no CLI resolved at all, versus a CLI that resolved
   * and a node that did not. Calling the second one "no home-hosted CLI is available"
   * would be false about a machine whose CLI is fine.
   */
  private async bootArtifact(options: { legacyCommandWhenNoNode?: boolean } = {}): Promise<BootArtifact> {
    const { resolution, launcher } = await this.cli()
    const launch = resolution.launch
    if (launch === null)
      return { failure: { reason: 'cli', detail: resolution.status.detail } }
    const runtime = this.runtime()
    // The account a system entry hands the panel to, resolved from the login that
    // elevated (or this process's own), never from `$USER`: under `sudo` the
    // environment says *root*, which is how a system unit came to run the panel as
    // root. A root answer travels as `root: true` so providers refuse to write it.
    const account = accountOf(this.accountFacts())
    const spec = buildHomeHostedBootSpec(
      {
        home: this.options.home,
        projectDir: process.env.HHOSTED_PROJECT ?? runtime?.projectDir ?? null,
        version: runtime?.version ?? null,
      },
      launch,
      {
        stateDir: this.options.stateDir,
        unitName: bootUnitName(this.options.stateDir),
        // `undefined` when no account was resolved: the entry then runs as this
        // process (or as root), and this process's own HOME is the right one. A
        // spec that merely repeats this environment stays byte-identical, so
        // reconcile does not rewrite the entry on every start.
        accountHome: account === null ? undefined : account.home,
        env: this.processEnv(),
      },
    )

    // The entry runs the stable launcher, not the pinned node_modules path: that
    // path carries a version and a peer hash, and moves on the next install. `cli()`
    // writes it whenever a CLI resolves, so it is present on every path that gets here.
    if (launcher === null)
      return { failure: { reason: 'cli', detail: resolution.status.detail } }
    const cliArgs = spec.args.slice(launch.args.length)
    if (this.bootPlatform() === 'win32') {
      // A Windows entry carries no environment and no shebang, so it must name a real
      // node beside the launcher — while `process.execPath` under Desktop is the
      // Electron binary, which without `ELECTRON_RUN_AS_NODE=1` starts the app instead
      // of the panel. That is the defect this path exists to prevent.
      const program = await this.nodeInterpreterPath()
      if (program === null) {
        // Removing an entry must stay possible on a machine whose node has since gone:
        // an artifact this plugin wrote cannot be left un-removable. The uninstall path
        // only compares, and the command an earlier release baked in is `process.execPath`.
        if (options.legacyCommandWhenNoNode !== true)
          return { failure: { reason: 'node', detail: NO_INTERPRETER_DETAIL } }
      }
      else {
        spec.command = program
      }
      spec.args = [launcher, ...cliArgs]
    }
    else {
      spec.command = launcher
      spec.args = cliArgs
    }
    return { spec }
  }

  /** The node that runs a JS file here, or null; the seam is `options.nodeInterpreter`. */
  private async nodeInterpreterPath(): Promise<string | null> {
    return (await (this.options.nodeInterpreter ?? nodeInterpreter)())?.path ?? null
  }

  /** The platform a boot artifact is generated for; `options.bootPlatform` pins it in a test. */
  private bootPlatform(): NodeJS.Platform {
    return this.options.bootPlatform ?? process.platform
  }

  /** Refuse a boot action that cannot produce an artifact, naming the real cause. */
  private bootUnavailable(failure: BootArtifactFailure): HomeHostedError {
    return new HomeHostedError(failure.detail, failure.reason === 'cli' ? 'CLI_NOT_FOUND' : 'NODE_NOT_FOUND')
  }

  async bootStatus(mechanism?: BootMechanism): Promise<BootStatus> {
    // Read once: the seam can be pinned per call, and three reads invite the three answers
    // to differ if it ever becomes dynamic.
    const bootPlatform = this.bootPlatform()
    const platform: BootStatus['platform'] = bootPlatform === 'linux'
      ? 'linux'
      : bootPlatform === 'darwin' ? 'darwin' : bootPlatform === 'win32' ? 'win32' : 'other'
    const artifact = await this.bootArtifact()
    if ('failure' in artifact) {
      /**
       * A missing **node** is not a reason to forget the entry that is already there.
       *
       * The page derives `installed` from `boot.mechanism !== null`, so reporting
       * `mechanism: null` here hides the uninstall button — leaving an entry a previous
       * release wrote (with the Electron command, before this fix) stranded on exactly the
       * machine whose node has since gone. That contradicts both `uninstallBoot`, which
       * deliberately still removes it, and `docs/BOOT.md`'s promise that an entry this
       * plugin wrote is never stranded.
       *
       * The CLI *did* resolve, so a spec still exists to ask the ladder with; the command it
       * carries cannot be spawned, which is fine because `status()` only compares and names
       * the artifact. Only the *new* spec is unavailable, and the detail says so.
       */
      if (artifact.failure.reason === 'node') {
        const installed = await this.installedEntryStatus(mechanism)
        if (installed !== null)
          return installed
      }
      return {
        platform,
        mechanism: null,
        recommended: null,
        state: 'unsupported',
        bootCapable: false,
        privileged: false,
        unitPath: null,
        commands: [],
        detail: artifact.failure.reason === 'cli'
          ? 'no home-hosted CLI is available, so no boot entry can be generated; install the plugin with its dependencies'
          : NO_INTERPRETER_DETAIL,
        candidates: [],
      }
    }
    return await this.ladder().status(artifact.spec, mechanism ?? this.requestedMechanism())
  }

  /**
   * The status of an entry that exists, when no new spec can be built.
   *
   * Null when nothing is installed, so the caller falls back to `unsupported`: an entry that
   * is not there is genuinely nothing to report. When one *is*, its own status is returned
   * with the reason no new one can be written appended, because both facts are true and a
   * person needs both — the entry to remove, and why the install button will not work.
   */
  private async installedEntryStatus(mechanism?: BootMechanism): Promise<BootStatus | null> {
    const artifact = await this.bootArtifact({ legacyCommandWhenNoNode: true })
    if ('failure' in artifact)
      return null
    try {
      const status = await this.ladder().status(artifact.spec, mechanism ?? this.requestedMechanism())
      if (!isInstalledState(status.state))
        return null
      return { ...status, detail: `${status.detail} [cannot generate a new entry: ${NO_INTERPRETER_DETAIL}]` }
    }
    catch {
      // An unreadable status is reported by the `unsupported` answer below.
      return null
    }
  }

  /** The mechanism the settings name, or `undefined` for `auto`. */
  private requestedMechanism(): BootMechanism | undefined {
    const choice = this.options.settings.get().autostart.mechanism
    return choice === 'auto' ? undefined : choice
  }

  async installBoot(mechanism?: BootMechanism): Promise<{ result: BootInstallResult, status: BootStatus }> {
    const artifact = await this.bootArtifact()
    if ('failure' in artifact)
      throw this.bootUnavailable(artifact.failure)
    const spec = artifact.spec

    // Read what the panel is doing *before* the install: this decides whether the
    // entry has to be started, and whether that start must stop anything first.
    const panel = await this.panelStatus()
    const before = await this.bootStatus(mechanism)
    const result = await this.ladder().install(spec, mechanism)
    if (result.ok)
      await this.retireLegacyBootEntry(spec, mechanism)
    const installed = mechanism ?? result.mechanism ?? null
    const handover = result.ok
      ? await this.bootHandoverPlan(spec, installed ?? undefined, panel, before.mechanism)
      : { detail: null, commands: [], stateDir: null, plan: null, display: [] }

    const detail = [result.detail, handover.detail].filter((line): line is string => line !== null).join('; ')
    const commands = [...result.commands, ...handover.commands]
    const current = this.options.settings.get().autostart
    this.options.settings.update({
      autostart: {
        // The preference follows the outcome for a real install, and the last
        // attempt is recorded either way so a failure is visible after a reload.
        enabled: result.ok ? true : current.enabled,
        mechanism: result.ok
          ? (mechanism ?? result.mechanism ?? current.mechanism)
          : current.mechanism,
        lastAttempt: {
          ok: result.ok,
          action: 'install',
          mechanism: result.mechanism ?? mechanism ?? null,
          detail,
          commands,
          at: Date.now(),
        },
      },
    })

    // Only now, with the intent already on disk: the helper stops the panel, and
    // this process may not survive to write anything after that.
    if (handover.plan !== null && handover.stateDir !== null) {
      const spawned = await (this.options.spawnActivation ?? spawnActivation)(handover.stateDir, handover.plan)
      this.clientCache = null
      this.tokenProof = null
      return {
        result: {
          ...result,
          detail: `${detail}; ${spawned.detail}`,
          // A helper that never started leaves the panel up, so a person needs the
          // exact steps to do it by hand.
          commands: spawned.ok ? commands : [...commands, ...handover.display],
        },
        status: await this.bootStatus(mechanism),
      }
    }

    return {
      result: { ...result, detail, commands },
      status: await this.bootStatus(mechanism),
    }
  }

  /**
   * The hand-over this install needs, if any: the plan for a detached helper, or
   * just the note explaining why the panel is being left alone.
   *
   * An install alone proves nothing: the panel the plugin drove keeps running, so
   * nothing shows whether the entry would ever start one. Starting it is the only
   * way to know. Nothing is spawned here — the caller persists the intent first,
   * because the helper stops the panel and this process may not outlive it.
   *
   * When the mechanism cannot start anything (a `Run` value, a `.desktop` file the
   * session reads at login), nothing is stopped: leaving a working panel up beats
   * killing it for an entry that would not bring it back.
   */
  private async bootHandoverPlan(
    spec: BootSpec,
    mechanism: BootMechanism | undefined,
    panel: PanelStatus,
    previousMechanism: BootMechanism | null,
  ): Promise<{ detail: string | null, commands: string[], stateDir: string | null, plan: ActivationPlan | null, display: string[] }> {
    const activation = await this.ladder().activate(spec, mechanism, previousMechanism)
    if (activation === null) {
      return {
        detail: panel.reachable
          ? `${mechanism ?? 'this mechanism'} cannot start the panel itself, so it was left running rather than stopped with nothing to bring it back`
          : null,
        commands: [],
        stateDir: null,
        plan: null,
        display: [],
      }
    }

    if (!panel.reachable) {
      return {
        detail: 'no panel is answering, so the entry was not started now; it starts the panel at boot or login',
        commands: [],
        stateDir: null,
        plan: null,
        display: [],
      }
    }
    // A panel already running under this mechanism is where this is trying to
    // get to; stopping it would only interrupt a working panel.
    if (previousMechanism !== null && previousMechanism === mechanism) {
      return {
        detail: `the panel is already running under ${mechanism}, so it was left alone`,
        commands: [],
        stateDir: null,
        plan: null,
        display: [],
      }
    }

    const deps = await this.panelControlDeps()
    if (deps.launch === null)
      throw new HomeHostedError((await this.cli()).resolution.status.detail, 'CLI_NOT_FOUND')
    // A complete argv, so the helper's `spawnSync(STOP[0], …)` names a program: a script
    // launch's own args start with the entry file, which Windows cannot spawn at all
    // (`EFTYPE`, measured) and POSIX can only run because of its shebang and mode bit.
    // Resolved here, before the helper exists, so a refusal leaves no artifact behind.
    const stop = await launchArgv(deps.launch, ['down', '--home', deps.home], deps.nodeInterpreter ?? nodeInterpreter)
    if (stop === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')

    const retire = activation.retired.length > 0 ? `; retiring ${activation.retired.join(', ')}` : ''
    return {
      detail: `handing the panel to ${mechanism ?? 'the entry'} now; the page shows the panel again when it answers${retire}`,
      commands: [],
      stateDir: deps.stateDir,
      display: [...activation.display, ...activation.retireDisplay],
      plan: {
        commands: activation.commands,
        requires: activation.requires.commands,
        files: activation.requires.files,
        // The CLI's own `down`, never the mechanism's `restart`: home-hosted
        // refuses to start a second panel while `run.json` names a live pid, so
        // the old one has to be gone first or the entry just fails while the
        // orphan keeps the port.
        stop,
        detach: activation.stop,
        oldPid: panel.pid,
        retire: activation.retire,
        logPath: activationLogPath(deps.stateDir),
      },
    }
  }

  async uninstallBoot(mechanism?: BootMechanism): Promise<{ result: BootInstallResult, status: BootStatus }> {
    // A missing node never blocks removal: the spec an uninstall needs only names the
    // artifact and its marker, and leaving an entry nobody can delete is worse than the
    // command it carries while it is being deleted.
    const artifact = await this.bootArtifact({ legacyCommandWhenNoNode: true })
    if ('failure' in artifact)
      throw this.bootUnavailable(artifact.failure)
    const spec = artifact.spec
    const result = await this.ladder().uninstall(spec, mechanism)
    if (result.ok)
      await this.retireLegacyBootEntry(spec, mechanism)
    const current = this.options.settings.get().autostart
    this.options.settings.update({
      autostart: {
        ...current,
        enabled: result.ok ? false : current.enabled,
        lastAttempt: {
          ok: result.ok,
          action: 'uninstall',
          mechanism: result.mechanism ?? mechanism ?? null,
          detail: result.detail,
          commands: result.commands,
          at: Date.now(),
        },
      },
    })
    return { result, status: await this.bootStatus(mechanism) }
  }

  /**
   * Remove the pre-per-instance artifact once this state root has its own.
   *
   * An install that used to write `home-hosted` now writes `home-hosted-<hash>`,
   * and a machine left with both would autostart the panel twice — or keep
   * starting it from an entry the page no longer reports. Only an artifact
   * carrying this plugin's marker is touched, so somebody else's unit survives.
   */
  private async retireLegacyBootEntry(spec: BootSpec, mechanism?: BootMechanism): Promise<void> {
    if (spec.unitName === LEGACY_BOOT_UNIT_NAME)
      return
    const legacy = { ...spec, unitName: LEGACY_BOOT_UNIT_NAME }
    try {
      const status = await this.ladder().status(legacy, mechanism)
      if (status.unitPath === null || status.state === 'not-installed' || status.state === 'unsupported')
        return
      // Only a real file path is checkable: a Windows provider reports a registry
      // key (`HKCU\…`, not absolute) or `null`, so requiring `existsSync` would
      // always bail there and the legacy entry would never retire. A provider that
      // reports a path already proved ownership in `status()`.
      if (path.isAbsolute(status.unitPath) && !fs.existsSync(status.unitPath))
        return
      await this.ladder().uninstall(legacy, status.mechanism ?? mechanism)
    }
    catch {
      // A legacy entry we cannot retire is reported by the boot status the page
      // reads; failing the install over it would be worse.
    }
  }

  // -------------------------------------------------------------------------
  // Panel lifecycle
  // -------------------------------------------------------------------------

  /**
   * The installed entry's own start or stop; null when nothing installed can do it.
   *
   * Whoever supervises the panel may change its state; the reason the CLI is wrong
   * in both directions is in `.agentDocs/gotchas/boot-platforms.md`.
   */
  private async bootControl(action: 'start' | 'stop'): Promise<BootControlResult | null> {
    const artifact = await this.bootArtifact()
    if ('failure' in artifact)
      return null
    const spec = artifact.spec
    try {
      // The configured mechanism, so the entry that acts is the one the page names;
      // `control()` reads the status once and reports which entry it used.
      return await this.ladder().control(spec, action, this.requestedMechanism())
    }
    catch {
      return null
    }
  }

  /** Run an entry's steps in order (a daemon's `bootstrap` must precede its `kickstart`). */
  private async runControl(control: BootControlResult, action: 'start' | 'stop'): Promise<PanelControlResult | null> {
    if (control.commands.length === 0)
      return { ok: false, detail: `${control.mechanism} produced no command to ${action} the panel` }
    for (const step of control.commands) {
      const [program, ...args] = step
      if (program === undefined)
        return { ok: false, detail: `${control.mechanism} produced an empty ${action} command` }
      const result = this.options.execControl !== undefined
        ? await this.options.execControl(step)
        : await run(program, args, { timeoutMs: PANEL_CONTROL_STEP_TIMEOUT_MS })
      if (result.code !== 0) {
        const reason = failureOutput(result) ?? `${program} exited ${String(result.code)}`
        return {
          ok: false,
          detail: `${control.mechanism} could not ${action} the panel: ${reason}; run \`${control.display.join(' && ')}\` by hand to see why`,
        }
      }
    }
    return null
  }

  private controlWaitMs(): number {
    return this.options.controlWaitMs ?? PANEL_CONTROL_WAIT_MS
  }

  /** Wait for the panel to answer, up to the deadline; null means it never did. */
  private async awaitPanelAnswer(deadlineMs = this.controlWaitMs()): Promise<{ url: string, version: string | null } | null> {
    const until = Date.now() + deadlineMs
    for (;;) {
      const runtime = this.runtime()
      if (runtime !== null && await probePanel(runtime.url))
        return { url: runtime.url, version: runtime.version }
      if (Date.now() >= until)
        return null
      await new Promise(resolve => setTimeout(resolve, PANEL_CONTROL_POLL_MS))
    }
  }

  /** Wait for the panel to stop answering; false means it still answers. */
  private async awaitPanelSilent(deadlineMs = this.options.controlWaitMs ?? PANEL_STOP_WAIT_MS): Promise<boolean> {
    const until = Date.now() + deadlineMs
    for (;;) {
      const runtime = this.runtime()
      if (runtime === null || !await probePanel(runtime.url))
        return true
      if (Date.now() >= until)
        return false
      await new Promise(resolve => setTimeout(resolve, PANEL_CONTROL_POLL_MS))
    }
  }

  /**
   * The port a port-conflict action should act on: the one the caller named, else the one the
   * panel will try to bind — the configured port, falling back to the plugin's own preferred port
   * setting. Never the wildcard `0`: an unknown port is reported, not guessed.
   */
  private portArg(requested: unknown): number {
    if (typeof requested === 'number' && Number.isInteger(requested) && requested >= 1 && requested <= 65535)
      return requested
    const port = this.configuredPort() ?? this.options.settings.get().panel.port
    if (port === null)
      throw new HomeHostedError('no panel port is configured, so there is no port to inspect', 'NO_PANEL_PORT')
    return port
  }

  /**
   * Pids a port action must never stop: this process, and whatever answers as the panel right now.
   *
   * The first is the dsh hosting this page — killing it would end the session the person is
   * clicking in. The second is the panel itself, which is a thing to stop through `down` so its
   * supervised servers are handled, not through a raw process kill.
   */
  private protectedPids(): number[] {
    const pids = [process.pid]
    const runtime = this.runtime()
    if (runtime !== null && typeof runtime.pid === 'number')
      pids.push(runtime.pid)
    return pids
  }

  /** Who holds the panel's port, so the page can offer to free it. Read-only. */
  async portHoldersNow(requested?: number): Promise<{ port: number, holders: PortHolder[], failure: string | null }> {
    const port = this.portArg(requested)
    const lookup = await portHolders(port)
    return {
      port,
      // A protected pid is still listed — the page must show *what* is there — but flagged, so the
      // offer to kill it is never made for something this plugin would refuse anyway.
      holders: lookup.holders.map(holder => ({ ...holder, protected: this.protectedPids().includes(holder.pid) })),
      failure: lookup.failure,
    }
  }

  /** Stop whatever holds the panel's port, then confirm it is actually free. */
  async claimPortNow(requested?: number): Promise<PanelControlResult & { port: number }> {
    const port = this.portArg(requested)
    const result = await claimPort({ port, protect: this.protectedPids() })
    // The panel may now be able to start where it could not; the page refetches status anyway.
    this.clientCache = null
    this.tokenProof = null
    return { ok: result.ok, detail: result.detail, port }
  }

  /**
   * Start the panel: through its autostart entry when one supervises it, else
   * through the preferred CLI's `up`, which detaches itself.
   *
   * `applyPanelPort` runs either way: the port lives in the panel's own settings,
   * and the entry's `up --foreground` reads the same state root.
   */
  async startPanelNow(): Promise<PanelControlResult> {
    // A start, however it was asked for, undoes an earlier stop — otherwise the automatic start
    // would stay suppressed for the rest of the session after one manual restart.
    this.panelStoppedByUser = false
    const { resolution } = await this.cli()
    const deps = await this.panelControlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')
    const runtime = this.runtime()
    if (runtime !== null && await probePanel(runtime.url)) {
      return { ok: true, detail: 'a panel is already answering', url: runtime.url, version: runtime.version }
    }
    this.applyPanelPort()

    const control = await this.bootControl('start')
    if (control !== null) {
      const refused = await this.runControl(control, 'start')
      if (refused !== null)
        return refused
      const answered = await this.awaitPanelAnswer()
      this.clientCache = null
      return answered !== null
        ? { ok: true, detail: `the panel was started by its ${control.mechanism} entry`, url: answered.url, version: answered.version }
        : { ok: false, detail: `${control.mechanism} was told to start the panel, but it did not answer within ${this.controlWaitMs() / 1000}s; check the entry's own output` }
    }

    const result = await startPanelProcess(deps)
    this.clientCache = null
    return result
  }

  /**
   * Stop the panel the plugin drives, and the non-persistent servers it supervises.
   *
   * Through the installed entry when there is one ({@link bootControl}), else the
   * CLI's `down`. A persistent entry survives the panel, so this usually answers
   * normally; if this process *is* a non-persistent one of those servers the answer
   * may never arrive, and the page treats a dropped call as "the panel is stopping"
   * rather than a failure.
   */
  async stopPanelNow(): Promise<PanelControlResult> {
    const { resolution } = await this.cli()
    const runtime = this.runtime()
    if (runtime === null || !await probePanel(runtime.url)) {
      return { ok: true, detail: 'no panel is answering, so there was nothing to stop' }
    }
    const deps = await this.panelControlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')

    const control = await this.bootControl('stop')
    if (control !== null) {
      const refused = await this.runControl(control, 'stop')
      if (refused !== null)
        return refused
      if (await this.awaitPanelSilent()) {
        this.clientCache = null
        this.tokenProof = null
        return { ok: true, detail: `the panel was stopped by its ${control.mechanism} entry; the servers it supervised stopped with it` }
      }
      // The entry was stopped but the panel still answers: it is not the panel that
      // entry supervises (started by the CLI earlier), so the CLI is the right stop
      // for it after all.
      const fallback = await stopPanelProcess(deps)
      this.clientCache = null
      this.tokenProof = null
      return fallback
    }

    const result = await stopPanelProcess(deps)
    this.clientCache = null
    this.tokenProof = null
    return result
  }

  /**
   * Replace an answering panel with the preferred copy.
   *
   * Two questions have to be answered, and they are not the same one:
   *
   * *Does a panel come back?* Only an `autostart` entry starts one, and the entry that does it
   * is the managed one. *Does this session survive?* `down` stops every non-persistent server,
   * so a session the panel spawned without `persistent` would not be there to see it.
   *
   * The work goes to a detached helper that outlives this process, and it stops and starts the
   * panel **through the installed entry** when one supervises it — see `spawnTakeover`.
   */
  async takeoverPanel(force = false): Promise<PanelControlResult> {
    const { resolution } = await this.cli()
    const deps = await this.panelControlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')

    const runtime = this.runtime()
    if (runtime === null || !(await probePanel(runtime.url)))
      return await this.startPanelNow()

    if (runtime.version !== null && resolution.status.version !== null && runtime.version === resolution.status.version) {
      return { ok: true, detail: `the answering panel is already ${runtime.version}`, url: runtime.url, version: runtime.version }
    }

    const live = await this.liveEntries()
    // Asked of the **managed** entry, never of `selfEntryId()`. The old guard tested whether the
    // answering panel had spawned *this* process, so a panel started by anything else — a
    // hand-run `up`, a distro unit, another supervisor — refused every replacement with
    // `TAKEOVER_UNSAFE`, which is exactly the case the page is most needed for: two copies
    // disagreeing.
    const managed = live.get(this.options.defaultEntryId) ?? null
    const managedStartsAtBoot = managed !== null && managed.config.autostart === true

    if (!force) {
      if (!managedStartsAtBoot) {
        throw new HomeHostedError(
          `replacing the panel stops it, and only an autostart entry starts one again: adopt the "${this.options.defaultEntryId}" entry with autostart first, or pass force`,
          'TAKEOVER_UNSAFE',
        )
      }
      // Only a fact when the panel really spawned us: then `down` is the command that decides
      // whether this session outlives the swap.
      const selfId = this.selfEntryId()
      const self = selfId === null ? null : live.get(selfId) ?? null
      if (selfId !== null && (self?.config.persistent ?? false) !== true) {
        throw new HomeHostedError(
          `this session runs as the panel's "${selfId}" server and is not persistent, so replacing the panel would stop it: make that entry persistent first, or pass force`,
          'TAKEOVER_UNSAFE',
        )
      }
    }

    // An installed entry is the only thing that may change the panel's state: `Restart=always`
    // turns the CLI's `down` into a restart, and a CLI `up` beside an installed entry leaves the
    // unit reporting `enabled-failing` while a panel answers. Both halves come from the entry
    // when it offers them, so the helper never races its own mechanism.
    const stop = await this.bootControl('stop')
    const start = await this.bootControl('start')
    const control = stop !== null && start !== null
      ? { mechanism: stop.mechanism, stop: stop.commands, start: start.commands }
      : null
    const result = await spawnTakeover(deps, runtime.pid, { control })
    this.clientCache = null
    this.tokenProof = null
    return result
  }

  /**
   * Install the pinned range globally, so the `global` preference has a copy to run.
   *
   * The cache is **dropped** rather than left to expire: it holds the answer for the current
   * `prefer`, and a `global` install immediately followed by a status read would otherwise
   * serve a cached "not found" for up to a minute — the person installs the thing and the page
   * still says it is missing.
   */
  async installGlobalCli(): Promise<PanelControlResult & { output?: string }> {
    const result = await (this.options.installGlobal ?? installGlobal)(EXPECTED_RANGE)
    this.cliCache = null
    return { ok: result.ok, detail: result.detail, output: result.output }
  }

  /**
   * Start the panel because dsh started, when the setting is on and it is not already up.
   *
   * The everyday case this exists for: someone runs dsh to drive their servers and the panel is
   * down, so previously they had to click Start — or configure machine-level autostart for a
   * panel they may only ever use through dsh. Reusing {@link startPanelNow} rather than writing
   * a second `up` is deliberate: that path already probes before spawning, defers to an installed
   * boot entry, and applies the configured port, and a parallel implementation would drift from
   * every one of those rules within a release.
   *
   * It does **not** install a boot entry: that stays the explicit Autostart toggle, because it
   * needs elevation and changes what the machine does outside dsh.
   *
   * Returns the detail for the page, and never throws — a startup that cannot reach a CLI is a
   * sentence on the status card, not a failed dsh start.
   */
  async startPanelWithDsh(): Promise<PanelControlResult> {
    const off = (detail: string): PanelControlResult => {
      this.startupStartDetail = detail
      return { ok: false, detail }
    }
    if (!this.options.settings.get().autostartWithDsh)
      return off('the panel is not started with dsh; that setting is off')
    if (this.panelStoppedByUser)
      return off('the panel was stopped in this session, so it is left down until dsh starts again')
    // `startPanelNow` already answers a running panel without spawning anything.
    try {
      const result = await this.startPanelNow()
      this.startupStartDetail = result.detail
      return result
    }
    catch (error) {
      return off(`the panel could not be started: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  /** What the last automatic start did, so the page can report it without doing it again. */
  startupStart(): string | null {
    return this.startupStartDetail
  }

  /** Re-assert an entry that is already installed: a node or CLI upgrade moves the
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
      await this.repairBootEntry()
      await this.migrateBootEntryName()
      return
    }
    // A managed entry that someone deleted (by mistake, from the panel or by hand)
    // stays "managed" in settings with nothing to manage, which is the state the
    // page reports as a missing entry. Recreate it — the toggle is the intent.
    await this.ensureManagedEntry()
    await this.repairManagedCommand()
    await this.repairBootEntry()
    await this.migrateBootEntryName()
  }

  /**
   * An upgrade from a release that named every artifact `home-hosted` leaves
   * that one behind while this state root now writes its own name. Once our own
   * artifact is in place, the old one is retired — otherwise the machine
   * autostarts the panel twice, or from an entry the page no longer reports.
   */
  private async migrateBootEntryName(): Promise<void> {
    if (!this.options.settings.get().autostart.enabled)
      return
    const artifact = await this.bootArtifact()
    if ('failure' in artifact || artifact.spec.unitName === LEGACY_BOOT_UNIT_NAME)
      return
    const spec = artifact.spec
    try {
      const own = await this.bootStatus()
      if (own.state !== 'enabled-running' && own.state !== 'enabled-failing' && own.state !== 'installed-disabled')
        return
      await this.retireLegacyBootEntry(spec, own.mechanism ?? undefined)
    }
    catch {
      // reported by the boot status the page reads
    }
  }

  /**
   * Put back a managed entry that no longer exists, while its intent still wants
   * autostart. A paused intent is a deliberate stop and is left alone.
   *
   * Called from startup `reconcile()` as well as the status read, because a person
   * who deletes the entry from the panel is looking at the page right then — not
   * at the next plugin start. A failed attempt is not repeated for a while, so a
   * config that cannot be written does not turn every poll into a write.
   */
  private async ensureManagedEntry(): Promise<void> {
    const { settings } = this.options
    const id = this.options.defaultEntryId
    if (this.options.surface === 'desktop')
      return
    if (!settings.get().manageDsh || !settings.intentFor(id).autostart)
      return
    // Claim the attempt before the first await, so two status calls racing each
    // other cannot both decide to create the same entry.
    const now = Date.now()
    if (now - this.entryRecoveryAt < ENTRY_RECOVERY_INTERVAL_MS)
      return
    this.entryRecoveryAt = now
    if ((await this.entriesStatus()).every(entry => entry.intent.id !== id || entry.exists))
      return
    try {
      await this.writeOwned({ ...settings.intentFor(id), autostart: true })
    }
    catch {
      // an unwritable config is reported by the status the page reads
    }
  }

  /**
   * Re-point a managed `dsh` row that runs the wrong dsh.
   *
   * A row created before the launcher existed, or by an older release that took
   * whatever PATH answered, keeps starting that copy — and no click would fix
   * it, because the plugin only writes the row when the toggle is applied. So
   * the drift is repaired where the entry's existence is already checked, under
   * the same throttle, and only for a row this plugin owns.
   */
  private async repairManagedCommand(): Promise<void> {
    const id = this.options.defaultEntryId
    if (this.options.surface === 'desktop')
      return
    if (!this.options.settings.get().manageDsh || !this.options.settings.intentFor(id).autostart)
      return
    const now = Date.now()
    // Its own throttle: the entry-recovery one is claimed by every status read,
    // so sharing it would mean this repair never gets a turn.
    if (now - this.commandRepairAt < ENTRY_RECOVERY_INTERVAL_MS)
      return
    this.commandRepairAt = now
    if (this.snapshots()[id] === undefined)
      return
    const live = (await this.liveEntries()).get(id)?.config ?? null
    if (live === null || !needsLauncherRepair(live))
      return
    const repair = await this.dshCommandRepair(live)
    if (repair === null)
      return
    try {
      await this.writeOwned({ ...this.options.settings.intentFor(id), autostart: true })
    }
    catch {
      // reported by the status the page reads
    }
  }

  /** Re-assert the boot entry when the OS still has it but it stopped working. */
  private async repairBootEntry(): Promise<void> {
    if (!this.options.settings.get().autostart.enabled)
      return
    const status = await this.bootStatus()
    if (status.state !== 'enabled-failing' && status.state !== 'installed-disabled')
      return
    // Belt on top of the probe: a file-backed entry is only repaired when the file
    // is actually there, so a reporting slip can never turn startup into an install.
    const fileBacked = status.mechanism === 'systemd-user'
      || status.mechanism === 'systemd-system'
      || status.mechanism === 'xdg-autostart'
      || status.mechanism === 'launchd-agent'
      || status.mechanism === 'launchd-daemon'
    if (fileBacked && (status.unitPath === null || !fs.existsSync(status.unitPath)))
      return
    // `enabled-failing` is exactly what a system unit that runs the panel as root
    // looks like once a server refuses to run as root, so this repair now rewrites
    // it with the account resolved above. A *working* entry is deliberately not
    // touched: re-installing stops the panel and hands it to the entry, which is a
    // person's decision, not a startup side effect — and the status detail names
    // the wrong account so the page's install button is an informed choice.
    try {
      await this.installBoot()
    }
    catch {
      // a failed repair is reported by the status the page reads
    }
  }

  // -------------------------------------------------------------------------
  // Status
  // -------------------------------------------------------------------------

  async status(refresh = false): Promise<HomeHostedStatus> {
    // A person pressing Refresh wants the panel asked now, not what it said a while ago.
    if (refresh)
      this.refusals.clear()
    // Resolve the client first: the credential it proves decides which write path is
    // available, and the page should see the state after that, not before. A
    // failure here is not a failed read — the page polls this, and a mistyped
    // `homeHostedCommand` must degrade to the config file rather than blank it.
    let client: PanelClient | null = null
    let clientError: string | null = null
    try {
      client = await this.tryClient()
    }
    catch (error) {
      clientError = error instanceof Error ? error.message : String(error)
    }
    const panel = await this.panelStatus()
    const { resolution, launcher, launcherVersion } = await this.cli()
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
    await this.ensureManagedEntry()
    await this.repairManagedCommand()
    let managedCount: number | undefined
    let servers: ServerEntryView[] = []
    let lastError: string | null = null
    if (client !== null) {
      try {
        servers = await client.listServers(this.managedWorkspace())
      }
      catch (error) {
        lastError = error instanceof Error ? error.message : String(error)
      }
    }
    if (client === null || lastError !== null) {
      if (panel.reachable)
        lastError ??= clientError ?? panel.detail
      const { servers: views, file } = this.fileServers(this.options.home, this.managedWorkspace())
      servers = views
      managedCount = views.length
      lastError ??= file.error
      // Report schema drift here without hiding entries on other panels.
      lastError ??= schemaRefusal(file.raw?.meta, `servers.config.json in ${this.managedWorkspace()}`, !file.exists)
    }

    return {
      defaultEntryId: this.options.defaultEntryId,
      lanAddress: detectLanAddress(),
      surface: this.options.surface ?? 'web',
      workspace: this.managedWorkspace(),
      workspaces: await this.workspaceSummaries(this.options.home, client, managedCount).catch(() => []),
      legacyRoot: isLegacyRoot(this.options.home),
      panel,
      panelRoot: this.options.home,
      panelRootSource: this.options.panelHomeSource ?? 'instance',
      bootUnitName: bootUnitName(this.options.stateDir),
      instances: await this.instances(refresh),
      boot: await this.bootStatus(),
      entries: this.describeEntries(new Map(servers.map(view => [view.id, { view, config: view.config }]))),
      servers,
      settings: this.options.settings.get(),
      cli,
      lastError,
    }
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
    return foreign ? defaultWorkspace(home) : this.managedWorkspace()
  }

  /**
   * A mechanism a caller named, or `undefined` for "let the host choose".
   *
   * The cast this replaced accepted any string, so a mistyped `systemd_user` reached the
   * ladder, found no provider and came back as **"no boot mechanism is available on linux"** —
   * false, since mechanisms are available, and silent about the actual mistake. Naming what
   * would be accepted is the fix; the list comes from the shared constant, so this cannot
   * suggest a mechanism that does not exist.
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
    const suggestion = suggestName(String(endpoint), RPC_ENDPOINT_NAMES)
    const meant = suggestion === null ? '' : `; did you mean "${suggestion}"?`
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
          await this.skillSync
        return await this.status()
      }

      case 'workspaces.list': {
        const target = await this.targetHome(input.home)
        if (target.foreign) {
          this.mechanismFor(endpoint, input.via)
          return await this.workspaceSummaries(target.home, input.via === 'file' ? null : await this.storedForeignClient(target.home))
        }
        return await this.workspaceSummaries(target.home, await this.tryClient().catch(() => null))
      }

      case 'servers.list': {
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign) {
          // A panel that is not answering is still a readable config: the page's
          // degraded view must not turn into an empty list.
          const client = await this.tryClient()
          return client === null ? this.fileServers(target.home, workspace).servers : await client.listServers(workspace)
        }
        const via = this.mechanismFor('servers.list', input.via)
        // A read never mints a credential: it uses one this plugin already holds
        // for that panel, and otherwise reads the config file it can always read.
        if (via === 'api')
          return await (await this.foreignClient(target.home)).listServers(workspace)
        const client = input.via === undefined ? await this.storedForeignClient(target.home) : null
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
        return this.listForeign(target.home, workspace)
      }

      case 'servers.get':
        return await (await this.requireClient()).getServer(String(input.id), this.callWorkspace(input, this.options.home, false))

      case 'servers.create': {
        const entry = input.entry as ServerEntry
        if (typeof entry?.id !== 'string' || !ENTRY_ID_PATTERN.test(entry.id))
          throw new HomeHostedError('a server entry needs an id matching ^[a-z0-9][a-z0-9_-]*$', 'INVALID_ID')
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign)
          return await (await this.requireClient()).createServer(entry, workspace)
        return this.mechanismFor('servers.create', input.via) === 'api'
          ? await (await this.foreignClient(target.home)).createServer(entry, workspace)
          : this.createForeign(target.home, entry, workspace)
      }

      case 'servers.update': {
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const patch = (input.patch ?? {}) as ServerEntryPatch
        // Refused before either path runs, so an API that answers and a file that
        // does not give the same answer: the panel's patch schema declares
        // `restart`/`health`/`stop` optional but not nullable, so a `null` group is
        // a 400 there and an unbootable config here. Both paths apply the same rule.
        const refusal = nullGroupRefusal(patch as Record<string, unknown>, SERVER_MERGE_KEYS)
        if (refusal !== null)
          throw new HomeHostedError(refusal, 'INVALID_PATCH')
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (!target.foreign)
          return await (await this.requireClient()).updateServer(id, patch, workspace)
        return this.mechanismFor('servers.update', input.via) === 'api'
          ? await (await this.foreignClient(target.home)).updateServer(id, patch, workspace)
          : this.updateForeign(target.home, id, patch, workspace)
      }

      case 'servers.delete': {
        const id = String(input.id)
        const target = await this.targetHome(input.home)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          return this.mechanismFor('servers.delete', input.via) === 'api'
            ? await (await this.foreignClient(target.home)).deleteServer(id, workspace).then(() => ({ id, workspace, home: target.home, via: 'api' as const }))
            : this.deleteForeign(target.home, id, workspace)
        }
        if (id === this.selfEntryId()) {
          throw new HomeHostedError(
            `"${id}" is the entry this very process runs as, and deleting it stops this session; `
            + 'pause it (autostart off) or restore it instead',
            'SELF_ENTRY',
          )
        }
        await (await this.requireClient()).deleteServer(id, workspace)
        return { id, workspace }
      }

      case 'servers.start': {
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          if (this.mechanismFor('servers.start', input.via) === 'api') {
            await (await this.foreignClient(target.home)).startServer(id, workspace)
            return { home: target.home, workspace, id, action: 'start', via: 'api' }
          }
          return await this.lifecycleForeign(target.home, 'start', id, workspace)
        }
        await (await this.requireClient()).startServer(id, workspace)
        return await this.entriesStatus()
      }

      case 'servers.stop': {
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          if (this.mechanismFor('servers.stop', input.via) === 'api') {
            await (await this.foreignClient(target.home)).stopServer(id, workspace)
            return { home: target.home, workspace, id, action: 'stop', via: 'api' }
          }
          return await this.lifecycleForeign(target.home, 'stop', id, workspace)
        }
        await (await this.requireClient()).stopServer(id, workspace)
        return await this.entriesStatus()
      }

      case 'servers.restart': {
        const target = await this.targetHome(input.home)
        const id = String(input.id)
        const workspace = this.callWorkspace(input, target.home, target.foreign)
        if (target.foreign) {
          if (this.mechanismFor('servers.restart', input.via) === 'api') {
            await (await this.foreignClient(target.home)).restartServer(id, workspace)
            return { home: target.home, workspace, id, action: 'restart', via: 'api' }
          }
          return await this.lifecycleForeign(target.home, 'restart', id, workspace)
        }
        if (input.handoff === true)
          return await this.handoffDsh(id, workspace)
        await (await this.requireClient()).restartServer(id, workspace)
        return await this.entriesStatus()
      }

      case 'servers.freePort':
        return await (await this.requireClient()).freePort(String(input.id), this.callWorkspace(input, this.options.home, false))

      case 'entries.apply': {
        const intents = Array.isArray(input.intents) ? input.intents as EntryIntent[] : []
        return await this.applyIntents(intents)
      }

      case 'entries.remove':
        return await this.removeManagedEntry(String(input.id))

      case 'entries.restore':
        return await this.restoreEntry(String(input.id))

      case 'ui.manage': {
        const target = await this.targetHome(input.home)
        if (target.foreign)
          this.mechanismFor('ui.manage', input.via)
        return await this.uiManage(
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
        return await this.installBoot(this.mechanismArg(input.mechanism))

      case 'boot.uninstall':
        return await this.uninstallBoot(this.mechanismArg(input.mechanism))

      case 'boot.verify':
        return await this.bootStatus()

      case 'panel.start':
        return await this.thenSharedAccount(this.startPanelNow())

      case 'panel.stop':
        /**
         * A Stop is the person's intent for this session, so it is recorded **before** the
         * attempt: a stop that half-worked must not leave the panel eligible for the automatic
         * start to bring back, which is the one outcome nobody asked for. A later explicit
         * Start clears it again (see `startPanelNow`).
         */
        this.panelStoppedByUser = true
        return await this.stopPanelNow()

      case 'panel.takeover':
        return await this.thenSharedAccount(this.takeoverPanel(input.force === true))

      case 'panel.portHolders':
        return await this.portHoldersNow(typeof input.port === 'number' ? input.port : undefined)

      case 'panel.claimPort':
        return await this.claimPortNow(typeof input.port === 'number' ? input.port : undefined)

      case 'panel.reclaimToken':
        return await this.reclaimPanelToken()

      /**
       * The locked-out recovery path: the panel's own `account reset`, so a person who cannot
       * sign in does not also need a terminal. Returns the new secret once.
       *
       * The account is named explicitly and never left to the CLI's `recoveryTarget`. That
       * target picks the highest-ranked `admin` account, and the one an earlier release of this
       * plugin minted is exactly that shape — enabled, admin, all workspaces — so a bare
       * `account reset` would replace the plugin's credential instead of the person's and report success while locking
       * the plugin out of the panel it manages.
       */
      case 'panel.resetPassword': {
        const reset = await resetPanelPassword({
          home: this.options.home,
          accountId: defaultAccountId(this.options.home, PROGRAM_ACCOUNT_IDS),
          exec: async (args, env) => await this.cliExec(args, env),
        })
        if (!reset.ok)
          throw new HomeHostedError(reset.detail, 'PASSWORD_NOT_RESET')
        return { ok: true, password: reset.password, detail: reset.detail }
      }

      /**
       * The panel's console, read from disk: no session, no API token, and no
       * dependence on the panel answering. This is the diagnostic that still works
       * in the case it exists for — a panel that is up but misbehaving.
       */
      case 'panel.console': {
        const requested = typeof input.lines === 'number' ? input.lines : Number.NaN
        const lines = Number.isFinite(requested)
          ? Math.min(Math.max(Math.trunc(requested), 0), CONSOLE_MAX_LINES)
          : CONSOLE_DEFAULT_LINES
        return readPanelConsole(this.options.home, { lines })
      }

      /**
       * The agent skill the panel CLI publishes. It belongs to whichever `home-hosted` CLI drives
       * this panel, so a name other than this one is read by that CLI or not at all.
       */
      case 'skills.manage': {
        const action = input.action
        if (action !== 'status' && action !== 'install' && action !== 'uninstall')
          throw new HomeHostedError('skills.manage takes action status, install or uninstall', 'BAD_REQUEST')
        return await this.skillsManage(action)
      }

      case 'cli.installGlobal':
        return await this.installGlobalCli()

      default:
        // The valid names are in hand, so the refusal can name the one probably meant. It stays
        // silent when nothing is close — a wrong hint sends a reader somewhere that cannot be
        // what they wanted, which is worse than making them consult the list.
        throw new HomeHostedError(`unknown endpoint "${String(endpoint)}"${meant}`, 'UNKNOWN_ENDPOINT')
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
