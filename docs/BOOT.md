# Boot autostart

Choosing a startup mechanism, account implications, switching/handover, troubleshooting, and logs.

Related: [the panel](PANEL.md) · [server entries](ENTRIES.md)

## Login vs. pre-login startup

Because a dsh plugin only runs while dsh is running, autostart installs an OS entry that launches a stable generated launcher (`<stateDir>/bin/home-hosted.mjs`). Plugin startup re-asserts an existing entry (rewrite-if-changed) so moved Node or pnpm paths self-heal, without installing one unasked.

| Platform | Mechanism | Starts | Runs as | Needs |
| --- | --- | --- | --- | --- |
| Linux | `systemd-user` | login (or boot with `loginctl enable-linger`) | current user | none |
| Linux | `systemd-system` | boot (before login) | resolved user (see below) | root (`sudo`) |
| Linux | `xdg-autostart` | desktop login | current user | none |
| macOS | `launchd-agent` | login | current user | none |
| macOS | `launchd-daemon` | boot (before login) | resolved user (see below) | one-time `sudo` |
| Windows | `windows-run` | login | current user | none |
| Windows | `windows-task` | login | current user | admin |
| Windows | `windows-boot` | boot (before login, session 0) | `SYSTEM` | admin |

- **`Automatic`** picks the best mechanism available on the current host and **never** selects `windows-boot` (session 0 has no interactive desktop or user profile, which breaks GUI/profile-dependent servers while headless panels work fine).
- **WSL2 & containers:** missing `systemd --user` bus is detected at runtime (e.g., on WSL2 where `systemd-system` may still be available). Inside containers, prefer the container runtime's own restart policy rather than an OS boot entry.
- **Unprivileged installs:** when elevation is unavailable, install stages the generated files and prints the exact commands to run manually.
- **Artifact naming & ownership:** `home-hosted` for `~/.dsh/dsh-home-hosted`, `home-hosted-<hash>` for other state dirs (`windows-boot` adds `-boot` so it coexists with `windows-task`). Only artifacts carrying this plugin's ownership marker are ever commanded or removed.

## Which user account the entry runs as

For `systemd-system` and `launchd-daemon`, the plugin resolves the target user from `SUDO_UID`/`PKEXEC_UID`, then the session login/UID database row, then the owner of the plugin/panel directory.

> [!WARNING]
> **Inspect the reported account before enabling a system-level entry.** If no verified non-root account resolves (for example, running purely as root or under an LDAP/NIS user absent from `/etc/passwd`), the plugin omits `User=`/`UserName` with a warning — meaning the system entry will **run as root** unless you set `User=` yourself. Moving an existing root-owned panel to a user later requires `chown -R <user> <home>` (and the plugin state dir) first.

## KillMode=process: a restart must not take the entries with it

Systemd units set `KillMode=process` so `systemctl stop`/`restart` signals only the launcher process (which forwards shutdown signals to the panel) instead of killing `persistent: true` nannies and supervised servers in the same cgroup.

## Windows specifics

- **No execution time limit:** tasks disable Windows' 3-day default limit (tasks installed on `<=0.12.8` must be uninstalled and reinstalled as admin).
- **No console window at logon:** `windows-task` and `windows-run` launch via `wscript.exe //B <unitName>.vbs` so no console window flashes at login while preserving exit codes for `RestartOnFailure`. `windows-boot` runs in session 0 and needs no wrapper.
- **Real Node binary:** Windows tasks and `Run` keys cannot pass `ELECTRON_RUN_AS_NODE=1`; under dsh Desktop, the plugin resolves Desktop's bundled `node.exe` or a verified `node` on `PATH` (missing Node fails with `NODE_NOT_FOUND`; uninstall stays allowed).
- **Graceful stops:** `schtasks /End` does not deliver graceful shutdown and leaves children alive, so stopping the panel on Windows always uses CLI `down`.

## Switching mechanisms and handover

Installing or switching autostart hands the live panel over via a detached helper (`bin/panel-activate.mjs`):

1. Verify the new entry exists and is enabled while the panel is still running.
2. On a switch, stop the previous supervisor (`systemctl stop` / `launchctl kill`) so its restart policy does not race.
3. Run CLI `down` and wait for the old panel PID to exit (only `home-hosted down` signals after verifying process identity; the helper itself waits and logs).
4. Start the new entry.
5. Retire older plugin-owned entries last (re-checking the ownership marker first).

Login-only entries (`windows-run`, `xdg-autostart`) cannot start immediately, so the running panel is left untouched.

## Where boot entry logs go & troubleshooting

Boot-run panels write service-manager output separately from `<home>/.hh/.logs/home-hosted.log`:

| Mechanism | Output location |
| --- | --- |
| `systemd-user` / `systemd-system` | journal (`journalctl [--user] -u <unit>`) |
| `launchd-agent` / `launchd-daemon` | `<logDir>/<label>.out.log` and `<label>.err.log` |
| `xdg-autostart`, `windows-*` | none (discarded by session/host) |

Systemd failure states reflect `systemctl show -p Result` (`failed`, `exit-code`, `signal`, `timeout`, `core-dump`, `watchdog`, `start-limit-hit`, `oom-kill`). The Settings page renders each mechanism's host-reported reason and treats a stored mechanism from another OS as `Automatic` while refusing explicit unsupported API requests.
