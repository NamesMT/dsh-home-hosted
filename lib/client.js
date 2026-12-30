window.__ModuleLoader__.load({ id: "dsh-home-hosted", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";var at=Object.defineProperty;var Gn=Object.getOwnPropertyDescriptor;var Kn=Object.getOwnPropertyNames;var qn=Object.prototype.hasOwnProperty;var Yn=(e,t)=>{for(var n in t)at(e,n,{get:t[n],enumerable:!0})},Jn=(e,t,n,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Kn(t))!qn.call(e,r)&&r!==n&&at(e,r,{get:()=>t[r],enumerable:!(o=Gn(t,r))||o.enumerable});return e};var Zn=e=>Jn(at({},"__esModule",{value:!0}),e);var zo={};Yn(zo,{apply:()=>jo,inject:()=>$o});module.exports=Zn(zo);var O=require("react/jsx-runtime");function ve({size:e=14,children:t}){return(0,O.jsx)("svg",{width:e,height:e,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.4,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",children:t})}var st="M2.6 6.9 8 2.6l5.4 4.3M3.9 6.4v6.2a.6.6 0 0 0 .6.6h2.1V9.9h2.8v3.3h2.1a.6.6 0 0 0 .6-.6V6.4";function We(e){return(0,O.jsx)(ve,{...e,children:(0,O.jsx)("path",{d:st})})}function vt(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("rect",{x:"2.2",y:"3",width:"11.6",height:"7.6",rx:"1.6"}),(0,O.jsx)("path",{d:"M6.6 13.4h2.8M8 10.6v2.8"})]})}function bt(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("path",{d:"M8 2.4v5.2"}),(0,O.jsx)("path",{d:"M11.6 4.4a5 5 0 1 1-7.2 0"})]})}function yt(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("rect",{x:"2.2",y:"2.8",width:"11.6",height:"10.4",rx:"1.6"}),(0,O.jsx)("path",{d:"M5.2 6.9l1.8 1.8-1.8 1.8M8.7 10.5h2.2"})]})}function _e(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("path",{d:"M8 2.3l5.4 2.9L8 8.1 2.6 5.2z"}),(0,O.jsx)("path",{d:"M2.6 8.6l5.4 2.9 5.4-2.9"}),(0,O.jsx)("path",{d:"M2.6 11.4l5.4 2.9 5.4-2.9"})]})}function wt(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("path",{d:"M13.4 9.4A5.5 5.5 0 1 1 12.2 4.4"}),(0,O.jsx)("path",{d:"M12.8 1.7v2.9h-2.9"})]})}function St(e){return(0,O.jsx)(ve,{...e,children:(0,O.jsx)("path",{d:"M6.2 3.8L10.4 8l-4.2 4.2"})})}function kt(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("path",{d:"M6.6 3.4H3.4v9.2h9.2V9.4"}),(0,O.jsx)("path",{d:"M9.4 3.4h3.2v3.2M12.6 3.4L7.8 8.2"})]})}function Te(e){return(0,O.jsxs)(ve,{...e,children:[(0,O.jsx)("path",{d:"M8 2.6l5.7 10.2H2.3z"}),(0,O.jsx)("path",{d:"M8 6.4v3.1M8 11.5h.01"})]})}function xt(e){return(0,O.jsx)(ve,{...e,children:(0,O.jsx)("path",{d:"M3 8.4l3.3 3.3L13 5"})})}var $e="homeHosted",it={tab:"Home Hosted",loading:"Loading\u2026",refresh:"Refresh",retry:"Retry",errorTitle:"Error",statusUnavailable:"The panel did not answer.",yes:"Yes",no:"No",copy:"Copy",copied:"Copied",details:"Details",uiStyleLabel:"Page style",uiStyleDetailed:"Detailed",uiStyleCompact:"Compact",workspacesTitle:"Workspaces",workspacesHint:"Every workspace this panel serves. Viewing one decides what this page lists.",workspacesViewLabel:"Workspace to view",workspacesEmpty:"The panel reports no workspaces yet.",workspacesManagedTag:"managed by the plugin",workspacesViewingTag:"viewing",workspacesCounts:"{servers} servers \xB7 {running} running",workspacesCountsFile:"{servers} in the config files",workspacesDegraded:"The panel is not answering, so these counts \u2014 and the entry list below \u2014 come from the workspace config files, not from live state.",workspaceLegacyTitle:"This state root still uses the pre-0.7 layout",workspaceLegacyBody:"home-hosted 0.8 no longer relocates it, and the plugin cannot read or write these files until they move into .hh. Install the latest 0.7.x once \u2014 its first run does the move \u2014 then start this release. Nothing has been changed or deleted.",sigPanel:"Panel",sigAutostart:"Autostart",sigEntry:"{id} entry",stateAnswering:"answering",stateNotAnswering:"not answering",stateManaged:"managed",stateNotManaged:"not managed",stateWebOnly:"web only",panelTitle:"Panel",panelCopy:"Which copy runs the panel",panelCopyHint:"The pinned copy ships with this plugin; the global one is on PATH.",optionsPreferPinned:"Pinned dependency",optionsPreferGlobal:"Global install",optionsRecommended:"recommended",optionsConfigOverride:"The plugin row sets homeHostedCommand, and that always wins.",optionsInstallLabel:"Install a global copy",optionsInstallHint:"No global install was found. Install the pinned range, then choose it above:",optionsInstall:"Install globally",panelHome:"Panel root",panelUrl:"URL",panelVersion:"Version",panelPid:"PID",panelWriteVia:"Writes via",panelToken:"Panel account",panelCliSource:"CLI",panelCliPath:"CLI path",panelCliConfig:"configured command",panelCliDependency:"pinned dependency",panelCliPathSource:"global install (PATH)",panelCliMissing:"not found",panelCliNotPinned:"This host resolved a global home-hosted instead of the pinned copy ({range}).",panelCliUnsupported:"This home-hosted is older than the oldest release the plugin supports.",panelCliLauncherFailed:"The boot launcher did not answer, so a boot entry may fail to start the panel.",panelPort:"Panel port",panelPortHint:"Only changeable while the panel is stopped.",panelPortFree:"Leave empty to use the port in the config.",panelPortInvalid:"Enter a port between 1 and 65535.",panelStart:"Start the panel",panelStop:"Stop the panel",panelStopTitle:"Stop the running panel?",panelImpactScope:"Workspace {workspace} only. Other workspaces are affected too.",panelImpactStops:"Stops with panel",panelImpactStays:"Stays running",panelImpactUnknown:"Impact unknown",panelStopBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running only if persistence is active and still enabled. If an autostart entry is installed, it stops the panel itself, so it stays down.",panelStopping:"Stopping the panel\u2026",panelStopped:"The panel stopped.",panelStopFailed:"The panel did not stop: {message}",panelStartFailed:"The panel did not start: {message}",panelReplaceFailed:"The panel was not replaced: {message}",panelInstallFailed:"Installing home-hosted globally failed: {message}",panelRootLegacy:"Adopted from ~/.home-hosted. Choose another state directory above to give this dsh its own panel.",skillsDshLabel:"Teach dsh sessions to drive the panel",skillsDshHint:"Installs the home-hosted agent skill into dsh's own skills root, pointing at this panel. The panel keeps it current after an upgrade.",skillsDshFailed:"The skill in dsh's skills root could not be updated: {detail}",skillsOthersHint:"Other coding agents on this machine (Claude Code, Codex, Cursor, \u2026) find the panel only once the skill is in their roots. That choice reaches beyond dsh, so it is yours to make.",skillsOthersInstall:"Install for other agents",skillsOthersRemove:"Remove from other agents",skillsNotInstalled:"not installed",skillsInstalled:"installed",skillsInstalledVersion:"installed {version}",skillsInstalledOther:"installed {installed} \u2014 this release is {version}",panelHomeField:"Panel state directory",panelHomeHint:"Leave blank for automatic selection. Applying switches panels and leaves the old panel running.",panelHomeEnv:"HHOSTED_HOME is set for this dsh, and it decides the state directory.",panelHomeApply:"Apply",confirmStop:"Stop",panelOutdated:"Outdated panel",panelReplace:"Restart with {copy}",panelCopyPinned:"pinned dependency",panelCopyGlobal:"global install",panelTakeoverTitle:"Restart the running panel?",panelTakeoverBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running only if persistence is active and still enabled. Needs the {id} entry adopted with autostart on.",confirmCancel:"Cancel",confirmReplace:"Restart",writeViaApi:"authenticated API",writeViaFile:"config file",writeViaNone:"unavailable",tokenEnrolled:"enrolled",tokenPresent:"present",tokenAbsent:"absent",tokenStale:"stale",tokenUnknown:"unknown",panelTokenWarningTitle:"The shared agent account needs attention",panelTokenWarnAbsent:"There is no shared agent account, so this page cannot use the panel's API. The plugin makes it when it first starts the panel, but not again after you remove it. Creating it lets every agent and tool you run on this machine read, start, stop and configure your servers, and publish them through the reverse proxy. Configuring a server can run any command.",panelTokenScopes:"Every agent and tool you run on this machine would get what \u201Cagents\u201D may do: {scopes}. If you made that account for something else, narrow or remove it first.",panelTokenWarnPresent:"The shared account \u201Cagents\u201D exists, but it is disabled or its secret is not kept on this machine. Replacing the secret disconnects anything that uses the old one.",panelTokenWarnStale:"The panel refused the credential kept on this machine. Setting up the shared account again creates it, or replaces its secret and disconnects anything that uses the old one.",panelTokenWarnUnreachable:"The plugin could not reach the panel to check its credential, so it cannot read or write the panel; the panel may need starting. Setting up the shared account creates it, or replaces its secret if this machine has no working one, which disconnects anything that uses the old one.",panelTokenWarnPanelDown:"The panel is not answering right now, so it may need starting too.",panelTokenRegenerate:"Set up shared account",panelTokenRegenerated:"The shared agent account is ready.",panelTokenRegenerateFailed:"The shared account was not set up: {message}",panelFirstRunPasswordTitle:"The panel is still using its first-run password",panelFirstRunPasswordBody:"home-hosted generated this password when the panel first started and prints it once, on the machine that started the panel. This plugin started it for you, so here it is.",panelFirstRunPasswordAccount:"Sign in as",panelFirstRunPasswordLost:"The generated password is still in use, but its text is no longer recorded \u2014 a restored backup keeps the hash, not always the text \u2014 so it cannot be read back. Set a new one below; you do not need a terminal.",panelPasswordReset:"Set a new password",panelPasswordResetTitle:"New panel password",panelPasswordResetBody:"This password is now the panel's. Sign in with it \u2014 the panel picks it up immediately, and anyone already signed in was signed out.",panelPasswordResetOnce:"Copy it now: it is shown once and is not stored anywhere.",panelFirstRunPasswordChange:'Sign in with the account "{account}" and this password, then change it in Global settings \u2192 Authentication.',panelInstances:"{count} panels found",panelInstanceManaged:"managed by this plugin",panelInstanceOther:"another panel",panelInstanceParent:"Launched from",panelInstanceHosts:"hosts this dsh",inventoryFilter:"Search servers, panels, workspaces or ports",inventoryEmpty:"No matching servers",inventoryIncomplete:"A configuration error may have left this list incomplete or out of date.",inventoryTimeout:"Panel request timed out",panelInventory:"Show all discovered servers",panelInventoryRefresh:"Refresh all servers",panelChild:"Runs panel {home}",panelInspect:"Browse workspaces",panelConfigOnly:"Configuration only",panelInstancesHint:"Select a workspace to inspect its servers. Actions stay on the managed panel.",panelProcessRunning:"process running",panelNoProcess:"no live process found",serversUnhealthy:"Running but unhealthy",serversMaintenance:"Maintenance until {until}",serversAlertsPaused:"Alerts paused until {until}",serversPendingRestart:"Restart to apply",bootTitle:"Autostart",bootEnabled:"Enable autostart",bootUninstall:"Uninstall",bootSwitchMode:"Switch autostart",bootRecheck:"Re-check",bootMechanism:"Mechanism",bootMechanismAuto:"Automatic",bootMechanismAutoHint:"Picked from what this machine can actually use, preferring a mechanism that starts before you log in.",bootMechanismAutoPicks:"The next install would use {mechanism}.",bootState:"State",bootStateNotInstalled:"not installed",bootStateInstalledDisabled:"installed, off",bootStateEnabledRunning:"enabled, running",bootStateEnabledFailing:"enabled, failing",bootStateUnsupported:"unsupported",bootBootCapable:"Starts before login",bootPrivileged:"This process can install it",bootUnitPath:"Unit path",bootCommandsLabel:"Install by hand",bootCommandsExplain:"This process cannot elevate. Run these commands to install autostart:",bootRequestedNotInstalled:"Autostart is requested, but no boot entry is installed.",bootHandover:"Stops the panel this plugin started and starts it through the entry instead. Persistent entries keep running, so this session stays up; the page shows the panel again once it answers.",bootSwitchRetires:"Stops the panel and removes the previous autostart entry. Persistent entries keep running, so this session stays up; the page shows the panel again once the entry starts one.",bootActionInstall:"install",bootActionUninstall:"uninstall",bootAttemptFailed:"{action} failed",bootAttemptSucceeded:"{action} succeeded \u2014 {detail}",bootAttemptNoDetail:"The host did not explain the refusal.",bootAttemptCommands:"Run these yourself:",panelActionOutput:"Panel output",pluginStartupTitle:"Startup",panelPortConflictTitle:"Port {port} is in use, so the panel could not start",panelPortConflictGone:"Nothing is listening on that port any more \u2014 start the panel again.",panelPortConflictProtected:"managed here",panelPortClaim:"Free port {port}",panelPortClaimTitle:"Stop what holds port {port}?",panelPortClaimBody:"Those processes are stopped, and the panel is started again. Anything they were serving stops with them, and this cannot be undone.",confirmClaimPort:"Stop it and start the panel",panelSettingsTitle:"Panel settings",bootSubsectionNote:"Choose how the panel starts at boot or sign-in.",entriesSubsectionNote:"What this plugin manages inside the panel. The {id} entry is this dsh itself.",pluginSettingsTitle:"Plugin settings",pluginStartWithDsh:"Start the panel when dsh starts",pluginStartWithDshHint:"When dsh launches and the panel is not already answering, it is started for you, so it is ready when you open this page. Nothing is installed on your machine.",pluginStartWithDshVsBoot:"This only lasts while dsh runs. To keep the panel up through a reboot with no dsh at all, use Autostart under Panel settings instead.",pluginStartWithDshLast:"Last automatic start: {detail}",entriesTitle:"Managed entry",networkTitle:"Remote access",networkBind:"Bind address",networkLocal:"Local only",networkLan:"LAN (automatic)",networkCustom:"Custom IPv4 address",networkHosts:"Additional trusted hosts",networkBadIp:"Enter a concrete IPv4 address assigned to this machine.",networkBadHost:"Invalid host \u201C{host}\u201D. Use a domain or host with an optional port.",networkHint:"One host per line, without https:// or a path. For a reverse proxy on this machine, keep Local only and trust its domain.",networkRestart:"Restart dsh after saving. Keep authentication enabled for remote access.",networkOffline:"Start the panel to edit remote access.",entriesManage:"Manage {id}",entriesManageNote:"Hands {id} to home-hosted: boot autostart, panel control, port reclaim.",entriesManageDesktop:"Available for dsh web only. Desktop starts its own profile, so it is never one of the panel's entries \u2014 servers are still managed here.",entriesManageWinWarning:"On Windows, `{id}` is managed via the `kill` onPortConflict policy, so when it is restarted detached by another plugin it may briefly fail to boot while home-hosted reclaims the process and port.",entriesExists:"exists",entriesMissing:"missing",entriesManaged:"managed",entriesUnmanaged:"unmanaged",entriesDrift:"drift",entriesNotRunning:"not running",agentTitle:"Agent tools",skillsTitle:"Agent skill",agentMaster:"Let the agent use these tools",agentApproval:"Reads never ask. Tick a kind of change to allow running without approval ask. Outside Full access, changing another panel or stopping this session still requires approval.",instancesNoticeLabel:"Tell the agent about other panels",instancesNoticeHint:"Shares the panel list in prompts and enables the panels shortcut. The agent defaults to the managed panel.",agentClassLifecycle:"Start, stop, restart",agentClassConfig:"Declare and change servers",agentClassMaintenance:"Panel upkeep",agentClassDescLifecycle:"Start, stop or restart a server, free its port, deploy it, run or stop a job.",agentClassDescConfig:"Declare, change or remove servers and jobs, their secrets, imports and config migrations.",agentClassDescMaintenance:"The panel itself: its web UI, backups, accounts and tokens, agent skills, settings and the reverse proxy, which can publish a service.",serversTitle:"Servers",serversCount:"{running} of {total} running",serversHintPanel:"Entries are managed in the home-hosted panel:",serversHintNoPanel:"Entries cannot be managed right now: the panel is not running.",serversEmpty:"The panel reports no servers.",serverLogs:"View logs",serverCrashHint:"Check the last exit and startup logs before restarting.",serverProbeHint:"Check that the configured probe matches the listening port and health endpoint.",serverConflictHint:"Check dependencies and port ownership before retrying.",serverExitSignal:"Terminated by {signal}",serverExitCode:"Exit code {code}",serverRetryAt:"Next retry at {time}",serverUnhealthySince:"Unhealthy since {time}",serversStopped:"Stopped by the panel",serversStoppedByPanel:"The panel gave up on this entry because it never passed its health check. Starting it again clears the flag.",serversPid:"PID",serversUrl:"URL",serversCommand:"Command",serversArgs:"Args",serversCwd:"Working dir",serversPort:"Port",serversOnPortConflict:"On port conflict",serversAutostart:"Autostart",serversPersistent:"Persistent",serversPersistentHint:"Configured to stay running across panel restarts. A pending persistence change applies on the next server start.",serversHealth:"Health",serversRestartPolicy:"Restart",serversRecentEvents:"Recent events",serversNotListed:"not listed",serversDependsOn:"Depends on",serversRequiredBy:"Required by",serversConfiguration:"Configuration",serversRawConfig:"Raw config",serversDisabled:"disabled",serversEnabled:"enabled",serversHealthHttp:"HTTP {status} on {path}",serversHealthHttpBelow:"HTTP <{status} on {path}",serversHealthHttpProbe:"HTTP probe on {path}",serversHealthPort:"port {port}",serversHealthProbe:"port probe",serversHealthEvery:"every {seconds}",serversRestartSummary:"{retries} retries \xB7 {base} \u2192 \xD7{factor}",serversStart:"Start",serversStop:"Stop",serversRestart:"Restart",restartDshConfirm:"Stop this dsh session and restart {id} under the panel? Reconnect after restart.",serversWorkspace:"Workspace",serversAdd:"Add server",serversEdit:"Edit",serversEditTitle:"Edit {id}",serversCreateTitle:"Add a server",serversEditorHint:"Only the fields you change are written. These are the common ones \u2014 the panel link above edits every field, including bootstrap, env files, resources and restart policy.",serversCreate:"Create",serversSave:"Save",serversDelete:"Delete",serversDeleteTitle:"Delete {id}?",serversDeleteBody:"This removes the entry from workspace {workspace}. A running server is stopped with it.",serversDeleteGo:"Delete",serversFreePort:"Free port",serversFreePortTitle:"Free port {port}?",serversFreePortBody:"Stops whatever holds the port, unless the panel supervises it. Processes get SIGTERM first, then a forced stop.",serversFreePortGo:"Free",serversPortFreed:"Port {port} is free.",serversPortHeld:"Port {port} is still held.",serversPortSkipped:"The listener belongs to a server the panel supervises, so it was left alone.",serversPortRefused:"The port was not freed: {message}",fieldId:"Id",fieldIdHint:"Lowercase letters, digits, `_` and `-`; unique inside the workspace.",fieldIdInvalid:"An id starts with a lowercase letter or digit and uses only a-z, 0-9, _ and -.",fieldLabel:"Label",fieldCommand:"Command",fieldArgs:"Arguments",fieldArgsHint:"One argument per line.",fieldCwd:"Working directory",fieldPort:"Port",fieldPortHint:"Empty means the entry has no port.",fieldPortInvalid:"Enter a port between 1 and 65535, or leave it empty.",fieldPersistent:"Keep running when the panel stops",fieldUnchanged:"Leave unchanged",fieldManagedPolicy:"The plugin manages startup, persistence and port conflicts for this entry.",editOffline:"Live settings unavailable. Your draft is here. Wait for the panel to reconnect before saving.",editCwdUnchanged:"A blank directory keeps the existing path. Enter . to use the project directory.",editStale:"Settings changed while editing. Close and reopen to review the latest values.",editChanges:"Changes: {fields}",editNextStart:"Applies on next start: {fields}. Saving will not restart the server.",fieldAutostart:"Start with the panel",fieldOnPortConflict:"On port conflict",fieldInherit:"Inherit",fieldRequired:"Id and command are required."},Pt={tab:"Home Hosted",loading:"\u52A0\u8F7D\u4E2D\u2026",refresh:"\u5237\u65B0",retry:"\u91CD\u8BD5",errorTitle:"\u9519\u8BEF",statusUnavailable:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\u3002",yes:"\u662F",no:"\u5426",copy:"\u590D\u5236",copied:"\u5DF2\u590D\u5236",details:"\u8BE6\u60C5",uiStyleLabel:"\u9875\u9762\u6837\u5F0F",uiStyleDetailed:"\u8BE6\u7EC6",uiStyleCompact:"\u7D27\u51D1",workspacesTitle:"\u5DE5\u4F5C\u533A",workspacesHint:"\u6B64\u9762\u677F\u63D0\u4F9B\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u3002\u67E5\u770B\u54EA\u4E2A\u5C31\u5217\u51FA\u54EA\u4E2A\u3002",workspacesViewLabel:"\u8981\u67E5\u770B\u7684\u5DE5\u4F5C\u533A",workspacesEmpty:"\u9762\u677F\u5C1A\u672A\u62A5\u544A\u4EFB\u4F55\u5DE5\u4F5C\u533A\u3002",workspacesManagedTag:"\u7531\u63D2\u4EF6\u7BA1\u7406",workspacesViewingTag:"\u6B63\u5728\u67E5\u770B",workspacesCounts:"{servers} \u4E2A\u670D\u52A1\u5668 \xB7 {running} \u4E2A\u8FD0\u884C\u4E2D",workspacesCountsFile:"\u914D\u7F6E\u6587\u4EF6\u4E2D {servers} \u4E2A",workspacesDegraded:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\uFF0C\u56E0\u6B64\u8FD9\u4E9B\u8BA1\u6570\u2014\u2014\u4EE5\u53CA\u4E0B\u65B9\u7684\u6761\u76EE\u5217\u8868\u2014\u2014\u6765\u81EA\u5DE5\u4F5C\u533A\u914D\u7F6E\u6587\u4EF6\uFF0C\u800C\u4E0D\u662F\u5B9E\u65F6\u72B6\u6001\u3002",workspaceLegacyTitle:"\u8BE5\u72B6\u6001\u76EE\u5F55\u4ECD\u662F 0.7 \u4E4B\u524D\u7684\u5E03\u5C40",workspaceLegacyBody:"home-hosted 0.8 \u4E0D\u518D\u8FC1\u79FB\u8BE5\u5E03\u5C40\uFF0C\u5728\u8FD9\u4E9B\u6587\u4EF6\u79FB\u5165 .hh \u4E4B\u524D\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u5B83\u4EEC\u3002\u8BF7\u5148\u5B89\u88C5\u5E76\u8FD0\u884C\u4E00\u6B21\u6700\u65B0\u7684 0.7.x\u2014\u2014\u5B83\u9996\u6B21\u8FD0\u884C\u5373\u5B8C\u6210\u8FC1\u79FB\u2014\u2014\u7136\u540E\u542F\u52A8\u672C\u7248\u672C\u3002\u4E0D\u4F1A\u6539\u52A8\u6216\u5220\u9664\u4EFB\u4F55\u5185\u5BB9\u3002",sigPanel:"\u9762\u677F",sigAutostart:"\u5F00\u673A\u81EA\u542F",sigEntry:"{id} \u6761\u76EE",stateAnswering:"\u54CD\u5E94\u4E2D",stateNotAnswering:"\u672A\u54CD\u5E94",stateManaged:"\u5DF2\u63A5\u7BA1",stateNotManaged:"\u672A\u63A5\u7BA1",stateWebOnly:"\u4EC5 web",panelTitle:"\u9762\u677F",panelCopy:"\u7531\u54EA\u4E2A\u526F\u672C\u8FD0\u884C\u9762\u677F",panelCopyHint:"\u56FA\u5B9A\u526F\u672C\u968F\u63D2\u4EF6\u4E00\u8D77\u5B89\u88C5\uFF1B\u5168\u5C40\u526F\u672C\u6765\u81EA PATH\u3002",optionsPreferPinned:"\u56FA\u5B9A\u4F9D\u8D56",optionsPreferGlobal:"\u5168\u5C40\u5B89\u88C5",optionsRecommended:"\u63A8\u8350",optionsConfigOverride:"\u63D2\u4EF6\u884C\u4E2D\u7684 homeHostedCommand \u4F18\u5148\u7EA7\u6700\u9AD8\uFF0C\u59CB\u7EC8\u751F\u6548\u3002",optionsInstallLabel:"\u5B89\u88C5\u5168\u5C40\u526F\u672C",optionsInstallHint:"\u672A\u627E\u5230\u5168\u5C40\u5B89\u88C5\u3002\u5B89\u88C5\u56FA\u5B9A\u7248\u672C\u8303\u56F4\u540E\uFF0C\u5728\u4E0A\u65B9\u9009\u62E9\u5B83\uFF1A",optionsInstall:"\u5168\u5C40\u5B89\u88C5",panelHome:"\u9762\u677F\u6839\u76EE\u5F55",panelUrl:"URL",panelVersion:"\u7248\u672C",panelPid:"PID",panelWriteVia:"\u5199\u5165\u65B9\u5F0F",panelToken:"\u9762\u677F\u8D26\u6237",panelCliSource:"CLI",panelCliPath:"CLI \u8DEF\u5F84",panelCliConfig:"\u914D\u7F6E\u7684\u547D\u4EE4",panelCliDependency:"\u56FA\u5B9A\u7684\u4F9D\u8D56\u7248\u672C",panelCliPathSource:"\u5168\u5C40\u5B89\u88C5\uFF08PATH\uFF09",panelCliMissing:"\u672A\u627E\u5230",panelCliNotPinned:"\u6B64\u5BBF\u4E3B\u89E3\u6790\u5230\u7684\u662F\u5168\u5C40 home-hosted\uFF0C\u800C\u4E0D\u662F\u56FA\u5B9A\u526F\u672C\uFF08{range}\uFF09\u3002",panelCliUnsupported:"\u6B64 home-hosted \u65E9\u4E8E\u63D2\u4EF6\u652F\u6301\u7684\u6700\u8001\u7248\u672C\u3002",panelCliLauncherFailed:"\u5F00\u673A\u542F\u52A8\u5668\u6CA1\u6709\u5E94\u7B54\uFF0C\u5F00\u673A\u9879\u53EF\u80FD\u65E0\u6CD5\u542F\u52A8\u9762\u677F\u3002",panelPort:"\u9762\u677F\u7AEF\u53E3",panelPortHint:"\u4EC5\u5728\u9762\u677F\u505C\u6B62\u65F6\u53EF\u4FEE\u6539\u3002",panelPortFree:"\u7559\u7A7A\u5219\u4F7F\u7528\u914D\u7F6E\u6587\u4EF6\u4E2D\u7684\u7AEF\u53E3\u3002",panelPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\u3002",panelStart:"\u542F\u52A8\u9762\u677F",panelStop:"\u505C\u6B62\u9762\u677F",panelStopTitle:"\u505C\u6B62\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelImpactScope:"\u4EC5\u5217\u51FA\u5DE5\u4F5C\u533A {workspace}\u3002\u5176\u4ED6\u5DE5\u4F5C\u533A\u4E5F\u4F1A\u53D7\u5F71\u54CD\u3002",panelImpactStops:"\u968F\u9762\u677F\u505C\u6B62",panelImpactStays:"\u7EE7\u7EED\u8FD0\u884C",panelImpactUnknown:"\u5F71\u54CD\u672A\u77E5",panelStopBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u4EC5\u5DF2\u542F\u7528\u6301\u4E45\u5316\u4E14\u4ECD\u4FDD\u6301\u8BE5\u8BBE\u7F6E\u7684\u8FDB\u7A0B\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u82E5\u5DF2\u5B89\u88C5\u81EA\u542F\u6761\u76EE\uFF0C\u505C\u6B62\u7531\u8BE5\u6761\u76EE\u6267\u884C\uFF0C\u56E0\u6B64\u4E0D\u4F1A\u518D\u88AB\u62C9\u8D77\u3002",panelStopping:"\u6B63\u5728\u505C\u6B62\u9762\u677F\u2026",panelStopped:"\u9762\u677F\u5DF2\u505C\u6B62\u3002",panelStopFailed:"\u9762\u677F\u672A\u80FD\u505C\u6B62\uFF1A{message}",panelStartFailed:"\u9762\u677F\u672A\u80FD\u542F\u52A8\uFF1A{message}",panelReplaceFailed:"\u9762\u677F\u672A\u80FD\u66FF\u6362\uFF1A{message}",panelInstallFailed:"\u5168\u5C40\u5B89\u88C5 home-hosted \u5931\u8D25\uFF1A{message}",panelRootLegacy:"\u6CBF\u7528\u4E86 ~/.home-hosted\u3002\u5728\u4E0A\u65B9\u9009\u62E9\u5176\u4ED6\u72B6\u6001\u76EE\u5F55\uFF0C\u53EF\u8BA9\u6B64 dsh \u4F7F\u7528\u81EA\u5DF1\u7684\u9762\u677F\u3002",skillsDshLabel:"\u8BA9 dsh \u4F1A\u8BDD\u5B66\u4F1A\u64CD\u4F5C\u9762\u677F",skillsDshHint:"\u628A home-hosted Agent \u6280\u80FD\u5B89\u88C5\u5230 dsh \u81EA\u5DF1\u7684\u6280\u80FD\u76EE\u5F55\uFF0C\u5E76\u6307\u5411\u6B64\u9762\u677F\u3002\u9762\u677F\u5347\u7EA7\u540E\u4F1A\u81EA\u52A8\u4FDD\u6301\u5B83\u4E3A\u6700\u65B0\u3002",skillsDshFailed:"\u65E0\u6CD5\u66F4\u65B0 dsh \u6280\u80FD\u76EE\u5F55\u4E2D\u7684\u6280\u80FD\uFF1A{detail}",skillsOthersHint:"\u672C\u673A\u4E0A\u7684\u5176\u4ED6\u7F16\u7A0B Agent\uFF08Claude Code\u3001Codex\u3001Cursor \u7B49\uFF09\u53EA\u6709\u5728\u5176\u6280\u80FD\u76EE\u5F55\u4E2D\u6709\u8BE5\u6280\u80FD\u65F6\u624D\u4F1A\u53D1\u73B0\u9762\u677F\u3002\u8FD9\u4E00\u9009\u62E9\u5F71\u54CD dsh \u4E4B\u5916\u7684\u8303\u56F4\uFF0C\u56E0\u6B64\u7531\u4F60\u51B3\u5B9A\u3002",skillsOthersInstall:"\u4E3A\u5176\u4ED6 Agent \u5B89\u88C5",skillsOthersRemove:"\u4ECE\u5176\u4ED6 Agent \u79FB\u9664",skillsNotInstalled:"\u672A\u5B89\u88C5",skillsInstalled:"\u5DF2\u5B89\u88C5",skillsInstalledVersion:"\u5DF2\u5B89\u88C5 {version}",skillsInstalledOther:"\u5DF2\u5B89\u88C5 {installed}\u2014\u2014\u5F53\u524D\u7248\u672C\u4E3A {version}",panelHomeField:"\u9762\u677F\u72B6\u6001\u76EE\u5F55",panelHomeHint:"\u9762\u677F\u4FDD\u5B58\u72B6\u6001\u7684\u4F4D\u7F6E\uFF08--home\uFF09\u3002\u7559\u7A7A\u5219\u81EA\u52A8\u9009\u62E9\u3002\u5E94\u7528\u540E\u63D2\u4EF6\u4F1A\u91CD\u65B0\u52A0\u8F7D\u5E76\u5207\u6362\u5230\u8BE5\u9762\u677F\uFF1B\u65E7\u76EE\u5F55\u4E0A\u4ECD\u5728\u8FD0\u884C\u7684\u9762\u677F\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u76F4\u5230\u4F60\u505C\u6B62\u5B83\u3002",panelHomeEnv:"\u6B64 dsh \u8BBE\u7F6E\u4E86 HHOSTED_HOME\uFF0C\u7531\u5B83\u51B3\u5B9A\u72B6\u6001\u76EE\u5F55\u3002",panelHomeApply:"\u5E94\u7528",confirmStop:"\u505C\u6B62",panelOutdated:"\u9762\u677F\u5DF2\u8FC7\u65F6",panelReplace:"\u4F7F\u7528{copy}\u91CD\u542F",panelCopyPinned:"\u56FA\u5B9A\u4F9D\u8D56",panelCopyGlobal:"\u5168\u5C40\u5B89\u88C5",panelTakeoverTitle:"\u91CD\u542F\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelTakeoverBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u4EC5\u5DF2\u542F\u7528\u6301\u4E45\u5316\u4E14\u4ECD\u4FDD\u6301\u8BE5\u8BBE\u7F6E\u7684\u8FDB\u7A0B\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u9700\u8981 {id} \u6761\u76EE\u5DF2\u88AB\u63A5\u7BA1\u4E14\u5DF2\u542F\u7528\u81EA\u542F\u3002",confirmCancel:"\u53D6\u6D88",confirmReplace:"\u91CD\u542F",writeViaApi:"\u5DF2\u8BA4\u8BC1 API",writeViaFile:"\u914D\u7F6E\u6587\u4EF6",writeViaNone:"\u4E0D\u53EF\u7528",tokenEnrolled:"\u5DF2\u767B\u8BB0",tokenPresent:"\u5DF2\u5B58\u5728",tokenAbsent:"\u4E0D\u5B58\u5728",tokenStale:"\u5DF2\u5931\u6548",tokenUnknown:"\u672A\u77E5",panelTokenWarningTitle:"\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\u9700\u8981\u5904\u7406",panelTokenWarnAbsent:"\u6CA1\u6709\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\uFF0C\u56E0\u6B64\u672C\u9875\u9762\u65E0\u6CD5\u4F7F\u7528\u9762\u677F API\u3002\u672C\u63D2\u4EF6\u9996\u6B21\u542F\u52A8\u9762\u677F\u65F6\u4F1A\u521B\u5EFA\u5B83\uFF0C\u4F46\u5728\u4F60\u79FB\u9664\u540E\u4E0D\u4F1A\u518D\u6B21\u521B\u5EFA\u3002\u521B\u5EFA\u540E\uFF0C\u4F60\u5728\u672C\u673A\u8FD0\u884C\u7684\u6240\u6709\u4EE3\u7406\u548C\u5DE5\u5177\u90FD\u53EF\u4EE5\u8BFB\u53D6\u3001\u542F\u52A8\u3001\u505C\u6B62\u548C\u914D\u7F6E\u4F60\u7684\u670D\u52A1\u5668\uFF0C\u5E76\u901A\u8FC7\u53CD\u5411\u4EE3\u7406\u5BF9\u5916\u53D1\u5E03\uFF1B\u914D\u7F6E\u670D\u52A1\u5668\u7B49\u540C\u4E8E\u53EF\u4EE5\u6267\u884C\u4EFB\u610F\u547D\u4EE4\u3002",panelTokenScopes:"\u4F60\u5728\u672C\u673A\u8FD0\u884C\u7684\u6240\u6709\u4EE3\u7406\u548C\u5DE5\u5177\u90FD\u5C06\u83B7\u5F97\u201Cagents\u201D\u7684\u6743\u9650\uFF1A{scopes}\u3002\u5982\u679C\u8BE5\u8D26\u6237\u53E6\u6709\u7528\u9014\uFF0C\u8BF7\u5148\u7F29\u5C0F\u5176\u6743\u9650\u3002",panelTokenWarnPresent:"\u5171\u4EAB\u8D26\u6237\u201Cagents\u201D\u5DF2\u5B58\u5728\uFF0C\u4F46\u5B83\u5DF2\u88AB\u505C\u7528\uFF0C\u6216\u672C\u673A\u6CA1\u6709\u4FDD\u5B58\u5B83\u7684\u5BC6\u94A5\u3002\u66FF\u6362\u5BC6\u94A5\u4F1A\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnStale:"\u9762\u677F\u62D2\u7EDD\u4E86\u672C\u673A\u4FDD\u5B58\u7684\u51ED\u636E\u3002\u91CD\u65B0\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237\u4F1A\u521B\u5EFA\u5B83\uFF0C\u6216\u66FF\u6362\u5176\u5BC6\u94A5\u5E76\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnUnreachable:"\u672C\u63D2\u4EF6\u65E0\u6CD5\u8BBF\u95EE\u9762\u677F\u4EE5\u68C0\u67E5\u5176\u51ED\u636E\uFF0C\u56E0\u6B64\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u9762\u677F\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u3002\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237\u4F1A\u521B\u5EFA\u5B83\uFF1B\u5982\u679C\u672C\u673A\u6CA1\u6709\u53EF\u7528\u7684\u5BC6\u94A5\uFF0C\u5219\u4F1A\u66FF\u6362\u5BC6\u94A5\uFF0C\u5E76\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnPanelDown:"\u9762\u677F\u5F53\u524D\u6CA1\u6709\u54CD\u5E94\uFF0C\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u9762\u677F\u3002",panelTokenRegenerate:"\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237",panelTokenRegenerated:"\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\u5DF2\u5C31\u7EEA\u3002",panelTokenRegenerateFailed:"\u5171\u4EAB\u8D26\u6237\u672A\u8BBE\u7F6E\uFF1A{message}",panelFirstRunPasswordTitle:"\u9762\u677F\u4ECD\u5728\u4F7F\u7528\u9996\u6B21\u8FD0\u884C\u5BC6\u7801",panelFirstRunPasswordBody:"home-hosted \u5728\u9762\u677F\u9996\u6B21\u542F\u52A8\u65F6\u751F\u6210\u4E86\u6B64\u5BC6\u7801\uFF0C\u5E76\u4E14\u53EA\u5728\u542F\u52A8\u9762\u677F\u7684\u90A3\u53F0\u673A\u5668\u4E0A\u663E\u793A\u4E00\u6B21\u3002\u672C\u6B21\u662F\u7531\u672C\u63D2\u4EF6\u4E3A\u4F60\u542F\u52A8\u7684\uFF0C\u6240\u4EE5\u8FD9\u91CC\u663E\u793A\u51FA\u6765\u3002",panelFirstRunPasswordAccount:"\u767B\u5F55\u8D26\u53F7",panelFirstRunPasswordLost:"\u751F\u6210\u5BC6\u7801\u4ECD\u5728\u4F7F\u7528\uFF0C\u4F46\u5176\u660E\u6587\u5DF2\u4E0D\u518D\u8BB0\u5F55\u2014\u2014\u4ECE\u5907\u4EFD\u6062\u590D\u4F1A\u4FDD\u7559\u54C8\u5E0C\uFF0C\u4F46\u4E0D\u4E00\u5B9A\u4FDD\u7559\u660E\u6587\u2014\u2014\u56E0\u6B64\u65E0\u6CD5\u518D\u8BFB\u53D6\u3002\u8BF7\u5728\u4E0B\u65B9\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u65E0\u9700\u4F7F\u7528\u7EC8\u7AEF\u3002",panelPasswordReset:"\u8BBE\u7F6E\u65B0\u5BC6\u7801",panelPasswordResetTitle:"\u65B0\u7684\u9762\u677F\u5BC6\u7801",panelPasswordResetBody:"\u6B64\u5BC6\u7801\u73B0\u5728\u5373\u4E3A\u9762\u677F\u5BC6\u7801\uFF0C\u8BF7\u7528\u5B83\u767B\u5F55\u2014\u2014\u9762\u677F\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u5DF2\u767B\u5F55\u7684\u7528\u6237\u5747\u5DF2\u88AB\u767B\u51FA\u3002",panelPasswordResetOnce:"\u8BF7\u7ACB\u5373\u590D\u5236\uFF1A\u5B83\u53EA\u663E\u793A\u4E00\u6B21\uFF0C\u4E0D\u4F1A\u4FDD\u5B58\u5728\u4EFB\u4F55\u5730\u65B9\u3002",panelFirstRunPasswordChange:"\u8BF7\u4F7F\u7528\u8D26\u53F7\u300C{account}\u300D\u548C\u6B64\u5BC6\u7801\u767B\u5F55\uFF0C\u7136\u540E\u5728\u300C\u5168\u5C40\u8BBE\u7F6E \u2192 \u8EAB\u4EFD\u9A8C\u8BC1\u300D\u4E2D\u4FEE\u6539\u5B83\u3002",panelInstances:"\u53D1\u73B0 {count} \u4E2A\u9762\u677F",panelInstanceManaged:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelInstanceOther:"\u5176\u4ED6\u9762\u677F",panelInstanceParent:"\u542F\u52A8\u6765\u6E90",panelInstanceHosts:"\u6258\u7BA1\u5F53\u524D dsh",inventoryFilter:"\u641C\u7D22\u670D\u52A1\u5668\u3001\u9762\u677F\u3001\u5DE5\u4F5C\u533A\u6216\u7AEF\u53E3",inventoryEmpty:"\u6CA1\u6709\u5339\u914D\u7684\u670D\u52A1\u5668",inventoryIncomplete:"\u914D\u7F6E\u9519\u8BEF\u53EF\u80FD\u5BFC\u81F4\u6B64\u5217\u8868\u4E0D\u5B8C\u6574\u6216\u5DF2\u8FC7\u65F6\u3002",inventoryTimeout:"\u9762\u677F\u8BF7\u6C42\u8D85\u65F6",panelInventory:"\u67E5\u770B\u6240\u6709\u9762\u677F\u7684\u670D\u52A1\u5668",panelInventoryRefresh:"\u5237\u65B0\u6240\u6709\u670D\u52A1\u5668",panelChild:"\u8FD0\u884C\u9762\u677F {home}",panelInspect:"\u6D4F\u89C8\u5DE5\u4F5C\u533A",panelConfigOnly:"\u4EC5\u914D\u7F6E",panelInstancesHint:"\u9009\u62E9\u5DE5\u4F5C\u533A\u67E5\u770B\u670D\u52A1\u5668\u3002\u64CD\u4F5C\u4ECD\u7136\u9488\u5BF9\u53D7\u7BA1\u9762\u677F\u3002",panelProcessRunning:"\u8FDB\u7A0B\u8FD0\u884C\u4E2D",panelNoProcess:"\u672A\u53D1\u73B0\u8FD0\u884C\u4E2D\u7684\u8FDB\u7A0B",serversUnhealthy:"\u8FD0\u884C\u4E2D\u4F46\u5065\u5EB7\u68C0\u67E5\u5931\u8D25",serversMaintenance:"\u7EF4\u62A4\u81F3 {until}",serversAlertsPaused:"\u544A\u8B66\u6682\u505C\u81F3 {until}",serversPendingRestart:"\u91CD\u542F\u540E\u751F\u6548",bootTitle:"\u5F00\u673A\u81EA\u542F",bootEnabled:"\u542F\u7528\u5F00\u673A\u81EA\u542F",bootUninstall:"\u5378\u8F7D",bootSwitchMode:"\u5207\u6362\u81EA\u542F\u673A\u5236",bootRecheck:"\u91CD\u65B0\u68C0\u67E5",bootMechanism:"\u673A\u5236",bootMechanismAuto:"\u81EA\u52A8",bootMechanismAutoHint:"\u6839\u636E\u672C\u673A\u5B9E\u9645\u53EF\u7528\u7684\u65B9\u5F0F\u81EA\u52A8\u9009\u62E9\uFF0C\u4F18\u5148\u9009\u62E9\u5728\u767B\u5F55\u524D\u5373\u53EF\u542F\u52A8\u7684\u673A\u5236\u3002",bootMechanismAutoPicks:"\u4E0B\u6B21\u5B89\u88C5\u5C06\u4F7F\u7528 {mechanism}\u3002",bootState:"\u72B6\u6001",bootStateNotInstalled:"\u672A\u5B89\u88C5",bootStateInstalledDisabled:"\u5DF2\u5B89\u88C5\uFF0C\u672A\u542F\u7528",bootStateEnabledRunning:"\u5DF2\u542F\u7528\uFF0C\u8FD0\u884C\u4E2D",bootStateEnabledFailing:"\u5DF2\u542F\u7528\uFF0C\u542F\u52A8\u5931\u8D25",bootStateUnsupported:"\u4E0D\u652F\u6301",bootBootCapable:"\u767B\u5F55\u524D\u542F\u52A8",bootPrivileged:"\u672C\u8FDB\u7A0B\u53EF\u5B89\u88C5",bootUnitPath:"\u5355\u5143\u6587\u4EF6\u8DEF\u5F84",bootCommandsLabel:"\u624B\u52A8\u5B89\u88C5",bootCommandsExplain:"\u672C\u8FDB\u7A0B\u65E0\u6CD5\u63D0\u6743\u3002\u8BF7\u81EA\u884C\u6267\u884C\u4EE5\u4E0B\u547D\u4EE4\u6765\u5B89\u88C5\u81EA\u542F\uFF1A",bootRequestedNotInstalled:"\u5DF2\u8BF7\u6C42\u5F00\u673A\u81EA\u542F\uFF0C\u4F46\u5C1A\u672A\u5B89\u88C5\u4EFB\u4F55\u5F00\u673A\u9879\u3002",bootHandover:"\u505C\u6B62\u672C\u63D2\u4EF6\u542F\u52A8\u7684\u9762\u677F\uFF0C\u6539\u7531\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u9762\u677F\u6062\u590D\u5E94\u7B54\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootSwitchRetires:"\u505C\u6B62\u9762\u677F\u5E76\u79FB\u9664\u5148\u524D\u7684\u81EA\u542F\u9879\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u65B0\u9762\u677F\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootActionInstall:"\u5B89\u88C5",bootActionUninstall:"\u5378\u8F7D",bootAttemptFailed:"{action}\u5931\u8D25",bootAttemptSucceeded:"{action}\u6210\u529F \u2014 {detail}",bootAttemptNoDetail:"\u5BBF\u4E3B\u6CA1\u6709\u8BF4\u660E\u5931\u8D25\u539F\u56E0\u3002",bootAttemptCommands:"\u4F60\u53EF\u4EE5\u81EA\u884C\u8FD0\u884C\u4EE5\u4E0B\u547D\u4EE4\uFF1A",panelActionOutput:"\u9762\u677F\u8F93\u51FA",pluginStartupTitle:"\u542F\u52A8",panelPortConflictTitle:"\u7AEF\u53E3 {port} \u5DF2\u88AB\u5360\u7528\uFF0C\u9762\u677F\u65E0\u6CD5\u542F\u52A8",panelPortConflictGone:"\u8BE5\u7AEF\u53E3\u73B0\u5728\u6CA1\u6709\u76D1\u542C\u8FDB\u7A0B\u4E86\u2014\u2014\u8BF7\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002",panelPortConflictProtected:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelPortClaim:"\u91CA\u653E\u7AEF\u53E3 {port}",panelPortClaimTitle:"\u505C\u6B62\u5360\u7528\u7AEF\u53E3 {port} \u7684\u8FDB\u7A0B\uFF1F",panelPortClaimBody:"\u5C06\u505C\u6B62\u8FD9\u4E9B\u8FDB\u7A0B\uFF0C\u5E76\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002\u5B83\u4EEC\u539F\u672C\u8FD0\u884C\u7684\u670D\u52A1\u4E5F\u4F1A\u4E00\u5E76\u505C\u6B62\uFF0C\u4E14\u65E0\u6CD5\u64A4\u9500\u3002",confirmClaimPort:"\u505C\u6B62\u5E76\u542F\u52A8\u9762\u677F",panelSettingsTitle:"\u9762\u677F\u8BBE\u7F6E",bootSubsectionNote:"\u9009\u62E9\u9762\u677F\u5728\u5F00\u673A\u6216\u767B\u5F55\u65F6\u7684\u542F\u52A8\u65B9\u5F0F\u3002",entriesSubsectionNote:"\u672C\u63D2\u4EF6\u5728\u9762\u677F\u4E2D\u7BA1\u7406\u7684\u6761\u76EE\u3002\u5176\u4E2D {id} \u6761\u76EE\u5C31\u662F\u5F53\u524D\u8FD9\u4E2A dsh \u672C\u8EAB\u3002",pluginSettingsTitle:"\u63D2\u4EF6\u8BBE\u7F6E",pluginStartWithDsh:"dsh \u542F\u52A8\u65F6\u81EA\u52A8\u542F\u52A8\u9762\u677F",pluginStartWithDshHint:"\u5F53 dsh \u542F\u52A8\u4E14\u9762\u677F\u5C1A\u672A\u54CD\u5E94\u65F6\uFF0C\u4F1A\u81EA\u52A8\u4E3A\u4F60\u542F\u52A8\u9762\u677F\uFF0C\u6253\u5F00\u672C\u9875\u9762\u5373\u53EF\u4F7F\u7528\u3002\u4E0D\u4F1A\u5728\u4F60\u7684\u673A\u5668\u4E0A\u5B89\u88C5\u4EFB\u4F55\u4E1C\u897F\u3002",pluginStartWithDshVsBoot:"\u6B64\u9009\u9879\u4EC5\u5728 dsh \u8FD0\u884C\u65F6\u6709\u6548\u3002\u82E5\u5E0C\u671B\u91CD\u542F\u540E\u5373\u4F7F\u4E0D\u8FD0\u884C dsh \u9762\u677F\u4E5F\u4FDD\u6301\u5728\u7EBF\uFF0C\u8BF7\u4F7F\u7528\u300C\u9762\u677F\u8BBE\u7F6E\u300D\u4E2D\u7684\u300C\u5F00\u673A\u81EA\u542F\u300D\u3002",pluginStartWithDshLast:"\u4E0A\u6B21\u81EA\u52A8\u542F\u52A8\uFF1A{detail}",entriesTitle:"\u53D7\u7BA1\u6761\u76EE",networkTitle:"\u8FDC\u7A0B\u8BBF\u95EE",networkBind:"\u76D1\u542C\u5730\u5740",networkLocal:"\u4EC5\u672C\u673A",networkLan:"\u5C40\u57DF\u7F51\uFF08\u81EA\u52A8\uFF09",networkCustom:"\u81EA\u5B9A\u4E49 IPv4 \u5730\u5740",networkHosts:"\u989D\u5916\u4FE1\u4EFB\u7684\u4E3B\u673A",networkBadIp:"\u8BF7\u8F93\u5165\u672C\u673A\u7684\u5177\u4F53 IPv4 \u5730\u5740\u3002",networkBadHost:"\u65E0\u6548\u7684\u4E3B\u673A\u201C{host}\u201D\u3002\u8BF7\u8F93\u5165\u57DF\u540D\u6216\u4E3B\u673A\u540D\uFF0C\u53EF\u9644\u52A0\u7AEF\u53E3\u3002",networkHint:"\u6BCF\u884C\u4E00\u4E2A\u4E3B\u673A\uFF0C\u4E0D\u542B https:// \u6216\u8DEF\u5F84\u3002\u4F7F\u7528\u672C\u673A\u53CD\u5411\u4EE3\u7406\u65F6\uFF0C\u53EF\u9009\u62E9\u4EC5\u672C\u673A\u5E76\u4FE1\u4EFB\u4EE3\u7406\u57DF\u540D\u3002",networkRestart:"\u4FDD\u5B58\u540E\u8BF7\u91CD\u542F dsh\u3002\u8FDC\u7A0B\u8BBF\u95EE\u65F6\u8BF7\u4FDD\u6301\u8EAB\u4EFD\u9A8C\u8BC1\u5F00\u542F\u3002",networkOffline:"\u8BF7\u542F\u52A8\u9762\u677F\u540E\u518D\u7F16\u8F91\u8FDC\u7A0B\u8BBF\u95EE\u8BBE\u7F6E\u3002",entriesManage:"\u63A5\u7BA1 {id}",entriesManageNote:"\u628A {id} \u4EA4\u7ED9 home-hosted\uFF1A\u5F00\u673A\u81EA\u542F\u3001\u9762\u677F\u63A7\u5236\u3001\u7AEF\u53E3\u56DE\u6536\u3002",entriesManageDesktop:"\u4EC5\u9002\u7528\u4E8E dsh web\u3002Desktop \u542F\u52A8\u81EA\u5DF1\u7684 profile\uFF0C\u56E0\u6B64\u5B83\u6C38\u8FDC\u4E0D\u4F1A\u6210\u4E3A\u9762\u677F\u4E2D\u7684\u6761\u76EE\u2014\u2014\u670D\u52A1\u5668\u4ECD\u53EF\u5728\u6B64\u7BA1\u7406\u3002",entriesManageWinWarning:"\u5728 Windows \u4E0A\uFF0C`{id}` \u901A\u8FC7 `kill` \u7AEF\u53E3\u51B2\u7A81\u7B56\u7565\u7BA1\u7406\uFF1B\u5F53\u5B83\u88AB\u5176\u4ED6\u63D2\u4EF6\u4EE5\u5206\u79BB\u65B9\u5F0F\u91CD\u542F\u65F6\uFF0Chome-hosted \u56DE\u6536\u8FDB\u7A0B\u4E0E\u7AEF\u53E3\u671F\u95F4\u53EF\u80FD\u77ED\u6682\u65E0\u6CD5\u542F\u52A8\u3002",entriesExists:"\u5B58\u5728",entriesMissing:"\u7F3A\u5931",entriesManaged:"\u5DF2\u63A5\u7BA1",entriesUnmanaged:"\u672A\u63A5\u7BA1",entriesDrift:"\u6F02\u79FB",entriesNotRunning:"\u672A\u8FD0\u884C",agentTitle:"Agent \u5DE5\u5177",skillsTitle:"Agent \u6280\u80FD",agentMaster:"\u5141\u8BB8 Agent \u8C03\u7528\u8FD9\u4E9B\u5DE5\u5177",agentApproval:"\u8BFB\u53D6\u65E0\u9700\u6279\u51C6\u3002\u52FE\u9009\u53EF\u514D\u6279\u51C6\u7684\u66F4\u6539\u7C7B\u578B\u3002\u9664\u5B8C\u5168\u8BBF\u95EE\u6A21\u5F0F\u5916\uFF0C\u66F4\u6539\u5176\u4ED6\u9762\u677F\u6216\u505C\u6B62\u5F53\u524D\u4F1A\u8BDD\u4ECD\u9700\u6279\u51C6\u3002",instancesNoticeLabel:"\u5411 Agent \u8BF4\u660E\u5176\u4ED6\u9762\u677F",instancesNoticeHint:"\u5728\u63D0\u793A\u4E2D\u5171\u4EAB\u9762\u677F\u5217\u8868\u5E76\u542F\u7528 panels \u5FEB\u6377\u547D\u4EE4\u3002Agent \u9ED8\u8BA4\u64CD\u4F5C\u53D7\u7BA1\u9762\u677F\u3002",agentClassLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u3001\u91CD\u542F",agentClassConfig:"\u58F0\u660E\u548C\u4FEE\u6539\u670D\u52A1\u5668",agentClassMaintenance:"\u9762\u677F\u7EF4\u62A4",agentClassDescLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u6216\u91CD\u542F\u670D\u52A1\u5668\uFF0C\u91CA\u653E\u5176\u7AEF\u53E3\uFF0C\u90E8\u7F72\u5B83\uFF0C\u8FD0\u884C\u6216\u505C\u6B62\u4EFB\u52A1\u3002",agentClassDescConfig:"\u58F0\u660E\u3001\u4FEE\u6539\u6216\u5220\u9664\u670D\u52A1\u5668\u548C\u4EFB\u52A1\uFF0C\u4EE5\u53CA\u5B83\u4EEC\u7684\u5BC6\u94A5\u3001\u5BFC\u5165\u548C\u914D\u7F6E\u8FC1\u79FB\u3002",agentClassDescMaintenance:"\u9762\u677F\u672C\u8EAB\uFF1AWeb UI\u3001\u5907\u4EFD\u3001\u8D26\u6237\u548C\u4EE4\u724C\u3001Agent \u6280\u80FD\u3001\u8BBE\u7F6E\uFF0C\u4EE5\u53CA\u53EF\u5BF9\u5916\u53D1\u5E03\u670D\u52A1\u7684\u53CD\u5411\u4EE3\u7406\u3002",serversTitle:"\u670D\u52A1\u5668",serversCount:"{total} \u4E2A\u4E2D {running} \u4E2A\u8FD0\u884C\u4E2D",serversHintPanel:"\u5728 home-hosted \u9762\u677F\u4E2D\u7BA1\u7406\u6761\u76EE\uFF1A",serversHintNoPanel:"\u5F53\u524D\u65E0\u6CD5\u7BA1\u7406\u6761\u76EE\uFF1A\u9762\u677F\u6CA1\u6709\u8FD0\u884C\u3002",serversEmpty:"\u9762\u677F\u672A\u62A5\u544A\u4EFB\u4F55\u670D\u52A1\u5668\u3002",serverLogs:"\u67E5\u770B\u65E5\u5FD7",serverCrashHint:"\u91CD\u542F\u524D\u8BF7\u68C0\u67E5\u4E0A\u6B21\u9000\u51FA\u60C5\u51B5\u548C\u542F\u52A8\u65E5\u5FD7\u3002",serverProbeHint:"\u68C0\u67E5\u5065\u5EB7\u63A2\u6D4B\u8BBE\u7F6E\u662F\u5426\u4E0E\u76D1\u542C\u7AEF\u53E3\u548C\u5065\u5EB7\u68C0\u67E5\u8DEF\u5F84\u4E00\u81F4\u3002",serverConflictHint:"\u91CD\u8BD5\u524D\u8BF7\u68C0\u67E5\u4F9D\u8D56\u9879\u548C\u7AEF\u53E3\u5360\u7528\u60C5\u51B5\u3002",serverExitSignal:"\u7531 {signal} \u4FE1\u53F7\u7EC8\u6B62",serverExitCode:"\u9000\u51FA\u7801 {code}",serverRetryAt:"\u4E0B\u6B21\u91CD\u8BD5\u65F6\u95F4 {time}",serverUnhealthySince:"\u5065\u5EB7\u68C0\u67E5\u81EA {time} \u8D77\u5931\u8D25",serversStopped:"\u88AB\u9762\u677F\u505C\u6B62",serversStoppedByPanel:"\u8BE5\u6761\u76EE\u59CB\u7EC8\u672A\u901A\u8FC7\u5065\u5EB7\u68C0\u67E5\uFF0C\u9762\u677F\u5DF2\u653E\u5F03\u5B83\u3002\u91CD\u65B0\u542F\u52A8\u5373\u53EF\u6E05\u9664\u6B64\u6807\u8BB0\u3002",serversPid:"PID",serversUrl:"URL",serversCommand:"\u547D\u4EE4",serversArgs:"\u53C2\u6570",serversCwd:"\u5DE5\u4F5C\u76EE\u5F55",serversPort:"\u7AEF\u53E3",serversOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",serversAutostart:"\u81EA\u542F",serversPersistent:"\u6301\u4E45\u5316",serversPersistentHint:"\u5DF2\u914D\u7F6E\u4E3A\u5728\u9762\u677F\u91CD\u542F\u65F6\u4FDD\u6301\u8FD0\u884C\u3002\u5F85\u751F\u6548\u7684\u6301\u4E45\u8FD0\u884C\u8BBE\u7F6E\u5C06\u5728\u670D\u52A1\u5668\u4E0B\u6B21\u542F\u52A8\u65F6\u5E94\u7528\u3002",serversHealth:"\u5065\u5EB7\u68C0\u67E5",serversRestartPolicy:"\u91CD\u542F",serversRecentEvents:"\u8FD1\u671F\u4E8B\u4EF6",serversNotListed:"\u672A\u5217\u51FA",serversDependsOn:"\u4F9D\u8D56\u4E8E",serversRequiredBy:"\u88AB\u4F9D\u8D56\u4E8E",serversConfiguration:"\u914D\u7F6E",serversRawConfig:"\u539F\u59CB\u914D\u7F6E",serversDisabled:"\u5DF2\u505C\u7528",serversEnabled:"\u5DF2\u542F\u7528",serversHealthHttp:"HTTP {status} \u4E8E {path}",serversHealthHttpBelow:"HTTP <{status} \u4E8E {path}",serversHealthHttpProbe:"HTTP \u63A2\u6D4B {path}",serversHealthPort:"\u7AEF\u53E3 {port}",serversHealthProbe:"\u7AEF\u53E3\u63A2\u6D4B",serversHealthEvery:"\u6BCF {seconds}",serversRestartSummary:"{retries} \u6B21\u91CD\u8BD5 \xB7 {base} \u2192 \xD7{factor}",serversStart:"\u542F\u52A8",serversStop:"\u505C\u6B62",serversRestart:"\u91CD\u542F",restartDshConfirm:"\u505C\u6B62\u5F53\u524D dsh \u4F1A\u8BDD\u5E76\u7531\u9762\u677F\u91CD\u542F {id}\uFF1F\u91CD\u542F\u540E\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002",serversWorkspace:"\u5DE5\u4F5C\u533A",serversAdd:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEdit:"\u7F16\u8F91",serversEditTitle:"\u7F16\u8F91 {id}",serversCreateTitle:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEditorHint:"\u53EA\u5199\u5165\u4F60\u6539\u52A8\u7684\u5B57\u6BB5\u3002\u8FD9\u91CC\u53EA\u5217\u51FA\u5E38\u7528\u5B57\u6BB5\u2014\u2014\u4E0A\u65B9\u9762\u677F\u94FE\u63A5\u53EF\u7F16\u8F91\u5168\u90E8\u5B57\u6BB5\uFF0C\u5305\u62EC\u5F15\u5BFC\u547D\u4EE4\u3001\u73AF\u5883\u53D8\u91CF\u6587\u4EF6\u3001\u8D44\u6E90\u9650\u5236\u4E0E\u91CD\u542F\u7B56\u7565\u3002",serversCreate:"\u521B\u5EFA",serversSave:"\u4FDD\u5B58",serversDelete:"\u5220\u9664",serversDeleteTitle:"\u5220\u9664 {id}\uFF1F",serversDeleteBody:"\u8FD9\u4F1A\u4ECE\u5DE5\u4F5C\u533A {workspace} \u4E2D\u79FB\u9664\u8BE5\u6761\u76EE\uFF0C\u8FD0\u884C\u4E2D\u7684\u670D\u52A1\u5668\u4E5F\u4F1A\u968F\u4E4B\u505C\u6B62\u3002",serversDeleteGo:"\u5220\u9664",serversFreePort:"\u91CA\u653E\u7AEF\u53E3",serversFreePortTitle:"\u91CA\u653E\u7AEF\u53E3 {port}\uFF1F",serversFreePortBody:"\u505C\u6B62\u5360\u7528\u8BE5\u7AEF\u53E3\u7684\u8FDB\u7A0B\uFF0C\u9664\u975E\u5B83\u7531\u9762\u677F\u76D1\u7BA1\u3002\u8FDB\u7A0B\u5148\u6536\u5230 SIGTERM\uFF0C\u4E4B\u540E\u4F1A\u88AB\u5F3A\u5236\u505C\u6B62\u3002",serversFreePortGo:"\u91CA\u653E",serversPortFreed:"\u7AEF\u53E3 {port} \u5DF2\u91CA\u653E\u3002",serversPortHeld:"\u7AEF\u53E3 {port} \u4ECD\u88AB\u5360\u7528\u3002",serversPortSkipped:"\u8BE5\u76D1\u542C\u8005\u5C5E\u4E8E\u9762\u677F\u76D1\u7BA1\u7684\u670D\u52A1\u5668\uFF0C\u56E0\u6B64\u672A\u88AB\u52A8\u5B83\u3002",serversPortRefused:"\u7AEF\u53E3\u672A\u80FD\u91CA\u653E\uFF1A{message}",fieldId:"Id",fieldIdHint:"\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u3001`_` \u548C `-`\uFF1B\u5728\u5DE5\u4F5C\u533A\u5185\u552F\u4E00\u3002",fieldIdInvalid:"id \u4EE5\u5C0F\u5199\u5B57\u6BCD\u6216\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B a-z\u30010-9\u3001_ \u548C -\u3002",fieldLabel:"\u6807\u7B7E",fieldCommand:"\u547D\u4EE4",fieldArgs:"\u53C2\u6570",fieldArgsHint:"\u6BCF\u884C\u4E00\u4E2A\u53C2\u6570\u3002",fieldCwd:"\u5DE5\u4F5C\u76EE\u5F55",fieldPort:"\u7AEF\u53E3",fieldPortHint:"\u7559\u7A7A\u8868\u793A\u8BE5\u6761\u76EE\u6CA1\u6709\u7AEF\u53E3\u3002",fieldPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\uFF0C\u6216\u7559\u7A7A\u3002",fieldPersistent:"\u9762\u677F\u505C\u6B62\u540E\u7EE7\u7EED\u8FD0\u884C",fieldUnchanged:"\u4FDD\u6301\u4E0D\u53D8",fieldManagedPolicy:"\u6B64\u6761\u76EE\u7684\u542F\u52A8\u3001\u6301\u4E45\u8FD0\u884C\u548C\u7AEF\u53E3\u51B2\u7A81\u7B56\u7565\u7531\u63D2\u4EF6\u7BA1\u7406\u3002",editOffline:"\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u5B9E\u65F6\u8BBE\u7F6E\u3002\u8349\u7A3F\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u7B49\u5F85\u9762\u677F\u91CD\u65B0\u8FDE\u63A5\u540E\u518D\u4FDD\u5B58\u3002",editCwdUnchanged:"\u7559\u7A7A\u4F1A\u4FDD\u7559\u5F53\u524D\u76EE\u5F55\u3002\u8F93\u5165 . \u53EF\u4F7F\u7528\u9879\u76EE\u76EE\u5F55\u3002",editStale:"\u7F16\u8F91\u671F\u95F4\u8BBE\u7F6E\u5DF2\u66F4\u6539\u3002\u8BF7\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u4EE5\u67E5\u770B\u6700\u65B0\u503C\u3002",editChanges:"\u66F4\u6539\uFF1A{fields}",editNextStart:"\u4E0B\u6B21\u542F\u52A8\u65F6\u751F\u6548\uFF1A{fields}\u3002\u4FDD\u5B58\u4E0D\u4F1A\u91CD\u542F\u670D\u52A1\u5668\u3002",fieldAutostart:"\u968F\u9762\u677F\u542F\u52A8",fieldOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",fieldInherit:"\u7EE7\u627F",fieldRequired:"Id \u548C\u547D\u4EE4\u4E3A\u5FC5\u586B\u3002"};function Xn(e,t){return t===void 0?e:e.replace(/\{(\w+)\}/g,(n,o)=>Object.prototype.hasOwnProperty.call(t,o)?String(t[o]):n)}var Ct=(e,t)=>Xn(it[e]??e,t);function Tt(e){if(e!==void 0)try{let t=e.bind($e);if(typeof t=="function")return t}catch{}return Ct}function Nt(e,t=Ct){return e===void 0?t:(n,o)=>{let r;try{r=e(n,o)}catch{r=void 0}return r===void 0||r.length===0||r===n?t(n,o):r}}var fe=require("react");function je(e){return e instanceof Error?e.message:String(e)}var X=require("react");var Et="/home-hosted";var Rt="default";function le(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var At=["block","warn","follow","reclaim","kill"];var Be=["lifecycle","config","maintenance"];var Qn="/api";function ge(e,t,n){return{ok:!1,error:n===void 0?{code:e,message:t}:{code:e,message:t,detail:n}}}function eo(e){if(!le(e))return ge("bad-response","The panel returned a non-object response");if(typeof e.v=="number"&&e.v!==1)return ge("version-mismatch",`Response protocol v${e.v} does not match the expected v${1}`);let t=e.result;if(!le(t))return ge("bad-response","The panel returned no result");if(t.ok===!0)return"value"in t?{ok:!0,value:t.value}:ge("bad-response","A successful response carried no value");if(t.ok===!1){let n=t.error;return le(n)&&typeof n.message=="string"?ge(typeof n.code=="string"?n.code:"error",n.message,n.detail):ge("error","The panel reported a failure without a message")}return ge("bad-response","The panel returned an unrecognised result")}async function A(e,t,n={}){let o=n.fetch??globalThis.fetch;if(typeof o!="function")return ge("no-fetch","No fetch implementation is available");let r={v:1,endpoint:e,payload:t},a;try{a=await o(`${Qn}${Et}`,{method:"POST",credentials:"same-origin",signal:n.signal,headers:{"content-type":"application/json"},body:JSON.stringify(r)})}catch(d){return ge("network",je(d))}if(!a.ok){let d=a.statusText.length>0?` ${a.statusText}`:"";return ge("http",`HTTP ${a.status}${d}`)}let s;try{s=await a.json()}catch{return ge("bad-json","The panel returned invalid JSON")}return eo(s)}function It(e,t={}){return A("settings.update",{patch:e},t)}var Ht=5e3;function Bt(e,t){let n=()=>{document.visibilityState!=="hidden"&&t()},o=setInterval(n,e);return document.addEventListener("visibilitychange",n),()=>{document.removeEventListener("visibilitychange",n),clearInterval(o)}}function Ft(e=Ht){let[t,n]=(0,X.useState)(null),[o,r]=(0,X.useState)(null),[a,s]=(0,X.useState)(!0),[d,i]=(0,X.useState)(!1),c=(0,X.useRef)(0),g=(0,X.useRef)(!1),f=(0,X.useCallback)(async(x=!1)=>{let D=++c.current;g.current=!0,i(!0);let S=await A("status",x?{refresh:!0}:{});D===c.current&&(g.current=!1,i(!1),S.ok?(n(S.value),r(null)):r(S.error),s(!1))},[]);return(0,X.useEffect)(()=>{f();let x=Bt(e,()=>{g.current||f()});return()=>{c.current++,x()}},[f,e]),{data:t,error:o,loading:a,refresh:f,refreshing:d}}function Lt(e,t){let n=(0,X.useMemo)(()=>({workspace:e}),[e]),[o,r]=(0,X.useState)(null),[a,s]=(0,X.useState)(!1);(0,X.useEffect)(()=>{if(n.workspace===null)return;let i=n.workspace,c=new AbortController,g=!1,f=async()=>{if(g)return;g=!0,s(!0);let D=await A("servers.list",{workspace:i},{signal:c.signal});c.signal.aborted||(g=!1,r(S=>({visit:n,revision:t,servers:D.ok?D.value:S?.visit===n?S.servers:[],error:D.ok?null:D.error})),s(!1))};f();let x=Bt(Ht,()=>{f()});return()=>{x(),c.abort()}},[n,t]);let d=o?.visit===n?o:null;return{servers:d?.servers??[],serversError:d?.error??null,refreshingServers:e!==null&&(a||d===null||o?.revision!==t),loadingServers:e!==null&&d===null}}var oe=require("react");function j(e){if(e==null)return"\u2014";let t=String(e);return t.length>0?t:"\u2014"}function Mt(e){return e.length>0?e.map(to).join(", "):"\u2014"}function to(e){let t=e.replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").trim().toLowerCase();return t.length===0?e:t.charAt(0).toUpperCase()+t.slice(1)}var dt={lifecycle:"agentClassLifecycle",config:"agentClassConfig",maintenance:"agentClassMaintenance"},Ot={lifecycle:"agentClassDescLifecycle",config:"agentClassDescConfig",maintenance:"agentClassDescMaintenance"},Dt={api:"writeViaApi",file:"writeViaFile",none:"writeViaNone"},Vt={enrolled:"tokenEnrolled",present:"tokenPresent",absent:"tokenAbsent",stale:"tokenStale",unknown:"tokenUnknown"},ze={"not-installed":"bootStateNotInstalled","installed-disabled":"bootStateInstalledDisabled","enabled-running":"bootStateEnabledRunning","enabled-failing":"bootStateEnabledFailing",unsupported:"bootStateUnsupported"},Ut={config:"panelCliConfig",dependency:"panelCliDependency",path:"panelCliPathSource",none:"panelCliMissing"};function Ge(e,t=52){if(e.length<=t)return e;let n=e.includes("\\")?"\\":"/",o=e.split(/[\\/]/).filter(d=>d.length>0);if(o.length<4)return e;let r=/^[A-Za-z]:$/.test(o[0]??"")?3:2;if(o.length<=r)return e;let s=`${/^[\\/]/.test(e)?n:""}${o.slice(0,r).join(n)}${n}\u2026${n}${o.slice(-2).join(n)}`;return s.length<e.length?s:e}function Wt(e){let t=n=>e.source===n&&e.path!==null?{source:n,path:e.path,version:e.version}:null;return{dependency:e.dependency??t("dependency"),global:e.global??t("path")}}var me=require("react");var be=require("react");var Me=require("react");var $t=require("react");async function _t(e){try{if(typeof navigator<"u"&&navigator.clipboard!==void 0)return await navigator.clipboard.writeText(e),!0}catch{}return!1}var m=require("react/jsx-runtime");function no(...e){return e.filter(t=>typeof t=="string"&&t.length>0).join(" ")}function we({icon:e,title:t,action:n,children:o}){return(0,m.jsxs)("section",{className:"hh-section",children:[(0,m.jsxs)("header",{className:"hh-section-head",children:[e===void 0?null:(0,m.jsx)("span",{className:"hh-section-icon",children:e}),(0,m.jsx)("h3",{className:"hh-section-title",children:t}),(0,m.jsx)("span",{className:"hh-section-rule","aria-hidden":"true"}),n===void 0?null:(0,m.jsx)("span",{className:"hh-section-action",children:n})]}),(0,m.jsx)("div",{className:"hh-section-body",children:o})]})}function Ae({title:e,note:t,action:n,children:o}){return(0,m.jsxs)("div",{className:"hh-subsection",children:[(0,m.jsxs)("div",{className:"hh-subsection-head",children:[(0,m.jsx)("h4",{style:{margin:0,font:"inherit"},children:e}),n]}),t===void 0||t.length===0?null:(0,m.jsx)("p",{className:"hh-subsection-note",children:t}),o]})}function L({label:e,children:t}){return(0,m.jsxs)("div",{className:"hh-spec",children:[(0,m.jsx)("span",{className:"hh-spec-label",children:e}),(0,m.jsx)("span",{className:"hh-spec-value",children:t})]})}function Z({children:e}){return(0,m.jsx)("code",{className:"hh-code",children:e})}function b({children:e}){return typeof e=="string"&&e.length===0?null:(0,m.jsx)("p",{className:"hh-hint",children:e})}function z({tone:e,children:t}){return(0,m.jsx)("span",{className:"hh-chip","data-tone":e??"idle",children:t})}function ae({href:e,children:t}){return(0,m.jsxs)("a",{className:"hh-link",href:e,target:"_blank",rel:"noreferrer noopener",children:[t??e,(0,m.jsx)("span",{className:"hh-link-icon","aria-hidden":"true",children:(0,m.jsx)(kt,{size:11})})]})}function de({label:e,open:t=!1,children:n}){return(0,m.jsxs)("details",{className:"hh-details",open:t||void 0,children:[(0,m.jsxs)("summary",{className:"hh-summary",children:[(0,m.jsx)("span",{className:"hh-chevron","aria-hidden":"true",children:(0,m.jsx)(St,{size:12})}),e]}),(0,m.jsx)("div",{className:"hh-details-body",children:n})]})}function U({tone:e="bad",icon:t=!0,title:n,children:o}){return(0,m.jsxs)("div",{className:"hh-note","data-tone":e,role:e==="bad"?"alert":"note",children:[t?(0,m.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,m.jsx)(Te,{size:13})}):null,(0,m.jsxs)("div",{className:"hh-note-body",children:[n===void 0?null:(0,m.jsx)("span",{className:"hh-note-title",children:n}),typeof o=="string"?(0,m.jsx)("p",{children:o}):o]})]})}function jt({title:e,output:t}){return(0,m.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,m.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,m.jsx)(Te,{size:13})}),(0,m.jsxs)("div",{className:"hh-note-body",children:[(0,m.jsx)("strong",{children:e}),(0,m.jsx)("pre",{className:"hh-output",children:oo(t)})]})]})}function oo(e){let t="";for(let n=0;n<e.length;n++){let o=e[n];if(o!=="\x1B"){t+=o;continue}let r=e[n+1];if(r==="[")for(n+=2;n<e.length&&!(e.charCodeAt(n)>=64&&e.charCodeAt(n)<=126);)n++;else if(r==="]"){for(n+=2;n<e.length&&e[n]!=="\x07"&&!(e[n]==="\x1B"&&e[n+1]==="\\");)n++;e[n]==="\x1B"&&n++}else n++}return t}function Ke({title:e,detail:t}){return(0,m.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,m.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,m.jsx)(Te,{size:13})}),(0,m.jsxs)("div",{className:"hh-note-body",children:[(0,m.jsx)("strong",{children:e}),t.length>0?(0,m.jsx)("p",{children:t}):null]})]})}function Fe({error:e,title:t}){return e===null?null:(0,m.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,m.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,m.jsx)(Te,{size:13})}),(0,m.jsxs)("div",{className:"hh-note-body",children:[(0,m.jsx)("strong",{children:t}),(0,m.jsxs)("p",{children:[(0,m.jsx)("code",{children:e.code})," \u2014 ",e.message]})]})]})}function ro(){return(0,m.jsx)("span",{className:"hh-spinner","aria-hidden":"true"})}function w({children:e,onClick:t,disabled:n,busy:o,variant:r="default",icon:a,title:s}){let d=n===!0||o===!0;return(0,m.jsxs)("button",{type:"button",className:no("hh-btn",r!=="default"&&`hh-btn-${r}`),onClick:t,disabled:d,title:s,children:[o===!0?(0,m.jsx)(ro,{}):a,e]})}function Se({label:e,checked:t,disabled:n,onChange:o}){return(0,m.jsxs)("button",{type:"button",role:"switch",className:"hh-switch","aria-checked":t,disabled:n,onClick:()=>o(!t),children:[(0,m.jsx)("span",{className:"hh-switch-track","aria-hidden":"true",children:(0,m.jsx)("span",{className:"hh-switch-knob"})}),(0,m.jsx)("span",{className:"hh-check-label",children:e})]})}function zt({label:e,checked:t,disabled:n,onChange:o}){return(0,m.jsxs)("label",{className:"hh-check",children:[(0,m.jsx)("input",{type:"checkbox",checked:t,disabled:n,onChange:r=>o(r.target.checked)}),(0,m.jsx)("span",{className:"hh-check-label",children:e})]})}function ke({value:e,options:t,disabled:n,label:o,onChange:r}){return(0,m.jsx)("select",{className:"hh-select",value:e,disabled:n,"aria-label":o,onChange:a=>r(a.target.value),children:t.map(a=>(0,m.jsx)("option",{value:a.value,children:a.label},a.value))})}function Le({label:e,meta:t,path:n,hint:o,checked:r,disabled:a,onChange:s}){return(0,m.jsxs)("label",{className:"hh-choice-option","data-disabled":a===!0,children:[(0,m.jsx)("input",{type:"radio",checked:r,disabled:a,onChange:()=>s()}),(0,m.jsxs)("span",{className:"hh-choice-label",children:[(0,m.jsx)("span",{children:e}),o]}),t===void 0?null:(0,m.jsx)("span",{className:"hh-choice-meta",children:t}),n===void 0?null:(0,m.jsx)("span",{className:"hh-choice-path",title:n,children:Ge(n)})]})}function qe({children:e}){return(0,m.jsxs)(z,{tone:"accent",children:[(0,m.jsx)(xt,{size:10}),e]})}function Ne({text:e,copyLabel:t,copiedLabel:n}){let[o,r]=(0,$t.useState)(!1);return(0,m.jsxs)("div",{className:"hh-code-box",children:[(0,m.jsx)("textarea",{className:"hh-code-text",readOnly:!0,value:e,rows:Math.min(e.split(`
`).length,4)}),(0,m.jsx)("div",{className:"hh-btn-row",children:(0,m.jsx)(w,{variant:"ghost",onClick:()=>{_t(e).then(r)},children:o?n:t})})]})}var I=require("react/jsx-runtime"),ao=["id","command","args","cwd","label","port","autostart","persistent","onPortConflict"];function ct(e){return{id:e.id,label:e.label??"",command:e.command??"",args:(e.args??[]).join(`
`),cwd:e.cwd??"",port:e.port===null||e.port===void 0?"":String(e.port),persistent:e.persistent===void 0?"inherit":e.persistent?"on":"off",autostart:e.autostart===void 0?"inherit":e.autostart?"on":"off",onPortConflict:e.onPortConflict??""}}function Gt(e){return e.split(`
`).map(t=>t.trim()).filter(t=>t.length>0)}function pt(e){let t=e.trim();if(t.length===0)return null;let n=Number(t);return!Number.isInteger(n)||n<1||n>65535?"invalid":n}function Kt(e){return/^[a-z0-9][a-z0-9_-]*$/.test(e)}function qt(e,t){return e.length===t.length&&e.every((n,o)=>n===t[o])}function Yt(e){let t=e.id.trim(),n=e.command.trim();if(!Kt(t)||n.length===0)return null;let o={id:t,command:n},r=e.label.trim();r.length>0&&(o.label=r);let a=Gt(e.args);a.length>0&&(o.args=a);let s=e.cwd.trim();s.length>0&&(o.cwd=s);let d=pt(e.port);d!=="invalid"&&d!==null&&(o.port=d);for(let i of["autostart","persistent"])e[i]!=="inherit"&&(o[i]=e[i]==="on");return e.onPortConflict!==""&&(o.onPortConflict=e.onPortConflict),o}function ht(e,t){let n={},o=t.label.trim();t.label!==(e.label??"")&&o!==(e.label??"")&&(n.label=o.length>0?o:null);let r=t.command.trim();t.command!==e.command&&r.length>0&&r!==(e.command??"")&&(n.command=r);let a=Gt(t.args);t.args!==(e.args??[]).join(`
`)&&!qt(a,e.args??[])&&(n.args=a);let s=t.cwd.trim();t.cwd!==e.cwd&&s.length>0&&s!==(e.cwd??"")&&(n.cwd=s);let d=pt(t.port);d!=="invalid"&&d!==(e.port??null)&&(n.port=d);for(let i of["autostart","persistent"])t[i]!=="inherit"&&e[i]!==(t[i]==="on")&&(n[i]=t[i]==="on");return t.onPortConflict!==""&&t.onPortConflict!==e.onPortConflict&&(n.onPortConflict=t.onPortConflict),Object.keys(n).length>0?n:null}function Pe({label:e,hint:t,children:n}){return(0,I.jsxs)("div",{className:"hh-field-block",children:[(0,I.jsxs)("div",{className:"hh-field",children:[(0,I.jsx)("span",{className:"hh-field-label",children:e}),n]}),t===void 0?null:(0,I.jsx)(b,{children:t})]})}function ut({t:e,title:t,initial:n,stored:o,managed:r,refreshing:a,offline:s,submitLabel:d,busy:i,lockId:c,onSubmit:g,onCancel:f}){let[x]=(0,Me.useState)(n),[D]=(0,Me.useState)(r),[S]=(0,Me.useState)(()=>[...o?.args??[]]),F=c&&!s&&(D!==r||!qt(S,o?.args??[])||ao.some(R=>n[R]!==x[R])),[h,N]=(0,Me.useState)(n),P=(R,$)=>N(ee=>({...ee,[R]:$})),C=h.id.trim(),H=!c&&C.length>0&&!Kt(C),E=pt(h.port),W=!c&&C.length===0,_=h.command.trim().length===0,ce=o&&!F&&!s?ht(o,h):null,V=Object.keys(ce??{}),Y=V.filter(R=>["command","args","port","cwd","persistent","onPortConflict"].includes(R)),J=i||W||_||H||E==="invalid",Q=e(W||_?"fieldRequired":H?"fieldIdInvalid":"fieldPortInvalid");return(0,I.jsx)("div",{className:"hh-note",role:"group","aria-label":t,children:(0,I.jsxs)("div",{className:"hh-note-body",children:[(0,I.jsx)("strong",{children:t}),(0,I.jsx)(Pe,{label:e("fieldId"),hint:e("fieldIdHint"),children:(0,I.jsx)("input",{className:"hh-input",value:h.id,readOnly:c,disabled:i,onChange:R=>P("id",R.target.value)})}),(0,I.jsx)(Pe,{label:e("fieldCommand"),children:(0,I.jsx)("input",{className:"hh-input",value:h.command,disabled:i,onChange:R=>P("command",R.target.value)})}),(0,I.jsx)(Pe,{label:e("fieldArgs"),hint:e("fieldArgsHint"),children:(0,I.jsx)("textarea",{className:"hh-input",rows:3,value:h.args,disabled:i,onChange:R=>P("args",R.target.value)})}),(0,I.jsx)(Pe,{label:e("fieldCwd"),children:(0,I.jsx)("input",{className:"hh-input",value:h.cwd,disabled:i,onChange:R=>P("cwd",R.target.value)})}),(0,I.jsx)(Pe,{label:e("fieldLabel"),children:(0,I.jsx)("input",{className:"hh-input",value:h.label,disabled:i,onChange:R=>P("label",R.target.value)})}),(0,I.jsx)(Pe,{label:e("fieldPort"),hint:e("fieldPortHint"),children:(0,I.jsx)("input",{className:"hh-input",type:"number",value:h.port,placeholder:"\u2014",disabled:i,onChange:R=>P("port",R.target.value)})}),["autostart","persistent"].map(R=>{let $=e(R==="autostart"?"fieldAutostart":"fieldPersistent");return(0,I.jsx)(Pe,{label:$,children:(0,I.jsx)(ke,{value:h[R],label:$,disabled:i||r,options:[{value:"inherit",label:e(c?"fieldUnchanged":"fieldInherit")},{value:"on",label:e("yes")},{value:"off",label:e("no")}],onChange:ee=>P(R,ee)})},R)}),r&&(0,I.jsx)(b,{children:e("fieldManagedPolicy")}),(0,I.jsx)(Pe,{label:e("fieldOnPortConflict"),children:(0,I.jsx)(ke,{value:h.onPortConflict,label:e("fieldOnPortConflict"),disabled:i||r,options:[{value:"",label:e(c?"fieldUnchanged":"fieldInherit")},...At.map(R=>({value:R,label:R}))],onChange:R=>P("onPortConflict",R)})}),(0,I.jsx)(b,{children:e("serversEditorHint")}),(0,I.jsxs)("div",{"aria-live":"polite",children:[s&&(0,I.jsx)(b,{children:e("editOffline")}),c&&x.cwd&&!h.cwd.trim()&&(0,I.jsx)(b,{children:e("editCwdUnchanged")}),F&&(0,I.jsx)(b,{children:e("editStale")}),V.length>0&&(0,I.jsx)(b,{children:e("editChanges",{fields:V.join(", ")})}),Y.length>0&&(0,I.jsx)(b,{children:e("editNextStart",{fields:Y.join(", ")})})]}),J&&!i?(0,I.jsx)(b,{children:Q}):null,(0,I.jsxs)("div",{className:"hh-btn-row",children:[(0,I.jsx)(w,{variant:"primary",busy:i,disabled:J||a||F||c&&ce===null,onClick:()=>g(h),children:d}),(0,I.jsx)(w,{variant:"ghost",disabled:i,onClick:f,children:e("confirmCancel")})]})]})})}var so=5e3;function Ie(e,t){let n=e[t];return typeof n=="number"&&Number.isFinite(n)?n:null}function Jt(e,t){let n=e[t];return typeof n=="string"&&n.length>0?n:null}function Zt(e){let t=e/1e3;return`${Number.isInteger(t)?t:t.toFixed(1)}s`}function Xt(e,t,n){if(!le(e))return"\u2014";if(e.enabled!==!0)return n("serversDisabled");let o=Jt(e,"mode"),r=le(e.http)?e.http:null,a;if(o==="http"||o===null&&r!==null){let d=(r===null?null:Jt(r,"path"))??"/",i=r===null?null:Ie(r,"expectStatus"),c=r===null?null:Ie(r,"expectStatusBelow");a=i!==null?n("serversHealthHttp",{status:i,path:d}):c!==null?n("serversHealthHttpBelow",{status:c,path:d}):n("serversHealthHttpProbe",{path:d})}else t!==null?a=n("serversHealthPort",{port:t}):a=n("serversHealthProbe");let s=Ie(e,"intervalMs");return s!==null&&s!==so?`${a} \xB7 ${n("serversHealthEvery",{seconds:Zt(s)})}`:a}function Qt(e,t){if(!le(e))return"\u2014";if(e.enabled===!1)return t("serversDisabled");let n=Ie(e,"maxRetries"),o=Ie(e,"baseDelayMs"),r=Ie(e,"factor");return n===null||o===null||r===null?t("serversEnabled"):t("serversRestartSummary",{retries:n,base:Zt(o),factor:r})}function en(e){return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}function tn(e){if(typeof e!="object"||e===null)return null;let t=e.result;if(typeof t!="object"||t===null)return null;let{ok:n,detail:o,commands:r}=t;return n!==!1?null:{detail:typeof o=="string"?o:"",commands:en(r)}}function nn(e){return le(e)?{ok:e.ok===!0,action:e.action==="uninstall"?"uninstall":"install",detail:typeof e.detail=="string"?e.detail:"",commands:en(e.commands),mechanism:e.mechanism??null}:null}var io=["enabled-running","enabled-failing","installed-disabled"];function Re(e,t){return t==="auto"?"auto":e.length===0||e.some(n=>n.mechanism===t)?t:"auto"}function on(e,t){let n=e.filter(s=>s.available).map(s=>s.mechanism),o=n.filter(s=>s!=="unsupported"),r=["auto",...o.length>0?o:n],a=Re(e,t);return a!=="auto"&&!r.includes(a)&&r.push(a),r}function rn(e,t){return e!==null&&e!==t}function lo(e,t){return e===null||e.ok?!1:e.action==="install"?io.includes(t):t==="not-installed"}function an(e,t,n,o,r){if(e!==null&&e.state===n&&e.mechanism===o)return e;let a=o??(r==="auto"?null:r);return t!==null&&t.mechanism!==a||lo(t,n)?null:t}var co={"not-installed":"idle","installed-disabled":"warn","enabled-running":"ok","enabled-failing":"bad",unsupported:"idle"};function po(...e){return e.filter(t=>t!==null&&t.length>0).join(" \xB7 ")}function ho(e,t){let{panel:n}=e;return n.reachable?{key:"panel",tone:"ok",name:t("sigPanel"),state:t("stateAnswering"),meta:j(n.version),href:n.url}:{key:"panel",tone:e.lastError===null?"idle":"bad",name:t("sigPanel"),state:t("stateNotAnswering"),meta:n.home,href:null}}function uo(e,t){let{boot:n}=e,r=e.settings.autostart.enabled&&n.state==="not-installed"?"warn":co[n.state]??"idle",a=Re(n.candidates??[],e.settings.autostart.mechanism),s=n.mechanism??(a==="auto"?null:a);return{key:"autostart",tone:r,name:t("sigAutostart"),state:t(ze[n.state]??"bootStateUnsupported"),meta:s??"",href:null}}function go(e,t){let n=(e.entries??[]).filter(g=>g.intent.id===(e.defaultEntryId??"dsh")),o=t("sigEntry",{id:e.defaultEntryId??"dsh"}),r=e.settings.manageDsh===!0,a=e.surface==="desktop",s=n.filter(g=>!g.exists).length,d=n.filter(g=>g.drift.length>0).length,i=n.find(g=>g.live!==null)?.live??null;return{key:"entry",tone:a?"idle":r?s>0?"bad":d>0?"warn":i!==null?"ok":"warn":"idle",name:o,state:t(a?"stateWebOnly":r?"stateManaged":"stateNotManaged"),meta:!r||a?"":i===null?t("entriesNotRunning"):po(j(i.status),i.pid===null?null:`pid ${i.pid}`),href:null}}function sn(e,t){return[ho(e,t),uo(e,t),go(e,t)]}function ln(e,t){let n=e.filter(o=>o.status==="running").length;return t("serversCount",{running:n,total:e.length})}var p=require("react/jsx-runtime");function Je(e,t){return{workspace:e,id:t}}function mo(e,t){return{workspace:e,entry:t}}function fo(e,t,n){return{workspace:e,id:t,patch:n}}function vo(e,t){return{workspace:e,id:t}}function pe(e,t,n){return`${t}:${e}/${n}`}function Ye(e,t){return t!==null&&t.workspace===e?t.value:null}function bo({handoff:e,t,workspace:n,server:o,run:r,busy:a,offline:s,onEdit:d,onDelete:i,onFreePort:c}){let g=o.status==="running";return(0,p.jsxs)(p.Fragment,{children:[e?null:(0,p.jsx)(w,{variant:"ghost",disabled:s||g,busy:a===pe(n,"servers.start",o.id),onClick:()=>{r(pe(n,"servers.start",o.id),()=>A("servers.start",Je(n,o.id)))},children:t("serversStart")}),(0,p.jsx)(w,{variant:"ghost",disabled:s||!g,busy:a===pe(n,"servers.stop",o.id),onClick:()=>{r(pe(n,"servers.stop",o.id),()=>A("servers.stop",Je(n,o.id)))},children:t("serversStop")}),(0,p.jsx)(w,{variant:"ghost",disabled:s||!g&&!e,busy:a===pe(n,"servers.restart",o.id),onClick:()=>{e&&!window.confirm(t("restartDshConfirm",{id:o.id}))||r(pe(n,"servers.restart",o.id),()=>A("servers.restart",{...Je(n,o.id),...e?{handoff:!0}:{}}))},children:t("serversRestart")}),(0,p.jsx)(w,{variant:"ghost",disabled:s||o.status==="unknown",onClick:d,children:t("serversEdit")}),(0,p.jsx)(w,{variant:"ghost",disabled:s,onClick:i,children:t("serversDelete")}),e||o.config.port==null?null:(0,p.jsx)(w,{variant:"ghost",disabled:s,onClick:c,children:t("serversFreePort")})]})}function Oe({t:e,server:t}){let n=t.snoozedUntil&&t.snoozedUntil>Date.now()?(0,p.jsx)(z,{tone:"warn",children:e(t.recoveryPaused?"serversMaintenance":"serversAlertsPaused",{until:new Date(t.snoozedUntil).toLocaleString()})}):null;if(t.stoppedByPanel===!0&&t.status==="stopped")return(0,p.jsxs)("span",{title:e("serversStoppedByPanel"),children:[(0,p.jsx)(z,{tone:"warn",children:e("serversStopped")}),n]});let o=t.status==="running",r=o&&t.health==="unhealthy",a=r||t.status==="crashed"||t.status==="conflict"||t.status==="backoff";return(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)(z,{tone:a?"warn":o?"ok":"idle",children:r?e("serversUnhealthy"):t.status}),n,t.restartRequired&&(0,p.jsxs)(z,{tone:"warn",children:[e("serversPendingRestart"),t.restartFields?.length?` \xB7 ${t.restartFields.join(", ")}`:""]})]})}function yo({t:e,server:t,workspace:n,panelUrl:o}){let r=t.status==="running"&&t.health==="unhealthy",a=t.status==="backoff",s=t.status==="conflict",d=t.status==="stopped"&&t.stoppedByPanel;if(!r&&!a&&!s&&!d&&t.status!=="crashed")return null;let i=o&&/^https?:\/\//i.test(o)?`${o.replace(/\/+$/,"")}/w/${encodeURIComponent(n)}/logs?server=${encodeURIComponent(t.id)}`:null,c=r||d?"serverProbeHint":s?"serverConflictHint":"serverCrashHint";return(0,p.jsxs)(U,{tone:"warn",title:t.id,children:[(0,p.jsx)("p",{children:e(c)}),(0,p.jsxs)("div",{className:"hh-btn-row",children:[(a||t.status==="crashed")&&(t.exitSignal?e("serverExitSignal",{signal:t.exitSignal}):t.exitCode!=null&&e("serverExitCode",{code:String(t.exitCode)})),r&&t.unhealthySince!=null&&e("serverUnhealthySince",{time:new Date(t.unhealthySince).toLocaleString()}),a&&!t.recoveryPaused&&t.nextRetryAt!=null&&e("serverRetryAt",{time:new Date(t.nextRetryAt).toLocaleString()}),i&&(0,p.jsx)(ae,{href:i,children:e("serverLogs")})]})]})}function dn({text:e}){return e.length===0?(0,p.jsx)(p.Fragment,{children:"\u2014"}):(0,p.jsx)("span",{className:"hh-nowrap",title:e,children:(0,p.jsx)(Z,{children:e})})}function wo(e,t){return e?e.config.enabled===!1?t("serversDisabled"):e.status==="stopped"&&e.stoppedByPanel?t("serversStopped"):e.status==="running"&&e.health==="unhealthy"?t("serversUnhealthy"):["crashed","conflict","backoff"].includes(e.status)?e.status:null:t("serversNotListed")}function cn({t:e,status:t,run:n,busy:o,uiStyle:r,workspace:a,servers:s,serversError:d,refreshing:i}){let c=s.filter(u=>u.workspace===a),g=d!==null||a===t.workspace&&!!t.lastError,f=g||!t.panel.reachable||o!==null,x=new Map(a===t.workspace?(t.entries??[]).filter(u=>u.managed).map(u=>[u.intent.id,u.intent]):[]),D=!i&&!g&&t.panel.reachable,S=(0,be.useRef)(new Map),F=new Map(c.map(u=>[u.id,u])),h=new Map,N=new Map;for(let{id:u,config:B}of F.values()){if(!Array.isArray(B.dependsOn))continue;let v=[...new Set(B.dependsOn.filter(k=>typeof k=="string"&&k!==u))];h.set(u,v);for(let k of v){let re=N.get(k)??[];re.push(u),N.set(k,re)}}let P=u=>(0,p.jsx)("span",{className:"hh-item-name hh-server-target",tabIndex:-1,ref:B=>{B?S.current.set(u,B):S.current.delete(u)},children:u}),C=(u,B=!1)=>{if(!u?.length)return null;let v=u.map(k=>{let re=F.get(k),ye=!g&&t.panel.reachable&&!B?wo(re,e):null;return r==="compact"&&!ye?null:(0,p.jsxs)("span",{className:"hh-relation",children:[re?(0,p.jsx)("button",{type:"button",className:"hh-link hh-relation-jump",onClick:()=>S.current.get(k)?.focus(),children:k}):(0,p.jsx)("span",{children:k}),D&&ye&&(0,p.jsx)(z,{tone:"warn",children:ye})]},k)});return v.some(Boolean)?(0,p.jsx)(L,{label:e(B?"serversRequiredBy":"serversDependsOn"),children:(0,p.jsx)("span",{className:"hh-relations",children:v})}):null},[H,E]=(0,be.useState)(!1),[W,_]=(0,be.useState)(null),[ce,V]=(0,be.useState)(null),[Y,J]=(0,be.useState)(null),[Q,R]=(0,be.useState)(null),$=Ye(a,W),ee=Ye(a,ce),ne=Ye(a,Y),ue=Ye(a,Q),Xe=()=>{E(!0),_(null),V(null),J(null)},Ve=u=>{E(!1),_({workspace:a,value:u}),V(null),J(null)},Ue=()=>{E(!1),_(null)},Qe=async u=>{let B=Yt(u);if(B===null)return;(await n("servers.create",()=>A("servers.create",mo(a,B)))).ok&&Ue()},et=async(u,B,v)=>{let k=ht(v.config,B);if(k===null){_(null);return}(await n(pe(a,"servers.update",u),()=>A("servers.update",fo(a,u,k)))).ok&&_(null)},tt=async u=>{V(null),await n(pe(a,"servers.delete",u),()=>A("servers.delete",vo(a,u)))},nt=async u=>{J(null);let B=await n(pe(a,"servers.freePort",u.id),()=>A("servers.freePort",Je(a,u.id)));if(!B.ok){R({workspace:a,value:e("serversPortRefused",{message:B.error.message})});return}let v=B.value,k=v?.port??u.config.port??"\u2014";if(v?.free===!0){R({workspace:a,value:e("serversPortFreed",{port:k})});return}R({workspace:a,value:v?.skipped!==void 0&&v.skipped.length>0?e("serversPortSkipped"):e("serversPortHeld",{port:k})})},xe=ne===null?null:c.find(u=>u.id===ne)??null;return(0,p.jsxs)(we,{icon:(0,p.jsx)(_e,{}),title:e("serversTitle"),action:g?null:(0,p.jsx)(z,{children:ln(c,e)}),children:[(0,p.jsxs)(b,{children:[`${e("serversWorkspace")} `,(0,p.jsx)(Z,{children:a})," \xB7 ",t.panel.url===null?e("serversHintNoPanel"):(0,p.jsxs)(p.Fragment,{children:[`${e("serversHintPanel")} `,(0,p.jsx)(ae,{href:t.panel.url,children:t.panel.url})]})]}),d===null?null:(0,p.jsx)(Ke,{title:e("errorTitle"),detail:`${d.code} \u2014 ${d.message}`}),(0,p.jsx)("div",{className:"hh-btn-row",children:(0,p.jsx)(w,{variant:"primary",disabled:f||H,onClick:Xe,children:e("serversAdd")})}),H?(0,p.jsx)(ut,{t:e,title:e("serversCreateTitle"),initial:ct({id:"",command:""}),submitLabel:e("serversCreate"),refreshing:f||i,busy:o==="servers.create",lockId:!1,onSubmit:u=>{Qe(u)},onCancel:Ue},"create"):null,xe===null?null:(0,p.jsxs)(U,{tone:"warn",title:e("serversFreePortTitle",{port:j(xe.config.port)}),children:[(0,p.jsx)("p",{children:e("serversFreePortBody")}),(0,p.jsxs)("div",{className:"hh-note-actions",children:[(0,p.jsx)(w,{onClick:()=>J(null),children:e("confirmCancel")}),(0,p.jsx)(w,{variant:"danger",disabled:f,busy:o===pe(a,"servers.freePort",xe.id),onClick:()=>{nt(xe)},children:e("serversFreePortGo")})]})]}),ue===null?null:(0,p.jsx)(b,{children:ue}),c.length===0?g?null:(0,p.jsx)(b,{children:e("serversEmpty")}):(0,p.jsx)("div",{className:r==="detailed"?"hh-cards":"hh-list",children:c.map(u=>{let B=u.config,v=$===u.id?(0,p.jsx)(ut,{t:e,title:e("serversEditTitle",{id:u.id}),initial:ct(B),stored:B,refreshing:i||o!==null,offline:g||!t.panel.reachable||u.status==="unknown",managed:x.has(u.id),submitLabel:e("serversSave"),busy:o===pe(a,"servers.update",u.id),lockId:!0,onSubmit:ot=>{et(u.id,ot,u)},onCancel:()=>_(null)},`edit:${u.id}`):null,k=ee===u.id?(0,p.jsxs)(U,{tone:"warn",title:e("serversDeleteTitle",{id:u.id}),children:[(0,p.jsx)("p",{children:e("serversDeleteBody",{workspace:a})}),(0,p.jsxs)("div",{className:"hh-note-actions",children:[(0,p.jsx)(w,{onClick:()=>V(null),children:e("confirmCancel")}),(0,p.jsx)(w,{variant:"danger",disabled:f,busy:o===pe(a,"servers.delete",u.id),onClick:()=>{tt(u.id)},children:e("serversDeleteGo")})]})]}):null,re=(0,p.jsx)(bo,{handoff:u.status==="conflict"&&t.settings.manageDsh===!0&&t.surface!=="desktop"&&a===t.workspace&&u.id===(t.defaultEntryId??"dsh"),t:e,workspace:a,server:u,run:n,busy:o,offline:f,onEdit:()=>Ve(u.id),onDelete:()=>{V({workspace:a,value:u.id}),_(null),E(!1)},onFreePort:()=>{J({workspace:a,value:u.id}),_(null),E(!1)}}),ye=D?(0,p.jsx)(yo,{server:u,workspace:a,panelUrl:t.panel.url,t:e}):null;if(r==="detailed"){let ot=(B.args??[]).join(" "),rt=B.cwd??"",Vn=B.persistent??x.get(u.id)?.persistent;return(0,p.jsxs)("article",{className:"hh-card",children:[(0,p.jsxs)("div",{className:"hh-card-head",children:[P(u.id),(0,p.jsx)(Oe,{t:e,server:u}),Vn===!0?(0,p.jsx)("span",{title:e("serversPersistentHint"),children:(0,p.jsx)(z,{tone:"accent",children:e("serversPersistent")})}):null,(0,p.jsx)("span",{className:"hh-item-spacer"}),(0,p.jsx)("span",{className:"hh-item-actions",children:re})]}),ye,(0,p.jsxs)("div",{className:"hh-card-facts",children:[(0,p.jsx)(L,{label:e("serversUrl"),children:u.url===null?j(u.url):(0,p.jsx)(ae,{href:u.url,children:u.url})}),(0,p.jsx)(L,{label:e("serversPid"),children:j(u.pid)}),(0,p.jsx)(L,{label:e("serversPort"),children:j(B.port)}),(0,p.jsx)(L,{label:e("serversAutostart"),children:B.autostart===void 0?"\u2014":B.autostart?e("yes"):e("no")})]}),C(h.get(u.id)),C(N.get(u.id),!0),u.recentEvents?.length?(0,p.jsx)(de,{label:e("serversRecentEvents"),children:u.recentEvents.map(({ts:Un,type:Wn,outcome:_n,actor:$n,via:jn},zn)=>(0,p.jsx)(L,{label:new Date(Un).toLocaleString(),children:[Wn,_n,$n,jn].filter(Boolean).join(" \xB7 ")},zn))}):null,(0,p.jsxs)(de,{label:e("serversConfiguration"),children:[(0,p.jsx)(L,{label:e("serversCommand"),children:(0,p.jsx)(dn,{text:B.command??""})}),(0,p.jsx)(L,{label:e("serversArgs"),children:(0,p.jsx)(dn,{text:ot})}),(0,p.jsx)(L,{label:e("serversCwd"),children:rt.length===0?"\u2014":(0,p.jsx)("span",{className:"hh-nowrap",title:rt,children:(0,p.jsx)(Z,{children:Ge(rt)})})}),(0,p.jsx)(L,{label:e("serversOnPortConflict"),children:j(B.onPortConflict)}),(0,p.jsx)(L,{label:e("serversHealth"),children:Xt(B.health,B.port??null,e)}),(0,p.jsx)(L,{label:e("serversRestartPolicy"),children:Qt(B.restart,e)})]}),(0,p.jsx)(de,{label:e("serversRawConfig"),children:(0,p.jsx)("pre",{className:"hh-output",children:JSON.stringify(B,null,2)})}),v,k]},u.id)}return(0,p.jsxs)(be.Fragment,{children:[(0,p.jsxs)("div",{className:"hh-item",children:[(0,p.jsxs)("span",{className:"hh-item-main",children:[P(u.id),(0,p.jsx)(Oe,{t:e,server:u}),u.url===null?null:(0,p.jsx)(ae,{href:u.url,children:u.url})]}),(0,p.jsx)("span",{className:"hh-item-spacer"}),u.pid===null?null:(0,p.jsx)("span",{className:"hh-item-meta",children:`${e("serversPid")} ${u.pid}`}),(0,p.jsx)("span",{className:"hh-item-actions",children:re})]}),C(h.get(u.id)),ye,v,k]},u.id)})})]})}var se=require("react/jsx-runtime");function So(e){let t=typeof e.label=="string"?e.label.trim():"";return t.length===0||t===e.id?e.id:`${e.id} \u2014 ${t}`}function gt(e,t){return e.incomplete?t("inventoryIncomplete"):e.source==="file"?t("workspacesCountsFile",{servers:e.servers}):t("workspacesCounts",{servers:e.servers,running:e.running})}function pn({t:e,status:t,viewing:n,onView:o}){let r=t.workspaces??[],a=t.workspace??Rt,s=t.defaultEntryId??"dsh",d=t.legacyRoot===!0||(t.lastError??"").includes("pre-0.7"),i=r.some(c=>c.source==="file");return(0,se.jsxs)(we,{icon:(0,se.jsx)(_e,{}),title:e("workspacesTitle"),action:(0,se.jsx)(z,{tone:"accent",children:n}),children:[(0,se.jsx)(b,{children:e("workspacesHint",{id:s})}),r.length===0?(0,se.jsx)(b,{children:e("workspacesEmpty")}):(0,se.jsx)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("workspacesViewLabel"),children:r.map(c=>{let g=c.id===a?(0,se.jsx)(qe,{children:e("workspacesManagedTag")}):c.id===n?(0,se.jsx)(z,{tone:"accent",children:e("workspacesViewingTag")}):void 0;return(0,se.jsx)(Le,{label:So(c),meta:gt(c,e),hint:g,checked:c.id===n,onChange:()=>o(c.id)},c.id)})}),i?(0,se.jsx)(U,{tone:"warn",children:e("workspacesDegraded")}):null,d?(0,se.jsx)(U,{tone:"warn",title:e("workspaceLegacyTitle"),children:(0,se.jsx)("p",{children:e("workspaceLegacyBody")})}):null]})}var y=require("react/jsx-runtime");function un(e,t,n){return!e||!t||!/^https?:\/\//i.test(e)?null:`${e.replace(/\/+$/,"")}/w/${encodeURIComponent(t)}/logs?server=${encodeURIComponent(n)}`}function ko({home:e,url:t,t:n,workspace:o}){let[r,a]=(0,me.useState)(!1),[s,d]=(0,me.useState)();async function i(){a(!0),d(null),d(await A("servers.list",{home:e,workspace:o.id}))}return(0,y.jsxs)("div",{children:[(0,y.jsxs)("div",{className:"hh-btn-row",children:[(0,y.jsxs)("button",{type:"button",className:"hh-btn","aria-expanded":r,onClick:()=>{r?a(!1):s===null?a(!0):i()},children:[(0,y.jsx)("span",{"aria-hidden":"true",children:r?"\u25BE ":"\u25B8 "}),o.label&&o.label!==o.id?`${o.label} (${o.id})`:o.id]}),!o.incomplete&&!r&&s===void 0&&(0,y.jsx)("span",{children:gt(o,n)}),r&&(0,y.jsx)(w,{variant:"ghost",busy:s===null,onClick:()=>{i()},children:n("refresh")})]}),o.incomplete&&s?.ok!==!1&&(0,y.jsx)(U,{tone:"warn",children:n("inventoryIncomplete")}),r&&s?.ok===!1&&(0,y.jsx)(U,{tone:"warn",children:s.error.message}),r&&!o.incomplete&&s?.ok&&s.value.length===0&&(0,y.jsx)(b,{children:n("serversEmpty")}),r&&s?.ok&&s.value.map(c=>{let g=un(t,o.id,c.id);return(0,y.jsxs)(L,{label:c.id,children:[c.status==="unknown"?n("panelConfigOnly"):(0,y.jsx)(Oe,{server:c,t:n}),c.config.port!=null&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",(0,y.jsx)(Z,{children:c.config.port})]}),g&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",(0,y.jsx)(ae,{href:g,children:n("serverLogs")})]})]},c.id)})]})}function xo({home:e,url:t,t:n}){let[o,r]=(0,me.useState)();async function a(){r(null),r(await A("workspaces.list",{home:e}))}return(0,y.jsxs)("div",{children:[(0,y.jsx)(w,{variant:"ghost",busy:o===null,onClick:()=>{a()},children:n(o?"refresh":"panelInspect")}),o?.ok===!1&&(0,y.jsx)(U,{tone:"warn",children:o.error.message}),o?.ok&&o.value.length===0&&(0,y.jsx)(b,{children:n("workspacesEmpty")}),o?.ok&&o.value.map(s=>(0,y.jsx)(ko,{home:e,url:t,t:n,workspace:s},s.id))]})}function gn({instance:e,t}){return(0,y.jsx)(xo,{home:e.home,url:e.url,t},JSON.stringify([e.home,e.pid,e.running]))}async function hn(e,t,n,o){let r=()=>({signal:AbortSignal.any([t,AbortSignal.timeout(15e3)])}),a=r(),s=o===void 0?await A("workspaces.list",{home:e},a):{ok:!0,value:[{id:o,incomplete:void 0}]};if(!s.ok)return[{home:e,error:a.signal.aborted?n("inventoryTimeout"):s.error.message}];let d=[];for(let{id:i,incomplete:c}of s.value){if(t.aborted)break;let g=r(),f=await A("servers.list",{home:e,workspace:i},g);d.push(f.ok?{home:e,workspace:i,incomplete:c,servers:f.value}:{home:e,workspace:i,incomplete:c,error:g.signal.aborted?n("inventoryTimeout"):f.error.message})}return d}function mn({instances:e,t}){let[n,o]=(0,me.useState)(),[r,a]=(0,me.useState)(""),s=(0,me.useRef)(null);(0,me.useEffect)(()=>()=>s.current?.abort(),[]);let[d,i]=(0,me.useState)(),c=d!==void 0||n!==void 0&&n.size<e.length;async function g(h){if(!h.workspace||h.incomplete)return f(h.home);let N=s.current;if(N){i(h);try{let[P]=await hn(h.home,N.signal,t,h.workspace);if(N.signal.aborted)return;P&&o(C=>new Map(C).set(h.home,(C?.get(h.home)??[]).map(H=>H===h?P:H)))}finally{i(P=>P===h?void 0:P)}}}async function f(h){s.current?.abort(),i(void 0);let N=new AbortController;s.current=N;let P=e.filter(H=>h===void 0||H.home===h);o(H=>{let E=new Map(h===void 0?[]:H);return h!==void 0&&E.delete(h),E});async function C(){for(;!N.signal.aborted;){let H=P.shift();if(!H)return;let E=await hn(H.home,N.signal,t);N.signal.aborted||o(W=>new Map(W).set(H.home,E))}}await Promise.all(Array.from({length:Math.min(P.length,4)},C))}let x=new Map(e.filter(h=>h.running&&h.pid!=null).map(h=>[h.pid,h.home])),D=new Map(e.map(h=>[h.home,h.url])),S=r.trim().toLowerCase(),F=e.flatMap(({home:h})=>{let N=n?.get(h);return N?!S||h.toLowerCase().includes(S)?N.length?N:[{home:h}]:N.flatMap(P=>{if(P.error||[h,P.workspace].some(H=>H?.toLowerCase().includes(S)))return[P];let C=P.servers?.filter(H=>H.id.toLowerCase().includes(S)||String(H.config?.port??"").includes(S));return C?.length||P.incomplete?[{...P,servers:C}]:[]}):[]});return(0,y.jsxs)("div",{children:[(0,y.jsxs)("div",{className:"hh-btn-row",children:[(0,y.jsx)(w,{variant:"ghost",busy:c,onClick:()=>{f()},children:t(n?"panelInventoryRefresh":"panelInventory")}),n&&c&&!d&&(0,y.jsxs)("span",{role:"status",children:[t("loading")," ",n.size,"/",e.length]})]}),n&&(0,y.jsx)("input",{className:"hh-input",type:"search","aria-label":t("inventoryFilter"),placeholder:t("inventoryFilter"),value:r,onChange:h=>a(h.target.value)}),n&&!c&&!F.length&&(0,y.jsx)(b,{children:t(S?"inventoryEmpty":"workspacesEmpty")}),F.map(h=>{let N=D.get(h.home)??null,P=N&&/^https?:\/\//i.test(N)?N:null;return(0,y.jsxs)("div",{className:"hh-card",children:[(0,y.jsx)(Z,{children:h.home}),h.workspace&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",h.workspace]}),P&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",(0,y.jsx)(ae,{href:P,children:P})]}),h.error&&(0,y.jsxs)(U,{tone:"warn",children:[h.error,(0,y.jsx)(w,{variant:"ghost",busy:d===h,disabled:c,onClick:()=>{g(h)},children:t("retry")})]}),!h.error&&!h.workspace&&(0,y.jsx)(b,{children:t("workspacesEmpty")}),h.incomplete&&!h.error&&(0,y.jsx)(U,{tone:"warn",children:t("inventoryIncomplete")}),!h.incomplete&&h.servers?.length===0&&(0,y.jsx)(b,{children:t("serversEmpty")}),h.servers?.map(C=>{let H=C.pid==null?void 0:x.get(C.pid),E=un(N,h.workspace,C.id);return(0,y.jsxs)(L,{label:C.id,children:[C.status==="unknown"?t("panelConfigOnly"):(0,y.jsx)(Oe,{server:C,t}),C.config?.port!=null&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",(0,y.jsx)(Z,{children:C.config.port})]}),E&&(0,y.jsxs)(y.Fragment,{children:[" \xB7 ",(0,y.jsx)(ae,{href:E,children:t("serverLogs")})]}),H&&H!==h.home&&(0,y.jsx)(b,{children:t("panelChild",{home:H})})]},C.id)})]},JSON.stringify([h.home,h.workspace]))})]})}var l=require("react/jsx-runtime"),Po={absent:"panelTokenWarnAbsent",present:"panelTokenWarnPresent",stale:"panelTokenWarnStale"};function Co(e){if(e.token!=="enrolled")return e.token!=="unknown"?Po[e.token]:e.url===null?void 0:"panelTokenWarnUnreachable"}function To(e,t){if(!e.ok)return t("panelTokenRegenerateFailed",{message:e.error.message});let n=e.value?.panel;return n!==void 0&&n.detail.length>0?n.detail:t("panelTokenRegenerated")}var No=new Set(["network","no-fetch","client"]);function Eo(e,t){return e.ok?e.value?.detail||t("panelStopped"):No.has(e.error.code)?t("panelStopping"):t("panelStopFailed",{message:e.error.message})}function Ro(e){let t=/(?:control )?port (\d{1,5}) is already in use/i.exec(e);if(t===null)return null;let n=Number(t[1]);return n>=1&&n<=65535?n:null}function fn(e,t,n){let o=n==="start"?"panelStartFailed":"panelReplaceFailed";if(!e.ok)return t(o,{message:e.error.message});let r=e.value;return r?.ok===!1?t(o,{message:r.detail??""}):r?.detail&&r.detail.length>0?r.detail:null}function Ao({value:e,current:t,label:n,hint:o,applyLabel:r,disabled:a,onChange:s}){let[d,i]=(0,oe.useState)(e??"");(0,oe.useEffect)(()=>{i(e??"")},[e]);let c=d.trim()===""?null:d.trim(),g=()=>{c!==e&&s(c)};return(0,l.jsxs)("div",{className:"hh-field-block",children:[(0,l.jsxs)("div",{className:"hh-field hh-field-home",children:[(0,l.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-home",children:n}),(0,l.jsx)("input",{id:"hh-panel-home",className:"hh-input",type:"text",spellCheck:!1,value:d,placeholder:t,disabled:a,onChange:f=>i(f.target.value),onKeyDown:f=>{f.key==="Enter"&&g()}}),(0,l.jsx)(w,{disabled:a||c===e,onClick:g,children:r})]}),(0,l.jsx)(b,{children:o})]})}function Io({value:e,label:t,hint:n,invalidLabel:o,placeholder:r,disabled:a,onChange:s}){let[d,i]=(0,oe.useState)(e===null?"":String(e));(0,oe.useEffect)(()=>{i(e===null?"":String(e))},[e]);let c=d.trim()===""?null:Number(d),g=c!==null&&(!Number.isInteger(c)||c<1||c>65535),f=()=>{if(g){i(e===null?"":String(e));return}c!==e&&s(c)};return(0,l.jsxs)("div",{className:"hh-field-block",children:[(0,l.jsxs)("div",{className:"hh-field",children:[(0,l.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-port",children:t}),(0,l.jsx)("input",{id:"hh-panel-port",className:"hh-input",type:"number",value:d,placeholder:r,disabled:a,onChange:x=>i(x.target.value),onBlur:f,onKeyDown:x=>{x.key==="Enter"&&f()}})]}),(0,l.jsx)(b,{children:g?o:n})]})}function vn({status:e,t}){let n=e.servers.filter(o=>o.pid!=null);return!e.panel.reachable||!n.length?null:(0,l.jsxs)("div",{children:[(0,l.jsx)("p",{children:t("panelImpactScope",{workspace:e.workspace})}),["stop","leave-running",void 0].map(o=>{let r=n.filter(s=>s.panelStopAction===o).map(s=>s.id),a=o==="stop"?"panelImpactStops":o==="leave-running"?"panelImpactStays":"panelImpactUnknown";return r.length?(0,l.jsxs)("p",{children:[(0,l.jsx)("strong",{children:t(a)})," \xB7 ",r.join(", ")]},a):null})]})}function bn({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a}){let s=t.panel,d=t.cli,i=t.instances??[],c=d?.prefer??t.settings.cli?.prefer??"pinned",[g,f]=(0,oe.useState)(!1),[x,D]=(0,oe.useState)(null),[S,F]=(0,oe.useState)(null),[h,N]=(0,oe.useState)(!1),[P,C]=(0,oe.useState)(null),[H,E]=(0,oe.useState)(null),[W,_]=(0,oe.useState)(null),[ce,V]=(0,oe.useState)(!1),[Y,J]=(0,oe.useState)(null),Q=Co(s),R=d?.version??null,$=R!==null&&s.version!==null,ee=s.reachable&&$&&R!==s.version,{dependency:ne,global:ue}=d===void 0?{dependency:null,global:null}:Wt(d),Xe=d===void 0?[]:[`pnpm add -g home-hosted@${d.expectedRange}`,`npm install -g home-hosted@${d.expectedRange}`],Ve=v=>{o(k=>({...k,cli:{...k.cli,prefer:v}}))},Ue=async()=>{let v=await n("cli.installGlobal",()=>A("cli.installGlobal",{}));if(!v.ok){D(e("panelInstallFailed",{message:v.error.message}));return}let k=v.value;k?.ok===!1?D(k.output&&k.output.length>0?k.output:e("panelInstallFailed",{message:k.detail??""})):D(typeof k?.output=="string"?k.output:null)},Qe=async()=>{F(To(await n("panel.reclaimToken",()=>A("panel.reclaimToken",{})),e))},et=async()=>{let v=await n("panel.resetPassword",()=>A("panel.resetPassword",{}));if(!v.ok){J(null),E(v.error.message);return}let k=v.value;J(typeof k?.password=="string"?k.password:null),E(null)},tt=async v=>{let k=v===null?null:Ro(v);if(k===null){_(null);return}let re=await n("panel.portHolders",()=>A("panel.portHolders",{port:k}));if(!re.ok){_(null);return}let ye=re.value;_({port:ye.port,holders:ye.holders})},nt=async()=>{if(W===null)return;V(!1);let v=await n("panel.claimPort",()=>A("panel.claimPort",{port:W.port}));if(!v.ok){E(v.error.message);return}let k=v.value;if(k?.ok===!1){E(k.detail??"");return}_(null),await xe()},xe=async()=>{V(!1);let v=fn(await n("panel.start",()=>A("panel.start",{})),e,"start");E(v),await tt(v)},u=async()=>{f(!1),E(fn(await n("panel.takeover",()=>A("panel.takeover",{})),e,"replace"))},B=async()=>{N(!1),C(e("panelStopping")),C(Eo(await n("panel.stop",()=>A("panel.stop",{})),e))};return(0,l.jsxs)(we,{icon:(0,l.jsx)(vt,{}),title:e("panelTitle"),children:[Q===void 0?null:(0,l.jsxs)(U,{tone:"warn",title:e("panelTokenWarningTitle"),children:[(0,l.jsx)("p",{children:e(Q)}),s.sharedScopes===void 0?null:(0,l.jsx)("p",{children:e("panelTokenScopes",{scopes:s.sharedScopes.join(", ")})}),s.reachable||s.token==="unknown"?null:(0,l.jsx)("p",{children:e("panelTokenWarnPanelDown")}),(0,l.jsx)("div",{className:"hh-note-actions",children:(0,l.jsx)(w,{variant:"primary",busy:r==="panel.reclaimToken",onClick:()=>{Qe()},children:e("panelTokenRegenerate")})})]}),S===null?null:(0,l.jsx)(b,{children:S}),Y===null?null:(0,l.jsxs)(U,{tone:"warn",title:e("panelPasswordResetTitle"),children:[(0,l.jsx)("p",{children:e("panelPasswordResetBody")}),(0,l.jsx)(Ne,{text:Y,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,l.jsx)("p",{children:e("panelPasswordResetOnce")})]}),s.firstRunPassword===void 0?null:(0,l.jsx)(U,{tone:"warn",title:e("panelFirstRunPasswordTitle"),children:s.firstRunPassword.state==="recorded"?(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("p",{children:e("panelFirstRunPasswordBody")}),(0,l.jsx)(L,{label:e("panelFirstRunPasswordAccount"),children:(0,l.jsx)(Z,{children:s.firstRunPassword.account})}),(0,l.jsx)(Ne,{text:s.firstRunPassword.password,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,l.jsx)("p",{children:e("panelFirstRunPasswordChange",{account:s.firstRunPassword.account})})]}):(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("p",{children:e("panelFirstRunPasswordLost")}),(0,l.jsx)("div",{className:"hh-note-actions",children:(0,l.jsx)(w,{variant:"primary",busy:r==="panel.resetPassword",onClick:()=>{et()},children:e("panelPasswordReset")})})]})}),d===void 0?null:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("panelCopy"),children:[(0,l.jsx)(Le,{label:e("optionsPreferPinned"),hint:(0,l.jsx)(qe,{children:e("optionsRecommended")}),meta:ne===null?void 0:j(ne.version),path:ne?.path??void 0,checked:c==="pinned",disabled:ne===null||r==="settings",onChange:()=>Ve("pinned")}),(0,l.jsx)(Le,{label:e("optionsPreferGlobal"),meta:ue===null?void 0:j(ue.version),path:ue?.path??void 0,checked:c==="global",disabled:ue===null||r==="settings",onChange:()=>Ve("global")})]}),(0,l.jsx)(b,{children:e("panelCopyHint")}),d.source==="config"?(0,l.jsx)(b,{children:e("optionsConfigOverride")}):null,d.source==="path"&&c!=="global"?(0,l.jsx)(b,{children:e("panelCliNotPinned",{range:d.expectedRange})}):null,d.supported?null:(0,l.jsx)(U,{tone:"warn",children:e("panelCliUnsupported")}),d.launcherPath!=null&&d.launcherVersion==null?(0,l.jsx)(U,{tone:"warn",children:e("panelCliLauncherFailed")}):null]}),i.length<=1?null:(0,l.jsxs)(de,{label:e("panelInstances",{count:i.length}),open:a==="detailed",children:[(0,l.jsx)(mn,{instances:i,t:e},JSON.stringify(i.map(({home:v,pid:k,running:re})=>[v,k,re]))),i.map(v=>(0,l.jsxs)("div",{children:[(0,l.jsxs)(L,{label:v.managed?e("panelInstanceManaged"):e("panelInstanceOther"),children:[(0,l.jsx)(Z,{children:v.home}),v.url===null?null:(0,l.jsxs)(l.Fragment,{children:[" \xB7 ",(0,l.jsx)(ae,{href:v.url,children:v.url})]}),` \xB7 ${v.running?e("panelProcessRunning"):e("panelNoProcess")}`,v.version===null?null:` \xB7 ${v.version}`,v.parent&&(0,l.jsxs)(l.Fragment,{children:[" \xB7 ",e("panelInstanceParent")," ",(0,l.jsx)(Z,{children:v.parent.home})," \xB7 ",(0,l.jsxs)(Z,{children:[v.parent.workspaceId,"/",v.parent.serverId]})]}),v.hosting?` \xB7 ${e("panelInstanceHosts")}`:null]}),!v.managed&&(0,l.jsx)(gn,{instance:v,t:e})]},v.home)),(0,l.jsx)(b,{children:e("panelInstancesHint")})]}),ee?(0,l.jsx)(b,{children:e("panelOutdated")}):null,(0,l.jsxs)("div",{className:"hh-btn-row",children:[s.reachable?null:(0,l.jsx)(w,{variant:"primary",busy:r==="panel.start",onClick:()=>{xe()},children:e("panelStart")}),s.reachable?(0,l.jsx)(w,{variant:"danger",disabled:r!==null,onClick:()=>N(!0),children:e("panelStop")}):null,ee&&!g?(0,l.jsx)(w,{variant:"primary",onClick:()=>f(!0),children:e("panelReplace",{copy:e(c==="global"?"panelCopyGlobal":"panelCopyPinned")})}):null]}),P===null?null:(0,l.jsx)(b,{children:P}),H===null?null:(0,l.jsx)(jt,{title:e("panelActionOutput"),output:H}),W===null?null:(0,l.jsxs)("div",{className:"hh-note","data-tone":"warn",role:"note",children:[(0,l.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,l.jsx)(Te,{size:13})}),(0,l.jsxs)("div",{className:"hh-note-body",children:[(0,l.jsx)("strong",{children:e("panelPortConflictTitle",{port:String(W.port)})}),W.holders.length===0?(0,l.jsx)("p",{children:e("panelPortConflictGone")}):(0,l.jsx)("ul",{className:"hh-holder-list",children:W.holders.map(v=>(0,l.jsxs)("li",{children:[(0,l.jsx)(Z,{children:v.name??`pid ${String(v.pid)}`}),(0,l.jsx)("span",{className:"hh-item-meta",children:`pid ${String(v.pid)}`}),v.protected===!0?(0,l.jsx)(z,{tone:"warn",children:e("panelPortConflictProtected")}):null]},v.pid))}),W.holders.length===0||W.holders.some(v=>v.protected!==!0)?ce?(0,l.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelPortClaimTitle",{port:String(W.port)}),children:(0,l.jsxs)("div",{className:"hh-note-body",children:[(0,l.jsx)("strong",{children:e("panelPortClaimTitle",{port:String(W.port)})}),(0,l.jsx)("p",{children:e("panelPortClaimBody")}),(0,l.jsxs)("div",{className:"hh-note-actions",children:[(0,l.jsx)(w,{onClick:()=>V(!1),children:e("confirmCancel")}),(0,l.jsx)(w,{variant:"danger",busy:r==="panel.claimPort",onClick:()=>{nt()},children:e("confirmClaimPort")})]})]})}):(0,l.jsxs)("div",{className:"hh-note-actions",children:[(0,l.jsx)(w,{onClick:()=>{xe()},children:e("retry")}),(0,l.jsx)(w,{variant:"danger",onClick:()=>V(!0),children:e("panelPortClaim",{port:String(W.port)})})]}):null]})]}),h?(0,l.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelStopTitle"),children:(0,l.jsxs)("div",{className:"hh-note-body",children:[(0,l.jsx)("strong",{children:e("panelStopTitle")}),(0,l.jsx)("p",{children:e("panelStopBody")}),(0,l.jsx)(vn,{status:t,t:e}),(0,l.jsxs)("div",{className:"hh-note-actions",children:[(0,l.jsx)(w,{onClick:()=>N(!1),children:e("confirmCancel")}),(0,l.jsx)(w,{variant:"danger",busy:r==="panel.stop",onClick:()=>{B()},children:e("confirmStop")})]})]})}):null,ee&&g?(0,l.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelTakeoverTitle"),children:(0,l.jsxs)("div",{className:"hh-note-body",children:[(0,l.jsx)("strong",{children:e("panelTakeoverTitle")}),(0,l.jsx)("p",{children:e("panelTakeoverBody",{id:t.defaultEntryId??"dsh"})}),(0,l.jsx)(vn,{status:t,t:e}),(0,l.jsxs)("div",{className:"hh-note-actions",children:[(0,l.jsx)(w,{onClick:()=>f(!1),children:e("confirmCancel")}),(0,l.jsx)(w,{variant:"danger",busy:r==="panel.takeover",onClick:()=>{u()},children:e("confirmReplace")})]})]})}):null,d!==void 0&&ue===null?(0,l.jsxs)(de,{label:e("optionsInstallLabel"),open:a==="detailed",children:[(0,l.jsx)(b,{children:e("optionsInstallHint")}),(0,l.jsx)(Ne,{text:Xe.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")}),(0,l.jsx)("div",{className:"hh-btn-row",children:(0,l.jsx)(w,{busy:r==="cli.installGlobal",onClick:()=>{Ue()},children:e("optionsInstall")})}),x===null?null:(0,l.jsx)("pre",{className:"hh-output",children:x})]}):null,(0,l.jsxs)(de,{label:e("details"),open:a==="detailed",children:[(0,l.jsx)(Io,{value:t.settings.panel?.port??null,label:e("panelPort"),hint:s.reachable?e("panelPortHint"):e("panelPortFree"),invalidLabel:e("panelPortInvalid"),placeholder:s.configPort==null?void 0:String(s.configPort),disabled:s.reachable||r!==null,onChange:v=>o(k=>({...k,panel:{...k.panel,port:v}}))}),(0,l.jsx)(Ao,{value:t.settings.panel?.home??null,current:t.panelRoot??"",label:e("panelHomeField"),hint:t.panelRootSource==="env"?e("panelHomeEnv"):e("panelHomeHint"),applyLabel:e("panelHomeApply"),disabled:t.panelRootSource==="env"||r!==null,onChange:v=>o(k=>({...k,panel:{...k.panel,home:v}}))}),t.panelRootSource!=="legacy"?null:(0,l.jsx)(b,{children:e("panelRootLegacy")}),(0,l.jsxs)(L,{label:e("panelHome"),children:[(0,l.jsx)(Z,{children:s.home}),t.bootUnitName===void 0?null:(0,l.jsxs)(l.Fragment,{children:[" \xB7 ",t.bootUnitName]})]}),(0,l.jsx)(L,{label:e("panelUrl"),children:s.url===null?j(s.url):(0,l.jsx)(ae,{href:s.url,children:s.url})}),(0,l.jsx)(L,{label:e("panelVersion"),children:j(s.version)}),(0,l.jsx)(L,{label:e("panelPid"),children:j(s.pid)}),(0,l.jsx)(L,{label:e("panelWriteVia"),children:e(Dt[s.writeVia]??"writeViaNone")}),(0,l.jsx)(L,{label:e("panelToken"),children:e(Vt[s.token]??"tokenUnknown")}),d===void 0?null:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(L,{label:e("panelCliSource"),children:`${e(Ut[d.source]??"panelCliMissing")} \xB7 ${j(d.version)}`}),(0,l.jsx)(L,{label:e("panelCliPath"),children:(0,l.jsx)(Z,{children:j(d.path)})}),d.detail.length>0?(0,l.jsx)(b,{children:d.detail}):null]}),s.detail.length>0?(0,l.jsx)(b,{children:s.detail}):null]})]})}function Ho(e,t){if(Object.is(e,t))return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}function yn(e,t){let n={};for(let o of Object.keys(t)){let r=e[o],a=t[o];if(le(r)&&le(a)){let s=yn(r,a);Object.keys(s).length>0&&(n[o]=s)}else Ho(r,a)||(n[o]=a)}return n}function wn(e,t){return yn(e,t)}function Sn(e,t,n){let o=new Set(e);return n?o.add(t):o.delete(t),Be.filter(r=>o.has(r))}var G=require("react/jsx-runtime");function kn({t:e,status:t,updateSettings:n,busy:o,uiStyle:r}){let a=t.settings.agentTools,s=a.autoApprove??[],d=(i,c)=>{n(g=>({...g,agentTools:{...g.agentTools,autoApprove:Sn(g.agentTools.autoApprove??[],i,c)}}))};return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(Se,{label:e("agentMaster"),checked:a.enabled,disabled:o==="settings",onChange:i=>n(c=>({...c,agentTools:{...c.agentTools,enabled:i}}))}),(0,G.jsxs)("div",{className:"hh-field-block",children:[(0,G.jsx)(Se,{label:e("instancesNoticeLabel"),checked:t.settings.instancesNotice!==!1,disabled:o==="settings",onChange:i=>n(c=>({...c,instancesNotice:i}))}),(0,G.jsx)(b,{children:e("instancesNoticeHint")})]}),(0,G.jsx)(b,{children:e("agentApproval")}),r==="detailed"?(0,G.jsx)("div",{className:"hh-tool-cards",children:Be.map(i=>(0,G.jsxs)("label",{className:"hh-tool-card",children:[(0,G.jsx)("input",{type:"checkbox",checked:s.includes(i),disabled:!a.enabled||o==="settings",onChange:c=>d(i,c.target.checked)}),(0,G.jsxs)("span",{className:"hh-tool-card-body",children:[(0,G.jsx)("span",{className:"hh-tool-card-head",children:(0,G.jsx)("span",{className:"hh-tool-card-name",children:e(dt[i])})}),(0,G.jsx)("span",{className:"hh-tool-card-desc",children:e(Ot[i])})]})]},i))}):(0,G.jsx)("div",{className:"hh-tools",children:Be.map(i=>(0,G.jsx)(zt,{label:(0,G.jsx)("span",{className:"hh-check-text",children:e(dt[i])}),checked:s.includes(i),disabled:!a.enabled||o==="settings",onChange:c=>d(i,c)},i))})]})}var xn=require("react");var M=require("react/jsx-runtime");function Pn(e,t){let n=e.boot.candidates??[];return on(n,e.settings.autostart.mechanism).map(o=>({value:o,label:o==="auto"?t("bootMechanismAuto"):o}))}function Cn({t:e,status:t,run:n,busy:o,uiStyle:r}){let a=t.boot,s=t.settings.autostart,d=a.candidates??[],i=Re(d,s.mechanism),c=a.commands??[],[g,f]=(0,xn.useState)(null),x=o==="boot.install"||o==="boot.uninstall",D=i!=="auto"&&rn(a.mechanism,i),S=Y=>d.find(J=>J.mechanism===Y)?.reason??null,F=typeof a.recommended=="string"&&a.recommended.length>0&&a.recommended!==a.mechanism?a.recommended:null,h=F===null?e("bootMechanismAutoHint"):`${e("bootMechanismAutoHint")} ${e("bootMechanismAutoPicks",{mechanism:F})}`,N=i==="auto"?h:S(i),P=a.mechanism===null?null:S(a.mechanism),C=a.mechanism!==null,H=t.panel.reachable&&!D&&!C,E=t.panel.reachable&&D,W=Y=>e(Y==="install"?"bootActionInstall":"bootActionUninstall"),_=async Y=>{let J=await n(`boot.${Y}`,async()=>Y==="install"?A("boot.install",i==="auto"?{}:{mechanism:i}):A("boot.uninstall",{}));if(!J.ok){f(null);return}let Q=tn(J.value);f(Q===null?null:{ok:!1,action:Y,detail:Q.detail,commands:Q.commands,state:a.state,mechanism:a.mechanism})},ce=nn(s.lastAttempt),V=an(g,ce,a.state,a.mechanism,i);return(0,M.jsxs)(M.Fragment,{children:[N!==null&&N.length>0?(0,M.jsx)(b,{children:N}):null,H?(0,M.jsx)(b,{children:e("bootHandover")}):null,E?(0,M.jsx)(U,{tone:"warn",children:e("bootSwitchRetires")}):null,(0,M.jsxs)("div",{className:"hh-btn-row",children:[(0,M.jsx)(w,{variant:C?"default":"primary",disabled:x||o==="settings"||i==="unsupported"||C&&!D&&a.state==="enabled-running",busy:o==="boot.install",onClick:()=>{_("install")},children:e(D?"bootSwitchMode":"bootEnabled")}),(0,M.jsx)(w,{disabled:!C||x,busy:o==="boot.uninstall",onClick:()=>{_("uninstall")},children:e("bootUninstall")}),(0,M.jsx)(w,{variant:"ghost",busy:o==="boot.verify",onClick:()=>{n("boot.verify",()=>A("boot.verify",{}))},children:e("bootRecheck")})]}),s.enabled&&a.state==="not-installed"?(0,M.jsx)(U,{tone:"warn",children:e("bootRequestedNotInstalled")}):null,V!==null&&!V.ok?(0,M.jsxs)("div",{className:"hh-section-body",children:[(0,M.jsx)(Ke,{title:e("bootAttemptFailed",{action:W(V.action)}),detail:V.detail.length>0?V.detail:e("bootAttemptNoDetail")}),V.commands.length>0?(0,M.jsxs)(M.Fragment,{children:[(0,M.jsx)(b,{children:e("bootAttemptCommands")}),(0,M.jsx)(Ne,{text:V.commands.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null]}):null,V!==null&&V.ok?(0,M.jsx)(b,{children:e("bootAttemptSucceeded",{action:W(V.action),detail:V.detail})}):null,c.length>0?(0,M.jsxs)(de,{label:e("bootCommandsLabel"),open:r==="detailed",children:[(0,M.jsx)(b,{children:e("bootCommandsExplain")}),(0,M.jsx)(Ne,{text:c.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null,(0,M.jsxs)(de,{label:e("details"),open:r==="detailed",children:[(0,M.jsx)(L,{label:e("bootState"),children:e(ze[a.state]??"bootStateUnsupported")}),(0,M.jsx)(L,{label:e("bootBootCapable"),children:a.bootCapable?e("yes"):e("no")}),(0,M.jsx)(L,{label:e("bootPrivileged"),children:a.privileged?e("yes"):e("no")}),(0,M.jsx)(L,{label:e("bootUnitPath"),children:(0,M.jsx)(Z,{children:j(a.unitPath)})}),(0,M.jsx)(L,{label:e("bootMechanism"),children:j(a.mechanism)}),P===null?null:(0,M.jsx)(b,{children:P}),a.detail.length>0?(0,M.jsx)(b,{children:a.detail}):null]})]})}var Ze=require("react");var te=require("react/jsx-runtime"),Bo=new Set(["{displayHost}:{port}","localhost:{port}"]);function Tn(e){let t=e.split(".");return t.length===4&&t.every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<=255)&&Number(t[0])>0&&Number(t[0])<224}function Fo(e){let[t,n,...o]=e.split(":");return!t||t.length>253||o.length||n!==void 0&&(!/^[1-9]\d{0,4}$/.test(n)||Number(n)>65535)?!1:/^[\d.]+$/.test(t)?Tn(t):t.split(".").every(r=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(r))}function Nn(e){let t=[],n=[],o=r=>{Bo.has(r)?n.push("--trusted-host",r):t.push(r)};for(let r=0;r<e.length;r++){let a=e[r];if(a==="--"){n.push(...e.slice(r));break}if(a==="--trusted-host")for(;e[r+1]&&!e[r+1].startsWith("-");)o(e[++r]);else a.startsWith("--trusted-host=")?o(a.slice(15)):n.push(a)}return{hosts:t,keep:n}}function Lo(e,t,n){let o={},r=e.args??[],a=Nn(r),s=JSON.stringify(n)!==JSON.stringify(a.hosts),d=[...s?a.keep:r],i=d.indexOf("--"),c=i<0?d.length:i,g=[];if(t!==(e.bind??"local")){o.bind=t;let f=!1;for(let x=0;x<c;x++)d[x]==="--host"?(d[++x]="{displayHost}",f=!0):d[x].startsWith("--host=")&&(d[x]="--host={displayHost}",f=!0);f||g.push("--host","{displayHost}")}if(s)for(let f of n)g.push("--trusted-host",f);return d.splice(c,0,...g),JSON.stringify(d)!==JSON.stringify(r)&&(o.args=d),o}function En({config:e,status:t,run:n,busy:o,t:r}){let a=e.bind??"local",[s,d]=(0,Ze.useState)(a==="local"||a==="lan"?a:"custom"),[i,c]=(0,Ze.useState)(s==="custom"?a:null),g=Nn(e.args??[]).hosts,[f,x]=(0,Ze.useState)(g.join(`
`)),D=s==="custom"?(i??"").trim():s,S=f!==g.join(`
`),F=S?[...new Set(f.split(/[\n,]/).map(E=>E.trim().toLowerCase()).filter(Boolean))]:g,h=s==="custom"&&!Tn(D),N=S?F.find(E=>!Fo(E)):void 0,P=Lo(e,D,F),C=o!==null||!t.panel.reachable,H=()=>n("dsh.network",()=>A("servers.update",{id:e.id,workspace:t.workspace,patch:P}));return(0,te.jsxs)(de,{label:r("networkTitle"),children:[(0,te.jsxs)("div",{className:"hh-field-block",children:[(0,te.jsx)("span",{className:"hh-field-label",children:r("networkBind")}),(0,te.jsx)(ke,{label:r("networkBind"),disabled:C,value:s,onChange:E=>{E==="custom"&&i===null&&c(t.lanAddress??""),d(E)},options:[{value:"local",label:r("networkLocal")},{value:"lan",label:r("networkLan")},{value:"custom",label:r("networkCustom")}]}),s==="custom"&&(0,te.jsx)("input",{className:"hh-input","aria-label":r("networkCustom"),"aria-invalid":h,disabled:C,value:i??"",onChange:E=>c(E.target.value)}),h&&(0,te.jsx)(U,{tone:"warn",children:r("networkBadIp")})]}),(0,te.jsxs)("label",{className:"hh-field-block",children:[(0,te.jsx)("span",{className:"hh-field-label",children:r("networkHosts")}),(0,te.jsx)("textarea",{className:"hh-input",rows:3,spellCheck:!1,disabled:C,"aria-invalid":!!N,placeholder:`dsh.example.com
dsh.internal:8443`,value:f,onChange:E=>x(E.target.value)})]}),N&&(0,te.jsx)(U,{tone:"warn",children:r("networkBadHost",{host:N})}),(0,te.jsx)(b,{children:r("networkHint")}),(0,te.jsx)("div",{children:(0,te.jsx)(w,{busy:o==="dsh.network",disabled:C||h||!!N||!Object.keys(P).length,onClick:()=>{H()},children:r("serversSave")})}),(0,te.jsx)(b,{children:r(t.panel.reachable?"networkRestart":"networkOffline")})]})}var K=require("react/jsx-runtime");function Rn(e){return e.defaultEntryId??"dsh"}function An({t:e,status:t,run:n,busy:o}){let r=(t.entries??[]).filter(f=>f.intent.id!==Rn(t)||t.settings.manageDsh&&t.surface!=="desktop"),a=t.settings.manageDsh===!0,s=t.boot.platform==="win32",d=t.surface==="desktop",i=Rn(t),c=r.find(f=>f.intent.id===i&&f.managed)?.live,g=f=>{if(f){let x={id:i,autostart:!0};n("entries.apply",()=>A("entries.apply",{intents:[x]}))}else n("entries.remove",()=>A("entries.remove",{id:i}))};return(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)(Se,{label:e("entriesManage",{id:i}),checked:d?!1:a,disabled:o!==null||d,onChange:g}),d?(0,K.jsx)(U,{tone:"warn",children:e("entriesManageDesktop",{id:i})}):(0,K.jsx)(b,{children:e("entriesManageNote",{id:i})}),s&&a&&!d?(0,K.jsx)(U,{tone:"warn",children:e("entriesManageWinWarning",{id:i})}):null,r.length===0?null:(0,K.jsx)("div",{className:"hh-list",children:r.map(f=>{let x=f.live;return(0,K.jsxs)("div",{className:"hh-item",children:[(0,K.jsxs)("span",{className:"hh-item-main",children:[(0,K.jsx)("span",{className:"hh-item-name",children:f.intent.id}),(0,K.jsx)(z,{tone:f.exists?"ok":"bad",children:f.exists?e("entriesExists"):e("entriesMissing")}),(0,K.jsx)(z,{children:f.managed?e("entriesManaged"):e("entriesUnmanaged")}),f.drift.length>0?(0,K.jsx)(z,{tone:"warn",children:`${e("entriesDrift")} ${Mt(f.drift)}`}):null]}),(0,K.jsx)("span",{className:"hh-item-spacer"}),f.intent.id===i&&f.managed&&x?.status==="conflict"?(0,K.jsxs)(w,{disabled:o!==null,onClick:()=>{window.confirm(e("restartDshConfirm",{id:i}))&&n("servers.restart",()=>A("servers.restart",{id:i,workspace:t.workspace,handoff:!0}))},children:[e("serversRestart")," ",i]}):null,(0,K.jsx)("span",{className:"hh-item-meta",children:x===null?e("entriesNotRunning"):`${j(x.status)}${x.pid===null?"":` \xB7 pid ${x.pid}`}`})]},f.intent.id)})}),a&&!d&&c?.config&&(0,K.jsx)(En,{config:c.config,t:e,status:t,busy:o,run:n},JSON.stringify([t.workspace,i,c.config.bind,c.config.args]))]})}var De=require("react");var ie=require("react/jsx-runtime");function Mo(e,t,n){return t.installed?t.installedVersion===null?e("skillsInstalled"):n!==null&&t.installedVersion!==n?e("skillsInstalledOther",{installed:t.installedVersion,version:n}):e("skillsInstalledVersion",{version:t.installedVersion}):e("skillsNotInstalled")}function In({t:e,status:t,run:n,busy:o,updateSettings:r}){let[a,s]=(0,De.useState)(null),[d,i]=(0,De.useState)(null);(0,De.useEffect)(()=>{let S=!0;return s(null),i(null),A("skills.manage",{action:"status"}).then(F=>{S&&(F.ok?s(F.value):i(F.error.message))}).catch(F=>{S&&i(String(F))}),()=>{S=!1}},[t.settings.dshSkill,t.panelRoot]);let c=async S=>{let F=await n(`skills.${S}`,()=>A("skills.manage",{action:S}));F.ok?(s(F.value),i(null)):i(F.error.message)},g=a?.targets??[],x=g.filter(S=>S.id!=="dsh").some(S=>S.installed),D=o==="skills.install"||o==="skills.uninstall";return(0,ie.jsxs)(ie.Fragment,{children:[(0,ie.jsx)(Se,{label:e("skillsDshLabel"),checked:t.settings.dshSkill!==!1,disabled:o!==null,onChange:S=>r(F=>({...F,dshSkill:S}))}),(0,ie.jsx)(b,{children:e("skillsDshHint")}),a?.dshSkillError?(0,ie.jsx)(b,{children:e("skillsDshFailed",{detail:a.dshSkillError})}):null,d===null?null:(0,ie.jsx)(b,{children:d}),g.map(S=>(0,ie.jsx)("div",{className:"hh-field-block",children:(0,ie.jsx)(z,{tone:S.installed?"ok":"idle",children:`${S.root} \u2014 ${Mo(e,S,a?.version??null)}`})},S.id)),(0,ie.jsx)(b,{children:e("skillsOthersHint")}),(0,ie.jsx)("div",{className:"hh-field-block",children:(0,ie.jsx)(w,{variant:x?"default":"primary",busy:D,disabled:a===null,onClick:()=>{c(x?"uninstall":"install")},children:e(x?"skillsOthersRemove":"skillsOthersInstall")})})]})}var q=require("react/jsx-runtime");function Hn({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a}){let s=t.settings.autostart,d=Re(t.boot.candidates??[],s.mechanism),i=r==="boot.install"||r==="boot.uninstall";return(0,q.jsxs)(we,{icon:(0,q.jsx)(bt,{}),title:e("panelSettingsTitle"),children:[(0,q.jsx)(Ae,{title:e("bootTitle"),note:e("bootSubsectionNote"),action:(0,q.jsx)(ke,{value:d,options:Pn(t,e),label:e("bootMechanism"),disabled:r==="settings"||i,onChange:c=>o(g=>({...g,autostart:{...g.autostart,mechanism:c}}))}),children:(0,q.jsx)(Cn,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a})}),(0,q.jsx)(Ae,{title:e("entriesTitle"),note:e("entriesSubsectionNote",{id:t.defaultEntryId??"dsh"}),children:(0,q.jsx)(An,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a})})]})}function Bn({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a}){let s=t.settings;return(0,q.jsxs)(we,{icon:(0,q.jsx)(yt,{}),title:e("pluginSettingsTitle"),children:[(0,q.jsxs)(Ae,{title:e("pluginStartupTitle"),children:[(0,q.jsx)(Se,{label:e("pluginStartWithDsh"),checked:s.autostartWithDsh===!0,disabled:r==="settings",onChange:d=>o(i=>({...i,autostartWithDsh:d}))}),(0,q.jsx)(b,{children:e("pluginStartWithDshHint")}),(0,q.jsx)(b,{children:e("pluginStartWithDshVsBoot")}),t.startupStart===void 0||t.startupStart===null||t.startupStart.length===0?null:(0,q.jsx)(b,{children:e("pluginStartWithDshLast",{detail:t.startupStart})})]}),(0,q.jsx)(Ae,{title:e("agentTitle"),children:(0,q.jsx)(kn,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:a})}),(0,q.jsx)(Ae,{title:e("skillsTitle"),children:(0,q.jsx)(In,{t:e,status:t,run:n,busy:r,updateSettings:o})})]})}var mt=`
.hh-root {
  --hh-line: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  --hh-line-soft: var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.15));
  --hh-ink: var(--dsw-alias-label-primary, #1f2429);
  --hh-dim: var(--dsw-alias-label-secondary, #5b6570);
  --hh-faint: var(--dsw-alias-label-tertiary, #8b949e);
  --hh-hover: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  --hh-ok: var(--dsw-alias-state-success-primary, #22a06b);
  --hh-warn: var(--dsw-alias-state-warn-primary, #d9822b);
  --hh-warn-ink: var(--dsw-alias-state-warn-label, #96601a);
  --hh-bad: var(--dsw-alias-state-error-primary, #d64545);
  --hh-idle: var(--dsw-alias-state-idle-primary, #b3bac1);
  --hh-code: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  --hh-family: var(--dsw-font-family, inherit);
  --hh-fs: var(--dsw-font-xs-13-font-size, 13px);
  --hh-lh: var(--dsw-font-xs-13-line-height, 20px);
  --hh-fs-sm: var(--dsw-font-xxs-12-font-size, 12px);
  --hh-lh-sm: var(--dsw-font-xxs-12-line-height, 18px);
  --hh-radius: var(--dsw-radius-sm, 8px);
  --hh-tap: 150ms cubic-bezier(0.2, 0.7, 0.3, 1);
  display: flex;
  flex-direction: column;
  gap: 22px;
  font-family: var(--hh-family);
  font-size: var(--hh-fs);
  line-height: var(--hh-lh);
  color: var(--hh-ink);
}

/* -- header ------------------------------------------------------------- */

.hh-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 26px;
}

.hh-head-icon {
  display: inline-flex;
  flex: none;
  color: var(--hh-faint);
}

.hh-title {
  margin: 0;
  font-size: var(--dsw-font-s-strong-14-font-size, 14px);
  font-weight: var(--dsw-font-s-strong-14-font-weight, 600);
  line-height: var(--dsw-font-s-strong-14-line-height, 22px);
}

.hh-head-spacer {
  flex: 1 1 auto;
}

/* -- sections ----------------------------------------------------------- */

.hh-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hh-section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 22px;
}

.hh-section-icon {
  display: inline-flex;
  flex: none;
  color: var(--hh-faint);
}

.hh-section-title {
  margin: 0;
  font-size: var(--dsw-font-xs-strong-13-font-size, 13px);
  font-weight: var(--dsw-font-xs-strong-13-font-weight, 500);
  line-height: var(--dsw-font-xs-strong-13-line-height, 20px);
  white-space: nowrap;
}

/* The rule is the section's structure, not its decoration: it carries the eye
   from a title across the pane and stops there. */
.hh-section-rule {
  flex: 1 1 auto;
  height: 1px;
  background: var(--hh-line);
}

.hh-section-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.hh-section-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/*
  One topic inside a grouped section. The heading is a real h4 under the section's h3, so the
  outline still reads correctly, and the rule is the same faint line the section head uses.
*/
.hh-subsection {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hh-subsection + .hh-subsection {
  margin-top: 2px;
  padding-top: 12px;
  border-top: 1px solid var(--hh-line);
}

.hh-subsection-head {
  justify-content: space-between;
  flex-wrap: wrap;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--hh-text);
}

.hh-subsection-note {
  margin: 0;
  font-size: 12px;
  color: var(--hh-dim);
}

/* -- signal readout ----------------------------------------------------- */

.hh-signals {
  display: flex;
  flex-direction: column;
  padding: 5px 0;
  border-top: 1px solid var(--hh-line);
  border-bottom: 1px solid var(--hh-line);
}

.hh-signal {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
  min-width: 0;
}

.hh-signal-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--hh-idle);
}

.hh-signal[data-tone='ok'] .hh-signal-dot { background: var(--hh-ok); }
.hh-signal[data-tone='warn'] .hh-signal-dot { background: var(--hh-warn); }
.hh-signal[data-tone='bad'] .hh-signal-dot { background: var(--hh-bad); }

.hh-signal-name {
  flex: none;
  width: 84px;
  color: var(--hh-dim);
}

.hh-signal-state {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hh-signal[data-tone='bad'] .hh-signal-state { color: var(--hh-bad); }
.hh-signal[data-tone='warn'] .hh-signal-state { color: var(--hh-warn-ink); }

.hh-signal-meta {
  margin-left: auto;
  padding-left: 10px;
  flex: none;
  max-width: 55%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--hh-faint);
  font-family: var(--hh-code);
  font-size: 0.94em;
  font-variant-numeric: tabular-nums;
}

/* -- text --------------------------------------------------------------- */

.hh-hint {
  margin: 0;
  max-width: 68ch;
  color: var(--hh-dim);
  font-size: var(--hh-fs-sm);
  line-height: var(--hh-lh-sm);
}

.hh-code {
  font-family: var(--hh-code);
  font-size: 0.94em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

/* -- links -------------------------------------------------------------- */

.hh-link {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--hh-line);
  text-underline-offset: 2px;
  overflow-wrap: anywhere;
  transition: text-decoration-color var(--hh-tap), color var(--hh-tap);
}

.hh-link:hover { text-decoration-color: currentColor; }
.hh-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 2px;
}

.hh-link-icon {
  display: inline-flex;
  vertical-align: -2px;
  margin-left: 3px;
  color: var(--hh-faint);
}

/* -- spec rows ---------------------------------------------------------- */

.hh-holder-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.hh-holder-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.hh-spec {
  display: grid;
  grid-template-columns: minmax(88px, 34%) minmax(0, 1fr);
  gap: 2px 14px;
  align-items: baseline;
  font-size: var(--hh-fs);
}

.hh-spec-label { color: var(--hh-dim); }

.hh-spec-value {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* -- buttons ------------------------------------------------------------ */

.hh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 10px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--hh-fs);
  line-height: 1;
  cursor: pointer;
  transition: background var(--hh-tap), border-color var(--hh-tap), color var(--hh-tap), opacity var(--hh-tap);
}

.hh-btn:hover:not(:disabled) { background: var(--hh-hover); }
.hh-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
.hh-btn:disabled { opacity: 0.45; cursor: default; }

.hh-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill, #1f2429);
  color: var(--dsw-alias-label-primary-foreground, #fff);
}

.hh-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, #3a4149); }

.hh-btn-ghost {
  border-color: transparent;
  color: var(--hh-dim);
  padding: 5px 8px;
}

.hh-btn-ghost:hover:not(:disabled) { color: var(--hh-ink); }

.hh-btn-danger {
  border-color: color-mix(in srgb, var(--hh-bad) 45%, transparent);
  color: var(--hh-bad);
}

.hh-btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--hh-bad) 10%, transparent);
}

