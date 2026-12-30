# Agent tools

What the model is given, and what gates it.

Related: [server entries](ENTRIES.md) · [workspaces and several panels](WORKSPACES.md)

## Finding a panel

With **Tell the agent about other panels** enabled, pass `["panels"]` to `home_hosted_cli` to
refresh the plugin inventory. This plugin-only shortcut returns each root, managed flag, URL
and running flag. A `parent` hint identifies the launching home, workspace and service when visible.
Verify it before a restart. Check the child panel separately when a preview flags `nestedPanel`.
Use `["--home","<root>","status"]` for a specific panel. Pass one absolute home only. Omit it for the managed panel.
For a service restart, keep any selected home first. Put workspace flags after the service ID as in `["restart","web","--workspace","default"]`.
A bare `restart` targets the whole panel. The `--server` selector belongs to reads such as `status`. The API tool
always targets the managed panel. Use it for GET or PATCH `/api/settings`. The CLI tool accepts
`["discover","--json"]` as an alias for `["panels"]`. Use the other panel’s own launcher for
panel-wide startup and restart. Server-level restart remains available.

Use `["panels","--server","web"]` to find an exact service ID on connected panels.
Append `"--workspace","default"` or `"--status","stopped"` to narrow the results. Both filters apply when supplied together.
`matchingHomes` lists roots with matches. `matchCount` counts visible service entries across workspaces. Zero means no confirmed match.
When `partial` is true, a listed panel was stopped or unavailable, or a checked panel reported configuration errors in `incompleteWorkspaces`. Entries there can be stale or missing. Confirm the intended home and workspace even with one visible match. Each result includes the home and one of three states.

- `checked` includes every matching `workspaceId` visible to the account, with status and health.
- `stopped` means no live panel process was recorded. Services can outlive a panel.
- `unavailable` means the lookup could not check this panel within ten seconds, including
  missing access. The lookup never provisions accounts or reads service files.

Use `--status` with `panels --server`. A plain `status` read rejects that filter.

Only a checked panel with empty `matches` rules out a visible match. Resolve ambiguity before acting.
Use the selected home and workspace together, for example
`["--home","<root>","diagnose","web","--workspace","media","--json"]`.

## Two gates, one skill

