/**
 * The one wire contract shared by the host half and the browser half.
 *
 * Nothing here may import a Node builtin: the browser bundle includes this
 * module verbatim.
 */

/** Exact Fetch route registered on DeepSeek Harness's authenticated `/api` channel. */
export const RPC_PATH = '/home-hosted'

/** Bumped when a payload shape changes; a mismatch is reported, never guessed at. */
export const RPC_VERSION = 1

export interface RpcError {
  code: string
  message: string
  detail?: unknown
}

export type Envelope<T> = { ok: true, value: T } | { ok: false, error: RpcError }

/**
 * Endpoints the browser and the agent tools both speak.
 *
 * The list is the source and the type is derived from it, for the reason the mechanism list
 * records: `readonly RpcEndpoint[]` would force every *entry* to be valid without requiring that
 * every member is present, so adding a member could leave the list behind and refuse a live
 * endpoint. One consumer reads it: the refusal that names what would be accepted.
 */
export const RPC_ENDPOINT_NAMES = [
  'status',
  'servers.list',
  'workspaces.list',
  'servers.get',
  'servers.create',
  'servers.update',
  'servers.delete',
  'servers.start',
  'servers.stop',
  'servers.restart',
  'servers.freePort',
  'entries.apply',
  'entries.remove',
  'entries.restore',
  'boot.install',
  'boot.uninstall',
  'boot.verify',
  'panel.start',
  'panel.stop',
  'panel.takeover',
  'panel.portHolders',
  'panel.claimPort',
  'panel.reclaimToken',
  'panel.resetPassword',
  'panel.console',
  'skills.manage',
  'cli.installGlobal',
  'ui.manage',
  'settings.update',
] as const

export type RpcEndpoint = (typeof RPC_ENDPOINT_NAMES)[number]

/** A settings write sends only the changed subtree; the host merges group by group. */
/** The workspace every panel has, and the one this plugin manages. */
export const DEFAULT_WORKSPACE = 'default'

/** The panel's workspace id shape; the same regex its own schema enforces. */
export const WORKSPACE_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/

export function isWorkspaceId(value: unknown): value is string {
  return typeof value === 'string' && WORKSPACE_ID_PATTERN.test(value)
}

/**
 * A plain object, and nothing else: not `null`, and not an array.
 *
 * This is the shape every untyped boundary here narrows to, and it lived as **seven**
 * private copies (`isRecord`, `isRecordValue`, `isPlainObject`, `isBootAttempt`) across
 * both halves before this one. They agreed except for `client/api.ts`, which accepted an
 * array — see the note there for why that difference is unobservable rather than a bug.
 *
 * The `!Array.isArray` is the load-bearing half: `typeof [] === 'object'` is true, so
 * without it an array reads as a record and `for (const [key, value] of Object.entries(…))`
 * silently yields its *indices*.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export interface SettingsPatch {
  autostart?: Partial<PluginSettings['autostart']>
  manageDsh?: boolean
  entries?: PluginSettings['entries']
  panel?: Partial<PluginSettings['panel']>
  authNotice?: boolean
  reclaimToken?: boolean
  dshSkill?: boolean
  instancesNotice?: boolean
  autostartWithDsh?: boolean
  uiStyle?: UiStyle
  agentTools?: Partial<PluginSettings['agentTools']>
  cli?: Partial<PluginSettings['cli']>
}

/**
 * A state root to act on instead of the panel this plugin manages. Only a panel
 * discovery reports is accepted, and only on the endpoints {@link FOREIGN_MECHANISMS}
 * lists.
 */
export interface ForeignTarget {
  /** A discovered panel's `--home`; omitted means the panel this plugin manages. */
  home?: string
  /**
   * Which workspace inside that panel to act on; omitted means the plugin's own
   * managed workspace (another panel: its default one). Every workspace the panel
   * serves is reachable, not only the managed one.
   */
  workspace?: string
  /**
   * How to reach it; omitted means the endpoint's first mechanism. Only a value
   * {@link FOREIGN_MECHANISMS} lists for that endpoint is accepted.
   */
  via?: ForeignMechanism
}

/**
 * How this plugin can act on a panel it does not manage.
 *
 * `file` edits that panel's workspace config file, `cli` runs the home-hosted
 * CLI against its state root, and `api` enrols a token for it and drives its own
 * HTTP API — the only way to reach some operations, and the only one that gives
 * live status.
 */
