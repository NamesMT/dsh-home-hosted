// @vitest-environment happy-dom
/** The skill section reads its state after mount, so a failed dsh install is asserted on the mounted component. */
import { act } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { expect, it, vi } from 'vitest'
import { rpc } from '../../src/client/api.js'
import { englishTranslator as t } from '../../src/client/locales.js'
import { SkillsSettingsBody } from '../../src/client/section-skills.js'
import type { HomeHostedStatus, SkillsResult } from '../../src/shared/contracts.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

vi.mock('../../src/client/api.js', () => ({ rpc: vi.fn() }))

async function textFor(value: Partial<SkillsResult>): Promise<string> {
  vi.mocked(rpc).mockResolvedValue({ ok: true, value: { ok: true, detail: '', targets: [], version: null, ...value } } as never)
  const status = { settings: DEFAULT_SETTINGS } as unknown as HomeHostedStatus
  const host = document.createElement('div')
  const root = createRoot(host)
  await act(async () => root.render(<SkillsSettingsBody t={t} status={status} run={async () => ({ ok: true, value: null }) as never} busy={null} updateSettings={() => {}} />))
  const text = host.textContent ?? ''
  act(() => root.unmount())
  return text
}

it('says why dsh\'s own skill could not be written', async () => {
  expect(await textFor({ dshSkillError: 'EACCES: cannot write SKILL.md' })).toContain('EACCES: cannot write SKILL.md')
})

it('says nothing when the install worked, or an older host does not report it', async () => {
  for (const value of [{ dshSkillError: null }, {}])
    expect(await textFor(value)).not.toContain('could not')
})
