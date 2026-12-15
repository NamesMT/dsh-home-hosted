/**
 * The plugin's own credential for the home-hosted panel.
 *
 * home-hosted keeps only a hash of a credential, so one this plugin did not create can never be
 * recovered from disk. The plugin therefore mints its own **named API token** with the panel's
 * `token create` and keeps the plaintext 0600 under its state directory; the panel stores the
 * hash. That value never leaves the machine except in an `Authorization` header, and is never
 * logged, rendered, or sent to the browser.
 *
 * ## Why `token create` and not `account create` (home-hosted 0.20.0)
 *
 * 0.20.0 replaced both credentials this module used before. `set-token` and `HHOSTED_TOKEN` are
 * gone — the way every earlier release enrolled a credential — and a bearer value is now
 * `<id>:<secret>`, split on the first colon (`services/auth.ts`, `accountFromBearer`), so a bare
 * token is refused rather than guessed at.
 *
 * Of the two 0.20 replacements, `token` is the right one for an agent and `account` is not:
 *
 * - A **token** is "the API half only: it never signs in to the UI, and it can be minted with no
 *   panel running" (the panel's own CLI doc). Minting one therefore works before the first start
 *   — which is exactly when this plugin enrols.
 * - An **account** is a *person's* way in, holds a password that can sign in to the UI, and
 *   `account create` prints its secret to a terminal. Having an agent mint one would be handing
 *   it a login, not an API key.
 *
 * The scope set is named explicitly rather than left to a default. `token create` requires
 * `--scope`, and this plugin drives the whole panel — start/stop, config, proxy, admin — so it
 * asks for all five, which is also what the default account would carry.
 */
import { createHash } from 'node:crypto'
import path from 'node:path'
import process from 'node:process'
import type { RunResult } from '../util/exec.js'
import { readJson, readText, writeFileAtomic } from '../util/fsx.js'
import { secretsFile } from './layout.js'

export type CliExecutor = (args: string[], env: Record<string, string | undefined>) => Promise<RunResult>

/**
 * The name, and so the slug id, of the token this plugin owns.
 *
 * Stable across releases so a re-enrol can find and replace its own credential and nothing else.
 * `token revoke` takes the **id**, which is a slug of the name, so the two are the same string
 * here.
 */
export const MANAGED_TOKEN_NAME = 'dsh-home-hosted'

/** Every scope the panel defines. This plugin operates the panel, so it asks for all of them. */
export const MANAGED_TOKEN_SCOPES = ['read', 'lifecycle', 'config', 'proxy', 'admin'] as const

export interface EnsureTokenOptions {
  home: string
  stateDir: string
  exec: CliExecutor
  /** Which panel this credential is for; omitted is the panel the plugin manages. */
  slot?: string
}

export interface EnsureTokenResult {
  token: string | null
  /** True when this call created the token. */
  enrolled: boolean
  detail: string
}

export interface ReclaimTokenOptions {
  home: string
  stateDir: string
  exec: CliExecutor
  slot?: string
}

export interface ReclaimTokenResult {
  token: string | null
  detail: string
}

/** A stable, unguessable file name for one state root's credential. */
export function tokenSlot(home: string): string {
  return createHash('sha256').update(path.resolve(home)).digest('hex').slice(0, 16)
}

export function storedTokenPath(stateDir: string, slot?: string): string {
  return slot === undefined
    ? path.join(stateDir, 'panel-token')
    : path.join(stateDir, 'panel-tokens', `${slot}.token`)
}

/**
 * The stored credential, as `<id>:<secret>`.
 *
 * A value written before 0.10.0 is the **bare secret** 0.13-era `set-token` enrolled, and 0.20
 * refuses it: it splits on the first colon and finds none. Those installs do not need a new token
 * — the same secret is still valid once its account id is in front of it, which is proven by the
 * panel answering 200 to `Bearer <id>:<secret>` while it answered 401 to the bare value — so a
 * legacy value is upgraded in place here rather than triggering a re-mint that would churn a
 * credential which still works.
 *
 * `MANAGED_TOKEN_NAME` is the right id for a legacy value because that is the id every earlier
 * release's token carried: it was minted by `set-token`, which owned the single `default` slot, and
 * the plugin has always named its token `dsh-home-hosted`. A value that already contains a colon is
 * returned untouched, so a normalised or freshly minted credential is never rewritten.
 */
