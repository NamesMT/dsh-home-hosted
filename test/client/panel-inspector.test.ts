// @vitest-environment happy-dom
import { act, createElement } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { expect, it, vi } from 'vitest'
import { englishTranslator as t } from '../../src/client/locales.js'
import type { InstanceView } from '../../src/shared/contracts.js'
import { CombinedInventory, PanelInspector } from '../../src/client/panel-inspector.js'

it('reads only the requested panel and workspace and distinguishes file data from live health', async () => {
  const home = '/projects/other'
  const requests: unknown[] = []
  const replies = [
    [{ id: 'dev', label: 'Development', source: 'file', servers: 1, running: 0 }],
    [{ id: 'web', status: 'unknown', config: { port: 8000 } }],
    [{ id: 'web', status: 'running', health: 'unhealthy', config: { port: 8001 } }],
  ]
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    requests.push(JSON.parse(String(init.body)))
    return Response.json({ result: { ok: true, value: replies.shift() } })
  })
  const host = document.createElement('div')
  const root = createRoot(host)
  const click = async (index: number) => act(async () => { host.querySelectorAll('button')[index]!.click() })
  try {
    const render = (running: boolean) => act(() => root.render(createElement(PanelInspector, { instance: { home, pid: 42, running }, t })))
    render(true)
    expect(requests).toEqual([])
    await click(0)
    expect(host.textContent).toContain(t('workspacesCountsFile', { servers: 1 }))
    await click(1)
    expect(host.textContent).toContain(t('panelConfigOnly'))
    expect(host.textContent).toContain('8000')
    await click(2)
    expect(host.textContent).toContain(t('serversUnhealthy'))
    expect(host.textContent).not.toContain('8000')
    expect(host.textContent).not.toContain(t('workspacesCountsFile', { servers: 1 }))
    render(false)
    expect(host.textContent).not.toContain(t('serversUnhealthy'))
    expect(host.textContent).toContain(t('panelInspect'))
    expect(requests).toEqual([
      expect.objectContaining({ endpoint: 'workspaces.list', payload: { home } }),
      ...Array(2).fill(expect.objectContaining({ endpoint: 'servers.list', payload: { home, workspace: 'dev' } })),
    ])
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('keeps same-named services separate and links a child by its live pid', async () => {
  const instances = [{ home: '/a', pid: 10, running: true }, { home: '/b', pid: 20, running: true }] as InstanceView[]
  const fetch = vi.fn(async (_url: string, init: RequestInit) => {
    const { endpoint, payload: { home } } = JSON.parse(String(init.body))
    const value = endpoint === 'workspaces.list' ? [{ id: 'dev' }] : [{ id: 'web', status: 'running', pid: home === '/a' ? 20 : 50 }]
    return Response.json({ result: { ok: true, value } })
  })
  vi.stubGlobal('fetch', fetch)
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    act(() => root.render(createElement(CombinedInventory, { instances, t })))
    expect(fetch).not.toHaveBeenCalled()
    await act(async () => { host.querySelector('button')!.click() })
    expect(host.querySelectorAll('.hh-card')).toHaveLength(2)
    expect(host.textContent?.match(/web/g)).toHaveLength(2)
    expect(host.textContent).toContain('Runs panel /b')
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('keeps an incomplete workspace visible on a search miss without claiming it is empty', async () => {
  const instances = [{ home: '/a', running: true }] as InstanceView[]
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const { endpoint } = JSON.parse(String(init.body))
    const value = endpoint === 'workspaces.list' ? [{ id: 'dev', incomplete: true }] : []
    return Response.json({ result: { ok: true, value } })
  })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    act(() => root.render(createElement(CombinedInventory, { instances, t })))
    await act(async () => { host.querySelector('button')!.click() })
    expect(host.textContent).not.toContain(t('serversEmpty'))
    const search = host.querySelector('input')!
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'web')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(host.textContent).toContain('dev')
    expect(host.textContent).toContain(t('inventoryIncomplete'))
    expect(host.textContent).not.toContain(t('inventoryEmpty'))
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('streams ready panels, retains failures during search and retries just the failed home', async () => {
  const instances = ['/fast', '/slow'].map(home => ({ home, running: true })) as InstanceView[]
  let release!: (response: Response) => void
  const slow = new Promise<Response>(resolve => { release = resolve })
  const requests: string[] = []
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const { endpoint, payload: { home } } = JSON.parse(String(init.body))
    requests.push(home)
    if (home === '/slow' && requests.filter(item => item === home).length === 1) return slow
    const value = endpoint === 'workspaces.list' ? [{ id: 'dev' }] : [{ id: home === '/fast' ? 'alpha' : 'beta', status: 'running', config: { port: home === '/fast' ? 8080 : 9090 } }]
    return Response.json({ result: { ok: true, value } })
  })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    act(() => root.render(createElement(CombinedInventory, { instances, t })))
    await act(async () => { host.querySelector('button')!.click() })
    expect(host.textContent).toContain('alpha')
    expect(host.textContent).toContain('1/2')
    await act(async () => { release(Response.json({ result: { ok: false, error: { code: 'offline', message: 'Unavailable' } } })) })
    const search = host.querySelector('input')!
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, '9090')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(host.textContent).not.toContain('alpha')
    expect(host.textContent).toContain('Unavailable')
    await act(async () => { host.querySelectorAll('button')[1]!.click() })
    expect(host.textContent).toContain('beta')
    expect(host.textContent).not.toContain('Unavailable')
    expect(requests.filter(home => home === '/fast')).toHaveLength(2)
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('retries only a failed workspace without replacing its sibling', async () => {
  const requests: string[] = []
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const { workspace } = JSON.parse(String(init.body)).payload
    requests.push(workspace ?? 'list')
    if (workspace === 'two' && requests.length === 3)
      return Response.json({ result: { ok: false, error: { message: 'offline', code: 'offline' } } })
    const value = workspace ? [{ id: workspace + '-web', status: 'running' }] : [{ id: 'one' }, { id: 'two' }]
    return Response.json({ result: { ok: true, value } })
  })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    act(() => root.render(createElement(CombinedInventory, { instances: [{ home: '/panel' }] as InstanceView[], t })))
    await act(async () => { host.querySelector('button')!.click() })
    expect(host.textContent).toContain('offline')
    await act(async () => { host.querySelectorAll('button')[1]!.click() })
    expect(requests).toEqual(['list', 'one', 'two', 'two'])
    expect(host.textContent).toContain('one-web')
    expect(host.textContent).toContain('two-web')
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('clears the retrying loading state if a full reload aborts an in-flight retry', async () => {
  let releaseRetry!: (response: Response) => void
  let calls = 0
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    calls++
    const { workspace } = JSON.parse(String(init.body)).payload
    if (calls === 1) return Response.json({ result: { ok: true, value: [{ id: 'one' }] } })
    if (calls === 2) return Response.json({ result: { ok: false, error: { message: 'offline', code: 'offline' } } })
    if (calls === 3) {
      return await new Promise<Response>((resolve) => {
        releaseRetry = resolve
        init.signal?.addEventListener('abort', () => resolve(Response.json({ result: { ok: false, error: { message: 'aborted', code: 'aborted' } } })), { once: true })
      })
    }
    const value = workspace ? [{ id: 'recovered', status: 'running' }] : [{ id: 'one' }]
    return Response.json({ result: { ok: true, value } })
  })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    act(() => root.render(createElement(CombinedInventory, { instances: [{ home: '/panel' }] as InstanceView[], t })))
    await act(async () => { host.querySelector('button')!.click() })
    expect(host.textContent).toContain('offline')
    // Trigger retry and immediately trigger a full refresh before the button disables (simulating a concurrent abort)
    await act(async () => {
      host.querySelectorAll('button')[1]!.click()
      host.querySelector('button')!.click()
    })
    releaseRetry?.(Response.json({ result: { ok: true, value: [] } }))
    await act(async () => { await Promise.resolve() })
    expect(host.textContent).toContain('recovered')
    expect((host.querySelector('button') as HTMLButtonElement).disabled).toBe(false)
  }
  finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})
