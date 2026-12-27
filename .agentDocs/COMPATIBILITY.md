# Compatibility — what may change, and what may not

Two surfaces outlive the release that wrote them: **settings files absolutely, the page within
reason.** The rules are in `AGENTS.md`; this is the reasoning and the exact pin.

## The version pin

`dependencies['home-hosted']` in `package.json` and `EXPECTED_RANGE` in `resolve.ts` **must agree** —
`test/resolve.test.ts` fails if they diverge, and checks that the minimum supported version does not exceed
the bundled version. The page offers `EXPECTED_RANGE` to install and warns when a global copy is older; bumping one
alone makes it recommend a range the plugin is not built against.

The plugin ships `home-hosted@^0.30.3`. Global installs remain supported from `0.22.3`.
The plugin resolves the active profile's skills directory and passes it to `skills install --dir` or
`skills uninstall --dir`. The panel tracks custom directories and refreshes the portable skill.
Keep harness-specific tools and session lifecycle guidance in this plugin.

**The floor is at least 0.20 because of credentials.** 0.20.0 replaced `set-token`/`HHOSTED_TOKEN` and
`set-password`/`HHOSTED_PASSWORD` with accounts, and a bearer value became `<id>:<secret>`, so this plugin
cannot authenticate against anything older. The config schema is still 2 (`CONFIG_SCHEMA`).

**`--home` after `--`:** releases up to 0.24.9 take it as the CLI's own, so the tool refuses it
(`peelDirFlags`). Drop that refusal once the floor passes them.

**A panel up to 0.24 bound to a LAN address alone is recognised by its uptime**, which stops while a Linux
machine sleeps: after that the plugin uses its CLI until the panel restarts. Later ones name their root.

**`account shared` is newer than the floor.** The plugin asks it for one JSON document and changes
nothing unless `state` is there, so an older CLI is reported, not guessed at.
`scripts/check-panel-commands.mjs` refuses a release whose pin lacks it, and a range that starts below the
installed release, because an updated plugin keeps any older panel the range still admits. Add a command there
when the plugin comes to need one.

**The panel's build layout is a dependency too.** The CLI is code-split, so `CONFIG_SCHEMA` and the
schemas the parity guards read live in content-hashed chunks. `panel-schema.ts` and
`test/helpers/panel-schema.ts` therefore **discover** the published sourcemaps and accept both the lazy
and the eager declaration spelling; the traps are in
[versions-and-deps](gotchas/versions-and-deps.md).

### The schema stamp

