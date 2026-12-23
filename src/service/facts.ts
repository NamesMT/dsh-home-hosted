/** Small facts about one panel root, read afresh from disk or the environment. */
import process from 'node:process'
import { readGlobalSettings } from '../home-hosted/config-file.js'
import { DEFAULT_WORKSPACE } from '../home-hosted/layout.js'
import { readRuntime } from '../home-hosted/runtime.js'

export const ENTRY_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/

/**
 * The workspace this plugin manages (reconcile, the harness entry, snapshots): the panel's own
 * default. Every other workspace is still reachable per call.
 */
export function managedWorkspace(): string {
  return DEFAULT_WORKSPACE
}

/** The entry id this very process was started as, when the panel supervises us. */
export function selfEntryId(): string | null {
  const id = process.env.HHOSTED_SERVER_ID
  return id !== undefined && id.length > 0 ? id : null
}

/** What the config's `meta.writtenBy` names: the panel release when we can read it. */
export function writtenBy(home: string): string {
  return readRuntime(home)?.version ?? 'dsh-home-hosted'
}

/** The port the panel's settings hold, without touching a running panel. */
export function configuredPort(home: string): number | null {
  const control = readGlobalSettings(home).raw?.control as { port?: unknown } | undefined
  return typeof control?.port === 'number' ? control.port : null
}
