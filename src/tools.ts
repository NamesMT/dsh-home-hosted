/**
 * The agent tools: two thin gates onto the panel this plugin manages.
 *
 * - `home_hosted_cli` runs a home-hosted CLI command (`["ls"]`, `["start", "web"]`);
 * - `home_hosted_api` calls the panel's `/api` with the credential this plugin holds.
 *
 * What to run is the home-hosted skill's business — the plugin installs it into dsh's own skills
 * root — so these carry no per-operation logic and cost a few lines of context. They decide one
 * thing: whether to ask first. A read never asks. A change asks unless its class
 * (`lifecycle`/`config`/`maintenance`) is auto-approved, and the session is below Full access. A
 * change to another panel, or one that would stop the harness running this session, always asks.
 * A CLI call also stays within what the shared agent account may do (`home-hosted/account-limits.ts`),
 * since the CLI runs as the owner. The call itself runs host-side, outside the session's file sandbox, against the managed root.
 */
import { isAbsolute } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import type { ParameterSchemaSpec } from '@deepseek-ai/dsh-tools'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { canonicalPath } from './home-hosted/instances.js'
import type { AgentToolName, ApprovalClass } from './shared/contracts.js'
import { AGENT_TOOL_NAMES, isRecord } from './shared/contracts.js'
import type { CliNeed } from './home-hosted/account-limits.js'
import { statusPage, statusQuery, upgradeReport } from './home-hosted/status-page.js'
import { limitRefusal, narrowStatus } from './home-hosted/account-limits.js'
import type { HomeHostedService } from './service.js'
import type { SettingsStore } from './settings.js'
import { flagValue, peelDirFlags } from './util/args.js'
import { errorMessage } from './util/error.js'

interface ApprovalLike {
  request: (request: { agent: unknown, toolName: string, reason?: string }) => Promise<string>
}

interface SandboxPolicyLike {
  resolve?: (input: { session?: unknown }) => { mode?: string } | undefined
}

/** The calling session's file-sandbox mode, or null when nothing can report it. */
function sandboxMode(ctx: Context, exec: unknown): string | null {
  const policy = ctx.get('sandboxPolicy') as SandboxPolicyLike | undefined
  if (policy?.resolve === undefined)
    return null
  const session = (exec as { agent?: { session?: unknown } } | undefined)?.agent?.session
  try {
    return policy.resolve({ ...(session === undefined ? {} : { session }) })?.mode ?? null
  }
  catch {
    return null
  }
}

/**
 * What a call is, before it runs:
 * - `read`: runs at once;
 * - a class: a change, asked about unless auto-approved — `always` says why it asks regardless;
 * - `refuse`: the tool cannot honour it, with what to do instead.
 */
export type Verdict =
  | { kind: 'read' }
  | { kind: ApprovalClass, always?: string }
  | { kind: 'refuse', reason: string }

/** The panel lifecycle a CLI word asks for, which goes through whoever supervises the panel. */
export type PanelAction = 'start' | 'stop' | 'restart'

export interface CliPlan {
  verdict: Verdict
  /** Set for `up`/`down`/bare `restart`: the plugin runs it through the installed boot entry. */
  panel?: PanelAction
}

interface Facts {
  /** The managed panel's state root. */
  home: string
  /** The entry this session's harness runs as, in the default workspace. */
  entryId: string
}

/** Flags that take the next word as their value, in any command. One the CLI does not know there is refused by it. */
const VALUE_FLAGS = new Set(['--if-preview', '--compare', '--check-path', '--template', '--home', '--project', '--workspace', '-w', '--lines', '--search', '--stream', '--since', '--events', '--port', '-p', '--host', '--servers', '--token', '--cwd', '--target', '--dir', '--scope', '--secret-env', '--id', '--env', '--name', '--run', '--password', '--include', '--exclude', '--from', '--label', '--asset', '--repo', '--tag', '--file', '--mechanism', '--set', '--unset', '--patch', '--schedule', '--for', '--limit', '--deploy-step', '--server', '--url', '--path', '--tls', '--email', '--http-port', '--https-port', '--networks', '--cert', '--key', '--dns-account', '--staging', '--dns01', '--dns01-resolvers', '--kind', '--chat-id', '--method', '--format', '--header', '--enabled', '--use-own-settings', '--quiet-hours', '--out', '--provider', '--account', '--types', '--ttl', '--zone', '--proxied', '--ipv4', '--ipv6', '--ipv4-url', '--ipv6-url', '--interval', '--match', '--verify-version', '--offset'])

/** Flags that never take a value, so a flag after one is surely a flag. */
const BOOLEAN_FLAGS = new Set(['--json', '--yes', '-y', '--all', '--timestamps', '--orphan', '--with-persistent', '--files', '--clear', '--persisted', '--clear-headers', '--headers-stdin', '--stdin', '--metrics', '--upstream-skip-verify', '--no-upstream-skip-verify'])

/** The words that are neither flags nor their values, as the CLI pairs them: those after `--` count too. */
export function positionals(args: readonly string[]): string[] {
  return pairWords(args).words
}

function pairWords(args: readonly string[]): { words: string[], workspace?: string } {
  const out: string[] = []
  let workspace: string | undefined
  for (let index = 0; index < args.length; index++) {
    const word = args[index]!
    if (word === '--')
      return { words: [...out, ...args.slice(index + 1)], workspace }
    // A lone `-` is a value (stdout, for `skills export -`), not a flag.
    if (word.startsWith('-') && word !== '-') {
      if (word === '-w' || word === '--workspace')
        workspace = args[index + 1]
      else if (word.startsWith('--workspace='))
        workspace = word.slice('--workspace='.length)
      if (VALUE_FLAGS.has(word))
        index++
      continue
    }
    out.push(word)
  }
  return { words: out, workspace }
}

/** Commands that name one server or job. Its id is the word after them, or after a group's subcommand. */
const ID_COMMANDS = new Set(['start', 'stop', 'restart', 'free-port', 'deploy', 'diagnose', 'show', 'edit', 'rm', 'logs', 'job', 'secret', 'usage', 'snooze', 'deploy-hook'])

/** `<id>` or `<workspace>/<id>`, which later releases take where a command reads. */
function entryRef(word: string): { id: string, workspace?: string } | null {
  const parts = word.trim().split('/').map(part => part.trim())
  if (parts.length > 2 || parts.some(part => part === '' || part === '.' || part === '..' || part.includes('\\')))
    return null
  return parts.length === 1 ? { id: parts[0]! } : { workspace: parts[0]!, id: parts[1]! }
}

/** Commands whose next word names what they do. */
const SUBCOMMAND_GROUPS = new Set(['job', 'workspace', 'secret', 'backup', 'skills', 'account', 'service', 'history', 'proxy', 'ddns', 'notify', 'settings'])
/** Two-level nested groups whose third word names the leaf subcommand (citty drops flags placed before it). */
const NESTED_SUBCOMMAND_GROUPS = new Set(['workspace settings', 'settings tls', 'proxy cert'])

const UNDO_WARNING = 'it takes back a configuration change, which can remove or change a server or job'
const HOOK_SECRET = 'the webhook\'s secret is shown once and this tool withholds it: ask the user to set it up on the server\'s page in the panel, or in their own terminal'

const HARNESS_WARNING = (id: string): string => `"${id}" is the dsh harness running this session: stopping or restarting it ends the session`

