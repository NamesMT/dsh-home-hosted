/** The `SectionProps` a section needs to render at all, with a test's own overrides. */
import type { SectionProps } from '../../src/client/props.js'
import type { HomeHostedStatus } from '../../src/shared/contracts.js'
import { englishTranslator } from '../../src/client/locales.js'

export function sectionProps(
  status: HomeHostedStatus,
  overrides: Partial<SectionProps> = {},
): SectionProps {
  return {
    t: englishTranslator,
    status,
    // A section's mutations are the caller's business; a test that cares replaces these.
    run: async () => ({ ok: true, value: null }),
    updateSettings: () => {},
    busy: null,
    uiStyle: 'detailed',
    ...overrides,
  }
}