export type ForeignMechanism = 'file' | 'cli' | 'api'

/**
 * Which ways each endpoint has to reach another panel, least invasive first (the
 * first entry is the default when a caller names no mechanism). A config edit
 * needs no credential, the CLI needs none either, and `api` mints one.
 *
 * Anything absent here is about this machine or about the managed panel itself
 * and is never aimed elsewhere.
 */
export const FOREIGN_MECHANISMS: Partial<Record<RpcEndpoint, readonly ForeignMechanism[]>> = {
  'workspaces.list': ['file'],
  'servers.list': ['file', 'api'],
  'servers.create': ['file', 'api'],
  'servers.update': ['file', 'api'],
  'servers.delete': ['file', 'api'],
  'servers.start': ['cli', 'api'],
  'servers.stop': ['cli', 'api'],
  'servers.restart': ['cli', 'api'],
  'ui.manage': ['cli'],
}

export interface EndpointPayloads {
  /** `refresh` bypasses the short panel-inventory cache; status is live either way. */
  'status': { refresh?: boolean }
  'servers.list': ForeignTarget
  'servers.get': ForeignTarget & { id: string }
  'servers.create': ForeignTarget & { entry: ServerEntry }
  'servers.update': ForeignTarget & { id: string, patch: ServerEntryPatch }
  'servers.delete': ForeignTarget & { id: string }
  'servers.start': ForeignTarget & { id: string }
  'servers.stop': ForeignTarget & { id: string }
  'servers.restart': ForeignTarget & { id: string, handoff?: boolean }
  'servers.freePort': ForeignTarget & { id: string }
  /** Every workspace a panel serves, with its counts. */
  'workspaces.list': { home?: string, via?: 'file' }
  'entries.apply': { intents: EntryIntent[] }
  /** Stop managing an entry: restore what it was, or remove it when we created it. */
  'entries.remove': { id: string }
  'entries.restore': { id: string }
  'boot.install': { mechanism?: BootMechanism }
  'boot.uninstall': { mechanism?: BootMechanism }
  'boot.verify': Record<string, never>
  /** Start the preferred CLI as a detached panel; refused while one already answers. */
  'panel.start': Record<string, never>
  /**
   * Stop the answering panel through its own CLI. The servers it supervises stop
   * with it, which can include the dsh this plugin is running in.
   */
  'panel.stop': Record<string, never>
  /** Stop the answering panel and start the preferred copy instead. */
  'panel.takeover': { force?: boolean }
  /**
   * Who is listening on a port, so the page can offer to free it.
   *
   * `port` defaults to the panel's control port. Read-only.
   */
  'panel.portHolders': { port?: number }
  /**
   * Stop whatever holds the port and confirm it is free.
   *
   * Destructive, and the page confirms in a popover first. This plugin's own process and the
   * panel's current supervisor are never targets: they are refused by name.
   */
  'panel.claimPort': { port?: number }
  /**
   * Mint a fresh panel API token and enrol it, replacing one the panel refuses.
   * Clearing first is what makes it work when home-hosted already holds a hash.
   */
  'panel.reclaimToken': Record<string, never>
  /**
   * Set a new panel password and return it **once**.
   *
   * The recovery path for a locked-out person: a generated first-run secret whose text is gone,
   * or a forgotten password. Runs the panel's own `set-password` with the value in the
   * environment, so nothing appears in a process list, and the panel picks it up without a
   * restart. The password is generated here rather than typed, so it cannot be a weak choice.
   */
  'panel.resetPassword': Record<string, never>
  /**
   * The panel's own console output, read from its log file. Needs no session and
   * no API token, which is the point: a panel that is up but misbehaving is
   * exactly when neither is available.
   */
  'panel.console': { lines?: number }
  /**
   * The Agent Skills folder home-hosted publishes, so a coding agent on this machine can find the
   * panel and drive it. `status` reads what is installed without writing anything; `install` and
   * `uninstall` go through the panel CLI's own `skills` command, so the copy written here is the one
   * that CLI would write and its `metadata.version` stays comparable.
   */
  'skills.manage': { action: SkillsAction }
  /** Install the pinned range as a global CLI, so the `global` preference can use it. */
  'cli.installGlobal': Record<string, never>
  /**
   * Drive the panel's own UI. `file` installs a local zip; `asset` (with optional
   * `repo`/`tag`) installs a release asset through the panel's own `ui-switch`,
   * so its download and version checking are not reimplemented here.
   */
  'ui.manage': ForeignTarget & {
    action: UiAction
    file?: string
    asset?: string
    repo?: string
    tag?: string
  }
  'settings.update': { patch: SettingsPatch }
}

