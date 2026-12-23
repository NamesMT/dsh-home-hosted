/**
 * The panel's first-run password, read from the root's own secrets file.
 *
 * On a fresh home, `up` generates a random secret, prints it once, and keeps the text in
 * `.hh/.control-secrets.json` (0600) until a person sets their own. This plugin starts the panel,
 * so that printed line goes to a console nobody is shown, and the panel's API withholds the text
 * on purpose. So this reads the machine-local file, as the panel's own `status` command does.
 *
 * It mirrors the panel's `initialPassword` getter, including the legacy branch: a home from before
 * 0.12 holds a hash of the shared `hh` password with **no `initial` text**, which is verified
 * against that one constant, never guessed.
 *
 * Three states, because they need different advice:
 *
 * - `recorded` — the text is on disk (a generated password, or the legacy `hh`); show it.
 * - `unrecorded` — a generated password is in use but its text is gone and it is not the
 *   legacy default. A restore of `global:secrets` does this: it carries the hash and the
 *   flag, not always the text. Nothing can read it back, so the only way in is a reset.
 * - `own` — a password the person set. Nothing to report.
 */
import { scryptSync, timingSafeEqual } from 'node:crypto'
import fs from 'node:fs'
import { secretsFile } from './layout.js'

/**
 * What the first-run password is, as this machine can report it.
 *
 * `recorded` carries the **account id** as well as the text: the panel signs in with
 * `{ id, secret }`, and a home can hold several credentials at once.
 */
export type FirstRunPassword =
  | { state: 'recorded', account: string, password: string }
  | { state: 'unrecorded' }
  | { state: 'own' }
  /** The file is missing or unreadable — a panel that never started, or a foreign root. */
  | { state: 'unknown' }

/**
 * The pre-0.12 boot password every install shared, as `src/config/secrets.ts` declares it.
 *
 * A copy, because the plugin runs against several panel releases and this constant belongs to
 * the panel's internals. It is only ever used to *verify* a stored hash, never to create one,
 * so a release that drops it makes this branch miss (returning `unrecorded`) rather than
 * authenticating with a value the panel no longer accepts.
 */
const LEGACY_DEFAULT_PASSWORD = 'hh'

/** The fields this needs from the panel's credential record, whichever shape carries it. */
interface SecretRecord {
  algo?: unknown
  salt?: unknown
  hash?: unknown
  keylen?: unknown
  cost?: unknown
  isDefault?: unknown
  initial?: unknown
  id?: unknown
}

/**
 * Does `password` hash to this record? The panel's `verifyPassword`, and nothing more.
 *
 * `cost` is an object (`{ N, r, p }`), not a number: passing it through unchanged is what makes
 * a real record verify. Normalising first because the panel does — a non-ASCII password hashes
 * by its NFKC form.
 */
function verifies(password: string, record: SecretRecord): boolean {
  if (record.algo !== 'scrypt')
    return false
  if (typeof record.salt !== 'string' || typeof record.hash !== 'string' || typeof record.keylen !== 'number')
    return false
  if (record.cost === null || typeof record.cost !== 'object')
    return false
  try {
    const expected = Buffer.from(record.hash, 'base64')
    const actual = scryptSync(password.normalize('NFKC'), Buffer.from(record.salt, 'base64'), record.keylen, { ...(record.cost as object) })
    // A length mismatch would make `timingSafeEqual` throw, which is why it is checked first.
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  }
  catch {
    return false
  }
}

/**
 * Read the panel's password state without ever throwing.
 *
 * Called while the page renders and after every panel start, so a malformed or half-written
 * file degrades to `unknown` rather than taking the section down.
 */
export function firstRunPassword(home: string): FirstRunPassword {
  let raw: unknown
  try {
    raw = JSON.parse(fs.readFileSync(secretsFile(home), 'utf8'))
  }
  catch {
    return { state: 'unknown' }
  }
  if (raw === null || typeof raw !== 'object')
    return { state: 'unknown' }
  const password = credentialRecord(raw as { accounts?: unknown, password?: unknown })
  if (password === null)
    return { state: 'unknown' }
  if (password === 'own')
    return { state: 'own' }
  // Only while the generated password is still the one in use. Once a person sets their own,
  // `isDefault` goes false and any stored text is history, not something to show.
  if (password.isDefault !== true)
    return { state: 'own' }
  // A pre-0.15 record has no id; the panel files it under `default` when it migrates one.
  const account = typeof password.id === 'string' && password.id.length > 0 ? password.id : 'default'
  const initial = password.initial
  // The panel's own order: the stored text first, then the legacy constant, verified.
  if (typeof initial === 'string' && initial.length > 0)
    return { state: 'recorded', account, password: initial }
  if (verifies(LEGACY_DEFAULT_PASSWORD, password))
    return { state: 'recorded', account, password: LEGACY_DEFAULT_PASSWORD }
  return { state: 'unrecorded' }
}

/**
 * The record holding the panel's boot-generated secret, whichever release wrote it.
 *
 * Since 0.15 it is the `accounts[]` entry flagged `isDefault`; before that, a top-level `password`
 * object, which 0.20 nulls on every write.
 *
 * Accounts with none flagged is `own`, not `unknown`: every credential there is a person's own.
 * Only a file with no credential record at all is unknown.
 */
function credentialRecord(raw: { accounts?: unknown, password?: unknown }): SecretRecord | 'own' | null {
  const accounts = Array.isArray(raw.accounts) ? raw.accounts.filter(entry => typeof entry === 'object' && entry !== null) : []
  const flagged = accounts.find(entry => (entry as SecretRecord).isDefault === true)
  if (flagged !== undefined)
    return flagged as SecretRecord
  if (accounts.length > 0)
    return 'own'
  const legacy = raw.password
  return legacy !== null && typeof legacy === 'object' ? (legacy as SecretRecord) : null
}
