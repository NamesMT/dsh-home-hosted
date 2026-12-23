# Testing traps

A green tick says an assertion held. It does not say the code ran, or that the assertion would fail
if the code broke. Read this when you write or trust a test.

- **A test whose result depends on the checkout it runs in is not a test.** The release gate reads
  `package.json` *and* `git log <tag>..HEAD` (`scripts/check-release-version.mjs`), so a test that
  rewrote only the manifest passed on CI's shallow clone and failed on the release workflow's
  `fetch-depth: 0` clone, refusing a real release. `test/release-version.test.ts` builds a scratch
  repo and runs the gate there (`3c27275`).
- **A test that cannot run must report `skipped`, never `passed`.** vitest reports an early `return`
  as a pass. Use `it.skipIf`/`it.runIf` with the condition computed at **module load** — they resolve
  at collection time, before any `beforeAll`, so a flag set in a hook cannot work. Where a
  conditional is unavoidable, force the branch with a preceding assertion (`expect(cond).toBe(false)`).
- **A component can be driven, not only reasoned about.** `happy-dom` is a devDependency and a
  `// @vitest-environment happy-dom` comment on one file is the whole setup; with `react-dom/client`
  plus `act` that mounts a real section and clicks it. A correct helper proves nothing about the
  section applying it. `test/client/servers-scoping.test.tsx` is the pattern, **including a control
  case** so a failure cannot be misread.
- A test that re-states a rule pins nothing: if it would still pass after the rule under it is
  broken, it is documentation, not a test.
- Instrument the branch, then break the guard you named — make the branch tell you it ran before
  believing a test covers it (`test/boot/launchd.test.ts`).
- Break the guard you *named*, then grep for a second occurrence before editing one by hand — a
  launchd hint has two copies, one per return (`test/boot/launchd.test.ts`).
- A guard test's input must fail for the reason the test claims; break one rule in isolation and read
  which assertion fails (`test/boot/escape.test.ts`).
- Count the runtime characters of a test value: `'\n'` is one character, `'\\n'` is two.
- Resolve fixture paths from `import.meta.url`, never the process cwd, and never hard-code one
  machine's absolute path; `test/helpers/panel-schema.ts` is the shared reader.
- A test that passes only alongside another is not tested; check it also passes in isolation. Give an
  absent-case test its own fixture, or it passes for a previous test's leftover state.
- Tests here never bind a fixed port, start a real service manager, or write outside a temp dir;
  use `fs.realpathSync.native` for scratch paths to match discovery on macOS and Windows
  (including a short `RUNNER~1` path). Use `runLauncher` for generated scripts so Windows
  invokes Node and POSIX exercises the shebang.
- **Two branches that share one state value cannot be told apart by asserting the state.** The Windows
  task `status()` returns `bootState(true, true, true)` both for "the wrapper it names is missing" and
  for "the registered action is not this launch", so a drift test that only asserted
  `enabled-failing` passed with the drift check deleted — the other branch reported the same state
  first. Assert the `detail`, or arrange for the other cause to be absent. The same test also passed
  while its guard was missing because the fixture had no `.vbs` at all; **one defect can mask another,
  and the mask is what the assertion has to name.**
- **A stub panel agrees with the plugin by construction.** `test/panel-smoke.test.ts` drives a real one in a
  throwaway home and is skipped unless `HOME_HOSTED_SMOKE_CLI` names a built CLI. `next-panel.yml` runs it
  against home-hosted's `main`, which it installs through a pnpm override: `pnpm add` would rewrite the pin
  that `test/resolve.test.ts` compares.
- **CI runs the suite on Windows but does not install boot entries.** The Windows
  autostart path was verified through WSL interop with Administrator rights: real `schtasks.exe`
  registrations, a real copy of the pinned panel CLI, and `/healthz` answering. That is how the
  console-window defect and the swallowed exit code were found — neither is visible to a unit test,
  and neither shows up when a process is started from WSL, which has no console at all. What that
  still does not cover: a real logon (so the `Run` key is verified by the shape it writes, not by
  explorer launching it), a real reboot, and macOS/launchd. Say which when claiming a bug is fixed.