export function readStoredToken(stateDir: string, slot?: string): string | null {
  const text = readText(storedTokenPath(stateDir, slot))?.trim()
  if (text === undefined || text.length === 0)
    return null
  return text.includes(':') ? text : `${MANAGED_TOKEN_NAME}:${text}`
}

export function storeToken(stateDir: string, token: string, slot?: string): void {
  writeFileAtomic(storedTokenPath(stateDir, slot), `${token}\n`, 0o600)
}

/**
 * Whether home-hosted already holds a credential at all.
 *
 * 0.20.0 moved credentials into `accounts[]` and **nulls the legacy fields on every write**
 * (`writeAccounts`), so `apiToken`/`password` no longer survive a write and cannot be used as the
 * enrolment test. `accounts[]` is the one source of truth; an account is "held" here whether it
 * is enabled or disabled, because a disabled one still occupies its id and a re-enrol must
 * replace it rather than fail as a duplicate.
 *
 * A pre-0.20 file that has not been read since still holds `apiToken`/`password`; those are
 * counted too, since the panel migrates them on read and this must not mint a second credential
 * alongside them.
 */
export function credentialEnrolled(home: string): boolean {
  const secrets = readJson<{ accounts?: unknown, apiToken?: unknown, password?: unknown }>(secretsFile(home))
  if (secrets === null)
    return false
  const accounts = Array.isArray(secrets.accounts)
    ? secrets.accounts.filter(entry => typeof entry === 'object' && entry !== null)
    : []
  // A credential of this plugin's own making is not a foreign one: it can be revoked and re-minted.
  const foreign = accounts.filter(entry => (entry as { id?: unknown }).id !== MANAGED_TOKEN_NAME)
  if (foreign.length > 0)
    return true
  // Only accounts exist and they are all ours — the state directory was cleared while the panel
  // kept the hash. That is recoverable, so it must not read as "somebody else's credential".
  if (accounts.length > 0)
    return false
  return secrets.apiToken !== null && secrets.apiToken !== undefined
    || secrets.password !== null && secrets.password !== undefined
}


/**
 * Whether minting under this plugin's id could destroy a credential it does not own.
 *
 * While the id is free, nothing can: every 0.20+ panel holds a person's first-run account, and that
 * must not keep the plugin from its own (refusing then left every fresh panel without the API). The
 * id taken beside credentials that are not ours may be a person's token that shares the name, and a
 * pre-0.20 file still holding `apiToken`/`password` is migrated on read, so neither is touched.
 */
export function credentialInTheWay(home: string): boolean {
  const secrets = readJson<{ accounts?: unknown, apiToken?: unknown, password?: unknown }>(secretsFile(home))
  if (secrets === null)
    return false
  const accounts = Array.isArray(secrets.accounts) ? secrets.accounts.filter(entry => typeof entry === 'object' && entry !== null) : []
  if (accounts.length > 0) {
    const ours = (entry: unknown): boolean => (entry as { id?: unknown }).id === MANAGED_TOKEN_NAME
    return accounts.some(ours) && accounts.some(entry => !ours(entry))
  }
  return secrets.apiToken != null || secrets.password != null
}

/** Whether the panel's accounts include one with this id — the test for a claimable leftover. */
function accountsWithId(home: string, id: string): boolean {
  const secrets = readJson<{ accounts?: unknown }>(secretsFile(home))
  const accounts = Array.isArray(secrets?.accounts) ? secrets.accounts : []
  return accounts.some(entry => typeof entry === 'object' && entry !== null && (entry as { id?: unknown }).id === id)
}

/**
 * One in-flight token operation per state directory, so two callers cannot race.
 *
 * Two concurrent callers used to mint two tokens: both enrolments land, and the loser's token is
 * the one stored on disk while the panel keeps the winner's hash — after which the plugin can
 * never authenticate, and never re-enrols, because the panel already holds a credential. Every
 * operation on one state directory therefore runs after the previous one has settled.
 */
const queue = new Map<string, Promise<unknown>>()

