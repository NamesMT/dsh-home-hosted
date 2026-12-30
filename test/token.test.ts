import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { afterEach, describe, expect, it } from 'vitest'
import { sharedWasSeen, forgetStoredToken, heldTokens, mayWriteEntries, readSharedToken, readStoredToken, setUpSharedAccount, sharedAccount, storedTokenPath, tokenSlot } from '../src/home-hosted/token.js'
import { secretsFile, sharedCredentialFile } from '../src/home-hosted/layout.js'
import { fakeShared } from './helpers/shared-account.js'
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
  const home = path.join(scratch.path, 'home')
  const state = path.join(scratch.path, 'state')
  fs.mkdirSync(path.dirname(sharedCredentialFile(home)), { recursive: true })
  fs.mkdirSync(state, { recursive: true })
  return { home, state }
}

const answer = (code: number, stdout = '', stderr = ''): RunResult =>
  ({ command: 'home-hosted', args: [], code, signal: null, stdout, stderr, timedOut: false, error: null })

function cli(respond: (args: string[]) => RunResult | null) {
  const calls: string[][] = []
  return {
    calls,
    exec: async (args: string[]): Promise<RunResult> => {
      calls.push(args)
      return respond(args) ?? answer(1, '', 'unexpected command')
    },
  }
}

const changes = (calls: string[][]): string[] => calls.flatMap(args => args.filter(arg => arg === '--create' || arg === '--rotate'))

describe('setting up the shared account', () => {
  it('creates it with the page\'s scopes, never admin, against the named root', async () => {
    const { home } = dirs()
    const shared = fakeShared()
    const { exec, calls } = cli(shared.run)
    const result = await setUpSharedAccount({ home, exec, rotate: false })

    expect(result.token).toBe('agents:shared-1')
    expect(calls).toEqual([
      ['account', 'shared', '--json', '--home', home],
      ['account', 'shared', '--create', '--yes', '--scope', 'read,logs,lifecycle,config,proxy', '--json', '--home', home],
    ])
    expect(result.detail).not.toContain('shared-1')
  })

  it('uses a ready one as it is', async () => {
    const { home } = dirs()
    const shared = fakeShared()
    const secret = shared.provision(home, { scopes: ['read'] })
    const { exec, calls } = cli(shared.run)
    expect((await setUpSharedAccount({ home, exec, rotate: true })).token).toBe(`agents:${secret}`)
    expect(changes(calls)).toEqual([])
    expect(sharedAccount(home)?.scopes).toEqual(['read'])
  })

  for (const state of ['unheld', 'stale'] as const) {
    it(`replaces an ${state} secret only when a person asked for that`, async () => {
      const { home } = dirs()
      const shared = fakeShared()
      shared.provision(home, { scopes: ['read'] })
      if (state === 'unheld')
        fs.rmSync(sharedCredentialFile(home))
      else
        fs.writeFileSync(sharedCredentialFile(home), 'agents:old\n')
      const { exec, calls } = cli(shared.run)

      const refused = await setUpSharedAccount({ home, exec, rotate: false })
      expect(refused.token).toBeNull()
      expect(refused.detail).toContain('account shared --rotate')
      expect(changes(calls)).toEqual([])

      expect((await setUpSharedAccount({ home, exec, rotate: true })).token).toBe('agents:shared-2')
      expect(changes(calls)).toEqual(['--rotate'])
      // What it may do is the person's choice, so a new secret does not widen it.
      expect(sharedAccount(home)?.scopes).toEqual(['read'])
    })
  }

  it('leaves an account a person disabled alone', async () => {
    const { home } = dirs()
    const shared = fakeShared()
    shared.provision(home, { enabled: false })
    const { exec, calls } = cli(shared.run)
    const result = await setUpSharedAccount({ home, exec, rotate: true })
    expect(result).toMatchObject({ token: null, detail: expect.stringContaining('disabled') })
    expect(changes(calls)).toEqual([])
  })

  it('changes nothing with a CLI that has no such command, and says what is needed', async () => {
    const { home } = dirs()
    // An older CLI refuses the subcommand, or prints something that is not this command's answer.
    for (const old of [answer(1, '', 'Unknown command shared'), answer(0, 'usage: home-hosted account'), answer(0, 'null')]) {
      const { exec, calls } = cli(() => old)
      const result = await setUpSharedAccount({ home, exec, rotate: true })
      expect(result).toMatchObject({ token: null, detail: expect.stringContaining('update home-hosted') })
      expect(calls).toHaveLength(1)
    }
  })

  it('reports a refused create, and a CLI that could not run', async () => {
    const { home } = dirs()
    const { exec } = cli(args => args.includes('--create') ? answer(1, '', 'start the panel once first') : answer(0, '{"state":"none"}'))
    expect(await setUpSharedAccount({ home, exec, rotate: true })).toMatchObject({ token: null, detail: expect.stringContaining('start the panel once first') })
    const broken = async (): Promise<RunResult> => { throw new Error('ENOENT') }
    expect(await setUpSharedAccount({ home, exec: broken, rotate: true })).toMatchObject({ token: null, detail: expect.stringContaining('ENOENT') })
  })

  it('runs two requests one after the other, so the second finds the first one\'s account', async () => {
    const { home } = dirs()
    const shared = fakeShared()
    const { exec, calls } = cli(shared.run)
    const slow = async (args: string[]): Promise<RunResult> => {
      await new Promise(resolve => setTimeout(resolve, 5))
      return await exec(args)
    }
    const [first, second] = await Promise.all([1, 2].map(async () => await setUpSharedAccount({ home, exec: slow, rotate: true })))
    expect(first?.token).toBe(second?.token)
    expect(changes(calls)).toEqual(['--create'])
  })
})

