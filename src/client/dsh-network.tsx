import { useState } from 'react'
import type { ServerEntry, ServerEntryPatch } from '../shared/contracts.js'
import { rpc } from './api.js'
import type { SectionProps } from './props.js'
import { Button, Details, Hint, Note, Select } from './ui.js'

const automatic = new Set(['{displayHost}:{port}', 'localhost:{port}'])

export function validAddress(value: string): boolean {
  const parts = value.split('.')
  return parts.length === 4 && parts.every(p => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)
    && Number(parts[0]) > 0 && Number(parts[0]) < 224
}

export function validAuthority(value: string): boolean {
  const [host, port, ...rest] = value.split(':')
  if (!host || host.length > 253 || rest.length || (port !== undefined && (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535)))
    return false
  if (/^[\d.]+$/.test(host)) return validAddress(host)
  return host.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))
}

// Commander accepts repeated flags, multiple values and --trusted-host=value.
// Leave the generated templated authorities in place when editing extra hosts.
export function networkArgs(args: string[]) {
  const hosts: string[] = []
  const keep: string[] = []
  const add = (host: string) => {
    if (automatic.has(host)) keep.push('--trusted-host', host)
    else hosts.push(host)
  }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--') {
      keep.push(...args.slice(i))
      break
    }
    if (arg === '--trusted-host') {
      while (args[i + 1] && !args[i + 1]!.startsWith('-')) add(args[++i]!)
    }
    else if (arg.startsWith('--trusted-host=')) add(arg.slice('--trusted-host='.length))
    else keep.push(arg)
  }
  return { hosts, keep }
}

export function networkPatch(config: ServerEntry, bind: string, hosts: string[]): ServerEntryPatch {
  const patch: ServerEntryPatch = {}
  const original = config.args ?? []
  const parsed = networkArgs(original)
  const changed = JSON.stringify(hosts) !== JSON.stringify(parsed.hosts)
  const args = [...(changed ? parsed.keep : original)]
  const end = args.indexOf('--')
  const insert = end < 0 ? args.length : end
  const extra: string[] = []
  if (bind !== (config.bind ?? 'local')) {
    patch.bind = bind
    let found = false
    for (let i = 0; i < insert; i++) {
      if (args[i] === '--host') {
        args[++i] = '{displayHost}'
        found = true
      }
      else if (args[i]!.startsWith('--host=')) {
        args[i] = '--host={displayHost}'
        found = true
      }
    }
    if (!found) extra.push('--host', '{displayHost}')
  }
  if (changed) {
    for (const host of hosts) extra.push('--trusted-host', host)
  }
  args.splice(insert, 0, ...extra)
  if (JSON.stringify(args) !== JSON.stringify(original)) patch.args = args
  return patch
}

export function DshNetwork({ config, status, run, busy, t }: Pick<SectionProps, 'status' | 'run' | 'busy' | 't'> & { config: ServerEntry }) {
  const current = config.bind ?? 'local'
  const [mode, setMode] = useState(current === 'local' || current === 'lan' ? current : 'custom')
  const [ip, setIp] = useState<string | null>(mode === 'custom' ? current : null)
  const saved = networkArgs(config.args ?? []).hosts
  const [list, setList] = useState(saved.join('\n'))
  const bind = mode === 'custom' ? (ip ?? '').trim() : mode
  const edited = list !== saved.join('\n')
  const hosts = !edited ? saved : [...new Set(list.split(/[\n,]/).map(s => s.trim().toLowerCase()).filter(Boolean))]
  const badIp = mode === 'custom' && !validAddress(bind)
  const badHost = edited ? hosts.find(host => !validAuthority(host)) : undefined
  const patch = networkPatch(config, bind, hosts)
  const disabled = busy !== null || !status.panel.reachable
  const save = () => run('dsh.network', () => rpc('servers.update', { id: config.id, workspace: status.workspace, patch }))
  return (
    <Details label={t('networkTitle')}>
      <div className="hh-field-block">
        <span className="hh-field-label">{t('networkBind')}</span>
        <Select label={t('networkBind')} disabled={disabled} value={mode} onChange={(next) => {
          if (next === 'custom' && ip === null) setIp(status.lanAddress ?? '')
          setMode(next)
        }} options={[
          { value: 'local', label: t('networkLocal') },
          { value: 'lan', label: t('networkLan') },
          { value: 'custom', label: t('networkCustom') },
        ]} />
        {mode === 'custom' && <input className="hh-input" aria-label={t('networkCustom')} aria-invalid={badIp}
          disabled={disabled} value={ip ?? ''} onChange={e => setIp(e.target.value)} />}
        {badIp && <Note tone="warn">{t('networkBadIp')}</Note>}
      </div>
      <label className="hh-field-block">
        <span className="hh-field-label">{t('networkHosts')}</span>
        <textarea className="hh-input" rows={3} spellCheck={false} disabled={disabled} aria-invalid={!!badHost}
          placeholder={'dsh.example.com\ndsh.internal:8443'} value={list} onChange={e => setList(e.target.value)} />
      </label>
      {badHost && <Note tone="warn">{t('networkBadHost', { host: badHost })}</Note>}
      <Hint>{t('networkHint')}</Hint>
      <div>
        <Button busy={busy === 'dsh.network'} disabled={disabled || badIp || !!badHost || !Object.keys(patch).length}
          onClick={() => { void save() }}>{t('serversSave')}</Button>
      </div>
      <Hint>{t(status.panel.reachable ? 'networkRestart' : 'networkOffline')}</Hint>
    </Details>
  )
}
