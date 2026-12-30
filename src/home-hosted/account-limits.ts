/**
 * What the shared agent account may do, held against a CLI call.
 *
 * The panel applies an account's scopes and limits to `/api`, but its CLI runs as the owner. So the
 * tool checks them itself, or a change refused over the API would go through by the CLI. This is a
 * guardrail, not a sandbox: an agent with a shell can run the CLI without the tool.
 *
 * They are read from the panel's secrets file, on every call. No route tells a credential its own scopes
 * (`/api/meta` and `/api/auth/session` name it only), and the file also answers while the panel is down.
 */
import fs from 'node:fs'
import { isRecord } from '../shared/contracts.js'
import { decodeStateFile } from '../util/fsx.js'
import { secretsFile } from './layout.js'
import { readStoredToken, rememberShared, sharedWasSeen, SHARED_ACCOUNT_ID, SHARED_ACCOUNT_SCOPES } from './token.js'

/** The panel's scopes. `admin` is every one; `lifecycle` and `config` include reading. */
export type Scope = 'read' | 'logs' | 'lifecycle' | 'config' | 'proxy' | 'apps' | 'admin'

/** What one CLI call needs, as the panel's API would ask for the same act. */
export interface CliNeed {
  scope: Scope
  /** It changes nothing. */
  reads: boolean
  /** The one workspace it is about; `''` is the panel's default one. */
  workspace?: string
  /** It reaches every workspace, which a workspace limit cannot narrow. */
  spans?: boolean
  /** It acts on every server in the workspace, which a server limit blocks. */
  allServers?: boolean
  /** The server it names, when a server limit covers the act. */
  server?: string
  servers?: string[]
  /** It shows what servers or jobs printed or used, which a server limit covers too. With no `server`, nobody can say whose. */
  shows?: boolean
  /** It starts the panel itself. */
  startsPanel?: boolean
}

export type AccountLimits =
  | {
    known: true
    /** How a refusal names the account. */
    who: string
    scopes: readonly string[]
    /** `null`: every one. */
    workspaces: readonly string[] | null
    /** `null`: every one; an empty list is none. */
    servers: readonly string[] | null
  }
  /** Nobody granted anything that can be read here, and `why`. */
  | { known: false, why: string }

const texts = (value: unknown): string[] | null =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string' && entry.length > 0) : null

/**
 * What a grant for a while adds. `admin` for a while never reaches what outlives the grant (accounts, a UI),
 * which is all the CLI asks `admin` for, so here it counts as the rest.
 */
function temporaryScopes(value: unknown): string[] {
  if (!isRecord(value) || typeof value.until !== 'number' || value.until <= Date.now())
    return []
  const added = texts(value.scopes) ?? []
  return added.includes('admin') ? ['read', 'logs', 'lifecycle', 'config', 'proxy'] : added
}

/** The panel's own reading of a record: no scopes means `read`, no workspaces means every one. */
function limitsOf(record: Record<string, unknown>, who: string): AccountLimits {
  if (record.enabled === false)
    return { known: false, why: `the user disabled ${who}` }
  const own = texts(record.scopes) ?? []
  const scopes = [...new Set([...(own.length === 0 ? ['read'] : own), ...temporaryScopes(record.temporary)])]
  const workspaces = texts(record.workspaces) ?? []
  return { known: true, who, scopes, workspaces: workspaces.length === 0 ? null : workspaces, servers: texts(record.servers) }
}

