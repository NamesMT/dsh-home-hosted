# Boot & platform traps

Read before touching `src/boot/**`, `src/home-hosted/launcher.ts`, `node-interpreter.ts`, `panel-control.ts`, `dsh-entry.ts`, `src/service/boot-entry.ts`, `lifecycle.ts`, or Desktop surface handling.

## Real Node interpreter & PATH probing

- **Never assume `process.execPath` is Node:** under dsh Desktop it is Electron, which silently ignores script args without `ELECTRON_RUN_AS_NODE=1` (and Windows tasks/`Run` keys carry no env). Route every CLI call, version probe (`defaultReadVersion`), preflight, `uiManage`, and activation/takeover helper through `node-interpreter.ts` (`launchArgv`).
- **Prove candidates by running them:** Desktop's `runtime\bin\node.cmd` exists but fails without `DSH_DESKTOP_NODE_EXECUTABLE`. Keep `NODE_NOT_FOUND` distinct from `CLI_NOT_FOUND`; never refuse `uninstall` when Node is missing.
- **Skip `%SystemRoot%`/`%WINDIR%` before probing PATH:** `where hh` returns `C:\Windows\hh.exe` (HTML Help viewer). Filter system dirs first, iterate all `where` hits, and require a parseable `--version` (`version === null` is never supported).
- **Never use a `.mjs` script as `argv[0]`:** `ActivationPlan.stop` must start with a real program (`launchArgv`), or Windows throws `EFTYPE` and non-executable POSIX files fail `EACCES`.
- **No `shell: true` for `.cmd` shims in `launcher.ts`:** `shell: true` splits spaces in paths; `shell: false` throws `EINVAL`. Route every spawn through `spawnArgv`/`cmdShimArgv`.
- **Keep `COMPARE_VERSIONS_SOURCE` in sync** with `compareVersions` in `resolve.ts` (numeric prerelease ordering so `rc.10 > rc.2`).

## Supervisor control, takeover & activation

- **Whoever supervises the panel controls it:** `panel.start` and `panel.stop` drive the installed entry (`control()`), falling back to CLI `up`/`down` only when unmanaged (or if a PID survives). `panel.takeover` uses the supervisor when it provides both stop and start controls, else CLI `down`/`up` (and falls back to CLI `down` if the recorded PID survives).
- **Start verb from supervisor state, not `/healthz`:** `/healthz` times out after 2 s on a slow panel. On systemd, choose `start` vs. `restart` from `ActiveState` (unreadable → `start`). On launchd, `startCommands()` uses `kickstart -k` only when `launchctl print` confirms the job is loaded, returning `null` (CLI fallback) otherwise.
- **Verify ownership markers before commanding or retiring:** check `FragmentPath` on systemd and the escaped marker on XDG/launchd/Windows so a distro or hand-written `home-hosted` unit is never commanded or deleted (`test/boot/activate.test.ts`).
- **Never signal a PID directly from plugin or helpers:** PIDs recycle and zombies answer signal 0. Only `home-hosted down` signals after verifying `run.json`'s `startedAt`; activation/takeover helpers invoke `down`, wait, and log (`panel-control.ts`).
- **Activation order (`bin/panel-activate.mjs`):** verify new entry exists & is enabled → stop old supervisor (on switch) → CLI `down` + wait → start new entry → retire old plugin-owned entries last. Login-only entries (`windows-run`, `xdg-autostart`) return `activate() → null` and leave the live panel up.

## Platform specifics & escaping

- **Systemd:** set `KillMode=process` on both units with async launcher signal forwarding (`SIGTERM`/`SIGINT`/`SIGQUIT`/`SIGHUP`). `FAILED_RESULTS` checks all 8 systemd `Result` failure values (`test/boot/systemd.test.ts`). `ExecStart=` unescapes; `WorkingDirectory=` and `Description=` are verbatim (`%%` for `%`, pad trailing `\` with a space to prevent line continuation). On WSL2, detect missing `systemd --user` bus (`user@<uid>`) honestly; never invoke Windows `schtasks.exe` from WSL.
- **Account resolution (`src/boot/common.ts`):** `bootUserName` omits `User=`/`UserName` with a warning when only root or an unverified user resolves (meaning a system unit may run as root); write `HOME` only when it differs from target home, or omit for NSS.
- **XDG `.desktop`:** two parsers run in order — `GKeyFile` (`desktopValueEscape`) **on top of** shell quoting (`g_shell_parse_argv`). Search for the escaped marker too. `desktop-file-validate` misses raw-backslash `GKeyFile` failures (`test/boot/xdg.test.ts`).
- **Windows:**
  - `windows-task` (logon, admin) and `windows-boot` (boot, `SYSTEM` session 0, `OPT_IN_ONLY`, `<unitName>-boot`) use separate task names so they coexist.
  - `windows-task` and `windows-run` run via `wscript.exe //B <unitName>.vbs` (pure ASCII with `ChrW(&H…)` for non-ASCII paths + `On Error Resume Next`/`Err.Number` exit-90 guards) — `<Hidden>true</Hidden>` still shows a console, and `conhost --headless` swallows exit codes.
  - `schtasks /End` skips shutdown handlers and leaves children alive; Windows stops always use CLI `down`.
  - Keep CRT quoting (`windowsArg`) separate from `cmd.exe` quoting (`cmdQuote`), and validate specs inside exported builders (`windowsRunPayload` is called by `uninstall`).
- **Desktop surface:** `profileContext.name === 'desktop'` refuses Manage dsh (`DESKTOP_ENTRY_UNSUPPORTED`) and skips harness reconciliation/recovery; everything else (including panel autostart) works normally.
- **CI blind spots:** Windows CI does not install real boot entries; real logon (`Run` key via Explorer), real reboot, and real macOS `launchd` are not exercised in CI — state explicitly when touching them.
