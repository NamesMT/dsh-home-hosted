import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { credentialEnrolled, ensureToken, MANAGED_TOKEN_NAME, MANAGED_TOKEN_SCOPES, readStoredToken, reclaimToken, storeToken, storedTokenPath, tokenSlot } from '../src/home-hosted/token.js'
import { secretsFile } from '../src/home-hosted/layout.js'
import { tempDir, writeJsonFile } from './helpers/temp.js'
import type { TempDir } from './helpers/temp.js'
import type { RunResult } from '../src/util/exec.js'

let scratch: TempDir | null = null

afterEach(() => {
  scratch?.cleanup()
  scratch = null
})

function dirs(): { home: string, state: string } {
  scratch = tempDir()
  const state = path.join(scratch.path, 'state')
  fs.mkdirSync(state, { recursive: true })
  return { home: scratch.path, state }
}

function ok(stdout = ''): RunResult {
  return { command: 'home-hosted', args: [], code: 0, signal: null, stdout, stderr: '', timedOut: false, error: null }
}

/** What `account create --json` prints for the credential this plugin owns. */
function mintedDocument(secret = 'minted-token', id = MANAGED_TOKEN_NAME): string {
  return JSON.stringify({ id, secret })
}

/**
 * The shape an older release relied on, and the reason `TOKEN_RECLAIM_UNVERIFIED` existed: reading
 * only `token` off the document turned a `{ id, secret }` answer into "the CLI answered without a
 * token in its JSON", so a correct enrolment was reported as a failure.
 */
function legacyTokenDocument(token = 'minted-token', id = MANAGED_TOKEN_NAME): string {
  return JSON.stringify({ id, name: MANAGED_TOKEN_NAME, scopes: [...MANAGED_TOKEN_SCOPES], token })
}

