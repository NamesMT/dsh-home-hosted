/**
 * The config schema the pinned panel reads and writes.
 *
 * This plugin writes workspace config files directly whenever the panel does not answer, and a
 * file it **creates** has to carry a `meta.schema` stamp. The panel refuses to boot a file stamped
 * above what it understands, and one with no stamp, which reads as the *oldest* shape.
 *
 * The number is read from the pinned release's own shipped source, since a copied constant goes
 * stale at the next bump. Nothing here lifts a config: that stays the panel's own `migrate`.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pinnedManifestPath } from './resolve.js'

let cached: { schema: number | null } | null = null

/** The pinned panel's `CONFIG_SCHEMA`, or null when it cannot be read. */
export function panelConfigSchema(): number | null {
  if (cached === null)
    cached = { schema: readConfigSchemaFrom(pinnedManifestPath()) }
  return cached.schema
}

/** Drop the memo, for a test that points the pinned manifest elsewhere. */
export function resetPanelConfigSchema(): void {
  cached = null
}

/**
 * `CONFIG_SCHEMA` as one package manifest's shipped sourcemap declares it.
 *
 * Null is "unknown", never a guess: a caller that cannot name the schema must not stamp one and
 * must not write a file the panel would refuse. Exported with the manifest as a parameter so a
 * test can prove this **reads** the release instead of returning a constant.
 */
export function readConfigSchemaFrom(manifestPath: string | null): number | null {
  if (manifestPath === null)
    return null
  for (const mapPath of publishedSourcemaps(path.dirname(manifestPath))) {
    let map: { sourcesContent?: Array<string | null> }
    try {
      map = JSON.parse(fs.readFileSync(mapPath, 'utf8')) as { sourcesContent?: Array<string | null> }
    }
    catch {
      continue
    }
    for (const text of map.sourcesContent ?? []) {
      if (typeof text !== 'string' || !text.includes('export const CONFIG_SCHEMA'))
        continue
      const match = /export const CONFIG_SCHEMA = (\d+)/.exec(text)
      if (match !== null)
        return Number.parseInt(match[1]!, 10)
    }
  }
  return null
}

/**
 * Every sourcemap the pinned release publishes, `dist/cli.js.map` first.
 *
 * Not one hard-coded path: the CLI is code-split, so `CONFIG_SCHEMA` lives in
 * `dist/chunks/parse-<hash>.js.map`, and a missed read would leave created files unstamped. The
 * entry bundle comes first so a chunk cannot win by directory order.
 */
function publishedSourcemaps(packageRoot: string): string[] {
  const dist = path.join(packageRoot, 'dist')
  const entry = path.join(dist, 'cli.js.map')
  const found: string[] = []
  const walk = (dir: string): void => {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    }
    catch {
      return
    }
    for (const item of entries) {
      const full = path.join(dir, item.name)
      if (item.isDirectory())
        walk(full)
      else if (item.name.endsWith('.js.map'))
        found.push(full)
    }
  }
  walk(dist)
  return found.sort((a, b) => (a === entry ? -1 : b === entry ? 1 : a.length - b.length))
}
