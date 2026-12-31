# Workspaces and several panels

Workspace boundaries inside one panel versus discovering, browsing, and operating multiple panels.

Related: [the panel](PANEL.md) · [server entries](ENTRIES.md) · [agent tools](AGENT-TOOLS.md)

## Workspaces inside a panel

Each workspace owns its own `servers.config.json`, `jobs.config.json`, settings, secrets, logs, and nanny state under `.hh/<workspace>/`. Server IDs are unique only within a workspace; omitting a workspace defaults to `default` on the managed panel (or a foreign panel's `default`/first workspace when `default` is absent).

- **Managed vs. reachable:** the plugin reconciles only `default` (the optional `dsh` entry and snapshots), while the UI and agent tools inspect, edit, and control servers across every workspace.
- **UI scoping:** open editors and confirmations are stamped with `(workspace, serverId)` and reset when switching workspaces. **Depends on** / **Required by** links jump within the selected workspace (missing targets appear as **not listed**).
- **Resilience:** the selected workspace refreshes every 5 s while visible; a failed refresh preserves your open draft and disables writes until the list recovers. Workspaces with config errors stay flagged in the combined inventory even on a search miss.
- **Legacy pre-0.7 roots** (no `.hh/` layout) are reported as `legacyRoot` and refused on writes; run `home-hosted` `0.7.x` once before upgrading.

## Multiple panels on one machine

This plugin drives one managed panel directory, while discovering others without scanning the filesystem:

- **Discovery sources:** the managed panel (always included), `$HHOSTED_HOME`, Cordis `instanceRoots`, `~/.home-hosted*` siblings, and project panels registered in `~/.home-hosted/panels` (override with an absolute `HHOSTED_DISCOVERY_DIR`, forwarded into new boot entries).
- **Liveness:** registry entries must match the root, PID, and start time in `run.json` (PID alone is never trusted). Add stopped project panels to `instanceRoots` if you want them visible offline.
- **Agent context:** while **Tell the agent about other panels** (`instancesNotice`) is on and multiple panels exist, a cached context line lists them (refreshing asynchronously after 10 s without blocking prompt assembly). Turning it off disables the notice and `["panels"]` lookup, not filesystem/shell access.

## Browsing vs. operating another panel

**Read-only browsing (never creates or rotates credentials):**

- **Panel → panels found → Browse workspaces:** expands another panel's workspaces and services on demand. Uses an existing credential for live status if present, otherwise reads saved config files.
- **Panel → Show all discovered servers:** loads up to four panels concurrently with search by path, workspace, service ID, or port, direct panel and log links, nested child-panel badges, and per-workspace retry without discarding sibling results.

**Operating another panel via RPC (`home` + optional `via`):**

Endpoints default to their least-invasive mechanism when `via` is omitted (reads silently upgrade to `api` only if a credential already exists on disk):

| `via` | Mechanism | Notes |
| --- | --- | --- |
| `file` | Edits `.hh/<workspace>/servers.config.json` directly | No credential needed; no live status; uses two-phase add for new `autostart` entries |
| `cli` | Runs `home-hosted --home <root> …` | Runtime actions (`start`, `stop`, `restart <id>`) |
| `api` | Calls that panel's `/api` using its own shared account | Live status; explicit `via: "api"` creates an absent shared account, never rotates an existing secret |

Machine-wide endpoints (`status`, boot autostart) refuse a foreign `home`. For agent tool rules when targeting another panel via `--home`, see [Agent tools](AGENT-TOOLS.md#finding-a-panel).
