/**
 * The way to a panel's API: which held credential it accepts, the shared account behind it, and the
 * client the rest of the service uses.
 */
import type { PanelStatus } from '../shared/contracts.js'
import { PanelClient, probeToken } from '../home-hosted/panel.js'
import type { TokenProbe } from '../home-hosted/panel.js'
import { answersForHome, credentialOrigin, type HealthReads, type PanelRuntime, readRuntime, probePanel, pidAlive } from '../home-hosted/runtime.js'
import { firstRunPassword } from '../home-hosted/first-run-password.js'
import type { SharedAccountResult } from '../home-hosted/token.js'
import { accountStamp, forgetStoredToken, heldTokens, mayCreateUnasked, mayWriteEntries, rememberShared, setUpSharedAccount, sharedAccount, tokenSlot } from '../home-hosted/token.js'
import type { PanelCli } from './cli.js'
import { HomeHostedError } from './error.js'
import { configuredPort, managedWorkspace } from './facts.js'
import type { HomeHostedServiceOptions } from './options.js'

/** A token probe is an auxiliary fact, not a user action: never let it stall a poll. */
const TOKEN_PROBE_TIMEOUT_MS = 3000

function samePanel(a: PanelRuntime, b: PanelRuntime): boolean {
  return a.url === b.url && a.pid === b.pid && a.startedAt === b.startedAt
}

interface CachedClient {
  runtime: PanelRuntime
  token: string
  client: PanelClient
  until: number
}

export class PanelConnection {
  private clientCache: CachedClient | null = null
  private readonly refusals = new Map<string, { runtime: PanelRuntime, stamp: string, times: number, until: number }>()
  /** The last token this service proved against a panel, so a poll does not re-probe it. */
  private tokenProof: { runtime: PanelRuntime, token: string, until: number } | null = null
  private tokenDetail = ''

  constructor(
    private readonly options: Pick<HomeHostedServiceOptions, 'home' | 'stateDir'>,
    private readonly cli: Pick<PanelCli, 'exec'>,
  ) {}

