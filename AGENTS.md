# AGENTS.md

`dsh-home-hosted` is a DeepSeek Harness (dsh) plugin connecting dsh (Settings page + agent tools) to
a pinned `home-hosted` panel (`package.json#dependencies['home-hosted']` / `EXPECTED_RANGE`).
`home-hosted` owns operational logic; this plugin owns dsh integration, discovery, permission gating,
OS boot autostart, and UI.

One package, two halves (host `src/**`, browser `src/client/**`) sharing one zero-import contract
(`src/shared/contracts.ts`). **Both bundles are committed** (`lib/index.js`, `lib/client.js`): always
rebuild after changing `src/`, since local/git installs run no `prepare` script.

## Reference docs

| File | Read when… |
| --- | --- |
| [`.agentDocs/ARCHITECTURE.md`](.agentDocs/ARCHITECTURE.md) | you need the module map, service dependencies, or extension points |
| [`.agentDocs/COMPATIBILITY.md`](.agentDocs/COMPATIBILITY.md) | you bump `home-hosted` or `dsh`, change settings/schemas, or edit release gates |
| [`.agentDocs/BOOT.md`](.agentDocs/BOOT.md) | you touch boot providers, launchers, process control, takeover, Node resolution, or Desktop |
| [`.agentDocs/GOTCHAS.md`](.agentDocs/GOTCHAS.md) | you touch validators, I/O, contracts, redaction, client state, or tests |
| [`README.md`](README.md), [`docs/`](docs/PANEL.md) | user-facing behavior (`docs/` ships; `AGENTS.md` and `.agentDocs/` do not) |

## What a change also touches

| You change… | Also update |
| --- | --- |
| an RPC endpoint | `src/shared/contracts.ts` → `src/service.ts` dispatch → `src/client/api.ts` |
| a `home-hosted` CLI/API command | `planCli`/`planApi` + `cliNeed` + `VALUE_FLAGS`/`BOOLEAN_FLAGS` in `src/tools.ts`, `test/tools.test.ts`, `test/account-limits.test.ts`, `docs/AGENT-TOOLS.md` |
| a required `home-hosted` command | `NEEDED` in `scripts/check-panel-commands.mjs`, `test/release-panel.test.ts` |
| panel discovery or foreign-panel access | `src/home-hosted/instances.ts` → `service.instances()` → `instances-notice.ts`, `docs/WORKSPACES.md` |
| the `home-hosted` pin or floor | `package.json#dependencies`, `EXPECTED_RANGE` / `MIN_SUPPORTED_VERSION` in `src/home-hosted/resolve.ts`, `pnpm-lock.yaml`, `pnpm build`, `.agentDocs/COMPATIBILITY.md` |
| `dsh` compatibility | `engines.dsh`, `peerDependencies`, devDependencies, `evaluatePluginCompatibility` check (`.agentDocs/COMPATIBILITY.md`) |
| a persisted setting | `src/settings.ts` (read migration), `SETTINGS_VERSION` in `src/shared/contracts.ts` only when needed, `test/settings.test.ts` |
| a boot provider or launcher | `src/boot/<provider>.ts` → `src/boot/ladder.ts` → `test/boot/` → `docs/BOOT.md` & `.agentDocs/BOOT.md` |
| a client UI string or view | both `en` and `zh` in `src/client/locales.ts`, `pnpm build:client`; run `pnpm media` if a GIF scene/caption changed |
| published package files or artwork | `package.json#files`, `package.json#icon` (`./icon.svg`), `test/docs.test.ts`, `test/resolve.test.ts` |

## Commands

```sh
pnpm typecheck && pnpm test && pnpm build        # Linux CI gate
pnpm exec vitest run test/client -t <name>       # focused run
pnpm build:host                                  # rebuild lib/index.js only
pnpm build:client                                # rebuild lib/client.js only
node scripts/check-panel-commands.mjs            # verify pinned home-hosted commands
node scripts/check-release-version.mjs <ver>     # verify next release version
pnpm media                                       # regenerate assets/settings.gif (CI checks freshness)
gh workflow run platform-gate.yml                # Windows & macOS suites (-f os=windows|macos)
gh workflow run next-panel.yml                   # suite against home-hosted main (-f ref=<ref>)
HOME_HOSTED_SMOKE_CLI=<cli.mjs> pnpm exec vitest run test/panel-smoke.test.ts  # real disposable panel
```

- Keep `pnpm-workspace.yaml` intact (`allowBuilds: esbuild`, `minimumReleaseAge: 0`).
- Test UI manually only in a throwaway profile (`dsh plugin --profile scratch add .`). Never install
  real boot entries, invoke real service managers, touch `~/.home-hosted` / port `3999`, or restart
  the running harness.

## Core rules

