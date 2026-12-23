/**
 * The boot-autostart family: one provider per OS mechanism, ordered into a
 * ladder. The plugin runs inside dsh, so it can only install, verify and
 * remove an OS-level entry — it never runs at boot itself.
 */
export type { PasswdEntry } from './types.js'
export { accountOf, isInstalledState } from './common.js'
export type { AccountInput } from './common.js'
export { createBootLadder } from './ladder.js'
