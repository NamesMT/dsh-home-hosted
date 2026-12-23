/**
 * `dsh-home-hosted` — boot autostart for the home-hosted panel, and home-hosted
 * server management, from inside DeepSeek Harness.
 *
 * The plugin supplies no server entries of its own: everything it manages is
 * declared by the person using the page, and nothing here knows a blessed id
 * beyond the one it is told to treat as the running harness.
 */
import type { Context } from '@deepseek-ai/cordis'
import path from 'node:path'
import { Config } from './config.js'
import type { Config as ConfigShape } from './config.js'
import { registerRpc } from './rpc.js'
import { HomeHostedService } from './service.js'
import { registerInstancesNotice } from './home-hosted/instances-notice.js'
import { registerAuthNotice } from './home-hosted/web-notice.js'
import { SettingsStore } from './settings.js'
import { registerAgentTools } from './tools.js'
import { ensureDir } from './util/fsx.js'
import { pluginStateDir, resolveHomeHostedHome } from './util/paths.js'
import { excludeReportNetwork } from './util/report-network.js'
import { readSurface } from './util/surface.js'

export const name = 'dsh-home-hosted'

export { Config }

export const inject: string[] = []

/**
 * How long after startup the automatic panel start runs.
 *
 * Long enough that a panel already being brought up by a boot entry is answering before this
 * looks (it probes first, so it then does nothing), and late enough not to compete with the
 * harness's own boot work. Short enough that a person arriving at the page sees a panel.
 */
const START_WITH_DSH_DELAY_MS = 2500

export function apply(ctx: Context, config?: ConfigShape): void {
  const surface = readSurface(ctx)
  ctx.effect(() => excludeReportNetwork(process.platform, surface, process.report as { excludeNetwork?: boolean }),
    'dsh-home-hosted: avoid synchronous DNS during Linux session startup')

  const resolved: ConfigShape = {
    stateDir: config?.stateDir,
    homeHostedCommand: config?.homeHostedCommand,
    defaultEntryId: config?.defaultEntryId ?? 'dsh',
    instanceRoots: config?.instanceRoots ?? [],
  }

  const stateDir = pluginStateDir(resolved.stateDir)
  ensureDir(stateDir, 0o700)

  const settings = new SettingsStore(path.join(stateDir, 'settings.json'), resolved.defaultEntryId)

  // Per state root, not per machine: a second dsh install must not adopt, edit
  // or autostart the first one's panel. The page reports which root this is.
  const panel = resolveHomeHostedHome(stateDir, process.env, undefined, settings.get().panel.home)
  const service = new HomeHostedService(ctx, {
    home: panel.home,
    panelHomeSource: panel.source,
    stateDir,
    homeHostedCommand: resolved.homeHostedCommand,
    defaultEntryId: resolved.defaultEntryId,
    instanceRoots: resolved.instanceRoots,
    surface,
    settings,
  })

  registerRpc(ctx, service)

  // Every module holds the panel root this run resolved, so a new one is a reload, not a patch.
  // Deferred, so the settings write that asked for it answers the page first.
  ctx.effect(() => settings.onChange((next) => {
    if (resolveHomeHostedHome(stateDir, process.env, undefined, next.panel.home).home === panel.home)
      return
    setTimeout(() => {
      void ctx.fiber.restart().catch(() => {
        // a disposed fiber is already reloading
      })
    }, 250)
  }), 'dsh-home-hosted: reload on a new panel root')
  registerAgentTools(ctx, service, settings)
  // Read per assembly, so the setting takes effect without re-registering —
  // and re-measured there, so a panel started while this dsh runs is noticed
  // even when nobody has the settings page open.
  registerInstancesNotice(ctx, {
    instances: () => service.instancesNow(),
    enabled: () => settings.get().instancesNotice,
  })
  // Read per 401, so the setting takes effect without re-installing the wrapper.
  registerAuthNotice(ctx, () => (settings.get().authNotice ? service.panelLogUrl() : null))

  // Measure the panel inventory once now: the first model step should already
  // know whether this machine has more than one panel.
  void service.instances().catch(() => {
    // a discovery failure only means an empty inventory
  })

  // Re-assert an enabled boot entry shortly after startup: a node or CLI upgrade
  // moves the paths a unit was written with, and the fix is to rewrite it.
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.reconcile().catch(() => {
        // the page reads the resulting status; a failed repair is not a startup failure
      })
    }, 5000)
    return () => clearTimeout(timer)
  }, 'dsh-home-hosted: startup reconcile')

  /**
   * Start the panel because dsh started, when the person has that on (the default).
   *
   * Deliberately *not* awaited inside the same timer as the reconcile: `up` can take seconds
   * while a cold CLI resolves, and a dsh launch must never wait on it. Nothing here may throw
   * either — the result is recorded on the service and the status card reports it.
   *
   * Then its shared account, whoever started the panel: an install works without a visit to the page.
   */
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.startPanelWithDsh().catch(() => {
        // recorded on the service; a failed start never fails the dsh launch
      }).then(async () => await service.ensureSharedAccount())
    }, START_WITH_DSH_DELAY_MS)
    return () => clearTimeout(timer)
  }, 'dsh-home-hosted: start the panel with dsh')

  /**
   * Give dsh sessions the home-hosted skill, so they know how to drive this panel. Only dsh's own
   * root: other agents get it from the page's explicit install. The panel keeps an installed copy
   * current from then on.
   */
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.ensureDshSkill().catch(() => {
        // recorded on the service; the page's skills section reports it
      })
    }, START_WITH_DSH_DELAY_MS)
    let last = settings.get().dshSkill
    const off = settings.onChange((next) => {
      if (next.dshSkill === last)
        return
      last = next.dshSkill
      void service.ensureDshSkill().catch(() => {})
    })
    return () => {
      clearTimeout(timer)
      off()
    }
  }, 'dsh-home-hosted: the dsh skill')
}
