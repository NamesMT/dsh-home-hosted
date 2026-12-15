# Agent tools

What the model is given, and what gates it.

Related: [server entries](ENTRIES.md)

## Tools, and what merges into what

`servers_lifecycle` carries start/stop/restart, `servers_edit` carries create/update/delete,
`maintenance` carries the panel's own upkeep (boot entry, UI, agent skill), `panel_logs` reads the
panel's console, and `status` is the read-only way to see every workspace and its servers.

Every tool registers. Two gates decide whether a mutating call runs: this plugin's own
`agentTools.autoApprove` (a ticked tool skips the prompt) and then the session's permission mode, so
below Full access an unticked tool still asks and still fails closed.

Every tool is registered; `agentTools.enabled` is the one master switch, for a person who wants the
tokens back. There is no per-tool removal: a tool that is absent cannot be discovered, and the whole
set costs about 540 characters of description.

`maintenance` is the one tool whose effect reaches beyond this dsh session — it installs the Agent
Skills folder that agents *outside* dsh scan to discover the panel. Its `ui-status` and `skill-status`
actions are read-only (`READ_ONLY_ACTIONS`), because the page asks on open and a status read must not
prompt.

## Writing a tool description

A description is read at the approval prompt, so each is one line a person can glance at: what the
tool does, and only the consequence they could not predict (restarting this session's own entry ends
it; installing an entry stops the panel). Mechanics belong in the argument schemas and the docs.

Structured parameters are declared as objects, never as `type: 'json'`: an author-only `json` node
projects to a schema with no `type` at all, and the runtime then delivers something the handler
cannot read. A declared object is validated before the handler runs, so a wrong shape is rejected
with the parameter named. Tests call handlers directly, so they cannot catch either mistake — read
the projected schema when adding a parameter.

## Approvals follow the session's sandbox

A mutating agent tool asks the approval service only when the calling session is *not* already
`danger-full-access` (`ctx.sandboxPolicy.resolve({ session })`). Asking anyway makes a Full-access
run fail whenever the deployment's approvals auto-reject, because the session has already granted
exactly what the tool is asking about.

Below full access the tool still asks and still fails closed, and the refusal names the mode and the
remedy.
