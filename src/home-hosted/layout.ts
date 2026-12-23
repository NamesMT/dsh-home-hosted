/**
 * Where a panel keeps its state on home-hosted 0.8+.
 *
 * Everything lives under `<root>/.hh`: the global files at the top, one directory per workspace.
 * A pre-0.7 root is only recognised (`isLegacyRoot`), never read or written.
 */
import fs from 'node:fs'
import path from 'node:path'
import { DEFAULT_WORKSPACE, isRecord, isWorkspaceId } from '../shared/contracts.js'
import { readStateFile } from '../util/fsx.js'

export { DEFAULT_WORKSPACE }

export const HH_DIR = '.hh'

export function hhDir(home: string): string {
  return path.join(home, HH_DIR)
}

export function globalSettingsFile(home: string): string {
  return path.join(hhDir(home), 'settings.json')
}

export function workspacesFile(home: string): string {
  return path.join(hhDir(home), 'workspaces.json')
}

/** The panel-wide secrets (password hash, API token hash), 0600. */
export function secretsFile(home: string): string {
  return path.join(hhDir(home), '.control-secrets.json')
}

/** The shared account's `<id>:<secret>`, which `account shared` writes 0600. */
export function sharedCredentialFile(home: string): string {
  return path.join(hhDir(home), '.shared-credential')
}

/** The live daemon's identity: pid, url, token. */
export function runFile(home: string): string {
  return path.join(hhDir(home), 'run.json')
}

/**
 * The record the panel writes for an installed UI: name, version, repo, tag.
 *
 * Under `.hh`, with every other release's state — the panel owns it via `uiDir`
 * (`helpers/paths.ts`), and `UiService.directory` is `dataRoot/.ui` with `dataRoot` set to
 * `hhDir`. Reading `<root>/.ui` found nothing, so a custom UI reported as the stock one.
 */
export function installedUiRecordFile(home: string): string {
  return path.join(hhDir(home), '.ui', 'ui.json')
}

/**
 * One workspace's directory under the state root.
 *
 * The id is asserted here because this is the **single** place it becomes a path segment, and
 * that is what makes the two entry points agree: `callWorkspace` validates an id arriving over
 * the RPC, while a foreign panel's id arrives from a `workspaces.json` read off disk. Guarding
 * only the first left the second able to name `../../etc`. The panel's own schema is
 * `^[a-z0-9][a-z0-9_-]*$`, so nothing legitimate is refused.
 */
export function workspaceDir(home: string, workspace: string): string {
  if (!isWorkspaceId(workspace))
    throw new Error(`workspace id ${JSON.stringify(workspace)} must match ^[a-z0-9][a-z0-9_-]*$`)
  return path.join(hhDir(home), workspace)
}

export function serversFile(home: string, workspace: string): string {
  return path.join(workspaceDir(home, workspace), 'servers.config.json')
}

export function workspaceSettingsFile(home: string, workspace: string): string {
  return path.join(workspaceDir(home, workspace), 'settings.json')
}

export function workspaceSecretsFile(home: string, workspace: string): string {
  return path.join(workspaceDir(home, workspace), '.secrets.json')
}

export function workspaceLogsDir(home: string, workspace: string): string {
  return path.join(workspaceDir(home, workspace), '.logs')
}

export function workspaceStateDir(home: string, workspace: string): string {
  return path.join(workspaceDir(home, workspace), '.state')
}

export interface WorkspaceEntry {
  id: string
  label: string
}

export interface WorkspacesRead {
  workspaces: WorkspaceEntry[]
  error: string | null
}


/** The registry `.hh/workspaces.json` holds; an empty list is "not started yet". */
export function readWorkspaces(home: string): WorkspacesRead {
  const file = workspacesFile(home)
  if (!fs.existsSync(file))
    return { workspaces: [], error: null }
  let parsed: unknown
  try {
    // Through the BOM-tolerant reader: the panel writes this file, but a person may hand-edit
    // it, and a Windows editor's BOM would otherwise report their registry as unparseable.
    const text = readStateFile(file)
    if (text === null)
      throw new Error('unreadable')
    parsed = JSON.parse(text)
  }
  catch {
    return { workspaces: [], error: `${path.relative(home, file)} could not be parsed` }
  }
  const list = isRecord(parsed) && Array.isArray(parsed.workspaces) ? parsed.workspaces : null
  if (list === null)
    return { workspaces: [], error: `${path.relative(home, file)} has no workspaces list` }
  const workspaces: WorkspaceEntry[] = []
  for (const entry of list) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || entry.id.length === 0)
      return { workspaces: [], error: `${path.relative(home, file)} has an entry without an id` }
    // An id becomes a **path segment** (`workspaceDir` joins it under `.hh/`), so it has to be
    // the shape the panel itself writes — a registry is a file on disk, and one edited by hand
    // or written by something else could otherwise name `../../etc` and send a later write
    // outside the state root.
    if (!isWorkspaceId(entry.id))
      return { workspaces: [], error: `${path.relative(home, file)} has an id that is not a valid workspace id (${JSON.stringify(entry.id)})` }
    workspaces.push({ id: entry.id, label: typeof entry.label === 'string' && entry.label.length > 0 ? entry.label : entry.id })
  }
  return { workspaces, error: null }
}

/** The workspace to act on when the caller names none: `default` when it exists. */
export function defaultWorkspace(home: string): string {
  const { workspaces } = readWorkspaces(home)
  return workspaces.find(entry => entry.id === DEFAULT_WORKSPACE)?.id ?? workspaces[0]?.id ?? DEFAULT_WORKSPACE
}

/** Whether the root has been started on 0.7: it has a registry or panel settings. */
export function isHhRoot(home: string): boolean {
  return fs.existsSync(workspacesFile(home)) || fs.existsSync(globalSettingsFile(home))
}

/**
 * A pre-0.7 root: state at the top level and no `.hh` yet.
 *
 * Recognised so a read reports the root rather than an empty panel, and a write says what to do
 * instead of creating `.hh/` files nothing would boot.
 */
export function isLegacyRoot(home: string): boolean {
  if (isHhRoot(home))
    return false
  return ['servers.config.json', '.control-secrets.json', 'run.json', '.state']
    .some(name => fs.existsSync(path.join(home, name)))
}

/** The refusal a read or write of a not-yet-migrated root gets, or null when it is safe. */
export function migrationRefusal(home: string): string | null {
  if (!isLegacyRoot(home))
    return null
  return `${home} still uses the pre-0.7 layout (state at the top level), which home-hosted 0.8 no longer relocates. Install the latest 0.7.x once — its first run moves that state into .hh/ — then start this release.`
}
