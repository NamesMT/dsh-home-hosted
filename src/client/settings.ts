/**
 * Settings patch diffing. `settings.update` receives only the keys the user
 * actually changed, so a save never round-trips untouched live state back to
 * the host (which would freeze values that are still inheriting defaults).
 */
import type { ApprovalClass, PluginSettings, SettingsPatch } from '../shared/contracts.js'
import { APPROVAL_CLASSES, isRecord } from '../shared/contracts.js'

export type { SettingsPatch } from '../shared/contracts.js'


function valuesEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  // Arrays (and anything non-primitive) compare by value: they are replaced
  // wholesale by the host, never merged.
  try {
    return JSON.stringify(left) === JSON.stringify(right)
  }
  catch {
    return false
  }
}

/** Keep only the keys of `next` whose value differs from `base`, descending into plain objects. */
export function diffObject<T extends Record<string, unknown>>(
  base: Partial<T>,
  next: Partial<T>,
): Partial<T> {
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(next)) {
    const before = (base as Record<string, unknown>)[key]
    const after = (next as Record<string, unknown>)[key]
    if (isRecord(before) && isRecord(after)) {
      const child = diffObject(before, after)
      if (Object.keys(child).length > 0) out[key] = child
    }
    else if (!valuesEqual(before, after)) {
      out[key] = after
    }
  }
  return out as Partial<T>
}

/** Diff two plugin settings snapshots down to the changed subtree. */
export function diffSettings(base: PluginSettings, next: PluginSettings): SettingsPatch {
  return diffObject(
    base as unknown as Record<string, unknown>,
    next as unknown as Record<string, unknown>,
  ) as SettingsPatch
}

/** Add or remove one class from the auto-approve list, keeping {@link APPROVAL_CLASSES} order. */
export function toggleAllowed(
  allow: readonly ApprovalClass[],
  name: ApprovalClass,
  enabled: boolean,
): ApprovalClass[] {
  const set = new Set(allow)
  if (enabled) set.add(name)
  else set.delete(name)
  return APPROVAL_CLASSES.filter(candidate => set.has(candidate))
}
