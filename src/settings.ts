/**
 * The plugin's own settings, kept in a 0600 JSON file under its state directory.
 *
 * These are the things a person toggles; the Cordis row config stays for
 * operator overrides only, so neither surface can silently overwrite the other.
 */
import { APPROVAL_CLASSES, DEFAULT_SETTINGS, isOnPortConflict } from './shared/contracts.js'
import type { ApprovalClass, EntryIntent, PluginSettings, SettingsPatch } from './shared/contracts.js'
import { isBootMechanismName, isRecord, SETTINGS_VERSION } from './shared/contracts.js'
import { readJson, writeJsonAtomic } from './util/fsx.js'
import { defaultIntent } from './home-hosted/entries.js'

/**
 * Before version 4 the list named tools, one per kind of change; each maps onto the class that
 * tool's changes now belong to, so what a person ticked keeps running without asking.
 */
const TOOL_TO_CLASS: Record<string, ApprovalClass> = {
  servers_lifecycle: 'lifecycle',
  servers_edit: 'config',
  maintenance: 'maintenance',
}

function approvalClass(value: unknown): ApprovalClass | null {
  if (typeof value !== 'string')
    return null
  if ((APPROVAL_CLASSES as readonly string[]).includes(value))
    return value as ApprovalClass
  return TOOL_TO_CLASS[value] ?? null
}