/** Whether the CLI prints help or its version here, whatever else the call says. One rule for the class and the limits. */
function onlyInforms(command: string, flags: readonly string[]): boolean {
  return command === 'help' || command === 'version' || flags.some(word => ['--help', '-h', '--version', '-v'].includes(word))
}

/** Classify a CLI call. Pure: the tests drive it directly. */
export function planCli(args: readonly string[], facts: Facts): CliPlan {
  const refuse = (reason: string): CliPlan => ({ verdict: { kind: 'refuse', reason } })
  const { rest, home, problem } = peelDirFlags(args)
  if (problem !== undefined)
    return refuse(`${problem}. For a server whose own arguments need it, use home_hosted_api with POST /api/servers`)
  if (args.filter(word => word === '--home' || word.startsWith('--home=')).length > 1)
    return refuse('select one panel home from ["panels"] and pass --home only once')
  if (home !== undefined && !isAbsolute(home))
    return refuse('use an absolute home from ["panels"]. Omit --home for the managed panel. A workspace is not a home.')
  if (rest.length === 0)
    return refuse('args is empty — e.g. ["ls"], ["status"], ["start", "web"]')
  const named = positionals(rest)
  const [command, second] = named
  const separator = rest.indexOf('--')
  const flags = separator < 0 ? rest : rest.slice(0, separator)
  const has = (flag: string): boolean => flags.includes(flag)
  // The CLI reads a leading flag as `up`, whatever follows it, unless it is one of these.
  if (rest[0]!.startsWith('-') && !['--help', '-h', '--version', '-v'].includes(rest[0]!))
    return refuse('put the command before its options. Find a service with ["panels","--server","web"]. Use --home only for a panel directory.')
  if (command === undefined || onlyInforms(command, flags))
    return { verdict: { kind: 'read' } }
  // The CLI drops a flag put before a group's subcommand, or takes the subcommand as that flag's value.
  if (SUBCOMMAND_GROUPS.has(command) && rest.slice(1).some(word => word === '-' || !word.startsWith('-')) && (second === undefined || second === '-' || second !== rest[1]))
    return refuse(`put the subcommand right after "${command}"`)
  if (second !== undefined && NESTED_SUBCOMMAND_GROUPS.has(`${command} ${second}`) && rest.slice(2).some(word => word === '-' || !word.startsWith('-')) && (named[2] === undefined || named[2] === '-' || named[2] !== rest[2]))
    return refuse(`put the subcommand right after "${command} ${second}"`)
  if (has('-f') || flags.some(word => /^--follow(?:=|$)/.test(word)))
    return refuse('--follow never ends; read the latest lines with --lines <n> and call again')

  // The CLI's parser expands `-no-json` letter by letter, ending the flags at its inner dash, drops
  // `--no-x` words before pairing flags with values, and accepts `--flag=value` on booleans: reject those forms.
  const misread = flags.find((word, at) => /^-[^-]./.test(word) || /^--no-.*=/.test(word) || (word.includes('=') && BOOLEAN_FLAGS.has(word.slice(0, word.indexOf('=')))) || (word.startsWith('--no-') && VALUE_FLAGS.has(flags[at - 1] ?? '')))
  if (misread !== undefined)
    return refuse(`write "${misread}" another way: long flags take two dashes, short ones stand alone, a value starting with "-" goes in --flag=value, and --no-… takes no value`)
  if (separator > 0 && VALUE_FLAGS.has(rest[separator - 1]!))
    return refuse(`"${rest[separator - 1]}" would take the "--" after it as its value`)
  // Whether the flag at this place is surely one to the CLI, not the value of the flag before it.
  // Behind a `--`, one unknown here may have taken that `--`, and what follows it then counts.
  const standsAlone = (at: number): boolean => {
    const before = flags[at - 1] ?? ''
    return separator < 0 && (!before.startsWith('-') || before.includes('=') || BOOLEAN_FLAGS.has(before))
  }

  // The CLI takes the last of a repeated flag, a blank one as the default workspace, and `--w x` as
  // `-w x`: one plain spelling, so both read the same workspace. An account's may be blank or a list.
  const workspaceAt = flags.findIndex(word => word === '-w' || word === '--workspace' || word.startsWith('--workspace='))
  const workspace = workspaceAt < 0 ? undefined : flagValue(flags.slice(workspaceAt), flags[workspaceAt]!.split('=', 1)[0]!) ?? ''
  if (flags.some((word, at) => at !== workspaceAt && /^(?:--(?:no-)?w(?:orkspace)?(?:=|$)|-w$)/.test(word))
    || (workspace !== undefined && command !== 'account' && !/^[^\s-]\S*$/.test(workspace)))
    return refuse('name one workspace, once, as --workspace <id>')
  // A blank id is an unset variable, and `restart ""` restarts the whole panel. An unchecked one is a path
  // to releases up to 0.24: `logs ../../x`.
  const idWord = ID_COMMANDS.has(command) ? named[SUBCOMMAND_GROUPS.has(command) ? 2 : 1] : undefined
  const target = idWord === undefined ? null : entryRef(idWord)
  if (idWord !== undefined && target === null)
    return refuse(idWord.trim() === '' ? `the id after "${command}" is blank` : `${JSON.stringify(idWord)} is not an id: give <id> with --workspace <id>`)
  if (target?.workspace !== undefined && workspace !== undefined && target.workspace !== workspace)
    return refuse(`"${idWord}" and --workspace ${workspace} name different workspaces`)
  // `--no-dry-run` undoes it, and after a flag that takes a value it is that value.
  const dryRunWords = flags.filter(word => /^--?(?:no-)?dry-?run/i.test(word))
  const dryRun = dryRunWords.length === 1 && dryRunWords[0] === '--dry-run' && standsAlone(flags.indexOf('--dry-run'))

  const foreign = home === undefined || canonicalPath(home) === canonicalPath(facts.home) ? null : home
  // The CLI finds the id among flags, after `--` and with spaces around it, so the harness's id anywhere
  // means the harness, unless a workspace flag no other flag can have swallowed names another one.
  const elsewhere = workspace !== undefined && workspace !== 'default' && standsAlone(workspaceAt)
  const isHarness = (value: string): boolean => {
    const ref = entryRef(value)
    return ref?.id === facts.entryId && (ref.workspace === undefined ? !elsewhere : ref.workspace === 'default')
  }
  const harness = rest.slice(1).some(word => isHarness(word) || isHarness(word.slice(word.indexOf('=') + 1)))
  const change = (kind: ApprovalClass, always?: string): CliPlan => {
    const reason = foreign === null ? always : `it changes another panel (${foreign}), not the one this plugin manages`
    return { verdict: reason === undefined ? { kind } : { kind, always: reason } }
  }
  const read: CliPlan = { verdict: { kind: 'read' } }

  // The plugin runs these itself, so a word or an option here would be dropped, not obeyed.
  const wholePanel = command === 'up' || command === 'down' || (command === 'restart' && second === undefined && !harness)
  const extra = rest.slice(1).find(word => word !== '--json' && !(command === 'up' && word === '--foreground'))
  if (command === 'restart' && flags.some(word => word === '--server' || word.startsWith('--server=')))
    return refuse('use ["restart","<id>","--workspace","<workspace>"] for one service. Keep any selected --home prefix. A bare restart affects the whole panel.')
  if (foreign !== null && (command === 'up' || (command === 'restart' && second === undefined)))
    return refuse('start or restart another panel with its own launcher and project directory; restart <id> targets one server')
  if (wholePanel && foreign === null && extra !== undefined)
    return refuse(`"${command}" takes nothing else here, and "${extra}" would be ignored: call ["${command}"], or ask the user to run it in their own terminal`)

  const hasHostFile = flags.some((word, at) => (word === '--file' && flags[at + 1] !== '-') || (word.startsWith('--file=') && word !== '--file=-'))
  switch (command) {
    case 'status':
    case 'ls':
    case 'usage':
    case 'doctor':
    case 'host':
      return read
    case 'logs':
      if (flags.some(word => word === '--out' || word.startsWith('--out=')))
        return refuse('logs --out writes outside the sandbox; read the rotated log without --out, or ask the user to export it in their own terminal')
      if (has('--clear'))
        return change('lifecycle', has('--persisted') ? 'it deletes persisted log files on disk' : undefined)
      return read
    case 'settings':
      if (second === 'show')
        return read
      if (second === 'tls')
        return change('maintenance', named[2] === 'clear' ? 'it removes the panel\'s TLS certificate' : undefined)
      if (second === 'set' || second === 'patch') {
        if (second === 'patch' && hasHostFile)
          return refuse('settings patch --file <path> reads outside the sandbox; pass --file - with JSON on stdin, or ask the user to run it in their own terminal')
        return change('maintenance', 'it changes panel-wide settings (authentication, host commands, or backups)')
      }
      return refuse('use settings show|set|patch|tls')
    case 'up':
      if (has('--foreground'))
        return { verdict: { kind: 'refuse', reason: 'up --foreground never returns; plain ["up"] starts the panel' } }
      return { verdict: { kind: 'lifecycle' }, panel: 'start' }
    case 'down':
      return foreign === null
        ? { verdict: { kind: 'lifecycle', always: 'it stops the panel and its non-persistent servers' }, panel: 'stop' }
        : change('lifecycle', 'it stops a whole panel')
    case 'restart':
      // Its id is here, but as some flag's value: this would restart the panel, and say it was the harness.
      if (second === undefined && harness)
        return refuse('put the server id right after "restart"')
      if (second === undefined) {
        return { verdict: { kind: 'lifecycle', always: 'it restarts the whole panel' }, panel: 'restart' }
      }
      return change('lifecycle', harness ? HARNESS_WARNING(facts.entryId) : undefined)
    case 'start':
      // It stops whatever holds the entry's port, as `free-port` does.
      return change('lifecycle', harness && flags.some(word => /^--free-?port/i.test(word)) ? HARNESS_WARNING(facts.entryId) : undefined)
    case 'stop':
    case 'free-port':
    case 'deploy':
      return change('lifecycle', harness ? HARNESS_WARNING(facts.entryId) : undefined)
    case 'bulk': {
      const ids = rest[2]?.split(',') ?? []
      if (rest[0] !== 'bulk' || !['start', 'stop', 'restart', 'maintenance', 'edit'].includes(rest[1] ?? '') || !ids.length || ids.some(id => !/^[a-z0-9][a-z0-9_-]*$/.test(id))
        || !['-w', '--workspace'].includes(rest[3] ?? '') || workspace !== rest[4] || !workspace || !/^[a-z0-9][a-z0-9_-]*$/.test(workspace))
        return refuse('use bulk <action> <id,id,...> --workspace <id> [--for 30m|off] [--apply] [--json]')
      if (!rest.slice(5).every((word, i) => word === '--apply' || word === '--json' || word === '--for' || (second === 'edit' && (word === '--set' || word === '--if-preview' || (rest[i + 4] === '--set' && /^[a-z][\w.]*=/i.test(word)) || (rest[i + 4] === '--if-preview' && /^[a-z0-9][a-z0-9_-]*=[a-f0-9]{64}(?:,[a-z0-9][a-z0-9_-]*=[a-f0-9]{64})*$/.test(word)))) || (rest[i + 4] === '--for' && /^(?:off|\d+[mhd])$/.test(word))))
        return refuse('bulk accepts only --set key=value, --if-preview <previewId>, --for <duration|off>, --apply and --json after the workspace')
      const warning = workspace === 'default' && second !== 'start' && ids.includes(facts.entryId) ? HARNESS_WARNING(facts.entryId) : undefined
      return has('--apply') ? change(second === 'edit' ? 'config' : 'lifecycle', warning) : read
    }
    case 'snooze':
      return named[2] === undefined ? read : change('lifecycle')
    case 'deploy-hook':
      if (flags.some(word => /^--?(?:no-)?create/i.test(word)))
        return refuse(HOOK_SECRET)
      return flags.some(word => /^--?(?:no-)?off/i.test(word)) ? change('config') : read
    case 'history':
      if (second === 'ls' || second === undefined)
        return read
      if (foreign !== null)
        return refuse('DSH cannot undo a change on another panel. Use that panel’s history page. The API tool targets the managed panel only.')
      // There it is held to the account's scopes, and looked up first.
      return refuse('undo a change with home_hosted_api: POST /api/config-history/<id>/undo with its workspace, or POST /api/settings/history/<id>/undo for a panel-wide one')
    case 'proxy':
      if (second === 'ls' || second === 'status' || (second === 'cert' && named[2] === 'ls') || second === undefined)
        return read
      if (second === 'cert' && named[2] === 'rm')
        return change('maintenance', 'it removes an uploaded TLS certificate')
      return change('maintenance', flags.some(word => /^--open(?:=|$)/.test(word) || WIDE_NETWORK.test(word)) || (second === 'add' && !has('--sign-in') && !flags.some(word => /^--networks(?:=|$)/.test(word))) ? OPEN_WARNING : undefined)
    case 'ddns':
      if (second === 'status' || second === 'providers' || second === undefined)
        return read
      if (second === 'credentials' && !has('--stdin'))
        return refuse('ddns credentials prompts for values: pass --stdin with JSON on stdin, or ask the user to run it in their own terminal')
      return change('config', second === 'check' ? 'it forces live DNS updates even while scheduling is off' : second === 'rm-account' || second === 'clear-credentials' ? 'it removes DDNS credentials or an account' : undefined)
    case 'notify':
      if (second === 'ls' || second === 'preview' || second === undefined)
        return read
      if (second === 'token' && !has('--stdin') && !has('--clear'))
        return refuse('notify token prompts for the bot token: pass --stdin with the token on stdin, or ask the user to run it in their own terminal')
      return change('config', second === 'test' ? 'it sends a live test alert to an external destination' : second === 'rm' || (second === 'token' && has('--clear')) ? 'it removes a notification destination or its bot token' : undefined)
    case 'job':
      if (second === 'ls' || second === 'runs' || second === 'log' || (second === 'edit' && dryRun))
        return read
      return change(second === 'run' || second === 'stop' ? 'lifecycle' : 'config', second === 'rm' ? 'it removes the job' : undefined)
    case 'activity':
    case 'clone':
      return refuse('use this command in the owner CLI. The shared tool does not run it')
    case 'diagnose':
    case 'show':
      if (rest.some(word => /^--?(?:no-)?(?:check-?path|compare)/i.test(word)))
        return refuse('use the owner CLI for live path checks and two-server comparisons')
      return read
    case 'add':
      return change('config')
    case 'edit':
      if (dryRun)
        return read
      return change('config', harness ? `"${facts.entryId}" is the dsh harness running this session: a change to it applies when it restarts, which ends the session` : undefined)
    case 'rm':
      if (second === undefined)
        return { verdict: { kind: 'refuse', reason: 'rm needs a server id: ["rm", "<id>", "--yes"]' } }
      if (harness)
        return { verdict: { kind: 'refuse', reason: `"${facts.entryId}" is the dsh harness running this session; it is not removed from here` } }
      return change('config', 'it stops the server and removes its declaration')
    case 'workspace':
      if (second === 'ls' || second === undefined)
        return read
      if (second === 'settings') {
        if (named[2] === 'show')
          return read
        if (named[2] === 'patch' && hasHostFile)
          return refuse('workspace settings patch --file <path> reads outside the sandbox; pass --file - with JSON on stdin, or ask the user to run it in their own terminal')
        return change('config')
      }
      if (second === 'start-all')
        return change('lifecycle')
      if (second === 'stop-all')
        return change('lifecycle', !elsewhere ? HARNESS_WARNING(facts.entryId) : 'it stops every server in the workspace')
      return change('config', second === 'rm' ? 'it stops every server in the workspace and deletes its config, secrets and logs' : undefined)
    case 'import':
      // It evaluates the file, in a dry run too.
      if (flags.some(word => /^--?allow-?js/i.test(word)))
        return refuse('--allow-js runs the file as code outside the sandbox: ask the user to run this import in their own terminal')
      return dryRun ? read : change('config')
    case 'migrate':
      return dryRun ? read : change('config')
    case 'secret':
      if (second === 'ls')
        return read
      if (second === 'set' && !has('--stdin'))
        return { verdict: { kind: 'refuse', reason: 'secret set prompts for the value: pass --stdin and give the value as `stdin`, or ask the user to run it themselves' } }
      return change('config')
    case 'backup':
      return second === 'list' || second === 'ls' || second === undefined ? read : change('maintenance', second === 'restore' ? 'a restore overwrites the panel\'s state' : second === 'rm' ? 'it permanently deletes a backup archive' : undefined)
    case 'skills':
      return second === 'status' || (second === 'export' && rest[2] === '-') ? read : change('maintenance')
    case 'account':
      // Every other form makes, replaces or prints the credential all agents here share: a person's act,
      // whatever this session is allowed to do.
      if (second === 'shared') {
        return rest.slice(2).every(word => word === '--json')
          ? read
          : refuse('only the user sets up or replaces the shared agent account. Ask them to select "Set up shared account" on the plugin\'s Panel page, or to run this command in their own terminal')
      }
      if (rest.slice(2).some(word => word.trim() === 'agents') && second !== 'ls')
        return refuse('only the user changes the shared agent account: ask them to do it under Global settings → Accounts, or in their own terminal')
      return second === 'ls' ? read : change('maintenance')
    case 'ui-switch':
    case 'ui-update':
    case 'ui-revert':
    case 'setup-temp':
      return change('maintenance')
    case 'service':
      return second === 'status' || second === undefined
        ? read
        : { verdict: { kind: 'refuse', reason: 'the panel\'s boot entry belongs to this plugin: change it in the plugin\'s Boot settings' } }
    case 'mcp':
      return { verdict: { kind: 'refuse', reason: 'mcp is a stdio server for another client; this tool already is the bridge' } }
    case 'init':
      return { verdict: { kind: 'refuse', reason: 'init scaffolds a project in the current directory; run it in a shell inside that project' } }
    default:
      return { verdict: { kind: 'refuse', reason: `"${command}" is not a home-hosted command; ["--help"] lists them` } }
  }
}

