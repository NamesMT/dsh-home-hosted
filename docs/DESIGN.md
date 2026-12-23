# Design notes

Decisions that are not obvious from the code, and the hazards behind them.

Depth is split by topic, the way [home-hosted](https://github.com/NamesMT/home-hosted) splits its own:
[boot autostart](BOOT.md) · [the panel](PANEL.md) · [server entries](ENTRIES.md) ·
[workspaces and several panels](WORKSPACES.md) · [agent tools](AGENT-TOOLS.md).

Read the file for the area you are about to touch, not all of them.

## What this plugin is

Server management first: a person adds their Gitea, Jellyfin, cache or bot — from the page or by
prompting an agent — and the plugin writes and supervises those entries through home-hosted. The
`dsh` entry and the OS boot entry are a highlight on top of that, which is why the boot, launcher and
sign-in machinery below is long and the server path is short.

## Desktop is a second surface

`profileContext.name` (registered by dsh's own profile boot, and what dsh's shipped composition keys
its Desktop rows on) says which surface this is; anything else, including a host too old to register
it, reads as `web`.

Desktop starts its own reserved profile inside Electron, so the harness is never one of the panel's
server entries there, and `dsh --profile desktop` is refused by the CLI — a row this plugin wrote
would only crash-loop. So the surface is reported (`status.surface`) and exactly one thing is refused:
managing the *harness* entry (`DESKTOP_ENTRY_UNSUPPORTED`, from `applyIntents`, `removeManagedEntry`
and `restoreEntry`), with `reconcile`/`ensureManagedEntry`/`repairManagedCommand` skipping it so a
stored intent cannot resurrect it. The page shows that toggle disabled and web-only.

Everything else is untouched: servers, workspaces, the panel, tokens, UI and the *panel's* boot
autostart are not surface-bound, and only the harness entry is keyed on `defaultEntryId`. Desktop is
the browser surface in Electron — the same `dsh-web-app` bundles — so `platform: "web"` already covers
its page.

The refusal covers **autostarting Desktop from the panel**, which is a separate fact worth stating,
because it is the one thing a row could plausibly be asked for and still not deliver. Desktop has no
headless mode: reading the installed `main.js`, the only argv it parses is `--updated` — no
`--hidden`/`--background` — `openInitialWindow` shows the window, and a second launch does not start a
second carrier either, since the single-instance lock routes it to focus the running window. Its host
also binds `--port 0`, so there is no port a health check could watch. A row could therefore start the
Desktop *app*, but never silently in the background and never with a stable URL to prove it — which is
not what "the panel keeps it alive" means. Rather than ship that half-behaviour, the harness entry
stays out of Desktop's panel entirely.

## Older panels

The plugin needs home-hosted `0.22.3` or newer, for its pinned dependency and for a global copy on PATH
alike, and refuses an older one outright. It carries no per-feature version checks.

An old state root is upgraded by running the latest 0.7.x **once, before installing 0.8** — its first
run moves the state into `.hh/`. A root on an older config schema is lifted automatically: see
[PANEL](PANEL.md#upgrading-an-existing-state-root).

## Tests

No fixed ports: every stub listener binds `127.0.0.1` with port 0 and reads the assigned port. No test
starts dsh, home-hosted, or an OS service manager; the subprocess seam and the boot ladder are injected.
