import { describe, expect, it } from 'vitest'
import { excludeReportNetwork } from '../src/util/report-network.js'

describe('Linux session startup', () => {
  it('excludes network lookups until the web plugin unloads', () => {
    const report = { excludeNetwork: false }
    const dispose = excludeReportNetwork('linux', 'web', report)
    expect(report.excludeNetwork).toBe(true)
    dispose()
    expect(report.excludeNetwork).toBe(false)
  })

  it('preserves an existing --report-exclude-network and supports missing report APIs', () => {
    const report = { excludeNetwork: true }
    excludeReportNetwork('linux', 'web', report)()
    expect(report.excludeNetwork).toBe(true)
    const unsupported = {}
    excludeReportNetwork('linux', 'web', unsupported)()
    expect(unsupported).toEqual({})
    excludeReportNetwork('linux', 'web', undefined)()
  })

  it('leaves desktop and non-Linux hosts alone', () => {
    const report = { excludeNetwork: false }
    excludeReportNetwork('linux', 'desktop', report)
    excludeReportNetwork('darwin', 'web', report)
    excludeReportNetwork('win32', 'web', report)
    expect(report.excludeNetwork).toBe(false)
  })
})
