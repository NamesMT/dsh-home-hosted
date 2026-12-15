# The panel

Which `home-hosted` runs, which state root this install owns, and how it is driven.

Related: [boot autostart](BOOT.md) · [server entries](ENTRIES.md) · [workspaces](WORKSPACES.md)

## Which home-hosted runs

The plugin depends on `home-hosted` at a pinned range and prefers it by default, so the panel is the
version the plugin was built against. A global install is a supported choice (Options → which
home-hosted to run), and the page shows both candidates with their versions and can install the pin
globally. An operator's `homeHostedCommand` always wins — that is an instruction, not a preference.

The range is stated twice and both must agree: `dependencies['home-hosted']` in `package.json` and
`EXPECTED_RANGE` in `resolve.ts` (what the page offers to install, and warns about when a global copy
is older). Bumping one alone makes the page recommend a range the plugin is not built against.
`test/resolve` **enforces** that agreement — it was a rule the docs stated and nothing checked, so
setting the manifest to `^0.7.99` while the constant stayed put failed nothing until the guard
existed. The same file asserts `MIN_SUPPORTED_VERSION` lies inside the advertised range, since a floor
above it would advertise a copy the plugin then refuses.

A bump is therefore those two plus the version-coupled tests — *unless* the release moved something
this plugin names: a path under `.hh`, `CONFIG_SCHEMA`, `serverSchema`, `/api/settings`, or a CLI
subcommand. Check that by **use**, not by filename: a file appearing in a diff cannot show that a
change reaches us, and the two disagree as soon as a comment lands in a schema file.

Two surfaces here are copies of the panel's own semantics, and a bump can silently split them: the
`applyPatch` fallback and the nullable-`patch` set. Both are read from the pinned release rather than
hand-listed, so a divergence fails a test instead of arriving as a bug. The reasoning is in
`COMPATIBILITY.md` under "Copies of the panel's own semantics", in the repo's `.agentDocs/`.

**Upgrading from 0.7 or earlier? Run the latest 0.7.x once first** — that release moves the state into
`.hh/` — then install 0.8 or later, which refuses an old root rather than reading it as an empty panel.

A file that does not declare **the** schema the pinned panel reads is refused in both directions:
below it needs `home-hosted migrate`, above it came from a newer release. Stamping over either would
claim a migration that never ran, so lifting a config is always the panel's own job. The page reports
an un-bootable config as the panel's error before a write is attempted, and still lists the entries —
the file is readable, it is only un-bootable.

### Upgrading an existing state root

A root a 0.8-era panel wrote is on config schema 1, and 0.9 refuses to boot it.

**This plugin lifts the panel it manages for you.** Both start paths — the page's Start button and the
generated launcher a boot entry runs — ask the panel's own `migrate --dry-run` after a failed start, and
when it reports a pending migration they apply `migrate --yes` and retry once. So an upgrade that raised
the schema heals itself: at boot, with no page open, and without you running anything.

```sh
# what runs for you, in order
home-hosted migrate --dry-run   # the question: is a migration pending?
home-hosted migrate --yes       # only if it is; keeps a .bak beside each rewritten file
```

The decision is the panel's own printed plan, never the failure text, so a start that failed for another
reason is left alone and a reworded refusal cannot disable the repair. Nothing here implements a
migration step: `migrate` keeps the backups, validates its output, and refuses a config it cannot lift —
that refusal is reported verbatim.

**A root that is not the one this plugin manages is not touched.** Run the two commands by hand against
it, exactly as above. The same applies when the panel refuses for a reason `migrate` cannot fix (a file
from a *newer* release, an unreadable config): the start's own error is what you get, with the migration's
refusal appended.

**A pin bump is checked by use, not by filename.** A release can move something this plugin names
without any file in its diff saying so, so each bump re-derives the surfaces from the published
sourcemap: `serverSchema` and `editableFields`, the merge keys, the patch schemas, the view
schemas, and every CLI subcommand and flag driven here.

Two panel behaviours are visible on this page, so they are worth naming:

- **A crashed server answers `/healthz` with 503**, not only an `autostart` one. `probePanel` asks
  whether the panel answered at all, so this changes no verdict here.
- **An entry the panel gave up on reads "Stopped by the panel"** on a warn tone, while an
  operator's own stop stays a plain `stopped`. Both are `stopped`; the optional `stoppedByPanel`
  flag tells them apart, so an older panel renders the plain chip.