describe('the credentials held for a panel', () => {
  it('tries the one an earlier release minted first, then the shared one', () => {
    const { home, state } = dirs()
    expect(heldTokens(home, state)).toEqual([])
    fakeShared().provision(home)
    expect(heldTokens(home, state)).toEqual(['agents:shared-1'])
    // Before 0.10.0 it was stored without its account id.
    fs.writeFileSync(storedTokenPath(state), 'legacy\n')
    expect(heldTokens(home, state)).toEqual(['dsh-home-hosted:legacy', 'agents:shared-1'])
    forgetStoredToken(state)
    expect(readStoredToken(state)).toBeNull()
    expect(heldTokens(home, state)).toEqual(['agents:shared-1'])
  })

  it('keeps each panel\'s own under its slot', () => {
    const { home, state } = dirs()
    const slot = tokenSlot(home)
    expect(slot).toBe(tokenSlot(`${home}/`))
    fs.mkdirSync(path.dirname(storedTokenPath(state, slot)), { recursive: true })
    fs.writeFileSync(storedTokenPath(state, slot), 'dsh-home-hosted:foreign\n')
    expect(heldTokens(home, state, slot)).toEqual(['dsh-home-hosted:foreign'])
    expect(heldTokens(home, state)).toEqual([])
  })

  it.skipIf(process.platform === 'win32')('ignores a credential others can read, or a link to one', () => {
    const { home, state } = dirs()
    fakeShared().provision(home)
    const file = sharedCredentialFile(home)
    fs.chmodSync(file, 0o644)
    expect(readSharedToken(home)).toBeNull()
    fs.chmodSync(file, 0o600)
    fs.renameSync(file, path.join(state, 'elsewhere'))
    fs.symlinkSync(path.join(state, 'elsewhere'), file)
    expect(readSharedToken(home)).toBeNull()
  })

  it('ignores a credential file that is not one credential of the shared account', () => {
    const { home } = dirs()
    for (const text of ['', 'default:secret', 'secret', 'agents:a b', 'agents:a\nagents:b']) {
      fs.writeFileSync(sharedCredentialFile(home), text, { mode: 0o600 })
      expect(readSharedToken(home), JSON.stringify(text)).toBeNull()
    }
  })
})

describe('whether a credential may change entries', () => {
  const may = (account: object, token = 'agents:x'): boolean => {
    const { home } = dirs()
    writeJsonFile(secretsFile(home), { version: 2, accounts: [{ id: 'agents', enabled: true, ...account }] })
    return mayWriteEntries(home, token, 'default')
  }

  it('follows the shared account\'s scopes and limits', () => {
    expect(may({ scopes: ['read', 'config'] })).toBe(true)
    expect(may({ scopes: ['admin'] })).toBe(true)
    expect(may({ scopes: ['read', 'logs', 'lifecycle'] })).toBe(false)
    expect(may({ scopes: ['config'], workspaces: ['default'] })).toBe(true)
    expect(may({ scopes: ['config'], workspaces: ['other'] })).toBe(false)
    expect(may({ scopes: ['config'], servers: ['web'] })).toBe(false)
  })

  it('leaves an earlier release\'s own admin account as it was', () => {
    expect(may({ scopes: ['read'] }, 'dsh-home-hosted:x')).toBe(true)
  })
})

it('keeps legacy account markers and token slots when a panel has an alias', () => {
  const { home, state } = dirs()
  const alias = path.join(state, 'alias')
  fs.symlinkSync(home, alias, 'junction')
  expect(tokenSlot(alias)).toBe(tokenSlot(home))
  const old = createHash('sha256').update(alias).digest('hex').slice(0, 16)
  fs.mkdirSync(path.join(state, 'shared-account'))
  fs.writeFileSync(path.join(state, 'shared-account', old), '')
  expect(sharedWasSeen(alias, state)).toBe(true)
  fs.mkdirSync(path.dirname(storedTokenPath(state, old)))
  fs.writeFileSync(storedTokenPath(state, old), 'test')
  expect(tokenSlot(alias, state)).toBe(old)
})
