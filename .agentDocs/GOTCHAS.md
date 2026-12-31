# Gotchas

Cross-cutting validation, I/O, contract, client, and testing traps. For boot providers, launchers,
process control, Node resolution, and Desktop, read [`.agentDocs/BOOT.md`](BOOT.md).

## Guards, lists, and validation

- **Derive unions from const arrays:** use `type X = (typeof LIST)[number]` so membership is compiler-checked. Pin copied panel enums (`ON_PORT_CONFLICT_POLICIES`, merge keys) against `home-hosted`'s sourcemap (`test/helpers/panel-schema.ts`, `test/config-file.test.ts`).
- **Validate path segments everywhere:** workspace and server IDs entering file paths must reject traversal (`..`, `/`, `\`) on both managed and foreign-file branches (`src/home-hosted/layout.ts`, `panel.ts`).
- **Strict integer parsing:** reject `Number.parseInt` prefixes (`0x10` → `0`); require `/^[+-]?\d+$/` + `Number.isSafeInteger`.
- **Audit sibling branches:** when tightening a guard in `planCli`, check `planApi` and `cliNeed`; when fixing managed writes, check foreign-panel writes.
- **Typo suggestions (`src/util/suggest.ts`):** valid inputs have no typo; bound edit distance in absolute terms as well as ratio, and test negative cases so wrong hints stay silent.

## I/O and encoding

- **Refuse missing slice boundaries:** `indexOf('\n', at)` returns `-1` at EOF (`slice(at, -1)` drops the last character) — normalize `\r\n` and throw when absent. Preserve LF, CRLF, and CR in `scripts/release-notes.mjs`.
- **UTF-8 safe console tail reads (`src/home-hosted/panel-console.ts`):** never decode fixed byte slices independently (splits multibyte chars into `U+FFFD`) and never assume a fixed byte window holds `N` lines. Grow backwards counting `0x0A` bytes (`N + 1` separators), join rotated `.1` + live as raw text (no invented newline), then decode once (or use `StringDecoder`).

## Panel contracts, redaction, and client state

- **Snapshot sentinel (`{ id }`):** an entry snapshot holding `{ id }` alone marks a plugin-created entry; record absent owned keys at schema defaults before adopting so toggle-off restores vs. deletes accurately.
- **Explicit password-reset account ID:** `panel.resetPassword` must always pass the user's default/admin account ID to `account reset` — an unnamed reset targets `recoveryTarget` and can overwrite the plugin's own account.
- **Test redaction end-to-end:** `redactForAgent` (`firstRunPassword.password` and structured webhook `headers`) preserves object reference identity on unchanged payloads, and must be tested through registered `home_hosted_cli` / `home_hosted_api` execution, not helper-only tests.
- **`isRecord` (`src/shared/contracts.ts`):** keep `!Array.isArray(value)` so arrays never pass as records.
- **Editor field parity:** `EDITOR_FIELDS` / `OUT_OF_SCOPE_FIELDS` (`src/client/entry-editor.tsx`) partition `serverSchema` so new panel fields fail loudly until classified.
- **Never resolve `home-hosted/bin/...` via `require.resolve`:** `bin` is not in `exports`; resolve via `resolveCli`.
- **Scope UI state by `(workspace, id)`:** `ServersSection` stays mounted across workspace switches; stamp `editing`/`deleting`/`freeing`/`freeNote` with `scopedSelection` (`test/client/servers-scoping.test.tsx`).
- **Gate persisted boot notes on full context:** show `visibleBootAttempt` only while both `state` and `mechanism` match live status (`test/client/boot-fresh.test.tsx`).
- **Never branch on wording:** match wire error codes rather than message text (`test/client/panel-stop.test.ts`), and name valid options on refusal (`BOOT_MECHANISM_NAMES`).

## Testing and release gates

- **Break the guard to prove the test bites:** a passing test on unchanged code proves nothing; assert `detail` when two branches share one status value (e.g. `enabled-failing`).
- **No silent early-return skips:** vitest counts early `return` as pass. Use module-load `it.skipIf`/`it.runIf`, or force the branch with an explicit assertion.
- **Isolated scratch repos & paths:** test `scripts/check-release-version.mjs` in a scratch git repo (`test/release-version.test.ts`) reading exit codes directly (never through a pipe). Normalize scratch paths with `fs.realpathSync.native` (macOS `/var`, Windows `RUNNER~1`), bind stub listeners on `127.0.0.1:0`, and drive generated scripts with `runLauncher`.
- **Component tests:** use `// @vitest-environment happy-dom` with `react-dom/client` + `act` to mount real sections (include a control case). Remember `noUnusedLocals` does not catch unused exports, and `tsconfig.json` does not type-check `test/**/*.tsx` unused exports automatically.
- **Shipped doc link integrity (`test/docs.test.ts`):** shipped files (`package.json#files`) must never link to `.agentDocs/` or broken GitHub anchors (emoji headings keep a leading hyphen, e.g. `## 🛠 CLI` → `#-cli`).
- **Real-panel smoke tests (`test/panel-smoke.test.ts`):** skipped unless `HOME_HOSTED_SMOKE_CLI` is set; `next-panel.yml` installs `home-hosted` via pnpm override so `package.json`'s pin stays untouched.
