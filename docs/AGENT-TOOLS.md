# Agent tools

What the model is given, and what gates it.

Related: [server entries](ENTRIES.md) · [workspaces and several panels](WORKSPACES.md)

## Two gates, one skill

`home_hosted_cli` runs a home-hosted CLI command and `home_hosted_api` calls the panel's `/api`,
both against the panel this plugin manages (the CLI gets `--home` added; the API gets this plugin's
token). They know nothing about servers, jobs or workspaces: what to run is taught by the
home-hosted agent skill, which the plugin installs into dsh's own skills root while **Teach dsh
sessions** is on, and which the panel keeps current after an upgrade. A new panel feature reaches the
agent through the skill and the CLI, with no release of this plugin.

`agentTools.enabled` is the one master switch, for a person who wants the tokens back.

## What asks, and what never runs

Each call is classified before it runs:

| | CLI | API |
| --- | --- | --- |
| **read** — never asks | `status`, `ls`, `show`, `usage`, `logs`, `job ls/runs/log`, `workspace ls`, `secret ls`, `backup list`, `skills status`, `--help`, any `--dry-run` | every JSON `GET` |
| **lifecycle** | `start`, `stop`, `restart <id>`, `free-port`, `deploy`, `job run/stop`, `up`, `down`, `restart` | `POST …/start\|stop\|restart\|free-port\|deploy\|clear-logs`, `POST /api/jobs/<id>/run\|stop` |
| **config** | `add`, `edit`, `rm`, `import`, `migrate`, `secret set/unset`, `job add/edit/rm/enable/disable`, `workspace add/rename/rm` | writes under `/api/servers`, `/api/jobs`, `/api/workspaces`, DDNS, notifications |
| **maintenance** | `backup`, `skills`, `account`, `token`, `ui-*`, `setup-temp` | everything else (settings, auth, backups, proxy, TLS) |

A change asks the approval service unless its class is in `agentTools.autoApprove` — or the session
is already `danger-full-access`, which granted exactly what the prompt would ask (asking anyway fails
a Full-access run against an auto-rejecting channel). Below Full access with no approval service, it
fails closed and says so.

These ask even when their class is auto-approved, because ticking a class does not say yes to them:

- stopping, restarting, freeing the port of or deploying the **harness entry** this session runs as
  (in the default workspace) — it ends the session;
- `edit` of the harness entry: the change applies when it restarts, which ends the session;
- `rm`, `job rm` and `workspace rm`: each removes something, and `workspace rm` deletes its config,
  secrets and logs;
- `down` and a bare `restart`: the whole panel and everything it supervises;
- a CLI call whose `--home` names **another panel**.

Refused outright, with what to do instead: removing the harness entry (`rm` or the API), `--follow` and
`up --foreground` (they never return), `mcp`, `init`, `service install/uninstall` (the boot entry is
this plugin's), `secret set` without `--stdin`, a stream or file route, anything outside `/api/`.

`up`, `down` and a bare `restart` go through whoever supervises the panel (the boot entry, else the
CLI), exactly as the page's Start and Stop do.

## Output

The CLI answers `exit <code>` then its output; the API answers compact JSON. Both keep the last 12,000
characters, and both withhold panel secrets (`hh_…`) and the first-run password.
