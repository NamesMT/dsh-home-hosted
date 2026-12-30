import { spawnSync } from 'node:child_process'
import process from 'node:process'
import { expect, it } from 'vitest'

function trace(...events: unknown[]) {
  return spawnSync(process.execPath, ['scripts/benchmark-trace.mjs'], {
    input: events.map(event => JSON.stringify(event)).join('\n'), encoding: 'utf8',
  })
}

const step = { type: 'assistant/message', data: { usage: { totalTokens: 31 } } }
const call = (callId: string, name: string) => ({ type: 'tool/call', data: { callId, name, arguments: '{"path":"dist/private.js"}' } })
const result = (toolCallId: string, text: string) => ({ type: 'tool/result', data: { message: { toolCallId, content: [{ type: 'text', text }] } } })

it('pairs parallel calls, counts only finalized usage and emits no session content', () => {
  const run = trace(step, call('a', 'home_hosted_cli'), call('b', 'read'), result('b', '測'), result('a', 'refused: private'), step)
  expect(run.status).toBe(0)
  expect(JSON.parse(run.stdout)).toMatchObject({
    steps: 2, tokens: 62, panelCalls: 1, calls: 2, possibleSourceInspections: 1,
    panelRefusals: 1, resultTextBytes: 19, outstandingCalls: 0,
  })
  expect(run.stdout).not.toContain('private')
})

it('reports incomplete accounting and unfinished tools', () => {
  const run = trace(step, { type: 'assistant/message', data: {} }, call('a', 'home_hosted_api'))
  expect(JSON.parse(run.stdout)).toMatchObject({ tokens: null, outstandingCalls: 1 })
})

it('rejects unmatched results without printing their contents', () => {
  const run = trace(result('missing', 'private'))
  expect(run.status).toBe(1)
  expect(run.stderr).not.toContain('private')
  expect(run.stdout).toBe('')
})

it('separates approval outcomes from tool refusals and tracks unanswered requests', () => {
  const ask = (id: string) => ({ type: 'approval/asked', data: { id, toolName: 'home_hosted_cli' } })
  const decide = (id: string, outcome: string) => ({ type: 'approval/decided', data: { id, outcome } })
  const run = trace(step, ask('a'), ask('b'), ask('c'), decide('b', 'allowed-once'), decide('a', 'rejected'))
  expect(JSON.parse(run.stdout)).toMatchObject({
    approvals: { 'allowed-once': 1, rejected: 1, cancelled: 0, unavailable: 0 },
    outstandingApprovals: 1, panelRefusals: 0,
  })
  expect(trace(step, ask('a'), decide('a', 'cancelled'), ask('a'), decide('a', 'cancelled')).status).toBe(1)
  expect(trace(step, decide('missing', 'rejected')).status).toBe(1)
  expect(trace(step, ask('a'), decide('a', 'unexpected')).status).toBe(1)
})

it('accepts one DSH v4 storage header and rejects concatenated sessions', () => {
  const header = { type: 'session', version: 4, id: 'session-test', cwd: '/private' }
  const run = trace(header, step)
  expect(run.status).toBe(0)
  expect(JSON.parse(run.stdout)).toMatchObject({ steps: 1, tokens: 31 })
  expect(run.stdout).not.toContain('private')
  expect(trace(header, step, header, step).status).toBe(1)
  expect(trace({ ...header, version: 5 }, step).status).toBe(1)
})

it('counts repeated successful home-hosted skill loads separately from panel calls', () => {
  const load = (id: string, name = 'home-hosted') => ({
    type: 'tool/call', data: { name: 'skill', callId: id, arguments: JSON.stringify({ name }) },
  })
  const failed = result('d', 'failed')
  const run = trace(step, load('a'), load('b', 'other'), result('b', 'private'), result('a', '測'),
    load('c'), result('c', 'abc'), load('d'), { ...failed, data: { message: { ...failed.data.message, isError: true } } })
  expect(JSON.parse(run.stdout)).toMatchObject({ skillLoads: 2, skillBytes: 6, panelCalls: 0, toolErrors: 1 })
  expect(run.stdout).not.toContain('private')
})

it('counts exact repeats across intervening calls without leaking arguments', () => {
  const run = trace(call('a', 'home_hosted_cli'), call('b', 'home_hosted_api'),
    call('c', 'home_hosted_cli'), call('d', 'home_hosted_cli'),
    { type: 'tool/call', data: { callId: 'e', name: 'home_hosted_cli', arguments: '{"args":["status"]}' } })
  expect(JSON.parse(run.stdout)).toMatchObject({ panelCalls: 5, repeatedPanelCalls: 2 })
  expect(run.stdout).not.toContain('private')
})
