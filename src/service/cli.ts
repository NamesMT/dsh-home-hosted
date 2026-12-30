/** The panel CLI this plugin runs: which copy, through which node, and the launcher a boot entry uses. */
import process from 'node:process'
import type { CliSource, PanelControlResult } from '../shared/contracts.js'
import { homeHostedEnv } from '../home-hosted/launch.js'
import type { CliResolution } from '../home-hosted/resolve.js'
import { EXPECTED_RANGE, MIN_SUPPORTED_VERSION, resolveCli } from '../home-hosted/resolve.js'
import { preflightLauncher, writeLauncher } from '../home-hosted/launcher.js'
import type { PanelControlDeps } from '../home-hosted/panel-control.js'
import { installGlobal } from '../home-hosted/panel-control.js'
import { launchArgv, NO_INTERPRETER_DETAIL, nodeInterpreter } from '../home-hosted/node-interpreter.js'
import type { NodeInterpreterSource } from '../home-hosted/node-interpreter.js'
import { readRuntime } from '../home-hosted/runtime.js'
import { dshHome } from '../util/paths.js'
import { run, type RunResult } from '../util/exec.js'
import { HomeHostedError } from './error.js'
import type { HomeHostedServiceOptions } from './options.js'

export class PanelCli {
  private cache: { prefer: 'pinned' | 'global', resolution: CliResolution, launcher: string | null, launcherVersion: string | null, until: number } | null = null

  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'stateDir' | 'homeHostedCommand' | 'settings' | 'preflight' | 'execCli' | 'nodeInterpreter' | 'installGlobal'>,
    private readonly pluginRoot: string | null,
  ) {}

  /**
   * Resolve the preferred CLI, refresh the stable launcher a boot entry runs, and
   * preflight that launcher the same way the entry will invoke it.
   */
  async resolve(): Promise<{ resolution: CliResolution, launcher: string | null, launcherVersion: string | null }> {
    const prefer = this.options.settings.get().cli.prefer
    if (this.cache !== null && this.cache.until > Date.now() && this.cache.prefer === prefer)
      return this.cache
    const resolution = await resolveCli({ override: this.options.homeHostedCommand, prefer })
    let launcher: string | null = null
    let launcherVersion: string | null = null
    if (resolution.launch !== null) {
      launcher = writeLauncher({
        stateDir: this.options.stateDir,
        dshHome: dshHome(),
        resolvedEntry: resolution.launch.cliEntry ?? resolution.launch.shimPath ?? null,
        resolvedVersion: resolution.status.version,
        pluginRoot: this.pluginRoot,
        minVersion: MIN_SUPPORTED_VERSION,
      }).path
      launcherVersion = await (this.options.preflight ?? preflightLauncher)(this.options.stateDir)
    }
    this.cache = { prefer, resolution, launcher, launcherVersion, until: Date.now() + 60_000 }
    return this.cache
  }

  /** The seam that resolves the node which runs a JavaScript file. */
  nodeSource(): NodeInterpreterSource {
    return this.options.nodeInterpreter ?? nodeInterpreter
  }

  async controlDeps(): Promise<PanelControlDeps> {
    const { resolution } = await this.resolve()
    const launch = resolution.launch
    const projectDir = process.env.HHOSTED_PROJECT ?? readRuntime(this.options.home)?.projectDir ?? null
    return {
      launch,
      home: this.options.home,
      projectDir,
      stateDir: this.options.stateDir,
      env: launch === null ? {} : homeHostedEnv({ home: this.options.home, projectDir }, launch),
      exec: this.options.execCli,
      nodeInterpreter: this.nodeSource(),
    }
  }

  async exec(args: string[], env: Record<string, string | undefined>, timeoutMs = 30_000, input?: string, maxBytes?: number): Promise<RunResult & { cliSource?: CliSource }> {
    if (this.options.execCli !== undefined)
      return await this.options.execCli(args, env)
    const { resolution } = await this.resolve()
    const launch = resolution.launch
    if (launch === null)
      throw new HomeHostedError(resolution.status.detail, 'CLI_NOT_FOUND')
    const argv = await launchArgv(launch, args, this.nodeSource())
    if (argv === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, 'NODE_NOT_FOUND')
    const result = await run(argv[0] ?? '', argv.slice(1), { env, timeoutMs, ...(maxBytes === undefined ? {} : { maxBytes }), ...(input === undefined ? {} : { input }) })
    return { ...result, cliSource: resolution.status.source }
  }

  /**
   * Install the pinned range globally, so the `global` preference has a copy to run.
   *
   * The CLI cache is dropped, or the page would call the copy missing for up to a minute.
   */
  async installGlobalCli(): Promise<PanelControlResult & { output?: string }> {
    const result = await (this.options.installGlobal ?? installGlobal)(EXPECTED_RANGE)
    this.cache = null
    return { ok: result.ok, detail: result.detail, output: result.output }
  }
}