The pinned copy resolves to a pnpm path carrying a version and a peer hash, which moves on the next
install and disappears when the profile is rebuilt. A boot entry that baked it in would fail exactly
when it matters. So the entry runs a generated launcher in the plugin state dir
(`bin/home-hosted.mjs`, rewritten every start). At boot the launcher finds the pinned copy again —
recorded path, then `$DSH_HOME/profiles/*` node_modules (flat or pnpm), then PATH — and forwards its
argv, so the entry survives plugin upgrades and profile reinstalls. The plugin preflights the launcher
the way the unit invokes it and shows the version it answers.

## One panel root per state root

Two dsh installs share `~/.dsh` far more often than they should, and each one installing this plugin
used to mean two plugins editing one panel's state and one autostart unit under one ownership marker —
so the second install quietly replaced the first's boot entry.

A panel root is derived per instance: an explicit `$HHOSTED_HOME` wins, and a panel already living at
`~/.home-hosted` is adopted rather than abandoned (an upgrade must never make every server look like
it vanished), but otherwise the root is the instance's own `<stateDir>/panel`. A root counts when it is
a 0.7 one (`.hh/workspaces.json` or `.hh/settings.json`), a pre-0.7 one with a `servers.config.json`,
or when a `run.json` in either layout has a live pid — a killed panel leaves a runtime file behind, and
adopting on that would point a fresh install at somebody's dead root. Adoption is limited to an
instance that already exists (the machine's harness home, or a state dir that already holds settings):
a scratch `DSH_HOME` must not reach over and drive the panel some other install owns.

## The sign-in page points at the log

dsh web's unauthenticated 401 is a plain-text line written by the in-box connection plugin; it has no
config and no event. The plugin wraps that one internal writer (`connection.browserAuth.writeUnauthorized`)
and appends where the tokenised URL is — `<panel url>/logs?server=<entry>`. It rewrites **only** the
exact stock body, guards every assignment, and replaces the response's `end` for the single call, so an
authentication plugin's own page (or an exotic response) is passed through untouched rather than fought
over. `authNotice` turns it off; `{url}` is read per 401.

## The first-run password is shown on the page

home-hosted does not ship a guessable default. A fresh home generates a **random** first-run
password, prints it once when the panel starts, and keeps its text in `.hh/.control-secrets.json`
(0600) so `home-hosted status` can report it until one is set. Its API will not tell you: in
`GET /api/auth/session`, `usingDefaultPassword` is `true` while `defaultPassword` is **`null` on
purpose** — the text is meant to stay on the machine that started the panel.

That promise breaks on Desktop. This plugin starts the panel as a managed entry, so the one printed
line goes into `.hh/.logs/home-hosted.log`, which no window shows — and the person meets a login
screen with no way to pass it. So `PanelStatus.firstRunPassword` reads the same file the panel's own
`status` command reads, and the panel section shows the password with a copy button. It needs no
session, no token and no answering panel, which is the point: a locked-out person is exactly when
none of those are available.

**The account id is shown beside it, because a password alone is not a way in.** The panel signs
in with `{ id, secret }`, and one home holds several credentials at once — this plugin creates its
own `dsh-home-hosted` account for API access — so a page showing only `hh` leaves a person to guess
the id, and the nearest guess is the plugin's own account, which refuses that password. Measured on
a live 0.20.2 panel: `default:hh` → **200**, `dsh-home-hosted:hh` → **401**. The id comes from the
credential record itself (`accounts[].id`), falling back to `default` for the pre-0.15 top-level
`password` shape that carries no id, since `migrateLegacyAccounts` files that one under `default`
too. The id is not a secret — `account ls` prints it — so it is shown to the user *and* survives
agent redaction, which withholds only the text.

Two states, because the advice differs and only one is a password:

- **`recorded`** — the text is on disk; the page shows it and says to change it under Global
  settings → Authentication. This covers a generated password **and the legacy `hh`**: a pre-0.12
  home holds only a hash of that shared constant with no text, so the reader verifies against it
  exactly as the panel's own `initialPassword` does. Reading for text alone reported "nobody can
  read it back" for a password that is `hh`.
- **`unrecorded`** — the generated password is still in use but its text is **gone**, and it is not
  the legacy value. A restore of `global:secrets` carries the hash and the flag, not always the
  text. Nothing can read it back, so the page offers a **button** — see below — rather than stating
  a fact and leaving the person stuck.

**A lockout gets a button, not a command.** The first version told the reader to run
`home-hosted account reset`. That was wrong twice: this plugin starts the panel, so a Desktop user
has no terminal in front of them, and that command did not exist in the release pinned at the time —
the one was `set-password`. So `panel.resetPassword` runs the CLI for them: it generates the secret
with the panel's own alphabet, passes it through `HHOSTED_SECRET` (never argv, which is visible in a
process list), and returns it once for the page to show with a copy button. The panel's own output
says a running panel picks a new secret up immediately and signs every browser session out, so no
restart is involved, and nothing on either side stores the value — a reload is what "shown once"
means.

