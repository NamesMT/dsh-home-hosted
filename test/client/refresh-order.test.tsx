// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from '../helpers/react-root.js'
import { afterEach, expect, it, vi } from 'vitest'
import { useStatus, useWorkspaceServers } from '../../src/client/api.js'
import { HomeHostedPage } from '../../src/client/page.js'
import { DEFAULT_SETTINGS } from '../../src/shared/contracts.js'

const host = document.createElement('div')
let root: ReturnType<typeof createRoot> | undefined
afterEach(() => {
  act(() => root?.unmount())
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function pendingReads() {
  const reads: Array<(value: unknown) => void> = []
  vi.stubGlobal('fetch', (_url: string, init: RequestInit) => new Promise<Response>(resolve => {
    const { endpoint, payload } = JSON.parse(String(init.body))
    if (endpoint === 'servers.list') expect(payload.workspace).toBe(reads.length === 0 ? 'one' : 'two')
    reads.push(value => resolve(new Response(JSON.stringify({ result: { ok: true, value } }))))
  }))
  root = createRoot(host)
  return reads
}

it('never paints a late list under the next workspace', async () => {
  const reads = pendingReads()
  function List({ workspace }: { workspace: string }) {
    const { servers } = useWorkspaceServers(workspace, 0)
    return <div>{servers[0]?.id}</div>
  }
  act(() => root!.render(<List workspace="one" />))
  act(() => root!.render(<List workspace="two" />))
  await act(async () => { reads[1]!([{ id: 'second' }]) })
  await act(async () => { reads[0]!([{ id: 'first' }]) })
  expect(host.textContent).toBe('second')
})

it('ignores a status poll that resolves after a manual refresh', async () => {
  const reads = pendingReads()
  function Status() {
    const { data, refresh } = useStatus(60000)
    return <button onClick={() => { void refresh() }}>{data?.workspace}</button>
  }
  act(() => root!.render(<Status />))
  act(() => host.querySelector('button')!.click())
  await act(async () => { reads[1]!({ workspace: 'fresh' }) })
  await act(async () => { reads[0]!({ workspace: 'stale' }) })
  expect(host.textContent).toBe('fresh')
})

it('holds background polls while hidden and refreshes once when visible', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  const reads = pendingReads()
  function Status() {
    useStatus(5000)
    return null
  }
  act(() => root!.render(<Status />))
  expect(reads).toHaveLength(1)
  await act(async () => { reads[0]!({}) })
  visibility.mockReturnValue('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  act(() => { vi.advanceTimersByTime(60_000) })
  expect(reads).toHaveLength(1)
  visibility.mockReturnValue('visible')
  act(() => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(reads).toHaveLength(2)
  act(() => { vi.advanceTimersByTime(5000) })
  expect(reads).toHaveLength(2)
  await act(async () => { reads[1]!({}) })
  act(() => { vi.advanceTimersByTime(5000) })
  expect(reads).toHaveLength(3)
})

it('uses the forced refresh response without requesting a second snapshot', async () => {
  const calls: unknown[] = []
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const { endpoint, payload } = JSON.parse(String(init.body))
    if (endpoint === 'status') calls.push(payload)
    const value = {
      workspace: 'default', workspaces: [], entries: [], servers: [], settings: DEFAULT_SETTINGS, lastError: null,
      panel: { home: '/test', reachable: true, detail: '', url: null, pid: null, writeVia: 'file', version: payload.refresh ? 'fresh' : 'old', token: 'absent' },
      boot: { detail: '', platform: 'linux', state: 'not-installed', candidates: [], commands: [], mechanism: null },
    }
    return new Response(JSON.stringify({ result: { ok: true, value } }))
  })
  root = createRoot(host)
  await act(async () => { root!.render(<HomeHostedPage />) })
  expect(host.textContent).toContain('old')
  await act(async () => { host.querySelector<HTMLButtonElement>('.hh-head button')!.click() })
  expect(calls).toEqual([{}, { refresh: true }])
  expect(host.textContent).toContain('fresh')
})

it('polls only the visible workspace and never restores a previous visit as fresh', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  const reads: Array<(id: string) => void> = []
  vi.stubGlobal('fetch', (_url: string, init: RequestInit) => new Promise<Response>(resolve => {
    expect(JSON.parse(String(init.body)).payload.workspace).toBe('media')
    reads.push(id => resolve(new Response(JSON.stringify({ result: { ok: true, value: [{ id }] } }))))
  }))
  function List({ workspace }: { workspace: string | null }) {
    const { servers, refreshingServers } = useWorkspaceServers(workspace, 0)
    return <div>{servers[0]?.id}{refreshingServers && 'pending'}</div>
  }
  root = createRoot(host)
  act(() => root!.render(<List workspace="media" />))
  await act(async () => { reads[0]!('old') })
  expect(host.textContent).toBe('old')
  visibility.mockReturnValue('hidden')
  act(() => { vi.advanceTimersByTime(15000) })
  expect(reads).toHaveLength(1)
  visibility.mockReturnValue('visible')
  act(() => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(host.textContent).toBe('oldpending')
  act(() => { vi.advanceTimersByTime(15000) })
  expect(reads).toHaveLength(2)
  act(() => root!.render(<List workspace={null} />))
  act(() => root!.render(<List workspace="media" />))
  expect(host.textContent).toBe('pending')
  await act(async () => { reads[1]!('late') })
  expect(host.textContent).toBe('pending')
  await act(async () => { reads[2]!('new') })
  expect(host.textContent).toBe('new')
  act(() => { vi.advanceTimersByTime(5000) })
  expect(reads).toHaveLength(4)
})

it('preserves rows for an open editor across a failed poll, then clears the error on recovery', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  const replies = [
    { ok: true, value: [{ id: 'web' }] },
    { ok: false, error: { code: 'offline', message: 'offline' } },
    { ok: true, value: [{ id: 'db' }] },
  ]
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ result: replies.shift() })))
  function List() {
    const { servers, serversError } = useWorkspaceServers('media', 0)
    return <div>{servers[0]?.id}{serversError?.message}</div>
  }
  root = createRoot(host)
  await act(async () => root!.render(<List />))
  expect(host.textContent).toBe('web')
  await act(async () => { vi.advanceTimersByTime(5000) })
  expect(host.textContent).toBe('weboffline')
  await act(async () => { vi.advanceTimersByTime(5000) })
  expect(host.textContent).toBe('db')
})
