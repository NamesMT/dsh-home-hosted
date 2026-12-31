# Architecture

Module map, bundle layout, service dependencies, and extension points. Rules live in [AGENTS.md](../AGENTS.md); user docs in [`docs/`](../docs/PANEL.md).

## Bundles and wire contract

`cordis.patch.yml` declares the host (`lib/index.js`) and client (`lib/client.js`) bundles.

- **Committed bundles:** both `lib/index.js` and `lib/client.js` are tracked so `link:` and git installs work without a `prepare` script. Sourcemaps and `lib/types/` are gitignored; `prepack` rebuilds everything into the npm tarball.
- **Shared contract (`src/shared/contracts.ts`):** zero imports so both esbuild bundles inline it. Node helpers live in `src/util/`; only `src/util/error.ts` is imported by the client and must remain Node-free.
- **Client externals (`scripts/build-client.mjs`):** only `react`, `react-dom`, and `react/jsx-runtime` are external. Never import `@deepseek-ai/*` into `src/client/**`.

## Module map

- `src/index.ts` — Cordis plugin entry, startup effects (`autostartWithDsh`, skills sync, 401 notice, system-prompt context), `panel.home` reload.
- `src/config.ts` — Cordis row config schema (`stateDir`, `homeHostedCommand`, `defaultEntryId`, `instanceRoots`).
- `src/rpc.ts` — `POST /api/home-hosted` envelope router and wire error codes.
- `src/service.ts` — `HomeHostedService` status assembly, instance cache, and RPC dispatch.
- `src/service/` — domain sub-services (`cli.ts`, `ui.ts`, `skills.ts`, `connection.ts`, `managed-entries.ts`, `boot-entry.ts`, `lifecycle.ts`, `panel-files.ts`).
- `src/tools.ts` — `home_hosted_cli` and `home_hosted_api` registration, `planCli`, `cliNeed`, `planApi`, `checkedUndo`, `redactSecrets`, `redactForAgent`.
- `src/settings.ts` — versioned `<stateDir>/settings.json` store and read migrations.
- `src/home-hosted/` — CLI resolution (`resolve.ts`, `launch.ts`, `node-interpreter.ts`), launchers (`launcher.ts`, `dsh-entry.ts`), panel API/control (`panel.ts`, `panel-control.ts`, `panel-migrate.ts`, `panel-console.ts`, `panel-password.ts`, `first-run-password.ts`), credentials (`token.ts`), config-file fallback (`config-file.ts`, `panel-schema.ts`, `layout.ts`), discovery (`instances.ts`, `instances-notice.ts`), CLI guard (`account-limits.ts`), status paging (`status-page.ts`).
- `src/boot/` — shared ladder (`ladder.ts`), common account/marker helpers (`common.ts`, `escape.ts`), platform providers (`systemd.ts`, `xdg.ts`, `launchd.ts`, `windows.ts`).
- `src/client/` — Settings page (`index.tsx`, `page.tsx`, `api.ts`, `locales.ts`, `section-*.tsx`, `entry-editor.tsx`, `panel-inspector.tsx`, `settings-nav-icon.ts`).
- `scripts/` — build (`build.mjs`, `build-client.mjs`), release gates (`check-panel-commands.mjs`, `check-release-version.mjs`, `release-notes.mjs`), media (`render-media.mjs`), trace metrics (`benchmark-trace.mjs`).

## Service dependencies (`src/service.ts`)

Sub-services take narrow `Pick<…>` option/collaborator interfaces (never the whole `HomeHostedService`) with one owner per piece of state and intent-named cross-resets (`forgetClient`, `askRefusedAgain`):

- `cli` — standalone (`options`, `pluginRoot`)
- `ui`, `skills`, `connection` → `cli`
- `entries` (`ManagedEntries`) → `cli`, `connection`, `() => webServer()`
- `boot` (`BootEntry`) → `cli`, `connection`
- `lifecycle` (`PanelLifecycle`) → `cli`, `connection`, `boot`, `entries`

Per-refresh `/healthz` snapshots (`HealthReads`) travel as method arguments rather than mutable fields so overlapping refreshes and actions cannot collide.

## Boot ladder & agent tools

- **Boot ladder (`src/boot/`):** `detect()` returns candidates with host-built `reason` sentences (rendered verbatim by the client — never re-derived); `status()` inspects installed artifacts; `install()`/`uninstall()` manage them; `control()` supplies supervisor start/stop commands. Subprocess execution is injected (`run`) for unit tests.
- **Agent tools (`src/tools.ts`):** thin gates over `home-hosted` CLI and `/api`; operational recipes stay in `home-hosted`'s skill so new panel features work without per-op tool definitions.
