/**
 * The agent-skill subsection.
 *
 * The component's fetch resolves after mount, so a static render can only be asserted for its
 * resting state — which is what `renderToStaticMarkup` gives. The words it puts on those rows are
 * `skillTargetState`, exported for exactly that reason and tested here directly: "older release" is
 * the one thing the section exists to tell a person, and getting it backwards would send them to
 * reinstall a skill that is already current.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { HomeHostedStatus, SkillTargetView } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'
import { englishTranslator as t } from '../../src/client/locales.js'
import { SkillsSettingsBody, skillTargetState } from '../../src/client/section-skills.js'

const target = (over: Partial<SkillTargetView> = {}): SkillTargetView => ({
  id: 'agents',
  root: '/home/u/.agents/skills',
  file: '/home/u/.agents/skills/home-hosted/SKILL.md',
  installed: false,
  installedVersion: null,
  installedHome: null,
  ...over,
})

describe('skillTargetState', () => {
  it('says not installed when the folder is absent', () => {
    expect(skillTargetState(t, target(), '0.21.0')).toBe('not installed')
  })

  it('names the version when it matches this release', () => {
    expect(skillTargetState(t, target({ installed: true, installedVersion: '0.21.0' }), '0.21.0')).toBe('installed 0.21.0')
  })

  /** The case the section exists for: the skill on disk describes a different release. */
  it('names both versions when they disagree', () => {
    const text = skillTargetState(t, target({ installed: true, installedVersion: '0.20.2' }), '0.21.0')
    expect(text).toContain('0.20.2')
    expect(text).toContain('0.21.0')
    expect(text).toContain('this release is')
  })

  it('does not invent a comparison when either side is unknown', () => {
    // No declared version: it is installed, and there is nothing to compare against.
    expect(skillTargetState(t, target({ installed: true }), '0.21.0')).toBe('installed')
    // No CLI version resolved: do not claim a mismatch that was never measured.
    expect(skillTargetState(t, target({ installed: true, installedVersion: '0.20.2' }), null)).toBe('installed 0.20.2')
  })
})

describe('SkillsSettingsBody', () => {
  it('renders its explanation before anything has loaded', () => {
    const status = { settings: DEFAULT_SETTINGS } as unknown as HomeHostedStatus
    const html = renderToStaticMarkup(createElement(SkillsSettingsBody, { t, status, run: async () => ({ ok: true, value: null }) as never, busy: null, updateSettings: () => {} }))
    // The rows arrive after the mount read, which needs a browser and is covered by the service
    // tests behind it; the switch and the explanation are there before it.
    expect(html).toContain('Teach dsh sessions')
    expect(html).toContain('Install for other agents')
  })
})
