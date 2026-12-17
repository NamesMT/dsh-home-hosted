// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { useStatus, useWorkspaceServers } from '../../src/client/api.js'

const host = document.createElement('div')
let root: ReturnType<typeof createRoot> | undefined
afterEach(() => {
  act(() => root?.unmount())
  vi.unstubAllGlobals()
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
