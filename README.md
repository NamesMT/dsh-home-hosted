<div align="center">

# 📌 dsh-home-hosted

**Manage your self-hosted services from DeepSeek Harness.**

<sub>Ask dsh to add a server, diagnose a failed start, or preview a restart — the Home Hosted page and your agents share the same panel, so any session can pick up where you left off.</sub>

[![npm](https://img.shields.io/npm/v/dsh-home-hosted?label=npm&color=blue)](https://www.npmjs.com/package/dsh-home-hosted)
[![CI](https://github.com/NamesMT/dsh-home-hosted/actions/workflows/ci.yml/badge.svg)](https://github.com/NamesMT/dsh-home-hosted/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/dsh-home-hosted?color=green)](./LICENSE)
[![node](https://img.shields.io/node/v/dsh-home-hosted?color=339933&logo=node.js&logoColor=white)](https://nodejs.org)
[![dsh](https://img.shields.io/badge/dsh-0.2.x%20%7C%7C%200.3.x%20%7C%7C%200.4.x-5b21b6)](https://github.com/deepseek-ai/dsh)

[Quick start](#-quick-start) · [Agent tools](#-agent-tools) · [Multi-panel](#-multi-panel-and-workspaces) · [Autostart](#-boot-autostart) · [Docs](#-documentation)

</div>

<div align="center">

![The Home Hosted section under Settings: the panel status, the CLI choice between the pinned and global copies, the port, and the servers the panel supervises](https://raw.githubusercontent.com/NamesMT/dsh-home-hosted/main/assets/settings.gif)

</div>

---

<a name="-quick-start"></a>

## 🚀 Quick start

```sh
dsh plugin --profile web add dsh-home-hosted
```

Open **Settings → Home Hosted** to view the panel, or prompt an agent directly:

> Show me which servers need attention. Explain any failures before changing anything.

Or register a command you already run:

> Add my Gitea server (`gitea web`) on port 3000 with autostart enabled, and show me the preview before saving.

**What happens by default:** the plugin starts its managed [home-hosted](https://github.com/NamesMT/home-hosted)
panel when dsh launches, installs the compact `home-hosted` skill into dsh, enables both agent
tools, shares discovered panel locations with the agent, and creates the panel's shared `agents`
account on first start. **Supervising `dsh` itself** and **installing an OS boot entry** are both
off by default and require explicit opt-in.

---

<a name="-why"></a>
<a name="-what-the-plugin-does"></a>

## ✨ Why use it?

- **Shared memory across sessions and clients** — every service lives in `home-hosted`, so a fresh dsh session (or Claude Code / Codex / Cursor) asks the panel what is running instead of rediscovering your machine.
- **Full `home-hosted` stack** — [workspaces](https://github.com/NamesMT/home-hosted#-workspaces), [reverse proxy](https://github.com/NamesMT/home-hosted/blob/main/docs/REVERSE_PROXY.md) with automatic HTTPS, [DDNS](https://github.com/NamesMT/home-hosted/blob/main/docs/DDNS.md), [notifications](https://github.com/NamesMT/home-hosted/blob/main/docs/NOTIFICATIONS.md), [backups](https://github.com/NamesMT/home-hosted#-backups), jobs, live logs, and [BYOU](https://github.com/NamesMT/home-hosted#-bring-your-own-ui-byou) UIs.
- **Safer agent control** — reads run immediately; changes prompt by category (`lifecycle`, `config`, `maintenance`) and stay within the shared account's scopes and workspace/server limits.
- **Multi-panel awareness** — inspect and search services across multiple panels on the same machine with direct links to each panel and log view.
- **Optional OS startup & `dsh` supervision** — install a platform startup entry for the panel and optionally keep `dsh` web supervised across panel restarts.

<details>
<summary><b>How dsh, the plugin and home-hosted fit together</b></summary>

```text
   you ──▶ "check why jellyfin crashed, or add my gitea server on :3000"
             │
             ▼
   dsh-home-hosted ──▶ home-hosted panel ──▶ ┌──────────────┐
     page · agent              │             │ gitea  :3000 │
                               │             └──────────────┘
                               ├──────────▶ ┌──────────────┐
                               │             │ jellyfin     │
                               │             │ :8096        │
                               └──────────▶ └──────────────┘
                                             ┌──────────────┐
                                             │ postgres     │
                                             │ :5432        │
                                             └──────────────┘

   ★ Optional OS startup entry ──▶ starts the panel after login or boot
     (configured autostart entries come back with it)
```

</details>

<details>
<summary><b>Supervising dsh itself &amp; remote access (web only)</b></summary>

Turn on **Manage dsh** under **Settings → Home Hosted** to register your `dsh` web session as a
`persistent: true` entry in `default`, so restarting the panel keeps active sessions running (once
the persistent process is active). If the port is already occupied by this dsh process, click
**Restart dsh** and reconnect once the panel takes over.

Under **Manage dsh → Remote access**, pick **Local only**, **LAN (automatic)**, or a **Custom**
local IPv4 address, list trusted hosts one per line, then save and restart dsh. For a same-machine
[HTTPS reverse proxy](https://github.com/NamesMT/home-hosted/blob/main/docs/REVERSE_PROXY.md), keep
dsh on **Local**, add your public domain to trusted hosts, configure the proxy route in
`home-hosted`, and keep authentication enabled. Trusted hosts alone do not restrict who can connect.

</details>

<details>
<summary><b>Agents outside dsh (Claude Code, Codex, Cursor, Gemini CLI)</b></summary>

While **Teach dsh sessions** is on, the plugin keeps the compact `home-hosted` skill installed in
`$DSH_HOME/skills`. To install the portable CLI skill for other coding agents (`~/.agents/skills` and
`~/.claude/skills`), click **Settings → Home Hosted → Agent skill → Install for other agents** (the
same as `home-hosted skills`). `home-hosted` refreshes every installed copy on upgrade.

</details>

---

<a name="-agent-tools"></a>

## 🤖 Agent tools

The plugin exposes two tools to dsh agents; the installed `home-hosted` skill teaches what commands
and routes to call:

| Tool | Purpose |
| --- | --- |
| `home_hosted_cli` | Runs `home-hosted` CLI commands (`["status"]`, `["diagnose","web","--json"]`, `["bulk","restart","web,api","-w","default"]`, `["ddns","status"]`, `["panels","--server","web"]`) |
| `home_hosted_api` | Calls the managed panel's `/api` as the shared `agents` account for operations outside the CLI (such as config undo, or ordinary panel settings when `agents` lacks CLI `admin` scope) |

Reads run immediately. Changes ask for confirmation unless you auto-approve their category
(`lifecycle`, `config`, `maintenance`). High-impact actions — such as stopping `dsh` or the panel,
removing servers/backups/certs/credentials, CLI panel settings, live DNS/alert triggers, open proxy
routes, config undo, or changes targeting another panel via `--home` — still ask in restricted
sessions.

> [!IMPORTANT]
> **Full access** skips approval prompts, and both tools execute on the host outside the session's
> file sandbox. By default, the shared `agents` account receives `config` (can run commands) and
> `proxy` (can expose services). A shell-capable agent can also invoke `home-hosted` directly; the
> plugin tools act as guardrails within their own paths and withhold `hh_…`/`hhk_…` tokens,
> first-run passwords, and structured webhook headers.

<details>
<summary><b>Narrowing the shared <code>agents</code> account</b></summary>

To restrict what agents can change on a specific panel, edit its `agents` account scopes (always
pass `--home` so you edit the right panel):

```sh
home-hosted --home "<panel-home>" account edit agents --scope read,logs,lifecycle
```

Removed or disabled accounts are never recreated automatically. See
[Credentials](docs/PANEL.md#credentials) for account setup/recovery and
[Agent tools](docs/AGENT-TOOLS.md#what-the-shared-account-may-not-do) for full scope and approval rules.

</details>

<details>
<summary><b>Common agent workflows (multi-panel lookup, bulk ops, upgrades)</b></summary>

- **Locate a service across panels:** `["panels","--server","web","--workspace","default","--status","stopped"]`. See [Finding a panel](docs/AGENT-TOOLS.md#finding-a-panel).
- **Preview before acting:** `["bulk","restart","web,api","-w","default"]` shows dependency order; append `"--apply"` to run. Use `maintenance` with `"--for","30m"` to pause alerts and recovery.
- **Check &amp; verify upgrades:** `["status","--upgrade"]` compares CLI vs. panel versions and shutdown impact; `["status","--upgrade","--verify-version","X.Y.Z"]` confirms an upgrade landed.

</details>

---

## 🪟 Multi-panel and workspaces

- **Workspaces:** manage and edit servers across every workspace in the panel (`default` holds the optional managed `dsh` entry). **Servers** displays dependency links, pending restart fields, and the five latest events per service.
- **Other panels:** under **Panel → panels found**, browse another panel's workspaces on demand or open **Show all discovered servers** to search across panels by path, workspace, service ID, or port with direct links to each panel and log view. See [Workspaces and several panels](docs/WORKSPACES.md).

---

## 🚀 Boot autostart

Opt in per machine under **Autostart** to start the panel after login or boot. The plugin writes a
stable launcher in `<stateDir>/bin/` so package updates or moved `node_modules` paths do not break
startup.

<details>
<summary><b>Supported mechanisms per platform</b></summary>

| Platform | Mechanism | Starts | Needs |
| --- | --- | --- | --- |
| Linux | `systemd-user`, `systemd-system`, `xdg-autostart` | login, or boot (`systemd-system` / `loginctl enable-linger`) | root for system unit |
| macOS | `launchd-agent`, `launchd-daemon` | login, or boot (`launchd-daemon`) | one-time `sudo` for daemon |
| Windows | `windows-run`, `windows-task`, `windows-boot` (opt-in) | login, or boot as `SYSTEM` (session 0) | admin for tasks |

When elevation is unavailable, install stages the files and prints the exact commands to run.
`Automatic` picks only from mechanisms available on the current host and never picks `windows-boot`.
Check the reported account before enabling a system-level unit — if no verified user resolves, a
system unit can run as root, and moving off root later requires `chown -R <user> <home>`. See
[Boot autostart](docs/BOOT.md).

</details>

<details>
<summary><b>dsh Desktop, local clones &amp; pinned vs. global CLI</b></summary>

- **dsh Desktop:** servers, workspaces, agent tools, and panel autostart (including `windows-boot`) all work. **Manage dsh** is web-only and disabled in Desktop because Electron runs a reserved profile without a headless server port.
- **Which `home-hosted` runs:** uses the pinned dependency by default; switch to a global install or install the pinned range under **Panel**.
- **Local `dsh` clone:** the generated `dsh` launcher re-locates your pinned local build before falling back to `PATH`.

</details>

---

<a name="-depth"></a>

## 📚 Documentation

- [The panel](docs/PANEL.md) — panel directory selection, CLI resolution, migrations, credentials, first-run password, lifecycle, and Cordis config
- [Server entries](docs/ENTRIES.md) — editing servers, managing `dsh`, Desktop support, persistence, and troubleshooting
- [Workspaces &amp; several panels](docs/WORKSPACES.md) — workspace isolation, discovery, browsing, and foreign-panel RPC
- [Boot autostart](docs/BOOT.md) — platform mechanisms, account selection, handover sequence, and logs
- [Agent tools](docs/AGENT-TOOLS.md) — panel lookup, approvals, shared-account limits, output paging, and benchmarks

<details>
<summary><b>Development</b></summary>

```sh
pnpm install
pnpm typecheck && pnpm test && pnpm build
```

Requires Node `^24.22.3 || >=26.13.1` and pnpm. Linux CI runs on pushes to `main` and pull requests;
releases and `gh workflow run platform-gate.yml` (`-f os=windows|macos`) also run Windows and macOS
suites.

</details>

---

<div align="center">

MIT · [npm](https://www.npmjs.com/package/dsh-home-hosted) · [releases](https://github.com/NamesMT/dsh-home-hosted/releases) · [issues](https://github.com/NamesMT/dsh-home-hosted/issues) · built on [home-hosted](https://github.com/NamesMT/home-hosted)

</div>
