/**
 * Resetting a locked-out person's way into the panel, without the API.
 *
 * A person can be locked out of their own panel with no session to change anything — the
 * first-run secret's text gone after a restore, a secret forgotten, a legacy home whose shared
 * `hh` is meant to be replaced. The panel's answer is its own CLI, but telling a Desktop user to
 * run a command is not an answer: the panel is started by this plugin, on this machine, and
 * there is no terminal in front of them.
 *
 * So the plugin runs it. home-hosted 0.20.0 replaced `set-password` (which read
 * `HHOSTED_PASSWORD`) with `account reset [id]` / `account secret <id>`, both of which take a
 * non-interactive secret from `HHOSTED_SECRET`. The secret goes through the environment, never
 * argv: argv is visible in a process list.
 *
 * ## The id is always passed, and this is the trap the old code did not have
 *
 * `account reset` with **no id** picks `recoveryTarget`: the highest-ranked account holding
 * `admin`, where an enabled, all-workspaces account ranks first. This plugin's own API token is
 * exactly that shape — enabled, `admin`, every workspace — so a bare `account reset` would reset
 * *the plugin's own credential* instead of the person's account, silently locking the plugin out
 * of the panel it manages while reporting success. Every call here names the account explicitly.
 *
 * ## Which account
 *
 * The person's, which for a home this plugin created is the panel's boot-generated `default`
 * account. `defaultAccountId` reads it from the panel's own secrets file: the account flagged
 * `isDefault`, or the legacy `password` record of a pre-0.15 home, which the panel migrates into
 * an account named `default` on read.
 *
 * Three properties this keeps deliberately:
 *
 * - **The new secret is generated here**, not typed into a box on the page. It is 16 characters
 *   from the same unambiguous alphabet the panel uses, so it cannot be a weak value a person
 *   regrets, and it clears the panel's 12-character exposure bar, so a panel bound beyond
 *   loopback is not refused after the reset.
 * - **It never travels to an agent.** The secret is the person's own credential; see
 *   `redactForAgent`.
 * - **A failure is reported, not swallowed.** The CLI's own message names what went wrong, and
 *   that is what the page shows.
 */
import { randomBytes } from 'node:crypto'
import process from 'node:process'
import { readJson } from '../util/fsx.js'
import { secretsFile } from './layout.js'
import type { CliExecutor } from './token.js'

/**
 * The alphabet the panel's own generator uses: no `0`/`1`/`l`/`o`, so a secret read off a
 * screen is not mistyped.
 */
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

/**
 * 16 characters over 31 symbols is ~79 bits, and clears the panel's 12-character exposure bar so
 * a reset never leaves the panel unable to bind beyond loopback.
 */
const SECRET_LENGTH = 16

/** The account `account reset` is applied to when a home has no account of its own yet. */
export const DEFAULT_ACCOUNT_ID = 'default'

export function generatePassword(source: Buffer = randomBytes(SECRET_LENGTH)): string {
  const chars = [...source].map(byte => ALPHABET[byte % ALPHABET.length])
  // Grouped in fours, the same shape the panel prints a generated secret in.
  return [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12), chars.slice(12)].map(group => group.join('')).join('-')
}

/**
 * The account a locked-out person should be given back, read from the panel's secrets file.
 *
 * The account flagged `isDefault` is the one the panel boot-generated, so it is the one whose
 * secret a person loses when they forget it or a restore drops its text. A pre-0.15 home keeps
 * that credential in `password` with no account list at all; the panel migrates it to an account
 * named `default` on read, which is why that id is the fallback rather than a guess.
 *
 * Never the shared agent account, or the one an earlier release minted: a program's credential is not
 * a person's way in, and resetting it would be the bug this whole file warns about.
 */
export function defaultAccountId(home: string, programIds: readonly string[]): string {
  const secrets = readJson<{ accounts?: unknown }>(secretsFile(home))
  const accounts = (Array.isArray(secrets?.accounts) ? secrets.accounts : [])
    .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
  const usable = (entry: Record<string, unknown>): entry is Record<string, unknown> & { id: string } =>
    typeof entry.id === 'string' && entry.id.length > 0 && !programIds.includes(entry.id)

  // The boot-generated credential first: it is the one a person loses the text of.
  const flagged = accounts.find(entry => entry.isDefault === true && usable(entry))
  if (flagged !== undefined && typeof flagged.id === 'string')
    return flagged.id

  /**
   * Otherwise an account that already exists and can operate the panel.
   *
   * `account reset` **creates** the account it is given when it does not exist (measured on
   * 0.20.2), so falling back to the literal `default` on a home whose accounts were all created by
   * hand would add a second, empty `default` account and report success while the person stayed
   * locked out of the account they actually wanted. Only a home with no account of its own is
   * allowed to name one that may not exist yet — and there `default` is exactly what the panel
   * migrates a pre-0.15 `password` record into.
   *
   * A program's account is excluded by `usable`, so it can never be the choice.
   */
  const candidates = accounts.filter(usable)
  const enabledAdmin = candidates.find(entry => entry.enabled === true && Array.isArray(entry.scopes) && entry.scopes.includes('admin'))
  if (enabledAdmin !== undefined && typeof enabledAdmin.id === 'string')
    return enabledAdmin.id
  const enabled = candidates.find(entry => entry.enabled === true)
  if (enabled !== undefined && typeof enabled.id === 'string')
    return enabled.id
  const anyAccount = candidates[0]
  if (anyAccount !== undefined && typeof anyAccount.id === 'string')
    return anyAccount.id

  return DEFAULT_ACCOUNT_ID
}

export interface ResetPasswordOptions {
  home: string
  exec: CliExecutor
  /** The account to reset. Never a program's account. */
  accountId: string
}

export interface ResetPasswordResult {
  ok: boolean
  /** The new secret, only when it was actually set. */
  password: string | null
  /** The account whose secret was replaced. */
  accountId: string
  detail: string
}

/**
 * Set a new secret on one account, returning it exactly once.
 *
 * `--home` is passed explicitly rather than relying on `HHOSTED_HOME` alone: the panel this
 * plugin manages is a state root it chose, and a stray environment variable must not redirect a
 * credential write into another home.
 */
export async function resetPanelPassword(options: ResetPasswordOptions): Promise<ResetPasswordResult> {
  const accountId = options.accountId
  const password = generatePassword()
  const result = await options.exec(
    ['account', 'reset', accountId, '--json', '--home', options.home],
    { ...process.env, HHOSTED_HOME: options.home, HHOSTED_SECRET: password },
  )
  if (result.code !== 0) {
    const output = [result.stdout, result.stderr].filter(part => typeof part === 'string' && part.trim().length > 0).join('\n').trim()
    return {
      ok: false,
      password: null,
      accountId,
      detail: output.length > 0 ? output : `home-hosted account reset exited ${String(result.code)}`,
    }
  }
  return {
    ok: true,
    password,
    accountId,
    detail: `a new secret was set for ${accountId}; the panel picks it up immediately, and every signed-in browser session was signed out`,
  }
}
