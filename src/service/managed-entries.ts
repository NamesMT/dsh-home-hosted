/**
 * The entries this plugin manages in the panel, dsh's own first: adopting, restoring and repairing
 * them. Writes go through the API when the credential may, else straight to the config file.
 */
import path from 'node:path'
import process from 'node:process'
import type { EntryIntent, ManagedEntryStatus, ServerEntry, ServerEntryPatch, ServerEntryView } from '../shared/contracts.js'
import { isOnPortConflict, isRecord, ON_PORT_CONFLICT_POLICIES } from '../shared/contracts.js'
import { findEntry, patchEntry, readConfig, removeEntry as removeConfigEntry, upsertEntry, writeConfig } from '../home-hosted/config-file.js'
import { DEFAULT_WORKSPACE, serversFile } from '../home-hosted/layout.js'
import { buildDshEntry, detectProfile, launcherRepair, needsLauncherRepair, resolveDshLaunch } from '../home-hosted/dsh-entry.js'
import type { DshLaunch } from '../home-hosted/dsh-entry.js'
import { defaultIntent, isCreatedEntry, ownedDrift, ownedPatch, restorePatch, snapshotOwned } from '../home-hosted/entries.js'
import { portHolders } from '../home-hosted/port.js'
import { spawnDetached } from '../home-hosted/panel-control.js'
import { launchArgv, NO_INTERPRETER_DETAIL } from '../home-hosted/node-interpreter.js'
import { PanelError } from '../home-hosted/panel.js'
import { type HealthReads, readRuntime, probePanel, pidAlive } from '../home-hosted/runtime.js'
import { dshHome } from '../util/paths.js'
import { readJson, writeJsonAtomic } from '../util/fsx.js'
import type { PanelCli } from './cli.js'
import type { PanelConnection } from './connection.js'
import { HomeHostedError } from './error.js'
import { ENTRY_ID_PATTERN, managedWorkspace, selfEntryId, writtenBy } from './facts.js'
import type { HomeHostedServiceOptions } from './options.js'
import { foreignView } from './panel-files.js'

/** How often a deleted managed entry may be put back from the status read. */
const ENTRY_RECOVERY_INTERVAL_MS = 30_000

export interface LiveEntry {
  view: ServerEntryView
  config: ServerEntry
}

