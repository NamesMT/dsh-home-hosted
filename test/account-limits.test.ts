/** What the shared account may do, held against the CLI: how it is read, and what it refuses. */
import fs from 'node:fs'
import path from 'node:path'
import { stripTypeScriptTypes } from 'node:module'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AccountLimits, Scope } from '../src/home-hosted/account-limits.js'
import { limitRefusal, narrowStatus, readAccountLimits } from '../src/home-hosted/account-limits.js'
import { secretsFile } from '../src/home-hosted/layout.js'
import { rememberShared, storedTokenPath } from '../src/home-hosted/token.js'
import { cliNeed, planCli } from '../src/tools.js'
import { panelSourceContaining } from './helpers/panel-schema.js'
import type { TempDir } from './helpers/temp.js'
import { tempDir, writeJsonFile } from './helpers/temp.js'

const FACTS = { home: '/srv/panel', entryId: 'dsh' }
const limits = (over: Partial<Extract<AccountLimits, { known: true }>> = {}): AccountLimits =>
  ({ known: true, who: 'the account', scopes: ['read', 'logs', 'lifecycle', 'config'], workspaces: null, servers: null, ...over })
const refusal = (args: string[], held: AccountLimits, defaultWorkspace = 'default'): string | null => {
  const { verdict } = planCli(args, FACTS)
  expect(verdict.kind, args.join(' ')).not.toBe('refuse')
  const need = cliNeed(args, verdict.kind === 'read')
  return need === null ? null : limitRefusal(need, held, defaultWorkspace)
}

describe('readAccountLimits', () => {
  let scratch: TempDir
  let home: string
  let stateDir: string
  beforeEach(() => {
    scratch = tempDir()
    home = path.join(scratch.path, 'panel')
    stateDir = path.join(scratch.path, 'state')
  })
  afterEach(() => scratch.cleanup())
  const accounts = (...list: object[]): void => writeJsonFile(secretsFile(home), { version: 2, accounts: list })

  it('reads the shared account as the panel does, and again after an edit', () => {
    accounts({ id: 'agents', scopes: ['read', 'lifecycle'], workspaces: ['media'], servers: [] })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ known: true, scopes: ['read', 'lifecycle'], workspaces: ['media'], servers: [] })
    accounts({ id: 'agents', workspaces: [] })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ known: true, scopes: ['read'], workspaces: null, servers: null })
  })

  it('counts a grant while it lasts, and never as standing `admin`', () => {
    const until = Date.now() + 60_000
    accounts({ id: 'agents', scopes: ['read'], temporary: { scopes: ['config'], until } })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ scopes: ['read', 'config'] })
    accounts({ id: 'agents', scopes: ['read'], temporary: { scopes: ['config'], until: Date.now() - 1 } })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ scopes: ['read'] })
    accounts({ id: 'agents', scopes: ['read'], temporary: { scopes: ['admin'], until } })
    expect(refusal(['edit', 'web', '--set', 'port=1'], readAccountLimits(home, stateDir))).toBeNull()
    expect(refusal(['account', 'create', 'bot'], readAccountLimits(home, stateDir))).toContain('admin')
  })

  it('gives the default scopes while there never was an account, and none once one was removed', () => {
    const fallback = { known: true, scopes: ['read', 'logs', 'lifecycle', 'config', 'proxy'] }
    expect(readAccountLimits(home, stateDir)).toMatchObject(fallback)
    accounts({ id: 'default', scopes: ['admin'] })
    expect(readAccountLimits(home, stateDir)).toMatchObject(fallback)
    accounts({ id: 'agents', scopes: ['read'] })
    rememberShared(home, stateDir)
    accounts({ id: 'default', scopes: ['admin'] })
    expect(readAccountLimits(home, stateDir)).toEqual({ known: false, why: expect.stringContaining('removed') })
  })

  it('knows a disabled account and an unreadable file from a missing one', () => {
    accounts({ id: 'agents', enabled: false, scopes: ['admin'] })
    expect(readAccountLimits(home, stateDir)).toEqual({ known: false, why: expect.stringContaining('disabled') })
    fs.writeFileSync(secretsFile(home), '{ not json')
    expect(readAccountLimits(home, stateDir)).toEqual({ known: false, why: expect.stringContaining('cannot be read') })
  })

  it('holds an upgraded profile to the account its own credential signs in as', () => {
    fs.mkdirSync(path.dirname(storedTokenPath(stateDir)), { recursive: true })
    fs.writeFileSync(storedTokenPath(stateDir), 'dsh-home-hosted:secret')
    accounts({ id: 'dsh-home-hosted', scopes: ['admin'] })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ known: true, scopes: ['admin'] })
    accounts({ id: 'dsh-home-hosted', scopes: ['admin'] }, { id: 'agents', scopes: ['read'] })
    expect(readAccountLimits(home, stateDir)).toMatchObject({ scopes: ['read'] })
  })
})