export interface RpcRequest {
  v: number
  endpoint: RpcEndpoint
  payload?: unknown
}

// ---------------------------------------------------------------------------
// Server entries
// ---------------------------------------------------------------------------

/**
 * Every policy home-hosted's config schema accepts; anything else stops it booting.
 *
 * The list is the source and the type is derived from it — measured, because this pair had **no**
 * compiler guard in either direction: adding a union member alone produced 0 errors and removing
 * a policy from this list alone also produced 0. The omission is not cosmetic, since
 * `isOnPortConflict` validates against the list and the refusal at `servers.update` builds its
 * "use one of …" message from it, so a policy left out would be refused by name while the config
 * schema still accepts it.
 */
export const ON_PORT_CONFLICT_POLICIES = ['block', 'warn', 'follow', 'reclaim', 'kill'] as const

export type OnPortConflict = (typeof ON_PORT_CONFLICT_POLICIES)[number]

export function isOnPortConflict(value: unknown): value is OnPortConflict {
  return typeof value === 'string' && (ON_PORT_CONFLICT_POLICIES as readonly string[]).includes(value)
}

/** Only the fields this plugin reads or writes are typed; the rest is preserved. */
export interface ServerEntry {
  id: string
  /**
   * `null` clears it. The panel has accepted that since 0.7.21 (`serverPatchSchema` now uses
   * `labelOrNullSchema`, matching `serverSchema` and every `label ?? id` display) and `applyPatch`
   * deletes the key on `null`; `''` is a *value*, which satisfies neither the fallback nor a clear.
   */
  label?: string | null
  enabled?: boolean
  autostart?: boolean
  command?: string
  args?: string[]
  cwd?: string
  env?: Record<string, string>
  dataEnvs?: Record<string, string>
  port?: number | null
  bind?: string
  onPortConflict?: OnPortConflict
  stop?: { killPortHolders?: boolean, [key: string]: unknown }
  health?: Record<string, unknown>
  restart?: Record<string, unknown>
  [key: string]: unknown
}

export type ServerEntryPatch = Partial<ServerEntry>

/** What the plugin decides about one entry, and the keys it therefore owns. */
export interface EntryIntent {
  id: string
  /**
   * Run under home-hosted's nanny, so stopping or restarting the *panel* leaves
   * this process alive. Needs home-hosted 0.6.3.
   */
  persistent: boolean
  autostart: boolean
  onPortConflict: OnPortConflict
  stopKillPortHolders: boolean
}

export interface ServerEntryView {
  id: string
  /** The workspace it lives in: a server id is only unique inside one. */
  workspace: string
  status: string
  pid: number | null
  url: string | null
  config: ServerEntry
  /**
   * The panel stopped this entry because it could not serve, rather than someone asking.
   *
   * Both land on `stopped`, so the status alone cannot tell "switched off on purpose" (fine) from
   * "gave up on it" (a broken service). Optional: an older panel does not send it.
   */
  stoppedByPanel?: boolean
}

export interface ManagedEntryStatus {
  intent: EntryIntent
  exists: boolean
  /** True once the plugin has adopted the entry and holds a snapshot of what it was. */
  managed: boolean
  /** Owned keys whose live value differs from the intent. */
  drift: string[]
  live: ServerEntryView | null
  snapshot: ServerEntry | null
}

/** What a boot install/uninstall attempt answers with, refusal included. */
export interface BootInstallResult {
  ok: boolean
  changed: boolean
  detail: string
  commands: string[]
  needsPrivilege: boolean
  /** Present on install; an uninstall names no mechanism. */
  mechanism?: BootMechanism | null
  status: BootStatus
}

/**
 * What `boot.install` / `boot.uninstall` answer. A *successful* envelope can
 * still carry a refused attempt (`result.ok === false`), so the page reads this
 * payload rather than `envelope.ok`.
 */