**It always names the account, and that is not a detail.** home-hosted 0.20.0's `account reset` with
no id picks `recoveryTarget`: the highest-ranked account holding `admin`, ranked enabled-first and
all-workspaces-first. This plugin's own API token is exactly that shape — enabled, `admin`, every
workspace — so an unnamed reset would have replaced *the plugin's* credential, reported success, and
left both the person and the plugin locked out of a panel that still ran. `defaultAccountId` therefore
resolves the person's account first: the one the panel flags `isDefault` (the boot-generated
credential), or `default` for a pre-0.15 home whose `password` record migrates to that id. A generated
secret is 16 symbols, past the panel's 12-character exposure bar, so a reset can never leave a
non-loopback panel unable to bind.

**An agent never receives the text.** The page and the model are different audiences with different
blast radii: the person's own machine and own panel, versus something that may summarise a payload
into a transcript, a log or another tool call. `home_hosted_status` answers the whole status object,
so its result is passed through `redactForAgent`, which drops `firstRunPassword.password` and keeps
`state` — an agent advising a locked-out user still has to tell "the page shows it" apart from "the
page offers a reset". This is the same posture as the panel's API token, which every status surface
reports as a word (`enrolled`/`present`/`stale`) and never as the value.

Absent once the person sets their own password (`isDefault` goes false), so the usual case renders
nothing. `test/first-run-password.test.ts` pins all four states against the real secrets-file shape,
and `test/client/panel-first-run-password.test.ts` pins what the page does with the two that matter.

## Starting and stopping the panel

### Starting it because dsh started

`PluginSettings.autostartWithDsh` (Plugin settings → "Start the panel when dsh starts", **on by
default**) starts the panel when dsh launches and the panel is not already answering. Before it,
the everyday case — someone opens dsh to drive their servers and the panel is down — meant either
clicking Start, or configuring machine-level autostart for a panel they only ever reach through dsh.

It is **not** the Autostart toggle, and the two are deliberately separate. Autostart installs a
machine-level boot entry: it can need elevation, it changes what the machine does outside dsh, and it
is off by default. This one only acts while dsh runs, installs nothing, and is on by default.

`startPanelWithDsh()` calls `startPanelNow()` rather than spawning `up` itself, so it inherits every
rule that path already has: it probes before spawning, defers to an installed entry, and applies the
configured port. Three properties it adds:

- **Non-blocking.** The startup effect fires 2.5 s after dsh starts and is never awaited, so a cold
  CLI cannot delay a dsh launch. The outcome is recorded on the service and reported as
  `HomeHostedStatus.startupStart`; reading status never starts anything.
- **It never installs a boot entry.** Autostart stays an explicit act.
- **A stop wins.** `panel.stop` records the person's intent in memory for the session, and the
  automatic start refuses while it is set; `panel.start` clears it again. A panel that reappears
  after Stop is the behaviour that makes people distrust an automatic start, and the fix is to
  remember the intent rather than to shorten a delay. The flag is deliberately not persisted — a
  fresh dsh start is a fresh decision.

### Who may start and stop it

`panel.start` and `panel.stop` ask the *installed* autostart entry first. They fall back to the CLI's
`up`/`down` only when nothing supervises the panel — the out-of-the-box path, where the CLI is the
only thing that can start one.

**Whoever supervises the panel is who may change its state.** An entry with a restart policy reads a
CLI `down` as an unexpected death and starts the panel again seconds later, so "Stop the panel" comes
back on its own. The mirror is just as wrong: a CLI `up` starts a panel the entry cannot then stop or
observe.

