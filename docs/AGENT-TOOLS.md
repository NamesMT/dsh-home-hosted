# Agent tools

Targeting panels, permission rules, shared-account limits, output paging, and benchmarking.

Related: [the panel](PANEL.md) · [server entries](ENTRIES.md) · [workspaces and several panels](WORKSPACES.md)

## Overview

While `agentTools.enabled` is on, the plugin registers two tools against the managed panel:

- **`home_hosted_cli`** runs `home-hosted` CLI commands (`--home` added automatically for the managed panel; accepts `--home <abs-path>` for other discovered panels).
- **`home_hosted_api`** calls `/api` on the managed panel as the [shared agent account](PANEL.md#credentials).

Command details live in the `home-hosted` agent skill installed into `$DSH_HOME/skills` while **Teach dsh sessions** is on, so new panel capabilities reach agents without a plugin release.

> [!IMPORTANT]
> Both tools execute on the host outside the session's file sandbox. A shell-capable agent can also
> invoke the owner CLI directly — `home_hosted_cli` and `home_hosted_api` provide guardrails within
> their own execution paths, not a shell sandbox.

## Finding a panel

When **Tell the agent about other panels** (`instancesNotice`) is enabled:

- `["panels"]` (alias `["discover","--json"]`) refreshes and lists discovered panels (`home`, `managed`, `url`, `running`, and optional `parent` link to a launching panel/workspace/server).
- `["panels","--server","<id>"]` locates an exact service ID across panels; narrow with `"--workspace","<id>"` and/or `"--status","<state>"` (`stopped|starting|running|stopping|backoff|crashed|conflict`).

Interpreting lookup results:

- `matchingHomes` lists roots with matches; `matchCount` counts visible entries across workspaces (`0` = no confirmed match — do not guess a panel).
- `state` per panel is `checked` (visible matches returned), `stopped` (no live panel; services can still be running), or `unavailable` (timed out after 10 s or inaccessible). Lookups never provision accounts or read service files.
- `partial: true` means at least one panel was `stopped`/`unavailable` or reported config errors in `incompleteWorkspaces`. Confirm the intended home and workspace before acting even with a single visible match.
- Keep `--home <root>` **before** the command and `--workspace <id>` **after** the service ID (e.g. `["--home","<root>","diagnose","web","-w","media","--json"]`).
- `home_hosted_api` always targets the managed panel. Panel-wide `up` and bare `restart` on another panel are refused (use its own launcher); single-service `restart <id>` works via `--home`.

## Common operational workflows

- **Diagnose & pending restarts:** `["status","--attention"]` or `["status","--server","web"]` (returns `restartFields`), then `["diagnose","web","-w","media","--resources","--json"]`.
- **Preview & guarded edit:** `["edit","web","-w","media","--set","port=6832","--dry-run","--summary"]` (note: older CLIs without `--summary` can echo env values), verify `liveBefore.restartFields` and proposed values, then apply with `--if-preview <previewId> --json`.
- **Bulk preview & maintenance:** `["bulk","stop","web,api","-w","default"]` to inspect dependency order, then append `"--apply"`. Use `maintenance` with `"--for","30m"` (or `"off"`) to pause alerts and recovery.
- **Failed jobs:** `["job","log","sync","--run","last-failed","-w","default","--json"]` fetches the latest retained failure in one call (`NO_RETAINED_FAILURE` if none remains). For a specific incident or older CLI, read `job runs` first and pass `--run <runId>`. On a `job run` timeout, check `job runs` before retrying.
- **Upgrade verification:** `["status","--upgrade"]` compares selected CLI, panel version, and shutdown impact (`stoppingDependencies`). After restarting, run `["status","--upgrade","--verify-version","X.Y.Z"]` — require exit `0` and `verification.result === "verified"`, then verify affected services with focused `status`.

## Approvals and refusals

Every call is classified before execution:

| Class | Examples (CLI) | Examples (API) |
| --- | --- | --- |
| **read** (never asks) | `status`, `bulk` previews, `ls`, `diagnose`, `show`, `usage`, `logs` (without `--clear`), `doctor`, `host`, `settings show`, `history ls`, `proxy ls/status/cert ls`, `ddns status/providers`, `notify ls/preview`, bare `snooze`/`deploy-hook`, `job ls/runs/log`, `workspace ls/settings show`, `secret ls`, `backup ls/list`, `skills status`, `account shared`, `--help`, valid `--dry-run` (`edit`, `job edit`, `import`, `migrate`) | JSON `GET` routes and `GET /openapi/index.json` |
| **lifecycle** | `bulk start\|stop\|restart\|maintenance … --apply`, `start`, `stop` (`--orphan` too), `restart <id>`, `free-port`, `deploy`, `logs --clear`, `snooze`, `job run/stop`, `workspace start-all/stop-all`, `up`, `down`, bare `restart` | `POST …/start\|stop\|restart\|free-port\|deploy\|clear-logs`, `…/snooze`, `POST /api/servers/start-all\|stop-all`, `POST /api/servers/orphans/<id>/stop`, `DELETE /api/logs/<id>`, `POST /api/jobs/<id>/run\|stop` |
| **config** | `bulk edit … --apply`, `add`, `edit`, `rm`, `import`, `migrate`, `secret set/unset`, `job add/edit/rm/enable/disable`, `workspace add/rename/rm/settings set\|patch`, `ddns` writes, `notify` writes (`detect-chats` too), `deploy-hook --off` | writes under `/api/config-history`, `/api/servers`, `/api/jobs`, `/api/workspaces`, `/api/settings/workspace`, `/api/ddns`, `/api/notifications` |
| **maintenance** | `settings set/patch/tls`, `proxy` writes (`cert`, `settings`, `apply`, `revert`, `retry-cert`), `backup` writes (`rm`, `restore`), `skills`, `account`, `ui-*`, `setup-temp` | other writes (e.g. `PATCH /api/settings`, auth, backups, proxy, TLS) |

**How prompting works:**

- Approval prompts show the target panel `home` and relevant `workspace`.
- Ordinary changes prompt unless their class is in `agentTools.autoApprove` or the session is `danger-full-access`. Auto-approved ordinary changes can run without an approval service; any change that still requires a prompt fails closed if no approval service is present.
- **Full access** skips prompts while retaining tool refusals and shared-account checks. Stop on any denial without retrying.

**Always asks in restricted sessions** (even if the class is auto-approved):

- Stopping, restarting, freeing the port of (`free-port` and `start --free-port`), deploying, or `edit` of the **harness entry** (in `default`, including `default/<id>`).
- `down`, bare `restart`, or any **change** targeting another panel via `--home` (foreign reads do not prompt).
- Destructive removals: `rm`, `job rm`, `workspace rm`, `workspace stop-all`, `backup rm`, `backup restore`, `logs --clear --persisted`, `settings tls clear`, `proxy cert rm`, `ddns rm-account/clear-credentials`, `notify rm/token --clear`, and matching `DELETE` / `restore` / `stop-all` API routes.
- CLI `settings set` and `settings patch` (API `PATCH /api/settings` is classified as ordinary `maintenance`; the panel enforces its own API permissions).
- Live external triggers: `ddns check`, `notify test`, and matching API routes (`POST /api/ddns/check`, `POST /api/notifications/…/test`, `test-webhook`).
- Both undo routes (`POST /api/config-history/<id>/undo`, `POST /api/settings/history/<id>/undo`). DSH inspects history first and refuses conflicting, whole-list, or harness-removing undos.
- Proxy changes exposing a route without `--sign-in` or a narrow `--networks` CIDR.

**Refused outright:**

- `account shared` with anything except `--json`, or any `account` edit naming `agents`.
- Removing the harness entry (`rm` or `DELETE /api/servers/<entry>`).
- Out-of-sandbox host file I/O: `logs --out`, `settings patch --file <path>`, `workspace settings patch --file <path>` (pass `--file -` with `stdin`), and `import --allow-js`.
- Interactive/unbounded calls: `--follow`, `up --foreground`, `secret set` / `ddns credentials` without `--stdin`, `notify token` without `--stdin` or `--clear`, `deploy-hook --create`.
- Invalid/ambiguous CLI syntax: flags before subcommands or nested subcommands, joined short flags (`-yw`), `--no-…=…`, `--flag=value` on booleans, repeated/invalid `--workspace`, blank or path-like IDs, `--home` after `--` or relative `--home`.
- `history undo` via CLI (use `home_hosted_api` on the managed panel, or the other panel's UI), `service install/uninstall`, `mcp`, `init`, `activity`, `clone`, `show`/`diagnose` `--compare`/`--check-path`.
- Non-JSON API streams/downloads and any path outside `/api/` except `GET /openapi/index.json`.

`up`, `down`, and bare `restart` go through the installed boot supervisor (or CLI if unmanaged).

## What the shared account may not do

Because `home_hosted_cli` executes as the local owner, `cliNeed` checks every CLI call against the panel's [shared agent account](PANEL.md#credentials) (`accounts` file on disk) before prompting, including under Full access:

| Scope | CLI commands |
| --- | --- |
| `read` | read commands above (`status`, `ls`, `diagnose`, `show`, `usage`, `doctor`, `host`, `settings show`, `proxy ls/status/cert ls`, `ddns status/providers`, `notify ls/preview`, `job ls/runs`, `workspace ls/settings show`, `secret ls`, `backup ls/list`, `account shared`, valid `--dry-run`) |
| `logs` | `logs` (without `--clear`), `job log` |
| `lifecycle` | `bulk start\|stop\|restart\|maintenance … --apply`, `start`, `stop`, `restart`, `deploy`, `free-port`, `logs --clear`, `snooze`, `job run/stop`, `workspace start-all/stop-all`, `up`, `down` |
| `config` | `bulk edit … --apply`, `history ls`, `workspace settings set/patch`, `ddns` writes, `notify` writes (`detect-chats` too), and other config edits |
| `proxy` | `proxy` writes |
| `admin` | `settings set/patch/tls`, `account`, `ui-*`, `backup restore` |

`read` includes `logs`; `lifecycle` and `config` include `read` + `logs`; `admin` includes all scopes (temporary `admin` grants exclude the `admin` row).

- **Workspace limits** reject calls targeting disallowed workspaces, omitted workspaces when `default` is disallowed, and panel-spanning commands (`ls --all`, `ls --port`, bare `usage`, `doctor`, `host`, `settings`, `workspace ls`, bare `logs`, `logs --all`, `history --panel`, `proxy`, `backup`, `migrate`, `down`, bare `restart`). `status` narrows entries to permitted workspaces.
- **Server limits** cover `bulk … --apply` lifecycle actions, `start`, `stop`, `restart`, `deploy`, `snooze`, `down`, bare `restart`, `logs`, `usage`, `show`, and `job log` (standalone `free-port` and most config edits are not server-restricted).
- **Missing/disabled account (CLI guard only):** if no shared account was ever created, default plugin scopes apply (`read,logs,lifecycle,config,proxy`); if disabled, removed, or unreadable, only reads and `up` are allowed. `home_hosted_api` always requires a usable credential.

## Output, paging and redaction

- Responses are compacted and capped at **12,000 characters**: text/logs keep the tail; JSON logs trim oldest `lines` (`earlierLinesCut`); `status` pages services then problems via `--offset <nextOffset>`; other oversized JSON keeps the head with a truncation notice.
- `status` always requests `--json` (omitting the human table's first-run password).
- Redaction specifically withholds `hh_…`/`hhk_…` tokens, `panel.firstRunPassword.password`, and structured webhook `headers` (`[redacted]`); ordinary CLI text and arbitrary app logs are not universally sanitized.
- Audit logs record both tools with client label `dsh` (omitted on `up`/bare `restart` so child servers do not inherit it).

## Measure tool responses

Run the disposable real-panel smoke suite against a local `home-hosted` build:

```sh
HOME_HOSTED_SMOKE_CLI="$PWD/../home-hosted/bin/home-hosted.mjs" HOME_HOSTED_TOOL_METRICS=1 \
  pnpm exec vitest run test/panel-smoke.test.ts --silent=false
```

- **Opt-in local model trial:** add `HOME_HOSTED_BENCH_MODEL=<model>` (loopback OpenAI-compatible endpoint `http://127.0.0.1:11434/v1/chat/completions`, override via `HOME_HOSTED_BENCH_URL`; optional `HOME_HOSTED_BENCH_BASELINE`).
- **Reduced headless catalog:** pass `--patch "$PWD/docs/headless-operations.patch.yml"` to a disposable `dsh --profile headless` run to disable named stock tools (does not guarantee an exclusive catalog if other plugins register tools, nor does it add step/loop limits).
- **Offline trace metrics:** pipe a DSH v4 session export into `node scripts/benchmark-trace.mjs` to count steps, tokens, approvals, repeated calls, skill loads, and possible source inspections without emitting raw logs.
