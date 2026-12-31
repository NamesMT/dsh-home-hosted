# Server entries

Editing ordinary servers, troubleshooting failures, and optionally supervising `dsh` itself.

Related: [the panel](PANEL.md) · [workspaces and several panels](WORKSPACES.md) · [boot autostart](BOOT.md) · [agent tools](AGENT-TOOLS.md)

## Editing ordinary servers

The **Servers** section edits `command`, `args`, `cwd`, `label`, `port`, `autostart`, `persistent`, and `onPortConflict` (the last three are read-only on plugin-managed entries; choose `id` on creation).

- Only changed fields are sent in a patch, leaving unshown fields (`bootstrap`, `envFile`, `restart`, `health`, etc.) untouched.
- A preview lists changed fields and flags which apply on the next restart. Saving never restarts a server.
- Drafts survive panel disconnects; if a refresh detects a newer external edit, reopen the form before saving.
- Ordinary managed-panel server create, edit, and delete operations require an answering panel with a writable credential (they do not fall back to direct file writes).

## Troubleshooting and events

- Failed service cards show exit code/signal, retry schedule (countdown omitted while paused in maintenance), health failure start time, and a direct link to the workspace logs.
- Detailed view shows direct **Depends on** / **Required by** links, pending restart fields, and up to five recent events newest first (actor category + channel such as `deploy · failed · agent · cli`, omitting launch arguments, account names, and client labels).

## Optional: supervising `dsh` itself

**Manage dsh** (web only) toggles whether the plugin owns the `dsh` entry in `default`:

- **On:** creates or adopts the `dsh` entry with `autostart: true` and `persistent: true` (so restarting the panel keeps active sessions running once persistence is active; requires `KillMode=process` on systemd).
- **Off:** restores the pre-adoption snapshot for an adopted entry, deletes a plugin-created entry — or **pauses** (`autostart: false`) if that entry is hosting the current session, rather than deleting the running session out from under itself.
- **Self-reference:** deleting the entry hosting this session (`HHOSTED_SERVER_ID`) is refused; an explicit stop or restart of it is allowed with confirmation and disconnects the session regardless of `persistent`.
- **Handoff (**Restart dsh**):** requires a managed web entry in the selected workspace, a live port conflict, and a listener owned by this dsh process. If verification fails, the process is left untouched.
- **Deleted-entry recovery:** if a managed `dsh` entry with `autostart: true` is deleted externally, startup `reconcile()` and throttled status refreshes recreate it (skipped for paused `autostart: false` intents and on Desktop).

### dsh Desktop surface

On dsh Desktop (`profileContext.name === 'desktop'`), **Manage dsh** is disabled (`DESKTOP_ENTRY_UNSUPPORTED`), and startup reconciliation/recovery skip the harness entry. Desktop runs a reserved Electron profile (`dsh --profile desktop` is refused by the CLI), has no headless mode, uses a single-instance window lock, and binds an ephemeral port (`--port 0`). Ordinary servers, workspaces, agent tools, and panel autostart (including `windows-boot`) all work normally on Desktop.

### How `dsh` is launched and repaired

- **Project-local & fallback `dsh`:** bare `dsh` (with project `cwd`) is used when the project's local `node_modules/.bin` shim resolves to the pinned dsh image, and also when no launcher applies (PATH-only or unresolved launches).
- **Local clone or installed image:** uses a generated launcher (`<stateDir>/bin/dsh.mjs`) backed by `bin/dsh-resolved.json`. Only the running image can establish a new pin (`repin`, including a project-declared `dsh`); a newer unrelated `PATH` install never displaces it. If the pinned path disappears, the launcher falls back to recorded roots, real installs, clone builds (`lib/bin.js`), and `PATH`.
- **Bind & remote access:** defaults to **Local** (`--host {displayHost}`). Choose **LAN** or **Custom** IPv4 (plus trusted hosts) under **Manage dsh → Remote access**, then save and restart.

## Plugin-owned fields and file fallback

Policy reconciliation owns four keys on managed entries — `autostart`, `onPortConflict` (`follow` on macOS/Linux; `kill` on Windows), `persistent`, and `stop.killPortHolders` — snapshotting them before adoption (recording absent keys at schema defaults). On plugin-created entries, launcher repair can also update the executable, arguments, and working directory when the Node binary, launcher path, or bind settings drift.

Managed-entry reconciliation writes via `/api/servers` first so `home-hosted`'s file watcher does not retrigger. When the panel is offline or lacks a writable credential, managed-entry writes fall back to atomic `.hh/<workspace>/servers.config.json` writes (using two-phase `autostart: false → true` if the panel is running), merging nested groups key-by-key (`SERVER_MERGE_KEYS` / `CONTROL_MERGE_KEYS`) and checking `meta.schema`.