describe('limitRefusal', () => {
  it('asks each command for its scope, and says what is missing', () => {
    const reader = limits({ scopes: ['read'] })
    for (const args of [['ls'], ['status'], ['logs', 'web'], ['edit', 'web', '--set', 'port=1', '--dry-run'], ['account', 'shared'], ['--help'], ['start', '--help']])
      expect(refusal(args, reader), args.join(' ')).toBeNull()
    expect(refusal(['start', 'web'], reader)).toMatch(/needs the lifecycle scope, and the account has only read\./)
    expect(refusal(['up'], reader)).toContain('lifecycle')
    // The CLI prints its version here and does nothing, so nothing may act on the rest of the words.
    for (const args of [['down', '-v'], ['restart', '-v'], ['up', '--version'], ['stop', 'web', '-h']])
      expect(planCli(args, FACTS), args.join(' ')).toEqual({ verdict: { kind: 'read' } })
    expect(planCli(['add', 'x', '--', 'node', '-v'], FACTS).verdict.kind).toBe('config')
    expect(refusal(['edit', 'web', '--set', 'port=1'], limits({ scopes: ['lifecycle'] }))).toContain('config')
    for (const args of [['account', 'ls'], ['account', 'create', 'bot'], ['ui-update', '--yes'], ['backup', 'restore', 'x.zip', '--all', '--confirm']]) {
      expect(refusal(args, limits()), args.join(' ')).toContain('admin')
      expect(refusal(args, limits({ scopes: ['admin'] })), args.join(' ')).toBeNull()
    }
    expect(refusal(['ls'], limits({ scopes: ['proxy'] }))).toContain('read')
  })

  it('keeps a workspace limit, by flag, by name and by default', () => {
    const media = limits({ scopes: ['lifecycle', 'config', 'proxy'], workspaces: ['media'] })
    for (const args of [['start', 'web', '-w', 'media'], ['logs', 'media/web'], ['status'], ['add', 'x', '--workspace=media', '--', 'node', '-w', 'other'], ['workspace', 'rename', 'media', 'Media'], ['usage', 'web', '-w', 'media'], ['snooze', 'media/web', '2h']])
      expect(refusal(args, media), args.join(' ')).toBeNull()
    for (const args of [['start', 'web'], ['logs', 'other/web'], ['show', 'web', '-w', 'other'], ['add', 'x', '--', 'node', '-w', 'media'], ['workspace', 'rm', 'other', '--yes'], ['edit', 'web', '--set', '--workspace=media']])
      expect(refusal(args, media), args.join(' ')).toContain('may use only workspace media')
    expect(refusal(['start', 'web'], media, 'media')).toBeNull()
    for (const args of [['ls', '--all'], ['ls', '--port', '3000'], ['usage'], ['logs'], ['workspace', 'ls'], ['backup', 'list'], ['doctor'], ['logs', '--all'], ['history', 'ls', '--panel'], ['proxy', 'off'], ['proxy', 'ls'], ['down'], ['restart'], ['migrate', '--yes']])
      expect(refusal(args, media), args.join(' ')).toContain('every workspace')
    // It brings back what the user declared, and the page's Start does no less.
    expect(refusal(['up'], media)).toBeNull()
  })

  it('keeps a server limit to what the panel keeps it to', () => {
    const web = limits({ servers: ['web'] })
    for (const args of [['restart', 'web'], ['stop', 'default/web'], ['free-port', 'db'], ['edit', 'db', '--set', 'port=1'], ['job', 'run', 'nightly'], ['ls', '--all'], ['up'], ['logs', 'web'], ['usage', 'default/web'], ['show', 'web'], ['job', 'ls']])
      expect(refusal(args, web), args.join(' ')).toBeNull()
    for (const args of [['restart', 'db'], ['stop', 'db'], ['deploy', 'db'], ['snooze', 'db', '2h'], ['start', 'db', '--free-port'], ['stop', '--', 'db'], ['down'], ['restart'], ['logs', 'db'], ['logs'], ['logs', '--all'], ['usage'], ['usage', 'db'], ['show', 'db'], ['job', 'log', 'nightly']])
      expect(refusal(args, web), args.join(' ')).toContain('only web')
    expect(refusal(['stop', 'web'], limits({ servers: [] }))).toContain('no server')
  })

  it('with no account to go by, reads and starts the panel, and changes nothing else', () => {
    const none: AccountLimits = { known: false, why: 'the user disabled it' }
    for (const args of [['ls', '--all'], ['status'], ['logs', 'web'], ['account', 'ls'], ['up']])
      expect(refusal(args, none), args.join(' ')).toBeNull()
    for (const args of [['start', 'web'], ['down'], ['restart'], ['edit', 'web', '--set', 'port=1'], ['skills', 'install']])
      expect(refusal(args, none), args.join(' ')).toContain('the user disabled it')
  })

  it('leaves other workspaces out of status', () => {
    const document = { running: true, servers: { total: 2 }, entries: [{ workspaceId: 'media', id: 'a' }, { workspaceId: 'other', id: 'b' }], problems: [{ workspaceId: 'other' }] }
    expect(narrowStatus(document, limits({ workspaces: ['media'] }))).toEqual({ running: true, servers: { total: 2 }, entries: [{ workspaceId: 'media', id: 'a' }], problems: [], limitedToWorkspaces: ['media'] })
    expect(narrowStatus(document, limits())).toBe(document)
  })
})

