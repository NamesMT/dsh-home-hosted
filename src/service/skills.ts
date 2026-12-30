/** The home-hosted agent skill: for dsh itself, and for the other agents on this machine. */
import os from 'node:os'
import path from 'node:path'
import type { SkillsAction, SkillsResult, SkillTargetView } from '../shared/contracts.js'
import { hhDir } from '../home-hosted/layout.js'
import { readInstalledProfile, readSkillTarget, skillTargets } from '../home-hosted/agent-skill-state.js'
import { dshHome } from '../util/paths.js'
import { errorMessage } from '../util/error.js'
import { failureOutput } from '../util/exec.js'
import { readJson } from '../util/fsx.js'
import type { PanelCli } from './cli.js'
import type { HomeHostedServiceOptions } from './options.js'

export class AgentSkills {
  /** Why dsh's own skill is not as the setting wants it; `null` while it is, or before the first try. */
  private dshSkillError: string | null = null
  skillSync: Promise<void> = Promise.resolve()

  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'homeDir' | 'dshHome' | 'settings'>,
    private readonly cli: Pick<PanelCli, 'resolve' | 'exec'>,
  ) {}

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
    const result = await this.cli.exec(full, env, 120_000)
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
    const cli = await this.cli.resolve()
    const version = cli?.resolution.status.version ?? null
    if (action === 'status') {
      await this.skillSync
      const targets = this.readSkills()
      const installed = targets.filter(entry => entry.installed)
      return {
        ok: true,
        targets,
        version,
        dshSkillError: this.dshSkillError,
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
      dshSkillError: this.dshSkillError,
      output: result.output,
      detail: result.ok
        ? (action === 'uninstall' ? 'the agent skill was removed for other agents' : 'the agent skill is installed for other agents, for a new session to find')
        : `the ${action} did not run`,
    }
  }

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

  private async syncDshSkill(): Promise<void> {
    this.dshSkillError = null
    const want = this.options.settings.get().dshSkill
    const target = this.readSkills().find(entry => entry.id === 'dsh')
    if (!target) return
    const pointsHere = target.installedHome != null && path.resolve(target.installedHome) === path.resolve(this.options.home)
    // A profile-aware panel marks portable copies on refresh. Older CLIs cannot migrate them.
    if (want && pointsHere && readInstalledProfile(target.file) !== 'cli') {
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
      if (!result.ok)
        this.dshSkillError = result.output || 'the panel CLI refused'
    }
    catch (error) {
      this.dshSkillError = errorMessage(error)
    }
  }
}
