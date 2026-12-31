# Compatibility

Pins, schema guards, `dsh` host compatibility, settings migrations, and client resilience.

## `home-hosted` pin & floor

- **Pin sync:** `package.json#dependencies['home-hosted']` and `EXPECTED_RANGE` in `src/home-hosted/resolve.ts` must match (`test/resolve.test.ts` checks both and verifies `lib/index.js` is not stale).
- **Support floor:** `MIN_SUPPORTED_VERSION` (`0.22.3` — accounts arrived in `0.20.0`, custom LAN secrets and `--dir` skills in `0.22.3`). An identifiable older CLI can still be selected and marked `supported: false`; keep the tested pin, supported floor, selected CLI, running panel, and boot launcher conceptually separate.
- **Command gate:** `scripts/check-panel-commands.mjs` verifies required commands (`account shared`, `diagnose`, `bulk`, `host`, `settings`, `ddns`, `notify`) on the installed dependency and confirms the range starts at the tested version.
- **Code-split sourcemap discovery:** `src/home-hosted/panel-schema.ts` and `test/helpers/panel-schema.ts` discover hashed CLI chunks dynamically (accepting both `lazy(() => …)` and eager schemas). The test reader enforces non-zero count guards so schema extraction regressions fail CI loudly; at runtime, `config-file.ts` skips schema validation and stamping if the pinned schema cannot be read.
- **Floor-bound workarounds:** refuse `--home` after `--` (`<=0.24.9` consumes it); LAN-only panels `<=0.24` fall back to uptime identity. Delete workarounds and their tests once the floor passes them.

### Config schema & migration rules

- `writeConfig` stamps `meta.schema` read from the pinned dependency (`CONFIG_SCHEMA`) on created files (when readable).
- Existing files with a missing, older, or newer `meta.schema` are refused on write with a wire `code` (`ConfigLayoutError`/`ConfigPatchError`), reading the stamp from disk rather than the caller's object. `readConfig` stays permissive so discovery still sees older sibling panels while `status.lastError` warns via `schemaRefusal`.
- `repairPanelMigration` (`src/home-hosted/panel-migrate.ts`, also interpolated into `bin/home-hosted.mjs`) runs `migrate --dry-run` after a failed start, matches `MIGRATION_STEP_ANCHOR` (`/^migrating .+: config schema \d+ → \d+$/m`) on **untrimmed** output (`test/panel-migrate.test.ts` pins this against the dependency sourcemap), runs `migrate --yes` (which keeps `.bak` files), and retries start once — in the generated boot launcher, a stop arriving mid-migration cancels the retry (direct CLI start retries unconditionally).
- **Re-checking a `home-hosted` bump:** audit by **use** (not filename): `.hh` paths, `serverSchema`, `SERVER_MERGE_KEYS`/`CONTROL_MERGE_KEYS` (`test/config-file.test.ts`), `editableFields` nullability (`null` clears vs. `''` stores blank), `/api/settings`, and CLI subcommands. Verify schema behavior against `/api/workspaces` `configError` or `PATCH`, never `--print-config`.

## `dsh` host compatibility (`engines.dsh`)

- `engines.dsh` is the **only** field dsh's preflight (`evaluatePluginCompatibility`) evaluates; `peerDependencies` are ignored while `engines.dsh` exists.
- **Prerelease caret trap:** `^0.2.0-rc.1` expands to `>=0.2.0-rc.1 <0.3.0-0` even with `includePrerelease: true`. Supporting a new minor line requires adding a new `|| ^X.Y.0-rc.Z` clause — never widening an existing caret.
- **`dsh` upgrade checklist:**
  1. Update `engines.dsh`, `peerDependencies`, `devDependencies` (`@deepseek-ai/*`, `cordis`), and `engines.node` (`package.json`) together.
  2. Audit used host surfaces: `ctx.tools.register`; structural `ctx.get`/`ctx.inject` for `approval`, `sandboxPolicy`, `systemPrompt`, `connection`, `profileContext`, `webServer`; `settings.section` + `settings.section.icon`; `exec.agent.session`; `dsh web --port … --host … --no-open --trusted-host …`.
  3. Run dsh's own `evaluatePluginCompatibility(manifest, {}, runtimeVersion)` against both the new `engines.dsh` (must pass) and the old range (must reject) — `typecheck` and unit tests do not catch an out-of-range `engines.dsh`.

## Settings & client compatibility

- **`SETTINGS_VERSION` (`src/shared/contracts.ts`) & `src/settings.ts`:** migrate strictly on **read**, never in `update()`. A new optional field does not automatically require a version bump.
  - Keep `PRE_MERGE_SETTINGS_VERSION` fixed (`manageDsh` still depends on it).
  - Distinguish omitted optionals from explicit `null` (reject non-records for `lastAttempt`).
  - Map v3 tool names (`servers_lifecycle` → `lifecycle`, `servers_edit` → `config`) into `agentTools.autoApprove`; **never** migrate legacy `allow` into `autoApprove` (it listed available tools, not auto-approved changes).
- **Client vs. host drift:** `lib/client.js` and `lib/index.js` may briefly differ across upgrades. Read new status fields defensively as typed values (`typeof v === 'string' && v.length > 0`, never rendering `"undefined"`), keep `en` + `zh` locales in sync, keep `package.json#icon` (`./icon.svg`, sourced from upstream's 16px `logo-mark.svg`, ≤256 KiB) in `package.json#files`, and preserve dynamic `settings.section.icon` slot detection (`src/client/index.tsx`) + late-slot cleanup (`settings-nav-icon.ts`).