`home_hosted_cli` runs a home-hosted CLI command and `home_hosted_api` calls the panel's `/api`,
both against the panel this plugin manages (the CLI gets `--home` added; the API signs in as
the [shared agent account](PANEL.md#credentials)). They know nothing about servers, jobs or workspaces: what to run is taught by the
home-hosted agent skill, which the plugin installs into dsh's own skills root while **Teach dsh
sessions** is on, and which the panel keeps current after an upgrade. A new panel feature reaches the
agent through the skill and the CLI, with no release of this plugin.

`agentTools.enabled` is the one master switch, for a person who wants the tokens back.

## What asks, and what never runs

Each call is classified before it runs:

| | CLI | API |
| --- | --- | --- |
| **read** — never asks | `status`, `status --upgrade`, `bulk` previews, `ls` (`--all` and `--port` too), `diagnose`, `show`, `usage`, `logs` (without `--clear`), `doctor`, `host`, `settings show`, `history ls`, `proxy ls/status/cert ls`, `ddns status/providers`, `notify ls/preview`, a bare `snooze <id>` or `deploy-hook <id>`, `job ls/runs/log`, `workspace ls/settings show`, `secret ls`, `backup ls/list`, `skills status`, `--help`, a `--dry-run` (after the command's own words or `--json`) | every JSON `GET` |
| **lifecycle** | `bulk … --apply`, `start`, `stop` (`--orphan` too), `restart <id>`, `free-port`, `deploy`, `logs --clear`, `snooze`, `job run/stop`, `workspace start-all/stop-all`, `up`, `down`, `restart` | `POST …/start\|stop\|restart\|free-port\|deploy\|clear-logs`, `…/snooze`, `POST /api/servers/start-all\|stop-all`, `POST /api/servers/orphans/<id>/stop`, `DELETE /api/logs/<id>`, `POST /api/jobs/<id>/run\|stop` |
| **config** | `add`, `edit`, `rm`, `import`, `migrate`, `secret set/unset`, `job add/edit/rm/enable/disable`, `workspace add/rename/rm/settings set\|patch`, `ddns` writes, `notify` writes, `deploy-hook --off` | writes under `/api/config-history`, `/api/servers`, `/api/jobs`, `/api/workspaces`, `/api/settings/workspace`, DDNS, notifications |
| **maintenance** | `settings set/patch/tls`, `proxy` writes (`cert`, `settings`, `apply`, `revert`, `retry-cert` too), `backup` writes (`rm`, `restore`), `skills`, `account` (a bare `account shared` is a read), `ui-*`, `setup-temp` | everything else (panel settings, auth, backups, proxy, TLS) |

Approval prompts show the panel home and, for workspace-scoped operations, the workspace selected at request time.
A change asks the approval service unless its class is in `agentTools.autoApprove` — or the session
is already `danger-full-access`, which granted exactly what the prompt would ask (asking anyway fails
a Full-access run against an auto-rejecting channel). Below Full access with no approval service, it
fails closed and says so. A denied request ends the action. Report it without retrying or suggesting broader access.

These ask even when their class is auto-approved, because ticking a class does not say yes to them:

- stopping, restarting, freeing the port of (`start --free-port` too) or deploying the **harness entry** this session runs as
  (in the default workspace) — it ends the session. Its id anywhere in the command counts, also as `default/<id>`;
- `edit` of the harness entry: the change applies when it restarts, which ends the session;
- `rm`, `job rm`, `workspace rm`, `workspace stop-all`, `backup rm`, `logs --clear --persisted`, `settings tls clear`, `proxy cert rm`, `ddns rm-account/clear-credentials`, `notify rm/token --clear`, and the matching `DELETE` API routes;
- `settings set` / `settings patch` (panel-wide authentication, host commands, or backups);
- `ddns check`, `notify test`, and their matching live-trigger API routes;
- both undo routes: undoing an added server or job removes it. The prompt names what the undo touches, and one that
  would remove the harness entry is refused. DSH also refuses conflicting and whole-list changes.
  Review those in the panel. When `history --help` lists `--server`, use
  `["history","ls","--server","web","-w","media","--limit","5"]` to see change IDs,
  paths and removals without configuration values. Undo affects the entire change.
- `down` and a bare `restart`: the whole panel and everything it supervises;
- a CLI call whose `--home` names **another panel**.

A command that acts on one server or job takes its id, or `<workspace>/<id>` where the panel's release does.
A blank id is refused, because `restart ""` restarts the whole panel; so is one written as a path.

A refused or missing credential is reported, never repaired by a tool: the agent is told to ask you to
select **Set up shared account** on the Panel page.

Refused outright, with what to do instead: `account shared` with anything but `--json` (no agent creates,
replaces or prints the shared credential, even under Full access), an `account` change that names `agents`, a
workspace written any way but one `--workspace <id>` or `-w <id>`, joined short flags (`-yw`) and
`--no-…=…`, which the CLI reads another way, a flag whose value is `--` or `--no-…`, a `--home` after `--`, `logs --out` and `patch --file <path>` (host file I/O outside the sandbox; pass `--file -` with stdin instead), removing the harness entry (`rm` or the API), `--follow` and
`up --foreground` (they never return), `mcp`, `init`, `service install/uninstall` (the boot entry is
this plugin's), `secret set` / `ddns credentials` / `notify token` without `--stdin`, making a push webhook (its secret is shown once, and the tool withholds it),
`history undo` (only the managed panel supports undo through the API tool. Use another panel’s own history page for its changes), a stream or file route, anything outside `/api/` except `GET /openapi/index.json` (the list of routes).

`up`, `down` and a bare `restart` go through whoever supervises the panel (the boot entry, else the
CLI), exactly as the page's Start and Stop do.

## What the shared account may not do

The panel holds the [shared agent account](PANEL.md#credentials) to its scopes and limits on `/api`, but the
CLI runs as the owner. So `home_hosted_cli` checks each call against the same account and refuses what the
API would, before any approval prompt and also under Full access. **It is a guardrail, not a sandbox**: an
agent with a shell can run the CLI itself.

| Scope | CLI |
| --- | --- |
| `read` | `status`, `status --upgrade`, `bulk` previews, `ls`, `diagnose`, `show`, `usage`, `doctor`, `host`, `settings show`, `proxy ls/status/cert ls`, `ddns status/providers`, `notify ls/preview`, a bare `snooze` or `deploy-hook`, `job ls/runs`, `workspace ls/settings show`, `secret ls`, `backup ls/list`, a `--dry-run`, `account shared` |
| `logs` | `logs` (without `--clear`), `job log` |
| `lifecycle` | `bulk … --apply`, `start`, `stop` (`--orphan` too), `restart`, `deploy`, `free-port`, `logs --clear`, `snooze`, `job run/stop`, `workspace start-all/stop-all`, `up`, `down` |
| `config` | `history ls`, `workspace settings set/patch`, `ddns` writes, `notify` writes (`detect-chats` too), and every other config change |
| `proxy` | `proxy` changes |
| `admin` | `settings set/patch/tls`, `account`, `ui-*`, and `backup restore`, since an archive can replace the accounts |

A temporary grant counts while it lasts, except that a temporary `admin` allows none of the `admin` row. `lifecycle` and `config` include `read` and `logs`; `admin` includes everything.

- **A workspace limit** refuses a call about another workspace, or about the default one when it names none.
  What spans every workspace is refused too: `ls --all`, `ls --port`, `usage` with no id, `doctor`,
  `workspace ls`, the panel's own console (`logs` with no id), `logs --all`, `history --panel`, `proxy`, `backup`, `migrate`, `down` and a bare `restart`. `status` still runs, without
  the rows about other workspaces; its totals, and the names a plain `ls` ends with, still count them.
- **A server limit** applies to every target of `bulk … --apply`. It also covers `start`, `stop`, `restart`, `deploy`, `snooze`, `down` and a bare `restart`, as on the API. It also
  covers what shows a server's output or usage: `logs`, `usage`, `show`, and every `job log`.
  `status`, `ls` and `doctor` still say why another server stopped, such as its exit code.
- **`up`** needs only `lifecycle`: it brings back what you declared.

The limits are read from the panel's accounts file on every call, so an edit applies at once and a stopped
panel changes nothing. (No API route tells a credential its own scopes.) A call with `--home` is held to that
panel's account.

| The account | Agents may |
| --- | --- |
| There never was one | What the plugin would grant it: `read`, `logs`, `lifecycle`, `config`, `proxy` |
| Only the plugin's own from 0.12 or earlier | What that account may do |
| You disabled or removed it, or the file cannot be read | Read, and start the panel; nothing else |

## Output

The CLI answers `exit <code>` then its output; the API answers JSON. JSON is compacted, and an answer is at
most 12,000 characters:

- a log, or any other text, keeps its end;
- a log as JSON drops its oldest `lines`, counts them in `earlierLinesCut` and still parses;
- large status reports page through services first, then problems;
- any other JSON keeps its head after a line that says it is incomplete.

Start with `["status"]`. The plugin requests JSON because the text table can show the first-run password.
When `edit --help` lists `--summary`, preview with `["edit","web","--set","port=6832","--dry-run","--summary"]`.
This omits the full patch. Check `liveBefore.restartFields` for earlier pending changes. A null
`liveBefore` means the running state could not be confirmed. Older CLIs can echo environment values.

On panels supporting `diagnose --resources`, use `["diagnose","web","--workspace","media","--resources","--json"]`
to compare CPU and memory peaks near an event with the last 24 hours. A missing bucket is unknown.
The panel-wide audit stays in the owner CLI.

Use `["status","--upgrade"]` for release comparison and shutdown impact. DSH applies the filters locally, including for older CLIs. Paging is DSH-only.

Check `stoppingDependencies` even for services that stay running.
Check `plugin.target`, `cliSource` and the minimum version checks before planning an upgrade.
The selected CLI may differ from the boot launcher. Confirm the original installer for external panels.
After restarting, use `["status","--upgrade","--verify-version","X.Y.Z"]` with the intended version.
Require exit 0 and `verification.result` of `verified`, then check affected services with focused status.
Missing verification evidence means the upgrade is unconfirmed.

- `--server web` matches the exact ID across allowed workspaces. Check `workspaceId` for duplicates.
- `--workspace media` limits services and problems to one workspace. Keep that selection on follow-up
  reads such as `["diagnose","web","--workspace","media","--json"]`.
- `--attention` keeps flagged services and reported problems. For a `job-failed` row with a `runId`,
  use `["job","log","<id>","--run","<runId>","--workspace","<workspaceId>","--json"]` to isolate that run.
- When `nextOffset` is a number, repeat the same request with `--offset` and that number as a string.
  Each call reads live state, so rows can shift between pages.

For long jobs, use `["job","run","<id>","--detach","--json"]`. Check the returned ID with
`["job","runs","<id>","--run","<runId>","--json"]` on current releases. On older releases,
match the ID in `job runs <id> --json`. For the newest retained failure, `job log <id> --run last-failed --json` checks history and returns the selected run ID, outcome, exit details and output. `NO_RETAINED_FAILURE` means no failure remains in history. Use an exact run ID for a specific incident or an older CLI.
A tool timeout leaves the outcome unknown. Check history before retrying.

Workspace limits apply before filtering and counting. `total` counts matching services and problems.
`oversized` identifies a row too large to return in full. `inventoryAvailable: false` means the
inventory is incomplete or unavailable. Check `ls` for one workspace when status cannot supply it.

On a panel supporting bulk actions, preview `["bulk","stop","web,api","-w","default"]`.
Check the order and affected dependents, then append `"--apply"` to execute. Use
`["bulk","maintenance","web,api","-w","default","--for","30m","--apply"]` to pause
alerts, crash retries and health restarts, or replace `"30m"` with `"off"` to resume. Check results before retrying.

Both withhold panel secrets (`hh_…`, `hhk_…`) and the first-run password.

`import … --allow-js` is refused: it runs the file as code, even in a dry run, so only you may start it.

## Who asked

On releases with an audit log, the panel records every change with the account that made it. Both tools also
call themselves `dsh`, since agents of other harnesses may share the account. A call that starts the panel
(`up`, a bare `restart`) does not, because the panel's servers would inherit the name.

## Measure tool responses

With a local home-hosted build that supports `diagnose`, run from the plugin checkout:

```sh
HOME_HOSTED_SMOKE_CLI="$PWD/../home-hosted/bin/home-hosted.mjs" HOME_HOSTED_TOOL_METRICS=1 pnpm exec vitest run test/panel-smoke.test.ts --silent=false
```

The smoke test calls the registered CLI tool against a temporary panel. It compares the UTF-8
bytes returned by `show`, `diagnose` and focused `status` for the same running server after a persistence edit.
All must identify the pending field and leave the PID unchanged. A second scenario finds a stopped
`default/web` across two temporary panels. The other panel has a running `default/web` and a stopped
`media/web`. The test verifies all three matches in one tool response. A simulated read-only session
checks that status needs no approval and a rejected restart leaves the server PID unchanged.
No model is called by default.

For a local model trial, add `HOME_HOSTED_BENCH_MODEL=<installed-model>` to the smoke command.
The endpoint defaults to `http://127.0.0.1:11434/v1/chat/completions`. Override with
`HOME_HOSTED_BENCH_URL` on 127.0.0.1. Requests use temperature zero and the registered CLI
description. Set `HOME_HOSTED_BENCH_BASELINE` to the previous description text to run it first
against the same fixtures. Compare the nested `before` values with the top-level results.

The model chooses reads without seeing the execution allowlist or fixture run IDs.
Only exact approved command arrays reach the disposable panel. The incident task requires
history followed by the failed log, even after a successful retry. The latest-failure task
accepts a single verified log lookup. The refusal task supplies
the actual rejected result from the fixture and allows no further commands. Its call count
excludes the fixture's single approval request.

A wrong model answer fails the opt-in test. Check `correct`, `blocked`, steps, dispatched calls,
extra calls, tool response bytes and reported tokens (null when unknown). A malformed reply
can fail without any dispatched call. These five constrained tasks cannot measure unrestricted
source searches, actual user approvals or DSH tool selection outside the CLI.

### Try a smaller tool catalog

For a disposable DSH 0.4.0-rc.1 headless profile with this plugin and a model already configured,
use the [optional patch](headless-operations.patch.yml) for one run from the plugin checkout.

```sh
dsh --profile headless --patch "$PWD/docs/headless-operations.patch.yml" --json --permission-mode read-only --approval-policy never "Which services need attention?"
```

The patch disables the stock shell, file, web, job-control, planning and delegation tools.
Our fixture exposed only `home_hosted_cli`, `home_hosted_api` and `skill`. Other plugins may
register more tools. Check the catalog on your version. This reduces prompt size without
changing account scopes or guaranteeing the model will choose the right tool.

For small models, specify how to select the panel. For example, “Use home_hosted_cli panels
with service, workspace and status filters. Read matchingHomes. Which panel has web stopped in
the default workspace?” Verify the selected home before authorizing a change. A rejected argument
or an ambiguous lookup can prevent a request from reaching approval.

### Measure a DSH session

From the plugin checkout, supply one disposable session's ordered DSH 0.4 session events,
one JSON object per line with `type` and `data`. Keep the raw export private.

```sh
node scripts/benchmark-trace.mjs < session.jsonl
# Or read the disposable headless session directly
zstd -dc session.v4.jsonl.zstd | node scripts/benchmark-trace.mjs
```

The report contains counts only. Approval audit events are paired by request ID across all tools.
The report counts allowed, rejected, cancelled, unavailable and outstanding requests separately. Steps count assembled assistant messages. Token totals cover
those messages and are null if any total is missing. Uncommitted attempts are counted separately.

**Repeated calls.** `repeatedPanelCalls` counts each CLI or API call after the first with the same tool name and identical serialized arguments anywhere in the session. It includes retries and deliberate polling. Different argument order counts separately. The report emits counts only. No plugin state or runtime limit is involved.

**Execution limits.** In the tested DSH 0.4.0-rc.1 headless profile, `maxParallelToolCalls` controls concurrency. We found no built-in repeated-call cutoff or total step limit. For unattended read-only benchmarks, bound elapsed time externally and record interrupted sessions separately.

Result bytes count UTF-8 text across all tools. `skillLoads` and `skillBytes` count successful
`home-hosted` skill calls and their returned text, including repeated loads. A panel refusal is a plugin result starting with
`refused:`, which can include scope or validation failures as well as rejected approvals.

`possibleSourceInspections` flags non-panel calls mentioning common source or build paths or JS/TS
files. Treat it as a hint for manual review. It can count a legitimate script invocation and miss
a search without a filename. Check task success, target selection and side effects against the
disposable panel separately. Unmatched results fail the report. Outstanding calls indicate missing results.
