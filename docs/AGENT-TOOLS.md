# Agent tools

What the model is given, and what gates it.

Related: [server entries](ENTRIES.md) · [workspaces and several panels](WORKSPACES.md)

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
| **read** — never asks | `status`, `ls` (`--all` and `--port` too), `show`, `usage`, `logs`, `doctor`, `history ls`, `proxy ls/status`, a bare `snooze <id>` or `deploy-hook <id>`, `job ls/runs/log`, `workspace ls`, `secret ls`, `backup list`, `skills status`, `--help`, a `--dry-run` (after the command's own words or `--json`) | every JSON `GET` |
| **lifecycle** | `start`, `stop`, `restart <id>`, `free-port`, `deploy`, `snooze`, `job run/stop`, `up`, `down`, `restart` | `POST …/start\|stop\|restart\|free-port\|deploy\|clear-logs`, `…/snooze`, `POST /api/jobs/<id>/run\|stop` |
| **config** | `add`, `edit`, `rm`, `import`, `migrate`, `secret set/unset`, `job add/edit/rm/enable/disable`, `workspace add/rename/rm`, `deploy-hook --off` | writes under `/api/config-history`, `/api/servers`, `/api/jobs`, `/api/workspaces`, DDNS, notifications |
| **maintenance** | `proxy`, `backup`, `skills`, `account` (a bare `account shared` is a read), `ui-*`, `setup-temp` | everything else (settings, auth, backups, proxy, TLS) |

A change asks the approval service unless its class is in `agentTools.autoApprove` — or the session
is already `danger-full-access`, which granted exactly what the prompt would ask (asking anyway fails
a Full-access run against an auto-rejecting channel). Below Full access with no approval service, it
fails closed and says so.

These ask even when their class is auto-approved, because ticking a class does not say yes to them:

- stopping, restarting, freeing the port of (`start --free-port` too) or deploying the **harness entry** this session runs as
  (in the default workspace) — it ends the session. Its id anywhere in the command counts, also as `default/<id>`;
- `edit` of the harness entry: the change applies when it restarts, which ends the session;
- `rm`, `job rm` and `workspace rm`: each removes something, and `workspace rm` deletes its config,
  secrets and logs;
- both undo routes: undoing an added server or job removes it. The prompt names what the undo touches, and one that
  would remove the harness entry is refused;
- `down` and a bare `restart`: the whole panel and everything it supervises;
- a CLI call whose `--home` names **another panel**.

A command that acts on one server or job takes its id, or `<workspace>/<id>` where the panel's release does.
A blank id is refused, because `restart ""` restarts the whole panel; so is one written as a path.

A refused or missing credential is reported, never repaired by a tool: the agent is told to ask you to
select **Set up shared account** on the Panel page.

Refused outright, with what to do instead: `account shared` with anything but `--json` (no agent creates,
replaces or prints the shared credential, even under Full access), an `account` change that names `agents`, a
workspace written any way but one `--workspace <id>` or `-w <id>`, joined short flags (`-yw`) and
`--no-…=…`, which the CLI reads another way, a flag whose value is `--` or `--no-…`, a `--home` after `--`, removing the harness entry (`rm` or the API), `--follow` and
`up --foreground` (they never return), `mcp`, `init`, `service install/uninstall` (the boot entry is
this plugin's), `secret set` without `--stdin`, making a push webhook (its secret is shown once, and the tool withholds it),
`history undo` (the API route does it, within the account's scopes), a stream or file route, anything outside `/api/` except `GET /openapi/index.json` (the list of routes).

`up`, `down` and a bare `restart` go through whoever supervises the panel (the boot entry, else the
CLI), exactly as the page's Start and Stop do.

## What the shared account may not do

The panel holds the [shared agent account](PANEL.md#credentials) to its scopes and limits on `/api`, but the
CLI runs as the owner. So `home_hosted_cli` checks each call against the same account and refuses what the
API would, before any approval prompt and also under Full access. **It is a guardrail, not a sandbox**: an
agent with a shell can run the CLI itself.

| Scope | CLI |
| --- | --- |
| `read` | `status`, `ls`, `show`, `usage`, `doctor`, `proxy ls/status`, a bare `snooze` or `deploy-hook`, `job ls/runs`, `workspace ls`, `secret ls`, `backup list`, a `--dry-run`, `account shared` |
| `logs` | `logs`, `job log` |
| `lifecycle` | `start`, `stop`, `restart`, `deploy`, `free-port`, `snooze`, `job run/stop`, `up`, `down` |
| `config` | `history ls`, and every other change |
| `proxy` | `proxy` changes |
| `admin` | `account`, `ui-*`, and `backup restore`, since an archive can replace the accounts |

A temporary grant counts while it lasts, except that a temporary `admin` allows none of the `admin` row. `lifecycle` and `config` include `read` and `logs`; `admin` includes everything.

- **A workspace limit** refuses a call about another workspace, or about the default one when it names none.
  What spans every workspace is refused too: `ls --all`, `ls --port`, `usage` with no id, `doctor`,
  `workspace ls`, the panel's own console (`logs` with no id), `logs --all`, `history --panel`, `proxy`, `backup`, `migrate`, `down` and a bare `restart`. `status` still runs, without
  the rows about other workspaces; its totals, and the names a plain `ls` ends with, still count them.
- **A server limit** covers `start`, `stop`, `restart`, `deploy`, `snooze`, `down` and a bare `restart`, as on the API. It also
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
- any other JSON keeps its head after a line that says it is incomplete.

`status` always answers JSON, because the text can show the first-run password. On releases that have it,
its `entries` list every service in every workspace with its state and what is wrong, so it is the place to
start; `ls` covers one workspace and `ls --all` every one.

Both withhold panel secrets (`hh_…`, `hhk_…`) and the first-run password.

`import … --allow-js` is refused: it runs the file as code, even in a dry run, so only you may start it.

## Who asked

On releases with an audit log, the panel records every change with the account that made it. Both tools also
call themselves `dsh`, since agents of other harnesses may share the account. A call that starts the panel
(`up`, a bare `restart`) does not, because the panel's servers would inherit the name.