.hh-btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.hh-spinner {
  flex: none;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1.5px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  animation: hh-spin 0.7s linear infinite;
}

/* -- switch and checkbox ------------------------------------------------ */

.hh-switch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--hh-fs);
  text-align: left;
  cursor: pointer;
}

.hh-switch:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
  border-radius: 4px;
}

.hh-switch-track {
  position: relative;
  flex: none;
  width: 32px;
  height: 19px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.35));
  transition: background var(--hh-tap);
}

.hh-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: var(--dsw-alias-label-primary-foreground, #fff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  transition: transform var(--hh-tap);
}

.hh-switch[aria-checked='true'] .hh-switch-track { background: var(--dsw-alias-brand-primary, #1f2429); }
.hh-switch[aria-checked='true'] .hh-switch-knob { transform: translateX(13px); }
.hh-switch:disabled { opacity: 0.5; cursor: default; }

.hh-check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--hh-fs);
  cursor: pointer;
}

.hh-check input {
  flex: none;
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary, #1f2429);
  cursor: inherit;
}

.hh-check:has(input:disabled) { opacity: 0.5; cursor: default; }

.hh-check-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.hh-check-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* -- choice list (which copy runs the panel) ---------------------------- */

.hh-choice {
  display: flex;
  flex-direction: column;
}

