# Architecture — what each half owns, and why

`AGENTS.md` has the file map. This is the reasoning behind it: why the shapes are what they are, so
you can judge a change instead of guessing at it. User-facing behaviour lives in `docs/`.

## One package, two halves

`cordis.patch.yml` declares the host and the browser half through `dsh.bundle` and `dsh.client`.

**Both bundles are committed** because that is what makes a non-registry install work: pnpm resolves a
local path to `link:` and runs no `prepare`, and a git-hosted `prepare` is refused until the user
allowlists it. Sourcemaps and `lib/types/` are gitignored; `prepack` rebuilds everything into the
published tarball.

**`src/shared/` has no imports**, so both esbuild entries can inline it. A helper that needs `node:` goes
in `src/util/`; the client imports only `src/util/error.ts` from there, which must stay free of `node:`.

## Writing to the panel: API first, then file

The panel's API is preferred when it answers and the credential held for it may change entries. Otherwise the
write goes straight to `.hh/<workspace>/servers.config.json` (atomic, schema-shaped); the panel's
`control` block lives in `.hh/settings.json` and is patched there.

Why it matters beyond correctness: home-hosted's config store compares the bytes it last wrote, so an
API write never triggers its file watcher. A direct file write does — and the watcher *starts* a newly
added entry. So the two-phase add exists: write the entry with `autostart: false`, then flip it. See
[`../docs/ENTRIES.md`](../docs/ENTRIES.md).

## The service and its parts

`src/service.ts` assembles the status and dispatches endpoints; the work is in `src/service/`. The parts
depend one way: `cli` ← `connection` ← `managed-entries`, `boot-entry` ← `lifecycle`. Each takes a `Pick`
of the options and of the parts it calls, so its constructor says what it can reach; never hand one the
service. State has one owner: a part that must reset another's calls a method named for the reason
(`forgetClient`, `askRefusedAgain`).

Status and dispatch stay together in `service.ts`: both need every part, so a module for either would
take the whole service as its argument.

A refresh's `/healthz` answers (`HealthReads`) travel as an argument for the same reason: stored on a
part, an action or an overlapping refresh would act on them.

## The boot ladder

`src/boot/` is one provider per mechanism behind a shared ladder. `detect()` reports candidates;
`status()` reports what is installed now; `install()`/`uninstall()` write the artifact. Adding a
mechanism is a provider file plus a line in `ladder.ts`.

`BootStatus.candidates[].reason` is the host's own sentence explaining a mechanism on *this* machine.
The page renders it — do not re-derive that wording in the client, or the two will drift.

The ladder is injected at the `run` seam, so tests never touch a real service manager. Payload
builders are pure and snapshot-pinned.

## Agent tools and the page

The page calls `service.call`, whose refusals are `ok: false` **inside a successful envelope**: read the
payload, not just `envelope.ok`.

The tools take a CLI argv or an API method and path, so a new panel feature reaches the model through the
home-hosted skill, not through a parameter here. `src/tools.ts` classifies the call and asks;
`src/home-hosted/account-limits.ts` refuses a CLI call beyond what the shared account may do.