export class ManagedEntries {
  /** When a missing managed entry was last put back, so a poll cannot become a write loop. */
  private entryRecoveryAt = 0
  /** When a managed row was last re-pointed at the pinned dsh, for the same reason. */
  private commandRepairAt = 0
  private readonly snapshotsFile: string

  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'stateDir' | 'defaultEntryId' | 'surface' | 'settings' | 'projectDir' | 'resolveDsh'>,
    private readonly cli: Pick<PanelCli, 'resolve' | 'nodeSource'>,
    private readonly connection: Pick<PanelConnection, 'tryClient' | 'writeClient' | 'requireClient'>,
    private readonly webServer: () => { port: number | null },
  ) {
    this.snapshotsFile = path.join(options.stateDir, 'snapshots.json')
  }

  private projectDir(): string {
    return this.options.projectDir ?? process.cwd()
  }

  private async resolveDsh(dshHome: string, projectDir: string | null = this.projectDir()): Promise<DshLaunch | null> {
    return await (this.options.resolveDsh ?? (options => resolveDshLaunch(options)))({
      dshHome,
      stateDir: this.options.stateDir,
      projectDir,
    })
  }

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
      return raw.workspace === managedWorkspace() ? raw.entries as Record<string, ServerEntry> : {}
    // A file from before workspaces: there was one workspace, and it was `default`.
    return managedWorkspace() === DEFAULT_WORKSPACE ? raw as Record<string, ServerEntry> : {}
  }

  private saveSnapshots(snapshots: Record<string, ServerEntry>): void {
    writeJsonAtomic(this.snapshotsFile, { version: 2, workspace: managedWorkspace(), entries: snapshots }, 0o600)
  }

  async liveEntries(reads?: HealthReads): Promise<Map<string, LiveEntry>> {
    const map = new Map<string, LiveEntry>()
    const client = await this.connection.tryClient(reads)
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
    const workspace = managedWorkspace()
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
   * The repair for an existing entry that does not run through the stable launcher, such as a
   * clone's build output written by an earlier release.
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
    const client = await this.connection.writeClient()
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

    const workspace = managedWorkspace()
    const read = readConfig(this.options.home, workspace)
    if (read.error !== null)
      throw new HomeHostedError(read.error, 'CONFIG_UNREADABLE')
    let raw = read.raw ?? {}
    if (findEntry(raw, intent.id) !== null) {
      writeConfig(this.options.home, patchEntry(raw, intent.id, { ...patch, ...(repair ?? {}) }), writtenBy(this.options.home), workspace)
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
      writeConfig(this.options.home, upsertEntry(raw, { ...entry, autostart: false }), writtenBy(this.options.home), workspace)
      raw = readConfig(this.options.home, workspace).raw ?? raw
      writeConfig(this.options.home, patchEntry(raw, intent.id, { autostart: intent.autostart }), writtenBy(this.options.home), workspace)
      return
    }

    writeConfig(this.options.home, upsertEntry(raw, entry), writtenBy(this.options.home), workspace)
  }

  /**
   * Is a panel up and watching this workspace's config?
   *
   * `pid alive OR answering`, unlike the status read: this only chooses between one write and two,
   * and a panel too wedged to answer may still have a watcher that starts a new autostart entry at
   * once. A recycled pid only costs a redundant second write.
   */
  private async panelRunning(): Promise<boolean> {
    const runtime = readRuntime(this.options.home)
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

  async applyIntents(intents: EntryIntent[]): Promise<ManagedEntryStatus[]> {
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
  async removeManagedEntry(id: string): Promise<ManagedEntryStatus[]> {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal()
      if (refusal !== null)
        throw refusal
    }
    const snapshot = this.snapshots()[id]
    const adopted = snapshot !== undefined && Object.keys(snapshot).some(key => key !== 'id')
    if (adopted)
      return await this.restoreEntry(id)

    // Deleting this entry stops the process running this session, and nothing
    // would start it again — so "stop managing" pauses it instead: the entry
    // stays, it is simply no longer started for us.
    if (id === selfEntryId())
      return await this.pauseManagedEntry(id)

    const client = await this.connection.writeClient()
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
      const read = readConfig(this.options.home, managedWorkspace())
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? 'the config file is unreadable', 'CONFIG_UNREADABLE')
      writeConfig(this.options.home, removeConfigEntry(read.raw, id), writtenBy(this.options.home), managedWorkspace())
    }
    return await this.forgetEntry(id)
  }

  /** Drop the snapshot and the intent of an entry that is no longer managed. */
  private async forgetEntry(id: string): Promise<ManagedEntryStatus[]> {
    const snapshots = this.snapshots()
    delete snapshots[id]
    this.saveSnapshots(snapshots)
    this.options.settings.update({
      // Only the harness entry drives the page's manage toggle.
      ...(id === this.options.defaultEntryId ? { manageDsh: false } : {}),
      entries: this.options.settings.get().entries.filter(entry => entry.id !== id),
    })
    return await this.entriesStatus()
  }

  /** Turn off the autostart intent for one entry, keeping the entry itself. */
  private async pauseManagedEntry(id: string): Promise<ManagedEntryStatus[]> {
    return await this.applyIntents([{ ...this.options.settings.intentFor(id), autostart: false }])
  }

  async restoreEntry(id: string): Promise<ManagedEntryStatus[]> {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal()
      if (refusal !== null)
        throw refusal
    }
    const live = (await this.liveEntries()).get(id) ?? null
    if (live === null)
      throw new HomeHostedError(`no server "${id}" exists`, 'ENTRY_MISSING')
    const snapshot = this.snapshots()[id]
    // A restore without a snapshot would write schema defaults over the person's
    // own autostart and conflict policy, silently and irreversibly.
    if (snapshot === undefined)
      throw new HomeHostedError(`"${id}" was never adopted by this plugin, so there is nothing to restore; adopt it first`, 'NOT_ADOPTED')
    const patch = restorePatch(live.config, snapshot)
    const client = await this.connection.writeClient()
    if (client !== null)
      await client.updateServer(id, patch)
    else {
      const read = readConfig(this.options.home, managedWorkspace())
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? 'the config file is unreadable', 'CONFIG_UNREADABLE')
      writeConfig(this.options.home, patchEntry(read.raw, id, patch), writtenBy(this.options.home), managedWorkspace())
    }
    return await this.forgetEntry(id)
  }

  /** The current host cannot finish a second RPC after it exits. Queue start outside it. */
  async handoffDsh(id: string, workspace: string): Promise<{ queued: true }> {
    if (this.options.surface === 'desktop' || id !== this.options.defaultEntryId
      || workspace !== managedWorkspace() || !this.options.settings.get().manageDsh
      || this.snapshots()[id] === undefined)
      throw new HomeHostedError('Only the managed web harness can be handed over.', 'BAD_REQUEST')

    const { resolution } = await this.cli.resolve()
    const source = this.cli.nodeSource()
    const node = await source()
    if (!node || !resolution.launch)
      throw new HomeHostedError('A working panel CLI and Node are required.', 'CLI_NOT_FOUND')
    const argv = await launchArgv(resolution.launch, ['start', id, '--workspace', workspace, '--home', this.options.home], source)
    if (!argv)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')

    const view = await (await this.connection.requireClient()).getServer(id, workspace)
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

  async entriesStatus(reads?: HealthReads): Promise<ManagedEntryStatus[]> {
    return this.describeEntries(await this.liveEntries(reads))
  }

  describeEntries(live: Map<string, LiveEntry>): ManagedEntryStatus[] {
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

  /**
   * Put back a managed entry that no longer exists, while its intent still wants
   * autostart. A paused intent is a deliberate stop and is left alone.
   *
   * Called from startup `reconcile()` as well as the status read, because a person
   * who deletes the entry from the panel is looking at the page right then — not
   * at the next plugin start. A failed attempt is not repeated for a while, so a
   * config that cannot be written does not turn every poll into a write.
   * `reads` serves the look only: the write itself asks the panel again.
   */
  async ensureManagedEntry(reads?: HealthReads): Promise<void> {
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
    if ((await this.entriesStatus(reads)).every(entry => entry.intent.id !== id || entry.exists))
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
   * A row an older release wrote keeps starting whatever copy it named, and the plugin only writes
   * the row when the toggle is applied. So the drift is repaired where the entry's existence is
   * checked, and only for a row this plugin manages.
   */
  async repairManagedCommand(reads?: HealthReads): Promise<void> {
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
    const live = (await this.liveEntries(reads)).get(id)?.config ?? null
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
}
