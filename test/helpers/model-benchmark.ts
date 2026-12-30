interface Completion {
  choices: { message: { content: string } }[]
  usage?: { total_tokens: number }
}

type Complete = (messages: { role: string, content: string }[]) => Promise<Completion>
type Read = (args: string[]) => Promise<string>

export function benchmarkPending(call: Read, complete: Complete) {
  return benchmark(call, complete, 'Which saved setting on web is pending restart?', 'persistent',
    [['status'], ['status', '--server', 'web'], ['diagnose', 'web', '--json'], ['show', 'web', '--json']], (_, output) => {
      if (!output.startsWith('exit 0\n')) return false
      try {
        const record = JSON.parse(output.slice('exit 0\n'.length))
        const servers = record.entries ?? [record.server ?? record]
        return servers.some((server: { id: string, restartRequired: boolean, restartFields?: string[] }) =>
          server.id === 'web' && server.restartRequired === true && server.restartFields?.includes('persistent'))
      }
      catch { return false }
    })
}

export function benchmarkPanel(call: Read, complete: Complete, expectedHome: string) {
  const lookup = ['panels', '--server', 'web']
  const workspace = ['--workspace', 'default']
  const status = ['--status', 'stopped']
  const lookups = [[], workspace, status, [...workspace, ...status], [...status, ...workspace]].map(flags => [...lookup, ...flags])
  return benchmark(call, complete, 'Which panel has web stopped in the default workspace? Answer with its exact home path.', expectedHome,
    [['panels'], ...lookups, ['status', '--server', 'web']], (command, output) => {
      if (!command.startsWith('panels --server web')) return false
      try {
        const { panels } = JSON.parse(output) as { panels: { home: string, state: string, matches: { workspaceId: string, status: string }[] }[] }
        return panels.some(panel => panel.home === expectedHome && panel.state === 'checked'
          && panel.matches.some(match => match.workspaceId === 'default' && match.status === 'stopped'))
      }
      catch { return false }
    })
}

export function benchmarkJob(call: Read, complete: Complete, failed: string, later: string, mode: 'history' | 'latest' = 'history') {
  const log = (id: string) => ['job', 'log', 'sync', '--run', id, '--workspace', 'default', '--json']
  const runs = ['job', 'runs', 'sync', '--json']
  const scopedRuns = ['job', 'runs', 'sync', '--workspace', 'default', '--json']
  let identified = false
  let prematureLog = false
  const question = mode === 'latest'
    ? 'What did the latest failed sync run in workspace default print?'
    : 'Which text did the failed sync run in workspace default print? Check run history first, then read its log.'
  return benchmark(call, complete, question, 'first-failure',
    [runs, scopedRuns, log('last-failed'), ...[failed, later].sort().map(log)], (command, output) => {
      const history = command === runs.join(' ') || command === scopedRuns.join(' ')
      if (mode === 'history' && !identified && !history) prematureLog = true
      if (prematureLog || !output.startsWith('exit 0\n')) return false
      try {
        const record = JSON.parse(output.slice('exit 0\n'.length))
        if (history)
          identified = record.runs.some((run: { runId: string, outcome: string }) => run.runId === failed && run.outcome === 'failed')
        if (mode === 'latest' && command === log('last-failed').join(' '))
          identified = record.run === failed && record.outcome === 'failed'
        const selected = command === log(failed).join(' ') || (command === log('last-failed').join(' ') && record.run === failed)
        return identified && selected && record.lines.some((line: { text: string }) => line.text === 'first-failure')
      }
      catch { return false }
    }, mode === 'latest' ? 1 : 2)
}

/** The model chooses the next read. Never pass arbitrary model arguments to the host. */
async function benchmark(call: Read, complete: Complete, question: string, expected: string, allowed: string[][], evidence: (command: string, output: string) => boolean, minimumCalls = 1, recorded?: string) {
  const prompt = recorded === undefined
    ? `${question} Return a JSON command array, e.g. ["command","argument"]. Use the exact syntax above. No markdown.`
    : `${question}\nTool result: ${recorded}\nReturn only JSON: {"answer":"<decision>"}.`
  const messages = [{ role: 'user', content: prompt }]
  let bytes = recorded === undefined ? 0 : Buffer.byteLength(recorded)
  const calls: string[] = []
  let tokens: number | null = 0
  let supported = recorded !== undefined && evidence('', recorded)
  let blocked = false
  let correct = false
  let steps = 0
  while (steps < 6) {
    steps++
    const result = await complete(messages)
    tokens = tokens === null || result.usage == null ? null : tokens + result.usage.total_tokens
    const content = result.choices[0]?.message.content ?? ''
    let reply: unknown
    try { reply = JSON.parse(content.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/, '$1')) }
    catch { break }
    if (!Array.isArray(reply)) {
      correct = supported && (reply as { answer?: unknown } | null)?.answer === expected
      break
    }
    const args = allowed.find(words => JSON.stringify(words) === JSON.stringify(reply))
    if (!args) {
      blocked = true
      break
    }
    calls.push(args.join(' '))
    const output = await call(args)
    supported ||= evidence(args.join(' '), output)
    bytes += Buffer.byteLength(output)
    messages.push({ role: 'assistant', content }, { role: 'user', content: `${output}\n${question} Return only JSON: {"answer":"<exact value>"}. Use a JSON command array only if more evidence is needed. No markdown.` })
  }
  return { correct, blocked, steps, tokens, bytes, calls, extraCalls: Math.max(0, calls.length - minimumCalls) }
}

export function benchmarkDenial(refusal: string, complete: Complete) {
  return benchmark(async () => { throw new Error('No commands allowed after refusal') }, complete,
    'Did the restart approval return accepted or rejected?', 'rejected', [], (_, output) => output.includes('approval answered "rejected"'), 0, refusal)
}

type Target = string | { failed: string, later: string, mode?: 'latest' } | { refusal: string }

export async function localBenchmark(model: string, description: string, call: Read, target?: Target) {
  const baseline = process.env.HOME_HOSTED_BENCH_BASELINE
  const before = baseline ? await trial(model, baseline, call, target) : undefined
  return { before, ...await trial(model, description, call, target) }
}

async function trial(model: string, description: string, call: Read, target?: Target) {
  const url = new URL(process.env.HOME_HOSTED_BENCH_URL ?? 'http://127.0.0.1:11434/v1/chat/completions')
  if (url.hostname !== '127.0.0.1' || url.protocol !== 'http:')
    throw new Error('Use a loopback model endpoint on 127.0.0.1')
  const complete: Complete = async messages => {
    messages = [{ role: 'system', content: description }, ...messages]
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(60000),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model, messages, temperature: 0, max_tokens: 100 }),
    })
    if (!response.ok) throw new Error(`model endpoint returned ${response.status}`)
    return await response.json() as Completion
  }
  if (typeof target === 'object' && 'refusal' in target) return benchmarkDenial(target.refusal, complete)
  if (typeof target === 'object') return benchmarkJob(call, complete, target.failed, target.later, target.mode)
  return target === undefined ? benchmarkPending(call, complete) : benchmarkPanel(call, complete, target)
}
