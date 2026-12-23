/** The OS entry that starts the panel at boot or login: its artifact, status, install and removal. */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import type { BootInstallResult, BootMechanism, BootStatus, PanelStatus } from '../shared/contracts.js'
import type { BootControlResult, BootSpec } from '../boot/types.js'
import type { ActivationPlan } from '../home-hosted/panel-control.js'
import { accountOf, createBootLadder, isInstalledState } from '../boot/index.js'
import type { AccountInput } from '../boot/index.js'
import { buildHomeHostedBootSpec, LEGACY_BOOT_UNIT_NAME } from '../home-hosted/launch.js'
import { activationLogPath, spawnActivation } from '../home-hosted/panel-control.js'
import { launchArgv, NO_INTERPRETER_DETAIL } from '../home-hosted/node-interpreter.js'
import { readRuntime } from '../home-hosted/runtime.js'
import { bootUnitName } from '../util/paths.js'
import type { PanelCli } from './cli.js'
import type { PanelConnection } from './connection.js'
import { HomeHostedError } from './error.js'
import type { BootLadderLike, HomeHostedServiceOptions } from './options.js'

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

export class BootEntry {
  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'stateDir' | 'settings' | 'env' | 'uid' | 'passwd' | 'createLadder' | 'bootPlatform' | 'spawnActivation'>,
    private readonly cli: Pick<PanelCli, 'resolve' | 'nodeSource' | 'controlDeps'>,
    private readonly connection: Pick<PanelConnection, 'panelStatus' | 'forgetConnection'>,
  ) {}

  /** This process's environment, from the test seam when one is supplied. */
  private processEnv(): Readonly<Record<string, string | undefined>> {
    return this.options.env ?? process.env
  }

  /**
   * Everything account resolution reads.
   *
   * The state paths matter: they name the person the panel belongs to, so a root
   * process launched at boot (a system unit that names no `User=`) can still be
   * told whose panel it is running.
   */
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

  /** Everything a boot artifact needs, or why it cannot be built ({@link BootArtifactFailure}). */
  private async bootArtifact(options: { legacyCommandWhenNoNode?: boolean } = {}): Promise<BootArtifact> {
    const { resolution, launcher } = await this.cli.resolve()
    const launch = resolution.launch
    if (launch === null)
      return { failure: { reason: 'cli', detail: resolution.status.detail } }
    const runtime = readRuntime(this.options.home)
    // The account a system entry hands the panel to, resolved from the login that
    // elevated (or this process's own), never from `$USER`, which says *root* under
    // `sudo`. A root answer travels as `root: true` so providers refuse to write it.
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
      // of the panel.
      const program = await this.cli.nodeSource()()
      if (program === null) {
        // Removing an entry must stay possible on a machine whose node has since gone:
        // an artifact this plugin wrote cannot be left un-removable. The uninstall path
        // only compares, and the command an earlier release baked in is `process.execPath`.
        if (options.legacyCommandWhenNoNode !== true)
          return { failure: { reason: 'node', detail: NO_INTERPRETER_DETAIL } }
      }
      else {
        spec.command = program.path
      }
      spec.args = [launcher, ...cliArgs]
    }
    else {
      spec.command = launcher
      spec.args = cliArgs
    }
    return { spec }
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
    const bootPlatform = this.bootPlatform()
    const platform = bootPlatform === 'linux' || bootPlatform === 'darwin' || bootPlatform === 'win32' ? bootPlatform : 'other'
    const artifact = await this.bootArtifact()
    if ('failure' in artifact) {
      // A missing node does not hide an entry that is already there: `mechanism: null` would take
      // the page's uninstall button away and strand it.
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
    const panel = await this.connection.panelStatus()
    const before = await this.bootStatus(mechanism)
    const result = await this.ladder().install(spec, mechanism)
    if (result.ok)
      await this.retireLegacyBootEntry(spec, mechanism)
    const installed = mechanism ?? result.mechanism ?? null
    const handover = result.ok
      ? await this.bootHandoverPlan(spec, installed ?? undefined, panel, before.mechanism)
      : { detail: null, plan: null, display: [] }

    const detail = [result.detail, handover.detail].filter((line): line is string => line !== null).join('; ')
    const { commands } = result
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
    if (handover.plan !== null) {
      const spawned = await (this.options.spawnActivation ?? spawnActivation)(this.options.stateDir, handover.plan)
      this.connection.forgetConnection()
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
  ): Promise<{ detail: string | null, plan: ActivationPlan | null, display: string[] }> {
    const leaveAlone = (detail: string | null) => ({ detail, plan: null, display: [] })
    const activation = await this.ladder().activate(spec, mechanism, previousMechanism)
    if (activation === null) {
      return leaveAlone(panel.reachable
        ? `${mechanism ?? 'this mechanism'} cannot start the panel itself, so it was left running rather than stopped with nothing to bring it back`
        : null)
    }

    if (!panel.reachable)
      return leaveAlone('no panel is answering, so the entry was not started now; it starts the panel at boot or login')
    // A panel already running under this mechanism is where this is trying to
    // get to; stopping it would only interrupt a working panel.
    if (previousMechanism !== null && previousMechanism === mechanism)
      return leaveAlone(`the panel is already running under ${mechanism}, so it was left alone`)

    const deps = await this.cli.controlDeps()
    if (deps.launch === null)
      throw new HomeHostedError((await this.cli.resolve()).resolution.status.detail, 'CLI_NOT_FOUND')
    // Resolved here, before the helper exists, so a refusal leaves no artifact behind.
    const stop = await launchArgv(deps.launch, ['down', '--home', deps.home], this.cli.nodeSource())
    if (stop === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')

    const retire = activation.retired.length > 0 ? `; retiring ${activation.retired.join(', ')}` : ''
    return {
      detail: `handing the panel to ${mechanism ?? 'the entry'} now; the page shows the panel again when it answers${retire}`,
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
   * Earlier releases wrote `home-hosted` where this one writes `home-hosted-<hash>`; with both,
   * the machine autostarts the panel twice. Only an artifact carrying this plugin's marker is
   * touched, so somebody else's unit survives.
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

  /**
   * The installed entry's own start or stop; null when nothing installed can do it.
   *
   * Whoever supervises the panel may change its state; the reason the CLI is wrong
   * in both directions is in `.agentDocs/gotchas/boot-platforms.md`.
   */
  async bootControl(action: 'start' | 'stop'): Promise<BootControlResult | null> {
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

  /**
   * An upgrade from a release that named every artifact `home-hosted` leaves
   * that one behind while this state root now writes its own name. Once our own
   * artifact is in place, the old one is retired — otherwise the machine
   * autostarts the panel twice, or from an entry the page no longer reports.
   */
  async migrateBootEntryName(): Promise<void> {
    if (!this.options.settings.get().autostart.enabled)
      return
    const artifact = await this.bootArtifact()
    if ('failure' in artifact || artifact.spec.unitName === LEGACY_BOOT_UNIT_NAME)
      return
    const spec = artifact.spec
    try {
      const own = await this.bootStatus()
      if (!isInstalledState(own.state))
        return
      await this.retireLegacyBootEntry(spec, own.mechanism ?? undefined)
    }
    catch {
      // reported by the boot status the page reads
    }
  }

  /** Re-assert the boot entry when the OS still has it but it stopped working. */
  async repairBootEntry(): Promise<void> {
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
    // looks like once a server refuses to run as root, so this repair rewrites it
    // with the resolved account. A *working* entry is deliberately not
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
}
