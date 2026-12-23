/** What the service is made with, and the test seams its parts share. */
import type { BootInstallResult, BootMechanism, BootStatus, DshSurface, PanelControlResult } from '../shared/contracts.js'
import type { BootActivation, BootControlResult, BootSpec } from '../boot/types.js'
import type { ActivationPlan } from '../home-hosted/panel-control.js'
import type { PasswdEntry } from '../boot/index.js'
import type { DshLaunch } from '../home-hosted/dsh-entry.js'
import type { NodeInterpreterSource } from '../home-hosted/node-interpreter.js'
import type { SettingsStore } from '../settings.js'
import type { RunResult } from '../util/exec.js'

/** The subset of the boot ladder this service uses. */
export interface BootLadderLike {
  status: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootStatus>
  install: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootInstallResult>
  uninstall: (spec: BootSpec, mechanism?: BootMechanism) => Promise<BootInstallResult>
  activate: (spec: BootSpec, mechanism?: BootMechanism, from?: BootMechanism | null) => Promise<BootActivation | null>
  control: (spec: BootSpec, action: 'start' | 'stop', mechanism?: BootMechanism | null) => Promise<BootControlResult | null>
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
   * `preflightLauncher` spawns the real CLI (~500 ms) once per `status()`, even when `execCli`
   * is stubbed.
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