### Entries, roots, and config
- **Root precedence (`src/util/paths.ts`):** `$HHOSTED_HOME` → explicit `panel.home` → existing `<stateDir>/panel` → eligible existing `~/.home-hosted` (established installs only) → new `<stateDir>/panel`. Changing `panel.home` reloads the plugin and leaves the previous panel running.
- **Managed-entry ownership:** policy reconciliation owns `autostart`, `onPortConflict`, `persistent`, and `stop.killPortHolders`. Snapshot before adopting — `{ id }` alone marks a plugin-created entry, so record absent keys at schema defaults so restore-vs-delete works. Toggling off pauses a plugin-created entry hosting this session instead of deleting it. Launcher repair may also update command/args/cwd on plugin-created entries.
- **Bare `dsh` & pinning:** use bare `dsh` when the project's local shim resolves to the pinned dsh image, or as fallback when no launcher applies (PATH-only or unresolved launches). Only the running image may establish a new pin (`repin`, including a project-declared `dsh`); a newer unrelated PATH copy never displaces it.
- **Write paths:** ordinary managed-panel server create/edit/delete RPCs require a writable panel client (no silent file fallback). Managed-entry reconciliation uses `/api` first and falls back to atomic `.hh/<workspace>/servers.config.json` writes (two-phase add when panel is live). Foreign-panel `via: 'file'` is explicit.
- **Schema & migrations:** stamp `meta.schema` from the pinned release (`panel-schema.ts`) on created files; refuse writes when on-disk `meta.schema` mismatches (carry a wire `code`), keeping discovery reads permissive. Only `home-hosted migrate` lifts schemas (`MIGRATION_STEP_ANCHOR` on `migrate --dry-run` untrimmed output; cancel retry on stop). Refuse pre-0.7 roots (`isLegacyRoot`).
- **Workspace keying:** key every read, write, and UI selection by `(workspace, id)`; omitted workspace means `default` (the only reconciled workspace).
- **Settings migrations:** migrate strictly on **read** (`src/settings.ts`), never in `update()`. Preserve `PRE_MERGE_SETTINGS_VERSION` and never migrate legacy `allow` into `autoApprove`.

### Credentials, agent tools, and other panels
- **Shared account (`agents`):** created once automatically per profile and panel (`mayCreateUnasked`); only `panel.reclaimToken` rotates it, and explicit foreign `via: 'api'` creates an absent one without rotating. Polls, browsing, and agent tools never create or rotate credentials. Never write `.shared-credential` directly.
- **Thin gates & scope parity:** `planCli`/`planApi` classify calls (`read`, `lifecycle`, `config`, `maintenance`, `refuse`). Because CLI runs as the local owner, `cliNeed` holds every CLI command to the shared account's scopes and workspace/server limits before prompting (including under Full access). `settings` CLI writes require `admin` scope (`settings set|patch` and `settings tls clear` also set `always`; `settings tls set` follows ordinary maintenance approval); refuse out-of-sandbox file I/O (`logs --out`, `patch --file <path>` except `-`). Never add per-operation tools.
- **No `/_hh` bypasses or open `/api` routes, explicit redaction:** never read `run.json`'s local control token into plugin HTTP calls, and never open an unauthenticated `/api` route. Pass agent tool outputs through `redactSecrets` and `redactForAgent` (`firstRunPassword.password` + webhook `headers`), and test redaction through registered tool execution — not helper-only unit tests.
- **Password reset target:** `panel.resetPassword` must always name the user's default/admin account ID explicitly (never bare `account reset`, which can overwrite the plugin's account).

### Boot, processes, and client
- **Read [`.agentDocs/BOOT.md`](.agentDocs/BOOT.md)** before changing boot providers, launchers, `panel.start`/`stop`/`takeover`, Node interpreter resolution, or Desktop handling.
- **Harness handoff (`Restart dsh`):** requires a managed web entry in the selected workspace, a live port conflict, and a listener owned by this process; never substitute a blanket port kill.
- **Client bundle & resilience:** CJS with only `react`, `react-dom`, `react/jsx-runtime` external (never import `@deepseek-ai/*` into `src/client/**`). Every visible string needs `en` and `zh`. Read `ok: false` inside successful RPC envelopes; treat new response fields as optional values.

## Working and releasing

- **Audit sibling paths and add a failing regression case:** when fixing a guard, check sibling paths (`planCli` vs. `planApi`, managed vs. foreign, web vs. Desktop), break the guard to confirm the test fails, and drive real implementations where stubs cannot prove the behavior.
- **Update behavior docs in the same change** (`README.md`, `docs/`, `.agentDocs/`). Quote hashes, paths, and versions from source; state what was not verified.
- **Conventional commits:** `changelogen` generates `CHANGELOG.md` and release notes from commit subjects — split distinct features/fixes into separate commits before releasing. Below 1.0, **minor** = breaking change (`!` or `BREAKING CHANGE:`); **patch** = fixes and non-breaking features. Never hand-edit `package.json#version` or `CHANGELOG.md`.
- **Release order:** release `home-hosted` first, raise the pin here, rebuild `lib/`, pass `check-panel-commands.mjs`, then dispatch:

```sh
gh workflow run release.yml -f version=<version>   # -f dry-run=true to rehearse
```