/**
 * What a call `planCli` let through needs from the shared account: the scope the panel's own route for it
 * asks (`home-hosted/src/middleware/token-scope.ts`), and where it acts. `null` is help or a version.
 */
export function cliNeed(args: readonly string[], reads: boolean): CliNeed | null {
  const { rest } = peelDirFlags(args)
  const { words, workspace: flag } = pairWords(rest)
  const [command, second] = words
  const separator = rest.indexOf('--')
  const flags = separator < 0 ? rest : rest.slice(0, separator)
  if (command === undefined || onlyInforms(command, flags))
    return null
  const idWord = ID_COMMANDS.has(command) ? words[SUBCOMMAND_GROUPS.has(command) ? 2 : 1] : undefined
  const target = idWord === undefined ? null : entryRef(idWord)
  const workspace = target?.workspace ?? flag ?? ''
  const change = reads ? 'read' : 'config'

  switch (command) {
    case 'status':
      return { scope: 'read', reads }
    case 'ls':
      return flags.some(word => /^--(?:all|port)(?:=|$)/.test(word)) ? { scope: 'read', reads, spans: true } : { scope: 'read', reads, workspace }
    case 'usage':
      return target === null ? { scope: 'read', reads, spans: true, shows: true } : { scope: 'read', reads, workspace, server: target.id, shows: true }
    case 'doctor':
    case 'host':
      return { scope: 'read', reads, spans: true }
    case 'settings':
      return { scope: reads ? 'read' : 'admin', reads, spans: true }
    case 'logs':
      if (flags.includes('--clear'))
        return { scope: 'lifecycle', reads: false, workspace, ...(target === null ? {} : { server: target.id }) }
      if (flags.includes('--files'))
        return { scope: 'logs', reads: true, workspace, shows: true }
      // With no id it is the panel's own console, which names every workspace's servers.
      return target === null || flags.some(word => /^--all(?:=|$)/.test(word)) ? { scope: 'logs', reads, spans: true, shows: true } : { scope: 'logs', reads, workspace, server: target.id, shows: true }
    case 'diagnose':
    case 'show':
      return { scope: 'read', reads, workspace, shows: true, ...(target === null ? {} : { server: target.id }) }
    case 'up':
      return { scope: 'lifecycle', reads, startsPanel: true }
    case 'down':
      return { scope: 'lifecycle', reads, spans: true }
    case 'start':
    case 'stop':
    case 'restart':
    case 'deploy':
      return target === null ? { scope: 'lifecycle', reads, spans: true } : { scope: 'lifecycle', reads, workspace, server: target.id }
    case 'free-port':
      return { scope: 'lifecycle', reads, workspace }
    case 'bulk':
      return { scope: reads ? 'read' : second === 'edit' ? 'config' : 'lifecycle', reads, workspace, servers: rest[2]!.split(',') }
    case 'snooze':
      return reads ? { scope: 'read', reads, workspace } : { scope: 'lifecycle', reads, workspace, ...(target === null ? {} : { server: target.id }) }
    case 'deploy-hook':
      return { scope: change, reads, workspace }
    case 'history':
      // Its values are what the config held before.
      return flags.some(word => /^--panel(?:=|$)/.test(word)) ? { scope: 'config', reads, spans: true } : { scope: 'config', reads, workspace }
    case 'proxy':
      // A route can lead to any workspace's server, or out of the panel.
      return { scope: reads ? 'read' : 'proxy', reads, spans: true }
    case 'ddns':
    case 'notify':
      return { scope: reads ? 'read' : 'config', reads, workspace }
    case 'job':
      return second === 'log'
        ? { scope: 'logs', reads, workspace, shows: true }
        : { scope: second === 'run' || second === 'stop' ? 'lifecycle' : change, reads, workspace }
    case 'add':
    case 'edit':
    case 'rm':
    case 'import':
    case 'secret':
      return { scope: change, reads, workspace }
    case 'migrate':
      return { scope: change, reads, spans: true }
    case 'workspace':
      if (second === 'ls' || second === undefined)
        return { scope: 'read', reads, spans: true }
      if (second === 'settings')
        return { scope: reads ? 'read' : 'config', reads, workspace }
      if (second === 'start-all' || second === 'stop-all')
        return { scope: 'lifecycle', reads: false, workspace, allServers: true }
      return second === 'add' ? { scope: 'config', reads } : { scope: 'config', reads, workspace: words[2]?.trim() ?? '' }
    case 'backup':
      // An archive may carry the accounts, which the API lets no program restore.
      return { scope: second === 'restore' ? 'admin' : change, reads, spans: true }
    case 'skills':
      return { scope: change, reads }
    case 'setup-temp':
      return reads ? { scope: change, reads } : { scope: change, reads, spans: true }
    case 'service':
      return { scope: 'read', reads }
    case 'account':
      return { scope: second === 'shared' ? 'read' : 'admin', reads }
    default:
      // `token`, `ui-*`, and whatever is added above without a row here.
      return { scope: 'admin', reads }
  }
}

