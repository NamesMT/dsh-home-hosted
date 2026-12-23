# Compatibility — what may change, and what may not

Two surfaces outlive the release that wrote them: **settings files absolutely, the page within
reason.** The rules are in `AGENTS.md`; this is the reasoning and the exact pin.

## The version pin

`dependencies['home-hosted']` in `package.json` and `EXPECTED_RANGE` in `resolve.ts` **must agree** —
`test/resolve.test.ts` fails if they diverge, and checks that the minimum supported version does not exceed
the bundled version. The page offers `EXPECTED_RANGE` to install and warns when a global copy is older; bumping one
alone makes it recommend a range the plugin is not built against.

The plugin ships `home-hosted@^0.24.9`. Global installs remain supported from `0.22.3`.
The plugin resolves the active profile's skills directory and passes it to `skills install --dir` or
`skills uninstall --dir`. The panel tracks custom directories and refreshes the portable skill.
Keep harness-specific tools and session lifecycle guidance in this plugin.

The floor first moved *with* the pin at 0.20, and the reason was the credential model rather than the
config schema.

**0.20.0 removed both CLI commands this plugin used to manage credentials.** `set-token` and
`HHOSTED_TOKEN` — how every release from 0.9 to 0.19 enrolled the plugin's own API credential — are
gone, as are `set-password` and `HHOSTED_PASSWORD`. In their place `token create` mints a named,
scoped API token and prints it once, `account` manages a person's credentials, and a bearer value is
`<id>:<secret>` split on the first colon. There is no single enrolment path that satisfies both sides
of that line: a credential enrolled the 0.13 way is a value 0.20 refuses, so this is not a
lesser-supported copy of an old panel but a panel this plugin cannot authenticate against at all.
The config schema did **not** move — `CONFIG_SCHEMA` is still 2 — so the older 0.9.0 reasoning below
still holds, it is simply no longer the binding constraint.

**`--home` after `--`:** releases up to 0.24.9 take it as the CLI's own, so the tool refuses it
(`peelDirFlags`). Drop that refusal once the floor passes them.

**A panel up to 0.24 bound to a LAN address alone is recognised by its uptime**, which stops while a Linux
machine sleeps: after that the plugin uses its CLI until the panel restarts. Later ones name their root.

**`account shared` is newer than the floor.** The plugin asks it for one JSON document and changes
nothing unless `state` is there, so an older CLI is reported, not guessed at. Raise the pin to the first
release that has it before releasing this plugin, or a new install cannot use the panel's API.
`scripts/check-panel-commands.mjs` refuses the release until then, and refuses a range that starts below the
installed release, because an updated plugin keeps any older panel the range still admits. Add a command there
when the plugin comes to need one.

The 0.9.0 reasoning, kept because it explains why the schema gate cannot be relaxed: 0.9.0 raised the
config schema to 2 **and** made an unstamped file read as schema 1, so a config this plugin created
without a stamp is refused by 0.9 ("config schema 1 needs 1 migration") while a schema-2 stamp is
refused by 0.8 as a newer release's file. No stamp satisfies both gates.