So the verbs follow the mechanism and the entry's own state, read before acting:

| mechanism | start | stop |
| --- | --- | --- |
| `systemd-user`, `systemd-system` | `systemctl start` (not running) or `restart` (active) | `systemctl stop` |
| `launchd-agent`, `launchd-daemon` | `kickstart` or `kickstart -k` | `kill` |
| `windows-task` | `schtasks /Run` | CLI `down` |
| `.desktop`, `Run` value, container | CLI `up` | CLI `down` |

`start` versus `restart` is decided by probing, and that trigger is a 2 s health probe: a merely slow
panel must not be restarted, and restarting it would stop the servers it supervises.

Once the entry's command returns, the call polls `/healthz` — a `Type=exec` unit counts as started
before it binds its port — and stops as soon as the panel answers, about a second in practice. The 20 s
is only the ceiling for a panel that never answers. A stop follows the same rule with a 5 s ceiling: if
the entry's stop ran but the panel still answers, it was not the panel that entry supervises, and the
CLI's `down` finishes the job.

<details>
<summary><b>Why each mechanism is shaped that way</b></summary>

A Windows scheduled task is the one place Start may not recover a wedged panel. Measured on Windows 11:
`/End` asks the task to shut down in no form a program can observe (a PowerShell `trap` never ran)
and, while reporting success, leaves child processes alive. The task is registered
`MultipleInstancesPolicy=IgnoreNew`, so `/Run` on a running instance does nothing, and `schtasks` has
no graceful restart — so Start on a wedged Windows panel reports that it did not answer instead of
recovering it.

Mechanisms that start the panel from outside their own control — a `.desktop` file, a `Run` value, a
container restart policy — have no stop to offer at all.

**An installed entry can still be supervising nothing.** If the panel was started by something else (a
hand-run `up`, a distro unit, another supervisor), the entry's stop returns 0 having stopped nothing,
because there is nothing it started. The helper waits for the recorded pid to go and falls back to the
CLI's `down` when it does not; starting over a live panel is what leaves the entry failed while the old
process keeps the port.

</details>

`panel.takeover` replaces an answering panel with the preferred copy. Stopping the old panel also stops
the non-persistent servers it supervises — this dsh only if it is one, which an entry this plugin
manages is not: it is written `persistent: true`, so it survives the panel and the session stays up.
A detached helper does the work and logs to `bin/panel-takeover.log`.

**The guard has two questions, and they are not the same one.** *Would a panel come back?* Only an
`autostart` entry starts one, and the entry that does it is the **managed** one — so that is what is
asked. It used to ask `selfEntryId()` instead, i.e. whether the *answering* panel had spawned this
process, which refused every replacement of a panel started by anything else (a hand-run `up`, a
distro unit, another supervisor) — the exact case the button exists for. *Would this session survive?*
`down` stops every non-persistent server, so a session the panel spawned without `persistent` would
not be there to see the new panel; that is only a fact when the panel really spawned us, which is
where `selfEntryId()` belongs.

**It stops and starts through the installed entry, never the CLI.** `Restart=always` and `KeepAlive`
treat the CLI's `down` as a death the entry did not cause, so the panel comes back behind the swap —
and the CLI's `up` then starts one the entry does not supervise. The unit's own run never started the
answering process, so it reports `enabled-failing` while a panel is healthy, and keeps reporting it.
`bootControl('stop')` and `bootControl('start')` supply the steps and the helper carries them.

**An installed entry can still be supervising nothing.** If the panel was started by something else —
a hand-run `up`, a distro unit, another supervisor — the entry's stop returns 0 having stopped
nothing, because there is nothing it started to stop. The helper therefore waits for the recorded pid
to go, and falls back to the CLI's `down` when it does not: starting over a live panel is what leaves
the entry failed while the old process keeps the port. The CLI remains the path when nothing is
installed, and now also when what is installed does not own the process.

`panel.start`, `panel.takeover` and `cli.installGlobal` answer a *successful* envelope whose payload
can still carry `ok: false` — the page reads the payload's `detail`/`output` rather than trusting
`envelope.ok`, so a refused control action says why instead of looking like a no-op.

## The console is readable when nothing else is

