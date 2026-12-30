/** The release gate on the pinned panel, driven as the workflow does: by its exit code. */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { TempDir } from './helpers/temp.js'
import { tempDir, writeJsonFile } from './helpers/temp.js'

const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'check-panel-commands.mjs')
let scratch: TempDir

beforeEach(() => {
  scratch = tempDir()
})
afterEach(() => scratch.cleanup())

const HAS = `
if (process.argv.includes('shared')) console.log(JSON.stringify({ id: 'agents', state: 'none' }))
else if (process.argv.includes('--help')) console.log('home-hosted ' + process.argv[process.argv.indexOf('--help') - 1])
`
const LACKS = 'console.error("Unknown option \'--json\'"); process.exit(1)'

/** A checkout holding the real script, a pin, and an installed panel that runs `body`. */
function gate(pin: string, installed: string, body: string): { code: number | null, stderr: string } {
  const at = (...parts: string[]): string => path.join(scratch.path, ...parts)
  writeJsonFile(at('package.json'), { dependencies: { 'home-hosted': pin } })
  writeJsonFile(at('node_modules', 'home-hosted', 'package.json'), { version: installed })
  fs.mkdirSync(at('node_modules', 'home-hosted', 'bin'), { recursive: true })
  fs.writeFileSync(at('node_modules', 'home-hosted', 'bin', 'home-hosted.mjs'), body)
  fs.mkdirSync(at('scripts'), { recursive: true })
  fs.copyFileSync(script, at('scripts', 'check-panel-commands.mjs'))
  const result = spawnSync(process.execPath, [at('scripts', 'check-panel-commands.mjs')], { encoding: 'utf8' })
  return { code: result.status, stderr: result.stderr }
}

it('accepts a pin that starts at a release with every command', () => {
  expect(gate('^0.25.0', '0.25.0', HAS)).toEqual({ code: 0, stderr: '' })
})

it('refuses a pinned release without `account shared`, naming what to do', () => {
  const { code, stderr } = gate('^0.24.9', '0.24.9', LACKS)
  expect(code).toBe(1)
  expect(stderr).toContain('account shared')
  expect(stderr).toContain('release home-hosted first')
  // A release that prints text and exits 0 does not have it either.
  expect(gate('^0.24.9', '0.24.9', 'console.log(\'usage\')').code).toBe(1)
})

it('refuses a range that still admits an older release than the one tested', () => {
  const { code, stderr } = gate('^0.24.9', '0.24.10', HAS)
  expect(code).toBe(1)
  expect(stderr).toContain('start the range')
})