/** Routes that answer a stream or a file, which this tool cannot return. */
const NOT_JSON = [/^\/api\/events$/, /^\/api\/servers\/[^/]+\/stream$/, /^\/api\/metrics$/, /\/download$/]
const LIFECYCLE_API = [
  /^\/api\/servers\/[^/]+\/(?:start|stop|restart|free-port|deploy|clear-logs|snooze)$/,
  /^\/api\/servers\/(?:start-all|stop-all)$/,
  /^\/api\/servers\/orphans\/[^/]+\/stop$/,
  /^\/api\/jobs\/[^/]+\/(?:run|stop)$/,
  /^\/api\/logs\/[^/]+$/,
]
const UNDO_API = /^\/api\/(config-history|settings\/history)\/([^/]+)\/undo\/?$/
const CONFIG_API = [/^\/api\/config-history(?:\/|$)/, /^\/api\/servers(?:\/|$)/, /^\/api\/jobs(?:\/|$)/, /^\/api\/workspaces(?:\/|$)/, /^\/api\/settings\/workspace$/, /^\/api\/ddns(?:\/|$)/, /^\/api\/notifications(?:\/|$)/]

const OPEN_WARNING = 'it can open an app to everyone who reaches its hostname, with no sign-in'

/** A range so wide that naming it is letting everyone in: `0.0.0.0/0`, or its two halves. */
const WIDE_NETWORK = /(?:^|[=,\s])(?:[\d.]+|[\da-f:]*:[\da-f:.]*)\/0*[0-7](?=[,\s]|$)/i