A panel that is up but misbehaving is exactly when its API is hardest to reach: the token may be
stale, `writeVia` may be `file`, and the thing that explains the symptom is what the panel printed
while starting. So `panel.console` reads `<root>/.hh/.logs/home-hosted.log` off disk — no session, no
API token, no CLI, and no dependence on the panel answering — and the `panel_logs` agent tool exposes
it. It reads one rotation too (`<log>.1`), because the end of the file that just rotated away is
usually where a crash is, and it matches `home-hosted logs` line for line (verified against a real
panel at every count).

The read **grows its window** rather than sizing one from the count. A line's length is unbounded —
a stack trace, a JSON dump or a verbose error is one line and can be kilobytes — so a window sized
per *line* silently returns fewer lines than asked for: on 500 lines of ~2 KB, `lines: 100` returned
50. The window instead grows backwards until `limit` lines are present or the file start is reached,
so a bounded request never reads an unbounded file and a short line still stops after one block
(20 lines of a 37.9 MB log reads 64 KiB). Home-hosted's own `readTail` grows for the same reason.

The rotation is joined the way **concatenating the files** joins it, not by gluing two line arrays.
A panel killed mid-write leaves `.1`'s last line unterminated, and concatenation makes that line and
the live file's first line one line (`rot2-partial` + `live1` → `rot2-partiallive1`); array-joining
invents a line break the log never had, and then "the last 2 lines" is one short. Sufficiency is
therefore counted in **separators** (`limit + 1`), the same test `logs` makes — counting lines stops
one early for exactly that reason.

A missing log is an empty one, not an error: a panel that has just started has nothing to say, and
reporting that as a failure would make the one diagnostic that always works look broken. The new tool
is **not** added to an existing settings file's allow-list — a tool that did not exist when that file
was written could not have been deselected, but granting it silently would expand a deliberate
selection, so the page's checkbox is how it is chosen.

## What `/_hh` does not offer, deliberately

`/_hh` is the one unauthenticated surface a local caller can use, and it is deliberately small. Read
out of `src/api/control.ts` (mounted before the `/api/*` guard in `src/app.ts`) at the pinned release,
it registers **seven** routes: `POST /shutdown`; `POST /servers/:id/{start,stop,restart,free-port}`;
and `GET /backups`, `POST /backups`, `POST /backups/restore`. Every one needs the token from
`run.json` plus a loopback peer, which is the whole point — a local `down` needs no session, password
or API token. (The three backup routes arrived in 0.9.5; this page said "exactly four" long after
that stopped being true, which is why the count is now quoted per release rather than as an idea.)

`free-port` and `restart` are the two this plugin uses, both through the CLI rather than by calling
`/_hh` itself.

There is **no local-token path to the reverse proxy, TLS, notifications or the config** — those live
behind `/api/*` and a real credential. So a plugin capability over any of them would have to mint a
token and speak `/api`, and it must not add an unauthenticated `/api` route of its own to avoid that
— that is the rule the plugin is built on (the CLI drives a running panel through `/_hh`, never
`/api`). `_acme` is the only other route outside the guard (loopback-only, credentials the panel
generates, a single `/:action` for DNS-01); this plugin never touches it.

The practical consequence for a foreign panel is the three mechanisms `docs/WORKSPACES.md` lists: its
config file, its own CLI, or a token the user is asked about. A panel the user has not confirmed is
never reached by a fourth route invented here.

## Two RPC endpoints have no caller, and that is fine

`servers.get` and `entries.restore` are handled by the service, typed in `RpcEndpoint`, and tested —
but no client or agent tool invokes either, which is the shape worth checking rather than assuming.

Both are **redundant surface, not unreachable capability**:

- `entries.restore`'s job is reached through `entries.remove`, which restores an entry this plugin
  merely adopted instead of deleting it (`removeManagedEntry` → the `adopted` branch). That is proven
  behaviourally, not by reading: `test/service` removes an adopted entry and asserts the panel got no
  `DELETE` and the entry's own `onPortConflict` came back.
- `servers.get` returns one entry's view, and `servers.list` — which every consumer uses — returns
  every entry's view for the workspace.

They are left in place rather than deleted: they are a coherent RPC surface for a caller that wants
one entry, deleting them is a wire change for no user-visible gain, and the capability each names is
already reachable. Recorded here so the next reader does not have to re-derive whether it was an
oversight.

## Credentials

