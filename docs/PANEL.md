# The panel

Panel selection, CLI resolution, upgrades and migrations, credentials, first-run password recovery,
lifecycle control, and operator config.

Related: [server entries](ENTRIES.md) · [workspaces and several panels](WORKSPACES.md) · [boot autostart](BOOT.md) · [agent tools](AGENT-TOOLS.md)

## Panel directory selection

Each dsh install drives one managed panel directory, resolved in this order:

1. `$HHOSTED_HOME`
2. Explicit `panel.home` in `<stateDir>/settings.json`
3. Existing `<stateDir>/panel`
4. Eligible existing `~/.home-hosted` (adopted only for an established install, never a fresh scratch `DSH_HOME`)
5. New `<stateDir>/panel`

Changing `panel.home` in **Panel → Details** reloads the plugin and leaves the previous panel running.
When running manual `home-hosted` CLI commands against a specific panel, always pass `--home "<panel-home>"`.

## CLI resolution and version support

Resolution order:

1. **`homeHostedCommand`** (Cordis config) — explicit instruction; if missing or unrecognized, reported rather than silently replaced.
2. **Preferred copy** — pinned dependency (default) or global install on `PATH`.
3. **Fallback copy** — the other of pinned vs. global.

**Version distinctions:**

- **Tested pin (`package.json` / `EXPECTED_RANGE`):** ships with the plugin and carries every command the plugin recommends.
- **Supported floor (`0.22.3`):** oldest version considered supported for global/override installs. An identifiable older CLI can still be selected and flagged unsupported; commands added after the floor may be unavailable.
- **Selected CLI vs. running panel vs. boot launcher:** an upgraded plugin can still meet an older running panel process or launcher — run `["status","--upgrade"]` to compare CLI and running panel versions, and check **Panel → Details** for launcher status.

