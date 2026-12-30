import { createHash } from 'node:crypto'
import { createInterface } from 'node:readline'
import process from 'node:process'

const metrics = {
  steps: 0, attemptsWithoutMessage: 0, tokens: 0, calls: 0, panelCalls: 0,
  repeatedPanelCalls: 0, skillLoads: 0, skillBytes: 0,
  possibleSourceInspections: 0, panelRefusals: 0, toolErrors: 0, resultTextBytes: 0,
}
const approvals = { 'allowed-once': 0, rejected: 0, cancelled: 0, unavailable: 0 }
const asked = new Set()
const decided = new Set()
const pending = new Map()
const seenPanelCalls = new Set()
let line = 0
try {
  for await (const raw of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
    line++
    if (!raw.trim()) continue
    const { type, data, version, id } = JSON.parse(raw)
    if (line === 1 && type === 'session' && version === 4 && typeof id === 'string' && id)
      continue
    if (type === 'session') throw Error()
    if (typeof type !== 'string' || !data || typeof data !== 'object') throw Error()
    if (type === 'assistant/attempt') metrics.attemptsWithoutMessage++
    if (type === 'assistant/message') {
      metrics.steps++
      const total = data.usage?.totalTokens
      metrics.tokens = metrics.tokens !== null && Number.isSafeInteger(total) && total >= 0 ? metrics.tokens + total : null
    }
    if (type === 'approval/asked') {
      if (typeof data.id !== 'string' || !data.id || asked.has(data.id) || decided.has(data.id)) throw Error()
      asked.add(data.id)
    }
    if (type === 'approval/decided') {
      if (!asked.delete(data.id) || !Object.hasOwn(approvals, data.outcome)) throw Error()
      decided.add(data.id)
      approvals[data.outcome]++
    }
    if (type === 'tool/call') {
      const { name, callId, arguments: args } = data
      if (!callId || pending.has(callId) || typeof args !== 'string' || typeof name !== 'string') throw Error()
      const panel = name === 'home_hosted_cli' || name === 'home_hosted_api'
      let skill = false
      if (name === 'skill') {
        try { skill = JSON.parse(args)?.name === 'home-hosted' }
        catch { /* An invalid call can still have a tool result. */ }
      }
      pending.set(callId, { panel, skill })
      metrics.calls++
      if (panel) {
        metrics.panelCalls++
        const digest = createHash('sha256').update(name).update(args).digest('hex')
        if (seenPanelCalls.has(digest)) metrics.repeatedPanelCalls++
        seenPanelCalls.add(digest)
      }
      else if (/\b(?:node_modules|dist|lib|src)\x2f|\.[cm]?[jt]sx?\b/i.test(args.replaceAll('\\', '/')))
        metrics.possibleSourceInspections++
    }
    if (type === 'tool/result') {
      const { toolCallId, content, isError } = data.message
      const call = pending.get(toolCallId)
      if (!call) throw Error()
      const result = content.filter(block => block.type === 'text').map(block => block.text).join('')
      if (call.skill && !isError) {
        metrics.skillLoads++
        metrics.skillBytes += Buffer.byteLength(result)
      }
      if (call.panel && result.startsWith('refused:')) metrics.panelRefusals++
      if (isError) metrics.toolErrors++
      metrics.resultTextBytes += Buffer.byteLength(result)
      pending.delete(toolCallId)
    }
  }
  if (!metrics.steps && !metrics.calls && !metrics.attemptsWithoutMessage) throw Error()
  if (!metrics.steps) metrics.tokens = null
  console.log(JSON.stringify({ ...metrics, approvals, outstandingApprovals: asked.size, outstandingCalls: pending.size }))
}
catch {
  console.error(`Invalid or unmatched DSH event near line ${line}. Supply one session as JSON Lines.`)
  process.exitCode = 1
}