/** The panel's own rules, from the pinned release's sources: a copy of them here would drift unseen. */
describe('parity with the panel\'s API', () => {
  const rules = panelSourceContaining(text => text.includes('const RULES: Record<string, TokenScopeRule>'))!.source
  const ruleOf = (route: string): { scope: string, workspaceScoped: string, server: boolean } => {
    const line = rules.split('\n').find(text => text.includes(`'${route}':`))
    expect(line, route).toBeDefined()
    return { scope: /scope: '(\w+)'/.exec(line!)![1]!, workspaceScoped: /workspaceScoped: '?(\w+)/.exec(line!)![1]!, server: /serverScoped: true/.test(line!) }
  }

  it.each<[string[], string]>([
    [['ls'], 'GET /api/servers'],
    [['show', 'web'], 'GET /api/servers/:id'],
    [['logs', 'web'], 'GET /api/logs/:id'],
    [['start', 'web'], 'POST /api/servers/:id/start'],
    [['stop', 'web'], 'POST /api/servers/:id/stop'],
    [['restart', 'web'], 'POST /api/servers/:id/restart'],
    [['deploy', 'web'], 'POST /api/servers/:id/deploy'],
    [['free-port', 'web'], 'POST /api/servers/:id/free-port'],
    [['add', 'web', '--', 'node'], 'POST /api/servers'],
    [['edit', 'web', '--set', 'port=1'], 'PATCH /api/servers/:id'],
    [['rm', 'web', '--yes'], 'DELETE /api/servers/:id'],
    [['secret', 'set', 'web', 'A', '--stdin'], 'PUT /api/servers/:id/secrets'],
    [['job', 'ls'], 'GET /api/jobs'],
    [['job', 'runs', 'n'], 'GET /api/jobs/:id/runs'],
    [['job', 'log', 'n'], 'GET /api/jobs/:id/log'],
    [['job', 'run', 'n'], 'POST /api/jobs/:id/run'],
    [['job', 'stop', 'n'], 'POST /api/jobs/:id/stop'],
    [['job', 'add', 'n', '--', 'node'], 'POST /api/jobs'],
    [['job', 'enable', 'n'], 'PATCH /api/jobs/:id'],
    [['job', 'rm', 'n', '--yes'], 'DELETE /api/jobs/:id'],
    [['workspace', 'add', 'm'], 'POST /api/workspaces'],
    [['workspace', 'rename', 'm', 'M'], 'PATCH /api/workspaces/:id'],
    [['workspace', 'rm', 'm', '--yes'], 'DELETE /api/workspaces/:id'],
    [['backup', 'list'], 'GET /api/backups'],
    [['backup', 'create', '--all'], 'POST /api/backups'],
    [['setup-temp'], 'POST /api/host/temperature'],
    [['ui-update'], 'POST /api/settings/ui'],
    [['ui-revert'], 'DELETE /api/settings/ui'],
    [['account', 'ls'], 'GET /api/auth/accounts'],
    [['account', 'create', 'bot'], 'POST /api/auth/accounts'],
    [['usage', 'web'], 'GET /api/servers/:id/usage'],
    [['snooze', 'web', '2h'], 'POST /api/servers/:id/snooze'],
    [['deploy-hook', 'web', '--off'], 'DELETE /api/servers/:id/deploy-hook'],
    [['history', 'ls'], 'GET /api/config-history'],
    [['history', 'ls', '--panel'], 'GET /api/settings/history'],
  ])('%j needs what %s does', (args, route) => {
    const { verdict } = planCli(args, FACTS)
    const need = cliNeed(args, verdict.kind === 'read')!
    const rule = ruleOf(route)
    expect(need.scope).toBe(rule.scope)
    expect(need.spans === true).toBe(rule.workspaceScoped === 'all')
    expect(need.workspace !== undefined).toBe(['true', 'path'].includes(rule.workspaceScoped))
    // The API answers `show` without what another server printed; the CLI cannot, so it is refused.
    expect(need.server !== undefined).toBe(rule.server || args[0] === 'show')
  })

  it('counts scopes as the panel does', async () => {
    const source = panelSourceContaining(text => text.includes('export function tokenAllows'))!.source
    const { tokenAllows, API_TOKEN_SCOPES } = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`) as { tokenAllows: (held: string[], needed: string) => boolean, API_TOKEN_SCOPES: Scope[] }
    for (const held of API_TOKEN_SCOPES) {
      for (const needed of API_TOKEN_SCOPES)
        expect(limitRefusal({ scope: needed, reads: false }, limits({ scopes: [held] }), 'default') === null, `${held} for ${needed}`).toBe(tokenAllows([held], needed))
    }
  })
})

it('checks every target of a bulk change and scopes the preview to its workspace', () => {
  const plan = ['bulk', 'stop', 'web,db', '-w', 'media']
  expect(refusal(plan, limits({ scopes: ['read'] }))).toBeNull()
  expect(refusal(plan, limits({ workspaces: ['default'] }))).toContain('workspace media')
  expect(refusal([...plan, '--apply'], limits({ scopes: ['read'] }))).toContain('lifecycle')
  expect(refusal([...plan, '--apply'], limits({ servers: ['web'] }))).toContain('only web')
  expect(refusal([...plan, '--apply'], limits({ servers: ['web', 'db'] }))).toBeNull()
})