**A file this plugin creates carries `meta.schema`, read from the pinned release** (`panel-schema.ts`
reads `CONFIG_SCHEMA` from the dependency's shipped sourcemap). A hard-coded number would be wrong at the
next bump, and nothing would say so.

**A write refuses a file whose stamp is not the pinned schema — either direction, or absent.** Below it
needs `home-hosted migrate`; above it was written by a newer release than this plugin pins. Writing
over either claims a migration that never ran, and the panel then refuses to boot what this plugin
keeps editing. Measured on a real 0.9.2 panel: a `schema: 2` stamp over an old
`notifications.telegram` block makes the panel report the key as unrecognized and ignore it, so the
notifications end up silently off with no error anywhere. Only `home-hosted migrate` may lift a
config; the refusal names it.

**The lift runs automatically, and it is still the panel's own `migrate`.** A failed start is followed
by `migrate --dry-run`; when that prints a pending step the plugin applies `migrate --yes` and retries
once. Two start paths carry it — `startPanel` (`src/home-hosted/panel-control.ts`) and the generated
launcher (`src/home-hosted/launcher.ts`, interpolated as `MIGRATION_REPAIR`) — because the second is
the only one that exists after a reboot, when no page can be open. The rule itself is
`repairPanelMigration` (`src/home-hosted/panel-migrate.ts`); the launcher carries the anchor and the
policy, never the steps.

**The decision is the panel's answer, not its failure text.** `migrate --dry-run` prints
``migrating <label>: config schema A → B`` at column 0 per file; `^migrating ` is the discriminator.
Branching on `refusing to start: config schema 1 needs 1 migration` instead would be a branch on wording, and the exit code cannot stand in for it:
pending-with-`--dry-run` and nothing-to-do both exit 0. `test/panel-migrate` reads the pinned release's
own `migrate` module from the sourcemap and fails if that line's shape moves — an unanchored match
silently turns the repair off, which reads as "the start failed for another reason" and is reported
nowhere.

**A stop arriving during the migration is not followed by the retry.** The launcher runs `migrate` with
its own child so a signal cannot kill the process rewriting the person's config, but a stop is still a
stop: it ends the launcher instead of starting a panel nothing supervises. A migration it could not
apply keeps the start's own error and appends the migration's refusal — never a claim of success.

**Judge the stamp from the file, not from the caller's object.** `writeConfig` receives whatever the
caller built, and `upsertEntry({}, …)` hands in a fresh `{}`; reading `raw.meta` then reported "carries
no meta.schema" for a file that declared one, naming the wrong problem. `stampedMeta` reads the file
on disk and lets the caller's keys only fill what it does not have.

**A refused write carries a wire `code`.** `rpc.ts` answers with an error's own `code`, so a config
refusal reported `INTERNAL` until `ConfigLayoutError`/`ConfigPatchError` carried one — a message with
nothing for the page to key a remedy to.

**One rule, and the read reports it too.** `schemaRefusal` is what a write refuses with and what
`status` puts in `lastError`, so the page warns before a call is attempted instead of the root looking
healthy until the first write fails. It is deliberately **not** inside `readConfig`: discovery and
every foreign-panel call read through that, so judging there made a 0.9-era sibling panel report as
unreadable and hid the entries it still holds — measured, it broke instance discovery. A read serves
what the file says; only acting on it is refused.

### Re-checking a bump

A bump is the two constants plus the version-coupled tests — *unless* the release moved something this
plugin names: a path under `.hh`, `serverSchema`, `/api/settings`, or a CLI subcommand. **Check by use,
not by filename**: a change that reaches this plugin can live in a function body, and filenames
disagree as soon as a comment lands in a schema file. **Measure a schema question against the real panel, not `--print-config`** — it does not
validate the servers file, so a probe built on it reports every case as safe; use `/api/workspaces`
`configError` or a PATCH status.

## The dsh side

`engines.dsh` is the **only** thing that decides whether dsh loads this plugin. The preflight
(`@deepseek-ai/dsh-app-boot`'s `evaluatePluginCompatibility`) reads `engines.dsh` alone and never
looks at `peerDependencies` while that field is present, and a missed range is not a warning: the
row is denied and the plugin is simply absent. So the range is load-bearing in both directions, and
it names **every** line this plugin serves — `^0.2.0-rc.1 || ^0.3.0-rc.2 || ^0.4.0-rc.1` is the 0.2
line the client's pre-0.2.2 fallbacks still answer for, plus the 0.3 and 0.4 lines the pin is built
against.

**A caret on a prerelease stops at the next minor's `-0`, so a new line is a new clause.** The
preflight evaluates with `includePrerelease: true`, which is not enough on its own: `^0.2.0-rc.1`
expands to `>=0.2.0-rc.1 <0.3.0-0`, so it excludes `0.3.0-rc.2` as well as `0.3.0`. Widening the
caret is never the edit; adding the clause is.

**The devDependency pin is the line compiled and tested against; the peer ranges are the lines
claimed.** `engines.node` follows dsh's own requirement. 0.4.0-rc.1 moved `@deepseek-ai/cordis` to
`~4.3.0` and every `@deepseek-ai/dsh-*` pin to `0.4.0-rc.1`; `schemastery` stays `^3.18.1`, which
still admits the `3.21.0` that 0.4 uses.

**What this plugin uses of dsh**, to re-check on a bump: `ctx.tools.register`; `approval`,
`sandboxPolicy`, `systemPrompt`, `connection`, `profileContext` and `webServer`, read
structurally through `ctx.get`/`ctx.inject` with an absent one treated as absent; the
`settings.section` and `settings.section.icon` slots; `exec.agent.session`; and the argv of the
generated entry (`dsh web --port … --host … --no-open --trusted-host …`).

**0.4's breaking changes do not reach this plugin's code, and that was checked by use.** They are the
associated Cordis service keys moving from `.` to `:` (`connection.authentication`, `uiSession.*`,
`remote.*`), the timer service moving to `std:timer`, `agentLoop.create` moving to `ctx.agents`,
the tool-registry selector removal, workspace environments, client-command composition ordering, and
LLM type-map declarations. This plugin names none of those surfaces: it registers through
`ctx.tools.register`, reads its services structurally, registers `settings.section` with
`settings.section.icon`, and the shipped web composition still supplies `client-commands` before
`ui-commands`. The generated `dsh web --port … --host … --no-open --trusted-host …` argv is still
accepted by the 0.4 CLI.

**Re-check a dsh bump with the harness's own verdict, and revert the range to prove the check
bites.** `evaluatePluginCompatibility(manifest, {}, runtimeVersion)` is importable from a local dsh
install; run it over the new release *and* over the range being replaced. The mutation is the point:
this failure is invisible from inside the repo — `typecheck`, the suite and the build are green
against a release's packages while `engines.dsh` still refuses that very release, and only the
harness's own verdict (or `dsh plugin add`, which answers *installation rejected: … incompatible*)
says so.

## Copies of the panel's own semantics

**A copy of the panel's function is a fork of its semantics, so a bump can silently split them.** This
plugin keeps `applyPatchFields`/`mergeGroup` (`src/home-hosted/config-file.ts`) because the file
fallback must mean what the API means: upstream's top-level `null` *deletes* a key, and the copy must
too, or the panel refuses to boot the file it wrote. The null-group refusal is one `nullGroupRefusal`
read by `src/service.ts` **and** `patchEntry`/`patchControl` for the same reason.

**`null` clears a key; `''` stores a blank one, and only a schema that admits `null` may carry it.**
Clearing a label must send `null`: the panel stores `''`, so every `label ?? id` display then shows a
blank label and nothing reports a failure. No test compares the nullable set with the pinned release, so
check `editableFields` there on a bump.

**A pid is not an identity, and the plugin must never signal on one.** Pids are recycled and a zombie
answers signal 0. Only the CLI's own `down` may signal, because it alone can prove identity from
`run.json`'s `startedAt`; a generated helper waits and logs instead. Prove the class by **signal
delivery**, never by "is it still alive".

## Settings files

`src/settings.ts` holds `SETTINGS_VERSION` and migrates on **read**, never in `update()`.

- An **absent** optional and an explicit **`null`** are different: `lastAttempt` was spread through
  whenever it was not `undefined`, so a stored `null` — what a cleared optional looks like written
  back — reached the page and took the Boot section down. Non-records are rejected at both ends now.
- `agentTools.autoApprove` names **classes of change** (`lifecycle`, `config`, `maintenance`) from
  version 4; unknown ones are dropped, and an **absent** value means "ask about everything". A
  version-3 file named tools instead: `servers_lifecycle` reads as `lifecycle`, `servers_edit` as
  `config`, `maintenance` as `maintenance`, and a read-only tool's name is dropped — so what a person
  ticked keeps running unasked. This mapping is read on every load, not bound to a version.
- `panel.home` (absent: automatic) and `dshSkill` (absent: on) arrived in version 4.
- The pre-`autoApprove` field `allow` is **never** migrated into `autoApprove`. It named which tools
  existed and defaulted to every one of them, so carrying it forward would turn "these are
  available" into "run all of these without asking" — an upgrade would silently stop prompting before
  it changed a server. A file carrying `allow` starts with an empty `autoApprove` and must be
  re-ticked by hand; that cost is the point.
- `manageDsh` is the only field still bound to `PRE_MERGE_SETTINGS_VERSION`.

## The page

The host and the page ship separately: an upgrade writes a new `lib/client.js` while an older host may
be answering. So **a new response field is optional and read defensively** — a required field blanks
the page instead of degrading it, and a field is read as a **value**, not as a key being present (a
sentence that read `boot.recommended` straight into a template rendered `"would use undefined"`
against a panel that omits it). **Every visible string needs an `en` + `zh` entry**, and **the client
bundle's externals do not change** (`react`, `react-dom`, `react/jsx-runtime`); adding another means
editing `scripts/build-client.mjs` deliberately.

## The panel's control route

The CLI owns `/_hh`. Never read its local control token into the plugin or expose a route
around panel authentication. See [The panel](../docs/PANEL.md) for the two channels.

## How to test

`test/resolve.test.ts` pins the two range constants against each other and the floor inside them,
`test/service.test.ts` the panel-targeting rules, `test/settings.test.ts` the read migrations,
`test/config-file.test.ts` the merge-key parity against the pinned dependency. When a compatibility
claim changes, break the guard you are relying on and watch a test fail before believing it.

The dsh side has no such guard: `engines.dsh` is a semver range evaluated by the harness, and this
repo carries no semver implementation to evaluate it with. So `engines.dsh` and the peer ranges are
checked by `typecheck` (which only proves they resolve) and by the harness's own
`evaluatePluginCompatibility` over the pinned and the previous range — the procedure in *The dsh
side*, which is the one place this re-check lives.
