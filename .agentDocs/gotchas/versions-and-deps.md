# Versions and dependencies

Read before a version bump, a floor change, or a release-gate edit.

The pin and floor themselves are [COMPATIBILITY](../COMPATIBILITY.md)'s; this file is how to move
them.

- **When the floor moves, delete what it made unreachable — and the tests pinning it.** A fallback
  for a command every supported release has is unreachable.
- **A guard on an irreversible action needs its decision logic tested, not its invocation.** The
  release gate (`scripts/check-release-version.mjs`) is called by one workflow step and its verdicts
  are exit codes, so test them as exit codes (`test/release-version.test.ts`). Two defects hid there:
  a version regex that accepted `0.7.018`, and a hand-written `compare` that ordered prereleases as
  text, refusing `rc.10` over `rc.2`.
- **Compare a hand-written validator against the real library on ugly inputs** — leading zeros, the
  empty string, a trailing separator — and name any deliberate deviation (`semver@7` installed
  outside the repo is enough).
- **Read an exit code directly, never through a pipe** — `node script.mjs x | head` reports `head`'s
  status, which made a failing guard look passing. **A mutation only proves something if it reverts
  the change**: comparing a *copy* of the old function proved nothing.
- **pnpm 12 enforces a minimum release age**, so `pnpm-workspace.yaml` pins `minimumReleaseAge: 0` —
  CI and a fresh checkout must agree.
- **A published package's *build layout* is a dependency too.** home-hosted
  code-splits its CLI, so its schemas sit in content-hashed chunks. **Discover the maps, do not name
  one**, and accept both declaration spellings (`lazy(() => …)` or eager). A reader that finds nothing
  fails quietly in the worst direction: the *stamp* reader answers `null`, the plugin creates an
  un-stamped config, and the panel reads that as the **oldest** schema and refuses to boot it. A count
  guard under each read (fields ≥ N, keys > 0) turns "found 0" into a loud failure.
- **An upgrade can turn a skip into a failure**: ask whether the test was wrong before assuming the
  dependency broke something.
- **A dsh bump is an `engines.dsh` edit first, and a wider caret is not an edit.** The harness denies
  a row whose `engines.dsh` misses the running release — no warning, the plugin is just absent — and
  it ignores `peerDependencies` entirely while that field exists. `^0.2.0-rc.1` expands to
  `>=0.2.0-rc.1 <0.3.0-0` even with `includePrerelease: true`, so a new line needs its own clause;
  bumping the pinned `@deepseek-ai/*` devDependencies to a release the range does not name is how
  this plugin came to be unloadable on 0.3.0 while still typechecking and passing every test. Verify
  with the harness's own `evaluatePluginCompatibility`, and re-run it against the *old* range to
  watch it refuse — a probe that never asks the runtime says yes to anything.
