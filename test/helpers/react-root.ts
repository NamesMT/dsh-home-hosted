import { afterEach, beforeEach, vi } from 'vitest'

export { createRoot } from 'react-dom/client'

beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true) })
afterEach(() => { vi.unstubAllGlobals() })
