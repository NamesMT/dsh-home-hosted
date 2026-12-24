/**
 * What `home-hosted account shared` does to a state root: the account in the secrets file, its
 * credential 0600 beside it, and one JSON document. `current` is the secret the panel's hash matches.
 */
import fs from 'node:fs'
import path from 'node:path'
import { secretsFile, sharedCredentialFile } from '../../src/home-hosted/layout.js'
import type { RunResult } from '../../src/util/exec.js'
import { writeJsonFile } from './temp.js'

interface Account { id: string, enabled?: boolean, [key: string]: unknown }

export interface FakeShared {
  /** Answers `account shared …`; `null` for any other command. */
  run: (args: string[]) => RunResult | null
  /** Creates the account as an earlier command would have. */
  provision: (home: string, account?: Partial<Account>) => string
}

export function fakeShared(onSecret: (secret: string) => void = () => {}): FakeShared {
  const current = new Map<string, string>()
  let minted = 0
  const accounts = (home: string): Account[] => {
    try {
      return (JSON.parse(fs.readFileSync(secretsFile(home), 'utf8')) as { accounts?: Account[] }).accounts ?? []
    }
    catch {
      return []
    }
  }
  const keep = (home: string, account: Account): string => {
    const secret = `shared-${++minted}`
    current.set(home, secret)
    writeJsonFile(secretsFile(home), { version: 2, accounts: [...accounts(home).filter(entry => entry.id !== 'agents'), account] })
    fs.mkdirSync(path.dirname(sharedCredentialFile(home)), { recursive: true })
    fs.writeFileSync(sharedCredentialFile(home), `agents:${secret}\n`, { mode: 0o600 })
    onSecret(secret)
    return secret
  }
  const stateOf = (home: string): string => {
    const account = accounts(home).find(entry => entry.id === 'agents')
    if (account === undefined)
      return 'none'
    if (account.enabled === false)
      return 'disabled'
    if (!fs.existsSync(sharedCredentialFile(home)))
      return 'unheld'
    return fs.readFileSync(sharedCredentialFile(home), 'utf8').trim() === `agents:${current.get(home) ?? ''}` ? 'ready' : 'stale'
  }

  return {
    provision: (home, account = {}) => keep(home, { id: 'agents', enabled: true, scopes: ['read', 'logs', 'lifecycle', 'config', 'proxy'], ...account }),
    run: (args) => {
      if (args[0] !== 'account' || args[1] !== 'shared')
        return null
      const home = args[args.indexOf('--home') + 1]!
      const answer = (code: number, stdout: string, stderr = ''): RunResult => ({ command: 'home-hosted', args, code, signal: null, stdout, stderr, timedOut: false, error: null })
      if (args.includes('--create'))
        keep(home, { id: 'agents', enabled: true, scopes: args[args.indexOf('--scope') + 1]!.split(',') })
      if (args.includes('--rotate')) {
        const account = accounts(home).find(entry => entry.id === 'agents')
        if (account === undefined)
          return answer(1, '', 'there is no "agents" account to rotate')
        keep(home, account)
      }
      return answer(0, JSON.stringify({ id: 'agents', state: stateOf(home), file: sharedCredentialFile(home) }))
    },
  }
}
