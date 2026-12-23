/**
 * Resetting a locked-out person's way into the panel.
 *
 * This is the locked-out recovery path, so the properties that matter are the ones a failure
 * would defeat: the value must not be predictable, must not appear in a process list, a refused
 * run must be reported rather than silently looking like success — and, since home-hosted 0.20.0,
 * the reset must never land on the plugin's own API token.
 */
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_ACCOUNT_ID, defaultAccountId, generatePassword, resetPanelPassword } from '../src/home-hosted/panel-password.js'
import { PROGRAM_ACCOUNT_IDS } from '../src/home-hosted/token.js'
import { secretsFile } from '../src/home-hosted/layout.js'
import { tempDir, writeJsonFile } from './helpers/temp.js'
import type { TempDir } from './helpers/temp.js'
import type { RunResult } from '../src/util/exec.js'

let scratch: TempDir | null = null

afterEach(() => {
  scratch?.cleanup()
  scratch = null
})

/** A CLI that records what it was asked and answers `code`. */
function fakeCli(code = 0, stdout = '', stderr = '') {
  const calls: Array<{ args: string[], env: Record<string, string | undefined> }> = []
  const exec = async (args: string[], env: Record<string, string | undefined>): Promise<RunResult> => {
    calls.push({ args, env })
    return { code, stdout, stderr, error: null } as unknown as RunResult
  }
  return { calls, exec }
}

const SHAPE = /^[abcdefghjkmnpqrstuvwxyz23456789]{4}(-[abcdefghjkmnpqrstuvwxyz23456789]{4}){3}$/

describe('the generated secret', () => {
  it('matches the panel\'s own alphabet and shape', () => {
    // 4-4-4-4 over an alphabet with no 0/1/l/o, so it can be read off a screen and retyped.
    for (let index = 0; index < 20; index += 1)
      expect(generatePassword()).toMatch(SHAPE)
  })

  it('clears the panel\'s 12-character exposure bar, so a reset never blocks a bind', () => {
    // 16 symbols plus three dashes: a panel bound beyond loopback refuses a secret under 12
    // characters, and a recovery that left it unable to bind would be its own lockout.
    expect(generatePassword().replace(/-/g, '')).toHaveLength(16)
    expect(generatePassword().length).toBeGreaterThan(12)
  })

  it('does not repeat itself', () => {
    const seen = new Set(Array.from({ length: 50 }, () => generatePassword()))
    expect(seen.size).toBe(50)
  })

  it('is derived from the bytes it is given, so a weak source cannot be assumed away', () => {
    // All-zero bytes map to the first symbol of the alphabet: the mapping is total, not sparse.
    expect(generatePassword(Buffer.alloc(16))).toBe('aaaa-aaaa-aaaa-aaaa')
  })
})