The pin tracks the 0.10 line without the floor moving. 0.10.0 is a semver **minor** because it changes
two things outside the config — two `/api/metrics` series are renamed, and clearing the password,
switching auth off or restoring `global:secrets` now needs a session rather than a token — and this
plugin publishes neither: it scrapes no metrics and drives no auth operation over `/api`. Every later
0.10.x is additive and read as a value, never as a key being present (0.10.3 adds one optional field to
a WSL-temperature schema this plugin never reads). See
[PANEL](../docs/PANEL.md#which-home-hosted-runs) for the surfaces checked.

**0.11.0 is a minor with one breaking change, and it does not reach this plugin.** `entries` and
`files` left the state frame, the SSE frames and `GET`/`PATCH /api/settings` for a separate
`GET /api/backups`. This plugin reads four things from the panel — `GET /api/servers`,
`GET /api/workspaces`, `GET /api/settings` (its `control` block only) and the entry writes — and none
of them carried those fields. The config schema did not move, so for this plugin it is a
patch-shaped bump; for anyone who built a client against the frame it is a read-the-notes upgrade.

**0.13.1 is a patch with no reach into this plugin.** It only passes `windowsHide: true` to the four
Windows helper spawns that lacked it, so the panel stops flashing a console window on every resource
sample (the supervisor ticks each second and samples every five). No schema movement, no API change,
no new file layout — for this plugin it is the same shape as 0.13.0, which is why the pin moved
without a floor change.

**0.12.0 and 0.13.0 are both minors, and the one that reaches this plugin is 0.13.0's build layout.**
0.12.0's breaking changes are all about *inbound* API use, which this plugin does not do: a
workspace-scoped route now rejects a query key it does not declare (400 rather than a silent drop),
a public `Host` must be listed in `control.allowedHosts` (421 otherwise), `trustProxy` defaults to
`loopback`, and `include: ["secrets"]` on a restore needs a session. This plugin sends only the
`workspace` key, reaches the panel on loopback, and drives no restore — checked by reading
`ws()` in `panel.ts`, which appends exactly one declared parameter.

0.12.0 also answers **`409 CONFIG_CHANGED_ON_DISK`** where it used to answer 400, when a save would
overwrite an edit the panel has not read. That cannot reach this plugin: it writes a config file
directly only on the path where the panel did **not** answer (`service.ts` `applyIntents` and the
boot-intent helpers), so there is no panel-held baseline to conflict with. It also matters that
0.13.0 *watches* the file and reloads a hand edit, which is what makes the plugin's own out-of-band
writes visible to a later panel save rather than silently overwritten.

**0.13.0 code-splits its CLI, and that is what this plugin had to change for.** `CONFIG_SCHEMA` and
every schema the parity guards read used to live in `dist/cli.js.map`; they now live in
content-hashed chunks (`dist/chunks/parse-<hash>.js.map`, `dist/chunks/contracts-<hash>.js.map`,
`dist/chunks/migrate-<hash>.js.map`). Two readers hard-coded the single map path and therefore
returned nothing:

- `panel-schema.ts` `readConfigSchemaFrom` returned `null`, which this module treats as "unknown"
  and refuses to stamp on — so every config file the plugin *creates* would have been written
  without a `meta.schema`, and the panel reads an absent stamp as the **oldest** schema and refuses
  to boot it. Silent, and in the worst direction.
- The parity guards read the same map, so `panelEntryFields`, `panelPortConflictPolicies`,
  `panelNullablePatchFields` and `panelMergeKeys` all threw "not found".

Both now **discover** the published maps and read the first that declares what they want. The
declarations themselves also changed shape in 0.13.0 — schemas are built on first use
(`lazy(() => type({…}))`), and `editableFields` became a function — so each reader accepts both
spellings rather than anchoring on one. `CONFIG_SCHEMA` is still **2**, with the same single 1→2
step, so no state root needs migrating and `MIN_SUPPORTED_VERSION` does not move.

**One pin bump here is a fix, not a formality: 0.9.10 stopped a bare Windows command resolving to a
POSIX shim.** `providers/process.ts` tried the extension-less `foo` first, then `.cmd`/`.exe`/… — and
in `node_modules/.bin` the extension-less `foo` is the `#!/bin/sh` script npm and pnpm write. Node
cannot spawn it, so the entry started nothing and the panel blamed a missing program. That is
exactly how this plugin writes its headline entry: a bare `dsh` with `cwd` set so the panel resolves
it through the project's `node_modules/.bin` (AGENTS.md, *the `dsh` entry stays a bare `dsh`*). On
Windows, 0.9.0–0.9.9 therefore could not start that entry at all. From 0.9.10 the shim list is
`['.exe', '.cmd', '.bat', '.ps1']` with the bare name dropped. The floor does not move — Linux and
macOS were never affected, and a floor is about what this plugin cannot drive at all — but a Windows
operator on 0.9.x should be told to update rather than left to read a spurious ENOENT.

### The schema stamp

**A file this plugin creates carries `meta.schema`, read from the pinned release** (`panel-schema.ts`
reads `CONFIG_SCHEMA` from the dependency's shipped sourcemap). Hard-coding the number is the defect
this replaced: `2` would be wrong at the next bump, from the other side, and nothing would say so.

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
``migrating <label>: config schema A → B`` at column 0 per file; `^migrating ` is the discriminator,
and it is byte-identical from 0.9.0 through 0.13.0. Branching on `refusing to start: config schema 1
needs 1 migration` instead would be a branch on wording, and the exit code cannot stand in for it:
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
disagree as soon as a comment lands in a schema file. `docs/PANEL.md` records which surfaces were
checked. **Measure a schema question against the real panel, not `--print-config`** — it does not
validate the servers file, so a probe built on it reports every case as safe; use `/api/workspaces`
`configError` or a PATCH status.

## The dsh side

`engines.dsh` is the **only** thing that decides whether dsh loads this plugin. The preflight
(`@deepseek-ai/dsh-app-boot`'s `evaluatePluginCompatibility`) reads `engines.dsh` alone and never
looks at `peerDependencies` while that field is present, and a missed range is not a warning: the
row is denied and the plugin is simply absent. So the range is load-bearing in both directions, and
it names **every** line this plugin serves — `^0.2.0-rc.1 || ^0.3.0-rc.2` is the 0.2 line the
client's pre-0.2.2 fallbacks still answer for, plus the 0.3 line the pin is built against.

**A caret on a prerelease stops at the next minor's `-0`, so a new line is a new clause.** The
preflight evaluates with `includePrerelease: true`, which is not enough on its own: `^0.2.0-rc.1`
expands to `>=0.2.0-rc.1 <0.3.0-0`, so it excludes `0.3.0-rc.2` as well as `0.3.0`. Widening the
caret is never the edit; adding the clause is.

**The devDependency pin is the line compiled and tested against; the peer ranges are the lines
claimed.** 0.3.0-rc.2 moved two of those pins — `@deepseek-ai/cordis` `~4.0.5` → `~4.2.0` and every
`@deepseek-ai/dsh-*` package to `0.3.0-rc.2` — and `engines.node` to dsh's own
`^24.22.3 || >=26.13.1`, since that is the runtime the harness now demands.

**0.3.0's breaking changes do not reach this plugin's code, and that was checked by use.** They are
the `agent-loop`/declarative-`agents` removal, the Session split, the tool-executor Native/PTC
registries, and the client `ui-slots`/`ui-primitives`/`ui-dockkit`/`ui-react` packages with
per-package isolation. This plugin registers through `ctx.tools.register` — the documented path,
unchanged from 0.2.3-alpha.2 — reads `approval`, `sandboxPolicy`, `userQuestions`, `systemPrompt`,
`connection`, `profileContext` and `webServer` structurally through `ctx.get`/`ctx.inject` and treats
an absent one as absent, and registers `settings.section` with `settings.section.icon`, both of which
dsh 0.3.0 still declares. `exec.agent` is still the runtime Agent that owns `session`
(`@deepseek-ai/dsh-agent`'s root export, which is *not* `dsh-agent/types`' `{ id }` identity), so the
sandbox-mode read and `approval.request` still see a session. The generated `dsh` entry
(`dsh web --port … --host … --no-open --trusted-host …`) is still what the 0.3.0 CLI parses.

**Re-check a dsh bump with the harness's own verdict, and revert the range to prove the check
bites.** `evaluatePluginCompatibility(manifest, {}, runtimeVersion)` is importable from a local dsh
install; run it over the new release *and* over the range being replaced. The mutation is the point:
this failure is invisible from inside the repo — `typecheck`, all 1119 tests and the build are green
against 0.3.0-rc.2 packages while `engines.dsh` still refuses that very release, and only the
harness's own verdict (or `dsh plugin add`, which answers *installation rejected: … incompatible*)
says so.

## Copies of the panel's own semantics

**A copy of the panel's function is a fork of its semantics, so a bump can silently split them.** This
plugin keeps `applyPatchFields`/`mergeGroup` (`src/home-hosted/config-file.ts`) because the file
fallback must mean what the API means: upstream's top-level `null` *deletes* a key, and the copy must
too, or the panel refuses to boot the file it wrote. The null-group refusal is one `nullGroupRefusal`
read by `src/service.ts` **and** `patchEntry`/`patchControl` for the same reason.

**`null` clears a key; `''` stores a blank one, and only a schema that admits `null` may carry it.**
Clearing a label must send `null` — the panel stores `''`, so every `label ?? id` display then shows a
blank label and nothing reports a failure. Read the nullable set from the pinned release, never
hand-list it: `panelNullablePatchFields()` (`test/helpers/panel-schema.ts`) reads `editableFields` from
the shipped sourcemap and asserts it against the tool layer (`test/tools.test.ts`), so a newly nullable
field fails the parity guard instead of arriving as a bug.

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
- Every tool always registers; 0.12 replaced the six named tools with `home_hosted_cli` and
  `home_hosted_api`, so a script that named an old tool must move. `manageDsh` is the only field
  still bound to `PRE_MERGE_SETTINGS_VERSION`.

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

## What an older panel can no longer be

`onPortConflict: kill` (0.6.0), `persistent` (0.6.3), `restart <id>` (0.7.13), the nullable-`label`
patch (0.7.21) and the relocating pre-workspace root (0.8.0) all predate the floor, so none needs a
version check; the version probes and the stop-then-start `restart` retry are gone with them.
`writeConfig` keeps the panel's `meta` and stamps `meta.schema` on a file it creates, read from the
pinned release: an absent schema reads as the **oldest** shape, while a stamp above what the panel
understands stops it booting.

## 0.20.0: what moved, and what did not

The jump from 0.13.1 is 579 commits over 832 files with several breaking changes. Each surface was
checked against the release itself rather than inferred from the changelog; the ones that mattered
are below, and the ones that did not are recorded so nobody re-derives them.

**Reaches this plugin (all migrated):**

- **Credentials.** `set-token`/`HHOSTED_TOKEN` removed; a bearer value is `<id>:<secret>`. The
  plugin uses `account create --json` and sends the `<id>:<secret>` pair.
- **`set-password`/`HHOSTED_PASSWORD` removed.** `account reset <id>` with `HHOSTED_SECRET` replaces
  it, and the account must be named: an unnamed reset targets `recoveryTarget`, the highest-ranked
  enabled all-workspaces `admin` — which is the account earlier releases of this plugin made.
- **The first-run credential moved.** It is now `accounts[{ id, isDefault, initial }]` rather than a
  top-level `password` object, and `writeAccounts` nulls the legacy fields on every write. A reader
  looking only at `password` would report `unknown` for every 0.20 home.
- **`auth.apiTokenSet` now aliases `anyAccountEnabled`.** Enrolment detection reads `accounts[]`;
  the legacy `apiToken`/`password` are still counted only because an unread pre-0.20 file holds them.
- **Two entry fields the panel grew.** `deploy` (ordered steps, then a restart) and `secretEnv`
  (secret env names, values never returned). Neither was advertised to the model before, which meant
  a capability that existed with no tool to reach it; both are now in `ENTRY_FIELDS` and declared out
  of scope in the editor, where a half-rendered group would be worse than none.
- **`migrate` gained a jobs step.** It prints `migrating workspace <id> jobs: …` above the
  `config schema A → B` line. The plugin's `MIGRATION_STEP_ANCHOR` already required the transition
  text, so it is unaffected; only the test that located the line by its first `migrating ` needed to
  search by content.

**Does not reach this plugin (checked, no change):**

- **The jobs split.** `kind`/`schedule` left a server entry for `jobs.config.json`. This plugin
  never wrote either field, so no entry it manages can be refused for carrying one.
- **`CONFIG_SCHEMA` is still 2**, and the plugin's recursive chunk-sourcemap walker still resolves
  it — verified by unpacking the real 0.20.2 tarball, where it lives in
  `dist/chunks/parse-<hash>.js.map`. The entry maps now cover only 8 sources, so a walker that read
  `cli.js.map` alone would silently return null.
- **The secrets path is unchanged** (`.hh/.control-secrets.json`), and accounts are global-only;
  a workspace `.secrets.json` carries `serverEnv`/`jobEnv`, never a credential.
- **`/healthz` is still public**, and the plugin reads only `version` from the runtime record — not
  the credential or status shape, which changed.
- **Query-flag strictness, lifecycle codes, the OpenAPI restructure, `201` from `POST /api/backups`,
  and `applyError`** are all client-side concerns; this plugin drives `up`/`down`/`migrate`/`token`
  and four GETs, and parses none of those payloads.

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