/** Whether a proxy change leaves a route without a sign-in or a network limit. A route without `access` is open. */
function opensRoute(verb: string, pathname: string, body: unknown): boolean {
  const route = /^\/api\/proxy(?:\/routes(\/[^/]+)?)?\/?$/.exec(pathname)
  if (route === null || verb === 'DELETE')
    return false
  const isOpen = (value: unknown): boolean => {
    if (!isRecord(value))
      return true
    if (value.access === undefined && route[1] !== undefined)
      return false
    if (!isRecord(value.access))
      return true
    const networks = Array.isArray(value.access.networks) ? value.access.networks : []
    return networks.some(network => WIDE_NETWORK.test(String(network))) || (value.access.signIn !== true && networks.length === 0)
  }
  if (isRecord(body) && !pathname.includes('/routes'))
    return body.routes !== undefined && (!Array.isArray(body.routes) || body.routes.some(isOpen))
  return isOpen(body)
}

/** The panel's list of paths and methods, the one readable document outside `/api/`. */
const ROUTE_INDEX = '/openapi/index.json'

/** Classify an API call. Pure: the tests drive it directly. */
export function planApi(method: string, apiPath: string, facts: Facts, body?: unknown): Verdict {
  const verb = method.toUpperCase()
  if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(verb))
    return { kind: 'refuse', reason: 'method must be GET, POST, PUT, PATCH or DELETE' }
  if (verb === 'GET' && apiPath === ROUTE_INDEX)
    return { kind: 'read' }
  if (/^\/(?:api\/)?openapi(?:\/|$)/.test(apiPath))
    return { kind: 'refuse', reason: `GET ${ROUTE_INDEX} lists the routes. The rest of the OpenAPI document is too large here: the panel skill names the docs with the bodies.` }
  if (!apiPath.startsWith('/api/') || /[\\#\r\n\t]/.test(apiPath))
    return { kind: 'refuse', reason: 'Use a panel-relative /api/ path with an optional query.' }
  const url = new URL(apiPath, 'http://panel')
  let pathname: string
  try {
    pathname = decodeURIComponent(url.pathname)
  }
  catch {
    return { kind: 'refuse', reason: 'Invalid path encoding.' }
  }
  if (!pathname.startsWith('/api/') || url.searchParams.getAll('workspace').length > 1)
    return { kind: 'refuse', reason: 'Choose one workspace and a route under /api/.' }
  if (pathname === '/api/mcp')
    return { kind: 'refuse', reason: '/api/mcp is for MCP clients; call the route a tool would call instead' }
  if (verb === 'GET')
    return NOT_JSON.some(pattern => pattern.test(pathname)) ? { kind: 'refuse', reason: 'this route answers a stream or a file, not JSON' } : { kind: 'read' }

  const workspace = url.searchParams.get('workspace')
  const harnessPath = new RegExp(`^/api/servers/${facts.entryId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:/|$)`)
  const harness = harnessPath.test(pathname) && (workspace === null || workspace === '' || workspace === 'default')
  if (harness && verb === 'DELETE')
    return { kind: 'refuse', reason: `"${facts.entryId}" is the dsh harness running this session; it is not removed from here` }
  if (verb === 'PUT' && /^\/api\/servers\/[^/]+\/deploy-hook\/?$/.test(pathname))
    return { kind: 'refuse', reason: HOOK_SECRET }
  const always = harness ? HARNESS_WARNING(facts.entryId)
    : verb === 'DELETE' && /^\/api\/(servers|jobs|workspaces)\/[^/]+\/?$/.test(pathname)
      ? 'it removes a server, job or workspace'
      : verb === 'DELETE' && /^\/api\/backups\/[^/]+\/?$/.test(pathname)
        ? 'it permanently deletes a backup archive'
        : verb === 'DELETE' && /^\/api\/logs\/[^/]+\/?$/.test(pathname)
          ? 'it deletes persisted log files on disk'
          : verb === 'DELETE' && (/^\/api\/settings\/tls\/?$/.test(pathname) || /^\/api\/proxy\/certificates\/[^/]+\/?$/.test(pathname))
            ? 'it removes a TLS certificate'
            : verb === 'DELETE' && (/^\/api\/ddns\/credentials\/[^/]+\/?$/.test(pathname) || /^\/api\/notifications\/destinations\/[^/]+\/token\/?$/.test(pathname))
              ? 'it removes stored credentials'
              : verb === 'POST' && /^\/api\/ddns\/check\/?$/.test(pathname)
                ? 'it forces live DNS updates even while scheduling is off'
                : verb === 'POST' && (/^\/api\/notifications\/destinations\/[^/]+\/test\/?$/.test(pathname) || /^\/api\/notifications\/test-webhook\/?$/.test(pathname))
                  ? 'it sends a live test alert to an external destination'
                  : pathname === '/api/backups/restore' && url.searchParams.getAll('confirm').some(value => value !== 'false' && value !== '0')
                    ? 'a restore overwrites the panel state'
                    : pathname === '/api/servers/stop-all'
                      ? ((workspace === null || workspace === '' || workspace === 'default') ? HARNESS_WARNING(facts.entryId) : 'it stops every server in the workspace')
                      : UNDO_API.test(pathname) ? UNDO_WARNING
                        : opensRoute(verb, pathname, body) ? OPEN_WARNING : undefined
  const kind: ApprovalClass = LIFECYCLE_API.some(pattern => pattern.test(pathname)) && (verb === (pathname.startsWith('/api/logs/') ? 'DELETE' : 'POST') || pathname.endsWith('/snooze'))
    ? 'lifecycle'
    : CONFIG_API.some(pattern => pattern.test(pathname)) ? 'config' : 'maintenance'
  return always === undefined ? { kind } : { kind, always }
}

/** Panel secrets an agent never needs to see: account secrets, tokens and webhook secrets. */
export function redactSecrets(text: string): string {
  return text.replace(/\b(hhk?_)[\w-]{12,}/g, '$1…(withheld)')
}

const MAX_OUTPUT = 12_000

/** Text cut to its end: the last lines of a log, or of a failure, are the part that matters. */
function tail(text: string, max = MAX_OUTPUT): string {
  return text.length <= max ? text : `…(${text.length - max} earlier characters cut)\n${text.slice(-max)}`
}

/** One compact line. Secrets go string by string: in the text, the `n` of a `\n` before one hides it. */
function compact(value: unknown): string {
  return redactSecrets(JSON.stringify(value, (_key, part: unknown) => typeof part === 'string' ? redactSecrets(part) : part) ?? 'null')
}

/** A JSON document within the limit. A log's loses its oldest `lines` and stays valid; any other keeps its head. */
function fitJson(value: unknown, max = MAX_OUTPUT): string {
  const text = compact(value)
  if (text.length <= max)
    return text
  if (isRecord(value) && Array.isArray(value.lines)) {
    const lines = value.lines as unknown[]
    const envelope = compact({ ...value, lines: [], earlierLinesCut: lines.length }).length
    let from = lines.length
    for (let size = envelope; from > 0; from--) {
      size += compact(lines[from - 1]).length + 1
      if (size > max)
        break
    }
    if (from < lines.length)
      return compact({ ...value, lines: lines.slice(from), earlierLinesCut: from })
  }
  return `(cut: the first ${max} of ${text.length} characters, so this JSON is incomplete; ask for less, such as one workspace or one id)\n${text.slice(0, max)}`
}

/** What a CLI run printed, within the limit. */
function cliOutput(result: { stdout: string, stderr: string, error: string | null }, json: boolean, view?: (document: unknown, budget: number) => unknown): string {
  const join = (...parts: string[]): string => parts.filter(part => part.length > 0).join('\n')
  const notes = redactSecrets(join(result.stderr.trimEnd(), result.error ?? ''))
  if (json) {
    try {
      const document: unknown = JSON.parse(result.stdout)
      const said = tail(notes, 2000)
      const budget = MAX_OUTPUT - said.length
      if (view) {
        const page = compact(view(document, budget))
        return join(page.length <= budget ? page : '{"inventoryAvailable":false,"error":"Status metadata exceeds output limit"}', said)
      }
      return join(fitJson(document, budget), said)
    }
    catch {
      if (view) return join('{"inventoryAvailable":false,"error":"Incomplete or invalid status JSON"}', tail(notes, 2000))
      // A refusal, or a release that prints text here.
    }
  }
  return tail(join(redactSecrets(result.stdout.trimEnd()), notes))
}

function redactHeaderMap(headers: Record<string, unknown>): Record<string, string> | null {
  const keys = Object.keys(headers)
  if (keys.length === 0)
    return null
  let changed = false
  const next: Record<string, string> = {}
  for (const key of keys) {
    if (headers[key] !== '[redacted]')
      changed = true
    next[key] = '[redacted]'
  }
  return changed ? next : null
}

function redactPayload(value: unknown, depth = 0): unknown {
  if (depth > 8 || value === null || typeof value !== 'object')
    return value
  if (Array.isArray(value)) {
    let changed = false
    const next = value.map((item) => {
      const updated = redactPayload(item, depth + 1)
      if (updated !== item)
        changed = true
      return updated
    })
    return changed ? next : value
  }
  const record = value as Record<string, unknown>
  let out: Record<string, unknown> | null = null
  const set = (key: string, nextVal: unknown): void => {
    if (out === null)
      out = { ...record }
    out[key] = nextVal
  }
  if (isRecord(record.panel) && isRecord(record.panel.firstRunPassword) && 'password' in record.panel.firstRunPassword) {
    const { password: _withheld, ...rest } = record.panel.firstRunPassword
    set('panel', { ...record.panel, firstRunPassword: rest })
  }
  if (record.kind === 'webhook' && isRecord(record.headers)) {
    const redacted = redactHeaderMap(record.headers)
    if (redacted !== null)
      set('headers', redacted)
  }
  if (Array.isArray(record.destinations)) {
    let changed = false
    const nextDestinations = record.destinations.map((entry) => {
      if (!isRecord(entry) || !isRecord(entry.headers))
        return entry
      const redacted = redactHeaderMap(entry.headers)
      if (redacted === null)
        return entry
      changed = true
      return { ...entry, headers: redacted }
    })
    if (changed)
      set('destinations', nextDestinations)
  }
  for (const [key, child] of Object.entries(record)) {
    if (key === 'destinations' || (key === 'headers' && out !== null && 'headers' in out) || (key === 'panel' && out !== null && 'panel' in out))
      continue
    if (child !== null && typeof child === 'object') {
      const updated = redactPayload(child, depth + 1)
      if (updated !== child)
        set(key, updated)
    }
  }
  return out ?? value
}

/**
 * Strip the panel's first-run password and webhook authorization headers out of anything an agent
 * is given; state travels, secrets do not. A payload is only rewritten when it carries them.
 */
export function redactForAgent(result: unknown): unknown {
  return redactPayload(result)
}

const TOOL_DESCRIPTIONS: Record<AgentToolName, string> = {
  cli: [
    'Pass command words. Keep the selected --home before the command and --workspace on follow-ups. Stop on refusal.',
    'Which panel? ["panels","--server","web"] finds a service. Append "--workspace","default","--status","stopped" to narrow by workspace and state. Check matchingHomes, duplicates and unavailable panels.',
    'Pending restart? ["status","--server","web"] returns setting names inside restartFields.',
    'Latest failure: ["job","log","sync","--run","last-failed","--workspace","default","--json"]. For a specific run or older CLI, get the failed runId from job runs first.',
    'Other reads: panels, status --attention, diagnose web --json, show web, logs web --lines 100. Continue pages with --offset <nextOffset>.',
    'Hand over DSH via Manage dsh → Restart dsh in Settings.',
  ].join('\n'),
  api: 'Call the managed panel\'s HTTP API when home_hosted_cli does not cover the operation (such as config undo). Sign-in is automatic, and a 403 names a missing scope, so look up neither. The panel skill has the common routes and bodies; GET /openapi/index.json lists every route. For settings, DNS and reverse proxy changes, verify the result and check applyError.',
}

const TOOL_PARAMETERS: Record<AgentToolName, ParameterSchemaSpec> = {
  cli: {
    args: { type: 'array', items: { type: 'string' }, required: true, description: 'The command words, one per item; --home is added for the managed panel' },
    stdin: { type: 'string', description: 'Text for the command\'s stdin, e.g. a secret value with ["secret","set","<id>","NAME","--stdin"]' },
  },
  api: {
    method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], required: true, description: 'HTTP method' },
    path: { type: 'string', required: true, description: '/api/… with its query, e.g. /api/servers?workspace=default' },
    // An open object, never `type: 'json'`: a json node projects to a schema with no type at all.
    body: { type: 'object', additionalProperties: true, description: 'JSON body for POST/PUT/PATCH' },
  },
}

