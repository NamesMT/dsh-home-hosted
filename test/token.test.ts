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

/** What `token create --json` prints for the token this plugin owns. */
function mintedDocument(token = 'minted-token', id = MANAGED_TOKEN_NAME): string {
  return JSON.stringify({ id, name: MANAGED_TOKEN_NAME, scopes: [...MANAGED_TOKEN_SCOPES], token })
}

describe('panel API token', () => {
  it('mints one with `token create`, and stores it 0600', async () => {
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
    // `token create --json` — the 0.20 replacement for `set-token`, which no longer exists.
    expect(calls[0]?.args.slice(0, 2)).toEqual(['token', 'create'])
    expect(calls[0]?.args).toContain('--json')
    expect(calls[0]?.args).toContain('--name')
    expect(calls[0]?.args).toContain(MANAGED_TOKEN_NAME)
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

  it('never rotates a credential home-hosted already holds', async () => {
    const { home, state } = dirs()
    writeJsonFile(secretsFile(home), { accounts: [{ id: 'someone', enabled: true }] })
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
    expect(called).toBe(false)
    expect(credentialEnrolled(home)).toBe(true)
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
        return { ...ok(), code: 1, stderr: `a token named "${MANAGED_TOKEN_NAME}" already exists` }
      },
    })
    expect(result.token).toBeNull()
    expect(result.detail).toContain('does not hold it')
    // Never a revoke: that would delete whatever occupies the id, including somebody's own token.
    expect(seen.map(args => args.slice(0, 2)), 'a revoke must not be issued here').toEqual([['token', 'create']])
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
          return { ...ok(), code: 1, stderr: `a token named "${MANAGED_TOKEN_NAME}" already exists` }
        if (args[1] === 'revoke')
          return ok(JSON.stringify({ id: MANAGED_TOKEN_NAME, revoked: true }))
        return ok(mintedDocument('recovered'))
      },
    })
    expect(result.token).toBe('dsh-home-hosted:recovered')
    expect(seen.map(args => args.slice(0, 2))).toEqual([['token', 'create'], ['token', 'revoke'], ['token', 'create']])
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
    expect(seen.map(args => args.slice(0, 2))).toEqual([['token', 'create'], ['token', 'revoke'], ['token', 'create']])
    // The revoke names this plugin's own id and nothing else.
    expect(seen[1]?.[2]).toBe(MANAGED_TOKEN_NAME)
    expect(readStoredToken(state)).toBe('dsh-home-hosted:fresh-token')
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
    let called = 0
    const result = await reclaimToken({
      home,
      stateDir: state,
      exec: async () => {
        called += 1
        return { ...ok(), code: 1, stderr: 'token create refused' }
      },
    })

    expect(result.token).toBeNull()
    expect(result.detail).toContain('token create refused')
    expect(called).toBe(1)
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
    const exec = async (): Promise<RunResult> => {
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
