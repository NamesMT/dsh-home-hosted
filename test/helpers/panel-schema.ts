/**
 * The panel's own `serverSchema`, read from the pinned dependency.
 *
 * The dependency ships its sourcemaps with `sourcesContent`, so the parity guards compare against
 * the *published* schema of the version actually pinned, never a hand-copied list.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Absolute path to the pinned panel's published `dist` directory. */
export function panelDistPath(): string {
  const here = path.dirname(fileURLToPath(import.meta.url))
  // test/helpers → the package root is two levels up.
  return path.resolve(here, '..', '..', 'node_modules', 'home-hosted', 'dist')
}

/**
 * Every sourcemap the pinned panel publishes, outermost first.
 *
 * Discovered, because the CLI is code-split and the schemas live in a content-hashed chunk
 * (`dist/chunks/contracts-<hash>.js.map`).
 */
export function panelSchemaMaps(): string[] {
  const root = panelDistPath()
  const found: string[] = []
  const walk = (dir: string): void => {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    }
    catch {
      return
    }
    // `cli.js.map` first: it is the entry bundle, and a chunk that also carries a name must not
    // silently win when both exist.
    const maps = entries.filter(entry => entry.isFile() && entry.name.endsWith('.js.map')).map(entry => path.join(dir, entry.name)).sort((a, b) => a.length - b.length)
    found.push(...maps)
    for (const entry of entries) {
      if (entry.isDirectory())
        walk(path.join(dir, entry.name))
    }
  }
  walk(root)
  return found
}

/** The published source that declares something `matches`, or null when none does. */
export function panelSourceContaining(matches: (text: string) => boolean): { source: string, file: string } | null {
  for (const file of panelSchemaMaps()) {
    let map: { sourcesContent?: Array<string | null> }
    try {
      map = JSON.parse(fs.readFileSync(file, 'utf8')) as { sourcesContent?: Array<string | null> }
    }
    catch {
      continue
    }
    for (const text of map.sourcesContent ?? []) {
      if (typeof text === 'string' && matches(text))
        return { source: text, file }
    }
  }
  return null
}

/** Every field name the panel's `serverSchema` declares, in source order. */
export function panelEntryFields(): string[] {
  const found = panelSourceContaining(text => text.includes('export const serverSchema'))
  if (found === null)
    throw new Error(`the pinned panel's schema was not found in any sourcemap under ${panelDistPath()}`)
  const source = found.source
  // Lazy and eager spellings are both accepted; a miss throws.
  const declarations = ['export const serverSchema = lazy(() => type({', 'export const serverSchema = type({']
  const start = declarations.map(declaration => source.indexOf(declaration)).find(at => at !== -1)
  if (start === undefined)
    throw new Error(`the pinned panel\'s serverSchema declaration was not found in ${found.file}`)
  // The declaration ends at its own `onUndeclaredKey('reject')`; a bare `}))` would match an inner
  // `type(` call and cut the list short.
  const end = source.indexOf(".onUndeclaredKey('reject')", start)
  if (end === -1)
    throw new Error(`the pinned panel\'s serverSchema has no onUndeclaredKey marker in ${found.file}`)
  const block = source.slice(start, end)
  const fields = [...block.matchAll(/^ {2}([a-zA-Z]+):/gm)].map(match => match[1]!)
  // A regex that matched nothing would make every caller's assertion vacuous.
  if (fields.length <= 20)
    throw new Error(`expected the panel's server schema, found ${fields.length} fields`)
  return fields
}

/**
 * The port-conflict policies the pinned panel's own schema enumerates.
 *
 * `ON_PORT_CONFLICT_POLICIES` is a **copy** of this list. With a member missing from the copy, the
 * settings and snapshot readers silently replace that policy with the default.
 */
export function panelPortConflictPolicies(): string[] {
  const found = panelSourceContaining(text => text.includes('onPortConflictSchema = lazy(() => type.enumerated') || text.includes('onPortConflictSchema = type.enumerated'))
  if (found === null)
    throw new Error(`the pinned panel's policy enum was not found in any sourcemap under ${panelDistPath()}`)
  const normalized = found.source.replace(/\r\n/g, '\n')
  const anchors = ['onPortConflictSchema = lazy(() => type.enumerated', 'onPortConflictSchema = type.enumerated']
  const anchor = anchors.find(candidate => normalized.includes(candidate))
  if (anchor === undefined)
    throw new Error(`the pinned panel's policy enum moved; none of ${anchors.length} spellings matched`)
  const start = normalized.indexOf(anchor)
  const end = normalized.indexOf('\n', start)
  if (end === -1)
    throw new Error('the policy enum line has no ending newline, so it cannot be sliced safely')
  const line = normalized.slice(start, end)
  const policies = [...line.matchAll(/'([a-z]+)'/g)].map(match => match[1]!)
  // A regex that matched nothing would make the caller's assertion vacuous.
  if (policies.length < 5)
    throw new Error(`expected the panel's port-conflict policies, found ${policies.length}`)
  return policies
}

/**
 * A `new Set([...])` literal from the pinned panel's own source, as data.
 *
 * The plugin **copies** the panel's merge-key sets. With a member missing, a nested group is
 * *replaced* rather than merged, so a partial write silently drops every sibling key.
 */
export function panelMergeKeys(name: 'SERVER_MERGE_KEYS' | 'CONTROL_MERGE_KEYS'): string[] {
  const found = panelSourceContaining(text => text.includes(`export const ${name} = new Set`))
  if (found === null)
    throw new Error(`the pinned panel does not declare ${name}; its patch module may have moved`)
  const source = found.source
  const match = new RegExp(`export const ${name} = new Set\\(\\[([^\\]]*)\\]`).exec(source)
  if (match === null)
    throw new Error(`could not read ${name} from the pinned panel's source`)
  const keys = match[1]!.split(',').map(part => part.trim().replace(/^'|'$/g, '')).filter(part => part.length > 0)
  if (keys.length === 0)
    throw new Error(`${name} read as empty, which would make a parity assertion vacuous`)
  return keys
}