.hh-choice-option {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 2px 9px;
  align-items: baseline;
  padding: 7px 8px;
  border-radius: var(--hh-radius);
  cursor: pointer;
  transition: background var(--hh-tap);
}

.hh-choice-option:hover { background: var(--hh-hover); }
.hh-choice-option[data-disabled='true'] { opacity: 0.5; cursor: default; }
.hh-choice-option[data-disabled='true']:hover { background: transparent; }

.hh-choice-option input {
  grid-row: 1;
  width: 13px;
  height: 13px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary, #1f2429);
}

.hh-choice-label {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.hh-choice-meta {
  font-family: var(--hh-code);
  font-size: 0.94em;
  font-variant-numeric: tabular-nums;
  color: var(--hh-dim);
}

.hh-choice-path {
  grid-column: 2 / -1;
  font-family: var(--hh-code);
  font-size: 0.94em;
  color: var(--hh-faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* -- disclosure --------------------------------------------------------- */

.hh-details { border-top: 1px solid var(--hh-line-soft); }

.hh-summary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 0;
  color: var(--hh-dim);
  font-size: var(--hh-fs-sm);
  line-height: var(--hh-lh-sm);
  cursor: pointer;
  list-style: none;
  transition: color var(--hh-tap);
}

.hh-summary::-webkit-details-marker { display: none; }
.hh-summary:hover { color: var(--hh-ink); }
.hh-summary:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 2px;
}

.hh-chevron { transition: transform var(--hh-tap); }
.hh-details[open] .hh-chevron { transform: rotate(90deg); }

.hh-details-body {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 2px 0 8px;
}

.hh-details[open] .hh-details-body { animation: hh-reveal 160ms ease-out; }

/* -- chips -------------------------------------------------------------- */

.hh-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border: 1px solid var(--hh-line);
  border-radius: 999px;
  color: var(--hh-dim);
  font-size: var(--hh-fs-sm);
  line-height: 17px;
  white-space: nowrap;
}

