import type { DshSurface } from '../shared/contracts.js'

/**
 * Linux dsh loads its flock binding on the first session write. node-addon-system
 * 0.1.2 reads report.header.glibcVersionRuntime, which otherwise synchronously
 * reverse-resolves open sockets on the main thread. Remove once upstream avoids
 * network lookups. Scope the change to this host, never its child processes.
 */
export function excludeReportNetwork(
  platform: NodeJS.Platform,
  surface: DshSurface,
  report: { excludeNetwork?: boolean } | undefined,
): () => void {
  if (platform !== 'linux' || surface !== 'web' || report?.excludeNetwork !== false)
    return () => {}
  report.excludeNetwork = true
  return () => { report.excludeNetwork = false }
}