describe('panel API token', () => {
  it('mints one with `account create`, and stores it 0600', async () => {
    const { home, state } = dirs()
    const calls: Array<{ args: string[], env: Record<string, string | undefined> }> = []
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async (args, env) => {
        calls.push({ args, env })
        return ok(mintedDocument('minted-token'))
      },
    })

    expect(result.enrolled).toBe(true)
    expect(result.token).toBe('dsh-home-hosted:minted-token')
    expect(calls).toHaveLength(1)
    /**
     * `account create --json`, not `token create`. 0.20 verifies a bearer value against
     * `accounts[]` only, and a token has no account behind it, so a minted token can never
     * authenticate — measured on a live 0.20.2 panel as 401 even after a restart.
     */
    expect(calls[0]?.args.slice(0, 2)).toEqual(['account', 'create'])
    expect(calls[0]?.args).toContain('--json')
    expect(calls[0]?.args).toContain(MANAGED_TOKEN_NAME)
    expect(calls[0]?.args).not.toContain('--name')
    expect(calls[0]?.args).toContain(MANAGED_TOKEN_SCOPES.join(','))
    // `--home` is explicit, so a stray HHOSTED_HOME cannot redirect a credential write.
    expect(calls[0]?.args).toContain('--home')
    expect(calls[0]?.args).toContain(home)
    // The plaintext comes back on stdout, so it must never also be passed in the environment.
    expect(calls[0]?.env.HHOSTED_TOKEN).toBeUndefined()
    expect(readStoredToken(state)).toBe('dsh-home-hosted:minted-token')
    expect(fs.statSync(storedTokenPath(state)).mode & 0o777).toBe(0o600)
  })

  /**
   * The bug that made `TOKEN_RECLAIM_UNVERIFIED` permanent.
   *
   * `account create --json` prints `{ id, secret }`. Reading only a `token` field turned a
   * perfectly good credential into "the CLI answered without a token in its JSON", so the plugin
   * reported failure on every attempt while the panel held a credential nobody could ever use.
   */
  it('reads the `secret` field `account create` prints, not just a `token` field', async () => {
    const { home, state } = dirs()
    const result = await ensureToken({ home, stateDir: state, exec: async () => ok(mintedDocument('account-secret')) })

    expect(result.enrolled).toBe(true)
    expect(result.token).toBe('dsh-home-hosted:account-secret')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:account-secret')
  })

  it('still accepts the `token` field an older `token create` printed', async () => {
    const { home, state } = dirs()
    const result = await ensureToken({ home, stateDir: state, exec: async () => ok(legacyTokenDocument('legacy-secret')) })

    expect(result.token).toBe('dsh-home-hosted:legacy-secret')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:legacy-secret')
  })

  /**
   * The format is the whole point: the panel splits a bearer value on the first colon and refuses
   * one without it. Storing the bare secret authenticates as 401 while the *same* secret with the
   * id in front returns 200 — measured on a live 0.20.2 panel, which is how this shipped broken.
   */
  it('stores `<id>:<secret>`, not the bare secret the CLI also prints', async () => {
    const { home, state } = dirs()
    await ensureToken({ home, stateDir: state, exec: async () => ok(mintedDocument('SECRET')) })
    const stored = readStoredToken(state)
    expect(stored).toBe('dsh-home-hosted:SECRET')
    expect(stored?.split(':').length, 'exactly one colon separates id and secret').toBe(2)
  })

  it('keeps the id the panel allocated, even when it had to suffix it', async () => {
    // A person's own token already owns the name, so the panel hands back `dsh-home-hosted-2`.
    const { home, state } = dirs()
    await ensureToken({
      home,
      stateDir: state,
      exec: async () => ok(mintedDocument('SECRET', 'dsh-home-hosted-2')),
    })
    expect(readStoredToken(state)).toBe('dsh-home-hosted-2:SECRET')
  })

  it('works with no panel running: a token is mintable before the first start', async () => {
    const { home, state } = dirs()
    // Nothing is written to the home at all before the call — the panel has never started.
    const result = await ensureToken({ home, stateDir: state, exec: async () => ok(mintedDocument()) })
    expect(result.token).toBe('dsh-home-hosted:minted-token')
  })

  it('reuses a stored token without touching the CLI', async () => {
    const { home, state } = dirs()
    storeToken(state, 'stored-token')
    let called = false
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async () => {
        called = true
        return ok(mintedDocument())
      },
    })
    expect(result).toMatchObject({ token: 'dsh-home-hosted:stored-token', enrolled: false })
    expect(called).toBe(false)
  })

  /**
   * The upgrade path for installs that predate 0.20 support.
   *
   * 0.9.x stored the bare secret `set-token` enrolled. 0.20 refuses a value with no colon, but the
   * secret itself is still valid with its id in front — so it is normalised on read instead of
   * being thrown away and re-minted. This is the case that made the first 0.10.0 release unusable
   * on an existing install, so it is pinned directly.
   */
  it('upgrades a legacy bare stored secret to `<id>:<secret>` without re-minting', async () => {
    const { home, state } = dirs()
    storeToken(state, 'hh_legacySecretWithNoColon')
    let called = false
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async () => {
        called = true
        return ok(mintedDocument())
      },
    })
    expect(result.token).toBe('dsh-home-hosted:hh_legacySecretWithNoColon')
    expect(called, 'a working legacy credential must not be replaced').toBe(false)
  })

  it('leaves an already-normalised credential alone', () => {
    const { state } = dirs()
    storeToken(state, 'someone-else:secret')
    expect(readStoredToken(state)).toBe('someone-else:secret')
  })

  /** Every 0.20+ panel holds a person's first-run account: it must not keep the plugin from its own. */
  it('mints its own token beside a person\'s account, touching nothing of theirs', async () => {
    const { home, state } = dirs()
    writeJsonFile(secretsFile(home), { accounts: [{ id: 'default', enabled: true, isDefault: true }] })
    const calls: string[][] = []
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async (args) => {
        calls.push(args)
        return ok(mintedDocument())
      },
    })
    expect(result.token).not.toBeNull()
    // A plain create under its own id: no rotation or revoke, which only a claim on the id allows.
    expect(calls).toHaveLength(1)
    expect(calls[0]).toEqual(expect.arrayContaining(['create', MANAGED_TOKEN_NAME]))
    expect(calls[0]).not.toContain('reset')
    expect(calls[0]).not.toContain('revoke')
  })

  it('never rotates its id while that id sits beside credentials that are not its own', async () => {
    const { home, state } = dirs()
    writeJsonFile(secretsFile(home), { accounts: [{ id: 'someone', enabled: true }, { id: MANAGED_TOKEN_NAME, enabled: true }] })
    let called = false
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async () => {
        called = true
        return ok(mintedDocument())
      },
    })
    expect(result.token).toBeNull()
    expect(result.detail).toContain('already holds a credential')
    expect(result.detail).toContain('Regenerate token')
    expect(result.detail).not.toContain('token create')
    expect(called).toBe(false)
  })

  /**
   * A duplicate id is not `ensureToken`'s to destroy.
   *
   * The panel slugs a token's id from its name, so a person's own token *named*
   * `dsh-home-hosted` lands on the very id this plugin would revoke — and their hash is
   * indistinguishable from ours. `ensureToken` runs with an empty state directory and therefore
   * has nothing to prove ownership with, so it reports instead of revoking.
   */
  it('reports a duplicate id instead of destroying a token it cannot prove is its own', async () => {
    const { home, state } = dirs()
    const seen: string[][] = []
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        return { ...ok(), code: 1, stderr: `an account with the id "${MANAGED_TOKEN_NAME}" already exists` }
      },
    })
    expect(result.token).toBeNull()
    expect(result.detail).toContain('does not hold it')
    // Never a revoke: that would delete whatever occupies the id, including somebody's own token.
    expect(seen.map(args => args.slice(0, 2)), 'a revoke must not be issued here').toEqual([['account', 'create']])
  })

  /**
   * The cleared-state-directory case, end to end through `ensureToken`.
   *
   * Drops the plaintext while the panel keeps the hash, so the only account left is this plugin's
   * own id. `ensureToken` claims it — it is the one id a clearing can strand — and mints through
   * the replacement path rather than telling the user to go do it by hand.
   */
  it('recovers its own leftover when the state directory was cleared', async () => {
    const { home, state } = dirs()
    writeJsonFile(secretsFile(home), { accounts: [{ id: MANAGED_TOKEN_NAME, enabled: true }] })
    const seen: string[][] = []
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        if (args[1] === 'create' && seen.filter(call => call[1] === 'create').length === 1)
          return { ...ok(), code: 1, stderr: `an account with the id "${MANAGED_TOKEN_NAME}" already exists` }
        if (args[0] === 'account' && args[1] === 'reset')
          return ok(mintedDocument('recovered'))
        if (args[1] === 'revoke')
          return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
        return ok(mintedDocument('recovered'))
      },
    })
    expect(result.token).toBe('dsh-home-hosted:recovered')
    /**
     * Here the only account is this plugin's own id, which is exactly the "cleared state directory"
     * case above, so `ensureToken` claims it and rotates it like the reclaim path does. The guard
     * that keeps a person's credential safe runs earlier: a *foreign* account makes
     * `credentialEnrolled` true and returns before anything is touched (covered by its own test).
     *
     * The rotation heals in one step, so no create is needed. Both credential kinds are cleared —
     * the account that authenticates and any token an older release left behind — and both name
     * this plugin's own id.
     */
    expect(seen.map(args => args.slice(0, 2))).toEqual([
      ['account', 'reset'],
      ['token', 'revoke'],
    ])
    expect(readStoredToken(state)).toBe('dsh-home-hosted:recovered')
  })

  /**
   * The path that MAY replace it. `reclaimToken` runs only after the panel refused the plaintext
   * this plugin holds, which is what proves the id is dead and safe to overwrite.
   */
  it('replaces its own stale token on the reclaim path', async () => {
    const { home, state } = dirs()
    const seen: string[][] = []
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        if (args[1] === 'create' && seen.filter(call => call[1] === 'create').length === 1)
          return { ...ok(), code: 1, stderr: `a token named "${MANAGED_TOKEN_NAME}" already exists` }
        if (args[1] === 'revoke')
          return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
        return ok(mintedDocument('fresh-token'))
      },
    })

    expect(result.token).toBe('dsh-home-hosted:fresh-token')
    /**
     * The reclaim path clears both credential kinds for its own id **first**, unconditionally: a
     * stale account can carry a hash the panel verifies against, and a token left by an older
     * release is dead weight. Then the ordinary duplicate path runs, which clears the account once
     * more before creating.
     */
    expect(seen.map(args => args.slice(0, 2))).toEqual([
      ['account', 'reset'],
      ['token', 'revoke'],
    ])
    // Every revoke names this plugin's own id and nothing else.
    for (const args of seen.filter(call => call[1] === 'revoke'))
      expect(args[2]).toBe(MANAGED_TOKEN_NAME)
    expect(readStoredToken(state)).toBe('dsh-home-hosted:fresh-token')
  })

  /**
   * The defect that a revoke-then-create reclaim would have introduced.
   *
   * `account revoke` refuses to remove **the last account that can sign in** (measured on 0.20.2:
   * `error that is the last account that can sign in — create another first, or the panel would
   * have no way in`). A home whose only credential is this plugin's token is exactly that state,
   * so clearing the account before minting would fail there — turning a working panel into one
   * that can never be re-enrolled. Rotating the secret in place has no such guard.
   */
  it('rotates the secret instead of revoking when its account is the last one that can sign in', async () => {
    const { home, state } = dirs()
    storeToken(state, 'dead-secret')
    const seen: string[][] = []
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        if (args[0] === 'account' && args[1] === 'reset')
          return ok(mintedDocument('rotated-secret'))
        if (args[0] === 'account' && args[1] === 'revoke')
          return { ...ok(), code: 1, stderr: 'that is the last account that can sign in' }
        return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
      },
    })

    expect(result.token).toBe('dsh-home-hosted:rotated-secret')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:rotated-secret')
    // The rotation answers, so no create is needed and no revoke of the account is attempted.
    expect(seen.map(args => args.slice(0, 2))).toEqual([['account', 'reset'], ['token', 'revoke']])
    expect(seen.some(args => args[0] === 'account' && args[1] === 'revoke')).toBe(false)
  })

  it('does not retry a failure that is not a duplicate id', async () => {
    const { home, state } = dirs()
    const seen: string[][] = []
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        return { ...ok(), code: 1, stderr: 'permission denied' }
      },
    })
    expect(seen).toHaveLength(1)
    expect(result.token).toBeNull()
    expect(result.detail).toContain('permission denied')
  })

  it('mints one token when two calls race, so neither can invalidate the other', async () => {
    const { home, state } = dirs()
    let release!: () => void
    const gate = new Promise<void>((resolve) => { release = resolve })
    const minted: number[] = []
    const exec = async (): Promise<RunResult> => {
      minted.push(1)
      await gate
      return ok(mintedDocument('raced-token'))
    }

    const first = ensureToken({ home, stateDir: state, exec })
    const second = ensureToken({ home, stateDir: state, exec })
    release()
    const [a, b] = await Promise.all([first, second])

    expect(minted).toHaveLength(1)
    expect(a.token).toBe(b.token)
    expect(readStoredToken(state)).toBe(a.token)
  })

  it('reports a failing CLI instead of pretending it worked', async () => {
    const { home, state } = dirs()
    const result = await ensureToken({
      home,
      stateDir: state,
      exec: async () => ({ ...ok(), code: 1, stderr: 'boom' }),
    })
    expect(result.token).toBeNull()
    expect(result.detail).toContain('boom')
    expect(readStoredToken(state)).toBeNull()
  })

  it('refuses a CLI that exits 0 without a token in its JSON', async () => {
    const { home, state } = dirs()
    const result = await ensureToken({ home, stateDir: state, exec: async () => ok('created dsh-home-hosted') })
    expect(result.token).toBeNull()
    expect(result.detail).toContain('without a token')
    // Nothing half-written: a stored value that is not a token would be worse than none.
    expect(readStoredToken(state)).toBeNull()
  })
})

