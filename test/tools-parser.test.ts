import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { cliNeed, planCli } from '../src/tools.js'

/**
 * `planCli` against the parser the panel's CLI really uses (its own `citty`): random argument lists must
 * never run as something the plan did not say. The definitions mirror `home-hosted/src/cli`.
 */
type Definitions = Record<string, { type: string, alias?: string, required?: boolean }>
const home = path.dirname(fs.realpathSync('node_modules/home-hosted/package.json'))
const { parseArgs } = await import(pathToFileURL(path.join(home, '..', 'citty', 'dist', 'index.mjs')).href) as {
  parseArgs: (args: string[], definitions: Definitions) => Record<string, unknown>
}

const string = { type: 'string' }
const boolean = { type: 'boolean' }
const id = { type: 'positional', required: false }
const workspace = { type: 'string', alias: 'w' }
const yes = { type: 'boolean', alias: 'y' }
const COMMANDS: Record<string, Definitions> = {
  'stop': { id, workspace },
  'free-port': { id, workspace },
  'start': { id, workspace, 'free-port': boolean },
  'deploy': { id, workspace, json: boolean },
  'rm': { id, workspace, yes, json: boolean },
  'edit': { id, workspace, 'set': string, 'unset': string, 'patch': string, 'dry-run': boolean, 'json': boolean },
  'restart': { port: { type: 'string', alias: 'p' }, host: string, autostart: boolean, open: boolean, foreground: boolean, printConfig: boolean, withPersistent: boolean, id, workspace },
  'import': { 'kind': id, 'file': id, workspace, 'confirm': boolean, 'dry-run': boolean, 'allow-js': boolean, 'env': string, 'id': string, 'json': boolean },
  'migrate': { dryRun: boolean, yes },
  'snooze': { id, time: id, workspace, json: boolean },
  'deploy-hook': { id, create: boolean, off: boolean, workspace, yes, json: boolean },
}
/** Commands whose next word names what they do: their flags, and the words that change nothing. */
const GROUPS: Record<string, { definitions: Definitions, reads: string[], words: string[] }> = {
  backup: {
    definitions: { action: id, target: id, from: string, password: string, encrypt: boolean, include: string, exclude: string, all: boolean, confirm: boolean, json: boolean },
    reads: ['', 'list'],
    words: ['list', 'list', 'create', 'restore', 'restore', '--from', '--password', '--all', '--include'],
  },
  skills: {
    definitions: { action: id, path: id, target: string, dir: string, json: boolean },
    reads: ['status'],
    words: ['status', 'status', 'install', 'export', 'export', '-', '--dir', '--target'],
  },
  service: {
    definitions: { action: id, user: boolean, system: boolean, startup: boolean, print: boolean },
    reads: ['', 'status'],
    words: ['status', 'status', 'install', 'uninstall', '--print', '--system'],
  },
  job: {
    definitions: { 'id': id, workspace, 'set': string, 'unset': string, 'patch': string, 'dry-run': boolean, 'json': boolean },
    reads: ['ls', 'runs', 'log'],
    words: ['ls', 'edit', 'edit', 'edit', 'rm', 'run', 'n'],
  },
}
const WORDS = ['dsh', 'dsh', ' dsh', 'web', 'x', 'default', ' ', '', '-', '--', '-w', '-w', '--w', '--workspace', '--workspace=x', '--workspace=default', '--w=default', '-wx', '-wdefault', '-yw', '-w=x', '--no-workspace', '--no-w', '--dry-run', '--dry-run', '--dryRun', '--dry-run=false', '--dryRun=false', '--no-dry-run', '--no-dryRun', '--json', '--no-json', '--no-json=1', '-no-json', '--yes', '-y', '-ny', '--set', '--set=a=b', 'a=b', '--unset', '--patch', '--env', '--id', '--id=dsh', '--port', '-p', '--host', '--open', '--no-open=1', '-no-open', '--free-port', '--freePort', '--free-port=true', '--confirm', '--zz', '--lines', 'default/dsh', 'x/dsh', 'default/web', '--port=1', '--all', '--timestamps', '--search', '--since', '--stream', '--events', '--off', '--create', '2h']

