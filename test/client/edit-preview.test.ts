// @vitest-environment happy-dom
import { act, createElement } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { expect, it, vi } from 'vitest'
import { draftFromEntry, EntryEditor } from '../../src/client/entry-editor.js'
import { englishTranslator as t } from '../../src/client/locales.js'

it('previews persistence and prevents a stale save after a refresh', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  const onSubmit = vi.fn()
  const render = (port: number, refreshing = false, offline = false) => {
    const stored = { id: 'web', command: 'node', port, persistent: false }
    act(() => root.render(createElement(EntryEditor, {
      t, refreshing, offline, title: 'Edit', initial: draftFromEntry(stored), stored, submitLabel: 'Save',
      lockId: true, busy: false, onSubmit, onCancel: vi.fn(),
    })))
  }
  try {
    render(8080)
    const save = host.querySelector('button')!
    expect(save.disabled).toBe(true)
    const select = host.querySelector<HTMLSelectElement>(`select[aria-label="${t('fieldPersistent')}"]`)!
    act(() => {
      select.value = 'on'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(host.textContent).toContain(t('editNextStart', { fields: 'persistent' }))
    expect(save.disabled).toBe(false)
    render(8080, true)
    expect(save.disabled).toBe(true)
    render(8080)
    expect(save.disabled).toBe(false)
    render(8081, false, true)
    expect(host.textContent).toContain(t('editOffline'))
    expect(host.textContent).not.toContain(t('editStale'))
    expect(save.disabled).toBe(true)
    render(8081)
    expect(host.textContent).toContain(t('editStale'))
    expect(save.disabled).toBe(true)
    save.click()
    expect(onSubmit).not.toHaveBeenCalled()
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})
