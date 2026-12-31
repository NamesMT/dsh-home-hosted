# Changelog


## v0.18.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.18.1...v0.18.2)

### 🚀 Enhancements

- **deps:** Raise pinned `home-hosted` dependency to `^0.30.5` and verify required commands (`account shared`, `diagnose`, `bulk`, `host`, `settings`, `ddns`, `notify`) in `scripts/check-panel-commands.mjs` ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))
- **tools:** Add multi-panel `["panels","--server",...]` lookup with `--workspace`/`--status` filters, partial-inventory warnings, non-blocking cached prompt assembly, paged `status` / `status --upgrade --verify-version`, and classification/scoping for all new `0.30.5` CLI commands ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))
- **ui:** Add multi-panel workspace inspector and combined cross-panel server search with direct panel & log links, nested child-panel badges, and per-workspace retry ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))
- **ui:** Add persistence controls, edit previews, stale-edit protection, disconnect draft preservation, unhealthy badges, pending `restartFields`, dependency links, and latest 5 events in the Servers view ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))
- **bench:** Add offline DSH session trace metrics (`scripts/benchmark-trace.mjs`), optional reduced-catalog headless patch, and 13 real-panel smoke tests ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))

### 🩹 Fixes

- **security:** Require `admin` scope and always-ask confirmation for CLI `settings set|patch`, restrict `logs --out` and `patch --file <path>` outside the sandbox, add always-ask parity on destructive/live API routes and `proxy cert rm`, and redact webhook authorization headers in `redactForAgent` ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))
- **tools,ui:** Enforce nested subcommand flag order and reject boolean `=value` bypasses, include panel home and workspace in approval prompts, keep incomplete-workspace warnings visible during searches, and clear `CombinedInventory` retry state on abort ([01f50a4](https://github.com/NamesMT/dsh-home-hosted/commit/01f50a4))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.18.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.18.0...v0.18.1)

### 🩹 Fixes

- **tools:** Stop sending agents to the large /api/meta, and let them list the routes ([9561be8](https://github.com/NamesMT/dsh-home-hosted/commit/9561be8))
- **deps:** Require home-hosted 0.30.4 ([2a25ba5](https://github.com/NamesMT/dsh-home-hosted/commit/2a25ba5))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.18.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.17.0...v0.18.0)

### 🚀 Enhancements

- **deps:** Support dsh 0.4 and require home-hosted 0.30.3 ([7dfa613](https://github.com/NamesMT/dsh-home-hosted/commit/7dfa613))

### 🩹 Fixes

- **boot:** Treat a stored mechanism absent from this platform as Automatic ([219b053](https://github.com/NamesMT/dsh-home-hosted/commit/219b053))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.17.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.16.0...v0.17.0)

### 🚀 Enhancements

- **tools:** ⚠️  Hold logs, usage and `show` to an account's servers, and ask before a route opens to everyone ([256ff81](https://github.com/NamesMT/dsh-home-hosted/commit/256ff81))

### 🩹 Fixes

- **tools:** Always ask before a proxy route opens to everyone, however it is written ([2d70a41](https://github.com/NamesMT/dsh-home-hosted/commit/2d70a41))
- **deps:** Require home-hosted 0.30 ([71cfc4e](https://github.com/NamesMT/dsh-home-hosted/commit/71cfc4e))

#### ⚠️ Breaking Changes

- **tools:** ⚠️  Hold logs, usage and `show` to an account's servers, and ask before a route opens to everyone ([256ff81](https://github.com/NamesMT/dsh-home-hosted/commit/256ff81))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.16.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.15.0...v0.16.0)

### 🚀 Enhancements

- **tools:** Run `doctor`, `history`, `snooze`, `deploy-hook` and `proxy`, and count an account's temporary scopes ([ea9db14](https://github.com/NamesMT/dsh-home-hosted/commit/ea9db14))

### 🩹 Fixes

- **deps:** Require home-hosted 0.29 ([a168649](https://github.com/NamesMT/dsh-home-hosted/commit/a168649))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.15.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.14.0...v0.15.0)

### 🩹 Fixes

- **deps:** Require home-hosted 0.27 ([e656f1c](https://github.com/NamesMT/dsh-home-hosted/commit/e656f1c))

### 📦 Build

- **deps:** Upgrade to typescript 7, vitest 5 and happy-dom 21 ([bdf152f](https://github.com/NamesMT/dsh-home-hosted/commit/bdf152f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.14.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.13.0...v0.14.0)

### 🚀 Enhancements

- **accounts:** ⚠️  Let the shared agent account publish servers by default ([e12803e](https://github.com/NamesMT/dsh-home-hosted/commit/e12803e))

### 🩹 Fixes

- **deps:** Require home-hosted 0.26, whose shared agent account can publish servers ([a8a77e5](https://github.com/NamesMT/dsh-home-hosted/commit/a8a77e5))

### ✅ Tests

- Compare Windows file ids exactly ([6e24c06](https://github.com/NamesMT/dsh-home-hosted/commit/6e24c06))

#### ⚠️ Breaking Changes

- **accounts:** ⚠️  Let the shared agent account publish servers by default ([e12803e](https://github.com/NamesMT/dsh-home-hosted/commit/e12803e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.13.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.8...v0.13.0)

### 🚀 Enhancements

- Sign in with the machine's shared agent account ([f3fa9f1](https://github.com/NamesMT/dsh-home-hosted/commit/f3fa9f1))
- **tools:** Hold home_hosted_cli to the shared account's limits ([01a74a7](https://github.com/NamesMT/dsh-home-hosted/commit/01a74a7))
- Tell the panel that dsh is asking ([c53375e](https://github.com/NamesMT/dsh-home-hosted/commit/c53375e))

### 🔥 Performance

- **status:** Ask the panel's health once per refresh ([ff29054](https://github.com/NamesMT/dsh-home-hosted/commit/ff29054))

### 🩹 Fixes

- **tools:** Read the new CLI's words, and never mistake a whole-panel restart ([8f541ca](https://github.com/NamesMT/dsh-home-hosted/commit/8f541ca))
- **tools:** Close two ways around the approval and the account's limits ([d2f63ab](https://github.com/NamesMT/dsh-home-hosted/commit/d2f63ab))
- **tools:** Refuse a whole-panel call that says more than up, down or restart ([965ed37](https://github.com/NamesMT/dsh-home-hosted/commit/965ed37))
- **client:** Keep a refused first install and its commands after a reload ([10b938d](https://github.com/NamesMT/dsh-home-hosted/commit/10b938d))
- **status:** Report the last automatic start where the page reads it ([0685aed](https://github.com/NamesMT/dsh-home-hosted/commit/0685aed))
- **prompt:** Name another panel the way the CLI tool accepts ([2c96347](https://github.com/NamesMT/dsh-home-hosted/commit/2c96347))
- **boot:** Register the Windows logon task without a time limit ([78411e5](https://github.com/NamesMT/dsh-home-hosted/commit/78411e5))
- **boot:** Do not need or show sudo when already root ([23eb659](https://github.com/NamesMT/dsh-home-hosted/commit/23eb659))
- **skills:** Show why dsh's own skill could not be updated ([173a27e](https://github.com/NamesMT/dsh-home-hosted/commit/173a27e))
- **boot:** Do not add carets inside quotes in the .cmd wrapper ([155010d](https://github.com/NamesMT/dsh-home-hosted/commit/155010d))
- **launcher:** Match a real .cmd or .bat extension ([f787af8](https://github.com/NamesMT/dsh-home-hosted/commit/f787af8))
- **paths:** Treat a panel owned by another account as running ([9dfbda4](https://github.com/NamesMT/dsh-home-hosted/commit/9dfbda4))
- **paths:** Treat a panel owned by another account as running" ([a916b66](https://github.com/NamesMT/dsh-home-hosted/commit/a916b66))
- **status:** Ask again when the health request of a refresh was lost ([af623d5](https://github.com/NamesMT/dsh-home-hosted/commit/af623d5))
- **tools:** Refuse setup-temp to an account limited to some workspaces, as the next panel does ([5d40b5a](https://github.com/NamesMT/dsh-home-hosted/commit/5d40b5a))
- **deps:** Require home-hosted 0.25, which has the shared agent account ([32a6511](https://github.com/NamesMT/dsh-home-hosted/commit/32a6511))

### 💅 Refactors

- **boot:** Share the spec checks and drop unreachable branches ([45ed11f](https://github.com/NamesMT/dsh-home-hosted/commit/45ed11f))
- Merge duplicated host helpers and drop test-only code ([894bc2d](https://github.com/NamesMT/dsh-home-hosted/commit/894bc2d))
- **client:** Drop unused symbols and trim history from comments ([8388681](https://github.com/NamesMT/dsh-home-hosted/commit/8388681))
- Correct the comments on the dsh skill outcome ([e199643](https://github.com/NamesMT/dsh-home-hosted/commit/e199643))
- **tools:** Drop the old token commands and correct when a change asks ([d0594c9](https://github.com/NamesMT/dsh-home-hosted/commit/d0594c9))
- **service:** Move the CLI, skill, UI and config-file parts out ([9cbeab2](https://github.com/NamesMT/dsh-home-hosted/commit/9cbeab2))
- **service:** Move the panel connection out ([21ac43c](https://github.com/NamesMT/dsh-home-hosted/commit/21ac43c))
- **service:** Move the managed entries out ([e6bfc0b](https://github.com/NamesMT/dsh-home-hosted/commit/e6bfc0b))
- **service:** Move the boot entry and panel lifecycle out ([053191d](https://github.com/NamesMT/dsh-home-hosted/commit/053191d))

### 📖 Documentation

- Shorten the agent rules and drop stale and repeated text ([2dab037](https://github.com/NamesMT/dsh-home-hosted/commit/2dab037))
- **boot:** Say that an existing .cmd wrapper needs a reinstall ([57b96de](https://github.com/NamesMT/dsh-home-hosted/commit/57b96de))

### 🏡 Chore

- **test:** Drop unused fixtures, imports and debug output ([a413708](https://github.com/NamesMT/dsh-home-hosted/commit/a413708))
- Turn on noUnusedLocals ([a7eda8a](https://github.com/NamesMT/dsh-home-hosted/commit/a7eda8a))

### ✅ Tests

- Remove scratch directories when a test file ends ([9278683](https://github.com/NamesMT/dsh-home-hosted/commit/9278683))
- **boot:** Cover the ownership check before a privileged delete ([bfabd6d](https://github.com/NamesMT/dsh-home-hosted/commit/bfabd6d))

### 🤖 CI

- Test against unreleased home-hosted, and refuse a release its pin cannot serve ([91345bb](https://github.com/NamesMT/dsh-home-hosted/commit/91345bb))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.12.8

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.7...v0.12.8)

### 🩹 Fixes

- Run Windows CI and release checks and handle native Windows launch failures ([e78a923](https://github.com/NamesMT/dsh-home-hosted/commit/e78a923))

### 🤖 CI

- Reserve Windows and macOS for manual runs and releases ([8f1328d](https://github.com/NamesMT/dsh-home-hosted/commit/8f1328d))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v0.12.7

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.6...v0.12.7)

### 🩹 Fixes

- Preserve hyphenated prereleases and compare numeric identifiers exactly ([3cdbdc6](https://github.com/NamesMT/dsh-home-hosted/commit/3cdbdc6))
- **release:** Validate notes before pushing the commit and tag atomically ([5e039ce](https://github.com/NamesMT/dsh-home-hosted/commit/5e039ce))
- Refresh panel clients on restart and reduce polling I/O with home-hosted 0.24.9 ([6dda513](https://github.com/NamesMT/dsh-home-hosted/commit/6dda513))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v0.12.6

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.5...v0.12.6)

### 🩹 Fixes

- Avoid synchronous reverse DNS in Linux dsh web session startup ([88fe52a](https://github.com/NamesMT/dsh-home-hosted/commit/88fe52a))
- Suggest the dsh host LAN IPv4 when selecting Custom bind ([a1945e0](https://github.com/NamesMT/dsh-home-hosted/commit/a1945e0))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v0.12.5

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.3...v0.12.5)

### 🚀 Enhancements

- Configure managed dsh bind addresses and trusted hosts in settings ([4ddd887](https://github.com/NamesMT/dsh-home-hosted/commit/4ddd887))

### 🩹 Fixes

- Follow the panel bind address for managed dsh web entries ([a5db8c1](https://github.com/NamesMT/dsh-home-hosted/commit/a5db8c1))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v0.12.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.2...v0.12.3)

### 🔥 Performance

- Share server snapshots across managed views and bound repair checks ([cf13ba5](https://github.com/NamesMT/dsh-home-hosted/commit/cf13ba5))

### 🩹 Fixes

- Isolate workspace responses, respect failed stops and own the harness skill path ([1bc9b43](https://github.com/NamesMT/dsh-home-hosted/commit/1bc9b43))
- Register existing skill directories for upgrades outside the harness ([763e1a2](https://github.com/NamesMT/dsh-home-hosted/commit/763e1a2))
- **deps:** Ship home-hosted 0.23.1 with the pinned CLI ([9a3b2c6](https://github.com/NamesMT/dsh-home-hosted/commit/9a3b2c6))
- Sync the committed host bundle with home-hosted 0.23.1 ([eb17e4d](https://github.com/NamesMT/dsh-home-hosted/commit/eb17e4d))

### 📖 Documentation

- Clarify upgrade checks, approval scope and safe dsh handoff ([a20d9a1](https://github.com/NamesMT/dsh-home-hosted/commit/a20d9a1))

### 📦 Build

- Refresh tracked plugin bundles after workspace and agent fixes ([89931ac](https://github.com/NamesMT/dsh-home-hosted/commit/89931ac))

### 🏡 Chore

- Restore manual dispatch and default macOS runner after v0.12.2 ([25a1c8a](https://github.com/NamesMT/dsh-home-hosted/commit/25a1c8a))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v0.12.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.1...v0.12.2)

### 🩹 Fixes

- Sync skill state, select autostart before install and hand off managed dsh ([bfbd7c5](https://github.com/NamesMT/dsh-home-hosted/commit/bfbd7c5))
- Require home-hosted 0.22.3 and show the full panel directory in Details ([af3e64c](https://github.com/NamesMT/dsh-home-hosted/commit/af3e64c))

### 📖 Documentation

- **readme:** Remove GIF generation caption ([33af785](https://github.com/NamesMT/dsh-home-hosted/commit/33af785))

### ✅ Tests

- Cover dsh handoff scope and skill refresh, rebuild plugin and preview ([66c326b](https://github.com/NamesMT/dsh-home-hosted/commit/66c326b))

### 🤖 CI

- Run the patch release gate on macOS 15 ([5fe6187](https://github.com/NamesMT/dsh-home-hosted/commit/5fe6187))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))
- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.12.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.12.0...v0.12.1)

### 🩹 Fixes

- **launch:** Find home-hosted and node on a host with no `which` binary ([e6eef9e](https://github.com/NamesMT/dsh-home-hosted/commit/e6eef9e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.12.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.11.1...v0.12.0)

### 🚀 Enhancements

- **skills:** Reach agents outside dsh with the panel's agent skill ([b08eb36](https://github.com/NamesMT/dsh-home-hosted/commit/b08eb36))
- **tools:** ⚠️  Ticked means auto-approved, and the entry schema names no fields ([cf3a650](https://github.com/NamesMT/dsh-home-hosted/commit/cf3a650))
- ⚠️  Two thin agent tools, a dsh-only skill, and a chosen panel root ([055c5c8](https://github.com/NamesMT/dsh-home-hosted/commit/055c5c8))

### 🩹 Fixes

- **skills:** Tell the panel CLI which home to write the skill into ([6342259](https://github.com/NamesMT/dsh-home-hosted/commit/6342259))
- Raise the supported floor, and close the gaps an independent review found ([cb27ca2](https://github.com/NamesMT/dsh-home-hosted/commit/cb27ca2))
- **token:** Mint the plugin's own token beside a person's account ([f7bd947](https://github.com/NamesMT/dsh-home-hosted/commit/f7bd947))
- **tools:** Gate show/edit/rm/workspace, and never read a server's --home as a panel's ([7978fd6](https://github.com/NamesMT/dsh-home-hosted/commit/7978fd6))

### 📖 Documentation

- **package:** Lead with continuity, not with creation ([874b3b2](https://github.com/NamesMT/dsh-home-hosted/commit/874b3b2))
- **readme:** Name the panel CLI a working agent skill needs ([0d25f74](https://github.com/NamesMT/dsh-home-hosted/commit/0d25f74))
- State rules, not the history of how each one was learned ([fab59f6](https://github.com/NamesMT/dsh-home-hosted/commit/fab59f6))

### 🏡 Chore

- **deps:** ⚠️  Pin home-hosted ^0.21.0 ([bc18713](https://github.com/NamesMT/dsh-home-hosted/commit/bc18713))

### ✅ Tests

- **skills:** Pin the words the skill section shows ([1b7b7a0](https://github.com/NamesMT/dsh-home-hosted/commit/1b7b7a0))
- **settings:** Restore the manageDsh migration cases, and say what the skill install does ([2cc4688](https://github.com/NamesMT/dsh-home-hosted/commit/2cc4688))

#### ⚠️ Breaking Changes

- **tools:** ⚠️  Ticked means auto-approved, and the entry schema names no fields ([cf3a650](https://github.com/NamesMT/dsh-home-hosted/commit/cf3a650))
- ⚠️  Two thin agent tools, a dsh-only skill, and a chosen panel root ([055c5c8](https://github.com/NamesMT/dsh-home-hosted/commit/055c5c8))
- **deps:** ⚠️  Pin home-hosted ^0.21.0 ([bc18713](https://github.com/NamesMT/dsh-home-hosted/commit/bc18713))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.11.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.11.0...v0.11.1)

### 🩹 Fixes

- **ui:** Readable panel output, a claim-port action, and the settings order ([36e31d6](https://github.com/NamesMT/dsh-home-hosted/commit/36e31d6))
- **port:** Read every lsof -Fpc block, not just well-paired ones ([776b211](https://github.com/NamesMT/dsh-home-hosted/commit/776b211))
- **port:** A successful command reports a null error, not undefined ([5d1aa5c](https://github.com/NamesMT/dsh-home-hosted/commit/5d1aa5c))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.11.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.10.3...v0.11.0)

### 🚀 Enhancements

- **ui:** Group panel settings and start the panel with dsh ([c618a82](https://github.com/NamesMT/dsh-home-hosted/commit/c618a82))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.10.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.10.2...v0.10.3)

### 🩹 Fixes

- **ui:** Name the account the first-run password belongs to ([5cf4791](https://github.com/NamesMT/dsh-home-hosted/commit/5cf4791))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.10.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.10.1...v0.10.2)

### 🩹 Fixes

- **auth:** Mint an account, not a token, so the panel can verify it ([1e08156](https://github.com/NamesMT/dsh-home-hosted/commit/1e08156))
- **auth:** Rotate the secret instead of revoking the account ([63a73ed](https://github.com/NamesMT/dsh-home-hosted/commit/63a73ed))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.10.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.10.0...v0.10.1)

### 🩹 Fixes

- **auth:** Send the account id with the secret, as 0.20 requires ([ce86631](https://github.com/NamesMT/dsh-home-hosted/commit/ce86631))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.10.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.15...v0.10.0)

### 🚀 Enhancements

- **auth:** ⚠️  Enrol through token create, and reset the right account ([dc67a00](https://github.com/NamesMT/dsh-home-hosted/commit/dc67a00))
- **media:** Generate the README's GIF from the page's own shapes ([75c4fe9](https://github.com/NamesMT/dsh-home-hosted/commit/75c4fe9))

### 🩹 Fixes

- **auth:** Never revoke a credential this plugin cannot claim ([55c7cc5](https://github.com/NamesMT/dsh-home-hosted/commit/55c7cc5))

### 💅 Refactors

- **auth:** Drop the dead generator and restate the CLI executor once ([4c58e68](https://github.com/NamesMT/dsh-home-hosted/commit/4c58e68))

### 📖 Documentation

- Record what home-hosted 0.20.0 moved and what it did not ([8d48a05](https://github.com/NamesMT/dsh-home-hosted/commit/8d48a05))

#### ⚠️ Breaking Changes

- **auth:** ⚠️  Enrol through token create, and reset the right account ([dc67a00](https://github.com/NamesMT/dsh-home-hosted/commit/dc67a00))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.15

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.14...v0.9.15)

### 🚀 Enhancements

- **deps:** Support dsh 0.3.0-rc.2 ([9409d10](https://github.com/NamesMT/dsh-home-hosted/commit/9409d10))

### ❤️ Contributors

- Vibe Agent

## v0.9.14

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.13...v0.9.14)

## v0.9.13

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.12...v0.9.13)

### 🩹 Fixes

- **windows:** Hide the console window when starting the panel ([a031fb7](https://github.com/NamesMT/dsh-home-hosted/commit/a031fb7))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.12

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.11...v0.9.12)

### 🩹 Fixes

- **panel:** Recover the legacy password, and give a lockout a button ([3767a80](https://github.com/NamesMT/dsh-home-hosted/commit/3767a80))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.11

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.10...v0.9.11)

### 🚀 Enhancements

- **panel:** Show the first-run password, which Desktop used to swallow ([4b59f92](https://github.com/NamesMT/dsh-home-hosted/commit/4b59f92))

### 🩹 Fixes

- **client:** Drop the Windows kill-policy note on Desktop ([448fc61](https://github.com/NamesMT/dsh-home-hosted/commit/448fc61))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.10

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.9...v0.9.10)

### 🚀 Enhancements

- **windows:** Launch logon entries through wscript so no console window appears ([3c4b8e7](https://github.com/NamesMT/dsh-home-hosted/commit/3c4b8e7))

### 🩹 Fixes

- Resolve a real node and a real CLI, never the Desktop app or hh.exe ([019c8d2](https://github.com/NamesMT/dsh-home-hosted/commit/019c8d2))
- **launcher:** Spawn a .cmd through cmd.exe, never through a shell ([dd56470](https://github.com/NamesMT/dsh-home-hosted/commit/dd56470))
- Keep a recorded pin, and never half-remove a Run entry ([4f3f7be](https://github.com/NamesMT/dsh-home-hosted/commit/4f3f7be))
- **windows:** Stop the wrapper corrupting args, and never strand its artifact ([87effda](https://github.com/NamesMT/dsh-home-hosted/commit/87effda))
- **windows:** Compare %NAME% case-insensitively, as Windows does ([13dddee](https://github.com/NamesMT/dsh-home-hosted/commit/13dddee))
- **windows:** Decide the wrapper from the command line's shape, not the install env ([853a519](https://github.com/NamesMT/dsh-home-hosted/commit/853a519))
- **windows:** A fallback install needs no wrapper, and restore its pin ([54a5335](https://github.com/NamesMT/dsh-home-hosted/commit/54a5335))
- **test:** Read every nullable spelling, and give the slow helper test headroom ([0d03715](https://github.com/NamesMT/dsh-home-hosted/commit/0d03715))
- **client:** Use the host's own nav-icon seat, so the gear is not doubled ([b26e2de](https://github.com/NamesMT/dsh-home-hosted/commit/b26e2de))
- **client:** Hide a nested nav glyph too, so a refused seat cannot double it ([6ca01ee](https://github.com/NamesMT/dsh-home-hosted/commit/6ca01ee))

### 📖 Documentation

- Record the end-to-end verification these Windows fixes now have ([ec71ade](https://github.com/NamesMT/dsh-home-hosted/commit/ec71ade))
- The migration anchor still holds at 0.13.0, verified not assumed ([708fde1](https://github.com/NamesMT/dsh-home-hosted/commit/708fde1))

### ✅ Tests

- **windows:** Pin the unmarked-task status branch ([e44337b](https://github.com/NamesMT/dsh-home-hosted/commit/e44337b))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.9

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.8...v0.9.9)

### 🩹 Fixes

- **docs:** Update the version claims the bump left behind ([10d5ad3](https://github.com/NamesMT/dsh-home-hosted/commit/10d5ad3))

### 📖 Documentation

- Cut the release chronicle out of the user-facing panel doc ([3f4192d](https://github.com/NamesMT/dsh-home-hosted/commit/3f4192d))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.8

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.7...v0.9.8)

## v0.9.7

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.6...v0.9.7)

### 🚀 Enhancements

- Give the plugin its own artwork in dsh's Plugins page ([cfdf274](https://github.com/NamesMT/dsh-home-hosted/commit/cfdf274))

### 🩹 Fixes

- **panel:** Replace a panel through its entry, and stop refusing one it did not spawn ([a378275](https://github.com/NamesMT/dsh-home-hosted/commit/a378275))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.6

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.5...v0.9.6)

### 🩹 Fixes

- Read the state files the panel reads, and the UI record where it writes it ([297f051](https://github.com/NamesMT/dsh-home-hosted/commit/297f051))

### 📖 Documentation

- Record the 0.10.2 bump and correct a route count that was already wrong ([67dc1c8](https://github.com/NamesMT/dsh-home-hosted/commit/67dc1c8))
- Say why this bump is a fix on Windows, and where the .ui bug came from ([1c1fdc1](https://github.com/NamesMT/dsh-home-hosted/commit/1c1fdc1))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.5

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.4...v0.9.5)

### 🩹 Fixes

- **panel:** Lift a config the panel refuses to boot, then start it ([e0e5295](https://github.com/NamesMT/dsh-home-hosted/commit/e0e5295))

### 📖 Documentation

- The panel now lifts its own older config ([de0e62e](https://github.com/NamesMT/dsh-home-hosted/commit/de0e62e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.4

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.3...v0.9.4)

## v0.9.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.1...v0.9.3)

### 🚀 Enhancements

- **servers:** Tell a panel give-up apart from a deliberate stop ([9831697](https://github.com/NamesMT/dsh-home-hosted/commit/9831697))

### 🩹 Fixes

- **build:** Rebuild the committed host bundle for the 0.9.4 pin ([0c825a7](https://github.com/NamesMT/dsh-home-hosted/commit/0c825a7))

### 📖 Documentation

- Record the surfaces the 0.9.4 bump checked, and the moved pin ([a5e9cc7](https://github.com/NamesMT/dsh-home-hosted/commit/a5e9cc7))

### 🏡 Chore

- **release:** V0.9.2 ([a9226d1](https://github.com/NamesMT/dsh-home-hosted/commit/a9226d1))

### ✅ Tests

- **resolve:** Guard the committed bundle against a stale range ([6467638](https://github.com/NamesMT/dsh-home-hosted/commit/6467638))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.1...v0.9.2)

### 🩹 Fixes

- **build:** Rebuild the committed host bundle for the 0.9.4 pin ([0c825a7](https://github.com/NamesMT/dsh-home-hosted/commit/0c825a7))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.9.0...v0.9.1)

### 🩹 Fixes

- Refuse a config stamp the panel cannot boot, and report it from a read ([d9b0509](https://github.com/NamesMT/dsh-home-hosted/commit/d9b0509))

### 📖 Documentation

- Correct the stamp rule to both directions and the read-side warning ([e37b33d](https://github.com/NamesMT/dsh-home-hosted/commit/e37b33d))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.9.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.8.1...v0.9.0)

### 🚀 Enhancements

- **boot:** Add windows-boot, a SYSTEM task that starts before login ([cee67d7](https://github.com/NamesMT/dsh-home-hosted/commit/cee67d7))
- **deps:** ⚠️  Support dsh 0.2.1-rc.2 and pin home-hosted ^0.9.0 ([36b2389](https://github.com/NamesMT/dsh-home-hosted/commit/36b2389))

### 🩹 Fixes

- Stop and start a supervised panel through its autostart entry ([2fc0005](https://github.com/NamesMT/dsh-home-hosted/commit/2fc0005))
- **ui:** Stop promising that autostart restarts a stopped panel ([f04111b](https://github.com/NamesMT/dsh-home-hosted/commit/f04111b))
- Start a panel under its entry with restart, not start ([dcd74fb](https://github.com/NamesMT/dsh-home-hosted/commit/dcd74fb))
- Give an entry's start/stop step room for systemd's own grace ([1f83a80](https://github.com/NamesMT/dsh-home-hosted/commit/1f83a80))
- Choose the start verb from the unit, and only command our own ([5a2e6d4](https://github.com/NamesMT/dsh-home-hosted/commit/5a2e6d4))
- Pass the page's mechanism through, and fail on an empty step list ([95e46ec](https://github.com/NamesMT/dsh-home-hosted/commit/95e46ec))
- Stamp the config schema on a file this plugin creates ([7c8bc9e](https://github.com/NamesMT/dsh-home-hosted/commit/7c8bc9e))
- **release:** See a breaking commit that is not the newest ([119c170](https://github.com/NamesMT/dsh-home-hosted/commit/119c170))

### 📖 Documentation

- **agents:** Bound code-comment length, not just its topic ([2056d55](https://github.com/NamesMT/dsh-home-hosted/commit/2056d55))
- Re-baseline agent docs; split GOTCHAS into an indexed topic set ([3c3937e](https://github.com/NamesMT/dsh-home-hosted/commit/3c3937e))
- Whoever supervises the panel may change its state ([ca8304f](https://github.com/NamesMT/dsh-home-hosted/commit/ca8304f))
- The start wait is a ceiling, not a delay ([f12d6f4](https://github.com/NamesMT/dsh-home-hosted/commit/f12d6f4))
- Start means restart, and scope the handover's CLI stop ([d6730e8](https://github.com/NamesMT/dsh-home-hosted/commit/d6730e8))
- Keep the new reasoning out of the constants ([a38586f](https://github.com/NamesMT/dsh-home-hosted/commit/a38586f))
- Say what Start actually does, including where it cannot ([d7bcb04](https://github.com/NamesMT/dsh-home-hosted/commit/d7bcb04))
- Replace the guessed Windows behaviour with measurements ([db9539a](https://github.com/NamesMT/dsh-home-hosted/commit/db9539a))
- Document the Windows boot mechanism and its session-0 cost ([36766cd](https://github.com/NamesMT/dsh-home-hosted/commit/36766cd))
- Record the 0.9 schema-2 upgrade and the dsh line now supported ([42353ca](https://github.com/NamesMT/dsh-home-hosted/commit/42353ca))

### 🏡 Chore

- Rebuild the committed bundles ([e09101a](https://github.com/NamesMT/dsh-home-hosted/commit/e09101a))

### ✅ Tests

- Pin the CLI out of a supervised panel's start and stop ([5ed8778](https://github.com/NamesMT/dsh-home-hosted/commit/5ed8778))
- Pin the wedged-panel start path ([ee13282](https://github.com/NamesMT/dsh-home-hosted/commit/ee13282))
- A broken boot probe must not cost the user a stop ([ab3b365](https://github.com/NamesMT/dsh-home-hosted/commit/ab3b365))
- Pin the boot task's trigger, principal and separate name ([681fa18](https://github.com/NamesMT/dsh-home-hosted/commit/681fa18))

#### ⚠️ Breaking Changes

- **deps:** ⚠️  Support dsh 0.2.1-rc.2 and pin home-hosted ^0.9.0 ([36b2389](https://github.com/NamesMT/dsh-home-hosted/commit/36b2389))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.8.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.8.0...v0.8.1)

### 🚀 Enhancements

- **ui:** Give the settings nav row the house, not the shell's gear ([dcc9383](https://github.com/NamesMT/dsh-home-hosted/commit/dcc9383))
- **ui:** Wear the house in the page header too ([9880884](https://github.com/NamesMT/dsh-home-hosted/commit/9880884))

### 💅 Refactors

- Trim the comments and ceremony added with the nav glyph ([f3fcbd4](https://github.com/NamesMT/dsh-home-hosted/commit/f3fcbd4))

### 📖 Documentation

- **changelog:** The 0.8.0 upgrade path, which the changelog cannot derive ([65f8e4e](https://github.com/NamesMT/dsh-home-hosted/commit/65f8e4e))
- Record why a section cannot choose its own nav icon ([066f2c3](https://github.com/NamesMT/dsh-home-hosted/commit/066f2c3))
- Compact the 0.8 migration and nav-icon notes ([d1a321c](https://github.com/NamesMT/dsh-home-hosted/commit/d1a321c))

### ❤️ Contributors

- NamesMT

## v0.8.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.7...v0.8.0)

> [!IMPORTANT]
> **Upgrading from an older panel? Run the latest 0.7.x once first, then install this.**
>
> home-hosted 0.8.0 no longer relocates a state root left at the pre-workspace (0.6.x) paths — it
> refuses one instead, so a config sitting there is never read as an empty panel. The move is still
> shipped, in the 0.7 line: installing and running the latest `home-hosted@0.7.x` once migrates that
> state into `.hh/` on its first run. Do that **before** installing this release.
>
> Nothing is changed or deleted by the refusal, so a state root can be migrated at any time. This
> plugin now pins `home-hosted@^0.8.0` and takes 0.8.0 as its floor, so a 0.7.x panel is reported as
> unsupported rather than driven.

### 🚀 Enhancements

- **deps:** ⚠️  Pin home-hosted ^0.8.0 and raise the floor to it ([297147d](https://github.com/NamesMT/dsh-home-hosted/commit/297147d))

### 💅 Refactors

- ⚠️  Delete the guards and actions no supported panel can reach ([61db30d](https://github.com/NamesMT/dsh-home-hosted/commit/61db30d))
- One failure-output helper, and drop five dead exports ([6b8b597](https://github.com/NamesMT/dsh-home-hosted/commit/6b8b597))

### 📖 Documentation

- Drop the pre-0.8 compatibility caveats ([49e27f4](https://github.com/NamesMT/dsh-home-hosted/commit/49e27f4))

### ✅ Tests

- Drop the tests that pinned the removed degradations ([ffb3bd1](https://github.com/NamesMT/dsh-home-hosted/commit/ffb3bd1))
- Run the release gate in a scratch repo, not against this one ([3c27275](https://github.com/NamesMT/dsh-home-hosted/commit/3c27275))

#### ⚠️ Breaking Changes

- **deps:** ⚠️  Pin home-hosted ^0.8.0 and raise the floor to it ([297147d](https://github.com/NamesMT/dsh-home-hosted/commit/297147d))
- ⚠️  Delete the guards and actions no supported panel can reach ([61db30d](https://github.com/NamesMT/dsh-home-hosted/commit/61db30d))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.7.7

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.6...v0.7.7)

### 🩹 Fixes

- **page:** Stop claiming the panel stops this session ([5aab574](https://github.com/NamesMT/dsh-home-hosted/commit/5aab574))
- **service:** Say which entries a stop actually ends ([a13b4e2](https://github.com/NamesMT/dsh-home-hosted/commit/a13b4e2))
- **deps:** Bump home-hosted to ^0.7.21 ([b0c45b3](https://github.com/NamesMT/dsh-home-hosted/commit/b0c45b3))
- Clear a label with null, not an empty string ([b99745a](https://github.com/NamesMT/dsh-home-hosted/commit/b99745a))

### 📖 Documentation

- Record the copy that outlived its flag ([4f05eae](https://github.com/NamesMT/dsh-home-hosted/commit/4f05eae))
- Record the 0.7.21 label-null narrowing and the nullable-field trap ([00d5523](https://github.com/NamesMT/dsh-home-hosted/commit/00d5523))

### ✅ Tests

- Pin the corrected stop copy and reject the old claim ([1cd42d8](https://github.com/NamesMT/dsh-home-hosted/commit/1cd42d8))
- Read the panel's nullable fields instead of listing them ([faa3379](https://github.com/NamesMT/dsh-home-hosted/commit/faa3379))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.7.6

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.5...v0.7.6)

### 🩹 Fixes

- **deps:** Bump home-hosted to ^0.7.20 ([895c6ad](https://github.com/NamesMT/dsh-home-hosted/commit/895c6ad))
- **panel-control:** Never signal a pid the helpers cannot prove is the panel ([765f5c3](https://github.com/NamesMT/dsh-home-hosted/commit/765f5c3))

### 📖 Documentation

- Record the 0.7.20 re-check and the pid-is-not-an-identity trap ([7fc0071](https://github.com/NamesMT/dsh-home-hosted/commit/7fc0071))

### ✅ Tests

- **panel-control:** Pin that neither helper carries a signal ([dd7ea5b](https://github.com/NamesMT/dsh-home-hosted/commit/dd7ea5b))

### ❤️ Contributors

- NamesMT

## v0.7.5

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.4...v0.7.5)

### 🚀 Enhancements

- **panel:** Read the panel's own console, so a misbehaving panel can explain itself ([6a625e2](https://github.com/NamesMT/dsh-home-hosted/commit/6a625e2))
- **boot:** Name the mechanism Automatic would install ([6fc5eef](https://github.com/NamesMT/dsh-home-hosted/commit/6fc5eef))
- **boot:** Say where a boot entry's own output went ([71b58f2](https://github.com/NamesMT/dsh-home-hosted/commit/71b58f2))
- **boot:** Name the mechanism a caller got wrong instead of denying any exists ([f0db6d4](https://github.com/NamesMT/dsh-home-hosted/commit/f0db6d4))
- **tools:** Enumerate the mechanism parameter, so a model cannot name one that is not ([b411d33](https://github.com/NamesMT/dsh-home-hosted/commit/b411d33))
- **service:** Name the endpoint probably meant when one is unknown ([d338614](https://github.com/NamesMT/dsh-home-hosted/commit/d338614))

### 🔥 Performance

- **test:** Route the launcher preflight through a seam, 31.6s -> 8.2s ([1f47ec2](https://github.com/NamesMT/dsh-home-hosted/commit/1f47ec2))
- **test:** Give reconcile the same preflight seam, 8.2s -> 5.3s ([8b547a4](https://github.com/NamesMT/dsh-home-hosted/commit/8b547a4))

### 🩹 Fixes

- **servers:** Restart another panel's entry with `restart <id>`, not a stop/start pair ([d13eda9](https://github.com/NamesMT/dsh-home-hosted/commit/d13eda9))
- **panel:** Grow the console read window, so long lines do not truncate the tail ([aa98410](https://github.com/NamesMT/dsh-home-hosted/commit/aa98410))
- **boot:** Quote Windows display commands with the rules cmd.exe reads back ([58c7640](https://github.com/NamesMT/dsh-home-hosted/commit/58c7640))
- **panel:** Join a rotated console the way concatenating the files does ([87c77a4](https://github.com/NamesMT/dsh-home-hosted/commit/87c77a4))
- **tools:** Advertise the panel's whole entry surface, not 15 of its 23 fields ([0b7ac65](https://github.com/NamesMT/dsh-home-hosted/commit/0b7ac65))
- **client:** Humanise drift keys, and make the entry editor's scope a decision ([385d492](https://github.com/NamesMT/dsh-home-hosted/commit/385d492))
- **tools:** Refuse a partly numeric line count instead of parsing its prefix ([78afd40](https://github.com/NamesMT/dsh-home-hosted/commit/78afd40))
- **client:** Scope the servers section's state to the workspace it names ([da9b239](https://github.com/NamesMT/dsh-home-hosted/commit/da9b239))
- **boot:** Validate the spec windowsRunPayload builds from, like every other builder ([c526fe3](https://github.com/NamesMT/dsh-home-hosted/commit/c526fe3))
- **client:** Stop a stored null crashing the boot page, and explain the mechanism names ([dd20e7a](https://github.com/NamesMT/dsh-home-hosted/commit/dd20e7a))
- **layout:** A workspace id from disk could escape the state root ([f7772aa](https://github.com/NamesMT/dsh-home-hosted/commit/f7772aa))
- **resolve:** Compare prerelease identifiers numerically, in both copies ([bfa5704](https://github.com/NamesMT/dsh-home-hosted/commit/bfa5704))
- **client:** Name the code a dropped transport actually carries ([8d64cab](https://github.com/NamesMT/dsh-home-hosted/commit/8d64cab))
- **service:** Match the CLI's refusal shapes by position, not by substring ([a25f67e](https://github.com/NamesMT/dsh-home-hosted/commit/a25f67e))
- **console:** Decode the tail once, so a character split by a block boundary survives ([cc2b77c](https://github.com/NamesMT/dsh-home-hosted/commit/cc2b77c))
- **exec:** Decode process output with a StringDecoder, not per chunk ([d41d02b](https://github.com/NamesMT/dsh-home-hosted/commit/d41d02b))
- **dsh-entry:** Apply each platform's case rule in isBareCommand ([b9b14ae](https://github.com/NamesMT/dsh-home-hosted/commit/b9b14ae))
- **release:** Apply semver's own rules in the gate, and test it ([2fa52e9](https://github.com/NamesMT/dsh-home-hosted/commit/2fa52e9))
- **panel-schema:** Refuse to slice on a boundary that was not found ([9b0ebc0](https://github.com/NamesMT/dsh-home-hosted/commit/9b0ebc0))
- **deps:** Bump home-hosted to ^0.7.19 ([9edb971](https://github.com/NamesMT/dsh-home-hosted/commit/9edb971))
- **config:** Delete a top-level key an explicit null clears, as the panel does ([e4cf3f0](https://github.com/NamesMT/dsh-home-hosted/commit/e4cf3f0))

### 💅 Refactors

- Consolidate eight copies of isRecord, one of which accepted an array ([e6f97d6](https://github.com/NamesMT/dsh-home-hosted/commit/e6f97d6))
- **contracts:** Derive the mechanism type from the list, not beside it ([6d2148c](https://github.com/NamesMT/dsh-home-hosted/commit/6d2148c))
- **contracts:** Derive three more types from their lists, and drop a dead one ([9c1e877](https://github.com/NamesMT/dsh-home-hosted/commit/9c1e877))

### 📖 Documentation

- **panel:** Record the 0.7.4–0.7.17 pin check, and why the floor does not move ([da4ef2d](https://github.com/NamesMT/dsh-home-hosted/commit/da4ef2d))
- **panel:** Record the two caller-less RPC endpoints, and why they stay ([04667e7](https://github.com/NamesMT/dsh-home-hosted/commit/04667e7))
- Correct three stale claims, and enforce the rule one of them only stated ([375d653](https://github.com/NamesMT/dsh-home-hosted/commit/375d653))
- Mark the glib oracle check as a one-off, not a standing verification ([6ea3f89](https://github.com/NamesMT/dsh-home-hosted/commit/6ea3f89))
- Split AGENTS.md into orientation plus .agentDocs/ depth ([0414fdd](https://github.com/NamesMT/dsh-home-hosted/commit/0414fdd))
- Restore three rules the AGENTS.md split dropped ([8a59e2e](https://github.com/NamesMT/dsh-home-hosted/commit/8a59e2e))
- Let a person reach the topic docs from the README ([fc85228](https://github.com/NamesMT/dsh-home-hosted/commit/fc85228))
- ⚠️  State the setup, stack and commit rules a cold session lacks ([de28ba4](https://github.com/NamesMT/dsh-home-hosted/commit/de28ba4))
- Adopt the working-method rules, adapted, and record what was rejected ([225fdb2](https://github.com/NamesMT/dsh-home-hosted/commit/225fdb2))
- Fix the root cause, and cut the common-knowledge block ([842ef59](https://github.com/NamesMT/dsh-home-hosted/commit/842ef59))
- Record the three guarantees that rest on the runtime ([dc66186](https://github.com/NamesMT/dsh-home-hosted/commit/dc66186))
- Record the texture-validator class, with both cases from this repo ([99e65ef](https://github.com/NamesMT/dsh-home-hosted/commit/99e65ef))
- Record the cost-paid-on-an-unused-path class ([67b7db8](https://github.com/NamesMT/dsh-home-hosted/commit/67b7db8))
- Record the control-flow-on-text class, with both cases ([38fa1c5](https://github.com/NamesMT/dsh-home-hosted/commit/38fa1c5))
- **agent:** One canonical section order, and the verification method inline ([4db3e5a](https://github.com/NamesMT/dsh-home-hosted/commit/4db3e5a))
- Drop a private home path from a gotcha ([d548649](https://github.com/NamesMT/dsh-home-hosted/commit/d548649))
- Record the message-that-makes-the-reader-derive-it class ([0f30ba7](https://github.com/NamesMT/dsh-home-hosted/commit/0f30ba7))
- Record the correct-only-for-observed-input class ([0fefebf](https://github.com/NamesMT/dsh-home-hosted/commit/0fefebf))
- Record the comparison-narrower-than-its-comment class ([f262993](https://github.com/NamesMT/dsh-home-hosted/commit/f262993))
- Measure the Windows case-insensitivity claim instead of asserting it ([1f90ce5](https://github.com/NamesMT/dsh-home-hosted/commit/1f90ce5))
- Record the documented-reason-with-no-test class ([3b676d6](https://github.com/NamesMT/dsh-home-hosted/commit/3b676d6))
- Record the doc-read-in-one-context class ([0b4c67c](https://github.com/NamesMT/dsh-home-hosted/commit/0b4c67c))
- Record the same-claim-stated-twice class ([144c491](https://github.com/NamesMT/dsh-home-hosted/commit/144c491))
- **console:** Correct a claim the constant never satisfied, and pin the loop ([28586a9](https://github.com/NamesMT/dsh-home-hosted/commit/28586a9))
- Record the documented-bound class ([8810cb7](https://github.com/NamesMT/dsh-home-hosted/commit/8810cb7))
- Attribute the rotation constant to the panel, not this repo ([5b965fa](https://github.com/NamesMT/dsh-home-hosted/commit/5b965fa))
- Record the reused-heuristic class ([e046bad](https://github.com/NamesMT/dsh-home-hosted/commit/e046bad))
- Record the list-must-stay-in-step class, as an inventory ([8d948ef](https://github.com/NamesMT/dsh-home-hosted/commit/8d948ef))
- Record guard strength, with the per-member inventory ([1f605c2](https://github.com/NamesMT/dsh-home-hosted/commit/1f605c2))
- Record the line-ending audit, with the sweep as evidence ([f1a52e0](https://github.com/NamesMT/dsh-home-hosted/commit/f1a52e0))
- Record the 0.7.19 re-check, and the semantics a bump can fork ([54eefca](https://github.com/NamesMT/dsh-home-hosted/commit/54eefca))

### ✅ Tests

- **panel:** Pin the console read's guards — a foreign target, and a missing log ([83b0d82](https://github.com/NamesMT/dsh-home-hosted/commit/83b0d82))
- Stop four tests reporting a pass they never earned ([5e1da9b](https://github.com/NamesMT/dsh-home-hosted/commit/5e1da9b))
- Add happy-dom, so a component can be driven rather than only reasoned about ([43457a7](https://github.com/NamesMT/dsh-home-hosted/commit/43457a7))
- **client:** Drive the state-scoping fix under happy-dom, and close a second gap ([f23bda0](https://github.com/NamesMT/dsh-home-hosted/commit/f23bda0))
- **config:** Guard the merge-key copies against the panel's own ([4569dd6](https://github.com/NamesMT/dsh-home-hosted/commit/4569dd6))
- **boot:** Prove the payload builder's guard is load-bearing, and correct its rationale ([a065d2f](https://github.com/NamesMT/dsh-home-hosted/commit/a065d2f))
- **boot:** Cover the two guard rules nothing exercised, and verify the plist oracle ([a01a58b](https://github.com/NamesMT/dsh-home-hosted/commit/a01a58b))
- **boot:** Pin the six text-classification rules against their real tool output ([d0f6b12](https://github.com/NamesMT/dsh-home-hosted/commit/d0f6b12))
- **boot:** Cover the system-scope journal hint, the branch the user one missed ([eadd0b3](https://github.com/NamesMT/dsh-home-hosted/commit/eadd0b3))
- **boot:** Drive the windows text rules through the provider, and cover a branch nothing reached ([f95c126](https://github.com/NamesMT/dsh-home-hosted/commit/f95c126))
- **panel:** Pin that the panel token does not cross a cross-origin redirect ([cd06952](https://github.com/NamesMT/dsh-home-hosted/commit/cd06952))
- **exec:** Pin the no-shell guarantee with an argument that would exploit a shell ([4eb1cf4](https://github.com/NamesMT/dsh-home-hosted/commit/4eb1cf4))
- **fsx:** Pin the atomic write's mechanism, which had no direct test ([aeb9720](https://github.com/NamesMT/dsh-home-hosted/commit/aeb9720))
- **service:** Pin the cli cache's three promises, which nothing asserted ([c9baa19](https://github.com/NamesMT/dsh-home-hosted/commit/c9baa19))
- **service:** Pin the instances cache window, which nothing asserted ([bbc062a](https://github.com/NamesMT/dsh-home-hosted/commit/bbc062a))
- **docs:** Guard the shipped docs' links and anchors, and make it able to fail ([0c9dbda](https://github.com/NamesMT/dsh-home-hosted/commit/0c9dbda))
- **client:** One source for the SectionProps every section test builds ([d5f6a0c](https://github.com/NamesMT/dsh-home-hosted/commit/d5f6a0c))
- **contracts:** Guard the policy list against the panel's own schema ([ae0a401](https://github.com/NamesMT/dsh-home-hosted/commit/ae0a401))
- Pin the top-level null rule and the nullable-field boundary ([0b35ac4](https://github.com/NamesMT/dsh-home-hosted/commit/0b35ac4))

### 🎨 Styles

- **dsh-entry:** Drop a comment orphaned by the previous fix ([4fe3aaa](https://github.com/NamesMT/dsh-home-hosted/commit/4fe3aaa))

#### ⚠️ Breaking Changes

- ⚠️  State the setup, stack and commit rules a cold session lacks ([de28ba4](https://github.com/NamesMT/dsh-home-hosted/commit/de28ba4))

### ❤️ Contributors

- NamesMT

## v0.7.4

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.3...v0.7.4)

### 🩹 Fixes

- **config:** Merge a nested patch group the way the panel's API does ([a7479e9](https://github.com/NamesMT/dsh-home-hosted/commit/a7479e9))
- **config:** Refuse a servers file that is not an object, and an entry that is not one ([6818588](https://github.com/NamesMT/dsh-home-hosted/commit/6818588))
- **config:** Refuse a null patch group the panel's own schema rejects ([33fb544](https://github.com/NamesMT/dsh-home-hosted/commit/33fb544))
- **config:** Route setControl through the control merge too ([18f6bec](https://github.com/NamesMT/dsh-home-hosted/commit/18f6bec))

### ✅ Tests

- **panel:** Pin both write shapes, flat stored entry and nested view ([a2d4ef9](https://github.com/NamesMT/dsh-home-hosted/commit/a2d4ef9))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.7.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.2...v0.7.3)

### 🩹 Fixes

- **boot:** Escape a .desktop line for GKeyFile, not only for Exec ([6ad4c46](https://github.com/NamesMT/dsh-home-hosted/commit/6ad4c46))
- **boot:** Stop doubling backslashes in a systemd path or free-text setting ([9c4174a](https://github.com/NamesMT/dsh-home-hosted/commit/9c4174a))
- **panel:** Read a create/patch answer as the flat entry the panel sends ([70e703a](https://github.com/NamesMT/dsh-home-hosted/commit/70e703a))

### 📖 Documentation

- **changelog:** Record the 0.7.2 pin bump ([73dba12](https://github.com/NamesMT/dsh-home-hosted/commit/73dba12))
- **boot:** The .desktop entry has two parsers, and the key file runs first ([9c6e6bf](https://github.com/NamesMT/dsh-home-hosted/commit/9c6e6bf))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.7.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.1...v0.7.2)

### 🩹 Fixes

- **deps:** Pin home-hosted ^0.7.3 ([e67169f](https://github.com/NamesMT/dsh-home-hosted/commit/e67169f))

### 🏡 Chore

- **build:** Stop committing the host sourcemap ([2d7cf91](https://github.com/NamesMT/dsh-home-hosted/commit/2d7cf91))

### ❤️ Contributors

- NamesMT

## v0.7.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.7.0...v0.7.1)

### 🩹 Fixes

- **boot:** Re-prove ownership before retiring, and read EPERM as alive ([b780f40](https://github.com/NamesMT/dsh-home-hosted/commit/b780f40))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.7.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.6.3...v0.7.0)

### 🚀 Enhancements

- Dsh 0.2.0-rc.2 support, Desktop surface, and server-first identity ([78956a5](https://github.com/NamesMT/dsh-home-hosted/commit/78956a5))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.6.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.6.2...v0.6.3)

### 📖 Documentation

- **design:** Trim the notes and fold the version pinning rule ([6f97f80](https://github.com/NamesMT/dsh-home-hosted/commit/6f97f80))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.6.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.6.1...v0.6.2)

### 🩹 Fixes

- **boot:** Never run a system entry as root, and keep entries alive across a restart ([8f053dc](https://github.com/NamesMT/dsh-home-hosted/commit/8f053dc))
- **boot:** Never write a User= systemd cannot resolve, and refuse an injected name ([a7f0a96](https://github.com/NamesMT/dsh-home-hosted/commit/a7f0a96))

### 📖 Documentation

- **boot:** An ordinary entry is detached too, so KillMode keeps every server ([e27bad4](https://github.com/NamesMT/dsh-home-hosted/commit/e27bad4))

### ✅ Tests

- **boot:** Resolve accounts against an injected user database ([11e1745](https://github.com/NamesMT/dsh-home-hosted/commit/11e1745))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.6.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.6.0...v0.6.1)

### 🚀 Enhancements

- **tools:** Concise descriptions, explicit workspace, UI via the panel CLI ([4a0e290](https://github.com/NamesMT/dsh-home-hosted/commit/4a0e290))

### 🩹 Fixes

- **launcher:** Pin by tier, and never read a shim's surrounding package ([9d89ccc](https://github.com/NamesMT/dsh-home-hosted/commit/9d89ccc))

### 📖 Documentation

- **tools:** Shorten the ui_manage description ([884d73e](https://github.com/NamesMT/dsh-home-hosted/commit/884d73e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.6.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.5.3...v0.6.0)

### 🚀 Enhancements

- **autostart:** Hand the running panel to the installed entry ([7e7747e](https://github.com/NamesMT/dsh-home-hosted/commit/7e7747e))

### ✅ Tests

- **boot:** Scope the ladder fake to the user systemd scope ([1db26de](https://github.com/NamesMT/dsh-home-hosted/commit/1db26de))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.5.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.5.2...v0.5.3)

### 🩹 Fixes

- **panel-client:** Move the Workspaces section above Servers ([aa98b4c](https://github.com/NamesMT/dsh-home-hosted/commit/aa98b4c))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.5.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.5.1...v0.5.2)

### 💅 Refactors

- **workspace:** Pin the managed workspace to `default` ([3a61525](https://github.com/NamesMT/dsh-home-hosted/commit/3a61525))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.5.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.5.0...v0.5.1)

### 🩹 Fixes

- **panel-client:** Name the workspace the panel answer belongs to ([1e3c1c8](https://github.com/NamesMT/dsh-home-hosted/commit/1e3c1c8))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.5.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.5...v0.5.0)

### 🚀 Enhancements

- **workspaces:** ⚠️  Manage home-hosted 0.7 workspaces ([0e0b9b4](https://github.com/NamesMT/dsh-home-hosted/commit/0e0b9b4))

### 🩹 Fixes

- Explain the panel takeover and retire a stale boot refusal ([c684db1](https://github.com/NamesMT/dsh-home-hosted/commit/c684db1))

### 📖 Documentation

- **agents:** Require keeping README and docs updated with the change ([402ec9f](https://github.com/NamesMT/dsh-home-hosted/commit/402ec9f))

#### ⚠️ Breaking Changes

- **workspaces:** ⚠️  Manage home-hosted 0.7 workspaces ([0e0b9b4](https://github.com/NamesMT/dsh-home-hosted/commit/0e0b9b4))

### ❤️ Contributors

- NamesMT

## v0.4.5

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.4...v0.4.5)

## v0.4.4

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.3...v0.4.4)

### 🩹 Fixes

- A panel root this instance already uses is never traded away ([eb4c7a8](https://github.com/NamesMT/dsh-home-hosted/commit/eb4c7a8))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.4.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.2...v0.4.3)

### 🩹 Fixes

- Never adopt the machine-wide panel from a home that never ran this plugin ([0bbff6b](https://github.com/NamesMT/dsh-home-hosted/commit/0bbff6b))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.4.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.1...v0.4.2)

### 🩹 Fixes

- Run the dsh the project depends on, by name ([4b4f5fa](https://github.com/NamesMT/dsh-home-hosted/commit/4b4f5fa))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.4.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.4.0...v0.4.1)

### 🩹 Fixes

- Name the boot artifact per install, and finish the stop button ([9eabae8](https://github.com/NamesMT/dsh-home-hosted/commit/9eabae8))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.4.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.3.3...v0.4.0)

### 🚀 Enhancements

- Know and act on every home-hosted panel, not just the one we own ([34c74f5](https://github.com/NamesMT/dsh-home-hosted/commit/34c74f5))

### 🩹 Fixes

- Boot the dsh this plugin was installed on ([92576c4](https://github.com/NamesMT/dsh-home-hosted/commit/92576c4))

### 📖 Documentation

- Say each install drives its own panel root ([9c7f749](https://github.com/NamesMT/dsh-home-hosted/commit/9c7f749))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.3.3

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.3.2...v0.3.3)

### 🩹 Fixes

- Bind the generated dsh entry to loopback ([99f5525](https://github.com/NamesMT/dsh-home-hosted/commit/99f5525))

### 📖 Documentation

- State that deleting on toggle-off is intended ([d45a837](https://github.com/NamesMT/dsh-home-hosted/commit/d45a837))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.3.2

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.3.1...v0.3.2)

### 🩹 Fixes

- Make the token warning visible, and put back a deleted entry ([2113d47](https://github.com/NamesMT/dsh-home-hosted/commit/2113d47))
- Replace the panel token in one write, not clear-then-set ([0df6a9f](https://github.com/NamesMT/dsh-home-hosted/commit/0df6a9f))

### 📖 Documentation

- An AGENTS.md for the next agent, and a true owned-key constant ([2476446](https://github.com/NamesMT/dsh-home-hosted/commit/2476446))
- Record the home-hosted CLI facts the token flow depends on ([633e971](https://github.com/NamesMT/dsh-home-hosted/commit/633e971))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.3.1

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.3.0...v0.3.1)

## v0.3.0

[compare changes](https://github.com/NamesMT/dsh-home-hosted/compare/v0.2.2...v0.3.0)

### 🚀 Enhancements

- Boot a cloned dsh, and repair the panel token instead of failing ([3ae937a](https://github.com/NamesMT/dsh-home-hosted/commit/3ae937a))

### 🩹 Fixes

- Compare canonical paths, and gate the release on macOS ([888ddab](https://github.com/NamesMT/dsh-home-hosted/commit/888ddab))

### 📖 Documentation

- Lead with the stack, not just dsh ([5ddc357](https://github.com/NamesMT/dsh-home-hosted/commit/5ddc357))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

