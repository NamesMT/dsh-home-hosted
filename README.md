<div align="center">

# 📌 dsh-home-hosted

**Prompt your servers into existence — keep them running and manage them via dsh / `home-hosted` panel UI.**

<sub>Your whole home stack, up after every reboot — your `dsh` web included.</sub>

A [DeepSeek Harness](https://github.com/deepseek-ai/dsh) plugin for
[home-hosted](https://github.com/NamesMT/home-hosted), the panel that supervises your services.
Ask for a Gitea, a Jellyfin, an FTP server; `dsh-home-hosted` sets up the entries and manages them
— panel, ports, restarts and boot autostart included.
<sub>Nothing is installed or started until you say so.</sub>

[![npm](https://img.shields.io/npm/v/dsh-home-hosted?label=npm&color=blue)](https://www.npmjs.com/package/dsh-home-hosted)
[![CI](https://github.com/NamesMT/dsh-home-hosted/actions/workflows/ci.yml/badge.svg)](https://github.com/NamesMT/dsh-home-hosted/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/dsh-home-hosted?color=green)](./LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D24.22.3-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![dsh](https://img.shields.io/badge/dsh-0.2.x%20%7C%7C%200.3.x%20%7C%7C%200.4.x-5b21b6)](https://github.com/deepseek-ai/dsh)

[🚀 Quick start](#-quick-start) · [🎛️ What the plugin does](#-what-the-plugin-does) · [🤖 Agent tools](#-agent-tools) · [🧩 Depth](#-depth)

</div>

<div align="center">

![The Home Hosted section under Settings: the panel status, the CLI choice between the pinned and global copies, the port, and the servers the panel supervises](https://raw.githubusercontent.com/NamesMT/dsh-home-hosted/main/assets/settings.gif)

</div>

---

## 🚀 Quick start

```sh
dsh plugin --profile web add dsh-home-hosted
```

Open **Settings → Home Hosted** and add your servers — or just ask the agent:

> add a Gitea on 3000, and a Jellyfin on 8096

- Ask the agent to preview a restart with `["bulk","restart","web,api","-w","default"]`. Add `"--apply"` to execute. Use `maintenance` with `"--for","30m"` to pause alerts, crash retries and health restarts. The shared account must allow every target for changes.
- `["status","--upgrade"]` compares the selected CLI and panel versions and shows restart impact. A workspace-limited account sees only its workspaces.
- **Servers** in detailed view shows direct dependencies, dependent services and the five latest events per server, newest first. Stop and replacement confirmations list the managed workspace only. Check `hh status --json` against the same panel for all workspaces.
- **Panel → Details** holds the port and state directory. **Refresh** rescans for panels immediately.
- **Autostart** lets you choose a method before enabling it. On Windows the launcher supports npm’s `.cmd` file.
- **Manage dsh** adds this web session to the panel. If the port is occupied by this dsh,
  choose **Restart dsh** and reconnect after the panel starts it.

### Remote access

Under **Manage dsh → Remote access**, choose **Local only**, **LAN (automatic)** or a local
IPv4 address. **Custom** suggests the first non-internal IPv4 on the dsh host. Check the interface if you use a VPN. Enter trusted hosts one per line, then save and restart dsh.

For a same-machine [HTTPS reverse proxy](https://github.com/NamesMT/home-hosted/blob/main/docs/REVERSE_PROXY.md),
keep dsh local and trust the domain clients use, such as `dsh.example.com`. Include a nonstandard
port if needed. Configure the proxy separately in home-hosted and connect from **Remote connection**
in dsh. Keep authentication enabled. Trusted hosts alone do not restrict who can connect.

On Linux, the web plugin skips network lookups in Node diagnostic reports while loaded.
This prevents slow reverse DNS from freezing dsh when it opens a workspace. It leaves
ordinary DNS, server bindings and child process settings unchanged.

### After an upgrade

Check the running panel version under **Panel → Details**. If the LAN dialog still mentions a
12-character minimum, select the pinned copy and restart the panel. Use **Global settings →
Accounts** to replace the first-run secret. Choose a long, unique one.

If **Restart dsh** cannot verify the listener, it leaves the process running. Check the entry's
port and workspace before retrying.

## 🤔 Why

Ever tried setting up a media server, a Gitea and a few more yourself — then keeping them all
managed?

`dsh-home-hosted` uses [home-hosted](https://github.com/NamesMT/home-hosted) to do it: prompt for
the servers you want, let it write and configure the entries, and manage them all from dsh or the
panel — ports, health, restarts and autostart included.

```text
   you ──▶ "add a Gitea, a Jellyfin, a cache…"
             │
             ▼
   dsh-home-hosted ──▶ home-hosted panel ──▶ ┌──────────────┐
     page · agent              │             │ gitea  :3000 │
                               │             └──────────────┘
                               ├──────────▶ ┌──────────────┐
                               │             │ jellyfin     │
                               │             │ :8096        │
                               │             └──────────────┘
                               └──────────▶ ┌──────────────┐
                                             │ postgres     │
                                             │ :5432        │
                                             └──────────────┘

   ★ OS boot entry ──▶ the panel comes back, and so does everything in it
     systemd · launchd · XDG · Run key
```

**`dsh` is one entry in the panel, not the whole product.** The panel is the supervisor: it starts
each entry, watches it, restarts what dies and reclaims its port. Add your Gitea, your Jellyfin,
your compose stack, your database — manage them from the page, or hand the entry ids to an agent.

Managing `dsh` itself is the bonus: the entry that keeps your harness up is a highlight on top of
the server management, not the thing this plugin is.

## 🎛️ What the plugin does

| | |
|---|---|
| 🖥️ **Servers, set up by prompt** | Add, edit, start, stop and restart entries — Gitea, Jellyfin, FTP, a compose stack. Written through the panel's API, so nothing restarts behind your back. |
| 🏠 **The whole home-hosted panel** | Not just servers: [BYOU](https://github.com/NamesMT/home-hosted#-bring-your-own-ui-byou) custom UIs, [workspaces](https://github.com/NamesMT/home-hosted#-workspaces), a [reverse proxy](https://github.com/NamesMT/home-hosted/blob/main/docs/REVERSE_PROXY.md) with automatic HTTPS, [backups](https://github.com/NamesMT/home-hosted#-backups) (zip or AES-256), [notifications](https://github.com/NamesMT/home-hosted/blob/main/docs/NOTIFICATIONS.md), [dynamic DNS](https://github.com/NamesMT/home-hosted/blob/main/docs/DDNS.md), health probes, live logs and host vitals. |
| 🤖 **Agent tools** | Two thin tools plus the home-hosted skill; reads run at once, changes ask unless you auto-approve their kind. |
| 🚀 **Boot autostart** | *Highlight:* installs, verifies and removes the OS entry, so the panel starts at boot. Opt in per machine. |
| 🧭 **One account for every agent** | The page uses the panel's shared agent account, says when it is missing or refused, and sets it up in one click. |
| 🪟 **Knows the other panels** | Agents can [find a service by ID](docs/AGENT-TOOLS.md#finding-a-panel) across connected panels in one call when inventory sharing is on. Pick the managed panel's state directory in **Panel → Details**. |

## 🤖 Agent tools

Two small tools, and a skill that says what to do with them:

| Tool | Does |
|---|---|
| `home_hosted_cli` | Runs a home-hosted CLI command against the managed panel: `["status"]` (every service), `["ls","--all"]`, `["start","web"]`, `["logs","web","--lines","100"]` |
| `home_hosted_api` | Calls the managed panel's HTTP API as the shared agent account, for operations not covered by the CLI (such as config undo and panel-wide settings without `admin` CLI access) |

The plugin installs the home-hosted [Agent Skills](https://agentskills.io) folder into dsh's own
skills root (`$DSH_HOME/skills`) on startup. Current panel builds supply a compact guide to the
two tools. Older installations switch on the next plugin startup after a profile-aware panel
refresh. Other agents keep the full CLI guide.

**Agent tools** controls three kinds of changes. Reads need no approval. In a restricted session,
ticking a category lets the agent make those changes without asking. Actions that stop this
harness or the whole panel, and changes to another panel, still require approval.

**Full access** skips these prompts. Both tools run on the host outside the session's file sandbox.

<sub>A tool never creates or replaces a credential; it tells you when one is needed — see **the shared agent account** below.</sub>

## 🔌 Agents outside dsh

An agent in Claude Code, Codex, Cursor, Copilot or Gemini CLI finds nothing about the panel unless
its own skills root holds the skill. **Settings → Home Hosted → Agent skill → Install for other
agents** writes it to `~/.agents/skills` and `~/.claude/skills` through the panel CLI (the same as
`home-hosted skills`); that choice reaches beyond dsh, so it is never made for you. The panel keeps
every installed copy current after an upgrade.

That is what makes the panel the shared memory between sessions: a fresh agent, from any client,
asks the panel what servers exist and what state they are in, instead of rediscovering the machine.

## 🧩 Depth

<details>
<summary><b>Boot autostart, per platform</b></summary>

| Platform | Mechanism | Starts |
|---|---|---|
| Linux | `systemd-user`, `systemd-system`, XDG autostart | login, or boot with a system unit / `loginctl enable-linger` |
| macOS | `launchd-agent`, `launchd-daemon` | login, or boot with the daemon (one-time `sudo`) |
| Windows | Run key, Task Scheduler | login, or boot as `SYSTEM` with the opt-in `windows-boot` |

When the process cannot elevate, the page prints the exact commands instead — including the
`launchd-daemon` that starts a Mac **before** login.

`Automatic` only chooses from mechanisms this platform has; when the host reports its candidates, a
stored choice from another platform is treated as `Automatic` on the page rather than offered as a
broken option.

A boot entry runs the panel as the person who installed it: the account comes from the login that
elevated (`SUDO_UID`) or from the panel root's owner, not from `$USER`.
<sub>An entry with no account to name runs the panel as root — that is the default, and the page
says so rather than hiding it. A `User=` systemd cannot resolve is refused too, because it makes
the unit fail to start. Moving an install from root to a user later needs
`chown -R <user> <home>`.</sub>

</details>

<details>
<summary><b>Which home-hosted runs</b></summary>

The pinned dependency by default; the page can switch to a global install, or install the pinned
range globally for you. Boot entries run a small stable launcher the plugin writes, so a
`node_modules` path that moves never breaks boot.

</details>

<details>
<summary><b>dsh from a local clone</b></summary>

A `dsh` you cloned and built yourself is supported: the managed entry starts a stable launcher that
re-finds your build at boot, so a rebuild, a moved checkout or a fresh profile does not strand it.
<sub>Falls back to whatever `dsh` is on PATH, and fails with the reason when it finds neither.</sub>

</details>

<details>
<summary><b>dsh Desktop</b></summary>

The Desktop client is supported, with one exception. Everything server-side works as it does in the
browser: the page, the agent tools, workspaces, the panel, and boot autostart.

**Manage dsh** is web-only and shown disabled there, because Desktop starts its own reserved profile
in Electron — it is never one of the panel's server entries. (`dsh --profile desktop` is refused by
the CLI, so a row for it could only crash-loop.) Server entries of every other kind are unaffected.

Autostarting Desktop itself from the panel is out of scope: Desktop has no headless mode (its only
argv flag is `--updated`, the window is shown on startup, and a second launch just focuses the running
one), and its port is random, so there is no background process and no URL to check. Windows autostart
entries of the **panel** still work from Desktop — including `windows-boot`.

</details>

<details>
<summary><b>Read more</b></summary>

Topic docs, one per area — written for whoever has to touch it next:

[Boot autostart](docs/BOOT.md) · [the panel](docs/PANEL.md) · [server entries](docs/ENTRIES.md) ·
[workspaces and several panels](docs/WORKSPACES.md) · [agent tools](docs/AGENT-TOOLS.md)

</details>

<details>
<summary><b>Managed entry and port policy</b></summary>

One entry (`dsh`), one toggle: the panel keeps it alive, restarts it and reclaims its port. A
detached restart is recognised on macOS and Linux (`follow`); Windows cannot prove identity through
a `.cmd` shim, so it uses `onPortConflict: kill`.
<sub>Web only — see **dsh Desktop** above.</sub>

</details>

<details>
<summary><b>The shared agent account</b></summary>

The page and `home_hosted_api` sign in as `agents`, one account shared by every agent and tool you run
on this machine. home-hosted keeps its credential in the panel's state directory, readable only by you.

The plugin creates it the first time the panel runs, so there is nothing to set up. It gets every scope
but `admin`, so agents can install a server and publish it. `config` can run any command and `proxy` can put a
service on the internet, so give it less if your agents should not:
`home-hosted account edit agents --scope read,logs,lifecycle`. Remove or disable it and it stays that way.
`home_hosted_cli` keeps to the same limits, as a guardrail: an agent with a shell can still run the CLI.
If it stops working, the page says so and offers **Set up shared account**.
[What it grants, and upgrading from the plugin's own account](docs/PANEL.md#credentials).

</details>

<details>
<summary><b>Operator config</b></summary>

The Cordis row config is for operator overrides only:

```yaml
- id: dsh-home-hosted
  name: 'dsh-home-hosted'
  config:
    stateDir: /custom/state/dir        # default: $DSH_HOME/dsh-home-hosted
    homeHostedCommand: /usr/bin/home-hosted
    defaultEntryId: dsh
```

Everything a person toggles lives in `<stateDir>/settings.json`.

Each install drives its own panel root — `<stateDir>/panel`, or `$HHOSTED_HOME` when set — and names
its own boot entry, so two dsh installs no longer share one panel. An existing `~/.home-hosted`
panel is adopted as-is, and the page shows which root this install owns.

</details>

<details>
<summary><b>Development</b></summary>

```sh
pnpm install
pnpm typecheck && pnpm test && pnpm build
```

Use Node 24+ and pnpm. Pushes to `main` and pull requests run Linux CI.
Releases and dry runs also check Windows and macOS. To run those checks manually,
use `gh workflow run platform-gate.yml`. Add `-f os=windows` or `-f os=macos` to run just one.

</details>

---

<div align="center">

MIT · [npm](https://www.npmjs.com/package/dsh-home-hosted) · [releases](https://github.com/NamesMT/dsh-home-hosted/releases) · [issues](https://github.com/NamesMT/dsh-home-hosted/issues) · built on [home-hosted](https://github.com/NamesMT/home-hosted)

</div>
