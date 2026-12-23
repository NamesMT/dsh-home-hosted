/** The panel's own web UI, driven through its CLI. */
import fs from 'node:fs'
import type { UiAction, UiResult } from '../shared/contracts.js'
import { installedUiRecordFile } from '../home-hosted/layout.js'
import { launchArgv, NO_INTERPRETER_DETAIL } from '../home-hosted/node-interpreter.js'
import { failureOutput, run } from '../util/exec.js'
import { readJson } from '../util/fsx.js'
import type { PanelCli } from './cli.js'
import { HomeHostedError } from './error.js'
import type { HomeHostedServiceOptions } from './options.js'

export class PanelUi {
  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'execCli'>,
    private readonly cli: Pick<PanelCli, 'resolve' | 'nodeSource'>,
  ) {}

  /**
   * Drive the panel's own UI through its CLI, and report what is installed.
   *
   * `ui-switch --asset` is preferred over a local zip for an official UI: the
   * panel's own CLI picks the release for its version, matches the asset name
   * and downloads it.
   */
  async uiManage(action: UiAction, options: { file?: string, asset?: string, repo?: string, tag?: string } = {}, target?: string): Promise<UiResult> {
    const home = target ?? this.options.home
    const cli = action === 'status' ? null : await this.cli.resolve()

    const runUi = async (args: string[]): Promise<{ code: number | null, output: string }> => {
      const launch = cli?.resolution.launch ?? null
      if (launch === null)
        throw new HomeHostedError(cli?.resolution.status.detail ?? 'no home-hosted CLI could be resolved', 'CLI_NOT_FOUND')
      const words = [...args, '--home', home]
      const full = [...launch.args, ...words]
      const env = { ...process.env, HHOSTED_HOME: home }
      const argv = await launchArgv(launch, words, this.cli.nodeSource())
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
}