describe('reclaiming a refused panel token', () => {
  /**
   * The state a reclaim used to walk into, measured on home-hosted 0.20.2.
   *
   * `token revoke` and `token create` are separate CLI calls, and the running panel reads the file
   * between them: it mirrors the token into `accounts[]` on read. A revoke-then-create therefore
   * leaves BOTH `accounts[]` and `apiTokens[]` holding the id, with **different** hashes, because
   * the account mirror was taken from the revoked token. `accountFromBearer` verifies against
   * `accounts[]` only, so the fresh token is refused and the plugin reports
   * `TOKEN_RECLAIM_UNVERIFIED` — forever, since every later reclaim repeats the same sequence.
   *
   * The repair that works is the one that makes the state unambiguous: revoke the *account* for
   * this plugin's own id too, so nothing shadows the token that is about to be minted.
   */
  it('clears a shadowing account for its own id before minting again', async () => {
    const { home, state } = dirs()
    storeToken(state, 'stale-token')
    const seen: string[][] = []
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async (args) => {
        seen.push(args)
        if (args[1] === 'revoke')
          return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
        if (args[1] === 'create' && seen.filter(call => call[1] === 'create').length === 1)
          return { ...ok(), code: 1, stderr: `a token named "${MANAGED_TOKEN_NAME}" already exists` }
        return ok(mintedDocument('fresh-token'))
      },
    })

    expect(result.token).toBe('dsh-home-hosted:fresh-token')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:fresh-token')
    // Both credentials are cleared for this plugin's own id, and only ever for it.
    expect(seen).toContainEqual(['account', 'reset', MANAGED_TOKEN_NAME, '--json', '--home', home])
    expect(seen).toContainEqual(['token', 'revoke', MANAGED_TOKEN_NAME, '--json', '--home', home])
    // The account is cleared before the token, so no mirror can be taken of a half-cleared state.
    expect(seen.findIndex(call => call[0] === 'account')).toBeLessThan(seen.findIndex(call => call[0] === 'token' && call[1] === 'revoke'))
    for (const args of seen.filter(call => call[1] === 'revoke'))
      expect(args[2]).toBe(MANAGED_TOKEN_NAME)
  })

  it('does not fail when the shadowing account is already gone', async () => {
    const { home, state } = dirs()
    storeToken(state, 'stale-token')
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async (args) => {
        // The clear runs first and finds nothing, which is the state it was aiming for.
        if (args[0] === 'account' && args[1] === 'reset')
          return { ...ok(), code: 1, stderr: `no account with the id "${MANAGED_TOKEN_NAME}"` }
        if (args[1] === 'revoke')
          return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
        // Then the create runs against a free id, so it succeeds on the first attempt.
        return ok(mintedDocument('fresh-token'))
      },
    })

    // An absent account is the state the clear was aiming for, not a reason to stop.
    expect(result.token).toBe('dsh-home-hosted:fresh-token')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:fresh-token')
  })

  it('mints a fresh one and stores it 0600, keeping the old value until it succeeds', async () => {
    const { home, state } = dirs()
    storeToken(state, 'old-token')
    const result = await reclaimToken({ home, stateDir: state, exec: async () => ok(mintedDocument('fresh-token')) })

    expect(result.token).toBe('dsh-home-hosted:fresh-token')
    expect(result.token).not.toBe('old-token')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:fresh-token')
    expect(fs.statSync(storedTokenPath(state)).mode & 0o777).toBe(0o600)
  })

  it('keeps the old token when the CLI refuses, so nothing is half-written', async () => {
    const { home, state } = dirs()
    storeToken(state, 'old-token')
    const called: string[][] = []
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async (args) => {
        called.push(args)
        return { ...ok(), code: 1, stderr: 'token create refused' }
      },
    })

    expect(result.token).toBeNull()
    expect(result.detail).toContain('token create refused')
    // Both clears are attempted first, then one create. Neither retries.
    expect(called.map(args => args.slice(0, 2))).toEqual([
      ['account', 'reset'],
      ['token', 'revoke'],
      ['account', 'create'],
    ])
    // Nothing was replaced, so the stored plaintext is still the panel's.
    expect(readStoredToken(state)).toBe('dsh-home-hosted:old-token')
  })

  it('reports a CLI that cannot run at all, without touching the stored token', async () => {
    const { home, state } = dirs()
    storeToken(state, 'old-token')
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async () => { throw new Error('no home-hosted CLI is available') },
    })

    expect(result.token).toBeNull()
    expect(result.detail).toContain('no home-hosted CLI is available')
    expect(readStoredToken(state)).toBe('dsh-home-hosted:old-token')
  })

  it('never interleaves two reclaims, so the last enrolment is the stored token', async () => {
    const { home, state } = dirs()
    let release!: () => void
    const gate = new Promise<void>((resolve) => { release = resolve })
    const order: string[] = []
    const exec = async (args: string[]): Promise<RunResult> => {
      // Only the mint is counted: the account clear is a precondition, not part of the write.
      if (args[0] === 'token')
        order.push('mint')
      await gate
      return ok(mintedDocument())
    }

    const first = reclaimToken({ home, stateDir: state, exec })
    const second = reclaimToken({ home, stateDir: state, exec })
    // Let the first operation reach its write before either can finish.
    await new Promise(resolve => setTimeout(resolve, 0))
    release()
    await Promise.all([first, second])

    expect(order).toEqual(['mint', 'mint'])
    expect(readStoredToken(state)).not.toBeNull()
  })
})