export function toolNameFor(name: AgentToolName): string {
  return `home_hosted_${name}`
}

/** Ask before a change, when the setting and the session say to. `null` means go ahead. */
async function permission(ctx: Context, exec: unknown, settings: SettingsStore, toolName: string, verdict: Verdict, describe: () => string): Promise<string | null> {
  if (verdict.kind === 'read' || verdict.kind === 'refuse')
    return null
  const autoApproved = verdict.always === undefined && settings.get().agentTools.autoApprove.includes(verdict.kind)
  const mode = sandboxMode(ctx, exec)
  // Full access already granted what this would ask about; asking anyway fails against an
  // auto-rejecting approval channel.
  if (autoApproved || mode === 'danger-full-access')
    return null
  const remedy = 'No change was made. Report the refusal and stop.'
  const approval = ctx.get('approval') as ApprovalLike | undefined
  if (approval?.request === undefined)
    return `refused: this session runs in ${mode ?? 'an unknown'} sandbox and has no approval service. ${remedy}`
  const reason = `home-hosted ${verdict.kind} change: ${describe()}${verdict.always === undefined ? '' : ` — ${verdict.always}`}`
  const outcome = await approval.request({ agent: (exec as { agent?: unknown } | undefined)?.agent, toolName, reason })
  return outcome === 'allowed-once' ? null : `refused: approval answered "${outcome}". ${remedy}`
}