.hh-chip[data-tone='ok'] { color: var(--hh-ok); border-color: color-mix(in srgb, var(--hh-ok) 40%, transparent); }
.hh-chip[data-tone='warn'] { color: var(--hh-warn-ink); border-color: color-mix(in srgb, var(--hh-warn) 45%, transparent); }
.hh-chip[data-tone='bad'] { color: var(--hh-bad); border-color: color-mix(in srgb, var(--hh-bad) 40%, transparent); }
.hh-chip[data-tone='accent'] {
  color: var(--hh-ink);
  border-color: color-mix(in srgb, var(--hh-ink) 25%, transparent);
  background: color-mix(in srgb, var(--hh-ink) 5%, transparent);
}

/* -- notes -------------------------------------------------------------- */

.hh-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--hh-radius);
  background: color-mix(in srgb, var(--hh-bad) 8%, transparent);
  color: var(--hh-bad);
  font-size: var(--hh-fs-sm);
  line-height: var(--hh-lh-sm);
}

.hh-note[data-tone='warn'] {
  background: color-mix(in srgb, var(--hh-warn) 12%, transparent);
  color: var(--hh-warn-ink);
}

.hh-note-icon { display: inline-flex; flex: none; margin-top: 2px; }
.hh-note-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
.hh-note-body { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.hh-note-title { font-weight: 500; overflow-wrap: anywhere; }
.hh-note p { margin: 0; overflow-wrap: anywhere; }
/*
  Multi-line CLI output inside a note. pre-wrap keeps the log's own line breaks \u2014 without it a
  failed start arrives as one run-on paragraph \u2014 while still wrapping a long path instead of
  forcing a horizontal scrollbar in a narrow settings pane.
*/
.hh-output {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  background: var(--hh-surface);
  font-family: var(--hh-code);
  font-size: 0.92em;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 260px;
  overflow-y: auto;
}
.hh-note code {
  font-family: var(--hh-code);
  font-size: 0.94em;
}

/* -- command / output boxes --------------------------------------------- */

.hh-code-box { display: flex; flex-direction: column; gap: 6px; }

.hh-code-text {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  background: transparent;
  color: inherit;
  font-family: var(--hh-code);
  font-size: 0.94em;
  line-height: 1.6;
  resize: vertical;
}

.hh-output {
  max-height: 170px;
  margin: 0;
  padding: 8px 10px;
  overflow: auto;
  border-radius: var(--hh-radius);
  background: color-mix(in srgb, var(--hh-ink) 5%, transparent);
  font-family: var(--hh-code);
  font-size: 0.94em;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* -- lists (entries, servers, agent tools) ------------------------------ */

.hh-list { display: flex; flex-direction: column; }

.hh-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 7px 0;
  border-top: 1px solid var(--hh-line-soft);
  min-width: 0;
}

.hh-item:first-child { border-top: 0; }

.hh-item-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.hh-item-name { font-weight: 500; }
.hh-server-target { scroll-margin-block: 5rem; overflow-wrap: anywhere; min-width: 0; }
.hh-item-main .hh-chip, .hh-card-head .hh-chip { white-space: normal; overflow-wrap: anywhere; min-width: 0; }
.hh-server-target:focus { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 2px; }
.hh-relations, .hh-relation { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; min-width: 0; }
.hh-relation { gap: 4px; }
.hh-relation .hh-chip { white-space: normal; }
.hh-relation-jump { background: none; border: 0; padding: 2px 0; font: inherit; cursor: pointer; min-width: 0; text-align: start; }
.hh-item-meta {
  color: var(--hh-faint);
  font-size: var(--hh-fs-sm);
  font-family: var(--hh-code);
  font-variant-numeric: tabular-nums;
}
.hh-item-spacer { flex: 1 1 auto; }

.hh-item-actions {
  display: flex;
  flex-wrap: wrap;
  max-width: 100%;
  gap: 6px;
  opacity: 0.8;
  transition: opacity var(--hh-tap);
}

.hh-item:hover .hh-item-actions,
.hh-item:focus-within .hh-item-actions { opacity: 1; }

.hh-tools {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 7px 16px;
}

/* -- tool cards (detailed style) ---------------------------------------- */

.hh-tool-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 8px;
}

