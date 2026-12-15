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
    expect(result.token).toBe('minted-token')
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
    expect(readStoredToken(state)).toBe('minted-token')
    expect(fs.statSync(storedTokenPath(state)).mode & 0o777).toBe(0o600)
  })

  it('works with no panel running: a token is mintable before the first start', async () => {
    const { home, state } = dirs()
    // Nothing is written to the home at all before the call — the panel has never started.
    const result = await ensureToken({ home, stateDir: state, exec: async () => ok(mintedDocument()) })
    expect(result.token).toBe('minted-token')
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
    expect(result).toMatchObject({ token: 'stored-token', enrolled: false })
    expect(called).toBe(false)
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
   * The recovery a re-enrol needs. Measured on 0.20.2: `token create` exits 1 with
   * `a token named "dsh-home-hosted" already exists`. That is the state after this plugin's
   * state directory was cleared while the panel kept the hash, so it must be healed rather than
   * reported as a hard failure — and healed by revoking **this plugin's own id** only.
   */
  it('replaces its own stale token when the panel still holds the old one', async () => {
    const { home, state } = dirs()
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
        return ok(mintedDocument('fresh-token'))
      },
    })

    expect(result.token).toBe('fresh-token')
    expect(seen.map(args => args.slice(0, 2))).toEqual([['token', 'create'], ['token', 'revoke'], ['token', 'create']])
    // The revoke names this plugin's own id and nothing else.
    expect(seen[1]?.[2]).toBe(MANAGED_TOKEN_NAME)
    expect(readStoredToken(state)).toBe('fresh-token')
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

    expect(result.token).toBe('fresh-token')
    expect(result.token).not.toBe('old-token')
    expect(readStoredToken(state)).toBe('fresh-token')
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
    expect(readStoredToken(state)).toBe('old-token')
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
    expect(readStoredToken(state)).toBe('old-token')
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

    expect(readStoredToken(scratch.path)).toBe('managed-token')
    expect(readStoredToken(scratch.path, tokenSlot('/srv/other'))).toBe('other-token')
    // Two roots never share a slot, and a slot is stable for one root.
    expect(tokenSlot('/srv/other')).not.toBe(tokenSlot('/srv/another'))
    expect(tokenSlot('/srv/other/')).toBe(tokenSlot('/srv/other'))
    scratch.cleanup()
  })
})