async function lookupPanels(panels: { home: string, running: boolean }[], id: string, service: HomeHostedService) {
  type Lookup = NonNullable<Awaited<ReturnType<HomeHostedService['locateServer']>>>
  const results: ({ home: string, state: 'unavailable' | 'stopped' | 'checked' } & Partial<Lookup>)[] =
    panels.map(({ home, running }) => ({ home, state: running ? 'unavailable' : 'stopped' }))
  const controller = new AbortController()
  const { signal } = controller
  let next = 0
  const worker = async () => {
    while (!signal.aborted && next < panels.length) {
      const index = next++
      const panel = panels[index]!
      if (!panel.running) continue
      const lookup = await service.locateServer(panel.home, id, signal).catch(() => null)
      if (lookup !== null && !signal.aborted)
        results[index] = { home: panel.home, state: 'checked', ...lookup }
    }
  }
  const timer = setTimeout(() => controller.abort(), 10_000)
  try {
    await Promise.race([
      Promise.all(Array.from({ length: Math.min(4, panels.length) }, worker)),
      new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true })),
    ])
    return results
  }
  finally {
    clearTimeout(timer)
  }
}

async function runCliTool(ctx: Context, exec: unknown, service: HomeHostedService, settings: SettingsStore, input: Record<string, unknown>): Promise<string> {
  const args = input.args
  if (!Array.isArray(args) || args.some(word => typeof word !== 'string') || args.length > 64)
    return 'failed: args must be an array of at most 64 strings, e.g. ["ls"]'
  const stdin = typeof input.stdin === 'string' ? input.stdin : undefined
  if (args[0] === 'panels' || args[0] === 'discover') {
    if (!settings.get().instancesNotice)
      return 'refused: panel inventory sharing is disabled (Tell the agent about other panels)'
    const lookup = args[1] === '--server'
    if (!lookup && !(args.length === 1 || (args.length === 2 && args[1] === '--json')))
      return 'refused: use ["panels"] or ["panels","--server","web"]'
    if (lookup && (!args[2] || !/^[a-z0-9][a-z0-9_-]*$/.test(args[2])))
      return 'refused: give an exact server id'
    let workspace: string | undefined
    let status: string | undefined
    for (let i = 3; i < args.length; i += 2) {
      const value = args[i + 1]
      if (args[i] === '--workspace' && !workspace && value && /^[a-z0-9][a-z0-9_-]*$/.test(value))
        workspace = value
      else if (args[i] === '--status' && !status && value && /^(stopped|starting|running|stopping|backoff|crashed|conflict)$/.test(value))
        status = value
      else
        return 'refused: after --server <id> use --workspace <id> and --status <state> at most once each'
    }
    const panels = await service.instances(true)
    // Even an uninitialized installation has a managed root.
    if (!panels.length) return 'failed: panel discovery unavailable'
    if (!lookup)
      return JSON.stringify(panels.map(({ home, managed, url, running, parent }) => {
        const row = { home, managed, url, running }
        if (!parent) return row
        const { limits, defaultWorkspace } = service.agentLimits(parent.home)
        const need = { scope: 'read', reads: true, shows: true, workspace: parent.workspaceId, server: parent.serverId } as const
        return limits.known && !limitRefusal(need, limits, defaultWorkspace) ? { ...row, parent } : row
      }))
    const id = args[2] as string
    const results = await lookupPanels(panels, id, service)
    if (workspace || status) {
      for (const panel of results) {
        if (workspace && panel.incompleteWorkspaces)
          panel.incompleteWorkspaces = panel.incompleteWorkspaces.includes(workspace) ? [workspace] : undefined
        if (panel.matches)
          panel.matches = panel.matches.filter(row => (!workspace || row.workspaceId === workspace) && (!status || row.status === status))
      }
    }
    const matchCount = results.reduce((count, panel) => count + (panel.matches?.length ?? 0), 0)
    const partial = results.some(panel => panel.state !== 'checked' || panel.incompleteWorkspaces?.length)
    const guidance = matchCount === 0
      ? 'No visible service matched. Check the service ID, not the workspace name. Do not select a panel.'
      : matchCount > 1 ? 'Match the requested home, workspace and status. Ask if still ambiguous.'
        : partial ? 'Inventory is incomplete. Confirm the home and workspace before acting.' : undefined
    const matchingHomes = results.filter(panel => panel.matches?.length).map(panel => panel.home)
    const report = compact({ id, workspace, status, matchCount, matchingHomes, partial, guidance, panels: results })
    return report.length <= MAX_OUTPUT ? report : 'failed: too many matches. Use ["panels"] then status --server on one home.'
  }
  const facts = { home: service.panelHome(), entryId: service.harnessEntryId() }
  const plan = planCli(args as string[], facts)
  if (plan.verdict.kind === 'refuse')
    return `refused: ${plan.verdict.reason}`
  const need = cliNeed(args as string[], plan.verdict.kind === 'read')
  const home = peelDirFlags(args as string[]).home
  const { limits, defaultWorkspace } = service.agentLimits(home)
  // Defence in depth: whatever would act on the panel has a need to check.
  if (need === null && plan.verdict.kind !== 'read')
    return 'refused: this call could not be checked against the account\'s limits'
  const beyond = need === null ? null : limitRefusal(need, limits, defaultWorkspace)
  if (beyond !== null)
    return `refused: ${beyond}`
  const denied = await permission(ctx, exec, settings, toolNameFor('cli'), plan.verdict, () => {
    const workspace = need?.workspace === '' ? defaultWorkspace : need?.workspace
    return `${JSON.stringify({ home: home ?? facts.home, workspace })} ${JSON.stringify(args)}`
  })
  if (denied !== null)
    return denied

  try {
    if (plan.panel !== undefined) {
      // The panel itself goes through whoever supervises it (a boot entry, else the CLI).
      if (plan.panel !== 'start') {
        const stopped = await service.call('panel.stop', {})
        if (!isRecord(stopped) || stopped.ok !== true)
          return redactSecrets(JSON.stringify(stopped ?? { ok: false, detail: 'No stop result' }))
        if (plan.panel === 'stop')
          return redactSecrets(JSON.stringify(stopped))
      }
      // Not the page's `panel.start`, which may make the shared account: no agent causes that.
      const result = await service.startPanelNow()
      return redactSecrets(JSON.stringify(redactForAgent(result)))
    }
    // The human status table can include the initial secret. JSON omits it.
    // Rebuilt rather than appended to: after a `--`, `--json` would not be the command's own.
    const words = args as string[]
    const { rest, home } = peelDirFlags(words)
    const status = rest[0] === 'status'
    const separator = rest.indexOf('--')
    const flags = separator < 0 ? rest : rest.slice(0, separator)
    const query = status ? statusQuery(flags) : {}
    if (typeof query === 'string') return `refused: ${query}`
    const upgrade = status && flags.includes('--upgrade')
    const verify = query.verifyVersion
    const safeArgs = status ? [...(home === undefined ? [] : ['--home', home]), 'status', ...(upgrade ? ['--upgrade'] : []), ...(verify ? ['--verify-version', verify] : []), '--json'] : words
    const result = await service.runCli(safeArgs, stdin)
    const json = status || rest[0] === 'bulk' || flags.includes('--json')
    const timeout = rest[0] === 'job' && rest[1] === 'run'
      ? 'timed out waiting for the panel. The job may still be running. Check job runs in the same workspace before retrying.'
      : 'timed out'
    if (verify && !result.timedOut) {
      let report: unknown
      try { report = JSON.parse(result.stdout) }
      catch { /* No verification evidence. */ }
      if (!isRecord(report) || !isRecord(report.verification) || report.verification.expected !== verify
        || (result.code === 0 && (report.verification.result !== 'verified' || report.panelVersion !== verify
          || report.panelHealth !== 'ok' || report.inventoryAvailable !== true || !Array.isArray(report.entries) || !Array.isArray(report.problems))))
        return 'failed: the selected CLI did not verify the requested version. Check status --help for --verify-version support.'
    }
    const ended = result.timedOut ? timeout : `exit ${String(result.code)}`
    const view = status
      ? (document: unknown, budget: number) => {
          const scoped = narrowStatus(document, limits)
          const report = upgrade ? upgradeReport(scoped, result.cliSource, home === undefined || canonicalPath(home) === canonicalPath(facts.home)) : scoped
          return statusPage(report, query, budget, compact)
        }
      : undefined
    return `${ended}\n${cliOutput(result, json, view)}`.trimEnd()
  }
  catch (error) {
    return `failed: ${redactSecrets(errorMessage(error))}`
  }
}