/** A fixed sequence, so a failure repeats. */
function sequence(seed: number): (below: number) => number {
  let state = seed
  return (below) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor(state / 2 ** 32 * below)
  }
}

/** The CLI refuses a flag its command does not declare, so such a call runs nothing. */
function declared(words: string[], definitions: Definitions): boolean {
  const kebab = (name: string): string => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
  const flags = new Map(Object.entries(definitions).filter(([, definition]) => definition.type !== 'positional')
    .flatMap(([name, { type, alias }]) => [name, kebab(name), ...(alias === undefined ? [] : [alias])]
      .flatMap(spelling => type === 'boolean' ? [[spelling, type], [`no-${spelling}`, type]] : [[spelling, type]]) as Array<[string, string]>))
  for (let index = 0; index < words.length && words[index] !== '--'; index++) {
    const word = words[index]!
    if (!word.startsWith('-') || word === '-')
      continue
    const type = flags.get(word.replace(/^--?/, '').split('=', 1)[0]!)
    if (type === undefined)
      return false
    if (type === 'string' && !word.includes('='))
      index++
  }
  return true
}

/** What the plan failed to say about this call, if anything. */
function gap(command: string, words: string[]): string | undefined {
  const { verdict, panel } = planCli([command, ...words], { home: '/srv/panel', entryId: 'dsh' })
  if (verdict.kind === 'refuse')
    return undefined
  const parsed = parseArgs(words, COMMANDS[command]!)
  // Where the account's limits are checked must be where the CLI acts.
  if (command !== 'migrate' && declared(words, COMMANDS[command]!)) {
    const need = cliNeed([command, ...words], verdict.kind === 'read')!
    // `import` takes its id as a flag, which names what it makes.
    const [id, ...workspaces] = (typeof parsed.id === 'string' && command !== 'import' ? parsed.id : '').split('/').reverse().map(part => part.trim())
    const where = workspaces[0] ?? (typeof parsed.workspace === 'string' ? parsed.workspace.trim() : '')
    if (need.spans !== true && need.workspace !== where)
      return `workspace ${where}, checked as ${need.workspace}`
    if (need.server !== undefined && need.server !== id)
      return `server ${id}, checked as ${need.server}`
  }
  if (verdict.kind === 'read' && command === 'snooze')
    return parsed.time === undefined || !declared(words, COMMANDS[command]!) ? undefined : 'a snooze taken for a read'
  if (verdict.kind === 'read' && command === 'deploy-hook')
    return parsed.off === true || parsed.create === true ? 'a write taken for a read' : undefined
  if (verdict.kind === 'read')
    return (parsed['dry-run'] ?? parsed.dryRun) === true ? undefined : 'a write taken for a read'
  const scope = typeof parsed.workspace === 'string' ? parsed.workspace.trim() : ''
  const target = typeof parsed.id === 'string' ? parsed.id.trim() : ''
  if (command === 'restart' && declared(words, COMMANDS.restart!)) {
    if (target === '' && panel === undefined)
      return 'the whole panel, taken for one server'
    if (target !== '' && panel !== undefined)
      return 'one server, taken for the whole panel'
  }
  // A release that takes `<workspace>/<id>` resolves it itself; the workspace it names wins over none.
  if (target === 'default/dsh' && verdict.always === undefined && !['import', 'migrate', 'start', 'snooze', 'deploy-hook'].includes(command))
    return 'the harness by its full name, without its warning'
  const reaches = target === 'dsh' && (scope === '' || scope === 'default') && !['import', 'migrate', 'snooze', 'deploy-hook'].includes(command)
    && (command !== 'start' || parsed['free-port'] === true)
  return reaches && verdict.always === undefined ? 'the harness, without its warning' : undefined
}