export interface BootControlResult {
  result: BootInstallResult
  status: BootStatus
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

/**
 * `enrolled` — the plugin holds a token; `present` — home-hosted has one this
 * plugin does not hold; `absent` — none exists yet; `stale` — the plugin holds
 * one the panel just refused; `unknown` — the panel was not reachable to ask.
 */
export type TokenState = 'enrolled' | 'present' | 'absent' | 'stale' | 'unknown'

export interface PanelStatus {
  /** `$HHOSTED_HOME` this plugin resolved, whether or not the panel answers. */
  home: string
  reachable: boolean
  /** The port the panel's own config holds (what a restart would use). */
  configPort?: number | null
  url: string | null
  version: string | null
  pid: number | null
  /** How writes are authenticated right now. */
  writeVia: 'api' | 'file' | 'none'
  token: TokenState
  /** True when the panel was asked and accepted the token, so `token` is measured, not assumed. */
  tokenVerified?: boolean
  /**
   * The panel's **first-run password**, when it is still the generated one.
   *
   * home-hosted generates a random password on a fresh home and prints it once on the machine
   * that started it; its API answers `usingDefaultPassword: true` with `defaultPassword: null` on
   * purpose. This plugin starts the panel as a managed entry, so that printed line goes to a
   * console nobody is shown — and the person meets a login screen they cannot pass.
   *
   * Read from this machine's `.hh/.control-secrets.json`, so it needs no session and works while
   * the panel is refusing every request. Absent when there is nothing to report, which is the
   * usual case.
   */
  firstRunPassword?: FirstRunPasswordView
  detail: string
}

/**
 * What `get /api/auth/session` cannot tell a client, read from disk instead.
 *
 * `recorded` carries the text **and the account id it belongs to**. The id is not decoration: the
 * panel signs in with `{ id, secret }`, and one home can hold several credentials — this plugin
 * adds its own `dsh-home-hosted` account — so a password shown alone invites a wrong guess at
 * which account to use.
 *
 * `unrecorded` means the generated password is still in use but its text is gone (a
 * `global:secrets` restore carries the hash, not always the text), so nobody can read it back and
 * the page must not offer an empty field for it. That case gets a button that runs the panel's own
 * `account reset` (`panel.resetPassword`) instead of a command to copy.
 */
export type FirstRunPasswordView =
  | { state: 'recorded', account: string, password: string }
  | { state: 'unrecorded' }

/**
 * The panel's own console, as `panel.console` answers it.
 *
 * `error` is a real read failure — a missing log is an empty one, not an error, so
 * a panel that has just started is not reported as broken.
 */
export interface PanelConsoleResult {
  /** The live log's path, so a person can read the rest of it themselves. */
  path: string
  /** Oldest first. */
  lines: string[]
  error: string | null
}

/** Which home-hosted CLI the plugin drives, and where it came from. */
export type CliSource = 'config' | 'dependency' | 'path' | 'none'

/** One place a CLI could come from, with the version found there. */
export interface CliCandidate {
  source: 'config' | 'dependency' | 'path'
  path: string | null
  version: string | null
}

export type UiAction = 'status' | 'update' | 'revert' | 'switch'

/**
 * The three things a person wants from the agent skill. `status` reads; `install` and `uninstall`
 * change the machine, so they run the panel CLI's own `skills` command rather than reproducing its
 * directory layout here — one copy of that rule, and its `metadata.version` stays comparable.
 */
export type SkillsAction = 'status' | 'install' | 'uninstall'

/**
 * One skills root the CLI writes to, as the plugin reports it.
 *
 * `installedVersion` is the `metadata.version` the SKILL.md on disk declares, or null when it
 * declares none; comparing it with `version` is how the page says "older release" without running
 * anything that writes.
 */
export interface SkillTargetView {
  /** `agents` (~/.agents/skills), `claude` (~/.claude/skills) or `dsh` ($DSH_HOME/skills). */
  id: string
  root: string
  file: string
  installed: boolean
  installedVersion: string | null
  /** The panel home the installed skill points at; `null` when it names none. */
  installedHome: string | null
}

export interface SkillsResult {
  ok: boolean
  detail: string
  /** Linux, macOS and Windows all read the same roots; absent when the CLI could not be asked. */
  targets: SkillTargetView[]
  /** The panel CLI's own release, which is what a fresh install records. */
  version: string | null
  output?: string
}

export interface UiResult {
  ok: boolean
  detail: string
  /** The active UI, when the action reported or changed one. */
  ui?: { name: string | null, version: string | null, repo?: string | null, tag?: string | null } | null
  output?: string
}

export interface PanelControlResult {
  ok: boolean
  detail: string
  url?: string | null
  version?: string | null
}

/**
 * What the panel's own `free-port` reports (`freePortResultSchema` in the pinned release).
 *
 * `terminated`/`forced` are the pids it signalled, and `skipped` the listeners it refused to
 * touch because this panel supervises them; the page only needs whether the port came free.
 * `stopped` was declared here instead and is not a field the panel ever sends — the stub
 * answered it, so the tests confirmed a shape no real panel produces.
 */
export interface FreePortResult {
  ok?: boolean
  port?: number | null
  free?: boolean
  skipped?: number[]
  terminated?: number[]
  forced?: number[]
}

export interface CliStatus {
  /** `config` (operator override), `dependency` (the pinned copy), `path`, or none. */
  source: CliSource
  path: string | null
  version: string | null
  /** The range the plugin ships in its own dependencies. */
  expectedRange: string
  /** False when the resolved CLI is older than the oldest release this plugin supports. */
  supported: boolean
  /** The stable launcher a boot entry runs instead of a moving node_modules path. */
  launcherPath?: string | null
  /** What the launcher answers right now, as the boot entry would invoke it. */
  launcherVersion?: string | null
  /** Which copy the plugin prefers. */
  prefer?: 'pinned' | 'global'
  /** The plugin's own copy, when it resolves. */
  dependency?: CliCandidate | null
  /** The global install on PATH, when there is one. */
  global?: CliCandidate | null
  detail: string
}

// ---------------------------------------------------------------------------
// Panels on this machine
// ---------------------------------------------------------------------------

/**
 * `home-hosted` is not one panel per machine: a person can install it per
 * project, or run several panels from one install with different `--home`
 * roots. The plugin drives exactly one of them — the root it resolved.
 */
export type InstanceSource = 'managed' | 'env' | 'sibling' | 'configured'

/** One home-hosted panel: its state root, and the facts readable from it. */
export interface InstanceView {
  /** The state root itself: what `--home` / `$HHOSTED_HOME` names. */
  home: string
  /**
   * The panel this plugin drives. Every tool call targets it unless the call
   * names another panel, and the plugin never writes to another one.
   */
  managed: boolean
  /** This dsh process runs as one of this panel's entries (`HHOSTED_SERVER_ID`). */
  hosting: boolean
  url: string | null
  port: number | null
  pid: number | null
  version: string | null
  /** A `run.json` whose pid is still alive. */
  running: boolean
  projectDir: string | null
  /** Entries in that panel's default workspace; `null` when it is unreadable. */
  servers: number | null
  /** How discovery found this root. */
  source: InstanceSource
}

// ---------------------------------------------------------------------------
// Boot autostart
// ---------------------------------------------------------------------------

/**
 * Every boot mechanism, as one list.
 *
 * The list is the source and the type is derived from it, rather than two declarations that have to
 * be kept in step. Written the other way round — a hand-written union plus a list annotated with it —
 * the annotation only forces each *entry* to be valid; a union member **missing** from the list
 * compiles silently, and then a valid mechanism is refused by the validator and left out of the
 * agent tool's `enum`.
 *
 * Three consumers read this: the settings validator, the refusal that names what *would* be
 * accepted, and the tool schema.
 */
export const BOOT_MECHANISM_NAMES = [
  'systemd-user',
  'systemd-system',
  'xdg-autostart',
  'launchd-agent',
  'launchd-daemon',
  'windows-run',
  'windows-task',
  'windows-boot',
  'container',
  'unsupported',
] as const

export type BootMechanism = (typeof BOOT_MECHANISM_NAMES)[number]

/** Whether an unknown value names a boot mechanism; the settings file's `auto` is not one. */
export function isBootMechanismName(value: unknown): value is BootMechanism {
  return typeof value === 'string' && (BOOT_MECHANISM_NAMES as readonly string[]).includes(value)
}

export type BootState =
  | 'not-installed'
  | 'installed-disabled'
  | 'enabled-running'
  | 'enabled-failing'
  | 'unsupported'

export interface BootCandidate {
  mechanism: BootMechanism
  available: boolean
  /** Starts before an interactive login. */
  bootCapable: boolean
  /** This process can drive it without an elevation prompt. */
  privileged: boolean
  reason: string
}

export interface BootStatus {
  platform: 'linux' | 'darwin' | 'win32' | 'other'
  mechanism: BootMechanism | null
  recommended: BootMechanism | null
  state: BootState
  bootCapable: boolean
  privileged: boolean
  unitPath: string | null
  /** Exact commands a person can run when this process cannot elevate. */
  commands: string[]
  detail: string
  candidates: BootCandidate[]
}

// ---------------------------------------------------------------------------
// Plugin settings (UI-managed, persisted outside the Cordis config)
// ---------------------------------------------------------------------------

/**
 * The agent tools: two thin gates. `cli` runs a home-hosted CLI command against the managed panel,
 * `api` calls its HTTP API with this plugin's token. What to run comes from the home-hosted skill the
 * plugin installs for dsh; the tools only decide whether to ask first, and run it.
 */
export const AGENT_TOOL_NAMES = ['cli', 'api'] as const

export type AgentToolName = (typeof AGENT_TOOL_NAMES)[number]

/**
 * What a call changes, which is what a person auto-approves. A read never asks. Ticking a class
 * says "do not ask me before this kind of change"; a call on another panel, or one that would stop
 * the session's own harness, still asks.
 *
 * - `lifecycle`: start, stop, restart, free a port, deploy, run or stop a job;
 * - `config`: declare, change or remove servers and jobs, their secrets, imports and migrations;
 * - `maintenance`: the panel itself — its UI, backups, accounts and tokens, skills, settings.
 */
export const APPROVAL_CLASSES = ['lifecycle', 'config', 'maintenance'] as const

export type ApprovalClass = (typeof APPROVAL_CLASSES)[number]

/** The shape this release writes; a file without it was written by 0.1.x. */
export const SETTINGS_VERSION = 4

export type UiStyle = 'detailed' | 'compact'

export interface PluginSettings {
  version: number
  autostart: {
    enabled: boolean
    /** `auto` picks the best available mechanism; an explicit one is honoured only when available. */
    mechanism: 'auto' | BootMechanism
    /** The last install/uninstall attempt, kept so a failure survives a reload. */
    lastAttempt?: BootAttempt
  }
  /** Manage the running harness as a home-hosted entry. */
  manageDsh: boolean
  entries: EntryIntent[]
  /**
   * `enabled` is the one master switch: off keeps every tool out of the model's context, for a
   * person who wants the tokens back. There is no per-tool removal — the tools are small, and a
   * tool that is absent cannot be discovered.
   *
   * `autoApprove` names the mutating tools that run **without** asking. Everything else asks, and a
   * read-only tool never asks at all. The default is empty: a fresh install, and an upgrade, ask
   * before anything on this machine changes.
   */
  agentTools: {
    enabled: boolean
    autoApprove: ApprovalClass[]
  }
  panel: {
    /** Port the panel should listen on; `null` keeps whatever the config holds. */
    port: number | null
    /**
     * The panel's state root (`--home`); `null` picks it automatically (this instance's own root, or
     * an established `~/.home-hosted`). `$HHOSTED_HOME` still wins. A change reloads the plugin.
     */
    home: string | null
  }
  /**
   * Install the home-hosted agent skill into dsh's own skills root (`$DSH_HOME/skills`) when the
   * plugin starts, so a dsh session knows how to drive the panel. On by default; other agents get
   * it only from the page's explicit install.
   */
  dshSkill: boolean
  /** Point dsh web's sign-in page at the panel log that holds the tokenised URL. */
  authNotice: boolean
  /**
   * When the panel refuses the plugin's API token, re-enrol one on the spot
   * instead of failing the call. On by default: a token that went stale (someone
   * cleared it, or minted their own) should not keep an agent tool from working.
   */
  reclaimToken: boolean
  /**
   * Tell the agent how many home-hosted panels exist on this machine, and ask
   * the user which one to act on when there is more than one. On by default: a
   * plugin that owns one panel must not look like the only one there is.
   */
  instancesNotice: boolean
  /**
   * Start the panel when dsh starts, if it is not already answering. On by default.
   *
   * This is **not** {@link PluginSettings.autostart}: that installs a machine-level boot
   * entry so the panel survives a reboot whether or not dsh runs. This one covers the case
   * a person actually hits — they opened dsh and the panel was down — which previously
   * meant clicking Start, or configuring system autostart for a panel they only drive
   * through dsh.
   *
   * Off is a real choice, not an edge case: someone who keeps the panel down on purpose
   * must be able to say so once and have it stick.
   */
  autostartWithDsh: boolean
  /** `detailed` shows cards and open disclosures; `compact` folds both away. */
  uiStyle: UiStyle
  cli: {
    /** `pinned` runs the copy this plugin ships; `global` runs the one on PATH. */
    prefer: 'pinned' | 'global'
  }
}

export interface BootAttempt {
  ok: boolean
  /** `install` or `uninstall`. */
  action: 'install' | 'uninstall'
  mechanism: BootMechanism | null
  detail: string
  /** The exact commands a person can run when the attempt needed privilege. */
  commands: string[]
  at: number
}

export const DEFAULT_SETTINGS: PluginSettings = {
  version: SETTINGS_VERSION,
  autostart: { enabled: false, mechanism: 'auto' },
  manageDsh: false,
  entries: [],
  // Every tool on by default; the session's own permission mode is what gates them.
  agentTools: { enabled: true, autoApprove: [] },
  panel: { port: null, home: null },
  dshSkill: true,
  authNotice: true,
  reclaimToken: true,
  instancesNotice: true,
  autostartWithDsh: true,
  uiStyle: 'detailed',
  cli: { prefer: 'pinned' },
}

/** One workspace a panel serves, as the page lists them. */
export interface WorkspaceSummary {
  id: string
  label: string
  servers: number
  running: number
  /** `api` counts come from the running panel; `file` counts from its config files. */
  source: 'api' | 'file'
}

/**
 * Which dsh surface the host runs in. `desktop` is Electron's own carrier: it
 * boots its reserved profile itself, so the harness is never one of the panel's
 * server entries there. A `dsh --profile desktop` row cannot start at all — the
 * CLI refuses that profile — so this plugin refuses to manage one and says the
 * entry is web-only.
 */
export type DshSurface = 'web' | 'desktop'

export interface HomeHostedStatus {
  /** First non-internal IPv4 on the dsh host, for the Custom bind suggestion. */
  lanAddress?: string | null
  /** The entry id this plugin manages; the page must not assume "dsh". */
  defaultEntryId: string
  /** The surface this host runs in; absent from a host older than this field. */
  surface?: DshSurface
  /** The workspace this plugin manages. */
  workspace: string
  /** Every workspace the managed panel serves. */
  workspaces: WorkspaceSummary[]
  /**
   * The managed root still uses the pre-0.7 layout. Nothing can be written to it
   * until it is moved, so the page offers the one step that fixes it.
   */
  legacyRoot?: boolean
  panel: PanelStatus
  /** The panel root this plugin instance drives, so a second install is visible. */
  panelRoot?: string
  /** How that root was chosen; `legacy` means an existing `~/.home-hosted` panel was adopted. */
  panelRootSource?: 'env' | 'setting' | 'legacy' | 'instance'
  /** The OS boot artifact name this state root owns. */
  bootUnitName?: string
  /** Every home-hosted panel found on this machine, the managed one first. */
  instances?: InstanceView[]
  boot: BootStatus
  entries: ManagedEntryStatus[]
  servers: ServerEntryView[]
  settings: PluginSettings
  /** The CLI the plugin drives; absent only from a host older than this field. */
  cli?: CliStatus
  /**
   * What the automatic start-with-dsh attempt did, once it has run.
   *
   * Absent until the attempt happens; `null` on a surface that never runs it. It is reported
   * rather than re-run on every status read — the page must be able to say "the panel was
   * started for you" without starting anything.
   */
  startupStart?: string | null
  /** Set when the panel could not be reached, so the UI can show a degraded page. */
  lastError: string | null
}