  /**
   * The first credential held for a panel that it accepts. It never makes one: a poll reaches this.
   * `probe` is what the panel said when none was accepted, or `null` when none is held.
   */
  private async acceptedToken(home: string, runtime: PanelRuntime, slot?: string, timeoutMs = 5000, reads?: HealthReads): Promise<{ token: string | null, probe: TokenProbe | null }> {
    rememberShared(home, this.options.stateDir)
    const held = heldTokens(home, this.options.stateDir, slot)
    if (held.length === 0)
      return { token: null, probe: null }
    if (!(await answersForHome(home, runtime, reads)))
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
  async storedForeignClient(home: string): Promise<PanelClient | null> {
    const runtime = readRuntime(home)
    if (!runtime?.url)
      return null
    const slot = tokenSlot(home, this.options.stateDir)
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
  async foreignClient(home: string): Promise<PanelClient> {
    const runtime = readRuntime(home)
    if (runtime === null || runtime.url.length === 0 || !(await answersForHome(home, runtime)))
      throw new HomeHostedError(`no panel is running at ${home}, so its API cannot be used`, 'PANEL_UNAVAILABLE')
    const accepted = await this.acceptedToken(home, runtime, tokenSlot(home, this.options.stateDir))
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
    return this.clientFor(home, runtime, token, { workspace: managedWorkspace() })
  }

  /** Drop what was built from the panel or the token that was in play. */
  forgetConnection(): void {
    this.clientCache = null
    this.tokenProof = null
  }

  /** Drop the client only: the panel may be another process now, the credential is the same. */
  forgetClient(): void {
    this.clientCache = null
  }

  /** Forget what the panel refused, so the next read asks it now. */
  askRefusedAgain(): void {
    this.refusals.clear()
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

  async panelStatus(reads?: HealthReads): Promise<PanelStatus> {
    const runtime = readRuntime(this.options.home)
    // Judged by whether it *answers*, never by whether its pid exists: the OS recycles pids.
    const answered = runtime !== null && await probePanel(runtime.url, reads)

    // The token state is measured, not assumed: when the panel answers, every credential held for it
    // is proved against it. A refusal is `stale`; a panel that would not answer the API call leaves
    // the state `unknown` rather than claiming a measurement that was never taken.
    let token: PanelStatus['token'] = 'unknown'
    let tokenVerified = false
    let mayWrite = false
    const shared = sharedAccount(this.options.home)
    if (answered) {
      const accepted = await this.acceptedToken(this.options.home, runtime, undefined, TOKEN_PROBE_TIMEOUT_MS, reads)
      if (accepted.probe === null) {
        token = shared === null ? 'absent' : 'present'
      }
      else if (accepted.probe !== 'unreachable') {
        token = accepted.token === null ? 'stale' : 'enrolled'
        tokenVerified = true
      }
      mayWrite = accepted.token !== null && mayWriteEntries(this.options.home, accepted.token, managedWorkspace())
    }

    // Neither a refused token nor one the person did not grant `config` is a write path.
    const writeVia: PanelStatus['writeVia'] = mayWrite ? 'api' : 'file'

    const password = firstRunPassword(this.options.home)

    return {
      home: this.options.home,
      reachable: answered,
      configPort: configuredPort(this.options.home),
      url: runtime?.url ?? null,
      version: runtime?.version ?? null,
      pid: runtime?.pid ?? null,
      writeVia,
      token,
      tokenVerified,
      ...(token !== 'enrolled' && shared?.scopes ? { sharedScopes: shared.scopes } : {}),
      ...(password.state === 'recorded' || password.state === 'unrecorded'
        ? { firstRunPassword: password }
        : {}),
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
  async reclaimPanelToken(): Promise<void> {
    const runtime = readRuntime(this.options.home)
    if (runtime === null) {
      throw new HomeHostedError(
        'the panel has not been started, so it has no accounts yet; start it first',
        'PANEL_UNAVAILABLE',
      )
    }
    const answering = await probePanel(runtime.url)

    const result = await this.setUpShared(this.options.home, true)
    this.forgetConnection()
    this.tokenDetail = result.detail
    if (result.token === null)
      throw new HomeHostedError(result.detail, 'TOKEN_RECLAIM_FAILED')

    if (!answering) {
      // Ready, but there is nothing to hand it to yet. The page says so
      // instead of claiming a verification it could not take.
      this.tokenDetail = `${result.detail}; the panel is not answering, so it could not be proved yet`
      return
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
  }

  /** Every way to the account passes here, so its removal is known for what it is, whoever made it. */
  private async setUpShared(home: string, rotate: boolean): Promise<SharedAccountResult> {
    const result = await setUpSharedAccount({ home, rotate, exec: (args, env) => this.cli.exec(args, env) })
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
      const runtime = readRuntime(this.options.home)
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

  async tryClient(reads?: HealthReads): Promise<PanelClient | null> {
    const runtime = readRuntime(this.options.home)
    const cached = this.clientCache
    if (runtime && cached && cached.until > Date.now() && pidAlive(runtime.pid) && samePanel(cached.runtime, runtime)
      && heldTokens(this.options.home, this.options.stateDir).includes(cached.token))
      return cached.client
    this.clientCache = null
    if (runtime === null || !(await probePanel(runtime.url, reads)))
      return null

    const { token } = await this.acceptedToken(this.options.home, runtime, undefined, undefined, reads)
    if (token === null)
      return null
    const client = this.clientFor(this.options.home, runtime, token, { workspace: managedWorkspace() })
    this.clientCache = { client, runtime, token, until: Date.now() + 30_000 }
    return client
  }

  /** A client that may change entries; `null` means the caller writes the config file instead. */
  async writeClient(): Promise<PanelClient | null> {
    const client = await this.tryClient()
    const token = this.clientCache?.token
    return client !== null && token !== undefined && mayWriteEntries(this.options.home, token, managedWorkspace()) ? client : null
  }

  async requireClient(): Promise<PanelClient> {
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
}