/** The same for a group, where the plan must not call a change a read. */
function groupGap(group: string, words: string[]): string | undefined {
  const { definitions, reads } = GROUPS[group]!
  if (planCli([group, ...words], { home: '/srv/panel', entryId: 'dsh' }).verdict.kind !== 'read')
    return undefined
  if (group === 'job') {
    // A real subcommand: the CLI hands it only the words after it.
    const at = words.findIndex(word => word === '--' || !word.startsWith('-'))
    if (at < 0 || words[at] === '--' || reads.includes(words[at]!))
      return undefined
    return words[at] === 'edit' && parseArgs(words.slice(at + 1), definitions)['dry-run'] === true ? undefined : 'a write taken for a read'
  }
  const parsed = parseArgs(words, definitions)
  const action = typeof parsed.action === 'string' ? parsed.action : ''
  const known = ['', 'list', 'create', 'restore', 'status', 'install', 'uninstall', 'update', 'export'].includes(action)
  return !known || reads.includes(action) || (action === 'export' && parsed.path === '-') ? undefined : 'a write taken for a read'
}

describe('planCli against the CLI\'s own parser', () => {
  it.each(Object.keys(COMMANDS))('never reads %s more kindly than the CLI runs it', (command) => {
    const next = sequence(command.length * 7919)
    const found: string[] = []
    for (let round = 0; round < 40_000 && found.length < 5; round++) {
      const words = Array.from({ length: 1 + next(7) }, () => WORDS[next(WORDS.length)]!)
      // `--help` and friends are decided before the parser; the vocabulary leaves them out.
      const problem = gap(command, words)
      if (problem !== undefined)
        found.push(`${problem}: ${JSON.stringify([command, ...words])}`)
    }
    expect(found).toEqual([])
  })

  it.each(Object.keys(GROUPS))('never reads a change by %s as harmless', (group) => {
    const next = sequence(group.length * 104729)
    const words = [...WORDS, ...Array.from({ length: 5 }, () => GROUPS[group]!.words).flat()]
    const found: string[] = []
    for (let round = 0; round < 40_000 && found.length < 5; round++) {
      const call = Array.from({ length: 1 + next(7) }, () => words[next(words.length)]!)
      if (groupGap(group, call) !== undefined)
        found.push(JSON.stringify([group, ...call]))
    }
    expect(found).toEqual([])
  })

  it('covers the calls that once slipped through', () => {
    for (const [command, ...words] of [
      ['import', 'pm2', 'f', '--dry-run', '--env', '--', '--dry-run=false'],
      ['edit', 'dsh', '-w', 'x', '--patch', '--', '-w', 'default'],
      ['edit', 'web', '-no-json', '--set', 'command=x', '--dry-run'],
      ['import', 'pm2', 'f', '--confirm', '--env', '--no-json=1', '--dry-run'],
      ['restart', 'dsh', '-no-open', '--no-open=1', '-w', 'x'],
      ['start', 'dsh', '--free-port'],
      ['restart', '-p', '5000'],
      ['restart', '--host', 'lan'],
      ['restart', '--port', '--', '--w', '--env', 'x/dsh'],
      ['restart', '-p', '--no-dry-run', 'web'],
      ['restart', ''],
      ['restart', '--', 'web'],
    ] as Array<[string, ...string[]]>)
      expect(gap(command, words), [command, ...words].join(' ')).toBeUndefined()
    for (const [group, ...words] of [
      ['job', '--dry-run', 'edit', 'j', '--set', 'command=x'],
      ['backup', '--password', '--no-json', 'list', 'restore', '--from', 'z', '--all', '--confirm'],
      ['backup', '--', 'restore', 'z'],
      ['skills', '--dir', '--no-json', 'status', 'install'],
      ['skills', 'export', '--dir', '--no-json', '-', 'out'],
    ] as Array<[string, ...string[]]>)
      expect(groupGap(group, words), [group, ...words].join(' ')).toBeUndefined()
  })
})
