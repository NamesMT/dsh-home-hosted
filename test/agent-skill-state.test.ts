import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { SkillTargetView } from '../src/shared/contracts.js'
import { readSkillMetadata, readSkillTarget, readSkillVersion, skillTargets } from '../src/home-hosted/agent-skill-state.js'

/**
 * The plugin only *reads* the agent skill the panel CLI writes. These tests pin the two things that
 * matter: the version it reports agrees with what the CLI would read (so "older release" is honest),
 * and nothing here writes to a skills directory.
 */

const dirs: string[] = []

function scratch(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-'))
  dirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of dirs.splice(0))
    fs.rmSync(dir, { recursive: true, force: true })
})

/** The SKILL.md the panel CLI writes, trimmed to what this module reads. */
function skill(version: string | null): string {
  return version === null
    ? '---\nname: home-hosted\ndescription: "x"\n---\nbody\n'
    : `---\nname: home-hosted\ndescription: "x"\nlicense: MIT\nallowed-tools: Bash\nmetadata:\n  author: NamesMT\n  version: "${version}"\n---\nbody\n`
}

describe('skillTargets', () => {
  it('names dsh\'s own root, the cross-client one and Claude Code\'s, under the homes it is given', () => {
    expect(skillTargets('/home/someone')).toEqual([
      { id: 'dsh', root: path.join('/home/someone', '.dsh', 'skills') },
      { id: 'agents', root: path.join('/home/someone', '.agents', 'skills') },
      { id: 'claude', root: path.join('/home/someone', '.claude', 'skills') },
    ])
    expect(skillTargets('/home/someone', '/opt/dsh')[0]).toEqual({ id: 'dsh', root: path.join('/opt/dsh', 'skills') })
  })
})

describe('readSkillMetadata', () => {
  it('reads the panel home a skill points at, JSON-escaped as the CLI writes it', () => {
    expect(readSkillMetadata('---\nname: home-hosted\nmetadata:\n  home: "C:\\\\Users\\\\me"\n---\n', 'home')).toBe('C:\\Users\\me')
    expect(readSkillMetadata('---\nname: home-hosted\nmetadata:\n  version: "1"\n---\n', 'home')).toBeNull()
  })
})

describe('readSkillVersion', () => {
  it('reads what the CLI writes', () => {
    expect(readSkillVersion(skill('0.21.0'))).toBe('0.21.0')
  })

  it('tolerates a reformatted frontmatter, so a hand edit does not read as "no version"', () => {
    for (const indent of ['  ', '    ', '\t'])
      expect(readSkillVersion(`---\nname: x\nmetadata:\n${indent}version: 1.0.0\n---\n`), JSON.stringify(indent)).toBe('1.0.0')
    expect(readSkillVersion('\uFEFF---\r\nname: x\r\nmetadata:\r\n  version: 1.0.0\r\n---\r\n')).toBe('1.0.0')
  })

  it('returns null rather than guessing', () => {
    for (const body of ['', '# markdown\n', '---\nname: x\n---\n', '---\nname: x\n', '---\nname: x\nmetadata:\n  version:\n---\n'])
      expect(readSkillVersion(body), JSON.stringify(body)).toBeNull()
  })

  it('reads the exact frontmatter shape the panel CLI writes', () => {
    // The pinned `home-hosted` dependency may predate `skills`, so the fixture is the shape
    // `agentSkill()` in that package emits — quoted description, `allowed-tools`, and a quoted
    // `metadata.version` two spaces in. If that format changes, this is where it is noticed.
    const emitted = [
      '---',
      'name: home-hosted',
      'description: "Run, restart and inspect the long-lived servers on this machine: the other is here."',
      'license: MIT',
      'allowed-tools: Bash',
      'metadata:',
      '  author: NamesMT',
      '  version: "0.21.0"',
      '  homepage: "https://github.com/NamesMT/home-hosted"',
      '---',
      '',
      '# home-hosted',
    ].join('\n')
    expect(readSkillVersion(emitted)).toBe('0.21.0')
  })

})

describe('readSkillTarget', () => {
  const target = (root: string): Parameters<typeof readSkillTarget>[0] => ({ id: 'agents', root })

  it('reports a missing skill as not installed, not as an error', () => {
    const home = scratch()
    const view = readSkillTarget(target(path.join(home, '.agents', 'skills')))
    expect(view.installed).toBe(false)
    expect(view.installedVersion).toBeNull()
    expect(view.file).toBe(path.join(home, '.agents', 'skills', 'home-hosted', 'SKILL.md'))
  })

  it('reports an installed skill and its version', () => {
    const home = scratch()
    const root = path.join(home, '.agents', 'skills')
    fs.mkdirSync(path.join(root, 'home-hosted'), { recursive: true })
    fs.writeFileSync(path.join(root, 'home-hosted', 'SKILL.md'), skill('0.21.0'))
    const view = readSkillTarget(target(root))
    expect(view.installed).toBe(true)
    expect(view.installedVersion).toBe('0.21.0')
  })

  it('reports a present skill with no readable version as installed-but-unordered', () => {
    const home = scratch()
    const root = path.join(home, '.claude', 'skills')
    fs.mkdirSync(path.join(root, 'home-hosted'), { recursive: true })
    fs.writeFileSync(path.join(root, 'home-hosted', 'SKILL.md'), 'not a skill file')
    const view = readSkillTarget({ id: 'claude', root })
    expect(view.installed).toBe(true)
    expect(view.installedVersion).toBeNull()
  })

  it('treats a directory where the file should be as not installed', () => {
    const home = scratch()
    const root = path.join(home, '.agents', 'skills')
    fs.mkdirSync(path.join(root, 'home-hosted', 'SKILL.md'), { recursive: true })
    expect(readSkillTarget(target(root)).installed).toBe(false)
  })
})

describe('the shared shape', () => {
  it('reports exactly the fields the page renders, so a rename breaks here first', () => {
    const home = scratch()
    const view: SkillTargetView = readSkillTarget({ id: 'agents', root: path.join(home, '.agents', 'skills') })
    expect(Object.keys(view).sort()).toEqual(['file', 'id', 'installed', 'installedHome', 'installedVersion', 'root'])
  })
})
