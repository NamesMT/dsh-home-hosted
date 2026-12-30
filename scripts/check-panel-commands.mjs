#!/usr/bin/env node
/**
 * Refuses a home-hosted release that lacks a command this plugin needs, by running it in a scratch home.
 *
 *   node scripts/check-panel-commands.mjs            # the pinned release, before this plugin is released
 *   node scripts/check-panel-commands.mjs <cli.mjs>  # any built CLI
 *
 * The pin must also start at the release that was checked: a person updating the plugin keeps an older
 * home-hosted that still satisfies the range.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

/** Each answers either a JSON document with `key`, or help text containing `text`, on a home no panel has started in. */
const NEEDED = [
  { args: ['account', 'shared', '--json'], key: 'state' },
  { args: ['diagnose', '--help'], text: 'home-hosted diagnose' },
  { args: ['bulk', '--help'], text: 'home-hosted bulk' },
  { args: ['host', '--help'], text: 'home-hosted host' },
  { args: ['settings', '--help'], text: 'home-hosted settings' },
  { args: ['ddns', '--help'], text: 'home-hosted ddns' },
  { args: ['notify', '--help'], text: 'home-hosted notify' },
]

const root = fileURLToPath(new URL('..', import.meta.url))
const packageDir = path.join(root, 'node_modules', 'home-hosted')
const named = process.argv[2]
const cli = named ?? path.join(packageDir, 'bin', 'home-hosted.mjs')
const problems = []

if (!fs.existsSync(cli)) {
  console.error(`[panel] no home-hosted CLI at ${cli}`)
  process.exit(1)
}

if (named === undefined) {
  const { version } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'))
  const range = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).dependencies['home-hosted']
  if (range.replace(/^[\^~]/, '') !== version)
    problems.push(`home-hosted ${version} is installed, but the pin is ${range}: start the range at the release that is tested`)
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-home-hosted-panel-'))
try {
  const env = { ...process.env, HHOSTED_HOME: scratch }
  delete env.HHOSTED_TOKEN
  for (const { args, key, text } of NEEDED) {
    const result = spawnSync(process.execPath, [cli, '--home', scratch, ...args], { env, encoding: 'utf8', timeout: 60_000 })
    if (key !== undefined) {
      let answer = null
      try {
        answer = JSON.parse(result.stdout)
      }
      catch {}
      if (result.status !== 0 || typeof answer?.[key] !== 'string')
        problems.push(`\`home-hosted ${args.join(' ')}\` does not answer: ${(result.stderr || result.error?.message || result.stdout || `exit ${result.status}`).trim()}`)
    }
    else if (result.status !== 0 || !result.stdout.includes(text)) {
      problems.push(`\`home-hosted ${args.join(' ')}\` does not answer: ${(result.stderr || result.error?.message || result.stdout || `exit ${result.status}`).trim()}`)
    }
  }
}
finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}

if (problems.length > 0) {
  for (const problem of problems)
    console.error(`[panel] ${problem}`)
  console.error('[panel] release home-hosted first, then raise the pin here (.agentDocs/COMPATIBILITY.md)')
  process.exit(1)
}
console.log(`[panel] ${named ?? 'the pinned home-hosted'} has every command this plugin needs`)
