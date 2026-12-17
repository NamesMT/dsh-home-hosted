import { describe, expect, it } from 'vitest'
import { networkArgs, networkPatch, validAddress, validAuthority } from '../../src/client/dsh-network.js'

const args = ['/opt/dsh.mjs', 'web', '--port', '{port}', '--host', '{displayHost}', '--no-open',
  '--trusted-host', '{displayHost}:{port}', '--trusted-host', 'localhost:{port}']
const config = { id: 'my-dsh', args, bind: 'local' }

describe('managed web remote access', () => {
  it('changes only bind for generated entries', () => {
    expect(networkPatch(config, 'local', [])).toEqual({})
    expect(networkPatch(config, 'lan', [])).toEqual({ bind: 'lan' })
    expect(networkPatch(config, '10.0.0.8', [])).toEqual({ bind: '10.0.0.8' })
  })
  it('round trips domains without touching templates or unrelated flags', () => {
    const hosts = ['dsh.example.org', 'dsh.internal:8443']
    const patch = networkPatch(config, 'local', hosts)
    expect(patch.args).toEqual([...args, '--trusted-host', hosts[0], '--trusted-host', hosts[1]])
    expect(networkArgs(patch.args!).hosts).toEqual(hosts)
    expect(networkPatch({ ...config, ...patch }, 'local', [])).toEqual({ args })
  })
  it('reads grouped and inline flags and preserves the other web options', () => {
    const row = { id: 'x', args: ['web', '--host=127.0.0.1', '--trusted-host', 'a.org', 'b.org', '--trusted-host=c.org', '--tls-key', '/path'] }
    expect(networkArgs(row.args).hosts).toEqual(['a.org', 'b.org', 'c.org'])
    expect(networkPatch(row, 'lan', ['a.org'])).toEqual({ bind: 'lan', args: ['web', '--host={displayHost}', '--tls-key', '/path', '--trusted-host', 'a.org'] })
    expect(networkPatch({ id: 'x', args: ['web'] }, 'lan', []).args).toEqual(['web', '--host', '{displayHost}'])
  })
  it('rejects wildcards, invalid IPs, URLs and option injection', () => {
    expect(validAddress('100.64.1.1')).toBe(true)
    for (const invalid of ['0.0.0.0', '1.2.3.999', 'localhost', '::', '001.2.3.4']) expect(validAddress(invalid)).toBe(false)
    for (const valid of ['dsh.home', 'dsh.example.org:8443', '10.0.0.1:80']) expect(validAuthority(valid)).toBe(true)
    for (const invalid of ['*.org', 'https://a.org', 'a/b', '--host', 'a:65536', 'a:0', 'user@host', 'a..b']) expect(validAuthority(invalid)).toBe(false)
  })
})