function serialised<T>(stateDir: string, slot: string | undefined, work: () => Promise<T>): Promise<T> {
  const key = `${path.resolve(stateDir)}\u0000${slot ?? ''}`
  const previous = queue.get(key) ?? Promise.resolve()
  // Run even when the previous operation rejected: that failure is its caller's.
  const next = previous.then(work, work)
  const settled = next.then(() => undefined, () => undefined)
  queue.set(key, settled)
  void settled.then(() => {
    if (queue.get(key) === settled) queue.delete(key)
  })
  return next
}

export async function ensureToken(options: EnsureTokenOptions): Promise<EnsureTokenResult> {
  return await serialised(options.stateDir, options.slot, async () => await enrollToken(options))
}

/**
 * Replace the panel's credential with a freshly minted one.
 *
 * The panel keeps only a hash, so a token this plugin does not hold cannot be recovered: a fresh
 * one is minted, and only then is the plaintext stored 0600. The attempted mint carries no risk
 * to the stored token — a failure replaced nothing, so the previous plaintext is kept.
 */
export async function reclaimToken(options: ReclaimTokenOptions): Promise<ReclaimTokenResult> {
  return await serialised(options.stateDir, options.slot, async () => await enrollFreshToken(options))
}

interface CliAttempt {
  result?: RunResult
  failure?: string
}

/** Run one CLI step, turning both a non-zero exit and a spawn throw into text. */
async function runCli(exec: CliExecutor, args: string[], env: Record<string, string | undefined>): Promise<CliAttempt> {
  try {
    const result = await exec(args, env)
    if (result.code !== 0) {
      return {
        failure: result.error?.trim() || result.stderr.trim() || result.stdout.trim() || `exit ${String(result.code)}`,
      }
    }
    return { result }
  }
  catch (error) {
    return { failure: error instanceof Error ? error.message : String(error) }
  }
}

/**
 * The `account create` argv.
 *
 * `--home` is passed explicitly rather than relying on `HHOSTED_HOME` alone: the panel this
 * plugin manages is a state root it chose, and a stray environment variable must not redirect a
 * credential write into another home.
 *
 * **An account, not a token.** home-hosted 0.20 authenticates a bearer value against
 * `accounts[]` only (`accountFromBearer` -> `verifyAccountSecret` -> `account(id)`), while
 * `token create` writes an `apiTokens[]` entry and no account. Measured on a live 0.20.2 panel:
 * `account create probe` -> `Bearer probe:<secret>` **200**; `token create dsh-home-hosted` ->
 * `Bearer dsh-home-hosted:<secret>` **401**, still 401 after a full panel restart, with
 * `account ls` listing no such account. A token therefore cannot authenticate at all, and
 * re-minting one never heals — which is exactly the `TOKEN_RECLAIM_UNVERIFIED` loop.
 */
function createArgs(home: string): string[] {
  return [
    'account',
    'create',
    MANAGED_TOKEN_NAME,
    '--scope',
    MANAGED_TOKEN_SCOPES.join(','),
    '--json',
    '--home',
    home,
  ]
}

/**
 * The credential to store, from the one JSON document `account create --json` prints.
 *
 * **`<id>:<secret>`, not the bare secret.** home-hosted 0.20.0 authenticates a bearer value by
 * splitting it on the first colon into an account id and its secret (`accountFromBearer`), and
 * refuses a value with no colon. Storing the `token` field alone therefore produces a credential
 * the panel rejects — and the failure is easy to miss, because the *same* secret authenticates
 * perfectly when the id is put back in front of it. Measured on the real panel: `Bearer
 * <secret>` → 401, `Bearer <id>:<secret>` → 200.
 *
 * `account create --json` prints `{ id, secret }` while `token create` prints `{ id, token }`.
 * Both are accepted, so the shape is read by what the document contains rather than assumed —
 * a credential becomes usable whichever command produced it.
 *
 * The id is the CLI's own (`dsh-home-hosted` normally), not `MANAGED_TOKEN_NAME` spelled here:
 * the value that authenticates is the id the panel actually allocated.
 */
function mintedCredential(stdout: string): string | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(stdout)
  }
  catch {
    // Not JSON at all: a CLI whose `--json` failed to apply, or noise on stdout.
    return null
  }
  if (parsed === null || typeof parsed !== 'object')
    return null
  const { id, secret, token } = parsed as { id?: unknown, secret?: unknown, token?: unknown }
  const value = typeof secret === 'string' && secret.length > 0 ? secret : token
  if (typeof id !== 'string' || id.length === 0 || typeof value !== 'string' || value.length === 0)
    return null
  return `${id}:${value}`
}

