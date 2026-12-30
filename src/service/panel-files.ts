/**
 * A panel's entries and workspaces as its files hold them: what is left when its API cannot be used,
 * and the least invasive way to reach a panel this plugin does not manage.
 */
import type { ServerEntry, ServerEntryPatch, ServerEntryView, WorkspaceSummary } from '../shared/contracts.js'
import { findEntry, patchEntry, readConfig, removeEntry as removeConfigEntry, upsertEntry, writeConfig } from '../home-hosted/config-file.js'
import { defaultWorkspace, migrationRefusal, readWorkspaces, serversFile } from '../home-hosted/layout.js'
import type { ConfigReadResult, RawConfig } from '../home-hosted/config-file.js'
import { PanelClient } from '../home-hosted/panel.js'
import { HomeHostedError } from './error.js'
import { managedWorkspace, writtenBy } from './facts.js'

export function foreignView(entry: ServerEntry, workspace: string): ServerEntryView {
  return { id: entry.id, workspace, status: 'unknown', pid: null, url: null, config: entry }
}

/**
 * Another panel's own entries. Its managed workspace is not knowable from here,
 * so its default one is read and written.
 */
export function readForeignConfig(home: string, workspace: string = defaultWorkspace(home)): RawConfig {
  const read = readConfig(home, workspace)
  if (read.error !== null || read.raw === null)
    throw new HomeHostedError(read.error ?? `no servers config in ${home}`, 'CONFIG_UNREADABLE')
  return read.raw
}

/**
 * Every workspace a panel serves, with counts. The running panel answers with
 * live numbers; otherwise the registry plus each workspace's config file is
 * enough to name them and count their entries.
 */
export async function workspaceSummaries(home: string, client: PanelClient | null, { managedCount, foreign }: { managedCount?: number, foreign?: boolean } = {}): Promise<WorkspaceSummary[]> {
  try {
    if (client !== null) {
      const live = await client.listWorkspaces()
      return live.map(entry => ({ id: entry.id, label: entry.label, servers: entry.serverCount, running: entry.runningCount, incomplete: entry.configError ? true : undefined, source: 'api' as const }))
    }
  }
  catch {
    // The files remain the best available truth.
  }
  const registry = readWorkspaces(home)
  if (foreign) {
    const error = migrationRefusal(home) ?? registry.error
    if (error)
      throw new HomeHostedError(error, 'CONFIG_UNREADABLE')
  }
  return registry.workspaces.map(entry => ({
    id: entry.id,
    label: entry.label,
    servers: managedCount !== undefined && entry.id === managedWorkspace()
      ? managedCount
      : ((foreign ? readForeignConfig(home, entry.id) : readConfig(home, entry.id).raw)?.servers ?? []).length,
    running: 0,
    source: 'file',
  }))
}

/** Another panel's entries as its config holds them: live status needs its API token. */
export function listForeign(home: string, workspace: string = defaultWorkspace(home)): ServerEntryView[] {
  return (readForeignConfig(home, workspace).servers ?? []).map(entry => foreignView(entry, workspace))
}

/**
 * A workspace's entries read from disk, for when no panel client is available.
 * The page shows them with `status: 'unknown'`, which is the truth: nothing is
 * supervising them from this process's point of view.
 */
export function fileServers(home: string, workspace: string): { servers: ServerEntryView[], file: ConfigReadResult } {
  const read = readConfig(home, workspace)
  return {
    servers: (read.raw?.servers ?? []).map(entry => foreignView(entry, workspace)),
    file: read,
  }
}

export function createForeign(home: string, entry: ServerEntry, workspace: string = defaultWorkspace(home)): ServerEntryView {
  const raw = readForeignConfig(home, workspace)
  if (findEntry(raw, entry.id) !== null)
    throw new HomeHostedError(`"${entry.id}" already exists in ${serversFile(home, workspace)}`, 'DUPLICATE_SERVER')
  // The same two-phase add the managed path uses: that panel's watcher starts a
  // newly added `autostart` entry at once, while a changed definition is only
  // applied at that entry's next start.
  writeConfig(home, upsertEntry(raw, { ...entry, autostart: false }), writtenBy(home), workspace)
  const added = readForeignConfig(home, workspace)
  writeConfig(home, patchEntry(added, entry.id, { autostart: entry.autostart === true }), writtenBy(home), workspace)
  return writtenForeignEntry(home, entry.id, workspace)
}

export function updateForeign(home: string, id: string, patch: ServerEntryPatch, workspace: string = defaultWorkspace(home)): ServerEntryView {
  const raw = readForeignConfig(home, workspace)
  if (findEntry(raw, id) === null)
    throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, 'UNKNOWN_SERVER')
  // A patch never renames: the id is the key it was found by.
  const next = patchEntry(raw, id, { ...patch, id })
  writeConfig(home, next, writtenBy(home), workspace)
  return writtenForeignEntry(home, id, workspace)
}

/** What a write actually left on disk, never what it was asked to write. */
export function writtenForeignEntry(home: string, id: string, workspace: string = defaultWorkspace(home)): ServerEntryView {
  const entry = findEntry(readForeignConfig(home, workspace), id)
  if (entry === null)
    throw new HomeHostedError(`the write to ${serversFile(home, workspace)} did not take`, 'FOREIGN_WRITE_LOST')
  return foreignView(entry, workspace)
}

export function deleteForeign(home: string, id: string, workspace: string = defaultWorkspace(home)): { id: string, home: string, via: 'file' } {
  const raw = readForeignConfig(home, workspace)
  if (findEntry(raw, id) === null)
    throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, 'UNKNOWN_SERVER')
  writeConfig(home, removeConfigEntry(raw, id), writtenBy(home), workspace)
  return { id, home, via: 'file' }
}