.hh-tool-card {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  cursor: pointer;
  transition: background var(--hh-tap), border-color var(--hh-tap);
}

.hh-tool-card:hover { background: var(--hh-hover); }
.hh-tool-card:has(input:disabled) { opacity: 0.5; cursor: default; }
.hh-tool-card:has(input:disabled):hover { background: transparent; }
.hh-tool-card:has(input:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.hh-tool-card input {
  flex: none;
  width: 14px;
  height: 14px;
  margin: 2px 0 0;
  accent-color: var(--dsw-alias-brand-primary, #1f2429);
  cursor: inherit;
}

.hh-tool-card-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.hh-tool-card-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.hh-tool-card-name { font-weight: 500; }
.hh-tool-card-desc {
  color: var(--hh-dim);
  font-size: var(--hh-fs-sm);
  line-height: var(--hh-lh-sm);
}

/* -- server cards (detailed style) -------------------------------------- */

.hh-cards { display: flex; flex-direction: column; gap: 8px; }

.hh-card {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 10px 11px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
}

.hh-card-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }

/* A card is already the affordance, so its actions never hide on hover. */
.hh-card .hh-item-actions { opacity: 1; }

.hh-card-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 3px 18px;
}

/* A card's label column carries two-word labels ("On port conflict") without
   folding them onto a second line. */