/** The account limits of one state root. `slot` names the credential an earlier release kept for another panel. */
export function readAccountLimits(home: string, stateDir: string, slot?: string): AccountLimits {
  let accounts: Record<string, unknown>[] = []
  try {
    const parsed: unknown = JSON.parse(decodeStateFile(fs.readFileSync(secretsFile(home))))
    if (!isRecord(parsed))
      throw new Error('not an object')
    accounts = (Array.isArray(parsed.accounts) ? parsed.accounts : []).filter(isRecord)
  }
  catch (error) {
    // A root no panel has started yet has no accounts, which is an answer.
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
      return { known: false, why: 'the panel\'s accounts file cannot be read' }
  }

  const shared = accounts.find(entry => entry.id === SHARED_ACCOUNT_ID)
  if (shared !== undefined) {
    rememberShared(home, stateDir)
    return limitsOf(shared, `the shared agent account ("${SHARED_ACCOUNT_ID}")`)
  }
  // The credential of an earlier release is what the API tool still signs in with.
  const stored = readStoredToken(stateDir, slot)
  const id = stored?.slice(0, stored.indexOf(':'))
  const own = accounts.find(entry => entry.id === id)
  if (own !== undefined)
    return limitsOf(own, `the plugin's own account ("${id}")`)
  if (sharedWasSeen(home, stateDir))
    return { known: false, why: 'the user removed the shared agent account' }
  return { known: true, who: 'an agent with no shared account yet', scopes: SHARED_ACCOUNT_SCOPES, workspaces: null, servers: null }
}

/** The panel's rule: scopes are cumulative. */
function allows(held: readonly string[], needed: Scope): boolean {
  return held.includes('admin') || held.includes(needed)
    || (needed === 'logs' && held.includes('read'))
    || ((needed === 'read' || needed === 'logs') && (held.includes('config') || held.includes('lifecycle')))
}

/** Why the account may not make this call, or `null`. */
export function limitRefusal(need: CliNeed, limits: AccountLimits, defaultWorkspace: string): string | null {
  const ask = 'Only the user can change that, under Global settings → Accounts'
  if (!limits.known) {
    // Reading harms nothing, and a panel that is down must stay startable: its accounts are edited there.
    return need.reads || need.startsPanel === true ? null : `${limits.why}, so nothing here may be changed. ${ask}`
  }
  const { who, scopes, workspaces, servers } = limits
  if (!allows(scopes, need.scope))
    return `this needs the ${need.scope} scope, and ${who} has only ${scopes.join(', ')}. ${ask}`
  if (workspaces !== null) {
    const only = `${who} may use only workspace ${workspaces.join(', ')}`
    if (need.spans === true)
      return `this reaches every workspace, and ${only}. Name one with --workspace, or read them all with home_hosted_api GET /api/state. ${ask}`
    if (need.workspace !== undefined) {
      const target = need.workspace === '' ? defaultWorkspace : need.workspace
      if (!workspaces.includes(target))
        return `this acts on workspace ${target}, and ${only}. ${ask}`
    }
  }
  if (servers !== null && need.shows === true && (need.server === undefined || !servers.includes(need.server))) {
    const only = servers.length === 0 ? 'no server' : `only ${servers.join(', ')}`
    return `this shows what a server printed or used, and ${who} may read that of ${only}. ${ask}`
  }
  if (servers !== null && need.scope === 'lifecycle') {
    const only = `${who} may start, stop, restart or deploy ${servers.length === 0 ? 'no server' : `only ${servers.join(', ')}`}`
    if (need.spans === true || need.allServers === true)
      return `this acts on every server, and ${only}. ${ask}`
    if (need.servers?.some(id => !servers.includes(id)) || (need.server !== undefined && !servers.includes(need.server)))
      return `${only}. ${ask}`
  }
  return null
}

/** `status` for an account limited to some workspaces: rows about any other are left out, as `/api/state` does. */
export function narrowStatus(document: unknown, limits: AccountLimits): unknown {
  if (!limits.known || limits.workspaces === null || !isRecord(document))
    return document
  const allowed = limits.workspaces
  const kept = Object.entries(document).map(([key, value]) => [key, Array.isArray(value)
    ? value.filter(row => !isRecord(row) || typeof row.workspaceId !== 'string' || allowed.includes(row.workspaceId))
    : value])
  return { ...Object.fromEntries(kept), limitedToWorkspaces: allowed }
}
