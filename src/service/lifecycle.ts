/** Starting, stopping and replacing the managed panel, and the port it needs. */
import process from 'node:process'
import type { PanelControlResult } from '../shared/contracts.js'
import type { BootControlResult } from '../boot/types.js'
import { setControl } from '../home-hosted/config-file.js'
import { claimPort, portHolders } from '../home-hosted/port.js'
import type { PortHolder } from '../home-hosted/port.js'
import { spawnTakeover, startPanel as startPanelProcess, stopPanel as stopPanelProcess } from '../home-hosted/panel-control.js'
import { readRuntime, probePanel } from '../home-hosted/runtime.js'
import { errorMessage } from '../util/error.js'
import { failureOutput, run } from '../util/exec.js'
import type { BootEntry } from './boot-entry.js'
import type { PanelCli } from './cli.js'
import type { PanelConnection } from './connection.js'
import { HomeHostedError } from './error.js'
import { configuredPort, selfEntryId, writtenBy } from './facts.js'
import type { ManagedEntries } from './managed-entries.js'
import type { HomeHostedServiceOptions } from './options.js'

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

export class PanelLifecycle {
  /**
   * Set when the person stops the panel in this session.
   *
   * Startup-with-dsh must not resurrect a panel somebody deliberately stopped. In memory only: a
   * fresh dsh start is a fresh decision.
   */
  private panelStoppedByUser = false
  /** What the last automatic start did, for the page to report without re-running it. */
  private startupStartDetail: string | null = null

  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'defaultEntryId' | 'settings' | 'execControl' | 'controlWaitMs'>,
    private readonly cli: Pick<PanelCli, 'resolve' | 'controlDeps'>,
    private readonly connection: Pick<PanelConnection, 'forgetConnection' | 'forgetClient'>,
    private readonly boot: Pick<BootEntry, 'bootControl'>,
    private readonly entries: Pick<ManagedEntries, 'liveEntries'>,
  ) {}

  /** Write the chosen panel port into the state the panel boots from. */
  private applyPanelPort(): void {
    const port = this.options.settings.get().panel.port
    if (port === null || port === configuredPort(this.options.home))
      return
    setControl(this.options.home, { port }, writtenBy(this.options.home))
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
      const runtime = readRuntime(this.options.home)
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
      const runtime = readRuntime(this.options.home)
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
    const port = configuredPort(this.options.home) ?? this.options.settings.get().panel.port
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
    const runtime = readRuntime(this.options.home)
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
    this.connection.forgetConnection()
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
    const { resolution } = await this.cli.resolve()
    const deps = await this.cli.controlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')
    const runtime = readRuntime(this.options.home)
    if (runtime !== null && await probePanel(runtime.url)) {
      return { ok: true, detail: 'a panel is already answering', url: runtime.url, version: runtime.version }
    }
    this.applyPanelPort()

    const control = await this.boot.bootControl('start')
    if (control !== null) {
      const refused = await this.runControl(control, 'start')
      if (refused !== null)
        return refused
      const answered = await this.awaitPanelAnswer()
      this.connection.forgetClient()
      return answered !== null
        ? { ok: true, detail: `the panel was started by its ${control.mechanism} entry`, url: answered.url, version: answered.version }
        : { ok: false, detail: `${control.mechanism} was told to start the panel, but it did not answer within ${this.controlWaitMs() / 1000}s; check the entry's own output` }
    }

    const result = await startPanelProcess(deps)
    this.connection.forgetClient()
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
    const { resolution } = await this.cli.resolve()
    const runtime = readRuntime(this.options.home)
    if (runtime === null || !await probePanel(runtime.url)) {
      return { ok: true, detail: 'no panel is answering, so there was nothing to stop' }
    }
    const deps = await this.cli.controlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')

    const control = await this.boot.bootControl('stop')
    if (control !== null) {
      const refused = await this.runControl(control, 'stop')
      if (refused !== null)
        return refused
      if (await this.awaitPanelSilent()) {
        this.connection.forgetConnection()
        return { ok: true, detail: `the panel was stopped by its ${control.mechanism} entry; the servers it supervised stopped with it` }
      }
      // The entry was stopped but the panel still answers: it is not the panel that
      // entry supervises (started by the CLI earlier), so the CLI stops it.
    }

    const result = await stopPanelProcess(deps)
    this.connection.forgetConnection()
    return result
  }

  /** A stop the person asked for, which the automatic start must respect. */
  async stopPanelForUser(): Promise<PanelControlResult> {
    // Recorded before the attempt: the automatic start must not bring back a panel whose stop
    // half-worked. An explicit Start clears it again (see `startPanelNow`).
    this.panelStoppedByUser = true
    return await this.stopPanelNow()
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
    const { resolution } = await this.cli.resolve()
    const deps = await this.cli.controlDeps()
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')

    const runtime = readRuntime(this.options.home)
    if (runtime === null || !(await probePanel(runtime.url)))
      return await this.startPanelNow()

    if (runtime.version !== null && resolution.status.version !== null && runtime.version === resolution.status.version) {
      return { ok: true, detail: `the answering panel is already ${runtime.version}`, url: runtime.url, version: runtime.version }
    }

    const live = await this.entries.liveEntries()
    // Asked of the **managed** entry, never of `selfEntryId()`: the answering panel may have been
    // started by a hand-run `up` or another supervisor, and is still replaceable.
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
      const selfId = selfEntryId()
      const self = selfId === null ? null : live.get(selfId) ?? null
      const survives = self?.view.panelStopAction === undefined
        ? self?.config.persistent === true && self.view.pid != null && !self.view.restartRequired
        : self.view.panelStopAction === 'leave-running'
      if (selfId !== null && !survives) {
        throw new HomeHostedError(
          `this session runs as the panel's "${selfId}" server and may stop during replacement. Restart that entry with persistence enabled first, or pass force`,
          'TAKEOVER_UNSAFE',
        )
      }
    }

    // An installed entry is the only thing that may change the panel's state: `Restart=always`
    // turns the CLI's `down` into a restart, and a CLI `up` beside an installed entry leaves the
    // unit reporting `enabled-failing` while a panel answers. Both halves come from the entry
    // when it offers them, so the helper never races its own mechanism.
    const stop = await this.boot.bootControl('stop')
    const start = await this.boot.bootControl('start')
    const control = stop !== null && start !== null
      ? { mechanism: stop.mechanism, stop: stop.commands, start: start.commands }
      : null
    const result = await spawnTakeover(deps, runtime.pid, { control })
    this.connection.forgetConnection()
    return result
  }

  /**
   * Start the panel because dsh started, when the setting is on and it is not already up.
   *
   * Through {@link startPanelNow}, which probes before spawning, defers to an installed boot entry
   * and applies the configured port. It never installs a boot entry: that stays the explicit
   * Autostart toggle.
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
      return off(`the panel could not be started: ${errorMessage(error)}`)
    }
  }

  /** What the last automatic start did, so the page can report it without doing it again. */
  startupStart(): string | null {
    return this.startupStartDetail
  }
}
