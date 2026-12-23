# AGENTS.md

`dsh-home-hosted` is a DeepSeek Harness (dsh) plugin: it sets up and manages the servers in a
`home-hosted` panel, from the page or by prompt, using the pinned copy of the panel it ships. Managing
the `dsh` entry and the OS boot entry is the highlight on top of that, not the point of the plugin.

One package, two halves (host `src/**`, browser `src/client/**`) sharing one wire contract,
`src/shared/contracts.ts`. Both bundles are committed (`lib/index.js`, `lib/client.js`): a change to
either half **must** be followed by its build, since a stale `lib/` is what users install. Never move
the build behind a `prepare` script (a local install runs none, a git-hosted one is refused).

## Docs

| where | what it holds |
| --- | --- |
| [`.agentDocs/ARCHITECTURE.md`](.agentDocs/ARCHITECTURE.md) | what each part owns and why |
| [`.agentDocs/GOTCHAS.md`](.agentDocs/GOTCHAS.md) | index of the traps already paid for: read only the topic you touch |
| [`.agentDocs/COMPATIBILITY.md`](.agentDocs/COMPATIBILITY.md) | the version pin, `engines.dsh`, settings migrations, page compatibility |
| `README.md`, [`docs/`](docs/DESIGN.md) | for a person; `docs/` ships, `.agentDocs/` does not |

One home per fact: the rule goes here, its reasoning in `.agentDocs/`, user-facing behaviour in `docs/`,
in the same commit as the change. Delete what is stale, history included.

## Commands

```sh
pnpm typecheck && pnpm test && pnpm build   # what Linux CI runs
pnpm exec vitest run test/client -t <name>  # focused run
pnpm build:host | pnpm build:client         # one half at a time
pnpm media                                  # regenerate assets/settings.gif and its scene manifest
gh workflow run platform-gate.yml           # Windows and macOS, or one with -f os=windows|macos
gh workflow run next-panel.yml              # the suite against home-hosted's main, or -f ref=<ref>
HOME_HOSTED_SMOKE_CLI=<built cli.mjs> pnpm exec vitest run test/panel-smoke.test.ts  # a real panel, throwaway home
```

- `pnpm-workspace.yaml` is load-bearing: without `allowBuilds: esbuild`, `pnpm install` fails, and
  `minimumReleaseAge: 0` is deliberate.
- The README's GIF is generated from the plugin's own shapes; CI fails when it is stale. Change a scene
  or caption and re-run `pnpm media` in the same commit. It is an illustration, never call it a screenshot.
- Test the page against a throwaway profile (`dsh plugin --profile scratch add .`): **never** install a
  real boot entry, run a real service manager, or restart the harness you are running in.

## Structure

- `src/index.ts` (plugin entry) · `src/config.ts` (the Cordis row config).
- `src/service.ts` (status and endpoint dispatch) over `src/service/**` (CLI, connection and shared
  account, managed entries, boot entry, lifecycle, skills, UI) · `src/rpc.ts` (`POST /api/home-hosted`).
- `src/tools.ts` (the two agent tools) · `src/settings.ts` (the versioned settings file).
- `src/home-hosted/**` (resolution, launchers, panel API and control, token, config file, the `dsh`
  entry, the 401 notice) · `src/boot/**` (the ladder, one provider per mechanism) · `src/util/**`.
- `src/client/**` (the settings page) · `src/shared/contracts.ts` (**keep it import-free**: both
  bundles inline it) · `scripts/` (build and release helpers).

## Rules that matter

### Entries and config

- **The plugin owns exactly** `autostart`, `onPortConflict`, `persistent` and `stop.killPortHolders`;
  a patch never carries anything else from a person's entry.
- **Snapshot before adopting.** `{ id }` alone marks an entry this plugin created, so an owned key that
  was absent is recorded as the schema's default, never omitted: restore-versus-delete depends on it.
- **Write through the panel API when it answers and the credential may write**, otherwise straight to
  `.hh/<workspace>/servers.config.json`. The panel's `control` lives in `.hh/settings.json`.
- **`writeConfig` keeps the panel's `meta`** and stamps `meta.schema`, read from the pinned release, on a
  file it **creates**. An existing file must declare exactly that schema, or the write is refused
  (`schemaRefusal`, which `status` reports too). Read the stamp from the **file**, never the caller's
  object, and give a refused write a wire `code`.
- **Only the panel's own `migrate` lifts a config.** After a failed start, `repairPanelMigration` asks
  `migrate --dry-run`, applies `--yes` when it names a pending step, and retries once, in `startPanel`
  and in the generated launcher alike. Decide from the printed plan (`^migrating `), never from the
  failure text or exit code. A stop during the migration never becomes a start.
- **A server id is only unique inside a workspace.** Every read and write names one, and anything keyed
  by id alone, **local UI state included**, must key on the pair. A missing workspace means `default`,
  the only one the plugin *manages* (reconcile, the `dsh` entry, snapshots).
- **A pre-0.7 root is never read or written**, only recognised (`isLegacyRoot`) and reported.
- **The settings file is versioned** (`SETTINGS_VERSION`): migrate on **read**, never in `update()`.
- **The `dsh` entry stays a bare `dsh`** when the project declares dsh: home-hosted resolves it through
  `node_modules/.bin`. The launcher is only for an image a bare name cannot reach.