describe('what counts as already enrolled', () => {
  function enrolledWith(secrets: unknown): boolean {
    scratch = tempDir()
    writeJsonFile(secretsFile(scratch.path), secrets)
    return credentialEnrolled(scratch.path)
  }

  it('is true when an account exists, enabled or not', () => {
    // A disabled account still occupies its id, so a mint would fail as a duplicate rather than
    // coexisting with it — this must count.
    expect(enrolledWith({ accounts: [{ id: 'someone', enabled: false }] })).toBe(true)
    expect(enrolledWith({ accounts: [{ id: 'someone', enabled: true }] })).toBe(true)
  })

  /**
   * 0.20.0's `writeAccounts` nulls the legacy fields on every write, so `apiToken` is no longer
   * the enrolment test. A pre-0.20 file that has not been read since still holds them, and the
   * panel migrates them on read — minting alongside one would be a second credential.
   */
  it('still counts a legacy credential the panel has not migrated yet', () => {
    expect(enrolledWith({ apiToken: { hint: 'abcd', hash: 'x' } })).toBe(true)
    expect(enrolledWith({ password: { isDefault: true } })).toBe(true)
  })

  it('is false for a fresh home, a missing file, and an empty account list', () => {
    expect(enrolledWith({ accounts: [] })).toBe(false)
    expect(enrolledWith({ apiToken: null, password: null, accounts: [] })).toBe(false)
    scratch = tempDir()
    expect(credentialEnrolled(scratch.path)).toBe(false)
  })

  /**
   * The clear-state-directory case, which the first version of this function got wrong.
   *
   * Clearing the plugin's state directory drops the plaintext while the panel keeps the hash, so
   * the only account left is this plugin's own `dsh-home-hosted` token. Counting that as "a
   * credential we do not have" made `ensureToken` refuse forever and told the user to go mint a
   * token by hand — while `reclaimToken` handled exactly this state cleanly by revoking its own
   * id. Own credentials are re-mintable; only somebody else's are not.
   */
  it('does not count its own token as a credential it cannot replace', () => {
    expect(enrolledWith({ accounts: [{ id: MANAGED_TOKEN_NAME, enabled: true }] })).toBe(false)
  })

  it('still counts a foreign account alongside its own', () => {
    expect(enrolledWith({ accounts: [{ id: MANAGED_TOKEN_NAME, enabled: true }, { id: 'admin', enabled: true }] })).toBe(true)
  })
})

describe('per-panel token slots', () => {
  it('keeps one panel\'s credential out of another\'s file', () => {
    const scratch = tempDir()
    const managed = storedTokenPath(scratch.path)
    const other = storedTokenPath(scratch.path, tokenSlot('/srv/other'))

    expect(other).not.toBe(managed)
    expect(other).toContain('panel-tokens')
    storeToken(scratch.path, 'managed-token')
    storeToken(scratch.path, 'other-token', tokenSlot('/srv/other'))

    expect(readStoredToken(scratch.path)).toBe('dsh-home-hosted:managed-token')
    expect(readStoredToken(scratch.path, tokenSlot('/srv/other'))).toBe('dsh-home-hosted:other-token')
    // Two roots never share a slot, and a slot is stable for one root.
    expect(tokenSlot('/srv/other')).not.toBe(tokenSlot('/srv/another'))
    expect(tokenSlot('/srv/other/')).toBe(tokenSlot('/srv/other'))
    scratch.cleanup()
  })
})