/**
 * Replace this plugin's own account secret in place, returning the new credential.
 *
 * `account reset --json` prints `{ id, secret }` and, unlike `account revoke`, works on the last
 * account that can sign in — the exact state of a home whose only credential is this plugin's.
 * `HHOSTED_SECRET` is deliberately **not** set: the CLI then generates the secret itself, so the
 * plugin never has to invent or hold one before the panel has accepted it.
 *
 * `null` means there was nothing to rotate, which is not an error — the caller creates instead.
 */
async function rotateToken(exec: CliExecutor, home: string, env: Record<string, string | undefined>): Promise<string | null> {
  const reset = await runCli(exec, ['account', 'reset', MANAGED_TOKEN_NAME, '--json', '--home', home], env)
  if (reset.result === undefined)
    return null
  return mintedCredential(reset.result.stdout)
}

/**
 * Mint the plugin's account credential, replacing one that already occupies its id.
 *
 * `account create` refuses an id that already exists (measured on 0.20.2: `an account with the id
 * "dsh-home-hosted" already exists`). That is not an error worth surfacing as one: it is exactly
 * the state after the plugin's state directory was cleared, or after a re-enrol where the panel
 * still holds the old hash. Revoking **by this plugin's own id** and creating again is the
 * recovery, and it is safe because that id is this plugin's alone.
 */
async function mintToken(exec: CliExecutor, home: string, options: { knownOwn: boolean }): Promise<{ token: string | null, failure?: string }> {
  const env = { ...process.env, HHOSTED_HOME: home }

  /**
   * On the reclaim path, rotate this plugin's own credential rather than clear-then-create.
   *
   * Doing this only after a duplicate failure is not enough, which is what produced
   * `TOKEN_RECLAIM_UNVERIFIED` on 0.20.2. An earlier release minted **tokens**, and a token for
   * this id may still sit in `apiTokens[]` beside the account that actually authenticates — dead
   * weight at best, and once migrated into `accounts[]` a conflicting hash at worst.
   *
   * `account reset` is what makes the state unambiguous: it sets a **fresh secret on the existing
   * account** and returns it, so the id ends up carrying exactly the credential this plugin holds.
   * A revoke-then-create pair is wrong here, twice over: `account revoke` **refuses the last
   * account that can sign in** (measured on 0.20.2), which is exactly the state of a home whose
   * only credential is this plugin's, and deleting an account ends its sessions where rotating
   * does not need to.
   *
   * Both calls name this plugin's own id and nothing else, and both are expected to fail when
   * there is nothing to clear — an absent entry is the state this is aiming for.
   *
   * A reset that answers *is* the new credential, so it is used directly: rotating replaces the
   * hash in place, which is the whole repair. Only when there was nothing to rotate does the
   * ordinary create below run.
   */
  if (options.knownOwn) {
    const rotated = await rotateToken(exec, home, env)
    // A token left by an older release holds nothing this plugin can use any more.
    await runCli(exec, ['token', 'revoke', MANAGED_TOKEN_NAME, '--json', '--home', home], env)
    if (rotated !== null)
      return { token: rotated }
  }

  const first = await runCli(exec, createArgs(home), env)
  if (first.result !== undefined) {
    const token = mintedCredential(first.result.stdout)
    return token === null
      ? { token: null, failure: 'the CLI answered without a token in its JSON' }
      : { token }
  }

  // Only a duplicate id is worth retrying: any other failure would fail again the same way.
  if (first.failure === undefined || !/already exists/i.test(first.failure))
    return { token: null, failure: first.failure ?? 'the CLI did not answer' }

  /**
   * A duplicate is only **ours** to revoke when the caller can prove it.
   *
   * A person may legitimately own a credential with the id `dsh-home-hosted`. Destroying theirs to
   * install ours is data loss, not recovery.
   *
   * Nothing available here can tell the two apart — the panel keeps only a hash. What separates
   * them is the caller: `reclaimToken` runs only after the panel has *refused* the plaintext this
   * plugin holds, which proves the id is dead and safe to replace. `ensureToken` has no such
   * proof (its state directory is, by definition, empty), so it reports instead of revoking.
   */
  if (!options.knownOwn)
    return {
      token: null,
      failure: `a credential with the id "${MANAGED_TOKEN_NAME}" already exists and this plugin does not hold it; `
        + `if it is yours, rename or revoke it, or store its value in this plugin's state directory`,
    }

  /**
   * Rotate, then create once more. `account reset` is preferred over `account revoke` because it
   * also works on the last remaining account (see the note above); a reset that fails falls back
   * to a revoke, and a failure of both is reported as the original problem — the id is still
   * taken and nothing was replaced.
   */
  const reset = await runCli(exec, ['account', 'reset', MANAGED_TOKEN_NAME, '--json', '--home', home], env)
  if (reset.result !== undefined) {
    const rotated = mintedCredential(reset.result.stdout)
    if (rotated !== null)
      return { token: rotated }
  }

  const revoked = await runCli(exec, ['account', 'revoke', MANAGED_TOKEN_NAME, '--json', '--home', home], env)
  if (revoked.result === undefined)
    return { token: null, failure: `its credential already exists and replacing it failed: ${revoked.failure ?? reset.failure ?? 'the CLI did not answer'}` }

  const second = await runCli(exec, createArgs(home), env)
  if (second.result === undefined)
    return { token: null, failure: second.failure ?? 'the CLI did not answer' }
  const token = mintedCredential(second.result.stdout)
  return token === null
    ? { token: null, failure: 'the CLI answered without a token in its JSON' }
    : { token }
}