.hh-card-facts .hh-spec { grid-template-columns: minmax(104px, auto) minmax(0, 1fr); }

.hh-nowrap {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* -- select ------------------------------------------------------------- */

.hh-select {
  padding: 4px 8px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--hh-fs);
  cursor: pointer;
  transition: background var(--hh-tap);
}

.hh-select:hover:not(:disabled) { background: var(--hh-hover); }
.hh-select:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.hh-select:disabled { opacity: 0.45; cursor: default; }

/* -- field -------------------------------------------------------------- */

.hh-field-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.hh-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 120px;
}

.hh-field-home {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  max-width: none;
  align-items: center;
}
.hh-field-home label { grid-column: 1 / -1; }
.hh-field-home input { min-width: 0; }

.hh-field-label { color: var(--hh-dim); font-size: var(--hh-fs-sm); }

.hh-input {
  width: 100%;
  box-sizing: border-box;
  padding: 4px 8px;
  border: 1px solid var(--hh-line);
  border-radius: var(--hh-radius);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--hh-fs);
  font-variant-numeric: tabular-nums;
}

.hh-input:hover:not(:disabled) { background: var(--hh-hover); }
.hh-input:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.hh-input:disabled { opacity: 0.45; cursor: default; }

/* -- motion ------------------------------------------------------------- */