PATH candidates must answer `--version` (entries in `%SystemRoot%`/`%WINDIR%` are skipped first so Windows' `C:\Windows\hh.exe` is never run). Boot entries invoke a stable generated launcher (`<stateDir>/bin/home-hosted.mjs`) that re-locates the pinned copy across pnpm/profile updates and falls back to `PATH` (`.exe`/`.cmd` on Windows).

The Settings page polls every 5 s while visible, rechecks the CLI once per minute, and rescans local panels on **Refresh**.

## Config schemas and migrations

- **Pre-0.7 roots** (flat layout without `.hh/`) are flagged as `legacyRoot` and refused on writes without modification: run the latest `home-hosted` `0.7.x` once to move state into `.hh/`, then upgrade.
- **Missing or older `meta.schema`:** needs `home-hosted migrate`.
- **Newer `meta.schema`:** written by a newer `home-hosted` release than the pinned copy — upgrade the plugin/CLI to match.

Schema mismatches block writes and surface as the panel error, while reads remain permissive so discovery still shows entries.

### Upgrading an existing state root

When starting the **managed** panel fails (from the page or the boot launcher), the plugin automatically runs:

```sh
home-hosted --home "<panel-home>" migrate --dry-run
home-hosted --home "<panel-home>" migrate --yes   # only if a schema-transition line is printed; keeps .bak files
```

If a migration ran (matched by `MIGRATION_STEP_ANCHOR`), startup retries once (in the boot launcher, a stop arriving mid-migration cancels the retry). External/unmanaged panels are never migrated automatically — run the two commands manually.

## First-run password and lockout recovery

Fresh `home-hosted` homes generate a random first-run secret stored in `.hh/.control-secrets.json` (omitted from `GET /api/auth/session`). Because a managed panel has no visible terminal, **Panel** reads it from disk and displays it beside the account ID (`accounts[].id`, fallback `default`) until replaced:

- **`recorded`** — displays the initial secret (including legacy `hh` hashes) with a copy button.
- **`unrecorded`** — the secret text is missing (for example, after restoring `global:secrets`). Click **Set a new password** (`panel.resetPassword`), which generates a 16-character secret via `HHOSTED_SECRET` for the user's default/admin account (never `agents` or `dsh-home-hosted`), applies immediately, signs out existing browser sessions, and shows the new secret **once**.

Agent responses drop `firstRunPassword.password` via `redactForAgent`, keeping only `state`.

## Starting, stopping, and takeover

- **Start with dsh (`autostartWithDsh`, on by default):** starts the managed panel asynchronously 2.5 s after dsh boots if not already answering. Installs no OS boot entry, and stays paused for the rest of the session if you click **Stop**.
- **Supervision rule:** `panel.start` and `panel.stop` drive the installed OS boot entry when one exists, falling back to CLI `up`/`down` when unmanaged (or if an installed entry was not supervising the answering panel):

| Mechanism | Start | Stop |
| --- | --- | --- |
| `systemd-user`, `systemd-system` | `systemctl start` (inactive) / `restart` (active) | `systemctl stop` |
| `launchd-agent`, `launchd-daemon` | `kickstart -k` (loaded job); CLI fallback if unloaded or domain unavailable | `launchctl kill SIGTERM` |
| `windows-task`, `windows-boot` | `schtasks /Run` (no graceful restart on a wedged panel) | CLI `down` |
| `xdg-autostart`, `windows-run`, container, none | CLI `up` | CLI `down` |

Actions poll `/healthz` up to 20 s on start and 5 s on stop.

- **Takeover (`panel.takeover`):** replaces an answering panel with the preferred CLI copy via a detached helper (`bin/panel-takeover.log`). Uses the installed supervisor when it provides both stop and start controls, otherwise falls back to CLI `down`/`up` (and falls back to CLI `down` if the recorded PID survives). Takeover ordinarily requires a managed autostart entry and checks whether a panel-hosted session can survive.
- **Stop and replacement impact:** stopping or replacing the panel affects **all workspaces**, even though the confirmation dialog lists services from the managed workspace only. Check `home-hosted --home "<panel-home>" status --json` for all workspaces. Only entries that are currently running with `persistent: true` active (and still enabled) survive a panel stop; a pending persistence edit needs a restart first.
- **401 sign-in notice:** when `authNotice` is on, appends `<panel url>/w/<workspace>/logs?server=<entry>` to dsh web's stock plain-text 401 response without altering custom auth pages.
- **Status indicators:** a crashed server makes `/healthz` return 503 (the panel still counts as answering); entries halted by the panel display **Stopped by the panel** (`stoppedByPanel`).

## Console log and local control

- **Disk-based console (`panel.console`):** reads `<home>/.hh/.logs/home-hosted.log` and one rotation (`.1`) directly from disk with no API or token required. Grows its read window backwards by newline bytes (UTF-8 safe, joining `.1` + live as raw text) to match `home-hosted logs`.

### What `/_hh` does not offer, deliberately

`/_hh` is `home-hosted`'s loopback-plus-`run.json` control channel for its own CLI and is excluded from OpenAPI. This plugin never reads the CLI's control token or bypasses panel authentication: CLI actions run through the CLI binary, and HTTP calls use `/api` with the shared agent account.

## Credentials

The plugin signs in to `/api` as the machine's shared local account, **`agents`**, managed by `home-hosted account shared` in `<panel-home>/.hh/.shared-credential` (mode `0600`). The plugin reads it on demand and never copies, logs, or embeds it in boot units.

- **Auto-created once per profile and panel:** after the managed panel first starts, if this dsh profile has not previously seen a shared account on that panel and no legacy `dsh-home-hosted` credential is active. Another dsh profile on the same panel may still create the account if none exists yet.
- **Never auto-recreated or auto-rotated:** if you disable, remove, or rotate it, **Panel** reports why (`stale` on 401/403 vs. `unknown` when the panel did not answer) and offers **Set up shared account**:

| Account state | Button action |
| --- | --- |
| Missing | Creates `agents` with `read, logs, lifecycle, config, proxy` (never `admin`) |
| Exists, secret missing on disk | Rotates secret (refused if account has `admin` or is the sole login account) |
| Working | Uses as-is |
| Disabled | No-op — re-enable under **Global settings → Accounts** |

Because `config` can execute commands and `proxy` can publish routes, narrow the account if needed:

```sh
home-hosted --home "<panel-home>" account edit agents --scope read,logs,lifecycle
```

Removing `config` prevents `/api` server edits while keeping `lifecycle` actions if that scope remains; managed-entry reconciliation can fall back to the workspace config file when needed, whereas ordinary server create/edit/delete RPCs require a writable panel client. See [Shared account limits](AGENT-TOOLS.md#what-the-shared-account-may-not-do).

Before sending credentials, the plugin verifies the `run.json` PID is alive and the listener matches the panel directory (on loopback, or via uptime matching on older `<=0.24` LAN-only panels). Rejected credentials back off between probes until **Refresh** or an account update.

**Upgrading from v0.12 or earlier:** the legacy `dsh-home-hosted` account continues working until rejected or replaced; after setting up `agents`, revoke it with `home-hosted --home "<panel-home>" account revoke dsh-home-hosted`.

## Panel UI management and operator config

- **Panel UI (`ui.manage`):** delegates to `home-hosted ui-switch`, `ui-update`, and `ui-revert` (`--asset`, `--repo`/`--tag`, or local `--file`).
- **Operator Cordis config:** machine-level overrides live in Cordis config; user preferences live in `<stateDir>/settings.json`:

```yaml
- id: dsh-home-hosted
  name: 'dsh-home-hosted'
  config:
    stateDir: /custom/state/dir        # default: $DSH_HOME/dsh-home-hosted
    homeHostedCommand: /usr/bin/home-hosted
    defaultEntryId: dsh
    instanceRoots:                     # optional extra/stopped panel directories to discover
      - /srv/other-panel
```