/** Mint a token when none is enrolled. */
async function enrollToken(options: EnsureTokenOptions): Promise<EnsureTokenResult> {
  const stored = readStoredToken(options.stateDir, options.slot)
  if (stored !== null)
    return { token: stored, enrolled: false, detail: 'using the stored panel token' }

  if (credentialInTheWay(options.home)) {
    return {
      token: null,
      enrolled: false,
      detail: `home-hosted already holds a credential this plugin does not have; `
        + `run \`home-hosted token create --name ${MANAGED_TOKEN_NAME} --scope ${MANAGED_TOKEN_SCOPES.join(',')}\` and store that token, or clear it and re-enable`,
    }
  }

  /**
   * Nothing of ours is held, so the only credential left may be our own leftover.
   *
   * `credentialEnrolled` returned false, which means the panel's accounts are either empty or all
   * this plugin's own id — the state a cleared state directory leaves behind. In the second case
   * an ordinary `token create` would collide with an id we can claim, so it is minted through the
   * reclaim path, which is allowed to replace it. That is safe here and not in general: a *foreign*
   * credential would have made `credentialEnrolled` true and returned above, so an id reaching
   * this point is either free or ours.
   */
  const ownIdOnly = accountsWithId(options.home, MANAGED_TOKEN_NAME)
  const minted = await mintToken(options.exec, options.home, { knownOwn: ownIdOnly })
  if (minted.token === null)
    return { token: null, enrolled: false, detail: `could not enrol an API token: ${minted.failure ?? 'the CLI did not answer'}` }

  storeToken(options.stateDir, minted.token, options.slot)
  return { token: minted.token, enrolled: true, detail: 'enrolled a new panel API token' }
}

async function enrollFreshToken(options: ReclaimTokenOptions): Promise<ReclaimTokenResult> {
  // One write, not a clear-then-set pair: `token create` revoking its own duplicate id is the
  // single step that replaces the hash, and clearing first would leave a window in which the
  // panel has no credential at all.
  // A reclaim is the one path that has a claim on the id: it is replacing a credential this plugin
  // created, and the caller holds (or held) its plaintext.
  const minted = await mintToken(options.exec, options.home, { knownOwn: true })
  if (minted.token === null) {
    // Nothing was replaced, so the stored token is still the panel's and is left alone: dropping
    // it would throw away a credential that may still work.
    return {
      token: null,
      detail: `could not enrol a fresh API token: ${minted.failure ?? 'the CLI did not answer'}; `
        + 'the previously stored token was kept',
    }
  }

  storeToken(options.stateDir, minted.token, options.slot)
  return { token: minted.token, detail: 'enrolled a fresh panel API token' }
}
