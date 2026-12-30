import { compareVersions, EXPECTED_RANGE, MIN_SUPPORTED_VERSION } from './resolve.js'
import type { CliSource } from '../shared/contracts.js'
import { isRecord } from '../shared/contracts.js'

export interface StatusQuery {
  workspace?: string
  server?: string
  attention?: boolean
  offset?: number
  verifyVersion?: string
}

/** These selectors belong to the plugin. Only upgrade and verification flags are forwarded alongside --json. */
export function statusQuery(words: readonly string[]): StatusQuery | string {
  const query: StatusQuery = {}
  for (let i = 1; i < words.length; i++) {
    const flag = words[i]
    if (flag === '--verify-version') {
      const version = words[++i]
      if (!words.includes('--upgrade') || query.verifyVersion || !version || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(version))
        return 'use --upgrade --verify-version <version> once'
      query.verifyVersion = version
    }
    else if (flag?.startsWith('--verify-version='))
      return 'give --verify-version and its version as separate words'
    else if (flag === '--status' || flag?.startsWith('--status='))
      return 'filter by state with ["panels","--server","web","--workspace","default","--status","stopped"]. Replace example values with the requested target.'
    else if (flag === '--attention') query.attention = true
    else if (flag === '--workspace' || flag === '-w' || flag?.startsWith('--workspace=')) {
      const workspace = flag.startsWith('--workspace=') ? flag.slice('--workspace='.length) : words[++i]
      if (!workspace || !/^[a-z0-9][a-z0-9_-]*$/.test(workspace) || query.workspace !== undefined)
        return 'give one workspace id after --workspace'
      query.workspace = workspace
    }
    else if (flag === '--server') {
      const id = words[++i]
      if (!id || !/^[a-z0-9][a-z0-9_-]*$/.test(id) || query.server !== undefined)
        return 'give one exact server id after --server'
      query.server = id
    }
    else if (flag === '--offset') {
      const value = words[++i]
      if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || query.offset !== undefined)
        return 'give one non-negative integer after --offset'
      query.offset = Number(value)
    }
    else if (/^--(?:attention|server|offset)=/.test(flag ?? ''))
      return 'give status selectors as separate words'
  }
  return query
}

function meetsMinimum(version: unknown): boolean | null {
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(version))
    return null
  return compareVersions(version.split('+')[0]!, MIN_SUPPORTED_VERSION) >= 0
}

export function upgradeReport(document: unknown, source: CliSource | undefined, managed: boolean) {
  if (!isRecord(document)) return document
  const guidance = !managed
    ? 'Use the target panel’s own installer and launcher. The DSH CLI may differ.'
    : source === 'dependency'
      ? 'Update the plugin dependency through DSH. Check the boot launcher before restarting.'
      : source === 'config'
        ? 'Check the configured homeHostedCommand and its installer before restarting.'
        : source === 'path'
          ? 'Check which installer owns the CLI on PATH before restarting.'
          : 'Identify the installer and launcher before changing versions.'
  const plugin = {
    target: managed ? 'managed' : 'external',
    cliSource: source ?? 'unknown',
    dependencyRange: EXPECTED_RANGE,
    minimum: MIN_SUPPORTED_VERSION,
    cliMeetsMinimum: meetsMinimum(document.cliVersion),
    panelMeetsMinimum: meetsMinimum(document.panelVersion),
    guidance,
  }
  if (typeof document.comparison !== 'string')
    return { plugin, inventoryAvailable: false, error: 'The selected CLI did not return an upgrade report.' }
  return { ...document, plugin }
}

/** Only pass account-filtered rows here. Counts and offsets are relative to that view. */
export function statusPage(document: unknown, query: StatusQuery, budget: number, encode: (value: unknown) => string): unknown {
  if (!isRecord(document)) return { inventoryAvailable: false, error: 'Invalid status response' }
  const { cliVersion, panelVersion, comparison, inventoryAvailable, update, running, answering, panelHealth, verification, plugin, error } = document
  const summary = { cliVersion, panelVersion, comparison, inventoryAvailable, update, running, answering, panelHealth, verification, plugin, error }
  const focused = Object.keys(query).length > 0
  if (!focused && (!Array.isArray(document.entries) || document.entries.length * 3 < budget) && encode(document).length <= budget) return document
  if (!Array.isArray(document.entries))
    return { ...summary, inventoryAvailable: false }

  const matches = (row: unknown) => isRecord(row)
    && (query.workspace === undefined || row.workspaceId === query.workspace)
    && (query.server === undefined || row.id === query.server)
  const entries = document.entries.filter(row => matches(row) && (!query.attention || row.attention === true))
  const problems = Array.isArray(document.problems) ? document.problems.filter(matches) : undefined
  const total = entries.length + (problems?.length ?? 0)
  const offset = query.offset ?? 0
  const page = (end: number) => ({
    ...summary,
    limitedToWorkspaces: document.limitedToWorkspaces,
    offset,
    total,
    nextOffset: end < total ? end : null,
    entries: entries.slice(offset, end),
    problems: problems?.slice(Math.max(0, offset - entries.length), Math.max(0, end - entries.length)),
  })
  const rowAt = (index: number) => index < entries.length ? entries[index] : problems?.[index - entries.length]
  // Reserve the widest continuation value. Count at most one comma per row.
  let remaining = budget - encode({ ...page(offset), nextOffset: Math.max(1000, total) }).length
  let end = offset
  while (end < total) {
    remaining -= encode(rowAt(end)).length + 1
    if (remaining < 0) break
    end++
  }
  if (end === offset && offset < total) {
    const row = rowAt(offset)
    return { ...page(offset), nextOffset: offset + 1 < total ? offset + 1 : null, oversized: { workspaceId: row.workspaceId, id: row.id, status: row.status, kind: row.kind } }
  }
  return page(end)
}
