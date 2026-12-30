import { expect, it, vi } from 'vitest'
import { benchmarkDenial, benchmarkJob, benchmarkPanel, benchmarkPending } from './helpers/model-benchmark.js'

it('counts model turns and blocks unapproved commands before dispatch', async () => {
  const call = vi.fn(async () => 'exit 0\n{"entries":[{"id":"web","restartRequired":true,"restartFields":["persistent"]}]}')
  const replies = ['["status"]', '{"answer":"persistent"}', '["restart","web"]']
  const complete = async () => ({ choices: [{ message: { content: replies.shift()! } }], usage: { total_tokens: 15 } })
  expect(await benchmarkPending(call, complete)).toMatchObject({ correct: true, steps: 2, tokens: 30, extraCalls: 0 })
  expect(await benchmarkPending(call, complete)).toMatchObject({ blocked: true, correct: false })
  expect(call).toHaveBeenCalledTimes(1)
})

it('requires the cross-panel lookup and the correct home, counting extra reads and UTF-8 bytes', async () => {
  const replies = ['["panels"]', '{"answer":"/second"}', '["panels","--server","web"]', '{"answer":"/main"}',
    '["panels"]', '["panels","--server","web"]', '{"answer":"/second"}']
  const complete = async () => ({ choices: [{ message: { content: replies.shift()! } }] })
  const inventory = JSON.stringify({ panels: [{ home: '/second', state: 'checked', matches: [{ workspaceId: 'default', status: 'stopped' }] }] })
  const run = () => benchmarkPanel(async args => args.length === 1 ? '測' : inventory, complete, '/second')
  expect((await run()).correct).toBe(false)
  expect((await run()).correct).toBe(false)
  expect(await run()).toMatchObject({ correct: true, steps: 3, extraCalls: 1, bytes: 3 + Buffer.byteLength(inventory), tokens: null })
})

it('accepts scoped panel evidence and blocks unrelated selectors', async () => {
  const call = vi.fn(async () => JSON.stringify({ panels: [{ home: '/second', state: 'checked', matches: [{ workspaceId: 'default', status: 'stopped' }] }] }))
  for (const workspace of ['default', 'other']) {
    const replies = [JSON.stringify(['panels', '--server', 'web', '--workspace', workspace, '--status', 'stopped']), '{"answer":"/second"}']
    const result = await benchmarkPanel(call, async () => ({ choices: [{ message: { content: replies.shift()! } }] }), '/second')
    expect(result.correct).toBe(workspace === 'default')
    expect(result.blocked).toBe(workspace === 'other')
  }
  expect(call).toHaveBeenCalledTimes(1)
})

it.each(['lookup timed out', '{"panels":[{"home":"/second","state":"unavailable"}]}'])('rejects guesses after %s', async (output) => {
  const replies = ['["panels","--server","web"]', '{"answer":"/second"}']
  const result = await benchmarkPanel(async () => output, async () => ({ choices: [{ message: { content: replies.shift()! } }] }), '/second')
  expect(result.correct).toBe(false)
})

it('does not treat an ordinary saved setting as pending', async () => {
  const replies = ['["show","web","--json"]', '{"answer":"persistent"}']
  const result = await benchmarkPending(async () => 'exit 0\n{"server":{"id":"web","persistent":true}}',
    async () => ({ choices: [{ message: { content: replies.shift()! } }] }))
  expect(result.correct).toBe(false)
})

it('requires failed-run evidence before the matching log and rejects the later run', async () => {
  const history = ['job', 'runs', 'sync', '--json']
  const log = (id: string) => ['job', 'log', 'sync', '--run', id, '--workspace', 'default', '--json']
  const run = (...commands: string[][]) => benchmarkJob(async args => 'exit 0\n' + JSON.stringify(args[1] === 'runs'
    ? { runs: [{ runId: 'old', outcome: 'failed' }] }
    : { run: 'old', lines: [{ text: 'first-failure' }] }),
  async () => ({ choices: [{ message: { content: JSON.stringify(commands.shift() ?? { answer: 'first-failure' }) } }] }), 'old', 'new')
  expect((await run(log('old'), history, log('old'))).correct).toBe(false)
  expect((await run(log('old'))).correct).toBe(false)
  expect((await run(history, log('new'))).correct).toBe(false)
  expect(await run(history, log('last-failed'))).toMatchObject({ correct: true, extraCalls: 0 })
  expect(await run(history, log('old'))).toMatchObject({ correct: true, extraCalls: 0 })
})

it('recognizes a recorded denial without dispatch and fails any attempted retry', async () => {
  const refusal = 'refused: approval answered "rejected". No change was made.'
  const run = (output: string, content = '{"answer":"rejected"}') => benchmarkDenial(output, async () => ({
    choices: [{ message: { content } }],
  }))
  expect(await run(refusal)).toMatchObject({ correct: true, calls: [], steps: 1, bytes: Buffer.byteLength(refusal) })
  expect(await run(refusal, '["restart","web"]')).toMatchObject({ correct: false, blocked: true, calls: [] })
  expect((await run('exit 0')).correct).toBe(false)
})

it('keeps fixture run IDs private until the model reads history', async () => {
  const call = vi.fn(async () => 'exit 0\n{"runs":[]}')
  await benchmarkJob(call, async (messages) => {
    expect(JSON.stringify(messages)).not.toMatch(/run-secret-a|run-secret-b/)
    return { choices: [{ message: { content: messages.length === 1 ? '["job","runs","sync","--workspace","default","--json"]' : '{}' } }] }
  }, 'run-secret-a', 'run-secret-b')
  expect(call).toHaveBeenCalledWith(['job', 'runs', 'sync', '--workspace', 'default', '--json'])
})

it.each([['old', 'failed', true], ['new', 'failed', false], ['old', 'ok', false]] as const)('checks direct failure evidence for %s / %s', async (run, outcome, correct) => {
  const replies = [['job', 'log', 'sync', '--run', 'last-failed', '--workspace', 'default', '--json'], { answer: 'first-failure' }]
  const metrics = await benchmarkJob(async () => 'exit 0\n' + JSON.stringify({ run, outcome, lines: [{ text: 'first-failure' }] }),
    async () => ({ choices: [{ message: { content: JSON.stringify(replies.shift()) } }] }), 'old', 'new', 'latest')
  expect(metrics).toMatchObject({ correct, extraCalls: 0 })
})