/** A panel home a person typed: trimmed, or `null` for "choose automatically". */
function panelHome(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function normalizeIntent(value: Partial<EntryIntent> | null | undefined, fallbackId: string): EntryIntent {
  const base = defaultIntent(typeof value?.id === 'string' && value.id.length > 0 ? value.id : fallbackId)
  return {
    id: base.id,
    autostart: typeof value?.autostart === 'boolean' ? value.autostart : base.autostart,
    // Absent means a stored intent from before persistence existed: it wants it.
    persistent: typeof value?.persistent === 'boolean' ? value.persistent : base.persistent,
    // Only a policy the panel's own schema parses may reach the config it boots from.
    onPortConflict: isOnPortConflict(value?.onPortConflict) ? value.onPortConflict : base.onPortConflict,
    stopKillPortHolders: typeof value?.stopKillPortHolders === 'boolean' ? value.stopKillPortHolders : base.stopKillPortHolders,
  }
}

/**
 * The release that introduced `manageDsh`. A file older than it expressed management only by
 * holding an intent for the harness entry, so `manageDsh` is read out of that intent. Bound to that
 * release, never the current `SETTINGS_VERSION`: bumping the stamp for an unrelated field must not
 * re-run the reading over a file that already speaks the current shape.
 */
const PRE_MERGE_SETTINGS_VERSION = 2

/** `auto` is this file's own value; the mechanisms themselves come from the shared list. */
function isBootMechanism(value: unknown): value is PluginSettings['autostart']['mechanism'] {
  return value === 'auto' || isBootMechanismName(value)
}

/**
 * `lastAttempt` narrowed for the page: a record with the shape it can render.
 *
 * Delegates the "is it an object" half to the shared predicate rather than repeating it —
 * the name and the narrowed type are what this wrapper is for.
 */
function isBootAttempt(value: unknown): value is NonNullable<PluginSettings['autostart']['lastAttempt']> {
  return isRecord(value)
}


function normalize(raw: Partial<PluginSettings> | null, fallbackEntryId: string): PluginSettings {
  const entries = Array.isArray(raw?.entries)
    ? raw.entries.map(intent => normalizeIntent(intent, fallbackEntryId))
    : []
  // `allow` meant "which of the tools exist", and every tool being listed was the *default*, not a
  // decision. It cannot become `autoApprove` — that would read the old default as "run everything
  // without asking", which is the opposite of what it said. A file carrying `allow` therefore gets
  // an empty `autoApprove` and is asked about every change, which is the safe reading of a list the
  // person never chose.
  const declaredAuto = Array.isArray(raw?.agentTools?.autoApprove) ? raw.agentTools.autoApprove : null
  const autoApprove = declaredAuto === null
    ? [...DEFAULT_SETTINGS.agentTools.autoApprove]
    : [...new Set(declaredAuto.map(approvalClass).filter(value => value !== null))]
  const legacyFile = (typeof raw?.version === 'number' ? raw.version : 1) < PRE_MERGE_SETTINGS_VERSION
  // Only a real attempt is kept. `lastAttempt?: BootAttempt` means *absent or an
  // object*, and spreading anything else through broke that: a file (or an RPC patch)
  // carrying an explicit `null` — which is what a cleared optional looks like once it
  // has been written back — reached the page as `null`, and `bootAttemptView` reads
  // `.ok` off it, so the Boot section crashed on render. A non-object is treated as
  // "no attempt kept", which is what the field means.
  const attempt = raw?.autostart?.lastAttempt
  return {
    version: SETTINGS_VERSION,
    autostart: {
      enabled: raw?.autostart?.enabled === true,
      mechanism: isBootMechanism(raw?.autostart?.mechanism) ? raw.autostart.mechanism : 'auto',
      ...(isBootAttempt(attempt) ? { lastAttempt: attempt } : {}),
    },
    // A pre-0.2.0 file expressed management only by holding an intent for the
    // harness entry; the page's toggle needs the flag it never had.
    manageDsh: raw?.manageDsh === true
      || (legacyFile && entries.some(entry => entry.id === fallbackEntryId)),
    entries,
    panel: {
      // An integer in range, or nothing: the panel's schema rejects anything else,
      // and a value it cannot parse stops it booting at all.
      port: typeof raw?.panel?.port === 'number' && Number.isInteger(raw.panel.port) && raw.panel.port >= 1 && raw.panel.port <= 65535
        ? raw.panel.port
        : null,
      home: panelHome(raw?.panel?.home),
    },
    // Absent means on: dsh sessions should know the panel this plugin installs.
    dshSkill: raw?.dshSkill === undefined ? DEFAULT_SETTINGS.dshSkill : raw.dshSkill === true,
    authNotice: raw?.authNotice === undefined ? DEFAULT_SETTINGS.authNotice : raw.authNotice === true,
    // Absent means on: a stale token is a fault to repair, not a setting to opt into.
    reclaimToken: raw?.reclaimToken === undefined ? DEFAULT_SETTINGS.reclaimToken : raw.reclaimToken === true,
    // Absent means on: a plugin that owns one panel should say so by default.
    instancesNotice: raw?.instancesNotice === undefined ? DEFAULT_SETTINGS.instancesNotice : raw.instancesNotice === true,
    /**
     * Absent means on, deliberately: an existing file predates this setting, and the
     * behaviour it enables is what those installs already wanted — a panel they use
     * through dsh, reachable without clicking Start. Only an explicit `false` turns it
     * off, so a person who opts out keeps that choice across upgrades.
     */
    autostartWithDsh: raw?.autostartWithDsh === undefined ? DEFAULT_SETTINGS.autostartWithDsh : raw.autostartWithDsh === true,
    uiStyle: raw?.uiStyle === 'compact' ? 'compact' : 'detailed',
    agentTools: {
      // Absent means on. An explicit false is honoured: it is the person switching the whole
      // surface off to keep it out of the model's context.
      enabled: raw?.agentTools?.enabled === undefined
        ? DEFAULT_SETTINGS.agentTools.enabled
        : raw.agentTools.enabled === true,
      // Absent means ask about everything; a list names what runs without asking.
      autoApprove,
    },
    cli: {
      prefer: raw?.cli?.prefer === 'global' ? 'global' : 'pinned',
    },
  }
}

export class SettingsStore {
  private current: PluginSettings
  private readonly listeners = new Set<(settings: PluginSettings) => void>()

  constructor(
    readonly file: string,
    private readonly fallbackEntryId: string,
  ) {
    this.current = normalize(readJson<Partial<PluginSettings>>(file), fallbackEntryId)
  }

  get(): PluginSettings {
    return this.current
  }

  /** The intent for an entry, materialising the default when it has none yet. */
  intentFor(id: string): EntryIntent {
    return this.current.entries.find(entry => entry.id === id) ?? defaultIntent(id)
  }

  update(patch: SettingsPatch): PluginSettings {
    const next = normalize({
      // A patch is not a legacy file: the migration belongs to reading one.
      version: SETTINGS_VERSION,
      autostart: { ...this.current.autostart, ...(patch.autostart ?? {}) },
      manageDsh: patch.manageDsh ?? this.current.manageDsh,
      entries: patch.entries ?? this.current.entries,
      panel: { ...this.current.panel, ...(patch.panel ?? {}) },
      authNotice: patch.authNotice ?? this.current.authNotice,
      reclaimToken: patch.reclaimToken ?? this.current.reclaimToken,
      dshSkill: patch.dshSkill ?? this.current.dshSkill,
      instancesNotice: patch.instancesNotice ?? this.current.instancesNotice,
      autostartWithDsh: patch.autostartWithDsh ?? this.current.autostartWithDsh,
      uiStyle: patch.uiStyle ?? this.current.uiStyle,
      agentTools: { ...this.current.agentTools, ...(patch.agentTools ?? {}) },
      cli: { ...this.current.cli, ...(patch.cli ?? {}) },
    }, this.fallbackEntryId)
    this.current = next
    writeJsonAtomic(this.file, next, 0o600)
    for (const listener of this.listeners)
      listener(next)
    return next
  }

  onChange(listener: (settings: PluginSettings) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}