@keyframes hh-spin { to { transform: rotate(360deg); } }

@keyframes hh-reveal {
  from { opacity: 0; transform: translateY(-2px); }
  to { opacity: 1; transform: none; }
}

@keyframes hh-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.hh-signals[data-busy='true'] .hh-signal-dot { animation: hh-pulse 1.2s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .hh-root *, .hh-root *::before, .hh-root *::after {
    animation: none !important;
    transition: none !important;
  }
}

@media (max-width: 420px) {
  .hh-signal { flex-wrap: wrap; }
  .hh-signal-name { width: auto; min-width: 72px; }
  .hh-signal-meta { max-width: 100%; margin-left: 17px; padding-left: 0; }
  .hh-spec { grid-template-columns: minmax(0, 1fr); }
  .hh-tools { grid-template-columns: minmax(0, 1fr); }
  .hh-tool-cards { grid-template-columns: minmax(0, 1fr); }
  .hh-card-facts { grid-template-columns: minmax(0, 1fr); }
}
`;var T=require("react/jsx-runtime");function Oo({signal:e}){return(0,T.jsxs)("div",{className:"hh-signal","data-tone":e.tone,children:[(0,T.jsx)("span",{className:"hh-signal-dot","aria-hidden":"true"}),(0,T.jsx)("span",{className:"hh-signal-name",children:e.name}),(0,T.jsx)("span",{className:"hh-signal-state",children:e.state}),e.meta.length===0&&e.href===null?null:(0,T.jsxs)("span",{className:"hh-signal-meta",children:[e.meta,e.href===null?null:(0,T.jsxs)(T.Fragment,{children:[e.meta.length===0?null:" \xB7 ",(0,T.jsx)(ae,{href:e.href,children:e.href})]})]})]})}function Fn(e){let t=Nt(e.t),{data:n,error:o,loading:r,refresh:a,refreshing:s}=Ft(),[d,i]=(0,fe.useState)(null),[c,g]=(0,fe.useState)(null),[f,x]=(0,fe.useState)(null),[D,S]=(0,fe.useState)(0),F=f??n?.workspace??null,h=F===n?.workspace,{servers:N,serversError:P,loadingServers:C,refreshingServers:H}=Lt(h?null:F,D),E=(0,fe.useCallback)(($,ee)=>(g($),i(null),(async()=>{try{let ne=await ee();return ne.ok||i(ne.error),ne}catch(ne){let ue={code:"client",message:je(ne)};return i(ue),{ok:!1,error:ue}}finally{await a(),S(ne=>ne+1),g(null)}})()),[a]),W=async()=>{g("status.refresh"),i(null);try{await a(!0),S($=>$+1)}finally{g(null)}},_=(0,fe.useCallback)($=>{if(n===null)return;let ee=wn(n.settings,$(n.settings));Object.keys(ee).length!==0&&E("settings",()=>It(ee))},[n,E]),ce=n?.settings.uiStyle??"detailed",[V,Y]=(0,fe.useState)(ce);(0,fe.useEffect)(()=>{Y(ce)},[ce]);let J=$=>{Y($),_(ee=>({...ee,uiStyle:$}))};if(n===null)return(0,T.jsxs)("div",{className:"hh-root",children:[(0,T.jsx)("style",{children:mt}),r?(0,T.jsx)(b,{children:t("loading")}):(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(Fe,{error:o??{code:"status",message:t("statusUnavailable")},title:t("errorTitle")}),(0,T.jsx)("div",{className:"hh-btn-row",children:(0,T.jsx)(w,{onClick:()=>{a()},children:t("retry")})})]})]});let Q={t,status:n,run:E,updateSettings:_,busy:c,uiStyle:V},R=F??n.workspace??"default";return(0,T.jsxs)("div",{className:"hh-root",children:[(0,T.jsx)("style",{children:mt}),(0,T.jsxs)("header",{className:"hh-head",children:[(0,T.jsx)("span",{className:"hh-head-icon",children:(0,T.jsx)(We,{})}),(0,T.jsx)("h2",{className:"hh-title",children:t("tab")}),(0,T.jsx)("span",{className:"hh-head-spacer"}),(0,T.jsx)(ke,{value:V,label:t("uiStyleLabel"),disabled:c==="settings",options:[{value:"detailed",label:t("uiStyleDetailed")},{value:"compact",label:t("uiStyleCompact")}],onChange:$=>J($)}),(0,T.jsx)(w,{variant:"ghost",icon:(0,T.jsx)(wt,{size:13}),busy:c==="status.refresh",onClick:()=>{W()},children:t("refresh")})]}),(0,T.jsx)("div",{className:"hh-signals","data-busy":c!==null,children:sn(n,t).map($=>(0,T.jsx)(Oo,{signal:$},$.key))}),n.lastError===null?null:(0,T.jsx)(Fe,{error:{code:"panel",message:n.lastError},title:t("errorTitle")}),(0,T.jsx)(Fe,{error:o,title:t("errorTitle")}),(0,T.jsx)(Fe,{error:d,title:t("errorTitle")}),(0,T.jsx)(bn,{...Q}),(0,T.jsx)(Bn,{...Q}),(0,T.jsx)(Hn,{...Q}),(0,T.jsx)(pn,{...Q,viewing:R,onView:x}),C?(0,T.jsx)(b,{children:t("loading")}):(0,T.jsx)(cn,{...Q,refreshing:h?s||o!==null:H,workspace:R,servers:h?n.servers:N,serversError:P})]})}var He="data-dsh-home-hosted-nav-icon",Do='[role="dialog"] nav button',Ce=16;function Vo(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${st}"/></svg>`}function Uo(){return`data:image/svg+xml,${encodeURIComponent(Vo())}`}function Wo(e,t){let n=String(t??"").trim();return n.length===0?!1:String(e??"").trim()===n}function _o(e){return[`[${He}] svg { display: none; }`,`[${He}]::before {`,"  content: '';","  flex: none;",`  width: ${Ce}px;`,`  height: ${Ce}px;`,"  background-color: currentColor;",`  -webkit-mask-image: url("${e}");`,"  -webkit-mask-repeat: no-repeat;","  -webkit-mask-position: center;",`  -webkit-mask-size: ${Ce}px ${Ce}px;`,`  mask-image: url("${e}");`,"  mask-repeat: no-repeat;","  mask-position: center;",`  mask-size: ${Ce}px ${Ce}px;`,"}"].join(`
`)}function Ln(e,t){if(typeof document>"u")return()=>{};let n=()=>{let r=document.createElement("style");r.setAttribute("data-plugin-css","dsh-home-hosted/settings-nav-icon"),r.textContent=_o(Uo()),document.head.append(r);let a=()=>{let d=t(),i=document.querySelectorAll(Do),c=null;for(let g=0;g<i.length;g+=1){let f=i.item(g);f!==null&&(c===null&&Wo(f.textContent,d)?c=f:f.removeAttribute(He))}c?.setAttribute(He,"")};a();let s=new MutationObserver(a);return s.observe(document.body,{childList:!0,subtree:!0,characterData:!0}),()=>{s.disconnect();let d=document.querySelectorAll(`[${He}]`);for(let i=0;i<d.length;i+=1)d.item(i)?.removeAttribute(He);r.remove()}},o=()=>{};return typeof e.effect=="function"?e.effect(()=>{o=n()},"dsh-home-hosted: settings nav icon"):o=n(),()=>o()}var Dn=require("react/jsx-runtime"),$o=["slots","locale"],Mn="[dsh-home-hosted]";function he(e,t){t===void 0?console.warn(`${Mn} ${e}`):console.warn(`${Mn} ${e}`,t)}function On(e,t){try{let n=e.get?.(t);if(n!=null)return n}catch{}try{let n=e[t];if(n!=null)return n}catch{}}function ft(e,t,n){if(typeof e.effect=="function")try{e.effect(t,n);return}catch(o){he(`registering the effect "${n}" failed`,o);return}try{t()}catch(o){he(`the effect "${n}" failed`,o)}}function jo(e){try{let t=On(e,"locale"),n=Tt(t);t===void 0?he("the locale service is unavailable; the page keeps its bundled English copy"):ft(e,()=>{let s=[];try{s.push(t.register($e,{en:it,zh:Pt}))}catch(d){he("registering the dictionaries failed",d)}return()=>{for(let d of s)try{d()}catch(i){he("disposing a dictionary failed",i)}}},"dsh-home-hosted: dictionaries");let o=On(e,"slots");if(o===void 0){he("the slots service is unavailable; the settings section was not registered");return}ft(e,()=>{try{return o.inject("settings.section",()=>{try{return o.register({name:"settings.section",id:"home-hosted",order:60,label:()=>n("tab"),locale:$e,inject:()=>({t:n})},Fn)}catch(s){return he("registering the settings section failed",s),()=>{}}})}catch(s){return he("injecting into settings.section failed",s),()=>{}}},"dsh-home-hosted: settings section");let r,a=!1;ft(e,()=>{let s=()=>{};try{s=o.inject("settings.section.icon",()=>{a=!0,r?.(),r=void 0;try{return o.register({name:"settings.section.icon",id:"home-hosted",order:60},(d={})=>(0,Dn.jsx)(We,{size:d.size??Ce}))}catch(d){return he("registering the settings nav icon failed",d),()=>{}}})}catch(d){he("injecting into settings.section.icon failed",d)}return()=>{try{s()}catch(d){he("disposing the settings nav icon failed",d)}}},"dsh-home-hosted: settings nav icon"),a||(r=Ln(e,()=>n("tab")))}catch(t){he("client bootstrap failed",t)}}

return module.exports; } });