/** What an undo would touch, read first: its id says nothing, and taking back "added dsh" removes the harness. */
async function checkedUndo(service: HomeHostedService, verdict: Verdict, apiPath: string): Promise<Verdict> {
  const url = new URL(apiPath, 'http://panel')
  const undo = UNDO_API.exec(decodeURIComponent(url.pathname))
  if (undo === null || verdict.kind === 'read' || verdict.kind === 'refuse')
    return verdict
  const answer = await service.apiRequest('GET', `/api/${undo[1]}${url.search}`)
  const records = isRecord(answer) && Array.isArray(answer.changes) ? answer.changes.filter(isRecord) : []
  const record = records.find(entry => entry.id === undo[2])
  if (record === undefined || !Array.isArray(record.changes))
    return { kind: 'refuse', reason: `no change "${undo[2]}" in this history` }
  if (Array.isArray(record.changedSince) && record.changedSince.length)
    return { kind: 'refuse', reason: 'this configuration changed again since. Review the later changes before undoing it' }
  const changes = record.changes.filter(isRecord)
  if (changes.some(change => change.path === 'servers' || change.path === 'jobs'))
    return { kind: 'refuse', reason: 'review a whole-list change in the panel before undoing it. It can remove entries and their secrets' }
  const workspace = url.searchParams.get('workspace') ?? ''
  const entryId = service.harnessEntryId()
  if (undo[1] === 'config-history' && (workspace === '' || workspace === 'default') && changes.some(change => change.path === `servers.${entryId}` && !('before' in change)))
    return { kind: 'refuse', reason: `"${entryId}" is the dsh harness running this session; it is not removed from here` }
  return { ...verdict, always: `${UNDO_WARNING}: ${changes.map(change => String(change.path)).join(', ').slice(0, 300)}` }
}

async function runApiTool(ctx: Context, exec: unknown, service: HomeHostedService, settings: SettingsStore, input: Record<string, unknown>): Promise<string> {
  const method = typeof input.method === 'string' ? input.method.toUpperCase() : ''
  const apiPath = typeof input.path === 'string' ? input.path.trim() : ''
  let verdict = planApi(method, apiPath, { home: service.panelHome(), entryId: service.harnessEntryId() }, input.body)
  try {
    verdict = await checkedUndo(service, verdict, apiPath)
  }
  catch (error) {
    return `failed: ${redactSecrets(errorMessage(error))}`
  }
  if (verdict.kind === 'refuse')
    return `refused: ${verdict.reason}`
  const denied = await permission(ctx, exec, settings, toolNameFor('api'), verdict, () => {
    const url = new URL(apiPath, 'http://panel')
    const scoped = /^\/api\/(servers|jobs|logs|notifications|ddns|config-history|settings\/workspace)(?:\/|$)/.test(decodeURIComponent(url.pathname))
    const workspace = scoped ? url.searchParams.get('workspace') || service.agentLimits().defaultWorkspace : undefined
    return `${JSON.stringify({ home: service.panelHome(), workspace })} ${method} ${apiPath}`
  })
  if (denied !== null)
    return denied

  try {
    return fitJson(redactForAgent(await service.apiRequest(method, apiPath, input.body)))
  }
  catch (error) {
    return `failed: ${redactSecrets(errorMessage(error))}`
  }
}

function registerOne(ctx: Context, service: HomeHostedService, settings: SettingsStore, name: AgentToolName): () => void {
  return ctx.tools.register(defineTool({
    name: toolNameFor(name),
    description: TOOL_DESCRIPTIONS[name],
    parameters: TOOL_PARAMETERS[name],
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args, exec) {
      const input = (args ?? {}) as Record<string, unknown>
      return name === 'cli'
        ? await runCliTool(ctx, exec, service, settings, input)
        : await runApiTool(ctx, exec, service, settings, input)
    },
  }))
}

export function registerAgentTools(ctx: Context, service: HomeHostedService, settings: SettingsStore): void {
  ctx.inject(['tools'], (scoped) => {
    const disposers: Array<() => void> = []
    const sync = (): void => {
      while (disposers.length > 0)
        disposers.pop()?.()
      // The one master switch: off keeps both tools out of the model's context.
      if (!settings.get().agentTools.enabled)
        return
      for (const name of AGENT_TOOL_NAMES) {
        try {
          disposers.push(registerOne(scoped, service, settings, name))
        }
        catch {
          // one unruly tool must not keep the other off the model
        }
      }
    }
    scoped.effect(() => {
      sync()
      const off = settings.onChange(sync)
      return () => {
        off()
        while (disposers.length > 0)
          disposers.pop()?.()
      }
    }, 'dsh-home-hosted: agent tools')
  })
}