home-hosted keeps only a credential's hash, so one this plugin did not create can never be
recovered. On the first write with none enrolled, the plugin creates its own **named account** with
`home-hosted account create dsh-home-hosted --scope read,lifecycle,config,proxy,admin --json`,
reads the value out of the one JSON document on stdout, and keeps it 0600 in its own state directory.
It is never rendered, logged, or embedded in a unit file.

**Why an account and not a token** (the two things 0.20.0 offers) — decided by measurement, not by
intent. A token is the API half only and never signs in to the UI, which is what this plugin wants,
but a token **cannot authenticate at all**: bearer auth resolves `<id>:<secret>` through
`accountFromBearer` -> `verifyAccountSecret` -> `account(id)`, which reads `accounts[]` only, and
`token create` writes an `apiTokens[]` entry without one. Measured on a live 0.20.2 panel:
`account create probe` -> `Bearer probe:<secret>` **200**; `token create dsh-home-hosted` ->
`Bearer dsh-home-hosted:<secret>` **401**, still 401 after a full panel restart, with `account ls`
listing no such account. Earlier releases of this plugin minted tokens on that assumption, which is
why credential enrolment looped on `TOKEN_RECLAIM_UNVERIFIED`: every reclaim minted another
credential the panel could never accept. The sign-in password an account also carries is not a
practical concern here — the secret is generated, never printed by this plugin, and 0600 in its own
state directory — so the account is the only workable choice. The scope set is named explicitly
because `account create` requires it, and this plugin drives the whole panel, so it asks for all five.

Two facts about that CLI are load-bearing, read out of its source and then proved against the real
binary rather than guessed from `--help`. A bearer value is **`<id>:<secret>`**, split on the first
colon, and a bare token is refused (measured: `Bearer dsh-home-hosted:<token>` answers 200, the same
value without the id answers 401). And `account create` **refuses an id that already exists** — which
is the state after this plugin's state directory is cleared while the panel still holds the hash — so
a duplicate is healed by revoking its own id and creating once more, never by reporting a hard failure.
Every command also peels `--home <dir>` off and turns it into `HHOSTED_HOME`, which is what makes the
secrets file, `run.json` and every workspace's config live under the directory this plugin passes, so
plugin and CLI always agree on where state is. A workspace-scoped command (`start`, `stop`) also takes
`--workspace`.

The token state the page shows is measured, not assumed. When the panel answers, the plugin proves its
token with a non-mutating `listServers()`: a refusal is `stale` and the write path drops to the config
file, while a panel that never answered leaves the state `unknown` — a timeout is not a refusal, and
`tokenVerified` records whether a proof actually happened.

A refused token, or a hash this plugin never had, is replaced by `panel.reclaimToken`: the same
`account create` when its own id is free, and otherwise `account reset`, proved against the panel
before the refreshed status is returned. The reclaim path rotates **both** credential kinds for its
own id — the account, and any token an earlier release left in `apiTokens[]` — so the only credential
carrying the id afterwards is the one it just received and stored; leftovers were how a stale hash kept
shadowing a fresh mint.

`account reset` rather than revoke-then-create, for two measured reasons. Revoking an account **ends
its sessions**; rotating the secret replaces the hash in place. And `account revoke` refuses to remove
*the last account that can sign in* — the exact state of a home whose only credential is this
plugin's — so clearing before minting would strand such a panel with no way to re-enrol. `reset` has
no such guard, and it prints the new secret, so the plugin never invents one.

Every token operation on one state directory is serialised; two concurrent mints used to leave the
stored plaintext and the panel's hash disagreeing, and nothing could ever recover. A failed write
replaced nothing, so the previously stored token is kept — it may still be the panel's.

Only a panel that was never started is refused: a missing or refused token is itself a common reason
the panel cannot be reached, so requiring it to answer would make the repair impossible in exactly the
case it exists for. A panel that is up but silent gets the token enrolled without a proof, and the page
says so rather than claiming a verification it did not take.

## The panel's UI is changed by the panel's own CLI

`ui.manage` shells out to `ui-switch` / `ui-update` / `ui-revert` rather than downloading a release and
installing a file. An official UI is named by its release asset (`--asset noc-console`, plus
`--repo`/`--tag` when it lives somewhere else), and the panel then picks the release matching its own
version, matches the asset name and verifies the archive — the version logic stays in one place instead
of being reimplemented against the GitHub API here. `--file` stays for a local build, which is the case
the CLI cannot cover.