### Credentials, agents and other panels

- **The shared account is made once by itself, and only a person replaces it.** `ensureSharedAccount`
  makes it after this root's panel starts, when there never was one (`mayCreateUnasked`).
  `panel.reclaimToken` creates or rotates; an RPC that names `via: 'api'` for another panel creates but
  never rotates. A poll, a write and an agent tool only use what `heldTokens` finds. The panel's
  `account shared` owns the file; never write it here.
- **The agent tools are gates, not features.** They classify a call (`planCli`/`planApi`: read, or a
  change in `lifecycle`/`config`/`maintenance`) and run it. A change asks unless its class is in
  `agentTools.autoApprove` or the session is `danger-full-access`, and fails closed without an approval
  service. In restricted sessions, stopping the harness entry or the whole panel, removing something, or
  naming another panel's `--home` asks regardless of the class.
- **The CLI runs as the owner**, so `cliNeed` also holds each call to the shared account's scopes and
  limits before any prompt: a new command needs a row there too. Never add a per-operation tool: teach
  it in the panel's skill instead.
- **A panel is a state root**, and the plugin drives exactly one: `$HHOSTED_HOME`, else `panel.home`,
  else resolved. Changing `panel.home` reloads the plugin, because every module holds the root it started
  with. `FOREIGN_MECHANISMS` lists how each endpoint reaches another panel, least invasive first.
- **Invent no capability over `/_hh`, and open no unauthenticated `/api` route**: the panel's control
  route is token-plus-loopback and belongs to its CLI.
- **The page may see a secret the model may not**: agent results go through `redactForAgent`.

### Boot and processes

Read [boot-platforms](.agentDocs/gotchas/boot-platforms.md) before touching any of these.

- **Boot entries point at a generated stable launcher**, never at a pnpm path. The marker proves
  ownership: an artifact without it is never removed or commanded.
- **The interpreter is resolved, never assumed.** `process.execPath` is Electron under Desktop, so every
  spec, helper, preflight and version probe goes through `node-interpreter.ts` (`launchArgv`). A missing
  node is `NODE_NOT_FOUND`, never "no CLI".
- **A Windows logon entry goes through the generated `.vbs` and `wscript.exe`**; the task's `Hidden`
  flag, `windowsHide` and `conhost --headless` all fail. Keep the wrapper pure ASCII, with `//B` *and*
  its own `Err` guards.
- **Whoever supervises the panel may change its state**: `panel.start`, `panel.stop` and
  `panel.takeover` go through the installed entry, and use the CLI only when nothing is installed. The
  start verb follows the entry's own state, never the health probe alone.
- **A mechanism stays selectable without privilege**: stage the file and return the exact commands. One
  that works but is worse is opt-in (`OPT_IN_ONLY`, `windows-boot`), never picked by Automatic.
- **Restarting the current harness** needs a managed web entry in the selected workspace, a live conflict
  and a listener owned by this process. Never substitute a blanket port kill.
- **Desktop is a second surface**: the harness entry is refused there (`DESKTOP_ENTRY_UNSUPPORTED`);
  everything else works as on web.

### Page and compatibility

- **The client bundle is CJS with only** `react`, `react-dom`, `react/jsx-runtime` external: never import
  `@deepseek-ai/*` into it. Every visible string needs an `en` and a `zh` entry.
- **A refused mutation is `ok: false` inside a successful envelope**: read the payload, and surface it.
- **A new response field is optional and read as a value**: an older host may be answering the page.
- **Keep the pin in sync**: dependency range, `EXPECTED_RANGE`, minimum version, lockfile and bundles.
  An upgraded plugin can still meet the previous panel process, so check the running version separately.

## How to work here

- **Fix the class, not the instance**: a copied helper or a guard a second path bypasses is one problem.
- **Break the thing a test guards and watch it fail**; a passing test proves nothing by itself. Where a
  stub cannot answer the question, drive the real thing.
- Quote a hash, path or version from the source, never from memory. Say what you could not verify.
- Comments: only non-obvious intent, short. History belongs in the commit message. Never drop a caveat to
  save a line.

## Releasing

Commits are conventional; `scripts/check-release-version.mjs` refuses a patch while a `!` or
`BREAKING CHANGE:` commit is pending. Below 1.0 the minor means "read the notes and act"; anything else
is a patch. Versions are dispatched, never hand-edited:

```sh
gh workflow run release.yml -f version=0.4.0        # -f dry-run=true to rehearse
```

It gates on the macOS and Windows suites and on home-hosted's `main`, and refuses while the pinned
home-hosted lacks a command this plugin needs: **release home-hosted first, then raise the pin**.
changelogen then bumps, commits and tags, and npm trusted publishing publishes.

## Where to extend

- **Endpoint**: `contracts.ts` (endpoint and payload) → `service.ts` dispatch → a call from the page.
- **What an agent may do**: a row in `planCli`/`planApi` and `cliNeed`, with `test/tools.test.ts` and
  `test/account-limits.test.ts`.
- **Panel inventory**: `src/home-hosted/instances.ts` → `service.instances()` → `instances-notice.ts`.
- **Boot mechanism**: a provider in `src/boot/` → the list in `ladder.ts` → `test/boot`.
- **Page**: a `src/client/section-*.tsx` → `page.tsx` → locales (both languages).
