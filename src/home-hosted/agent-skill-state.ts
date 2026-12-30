/**
 * Reading the agent skill `home-hosted` publishes, without writing it.
 *
 * The panel CLI owns the folder: it writes `~/.agents/skills/home-hosted/SKILL.md`, records its own
 * release in `metadata.version`, and refreshes that copy on upgrade. This module only *reads* those
 * folders so the settings page can say whether an agent on this machine can find the panel, and
 * whether what it would find describes the release that is running now.
 *
 * Nothing here writes, and nothing here runs a command: the page calls it on every status poll.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { SkillTargetView } from '../shared/contracts.js'

/** The folder the Agent Skills specification puts inside a skills root, named after the skill. */
const SKILL_FOLDER = 'home-hosted'
const SKILL_FILE = 'SKILL.md'

/**
 * The roots home-hosted writes. `agents` is the cross-client root, `claude` the one Claude Code
 * reads instead, and `dsh` DeepSeek Harness's own (`$DSH_HOME/skills`) — the one this plugin
 * installs on its own. `dshHome` is passed in so a test never reads the real one.
 */
export const SKILL_TARGET_IDS = ['dsh', 'agents', 'claude'] as const
export type SkillTargetId = (typeof SKILL_TARGET_IDS)[number]

export function skillTargets(home: string = os.homedir(), dshHome: string = path.join(home, '.dsh')): Array<{ id: SkillTargetId, root: string }> {
  return [
    { id: 'dsh', root: path.join(dshHome, 'skills') },
    { id: 'agents', root: path.join(home, '.agents', 'skills') },
    { id: 'claude', root: path.join(home, '.claude', 'skills') },
  ]
}

/**
 * The `metadata.version` a `SKILL.md` declares, or `null`.
 *
 * Read with a scan rather than a YAML parser: one string in the frontmatter is all this needs, and a
 * hand-edited file that a strict parser rejects should still be reported as installed. The
 * indentation is not fixed, because a person may reformat the file and the version is still theirs.
 */
export function readSkillVersion(content: string): string | null {
  return readSkillMetadata(content, 'version')
}

/** One indented `metadata.<key>` value, unquoted; `null` when absent or empty. */
export function readSkillMetadata(content: string, key: 'version' | 'home' | 'profile'): string | null {
  const normalised = content.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
  if (!normalised.startsWith('---\n'))
    return null
  const end = normalised.indexOf('\n---', 3)
  if (end === -1)
    return null
  const frontmatter = normalised.slice(4, end)
  const match = new RegExp(`^[ \\t]+${key}:`, 'm').exec(frontmatter)
  if (match === null)
    return null
  const value = (frontmatter.slice(match.index + match[0].length).split('\n', 1)[0] ?? '').trim()
  let unwrapped = value
  if (value.startsWith('"')) {
    try {
      unwrapped = String(JSON.parse(value))
    }
    catch {
      unwrapped = value.slice(1, value.endsWith('"') && value.length >= 2 ? -1 : undefined)
    }
  }
  else if (value.startsWith('\'')) {
    unwrapped = value.slice(1, value.endsWith('\'') && value.length >= 2 ? -1 : undefined)
  }
  const trimmed = unwrapped.trim()
  return trimmed.length === 0 ? null : trimmed
}

export function readInstalledProfile(file: string): string | null {
  const content = readSkillFile(file)
  return content === null ? null : readSkillMetadata(content, 'profile')
}

function readSkillFile(file: string): string | null {
  try {
    return fs.readFileSync(file, 'utf8')
  }
  catch {
    return null
  }
}

/** One target as it stands on disk. A file that cannot be read is "not installed", not an error. */
export function readSkillTarget(target: { id: SkillTargetId, root: string }): SkillTargetView {
  const file = path.join(target.root, SKILL_FOLDER, SKILL_FILE)
  const content = readSkillFile(file)
  return {
    id: target.id,
    root: target.root,
    file,
    installed: content !== null,
    installedVersion: content === null ? null : readSkillVersion(content),
    installedHome: content === null ? null : readSkillMetadata(content, 'home'),
  }
}