describe('choosing the account to reset', () => {
  function homeWith(secrets: unknown): string {
    scratch = tempDir()
    if (secrets !== undefined)
      writeJsonFile(secretsFile(scratch.path), secrets)
    return scratch.path
  }

  it('picks the account the panel flags as its boot-generated default', () => {
    const home = homeWith({ accounts: [
      { id: 'admin', isDefault: false },
      { id: 'home-owner', isDefault: true },
    ] })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe('home-owner')
  })

  /**
   * The defect this function exists to prevent. `account reset` with no id picks
   * `recoveryTarget`: the highest-ranked `admin` account, where an enabled all-workspaces one
   * ranks first. The plugin's own token is exactly that shape, so leaving the choice to the CLI
   * reset the *plugin's* credential and reported success — locking the plugin out of the panel
   * it manages while the person it meant to help stayed locked out too.
   */
  it('never returns the plugin\'s own token account, even when the panel flags it default', () => {
    const home = homeWith({ accounts: [{ id: 'dsh-home-hosted', isDefault: true }] })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).not.toBe('dsh-home-hosted')
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe(DEFAULT_ACCOUNT_ID)
  })

  /**
   * `account reset` **creates** the account it is handed when the id does not exist (measured on
   * 0.20.2). So a literal `default` fallback on a home whose accounts were all made by hand would
   * add a second, empty account and report success while the person stayed locked out of the one
   * they wanted. An existing account is always the better answer.
   */
  it('picks an existing account rather than inventing `default` on a home with no flagged account', () => {
    const home = homeWith({ accounts: [{ id: 'me', enabled: true, scopes: ['admin'] }] })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe('me')
  })

  it('prefers an enabled admin, then any enabled account, then the first', () => {
    expect(defaultAccountId(homeWith({ accounts: [
      { id: 'reader', enabled: true, scopes: ['read'] },
      { id: 'owner', enabled: true, scopes: ['admin'] },
    ] }), PROGRAM_ACCOUNT_IDS)).toBe('owner')

    expect(defaultAccountId(homeWith({ accounts: [
      { id: 'disabled-one', enabled: false, scopes: ['admin'] },
      { id: 'reader', enabled: true, scopes: ['read'] },
    ] }), PROGRAM_ACCOUNT_IDS)).toBe('reader')
  })

  it('never chooses the shared agent account, which `admin` would rank first', () => {
    const home = homeWith({ accounts: [
      { id: 'agents', enabled: true, scopes: ['admin'] },
      { id: 'me', enabled: true, scopes: ['read'] },
    ] })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe('me')
  })

  it('never chooses the plugin\'s own token when another account exists', () => {
    const home = homeWith({ accounts: [
      { id: 'dsh-home-hosted', enabled: true, scopes: ['admin'] },
      { id: 'me', enabled: true, scopes: ['read'] },
    ] })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe('me')
  })

  it('falls back to the id the panel gives a pre-0.15 home\'s migrated password', () => {
    // A pre-0.15 file has no `accounts` at all: the panel migrates its `password` into an
    // account named `default` on read, so that is the id a reset must name.
    const home = homeWith({ password: { algo: 'scrypt', hash: 'x', salt: 'y', keylen: 64, isDefault: true } })
    expect(defaultAccountId(home, PROGRAM_ACCOUNT_IDS)).toBe('default')
  })

  it('falls back rather than throwing when the secrets file is missing or unreadable', () => {
    expect(defaultAccountId(homeWith(undefined), PROGRAM_ACCOUNT_IDS)).toBe('default')
    scratch = tempDir()
    fs.mkdirSync(path.dirname(secretsFile(scratch.path)), { recursive: true })
    fs.writeFileSync(secretsFile(scratch.path), '{ not json', 'utf8')
    expect(defaultAccountId(scratch.path, PROGRAM_ACCOUNT_IDS)).toBe('default')
  })
})

describe('resetting an account secret', () => {
  it('runs the panel\'s own account reset on the named account, and returns the value once', async () => {
    const cli = fakeCli()
    const result = await resetPanelPassword({ home: '/roots/panel', accountId: 'home-owner', exec: cli.exec })
    expect(result.ok).toBe(true)
    expect(result.accountId).toBe('home-owner')
    expect(cli.calls).toHaveLength(1)
    // `account reset <id>` — the command the pinned release has. `set-password` was removed in
    // 0.20.0, which is why the page may never tell a person to run one.
    expect(cli.calls[0]!.args.slice(0, 2)).toEqual(['account', 'reset'])
    expect(cli.calls[0]!.args[2], 'the account is always named, never left to recoveryTarget').toBe('home-owner')
    expect(cli.calls[0]!.args).toContain('--home')
    expect(cli.calls[0]!.args).toContain('/roots/panel')
    // The secret goes through the environment, never argv: argv is visible in a process list.
    expect(cli.calls[0]!.env.HHOSTED_SECRET).toBe(result.password)
    expect(cli.calls[0]!.env.HHOSTED_HOME).toBe('/roots/panel')
    expect(cli.calls[0]!.args.join(' ')).not.toContain(result.password!)
  })

  it('reports the CLI\'s own refusal instead of claiming success', async () => {
    const cli = fakeCli(1, '', 'no account with the id "home-owner"')
    const result = await resetPanelPassword({ home: '/h', accountId: 'home-owner', exec: cli.exec })
    expect(result.ok).toBe(false)
    // No secret is handed back for a run that did not set one, or the page would show a value
    // that does not work.
    expect(result.password).toBeNull()
    expect(result.detail).toContain('no account with the id')
  })

  it('says which command failed when the CLI answers nothing at all', async () => {
    const cli = fakeCli(127)
    const result = await resetPanelPassword({ home: '/h', accountId: 'default', exec: cli.exec })
    expect(result.ok).toBe(false)
    expect(result.detail).toContain('account reset')
    expect(result.detail).toContain('127')
  })
})
