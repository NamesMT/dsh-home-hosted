window.__ModuleLoader__.load({ id: "dsh-home-hosted", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";var qe=Object.defineProperty;var Tn=Object.getOwnPropertyDescriptor;var Nn=Object.getOwnPropertyNames;var En=Object.prototype.hasOwnProperty;var Rn=(e,t)=>{for(var n in t)qe(e,n,{get:t[n],enumerable:!0})},An=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Nn(t))!En.call(e,o)&&o!==n&&qe(e,o,{get:()=>t[o],enumerable:!(r=Tn(t,o))||r.enumerable});return e};var Hn=e=>An(qe({},"__esModule",{value:!0}),e);var xo={};Rn(xo,{apply:()=>ko,inject:()=>So});module.exports=Hn(xo);var C=require("react/jsx-runtime");function pe({size:e=14,children:t}){return(0,C.jsx)("svg",{width:e,height:e,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.4,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",children:t})}var Je="M2.6 6.9 8 2.6l5.4 4.3M3.9 6.4v6.2a.6.6 0 0 0 .6.6h2.1V9.9h2.8v3.3h2.1a.6.6 0 0 0 .6-.6V6.4";function Oe(e){return(0,C.jsx)(pe,{...e,children:(0,C.jsx)("path",{d:Je})})}function it(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("rect",{x:"2.2",y:"3",width:"11.6",height:"7.6",rx:"1.6"}),(0,C.jsx)("path",{d:"M6.6 13.4h2.8M8 10.6v2.8"})]})}function lt(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("path",{d:"M8 2.4v5.2"}),(0,C.jsx)("path",{d:"M11.6 4.4a5 5 0 1 1-7.2 0"})]})}function dt(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("rect",{x:"2.2",y:"2.8",width:"11.6",height:"10.4",rx:"1.6"}),(0,C.jsx)("path",{d:"M5.2 6.9l1.8 1.8-1.8 1.8M8.7 10.5h2.2"})]})}function De(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("path",{d:"M8 2.3l5.4 2.9L8 8.1 2.6 5.2z"}),(0,C.jsx)("path",{d:"M2.6 8.6l5.4 2.9 5.4-2.9"}),(0,C.jsx)("path",{d:"M2.6 11.4l5.4 2.9 5.4-2.9"})]})}function ct(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("path",{d:"M13.4 9.4A5.5 5.5 0 1 1 12.2 4.4"}),(0,C.jsx)("path",{d:"M12.8 1.7v2.9h-2.9"})]})}function pt(e){return(0,C.jsx)(pe,{...e,children:(0,C.jsx)("path",{d:"M6.2 3.8L10.4 8l-4.2 4.2"})})}function ht(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("path",{d:"M6.6 3.4H3.4v9.2h9.2V9.4"}),(0,C.jsx)("path",{d:"M9.4 3.4h3.2v3.2M12.6 3.4L7.8 8.2"})]})}function ke(e){return(0,C.jsxs)(pe,{...e,children:[(0,C.jsx)("path",{d:"M8 2.6l5.7 10.2H2.3z"}),(0,C.jsx)("path",{d:"M8 6.4v3.1M8 11.5h.01"})]})}function ut(e){return(0,C.jsx)(pe,{...e,children:(0,C.jsx)("path",{d:"M3 8.4l3.3 3.3L13 5"})})}var Me="homeHosted",Ze={tab:"Home Hosted",loading:"Loading\u2026",refresh:"Refresh",retry:"Retry",errorTitle:"Error",statusUnavailable:"The panel did not answer.",yes:"Yes",no:"No",copy:"Copy",copied:"Copied",details:"Details",uiStyleLabel:"Page style",uiStyleDetailed:"Detailed",uiStyleCompact:"Compact",workspacesTitle:"Workspaces",workspacesHint:"Every workspace this panel serves. Viewing one decides what this page lists.",workspacesViewLabel:"Workspace to view",workspacesEmpty:"The panel reports no workspaces yet.",workspacesManagedTag:"managed by the plugin",workspacesViewingTag:"viewing",workspacesCounts:"{servers} servers \xB7 {running} running",workspacesCountsFile:"{servers} in the config files",workspacesDegraded:"The panel is not answering, so these counts \u2014 and the entry list below \u2014 come from the workspace config files, not from live state.",workspaceLegacyTitle:"This state root still uses the pre-0.7 layout",workspaceLegacyBody:"home-hosted 0.8 no longer relocates it, and the plugin cannot read or write these files until they move into .hh. Install the latest 0.7.x once \u2014 its first run does the move \u2014 then start this release. Nothing has been changed or deleted.",sigPanel:"Panel",sigAutostart:"Autostart",sigEntry:"{id} entry",stateAnswering:"answering",stateNotAnswering:"not answering",stateManaged:"managed",stateNotManaged:"not managed",stateWebOnly:"web only",panelTitle:"Panel",panelCopy:"Which copy runs the panel",panelCopyHint:"The pinned copy ships with this plugin; the global one is on PATH.",optionsPreferPinned:"Pinned dependency",optionsPreferGlobal:"Global install",optionsRecommended:"recommended",optionsConfigOverride:"The plugin row sets homeHostedCommand, and that always wins.",optionsInstallLabel:"Install a global copy",optionsInstallHint:"No global install was found. Install the pinned range, then choose it above:",optionsInstall:"Install globally",panelHome:"Panel root",panelUrl:"URL",panelVersion:"Version",panelPid:"PID",panelWriteVia:"Writes via",panelToken:"Panel account",panelCliSource:"CLI",panelCliPath:"CLI path",panelCliConfig:"configured command",panelCliDependency:"pinned dependency",panelCliPathSource:"global install (PATH)",panelCliMissing:"not found",panelCliNotPinned:"This host resolved a global home-hosted instead of the pinned copy ({range}).",panelCliUnsupported:"This home-hosted is older than the oldest release the plugin supports.",panelCliLauncherFailed:"The boot launcher did not answer, so a boot entry may fail to start the panel.",panelPort:"Panel port",panelPortHint:"Only changeable while the panel is stopped.",panelPortFree:"Leave empty to use the port in the config.",panelPortInvalid:"Enter a port between 1 and 65535.",panelStart:"Start the panel",panelStop:"Stop the panel",panelStopTitle:"Stop the running panel?",panelStopBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. If an autostart entry is installed, it stops the panel itself, so it stays down.",panelStopping:"Stopping the panel\u2026",panelStopped:"The panel stopped.",panelStopFailed:"The panel did not stop: {message}",panelStartFailed:"The panel did not start: {message}",panelReplaceFailed:"The panel was not replaced: {message}",panelInstallFailed:"Installing home-hosted globally failed: {message}",panelRootLegacy:"Adopted from ~/.home-hosted. Choose another state directory above to give this dsh its own panel.",skillsDshLabel:"Teach dsh sessions to drive the panel",skillsDshHint:"Installs the home-hosted agent skill into dsh's own skills root, pointing at this panel. The panel keeps it current after an upgrade.",skillsDshFailed:"The skill in dsh's skills root could not be updated: {detail}",skillsOthersHint:"Other coding agents on this machine (Claude Code, Codex, Cursor, \u2026) find the panel only once the skill is in their roots. That choice reaches beyond dsh, so it is yours to make.",skillsOthersInstall:"Install for other agents",skillsOthersRemove:"Remove from other agents",skillsNotInstalled:"not installed",skillsInstalled:"installed",skillsInstalledVersion:"installed {version}",skillsInstalledOther:"installed {installed} \u2014 this release is {version}",panelHomeField:"Panel state directory",panelHomeHint:"Leave blank for automatic selection. Applying switches panels and leaves the old panel running.",panelHomeEnv:"HHOSTED_HOME is set for this dsh, and it decides the state directory.",panelHomeApply:"Apply",confirmStop:"Stop",panelOutdated:"Outdated panel",panelReplace:"Restart with {copy}",panelCopyPinned:"pinned dependency",panelCopyGlobal:"global install",panelTakeoverTitle:"Restart the running panel?",panelTakeoverBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. Needs the {id} entry adopted with autostart on.",confirmCancel:"Cancel",confirmReplace:"Restart",writeViaApi:"authenticated API",writeViaFile:"config file",writeViaNone:"unavailable",tokenEnrolled:"enrolled",tokenPresent:"present",tokenAbsent:"absent",tokenStale:"stale",tokenUnknown:"unknown",panelTokenWarningTitle:"The shared agent account needs attention",panelTokenWarnAbsent:"There is no shared agent account, so this page cannot use the panel's API. The plugin makes it when it first starts the panel, but not again after you remove it. Creating it lets every agent and tool you run on this machine read, start, stop and configure your servers, and publish them through the reverse proxy. Configuring a server can run any command.",panelTokenScopes:"Every agent and tool you run on this machine would get what \u201Cagents\u201D may do: {scopes}. If you made that account for something else, narrow or remove it first.",panelTokenWarnPresent:"The shared account \u201Cagents\u201D exists, but it is disabled or its secret is not kept on this machine. Replacing the secret disconnects anything that uses the old one.",panelTokenWarnStale:"The panel refused the credential kept on this machine. Setting up the shared account again creates it, or replaces its secret and disconnects anything that uses the old one.",panelTokenWarnUnreachable:"The plugin could not reach the panel to check its credential, so it cannot read or write the panel; the panel may need starting. Setting up the shared account creates it, or replaces its secret if this machine has no working one, which disconnects anything that uses the old one.",panelTokenWarnPanelDown:"The panel is not answering right now, so it may need starting too.",panelTokenRegenerate:"Set up shared account",panelTokenRegenerated:"The shared agent account is ready.",panelTokenRegenerateFailed:"The shared account was not set up: {message}",panelFirstRunPasswordTitle:"The panel is still using its first-run password",panelFirstRunPasswordBody:"home-hosted generated this password when the panel first started and prints it once, on the machine that started the panel. This plugin started it for you, so here it is.",panelFirstRunPasswordAccount:"Sign in as",panelFirstRunPasswordLost:"The generated password is still in use, but its text is no longer recorded \u2014 a restored backup keeps the hash, not always the text \u2014 so it cannot be read back. Set a new one below; you do not need a terminal.",panelPasswordReset:"Set a new password",panelPasswordResetTitle:"New panel password",panelPasswordResetBody:"This password is now the panel's. Sign in with it \u2014 the panel picks it up immediately, and anyone already signed in was signed out.",panelPasswordResetOnce:"Copy it now: it is shown once and is not stored anywhere.",panelFirstRunPasswordChange:'Sign in with the account "{account}" and this password, then change it in Global settings \u2192 Authentication.',panelInstances:"{count} panels found",panelInstanceManaged:"managed by this plugin",panelInstanceOther:"another panel",panelInstanceHosts:"hosts this dsh",panelInstancesHint:"This plugin drives only the managed one; the others are read from their state roots and never written to.",bootTitle:"Autostart",bootEnabled:"Enable autostart",bootUninstall:"Uninstall",bootSwitchMode:"Switch autostart",bootRecheck:"Re-check",bootMechanism:"Mechanism",bootMechanismAuto:"Automatic",bootMechanismAutoHint:"Picked from what this machine can actually use, preferring a mechanism that starts before you log in.",bootMechanismAutoPicks:"The next install would use {mechanism}.",bootState:"State",bootStateNotInstalled:"not installed",bootStateInstalledDisabled:"installed, off",bootStateEnabledRunning:"enabled, running",bootStateEnabledFailing:"enabled, failing",bootStateUnsupported:"unsupported",bootBootCapable:"Starts before login",bootPrivileged:"This process can install it",bootUnitPath:"Unit path",bootCommandsLabel:"Install by hand",bootCommandsExplain:"This process cannot elevate. Run these commands to install autostart:",bootRequestedNotInstalled:"Autostart is requested, but no boot entry is installed.",bootHandover:"Stops the panel this plugin started and starts it through the entry instead. Persistent entries keep running, so this session stays up; the page shows the panel again once it answers.",bootSwitchRetires:"Stops the panel and removes the previous autostart entry. Persistent entries keep running, so this session stays up; the page shows the panel again once the entry starts one.",bootActionInstall:"install",bootActionUninstall:"uninstall",bootAttemptFailed:"{action} failed",bootAttemptSucceeded:"{action} succeeded \u2014 {detail}",bootAttemptNoDetail:"The host did not explain the refusal.",bootAttemptCommands:"Run these yourself:",panelActionOutput:"Panel output",pluginStartupTitle:"Startup",panelPortConflictTitle:"Port {port} is in use, so the panel could not start",panelPortConflictGone:"Nothing is listening on that port any more \u2014 start the panel again.",panelPortConflictProtected:"managed here",panelPortClaim:"Free port {port}",panelPortClaimTitle:"Stop what holds port {port}?",panelPortClaimBody:"Those processes are stopped, and the panel is started again. Anything they were serving stops with them, and this cannot be undone.",confirmClaimPort:"Stop it and start the panel",panelSettingsTitle:"Panel settings",bootSubsectionNote:"Choose how the panel starts at boot or sign-in.",entriesSubsectionNote:"What this plugin manages inside the panel. The {id} entry is this dsh itself.",pluginSettingsTitle:"Plugin settings",pluginStartWithDsh:"Start the panel when dsh starts",pluginStartWithDshHint:"When dsh launches and the panel is not already answering, it is started for you, so it is ready when you open this page. Nothing is installed on your machine.",pluginStartWithDshVsBoot:"This only lasts while dsh runs. To keep the panel up through a reboot with no dsh at all, use Autostart under Panel settings instead.",pluginStartWithDshLast:"Last automatic start: {detail}",entriesTitle:"Managed entry",networkTitle:"Remote access",networkBind:"Bind address",networkLocal:"Local only",networkLan:"LAN (automatic)",networkCustom:"Custom IPv4 address",networkHosts:"Additional trusted hosts",networkBadIp:"Enter a concrete IPv4 address assigned to this machine.",networkBadHost:"Invalid host \u201C{host}\u201D. Use a domain or host with an optional port.",networkHint:"One host per line, without https:// or a path. For a reverse proxy on this machine, keep Local only and trust its domain.",networkRestart:"Restart dsh after saving. Keep authentication enabled for remote access.",networkOffline:"Start the panel to edit remote access.",entriesManage:"Manage {id}",entriesManageNote:"Hands {id} to home-hosted: boot autostart, panel control, port reclaim.",entriesManageDesktop:"Available for dsh web only. Desktop starts its own profile, so it is never one of the panel's entries \u2014 servers are still managed here.",entriesManageWinWarning:"On Windows, `{id}` is managed via the `kill` onPortConflict policy, so when it is restarted detached by another plugin it may briefly fail to boot while home-hosted reclaims the process and port.",entriesExists:"exists",entriesMissing:"missing",entriesManaged:"managed",entriesUnmanaged:"unmanaged",entriesDrift:"drift",entriesNotRunning:"not running",agentTitle:"Agent tools",skillsTitle:"Agent skill",agentMaster:"Let the agent use these tools",agentApproval:"Reads never ask. Tick a kind of change to allow running without approval ask. Outside Full access, changing another panel or stopping this session still requires approval.",instancesNoticeLabel:"Tell the agent about other panels",instancesNoticeHint:"Adds the panel inventory to the agent's context, and asks which panel to act on when several exist.",agentClassLifecycle:"Start, stop, restart",agentClassConfig:"Declare and change servers",agentClassMaintenance:"Panel upkeep",agentClassDescLifecycle:"Start, stop or restart a server, free its port, deploy it, run or stop a job.",agentClassDescConfig:"Declare, change or remove servers and jobs, their secrets, imports and config migrations.",agentClassDescMaintenance:"The panel itself: its web UI, backups, accounts and tokens, agent skills, settings and the reverse proxy, which can publish a service.",serversTitle:"Servers",serversCount:"{running} of {total} running",serversHintPanel:"Entries are managed in the home-hosted panel:",serversHintNoPanel:"Entries cannot be managed right now: the panel is not running.",serversEmpty:"The panel reports no servers.",serversStopped:"Stopped by the panel",serversStoppedByPanel:"The panel gave up on this entry because it never passed its health check. Starting it again clears the flag.",serversPid:"PID",serversUrl:"URL",serversCommand:"Command",serversArgs:"Args",serversCwd:"Working dir",serversPort:"Port",serversOnPortConflict:"On port conflict",serversAutostart:"Autostart",serversPersistent:"Persistent",serversPersistentHint:"Run by home-hosted's own nanny, so stopping or restarting the panel leaves it alive.",serversHealth:"Health",serversRestartPolicy:"Restart",serversConfiguration:"Configuration",serversRawConfig:"Raw config",serversDisabled:"disabled",serversEnabled:"enabled",serversHealthHttp:"HTTP {status} on {path}",serversHealthHttpBelow:"HTTP <{status} on {path}",serversHealthHttpProbe:"HTTP probe on {path}",serversHealthPort:"port {port}",serversHealthProbe:"port probe",serversHealthEvery:"every {seconds}",serversRestartSummary:"{retries} retries \xB7 {base} \u2192 \xD7{factor}",serversStart:"Start",serversStop:"Stop",serversRestart:"Restart",restartDshConfirm:"Stop this dsh session and restart {id} under the panel? Reconnect after restart.",serversWorkspace:"Workspace",serversAdd:"Add server",serversEdit:"Edit",serversEditTitle:"Edit {id}",serversCreateTitle:"Add a server",serversEditorHint:"Only the fields you change are written. These are the common ones \u2014 the panel link above edits every field, including bootstrap, env files, resources and restart policy.",serversCreate:"Create",serversSave:"Save",serversDelete:"Delete",serversDeleteTitle:"Delete {id}?",serversDeleteBody:"This removes the entry from workspace {workspace}. A running server is stopped with it.",serversDeleteGo:"Delete",serversFreePort:"Free port",serversFreePortTitle:"Free port {port}?",serversFreePortBody:"Stops whatever holds the port, unless the panel supervises it. Processes get SIGTERM first, then a forced stop.",serversFreePortGo:"Free",serversPortFreed:"Port {port} is free.",serversPortHeld:"Port {port} is still held.",serversPortSkipped:"The listener belongs to a server the panel supervises, so it was left alone.",serversPortRefused:"The port was not freed: {message}",fieldId:"Id",fieldIdHint:"Lowercase letters, digits, `_` and `-`; unique inside the workspace.",fieldIdInvalid:"An id starts with a lowercase letter or digit and uses only a-z, 0-9, _ and -.",fieldLabel:"Label",fieldCommand:"Command",fieldArgs:"Arguments",fieldArgsHint:"One argument per line.",fieldCwd:"Working directory",fieldPort:"Port",fieldPortHint:"Empty means the entry has no port.",fieldPortInvalid:"Enter a port between 1 and 65535, or leave it empty.",fieldAutostart:"Start with the panel",fieldOnPortConflict:"On port conflict",fieldInherit:"Inherit",fieldRequired:"Id and command are required."},gt={tab:"Home Hosted",loading:"\u52A0\u8F7D\u4E2D\u2026",refresh:"\u5237\u65B0",retry:"\u91CD\u8BD5",errorTitle:"\u9519\u8BEF",statusUnavailable:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\u3002",yes:"\u662F",no:"\u5426",copy:"\u590D\u5236",copied:"\u5DF2\u590D\u5236",details:"\u8BE6\u60C5",uiStyleLabel:"\u9875\u9762\u6837\u5F0F",uiStyleDetailed:"\u8BE6\u7EC6",uiStyleCompact:"\u7D27\u51D1",workspacesTitle:"\u5DE5\u4F5C\u533A",workspacesHint:"\u6B64\u9762\u677F\u63D0\u4F9B\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u3002\u67E5\u770B\u54EA\u4E2A\u5C31\u5217\u51FA\u54EA\u4E2A\u3002",workspacesViewLabel:"\u8981\u67E5\u770B\u7684\u5DE5\u4F5C\u533A",workspacesEmpty:"\u9762\u677F\u5C1A\u672A\u62A5\u544A\u4EFB\u4F55\u5DE5\u4F5C\u533A\u3002",workspacesManagedTag:"\u7531\u63D2\u4EF6\u7BA1\u7406",workspacesViewingTag:"\u6B63\u5728\u67E5\u770B",workspacesCounts:"{servers} \u4E2A\u670D\u52A1\u5668 \xB7 {running} \u4E2A\u8FD0\u884C\u4E2D",workspacesCountsFile:"\u914D\u7F6E\u6587\u4EF6\u4E2D {servers} \u4E2A",workspacesDegraded:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\uFF0C\u56E0\u6B64\u8FD9\u4E9B\u8BA1\u6570\u2014\u2014\u4EE5\u53CA\u4E0B\u65B9\u7684\u6761\u76EE\u5217\u8868\u2014\u2014\u6765\u81EA\u5DE5\u4F5C\u533A\u914D\u7F6E\u6587\u4EF6\uFF0C\u800C\u4E0D\u662F\u5B9E\u65F6\u72B6\u6001\u3002",workspaceLegacyTitle:"\u8BE5\u72B6\u6001\u76EE\u5F55\u4ECD\u662F 0.7 \u4E4B\u524D\u7684\u5E03\u5C40",workspaceLegacyBody:"home-hosted 0.8 \u4E0D\u518D\u8FC1\u79FB\u8BE5\u5E03\u5C40\uFF0C\u5728\u8FD9\u4E9B\u6587\u4EF6\u79FB\u5165 .hh \u4E4B\u524D\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u5B83\u4EEC\u3002\u8BF7\u5148\u5B89\u88C5\u5E76\u8FD0\u884C\u4E00\u6B21\u6700\u65B0\u7684 0.7.x\u2014\u2014\u5B83\u9996\u6B21\u8FD0\u884C\u5373\u5B8C\u6210\u8FC1\u79FB\u2014\u2014\u7136\u540E\u542F\u52A8\u672C\u7248\u672C\u3002\u4E0D\u4F1A\u6539\u52A8\u6216\u5220\u9664\u4EFB\u4F55\u5185\u5BB9\u3002",sigPanel:"\u9762\u677F",sigAutostart:"\u5F00\u673A\u81EA\u542F",sigEntry:"{id} \u6761\u76EE",stateAnswering:"\u54CD\u5E94\u4E2D",stateNotAnswering:"\u672A\u54CD\u5E94",stateManaged:"\u5DF2\u63A5\u7BA1",stateNotManaged:"\u672A\u63A5\u7BA1",stateWebOnly:"\u4EC5 web",panelTitle:"\u9762\u677F",panelCopy:"\u7531\u54EA\u4E2A\u526F\u672C\u8FD0\u884C\u9762\u677F",panelCopyHint:"\u56FA\u5B9A\u526F\u672C\u968F\u63D2\u4EF6\u4E00\u8D77\u5B89\u88C5\uFF1B\u5168\u5C40\u526F\u672C\u6765\u81EA PATH\u3002",optionsPreferPinned:"\u56FA\u5B9A\u4F9D\u8D56",optionsPreferGlobal:"\u5168\u5C40\u5B89\u88C5",optionsRecommended:"\u63A8\u8350",optionsConfigOverride:"\u63D2\u4EF6\u884C\u4E2D\u7684 homeHostedCommand \u4F18\u5148\u7EA7\u6700\u9AD8\uFF0C\u59CB\u7EC8\u751F\u6548\u3002",optionsInstallLabel:"\u5B89\u88C5\u5168\u5C40\u526F\u672C",optionsInstallHint:"\u672A\u627E\u5230\u5168\u5C40\u5B89\u88C5\u3002\u5B89\u88C5\u56FA\u5B9A\u7248\u672C\u8303\u56F4\u540E\uFF0C\u5728\u4E0A\u65B9\u9009\u62E9\u5B83\uFF1A",optionsInstall:"\u5168\u5C40\u5B89\u88C5",panelHome:"\u9762\u677F\u6839\u76EE\u5F55",panelUrl:"URL",panelVersion:"\u7248\u672C",panelPid:"PID",panelWriteVia:"\u5199\u5165\u65B9\u5F0F",panelToken:"\u9762\u677F\u8D26\u6237",panelCliSource:"CLI",panelCliPath:"CLI \u8DEF\u5F84",panelCliConfig:"\u914D\u7F6E\u7684\u547D\u4EE4",panelCliDependency:"\u56FA\u5B9A\u7684\u4F9D\u8D56\u7248\u672C",panelCliPathSource:"\u5168\u5C40\u5B89\u88C5\uFF08PATH\uFF09",panelCliMissing:"\u672A\u627E\u5230",panelCliNotPinned:"\u6B64\u5BBF\u4E3B\u89E3\u6790\u5230\u7684\u662F\u5168\u5C40 home-hosted\uFF0C\u800C\u4E0D\u662F\u56FA\u5B9A\u526F\u672C\uFF08{range}\uFF09\u3002",panelCliUnsupported:"\u6B64 home-hosted \u65E9\u4E8E\u63D2\u4EF6\u652F\u6301\u7684\u6700\u8001\u7248\u672C\u3002",panelCliLauncherFailed:"\u5F00\u673A\u542F\u52A8\u5668\u6CA1\u6709\u5E94\u7B54\uFF0C\u5F00\u673A\u9879\u53EF\u80FD\u65E0\u6CD5\u542F\u52A8\u9762\u677F\u3002",panelPort:"\u9762\u677F\u7AEF\u53E3",panelPortHint:"\u4EC5\u5728\u9762\u677F\u505C\u6B62\u65F6\u53EF\u4FEE\u6539\u3002",panelPortFree:"\u7559\u7A7A\u5219\u4F7F\u7528\u914D\u7F6E\u6587\u4EF6\u4E2D\u7684\u7AEF\u53E3\u3002",panelPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\u3002",panelStart:"\u542F\u52A8\u9762\u677F",panelStop:"\u505C\u6B62\u9762\u677F",panelStopTitle:"\u505C\u6B62\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelStopBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u82E5\u5DF2\u5B89\u88C5\u81EA\u542F\u6761\u76EE\uFF0C\u505C\u6B62\u7531\u8BE5\u6761\u76EE\u6267\u884C\uFF0C\u56E0\u6B64\u4E0D\u4F1A\u518D\u88AB\u62C9\u8D77\u3002",panelStopping:"\u6B63\u5728\u505C\u6B62\u9762\u677F\u2026",panelStopped:"\u9762\u677F\u5DF2\u505C\u6B62\u3002",panelStopFailed:"\u9762\u677F\u672A\u80FD\u505C\u6B62\uFF1A{message}",panelStartFailed:"\u9762\u677F\u672A\u80FD\u542F\u52A8\uFF1A{message}",panelReplaceFailed:"\u9762\u677F\u672A\u80FD\u66FF\u6362\uFF1A{message}",panelInstallFailed:"\u5168\u5C40\u5B89\u88C5 home-hosted \u5931\u8D25\uFF1A{message}",panelRootLegacy:"\u6CBF\u7528\u4E86 ~/.home-hosted\u3002\u5728\u4E0A\u65B9\u9009\u62E9\u5176\u4ED6\u72B6\u6001\u76EE\u5F55\uFF0C\u53EF\u8BA9\u6B64 dsh \u4F7F\u7528\u81EA\u5DF1\u7684\u9762\u677F\u3002",skillsDshLabel:"\u8BA9 dsh \u4F1A\u8BDD\u5B66\u4F1A\u64CD\u4F5C\u9762\u677F",skillsDshHint:"\u628A home-hosted Agent \u6280\u80FD\u5B89\u88C5\u5230 dsh \u81EA\u5DF1\u7684\u6280\u80FD\u76EE\u5F55\uFF0C\u5E76\u6307\u5411\u6B64\u9762\u677F\u3002\u9762\u677F\u5347\u7EA7\u540E\u4F1A\u81EA\u52A8\u4FDD\u6301\u5B83\u4E3A\u6700\u65B0\u3002",skillsDshFailed:"\u65E0\u6CD5\u66F4\u65B0 dsh \u6280\u80FD\u76EE\u5F55\u4E2D\u7684\u6280\u80FD\uFF1A{detail}",skillsOthersHint:"\u672C\u673A\u4E0A\u7684\u5176\u4ED6\u7F16\u7A0B Agent\uFF08Claude Code\u3001Codex\u3001Cursor \u7B49\uFF09\u53EA\u6709\u5728\u5176\u6280\u80FD\u76EE\u5F55\u4E2D\u6709\u8BE5\u6280\u80FD\u65F6\u624D\u4F1A\u53D1\u73B0\u9762\u677F\u3002\u8FD9\u4E00\u9009\u62E9\u5F71\u54CD dsh \u4E4B\u5916\u7684\u8303\u56F4\uFF0C\u56E0\u6B64\u7531\u4F60\u51B3\u5B9A\u3002",skillsOthersInstall:"\u4E3A\u5176\u4ED6 Agent \u5B89\u88C5",skillsOthersRemove:"\u4ECE\u5176\u4ED6 Agent \u79FB\u9664",skillsNotInstalled:"\u672A\u5B89\u88C5",skillsInstalled:"\u5DF2\u5B89\u88C5",skillsInstalledVersion:"\u5DF2\u5B89\u88C5 {version}",skillsInstalledOther:"\u5DF2\u5B89\u88C5 {installed}\u2014\u2014\u5F53\u524D\u7248\u672C\u4E3A {version}",panelHomeField:"\u9762\u677F\u72B6\u6001\u76EE\u5F55",panelHomeHint:"\u9762\u677F\u4FDD\u5B58\u72B6\u6001\u7684\u4F4D\u7F6E\uFF08--home\uFF09\u3002\u7559\u7A7A\u5219\u81EA\u52A8\u9009\u62E9\u3002\u5E94\u7528\u540E\u63D2\u4EF6\u4F1A\u91CD\u65B0\u52A0\u8F7D\u5E76\u5207\u6362\u5230\u8BE5\u9762\u677F\uFF1B\u65E7\u76EE\u5F55\u4E0A\u4ECD\u5728\u8FD0\u884C\u7684\u9762\u677F\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u76F4\u5230\u4F60\u505C\u6B62\u5B83\u3002",panelHomeEnv:"\u6B64 dsh \u8BBE\u7F6E\u4E86 HHOSTED_HOME\uFF0C\u7531\u5B83\u51B3\u5B9A\u72B6\u6001\u76EE\u5F55\u3002",panelHomeApply:"\u5E94\u7528",confirmStop:"\u505C\u6B62",panelOutdated:"\u9762\u677F\u5DF2\u8FC7\u65F6",panelReplace:"\u4F7F\u7528{copy}\u91CD\u542F",panelCopyPinned:"\u56FA\u5B9A\u4F9D\u8D56",panelCopyGlobal:"\u5168\u5C40\u5B89\u88C5",panelTakeoverTitle:"\u91CD\u542F\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelTakeoverBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u9700\u8981 {id} \u6761\u76EE\u5DF2\u88AB\u63A5\u7BA1\u4E14\u5DF2\u542F\u7528\u81EA\u542F\u3002",confirmCancel:"\u53D6\u6D88",confirmReplace:"\u91CD\u542F",writeViaApi:"\u5DF2\u8BA4\u8BC1 API",writeViaFile:"\u914D\u7F6E\u6587\u4EF6",writeViaNone:"\u4E0D\u53EF\u7528",tokenEnrolled:"\u5DF2\u767B\u8BB0",tokenPresent:"\u5DF2\u5B58\u5728",tokenAbsent:"\u4E0D\u5B58\u5728",tokenStale:"\u5DF2\u5931\u6548",tokenUnknown:"\u672A\u77E5",panelTokenWarningTitle:"\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\u9700\u8981\u5904\u7406",panelTokenWarnAbsent:"\u6CA1\u6709\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\uFF0C\u56E0\u6B64\u672C\u9875\u9762\u65E0\u6CD5\u4F7F\u7528\u9762\u677F API\u3002\u672C\u63D2\u4EF6\u9996\u6B21\u542F\u52A8\u9762\u677F\u65F6\u4F1A\u521B\u5EFA\u5B83\uFF0C\u4F46\u5728\u4F60\u79FB\u9664\u540E\u4E0D\u4F1A\u518D\u6B21\u521B\u5EFA\u3002\u521B\u5EFA\u540E\uFF0C\u4F60\u5728\u672C\u673A\u8FD0\u884C\u7684\u6240\u6709\u4EE3\u7406\u548C\u5DE5\u5177\u90FD\u53EF\u4EE5\u8BFB\u53D6\u3001\u542F\u52A8\u3001\u505C\u6B62\u548C\u914D\u7F6E\u4F60\u7684\u670D\u52A1\u5668\uFF0C\u5E76\u901A\u8FC7\u53CD\u5411\u4EE3\u7406\u5BF9\u5916\u53D1\u5E03\uFF1B\u914D\u7F6E\u670D\u52A1\u5668\u7B49\u540C\u4E8E\u53EF\u4EE5\u6267\u884C\u4EFB\u610F\u547D\u4EE4\u3002",panelTokenScopes:"\u4F60\u5728\u672C\u673A\u8FD0\u884C\u7684\u6240\u6709\u4EE3\u7406\u548C\u5DE5\u5177\u90FD\u5C06\u83B7\u5F97\u201Cagents\u201D\u7684\u6743\u9650\uFF1A{scopes}\u3002\u5982\u679C\u8BE5\u8D26\u6237\u53E6\u6709\u7528\u9014\uFF0C\u8BF7\u5148\u7F29\u5C0F\u5176\u6743\u9650\u3002",panelTokenWarnPresent:"\u5171\u4EAB\u8D26\u6237\u201Cagents\u201D\u5DF2\u5B58\u5728\uFF0C\u4F46\u5B83\u5DF2\u88AB\u505C\u7528\uFF0C\u6216\u672C\u673A\u6CA1\u6709\u4FDD\u5B58\u5B83\u7684\u5BC6\u94A5\u3002\u66FF\u6362\u5BC6\u94A5\u4F1A\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnStale:"\u9762\u677F\u62D2\u7EDD\u4E86\u672C\u673A\u4FDD\u5B58\u7684\u51ED\u636E\u3002\u91CD\u65B0\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237\u4F1A\u521B\u5EFA\u5B83\uFF0C\u6216\u66FF\u6362\u5176\u5BC6\u94A5\u5E76\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnUnreachable:"\u672C\u63D2\u4EF6\u65E0\u6CD5\u8BBF\u95EE\u9762\u677F\u4EE5\u68C0\u67E5\u5176\u51ED\u636E\uFF0C\u56E0\u6B64\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u9762\u677F\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u3002\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237\u4F1A\u521B\u5EFA\u5B83\uFF1B\u5982\u679C\u672C\u673A\u6CA1\u6709\u53EF\u7528\u7684\u5BC6\u94A5\uFF0C\u5219\u4F1A\u66FF\u6362\u5BC6\u94A5\uFF0C\u5E76\u65AD\u5F00\u6240\u6709\u4ECD\u5728\u4F7F\u7528\u65E7\u5BC6\u94A5\u7684\u7A0B\u5E8F\u3002",panelTokenWarnPanelDown:"\u9762\u677F\u5F53\u524D\u6CA1\u6709\u54CD\u5E94\uFF0C\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u9762\u677F\u3002",panelTokenRegenerate:"\u8BBE\u7F6E\u5171\u4EAB\u8D26\u6237",panelTokenRegenerated:"\u5171\u4EAB\u4EE3\u7406\u8D26\u6237\u5DF2\u5C31\u7EEA\u3002",panelTokenRegenerateFailed:"\u5171\u4EAB\u8D26\u6237\u672A\u8BBE\u7F6E\uFF1A{message}",panelFirstRunPasswordTitle:"\u9762\u677F\u4ECD\u5728\u4F7F\u7528\u9996\u6B21\u8FD0\u884C\u5BC6\u7801",panelFirstRunPasswordBody:"home-hosted \u5728\u9762\u677F\u9996\u6B21\u542F\u52A8\u65F6\u751F\u6210\u4E86\u6B64\u5BC6\u7801\uFF0C\u5E76\u4E14\u53EA\u5728\u542F\u52A8\u9762\u677F\u7684\u90A3\u53F0\u673A\u5668\u4E0A\u663E\u793A\u4E00\u6B21\u3002\u672C\u6B21\u662F\u7531\u672C\u63D2\u4EF6\u4E3A\u4F60\u542F\u52A8\u7684\uFF0C\u6240\u4EE5\u8FD9\u91CC\u663E\u793A\u51FA\u6765\u3002",panelFirstRunPasswordAccount:"\u767B\u5F55\u8D26\u53F7",panelFirstRunPasswordLost:"\u751F\u6210\u5BC6\u7801\u4ECD\u5728\u4F7F\u7528\uFF0C\u4F46\u5176\u660E\u6587\u5DF2\u4E0D\u518D\u8BB0\u5F55\u2014\u2014\u4ECE\u5907\u4EFD\u6062\u590D\u4F1A\u4FDD\u7559\u54C8\u5E0C\uFF0C\u4F46\u4E0D\u4E00\u5B9A\u4FDD\u7559\u660E\u6587\u2014\u2014\u56E0\u6B64\u65E0\u6CD5\u518D\u8BFB\u53D6\u3002\u8BF7\u5728\u4E0B\u65B9\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u65E0\u9700\u4F7F\u7528\u7EC8\u7AEF\u3002",panelPasswordReset:"\u8BBE\u7F6E\u65B0\u5BC6\u7801",panelPasswordResetTitle:"\u65B0\u7684\u9762\u677F\u5BC6\u7801",panelPasswordResetBody:"\u6B64\u5BC6\u7801\u73B0\u5728\u5373\u4E3A\u9762\u677F\u5BC6\u7801\uFF0C\u8BF7\u7528\u5B83\u767B\u5F55\u2014\u2014\u9762\u677F\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u5DF2\u767B\u5F55\u7684\u7528\u6237\u5747\u5DF2\u88AB\u767B\u51FA\u3002",panelPasswordResetOnce:"\u8BF7\u7ACB\u5373\u590D\u5236\uFF1A\u5B83\u53EA\u663E\u793A\u4E00\u6B21\uFF0C\u4E0D\u4F1A\u4FDD\u5B58\u5728\u4EFB\u4F55\u5730\u65B9\u3002",panelFirstRunPasswordChange:"\u8BF7\u4F7F\u7528\u8D26\u53F7\u300C{account}\u300D\u548C\u6B64\u5BC6\u7801\u767B\u5F55\uFF0C\u7136\u540E\u5728\u300C\u5168\u5C40\u8BBE\u7F6E \u2192 \u8EAB\u4EFD\u9A8C\u8BC1\u300D\u4E2D\u4FEE\u6539\u5B83\u3002",panelInstances:"\u53D1\u73B0 {count} \u4E2A\u9762\u677F",panelInstanceManaged:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelInstanceOther:"\u5176\u4ED6\u9762\u677F",panelInstanceHosts:"\u6258\u7BA1\u5F53\u524D dsh",panelInstancesHint:"\u672C\u63D2\u4EF6\u53EA\u9A71\u52A8\u88AB\u7BA1\u7406\u7684\u90A3\u4E00\u4E2A\uFF1B\u5176\u4ED6\u9762\u677F\u4EC5\u4ECE\u5176\u72B6\u6001\u76EE\u5F55\u8BFB\u53D6\uFF0C\u7EDD\u4E0D\u5199\u5165\u3002",bootTitle:"\u5F00\u673A\u81EA\u542F",bootEnabled:"\u542F\u7528\u5F00\u673A\u81EA\u542F",bootUninstall:"\u5378\u8F7D",bootSwitchMode:"\u5207\u6362\u81EA\u542F\u673A\u5236",bootRecheck:"\u91CD\u65B0\u68C0\u67E5",bootMechanism:"\u673A\u5236",bootMechanismAuto:"\u81EA\u52A8",bootMechanismAutoHint:"\u6839\u636E\u672C\u673A\u5B9E\u9645\u53EF\u7528\u7684\u65B9\u5F0F\u81EA\u52A8\u9009\u62E9\uFF0C\u4F18\u5148\u9009\u62E9\u5728\u767B\u5F55\u524D\u5373\u53EF\u542F\u52A8\u7684\u673A\u5236\u3002",bootMechanismAutoPicks:"\u4E0B\u6B21\u5B89\u88C5\u5C06\u4F7F\u7528 {mechanism}\u3002",bootState:"\u72B6\u6001",bootStateNotInstalled:"\u672A\u5B89\u88C5",bootStateInstalledDisabled:"\u5DF2\u5B89\u88C5\uFF0C\u672A\u542F\u7528",bootStateEnabledRunning:"\u5DF2\u542F\u7528\uFF0C\u8FD0\u884C\u4E2D",bootStateEnabledFailing:"\u5DF2\u542F\u7528\uFF0C\u542F\u52A8\u5931\u8D25",bootStateUnsupported:"\u4E0D\u652F\u6301",bootBootCapable:"\u767B\u5F55\u524D\u542F\u52A8",bootPrivileged:"\u672C\u8FDB\u7A0B\u53EF\u5B89\u88C5",bootUnitPath:"\u5355\u5143\u6587\u4EF6\u8DEF\u5F84",bootCommandsLabel:"\u624B\u52A8\u5B89\u88C5",bootCommandsExplain:"\u672C\u8FDB\u7A0B\u65E0\u6CD5\u63D0\u6743\u3002\u8BF7\u81EA\u884C\u6267\u884C\u4EE5\u4E0B\u547D\u4EE4\u6765\u5B89\u88C5\u81EA\u542F\uFF1A",bootRequestedNotInstalled:"\u5DF2\u8BF7\u6C42\u5F00\u673A\u81EA\u542F\uFF0C\u4F46\u5C1A\u672A\u5B89\u88C5\u4EFB\u4F55\u5F00\u673A\u9879\u3002",bootHandover:"\u505C\u6B62\u672C\u63D2\u4EF6\u542F\u52A8\u7684\u9762\u677F\uFF0C\u6539\u7531\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u9762\u677F\u6062\u590D\u5E94\u7B54\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootSwitchRetires:"\u505C\u6B62\u9762\u677F\u5E76\u79FB\u9664\u5148\u524D\u7684\u81EA\u542F\u9879\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u65B0\u9762\u677F\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootActionInstall:"\u5B89\u88C5",bootActionUninstall:"\u5378\u8F7D",bootAttemptFailed:"{action}\u5931\u8D25",bootAttemptSucceeded:"{action}\u6210\u529F \u2014 {detail}",bootAttemptNoDetail:"\u5BBF\u4E3B\u6CA1\u6709\u8BF4\u660E\u5931\u8D25\u539F\u56E0\u3002",bootAttemptCommands:"\u4F60\u53EF\u4EE5\u81EA\u884C\u8FD0\u884C\u4EE5\u4E0B\u547D\u4EE4\uFF1A",panelActionOutput:"\u9762\u677F\u8F93\u51FA",pluginStartupTitle:"\u542F\u52A8",panelPortConflictTitle:"\u7AEF\u53E3 {port} \u5DF2\u88AB\u5360\u7528\uFF0C\u9762\u677F\u65E0\u6CD5\u542F\u52A8",panelPortConflictGone:"\u8BE5\u7AEF\u53E3\u73B0\u5728\u6CA1\u6709\u76D1\u542C\u8FDB\u7A0B\u4E86\u2014\u2014\u8BF7\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002",panelPortConflictProtected:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelPortClaim:"\u91CA\u653E\u7AEF\u53E3 {port}",panelPortClaimTitle:"\u505C\u6B62\u5360\u7528\u7AEF\u53E3 {port} \u7684\u8FDB\u7A0B\uFF1F",panelPortClaimBody:"\u5C06\u505C\u6B62\u8FD9\u4E9B\u8FDB\u7A0B\uFF0C\u5E76\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002\u5B83\u4EEC\u539F\u672C\u8FD0\u884C\u7684\u670D\u52A1\u4E5F\u4F1A\u4E00\u5E76\u505C\u6B62\uFF0C\u4E14\u65E0\u6CD5\u64A4\u9500\u3002",confirmClaimPort:"\u505C\u6B62\u5E76\u542F\u52A8\u9762\u677F",panelSettingsTitle:"\u9762\u677F\u8BBE\u7F6E",bootSubsectionNote:"\u9009\u62E9\u9762\u677F\u5728\u5F00\u673A\u6216\u767B\u5F55\u65F6\u7684\u542F\u52A8\u65B9\u5F0F\u3002",entriesSubsectionNote:"\u672C\u63D2\u4EF6\u5728\u9762\u677F\u4E2D\u7BA1\u7406\u7684\u6761\u76EE\u3002\u5176\u4E2D {id} \u6761\u76EE\u5C31\u662F\u5F53\u524D\u8FD9\u4E2A dsh \u672C\u8EAB\u3002",pluginSettingsTitle:"\u63D2\u4EF6\u8BBE\u7F6E",pluginStartWithDsh:"dsh \u542F\u52A8\u65F6\u81EA\u52A8\u542F\u52A8\u9762\u677F",pluginStartWithDshHint:"\u5F53 dsh \u542F\u52A8\u4E14\u9762\u677F\u5C1A\u672A\u54CD\u5E94\u65F6\uFF0C\u4F1A\u81EA\u52A8\u4E3A\u4F60\u542F\u52A8\u9762\u677F\uFF0C\u6253\u5F00\u672C\u9875\u9762\u5373\u53EF\u4F7F\u7528\u3002\u4E0D\u4F1A\u5728\u4F60\u7684\u673A\u5668\u4E0A\u5B89\u88C5\u4EFB\u4F55\u4E1C\u897F\u3002",pluginStartWithDshVsBoot:"\u6B64\u9009\u9879\u4EC5\u5728 dsh \u8FD0\u884C\u65F6\u6709\u6548\u3002\u82E5\u5E0C\u671B\u91CD\u542F\u540E\u5373\u4F7F\u4E0D\u8FD0\u884C dsh \u9762\u677F\u4E5F\u4FDD\u6301\u5728\u7EBF\uFF0C\u8BF7\u4F7F\u7528\u300C\u9762\u677F\u8BBE\u7F6E\u300D\u4E2D\u7684\u300C\u5F00\u673A\u81EA\u542F\u300D\u3002",pluginStartWithDshLast:"\u4E0A\u6B21\u81EA\u52A8\u542F\u52A8\uFF1A{detail}",entriesTitle:"\u53D7\u7BA1\u6761\u76EE",networkTitle:"\u8FDC\u7A0B\u8BBF\u95EE",networkBind:"\u76D1\u542C\u5730\u5740",networkLocal:"\u4EC5\u672C\u673A",networkLan:"\u5C40\u57DF\u7F51\uFF08\u81EA\u52A8\uFF09",networkCustom:"\u81EA\u5B9A\u4E49 IPv4 \u5730\u5740",networkHosts:"\u989D\u5916\u4FE1\u4EFB\u7684\u4E3B\u673A",networkBadIp:"\u8BF7\u8F93\u5165\u672C\u673A\u7684\u5177\u4F53 IPv4 \u5730\u5740\u3002",networkBadHost:"\u65E0\u6548\u7684\u4E3B\u673A\u201C{host}\u201D\u3002\u8BF7\u8F93\u5165\u57DF\u540D\u6216\u4E3B\u673A\u540D\uFF0C\u53EF\u9644\u52A0\u7AEF\u53E3\u3002",networkHint:"\u6BCF\u884C\u4E00\u4E2A\u4E3B\u673A\uFF0C\u4E0D\u542B https:// \u6216\u8DEF\u5F84\u3002\u4F7F\u7528\u672C\u673A\u53CD\u5411\u4EE3\u7406\u65F6\uFF0C\u53EF\u9009\u62E9\u4EC5\u672C\u673A\u5E76\u4FE1\u4EFB\u4EE3\u7406\u57DF\u540D\u3002",networkRestart:"\u4FDD\u5B58\u540E\u8BF7\u91CD\u542F dsh\u3002\u8FDC\u7A0B\u8BBF\u95EE\u65F6\u8BF7\u4FDD\u6301\u8EAB\u4EFD\u9A8C\u8BC1\u5F00\u542F\u3002",networkOffline:"\u8BF7\u542F\u52A8\u9762\u677F\u540E\u518D\u7F16\u8F91\u8FDC\u7A0B\u8BBF\u95EE\u8BBE\u7F6E\u3002",entriesManage:"\u63A5\u7BA1 {id}",entriesManageNote:"\u628A {id} \u4EA4\u7ED9 home-hosted\uFF1A\u5F00\u673A\u81EA\u542F\u3001\u9762\u677F\u63A7\u5236\u3001\u7AEF\u53E3\u56DE\u6536\u3002",entriesManageDesktop:"\u4EC5\u9002\u7528\u4E8E dsh web\u3002Desktop \u542F\u52A8\u81EA\u5DF1\u7684 profile\uFF0C\u56E0\u6B64\u5B83\u6C38\u8FDC\u4E0D\u4F1A\u6210\u4E3A\u9762\u677F\u4E2D\u7684\u6761\u76EE\u2014\u2014\u670D\u52A1\u5668\u4ECD\u53EF\u5728\u6B64\u7BA1\u7406\u3002",entriesManageWinWarning:"\u5728 Windows \u4E0A\uFF0C`{id}` \u901A\u8FC7 `kill` \u7AEF\u53E3\u51B2\u7A81\u7B56\u7565\u7BA1\u7406\uFF1B\u5F53\u5B83\u88AB\u5176\u4ED6\u63D2\u4EF6\u4EE5\u5206\u79BB\u65B9\u5F0F\u91CD\u542F\u65F6\uFF0Chome-hosted \u56DE\u6536\u8FDB\u7A0B\u4E0E\u7AEF\u53E3\u671F\u95F4\u53EF\u80FD\u77ED\u6682\u65E0\u6CD5\u542F\u52A8\u3002",entriesExists:"\u5B58\u5728",entriesMissing:"\u7F3A\u5931",entriesManaged:"\u5DF2\u63A5\u7BA1",entriesUnmanaged:"\u672A\u63A5\u7BA1",entriesDrift:"\u6F02\u79FB",entriesNotRunning:"\u672A\u8FD0\u884C",agentTitle:"Agent \u5DE5\u5177",skillsTitle:"Agent \u6280\u80FD",agentMaster:"\u5141\u8BB8 Agent \u8C03\u7528\u8FD9\u4E9B\u5DE5\u5177",agentApproval:"\u8BFB\u53D6\u65E0\u9700\u6279\u51C6\u3002\u52FE\u9009\u53EF\u514D\u6279\u51C6\u7684\u66F4\u6539\u7C7B\u578B\u3002\u9664\u5B8C\u5168\u8BBF\u95EE\u6A21\u5F0F\u5916\uFF0C\u66F4\u6539\u5176\u4ED6\u9762\u677F\u6216\u505C\u6B62\u5F53\u524D\u4F1A\u8BDD\u4ECD\u9700\u6279\u51C6\u3002",instancesNoticeLabel:"\u5411 Agent \u8BF4\u660E\u5176\u4ED6\u9762\u677F",instancesNoticeHint:"\u628A\u9762\u677F\u6E05\u5355\u52A0\u5165 Agent \u4E0A\u4E0B\u6587\uFF1B\u5B58\u5728\u591A\u4E2A\u9762\u677F\u65F6\u4F1A\u5148\u8BE2\u95EE\u8981\u64CD\u4F5C\u54EA\u4E00\u4E2A\u3002",agentClassLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u3001\u91CD\u542F",agentClassConfig:"\u58F0\u660E\u548C\u4FEE\u6539\u670D\u52A1\u5668",agentClassMaintenance:"\u9762\u677F\u7EF4\u62A4",agentClassDescLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u6216\u91CD\u542F\u670D\u52A1\u5668\uFF0C\u91CA\u653E\u5176\u7AEF\u53E3\uFF0C\u90E8\u7F72\u5B83\uFF0C\u8FD0\u884C\u6216\u505C\u6B62\u4EFB\u52A1\u3002",agentClassDescConfig:"\u58F0\u660E\u3001\u4FEE\u6539\u6216\u5220\u9664\u670D\u52A1\u5668\u548C\u4EFB\u52A1\uFF0C\u4EE5\u53CA\u5B83\u4EEC\u7684\u5BC6\u94A5\u3001\u5BFC\u5165\u548C\u914D\u7F6E\u8FC1\u79FB\u3002",agentClassDescMaintenance:"\u9762\u677F\u672C\u8EAB\uFF1AWeb UI\u3001\u5907\u4EFD\u3001\u8D26\u6237\u548C\u4EE4\u724C\u3001Agent \u6280\u80FD\u3001\u8BBE\u7F6E\uFF0C\u4EE5\u53CA\u53EF\u5BF9\u5916\u53D1\u5E03\u670D\u52A1\u7684\u53CD\u5411\u4EE3\u7406\u3002",serversTitle:"\u670D\u52A1\u5668",serversCount:"{total} \u4E2A\u4E2D {running} \u4E2A\u8FD0\u884C\u4E2D",serversHintPanel:"\u5728 home-hosted \u9762\u677F\u4E2D\u7BA1\u7406\u6761\u76EE\uFF1A",serversHintNoPanel:"\u5F53\u524D\u65E0\u6CD5\u7BA1\u7406\u6761\u76EE\uFF1A\u9762\u677F\u6CA1\u6709\u8FD0\u884C\u3002",serversEmpty:"\u9762\u677F\u672A\u62A5\u544A\u4EFB\u4F55\u670D\u52A1\u5668\u3002",serversStopped:"\u88AB\u9762\u677F\u505C\u6B62",serversStoppedByPanel:"\u8BE5\u6761\u76EE\u59CB\u7EC8\u672A\u901A\u8FC7\u5065\u5EB7\u68C0\u67E5\uFF0C\u9762\u677F\u5DF2\u653E\u5F03\u5B83\u3002\u91CD\u65B0\u542F\u52A8\u5373\u53EF\u6E05\u9664\u6B64\u6807\u8BB0\u3002",serversPid:"PID",serversUrl:"URL",serversCommand:"\u547D\u4EE4",serversArgs:"\u53C2\u6570",serversCwd:"\u5DE5\u4F5C\u76EE\u5F55",serversPort:"\u7AEF\u53E3",serversOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",serversAutostart:"\u81EA\u542F",serversPersistent:"\u6301\u4E45\u5316",serversPersistentHint:"\u7531 home-hosted \u81EA\u5E26\u7684 nanny \u6258\u7BA1\uFF0C\u505C\u6B62\u6216\u91CD\u542F\u9762\u677F\u4E0D\u4F1A\u505C\u6B62\u5B83\u3002",serversHealth:"\u5065\u5EB7\u68C0\u67E5",serversRestartPolicy:"\u91CD\u542F",serversConfiguration:"\u914D\u7F6E",serversRawConfig:"\u539F\u59CB\u914D\u7F6E",serversDisabled:"\u5DF2\u505C\u7528",serversEnabled:"\u5DF2\u542F\u7528",serversHealthHttp:"HTTP {status} \u4E8E {path}",serversHealthHttpBelow:"HTTP <{status} \u4E8E {path}",serversHealthHttpProbe:"HTTP \u63A2\u6D4B {path}",serversHealthPort:"\u7AEF\u53E3 {port}",serversHealthProbe:"\u7AEF\u53E3\u63A2\u6D4B",serversHealthEvery:"\u6BCF {seconds}",serversRestartSummary:"{retries} \u6B21\u91CD\u8BD5 \xB7 {base} \u2192 \xD7{factor}",serversStart:"\u542F\u52A8",serversStop:"\u505C\u6B62",serversRestart:"\u91CD\u542F",restartDshConfirm:"\u505C\u6B62\u5F53\u524D dsh \u4F1A\u8BDD\u5E76\u7531\u9762\u677F\u91CD\u542F {id}\uFF1F\u91CD\u542F\u540E\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002",serversWorkspace:"\u5DE5\u4F5C\u533A",serversAdd:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEdit:"\u7F16\u8F91",serversEditTitle:"\u7F16\u8F91 {id}",serversCreateTitle:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEditorHint:"\u53EA\u5199\u5165\u4F60\u6539\u52A8\u7684\u5B57\u6BB5\u3002\u8FD9\u91CC\u53EA\u5217\u51FA\u5E38\u7528\u5B57\u6BB5\u2014\u2014\u4E0A\u65B9\u9762\u677F\u94FE\u63A5\u53EF\u7F16\u8F91\u5168\u90E8\u5B57\u6BB5\uFF0C\u5305\u62EC\u5F15\u5BFC\u547D\u4EE4\u3001\u73AF\u5883\u53D8\u91CF\u6587\u4EF6\u3001\u8D44\u6E90\u9650\u5236\u4E0E\u91CD\u542F\u7B56\u7565\u3002",serversCreate:"\u521B\u5EFA",serversSave:"\u4FDD\u5B58",serversDelete:"\u5220\u9664",serversDeleteTitle:"\u5220\u9664 {id}\uFF1F",serversDeleteBody:"\u8FD9\u4F1A\u4ECE\u5DE5\u4F5C\u533A {workspace} \u4E2D\u79FB\u9664\u8BE5\u6761\u76EE\uFF0C\u8FD0\u884C\u4E2D\u7684\u670D\u52A1\u5668\u4E5F\u4F1A\u968F\u4E4B\u505C\u6B62\u3002",serversDeleteGo:"\u5220\u9664",serversFreePort:"\u91CA\u653E\u7AEF\u53E3",serversFreePortTitle:"\u91CA\u653E\u7AEF\u53E3 {port}\uFF1F",serversFreePortBody:"\u505C\u6B62\u5360\u7528\u8BE5\u7AEF\u53E3\u7684\u8FDB\u7A0B\uFF0C\u9664\u975E\u5B83\u7531\u9762\u677F\u76D1\u7BA1\u3002\u8FDB\u7A0B\u5148\u6536\u5230 SIGTERM\uFF0C\u4E4B\u540E\u4F1A\u88AB\u5F3A\u5236\u505C\u6B62\u3002",serversFreePortGo:"\u91CA\u653E",serversPortFreed:"\u7AEF\u53E3 {port} \u5DF2\u91CA\u653E\u3002",serversPortHeld:"\u7AEF\u53E3 {port} \u4ECD\u88AB\u5360\u7528\u3002",serversPortSkipped:"\u8BE5\u76D1\u542C\u8005\u5C5E\u4E8E\u9762\u677F\u76D1\u7BA1\u7684\u670D\u52A1\u5668\uFF0C\u56E0\u6B64\u672A\u88AB\u52A8\u5B83\u3002",serversPortRefused:"\u7AEF\u53E3\u672A\u80FD\u91CA\u653E\uFF1A{message}",fieldId:"Id",fieldIdHint:"\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u3001`_` \u548C `-`\uFF1B\u5728\u5DE5\u4F5C\u533A\u5185\u552F\u4E00\u3002",fieldIdInvalid:"id \u4EE5\u5C0F\u5199\u5B57\u6BCD\u6216\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B a-z\u30010-9\u3001_ \u548C -\u3002",fieldLabel:"\u6807\u7B7E",fieldCommand:"\u547D\u4EE4",fieldArgs:"\u53C2\u6570",fieldArgsHint:"\u6BCF\u884C\u4E00\u4E2A\u53C2\u6570\u3002",fieldCwd:"\u5DE5\u4F5C\u76EE\u5F55",fieldPort:"\u7AEF\u53E3",fieldPortHint:"\u7559\u7A7A\u8868\u793A\u8BE5\u6761\u76EE\u6CA1\u6709\u7AEF\u53E3\u3002",fieldPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\uFF0C\u6216\u7559\u7A7A\u3002",fieldAutostart:"\u968F\u9762\u677F\u542F\u52A8",fieldOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",fieldInherit:"\u7EE7\u627F",fieldRequired:"Id \u548C\u547D\u4EE4\u4E3A\u5FC5\u586B\u3002"};function In(e,t){return t===void 0?e:e.replace(/\{(\w+)\}/g,(n,r)=>Object.prototype.hasOwnProperty.call(t,r)?String(t[r]):n)}var mt=(e,t)=>In(Ze[e]??e,t);function ft(e){if(e!==void 0)try{let t=e.bind(Me);if(typeof t=="function")return t}catch{}return mt}function vt(e,t=mt){return e===void 0?t:(n,r)=>{let o;try{o=e(n,r)}catch{o=void 0}return o===void 0||o.length===0||o===n?t(n,r):o}}var de=require("react");function Ve(e){return e instanceof Error?e.message:String(e)}var te=require("react");var bt="/home-hosted";var yt="default";function ee(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var wt=["block","warn","follow","reclaim","kill"];var Ie=["lifecycle","config","maintenance"];var Bn="/api";function le(e,t,n){return{ok:!1,error:n===void 0?{code:e,message:t}:{code:e,message:t,detail:n}}}function Fn(e){if(!ee(e))return le("bad-response","The panel returned a non-object response");if(typeof e.v=="number"&&e.v!==1)return le("version-mismatch",`Response protocol v${e.v} does not match the expected v${1}`);let t=e.result;if(!ee(t))return le("bad-response","The panel returned no result");if(t.ok===!0)return"value"in t?{ok:!0,value:t.value}:le("bad-response","A successful response carried no value");if(t.ok===!1){let n=t.error;return ee(n)&&typeof n.message=="string"?le(typeof n.code=="string"?n.code:"error",n.message,n.detail):le("error","The panel reported a failure without a message")}return le("bad-response","The panel returned an unrecognised result")}async function x(e,t,n={}){let r=n.fetch??globalThis.fetch;if(typeof r!="function")return le("no-fetch","No fetch implementation is available");let o={v:1,endpoint:e,payload:t},a;try{a=await r(`${Bn}${bt}`,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(o)})}catch(l){return le("network",Ve(l))}if(!a.ok){let l=a.statusText.length>0?` ${a.statusText}`:"";return le("http",`HTTP ${a.status}${l}`)}let s;try{s=await a.json()}catch{return le("bad-json","The panel returned invalid JSON")}return Fn(s)}function St(e,t={}){return x("settings.update",{patch:e},t)}var Ln=5e3;function kt(e=Ln){let[t,n]=(0,te.useState)(null),[r,o]=(0,te.useState)(null),[a,s]=(0,te.useState)(!0),l=(0,te.useRef)(0),d=(0,te.useRef)(!1),p=(0,te.useCallback)(async(u=!1)=>{let m=++l.current;d.current=!0;let v=await x("status",u?{refresh:!0}:{});m===l.current&&(d.current=!1,v.ok?(n(v.value),o(null)):o(v.error),s(!1))},[]);return(0,te.useEffect)(()=>{p();let u=()=>{!d.current&&document.visibilityState!=="hidden"&&p()},m=setInterval(u,e);return document.addEventListener("visibilitychange",u),()=>{l.current++,document.removeEventListener("visibilitychange",u),clearInterval(m)}},[p,e]),{data:t,error:r,loading:a,refresh:p}}function xt(e,t){let[n,r]=(0,te.useState)(null);(0,te.useEffect)(()=>{if(e===null)return;let a=!0;return x("servers.list",{workspace:e}).then(s=>{a&&r({workspace:e,result:s})}),()=>{a=!1}},[e,t]);let o=n?.workspace===e?n.result:null;return{servers:o?.ok?o.value:[],serversError:o?.ok===!1?o.error:null,loadingServers:e!==null&&o===null}}var K=require("react");function B(e){if(e==null)return"\u2014";let t=String(e);return t.length>0?t:"\u2014"}function Pt(e){return e.length>0?e.map(On).join(", "):"\u2014"}function On(e){let t=e.replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").trim().toLowerCase();return t.length===0?e:t.charAt(0).toUpperCase()+t.slice(1)}var Qe={lifecycle:"agentClassLifecycle",config:"agentClassConfig",maintenance:"agentClassMaintenance"},Ct={lifecycle:"agentClassDescLifecycle",config:"agentClassDescConfig",maintenance:"agentClassDescMaintenance"},Tt={api:"writeViaApi",file:"writeViaFile",none:"writeViaNone"},Nt={enrolled:"tokenEnrolled",present:"tokenPresent",absent:"tokenAbsent",stale:"tokenStale",unknown:"tokenUnknown"},_e={"not-installed":"bootStateNotInstalled","installed-disabled":"bootStateInstalledDisabled","enabled-running":"bootStateEnabledRunning","enabled-failing":"bootStateEnabledFailing",unsupported:"bootStateUnsupported"},Et={config:"panelCliConfig",dependency:"panelCliDependency",path:"panelCliPathSource",none:"panelCliMissing"};function We(e,t=52){if(e.length<=t)return e;let n=e.includes("\\")?"\\":"/",r=e.split(/[\\/]/).filter(l=>l.length>0);if(r.length<4)return e;let o=/^[A-Za-z]:$/.test(r[0]??"")?3:2;if(r.length<=o)return e;let s=`${/^[\\/]/.test(e)?n:""}${r.slice(0,o).join(n)}${n}\u2026${n}${r.slice(-2).join(n)}`;return s.length<e.length?s:e}function Rt(e){let t=n=>e.source===n&&e.path!==null?{source:n,path:e.path,version:e.version}:null;return{dependency:e.dependency??t("dependency"),global:e.global??t("path")}}var Ht=require("react");async function At(e){try{if(typeof navigator<"u"&&navigator.clipboard!==void 0)return await navigator.clipboard.writeText(e),!0}catch{}return!1}var h=require("react/jsx-runtime");function Dn(...e){return e.filter(t=>typeof t=="string"&&t.length>0).join(" ")}function ge({icon:e,title:t,action:n,children:r}){return(0,h.jsxs)("section",{className:"hh-section",children:[(0,h.jsxs)("header",{className:"hh-section-head",children:[e===void 0?null:(0,h.jsx)("span",{className:"hh-section-icon",children:e}),(0,h.jsx)("h3",{className:"hh-section-title",children:t}),(0,h.jsx)("span",{className:"hh-section-rule","aria-hidden":"true"}),n===void 0?null:(0,h.jsx)("span",{className:"hh-section-action",children:n})]}),(0,h.jsx)("div",{className:"hh-section-body",children:r})]})}function Te({title:e,note:t,action:n,children:r}){return(0,h.jsxs)("div",{className:"hh-subsection",children:[(0,h.jsxs)("div",{className:"hh-subsection-head",children:[(0,h.jsx)("h4",{style:{margin:0,font:"inherit"},children:e}),n]}),t===void 0||t.length===0?null:(0,h.jsx)("p",{className:"hh-subsection-note",children:t}),r]})}function N({label:e,children:t}){return(0,h.jsxs)("div",{className:"hh-spec",children:[(0,h.jsx)("span",{className:"hh-spec-label",children:e}),(0,h.jsx)("span",{className:"hh-spec-value",children:t})]})}function ne({children:e}){return(0,h.jsx)("code",{className:"hh-code",children:e})}function f({children:e}){return typeof e=="string"&&e.length===0?null:(0,h.jsx)("p",{className:"hh-hint",children:e})}function z({tone:e,children:t}){return(0,h.jsx)("span",{className:"hh-chip","data-tone":e??"idle",children:t})}function me({href:e,children:t}){return(0,h.jsxs)("a",{className:"hh-link",href:e,target:"_blank",rel:"noreferrer noopener",children:[t??e,(0,h.jsx)("span",{className:"hh-link-icon","aria-hidden":"true",children:(0,h.jsx)(ht,{size:11})})]})}function oe({label:e,open:t=!1,children:n}){return(0,h.jsxs)("details",{className:"hh-details",open:t||void 0,children:[(0,h.jsxs)("summary",{className:"hh-summary",children:[(0,h.jsx)("span",{className:"hh-chevron","aria-hidden":"true",children:(0,h.jsx)(pt,{size:12})}),e]}),(0,h.jsx)("div",{className:"hh-details-body",children:n})]})}function F({tone:e="bad",icon:t=!0,title:n,children:r}){return(0,h.jsxs)("div",{className:"hh-note","data-tone":e,role:e==="bad"?"alert":"note",children:[t?(0,h.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,h.jsx)(ke,{size:13})}):null,(0,h.jsxs)("div",{className:"hh-note-body",children:[n===void 0?null:(0,h.jsx)("span",{className:"hh-note-title",children:n}),typeof r=="string"?(0,h.jsx)("p",{children:r}):r]})]})}function It({title:e,output:t}){return(0,h.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,h.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,h.jsx)(ke,{size:13})}),(0,h.jsxs)("div",{className:"hh-note-body",children:[(0,h.jsx)("strong",{children:e}),(0,h.jsx)("pre",{className:"hh-output",children:Mn(t)})]})]})}function Mn(e){let t="";for(let n=0;n<e.length;n++){let r=e[n];if(r!=="\x1B"){t+=r;continue}let o=e[n+1];if(o==="[")for(n+=2;n<e.length&&!(e.charCodeAt(n)>=64&&e.charCodeAt(n)<=126);)n++;else if(o==="]"){for(n+=2;n<e.length&&e[n]!=="\x07"&&!(e[n]==="\x1B"&&e[n+1]==="\\");)n++;e[n]==="\x1B"&&n++}else n++}return t}function Ue({title:e,detail:t}){return(0,h.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,h.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,h.jsx)(ke,{size:13})}),(0,h.jsxs)("div",{className:"hh-note-body",children:[(0,h.jsx)("strong",{children:e}),t.length>0?(0,h.jsx)("p",{children:t}):null]})]})}function Be({error:e,title:t}){return e===null?null:(0,h.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,h.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,h.jsx)(ke,{size:13})}),(0,h.jsxs)("div",{className:"hh-note-body",children:[(0,h.jsx)("strong",{children:t}),(0,h.jsxs)("p",{children:[(0,h.jsx)("code",{children:e.code})," \u2014 ",e.message]})]})]})}function Vn(){return(0,h.jsx)("span",{className:"hh-spinner","aria-hidden":"true"})}function b({children:e,onClick:t,disabled:n,busy:r,variant:o="default",icon:a,title:s}){let l=n===!0||r===!0;return(0,h.jsxs)("button",{type:"button",className:Dn("hh-btn",o!=="default"&&`hh-btn-${o}`),onClick:t,disabled:l,title:s,children:[r===!0?(0,h.jsx)(Vn,{}):a,e]})}function fe({label:e,checked:t,disabled:n,onChange:r}){return(0,h.jsxs)("button",{type:"button",role:"switch",className:"hh-switch","aria-checked":t,disabled:n,onClick:()=>r(!t),children:[(0,h.jsx)("span",{className:"hh-switch-track","aria-hidden":"true",children:(0,h.jsx)("span",{className:"hh-switch-knob"})}),(0,h.jsx)("span",{className:"hh-check-label",children:e})]})}function Bt({label:e,checked:t,disabled:n,onChange:r}){return(0,h.jsxs)("label",{className:"hh-check",children:[(0,h.jsx)("input",{type:"checkbox",checked:t,disabled:n,onChange:o=>r(o.target.checked)}),(0,h.jsx)("span",{className:"hh-check-label",children:e})]})}function ve({value:e,options:t,disabled:n,label:r,onChange:o}){return(0,h.jsx)("select",{className:"hh-select",value:e,disabled:n,"aria-label":r,onChange:a=>o(a.target.value),children:t.map(a=>(0,h.jsx)("option",{value:a.value,children:a.label},a.value))})}function Fe({label:e,meta:t,path:n,hint:r,checked:o,disabled:a,onChange:s}){return(0,h.jsxs)("label",{className:"hh-choice-option","data-disabled":a===!0,children:[(0,h.jsx)("input",{type:"radio",checked:o,disabled:a,onChange:()=>s()}),(0,h.jsxs)("span",{className:"hh-choice-label",children:[(0,h.jsx)("span",{children:e}),r]}),t===void 0?null:(0,h.jsx)("span",{className:"hh-choice-meta",children:t}),n===void 0?null:(0,h.jsx)("span",{className:"hh-choice-path",title:n,children:We(n)})]})}function $e({children:e}){return(0,h.jsxs)(z,{tone:"accent",children:[(0,h.jsx)(ut,{size:10}),e]})}function xe({text:e,copyLabel:t,copiedLabel:n}){let[r,o]=(0,Ht.useState)(!1);return(0,h.jsxs)("div",{className:"hh-code-box",children:[(0,h.jsx)("textarea",{className:"hh-code-text",readOnly:!0,value:e,rows:Math.min(e.split(`
`).length,4)}),(0,h.jsx)("div",{className:"hh-btn-row",children:(0,h.jsx)(b,{variant:"ghost",onClick:()=>{At(e).then(o)},children:r?n:t})})]})}var i=require("react/jsx-runtime"),_n={absent:"panelTokenWarnAbsent",present:"panelTokenWarnPresent",stale:"panelTokenWarnStale"};function Wn(e){if(e.token!=="enrolled")return e.token!=="unknown"?_n[e.token]:e.url===null?void 0:"panelTokenWarnUnreachable"}function Un(e,t){if(!e.ok)return t("panelTokenRegenerateFailed",{message:e.error.message});let n=e.value?.panel;return n!==void 0&&n.detail.length>0?n.detail:t("panelTokenRegenerated")}var $n=new Set(["network","no-fetch","client"]);function jn(e,t){return e.ok?e.value?.detail||t("panelStopped"):$n.has(e.error.code)?t("panelStopping"):t("panelStopFailed",{message:e.error.message})}function zn(e){let t=/(?:control )?port (\d{1,5}) is already in use/i.exec(e);if(t===null)return null;let n=Number(t[1]);return n>=1&&n<=65535?n:null}function Ft(e,t,n){let r=n==="start"?"panelStartFailed":"panelReplaceFailed";if(!e.ok)return t(r,{message:e.error.message});let o=e.value;return o?.ok===!1?t(r,{message:o.detail??""}):o?.detail&&o.detail.length>0?o.detail:null}function Gn({value:e,current:t,label:n,hint:r,applyLabel:o,disabled:a,onChange:s}){let[l,d]=(0,K.useState)(e??"");(0,K.useEffect)(()=>{d(e??"")},[e]);let p=l.trim()===""?null:l.trim(),u=()=>{p!==e&&s(p)};return(0,i.jsxs)("div",{className:"hh-field-block",children:[(0,i.jsxs)("div",{className:"hh-field hh-field-home",children:[(0,i.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-home",children:n}),(0,i.jsx)("input",{id:"hh-panel-home",className:"hh-input",type:"text",spellCheck:!1,value:l,placeholder:t,disabled:a,onChange:m=>d(m.target.value),onKeyDown:m=>{m.key==="Enter"&&u()}}),(0,i.jsx)(b,{disabled:a||p===e,onClick:u,children:o})]}),(0,i.jsx)(f,{children:r})]})}function Kn({value:e,label:t,hint:n,invalidLabel:r,placeholder:o,disabled:a,onChange:s}){let[l,d]=(0,K.useState)(e===null?"":String(e));(0,K.useEffect)(()=>{d(e===null?"":String(e))},[e]);let p=l.trim()===""?null:Number(l),u=p!==null&&(!Number.isInteger(p)||p<1||p>65535),m=()=>{if(u){d(e===null?"":String(e));return}p!==e&&s(p)};return(0,i.jsxs)("div",{className:"hh-field-block",children:[(0,i.jsxs)("div",{className:"hh-field",children:[(0,i.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-port",children:t}),(0,i.jsx)("input",{id:"hh-panel-port",className:"hh-input",type:"number",value:l,placeholder:o,disabled:a,onChange:v=>d(v.target.value),onBlur:m,onKeyDown:v=>{v.key==="Enter"&&m()}})]}),(0,i.jsx)(f,{children:u?r:n})]})}function Lt({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.panel,l=t.cli,d=t.instances??[],p=l?.prefer??t.settings.cli?.prefer??"pinned",[u,m]=(0,K.useState)(!1),[v,L]=(0,K.useState)(null),[y,E]=(0,K.useState)(null),[U,$]=(0,K.useState)(!1),[k,O]=(0,K.useState)(null),[Y,A]=(0,K.useState)(null),[D,Z]=(0,K.useState)(null),[he,M]=(0,K.useState)(!1),[j,X]=(0,K.useState)(null),I=Wn(s),se=l?.version??null,ie=se!==null&&s.version!==null,be=s.reachable&&ie&&se!==s.version,{dependency:ue,global:g}=l===void 0?{dependency:null,global:null}:Rt(l),H=l===void 0?[]:[`pnpm add -g home-hosted@${l.expectedRange}`,`npm install -g home-hosted@${l.expectedRange}`],Q=w=>{r(R=>({...R,cli:{...R.cli,prefer:w}}))},ce=async()=>{let w=await n("cli.installGlobal",()=>x("cli.installGlobal",{}));if(!w.ok){L(e("panelInstallFailed",{message:w.error.message}));return}let R=w.value;R?.ok===!1?L(R.output&&R.output.length>0?R.output:e("panelInstallFailed",{message:R.detail??""})):L(typeof R?.output=="string"?R.output:null)},Re=async()=>{E(Un(await n("panel.reclaimToken",()=>x("panel.reclaimToken",{})),e))},Ae=async()=>{let w=await n("panel.resetPassword",()=>x("panel.resetPassword",{}));if(!w.ok){X(null),A(w.error.message);return}let R=w.value;X(typeof R?.password=="string"?R.password:null),A(null)},He=async w=>{let R=w===null?null:zn(w);if(R===null){Z(null);return}let at=await n("panel.portHolders",()=>x("panel.portHolders",{port:R}));if(!at.ok){Z(null);return}let st=at.value;Z({port:st.port,holders:st.holders})},Ke=async()=>{if(D===null)return;M(!1);let w=await n("panel.claimPort",()=>x("panel.claimPort",{port:D.port}));if(!w.ok){A(w.error.message);return}let R=w.value;if(R?.ok===!1){A(R.detail??"");return}Z(null),await Ye()},Ye=async()=>{M(!1);let w=Ft(await n("panel.start",()=>x("panel.start",{})),e,"start");A(w),await He(w)},Pn=async()=>{m(!1),A(Ft(await n("panel.takeover",()=>x("panel.takeover",{})),e,"replace"))},Cn=async()=>{$(!1),O(e("panelStopping")),O(jn(await n("panel.stop",()=>x("panel.stop",{})),e))};return(0,i.jsxs)(ge,{icon:(0,i.jsx)(it,{}),title:e("panelTitle"),children:[I===void 0?null:(0,i.jsxs)(F,{tone:"warn",title:e("panelTokenWarningTitle"),children:[(0,i.jsx)("p",{children:e(I)}),s.sharedScopes===void 0?null:(0,i.jsx)("p",{children:e("panelTokenScopes",{scopes:s.sharedScopes.join(", ")})}),s.reachable||s.token==="unknown"?null:(0,i.jsx)("p",{children:e("panelTokenWarnPanelDown")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.reclaimToken",onClick:()=>{Re()},children:e("panelTokenRegenerate")})})]}),y===null?null:(0,i.jsx)(f,{children:y}),j===null?null:(0,i.jsxs)(F,{tone:"warn",title:e("panelPasswordResetTitle"),children:[(0,i.jsx)("p",{children:e("panelPasswordResetBody")}),(0,i.jsx)(xe,{text:j,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelPasswordResetOnce")})]}),s.firstRunPassword===void 0?null:(0,i.jsx)(F,{tone:"warn",title:e("panelFirstRunPasswordTitle"),children:s.firstRunPassword.state==="recorded"?(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordBody")}),(0,i.jsx)(N,{label:e("panelFirstRunPasswordAccount"),children:(0,i.jsx)(ne,{children:s.firstRunPassword.account})}),(0,i.jsx)(xe,{text:s.firstRunPassword.password,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelFirstRunPasswordChange",{account:s.firstRunPassword.account})})]}):(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordLost")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.resetPassword",onClick:()=>{Ae()},children:e("panelPasswordReset")})})]})}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsxs)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("panelCopy"),children:[(0,i.jsx)(Fe,{label:e("optionsPreferPinned"),hint:(0,i.jsx)($e,{children:e("optionsRecommended")}),meta:ue===null?void 0:B(ue.version),path:ue?.path??void 0,checked:p==="pinned",disabled:ue===null||o==="settings",onChange:()=>Q("pinned")}),(0,i.jsx)(Fe,{label:e("optionsPreferGlobal"),meta:g===null?void 0:B(g.version),path:g?.path??void 0,checked:p==="global",disabled:g===null||o==="settings",onChange:()=>Q("global")})]}),(0,i.jsx)(f,{children:e("panelCopyHint")}),l.source==="config"?(0,i.jsx)(f,{children:e("optionsConfigOverride")}):null,l.source==="path"&&p!=="global"?(0,i.jsx)(f,{children:e("panelCliNotPinned",{range:l.expectedRange})}):null,l.supported?null:(0,i.jsx)(F,{tone:"warn",children:e("panelCliUnsupported")}),l.launcherPath!=null&&l.launcherVersion==null?(0,i.jsx)(F,{tone:"warn",children:e("panelCliLauncherFailed")}):null]}),d.length<=1?null:(0,i.jsxs)(oe,{label:e("panelInstances",{count:d.length}),open:a==="detailed",children:[d.map(w=>(0,i.jsxs)(N,{label:w.managed?e("panelInstanceManaged"):e("panelInstanceOther"),children:[(0,i.jsx)(ne,{children:w.home}),w.url===null?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",(0,i.jsx)(me,{href:w.url,children:w.url})]}),` \xB7 ${w.running?e("stateAnswering"):e("stateNotAnswering")}`,w.version===null?null:` \xB7 ${w.version}`,w.hosting?` \xB7 ${e("panelInstanceHosts")}`:null]},w.home)),(0,i.jsx)(f,{children:e("panelInstancesHint")})]}),be?(0,i.jsx)(f,{children:e("panelOutdated")}):null,(0,i.jsxs)("div",{className:"hh-btn-row",children:[s.reachable?null:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.start",onClick:()=>{Ye()},children:e("panelStart")}),s.reachable?(0,i.jsx)(b,{variant:"danger",disabled:o!==null,onClick:()=>$(!0),children:e("panelStop")}):null,be&&!u?(0,i.jsx)(b,{variant:"primary",onClick:()=>m(!0),children:e("panelReplace",{copy:e(p==="global"?"panelCopyGlobal":"panelCopyPinned")})}):null]}),k===null?null:(0,i.jsx)(f,{children:k}),Y===null?null:(0,i.jsx)(It,{title:e("panelActionOutput"),output:Y}),D===null?null:(0,i.jsxs)("div",{className:"hh-note","data-tone":"warn",role:"note",children:[(0,i.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,i.jsx)(ke,{size:13})}),(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortConflictTitle",{port:String(D.port)})}),D.holders.length===0?(0,i.jsx)("p",{children:e("panelPortConflictGone")}):(0,i.jsx)("ul",{className:"hh-holder-list",children:D.holders.map(w=>(0,i.jsxs)("li",{children:[(0,i.jsx)(ne,{children:w.name??`pid ${String(w.pid)}`}),(0,i.jsx)("span",{className:"hh-item-meta",children:`pid ${String(w.pid)}`}),w.protected===!0?(0,i.jsx)(z,{tone:"warn",children:e("panelPortConflictProtected")}):null]},w.pid))}),D.holders.length===0||D.holders.some(w=>w.protected!==!0)?he?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelPortClaimTitle",{port:String(D.port)}),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortClaimTitle",{port:String(D.port)})}),(0,i.jsx)("p",{children:e("panelPortClaimBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>M(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.claimPort",onClick:()=>{Ke()},children:e("confirmClaimPort")})]})]})}):(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>{Ye()},children:e("retry")}),(0,i.jsx)(b,{variant:"danger",onClick:()=>M(!0),children:e("panelPortClaim",{port:String(D.port)})})]}):null]})]}),U?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelStopTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelStopTitle")}),(0,i.jsx)("p",{children:e("panelStopBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>$(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.stop",onClick:()=>{Cn()},children:e("confirmStop")})]})]})}):null,be&&u?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelTakeoverTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelTakeoverTitle")}),(0,i.jsx)("p",{children:e("panelTakeoverBody",{id:t.defaultEntryId??"dsh"})}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>m(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.takeover",onClick:()=>{Pn()},children:e("confirmReplace")})]})]})}):null,l!==void 0&&g===null?(0,i.jsxs)(oe,{label:e("optionsInstallLabel"),open:a==="detailed",children:[(0,i.jsx)(f,{children:e("optionsInstallHint")}),(0,i.jsx)(xe,{text:H.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("div",{className:"hh-btn-row",children:(0,i.jsx)(b,{busy:o==="cli.installGlobal",onClick:()=>{ce()},children:e("optionsInstall")})}),v===null?null:(0,i.jsx)("pre",{className:"hh-output",children:v})]}):null,(0,i.jsxs)(oe,{label:e("details"),open:a==="detailed",children:[(0,i.jsx)(Kn,{value:t.settings.panel?.port??null,label:e("panelPort"),hint:s.reachable?e("panelPortHint"):e("panelPortFree"),invalidLabel:e("panelPortInvalid"),placeholder:s.configPort==null?void 0:String(s.configPort),disabled:s.reachable||o!==null,onChange:w=>r(R=>({...R,panel:{...R.panel,port:w}}))}),(0,i.jsx)(Gn,{value:t.settings.panel?.home??null,current:t.panelRoot??"",label:e("panelHomeField"),hint:t.panelRootSource==="env"?e("panelHomeEnv"):e("panelHomeHint"),applyLabel:e("panelHomeApply"),disabled:t.panelRootSource==="env"||o!==null,onChange:w=>r(R=>({...R,panel:{...R.panel,home:w}}))}),t.panelRootSource!=="legacy"?null:(0,i.jsx)(f,{children:e("panelRootLegacy")}),(0,i.jsxs)(N,{label:e("panelHome"),children:[(0,i.jsx)(ne,{children:s.home}),t.bootUnitName===void 0?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",t.bootUnitName]})]}),(0,i.jsx)(N,{label:e("panelUrl"),children:s.url===null?B(s.url):(0,i.jsx)(me,{href:s.url,children:s.url})}),(0,i.jsx)(N,{label:e("panelVersion"),children:B(s.version)}),(0,i.jsx)(N,{label:e("panelPid"),children:B(s.pid)}),(0,i.jsx)(N,{label:e("panelWriteVia"),children:e(Tt[s.writeVia]??"writeViaNone")}),(0,i.jsx)(N,{label:e("panelToken"),children:e(Nt[s.token]??"tokenUnknown")}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(N,{label:e("panelCliSource"),children:`${e(Et[l.source]??"panelCliMissing")} \xB7 ${B(l.version)}`}),(0,i.jsx)(N,{label:e("panelCliPath"),children:(0,i.jsx)(ne,{children:B(l.path)})}),l.detail.length>0?(0,i.jsx)(f,{children:l.detail}):null]}),s.detail.length>0?(0,i.jsx)(f,{children:s.detail}):null]})]})}function Ot(e){return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}function Dt(e){if(typeof e!="object"||e===null)return null;let t=e.result;if(typeof t!="object"||t===null)return null;let{ok:n,detail:r,commands:o}=t;return n!==!1?null:{detail:typeof r=="string"?r:"",commands:Ot(o)}}function Mt(e){return ee(e)?{ok:e.ok===!0,action:e.action==="uninstall"?"uninstall":"install",detail:typeof e.detail=="string"?e.detail:"",commands:Ot(e.commands),mechanism:e.mechanism??null}:null}var Yn=["enabled-running","enabled-failing","installed-disabled"];function Pe(e,t){return t==="auto"?"auto":e.length===0||e.some(n=>n.mechanism===t)?t:"auto"}function Vt(e,t){let n=e.filter(s=>s.available).map(s=>s.mechanism),r=n.filter(s=>s!=="unsupported"),o=["auto",...r.length>0?r:n],a=Pe(e,t);return a!=="auto"&&!o.includes(a)&&o.push(a),o}function _t(e,t){return e!==null&&e!==t}function qn(e,t){return e===null||e.ok?!1:e.action==="install"?Yn.includes(t):t==="not-installed"}function Wt(e,t,n,r,o){if(e!==null&&e.state===n&&e.mechanism===r)return e;let a=r??(o==="auto"?null:o);return t!==null&&t.mechanism!==a||qn(t,n)?null:t}function Jn(e,t){if(Object.is(e,t))return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}function Ut(e,t){let n={};for(let r of Object.keys(t)){let o=e[r],a=t[r];if(ee(o)&&ee(a)){let s=Ut(o,a);Object.keys(s).length>0&&(n[r]=s)}else Jn(o,a)||(n[r]=a)}return n}function $t(e,t){return Ut(e,t)}function jt(e,t,n){let r=new Set(e);return n?r.add(t):r.delete(t),Ie.filter(o=>r.has(o))}var V=require("react/jsx-runtime");function zt({t:e,status:t,updateSettings:n,busy:r,uiStyle:o}){let a=t.settings.agentTools,s=a.autoApprove??[],l=(d,p)=>{n(u=>({...u,agentTools:{...u.agentTools,autoApprove:jt(u.agentTools.autoApprove??[],d,p)}}))};return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(fe,{label:e("agentMaster"),checked:a.enabled,disabled:r==="settings",onChange:d=>n(p=>({...p,agentTools:{...p.agentTools,enabled:d}}))}),(0,V.jsxs)("div",{className:"hh-field-block",children:[(0,V.jsx)(fe,{label:e("instancesNoticeLabel"),checked:t.settings.instancesNotice!==!1,disabled:r==="settings",onChange:d=>n(p=>({...p,instancesNotice:d}))}),(0,V.jsx)(f,{children:e("instancesNoticeHint")})]}),(0,V.jsx)(f,{children:e("agentApproval")}),o==="detailed"?(0,V.jsx)("div",{className:"hh-tool-cards",children:Ie.map(d=>(0,V.jsxs)("label",{className:"hh-tool-card",children:[(0,V.jsx)("input",{type:"checkbox",checked:s.includes(d),disabled:!a.enabled||r==="settings",onChange:p=>l(d,p.target.checked)}),(0,V.jsxs)("span",{className:"hh-tool-card-body",children:[(0,V.jsx)("span",{className:"hh-tool-card-head",children:(0,V.jsx)("span",{className:"hh-tool-card-name",children:e(Qe[d])})}),(0,V.jsx)("span",{className:"hh-tool-card-desc",children:e(Ct[d])})]})]},d))}):(0,V.jsx)("div",{className:"hh-tools",children:Ie.map(d=>(0,V.jsx)(Bt,{label:(0,V.jsx)("span",{className:"hh-check-text",children:e(Qe[d])}),checked:s.includes(d),disabled:!a.enabled||r==="settings",onChange:p=>l(d,p)},d))})]})}var Gt=require("react");var P=require("react/jsx-runtime");function Kt(e,t){let n=e.boot.candidates??[];return Vt(n,e.settings.autostart.mechanism).map(r=>({value:r,label:r==="auto"?t("bootMechanismAuto"):r}))}function Yt({t:e,status:t,run:n,busy:r,uiStyle:o}){let a=t.boot,s=t.settings.autostart,l=a.candidates??[],d=Pe(l,s.mechanism),p=a.commands??[],[u,m]=(0,Gt.useState)(null),v=r==="boot.install"||r==="boot.uninstall",L=d!=="auto"&&_t(a.mechanism,d),y=j=>l.find(X=>X.mechanism===j)?.reason??null,E=typeof a.recommended=="string"&&a.recommended.length>0&&a.recommended!==a.mechanism?a.recommended:null,U=E===null?e("bootMechanismAutoHint"):`${e("bootMechanismAutoHint")} ${e("bootMechanismAutoPicks",{mechanism:E})}`,$=d==="auto"?U:y(d),k=a.mechanism===null?null:y(a.mechanism),O=a.mechanism!==null,Y=t.panel.reachable&&!L&&!O,A=t.panel.reachable&&L,D=j=>e(j==="install"?"bootActionInstall":"bootActionUninstall"),Z=async j=>{let X=await n(`boot.${j}`,async()=>j==="install"?x("boot.install",d==="auto"?{}:{mechanism:d}):x("boot.uninstall",{}));if(!X.ok){m(null);return}let I=Dt(X.value);m(I===null?null:{ok:!1,action:j,detail:I.detail,commands:I.commands,state:a.state,mechanism:a.mechanism})},he=Mt(s.lastAttempt),M=Wt(u,he,a.state,a.mechanism,d);return(0,P.jsxs)(P.Fragment,{children:[$!==null&&$.length>0?(0,P.jsx)(f,{children:$}):null,Y?(0,P.jsx)(f,{children:e("bootHandover")}):null,A?(0,P.jsx)(F,{tone:"warn",children:e("bootSwitchRetires")}):null,(0,P.jsxs)("div",{className:"hh-btn-row",children:[(0,P.jsx)(b,{variant:O?"default":"primary",disabled:v||r==="settings"||d==="unsupported"||O&&!L&&a.state==="enabled-running",busy:r==="boot.install",onClick:()=>{Z("install")},children:e(L?"bootSwitchMode":"bootEnabled")}),(0,P.jsx)(b,{disabled:!O||v,busy:r==="boot.uninstall",onClick:()=>{Z("uninstall")},children:e("bootUninstall")}),(0,P.jsx)(b,{variant:"ghost",busy:r==="boot.verify",onClick:()=>{n("boot.verify",()=>x("boot.verify",{}))},children:e("bootRecheck")})]}),s.enabled&&a.state==="not-installed"?(0,P.jsx)(F,{tone:"warn",children:e("bootRequestedNotInstalled")}):null,M!==null&&!M.ok?(0,P.jsxs)("div",{className:"hh-section-body",children:[(0,P.jsx)(Ue,{title:e("bootAttemptFailed",{action:D(M.action)}),detail:M.detail.length>0?M.detail:e("bootAttemptNoDetail")}),M.commands.length>0?(0,P.jsxs)(P.Fragment,{children:[(0,P.jsx)(f,{children:e("bootAttemptCommands")}),(0,P.jsx)(xe,{text:M.commands.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null]}):null,M!==null&&M.ok?(0,P.jsx)(f,{children:e("bootAttemptSucceeded",{action:D(M.action),detail:M.detail})}):null,p.length>0?(0,P.jsxs)(oe,{label:e("bootCommandsLabel"),open:o==="detailed",children:[(0,P.jsx)(f,{children:e("bootCommandsExplain")}),(0,P.jsx)(xe,{text:p.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null,(0,P.jsxs)(oe,{label:e("details"),open:o==="detailed",children:[(0,P.jsx)(N,{label:e("bootState"),children:e(_e[a.state]??"bootStateUnsupported")}),(0,P.jsx)(N,{label:e("bootBootCapable"),children:a.bootCapable?e("yes"):e("no")}),(0,P.jsx)(N,{label:e("bootPrivileged"),children:a.privileged?e("yes"):e("no")}),(0,P.jsx)(N,{label:e("bootUnitPath"),children:(0,P.jsx)(ne,{children:B(a.unitPath)})}),(0,P.jsx)(N,{label:e("bootMechanism"),children:B(a.mechanism)}),k===null?null:(0,P.jsx)(f,{children:k}),a.detail.length>0?(0,P.jsx)(f,{children:a.detail}):null]})]})}var je=require("react");var G=require("react/jsx-runtime"),Zn=new Set(["{displayHost}:{port}","localhost:{port}"]);function qt(e){let t=e.split(".");return t.length===4&&t.every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<=255)&&Number(t[0])>0&&Number(t[0])<224}function Xn(e){let[t,n,...r]=e.split(":");return!t||t.length>253||r.length||n!==void 0&&(!/^[1-9]\d{0,4}$/.test(n)||Number(n)>65535)?!1:/^[\d.]+$/.test(t)?qt(t):t.split(".").every(o=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(o))}function Jt(e){let t=[],n=[],r=o=>{Zn.has(o)?n.push("--trusted-host",o):t.push(o)};for(let o=0;o<e.length;o++){let a=e[o];if(a==="--"){n.push(...e.slice(o));break}if(a==="--trusted-host")for(;e[o+1]&&!e[o+1].startsWith("-");)r(e[++o]);else a.startsWith("--trusted-host=")?r(a.slice(15)):n.push(a)}return{hosts:t,keep:n}}function Qn(e,t,n){let r={},o=e.args??[],a=Jt(o),s=JSON.stringify(n)!==JSON.stringify(a.hosts),l=[...s?a.keep:o],d=l.indexOf("--"),p=d<0?l.length:d,u=[];if(t!==(e.bind??"local")){r.bind=t;let m=!1;for(let v=0;v<p;v++)l[v]==="--host"?(l[++v]="{displayHost}",m=!0):l[v].startsWith("--host=")&&(l[v]="--host={displayHost}",m=!0);m||u.push("--host","{displayHost}")}if(s)for(let m of n)u.push("--trusted-host",m);return l.splice(p,0,...u),JSON.stringify(l)!==JSON.stringify(o)&&(r.args=l),r}function Zt({config:e,status:t,run:n,busy:r,t:o}){let a=e.bind??"local",[s,l]=(0,je.useState)(a==="local"||a==="lan"?a:"custom"),[d,p]=(0,je.useState)(s==="custom"?a:null),u=Jt(e.args??[]).hosts,[m,v]=(0,je.useState)(u.join(`
`)),L=s==="custom"?(d??"").trim():s,y=m!==u.join(`
`),E=y?[...new Set(m.split(/[\n,]/).map(A=>A.trim().toLowerCase()).filter(Boolean))]:u,U=s==="custom"&&!qt(L),$=y?E.find(A=>!Xn(A)):void 0,k=Qn(e,L,E),O=r!==null||!t.panel.reachable,Y=()=>n("dsh.network",()=>x("servers.update",{id:e.id,workspace:t.workspace,patch:k}));return(0,G.jsxs)(oe,{label:o("networkTitle"),children:[(0,G.jsxs)("div",{className:"hh-field-block",children:[(0,G.jsx)("span",{className:"hh-field-label",children:o("networkBind")}),(0,G.jsx)(ve,{label:o("networkBind"),disabled:O,value:s,onChange:A=>{A==="custom"&&d===null&&p(t.lanAddress??""),l(A)},options:[{value:"local",label:o("networkLocal")},{value:"lan",label:o("networkLan")},{value:"custom",label:o("networkCustom")}]}),s==="custom"&&(0,G.jsx)("input",{className:"hh-input","aria-label":o("networkCustom"),"aria-invalid":U,disabled:O,value:d??"",onChange:A=>p(A.target.value)}),U&&(0,G.jsx)(F,{tone:"warn",children:o("networkBadIp")})]}),(0,G.jsxs)("label",{className:"hh-field-block",children:[(0,G.jsx)("span",{className:"hh-field-label",children:o("networkHosts")}),(0,G.jsx)("textarea",{className:"hh-input",rows:3,spellCheck:!1,disabled:O,"aria-invalid":!!$,placeholder:`dsh.example.com
dsh.internal:8443`,value:m,onChange:A=>v(A.target.value)})]}),$&&(0,G.jsx)(F,{tone:"warn",children:o("networkBadHost",{host:$})}),(0,G.jsx)(f,{children:o("networkHint")}),(0,G.jsx)("div",{children:(0,G.jsx)(b,{busy:r==="dsh.network",disabled:O||U||!!$||!Object.keys(k).length,onClick:()=>{Y()},children:o("serversSave")})}),(0,G.jsx)(f,{children:o(t.panel.reachable?"networkRestart":"networkOffline")})]})}var _=require("react/jsx-runtime");function Xt(e){return e.defaultEntryId??"dsh"}function Qt({t:e,status:t,run:n,busy:r}){let o=(t.entries??[]).filter(m=>m.intent.id!==Xt(t)||t.settings.manageDsh&&t.surface!=="desktop"),a=t.settings.manageDsh===!0,s=t.boot.platform==="win32",l=t.surface==="desktop",d=Xt(t),p=o.find(m=>m.intent.id===d&&m.managed)?.live,u=m=>{if(m){let v={id:d,autostart:!0};n("entries.apply",()=>x("entries.apply",{intents:[v]}))}else n("entries.remove",()=>x("entries.remove",{id:d}))};return(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(fe,{label:e("entriesManage",{id:d}),checked:l?!1:a,disabled:r!==null||l,onChange:u}),l?(0,_.jsx)(F,{tone:"warn",children:e("entriesManageDesktop",{id:d})}):(0,_.jsx)(f,{children:e("entriesManageNote",{id:d})}),s&&a&&!l?(0,_.jsx)(F,{tone:"warn",children:e("entriesManageWinWarning",{id:d})}):null,o.length===0?null:(0,_.jsx)("div",{className:"hh-list",children:o.map(m=>{let v=m.live;return(0,_.jsxs)("div",{className:"hh-item",children:[(0,_.jsxs)("span",{className:"hh-item-main",children:[(0,_.jsx)("span",{className:"hh-item-name",children:m.intent.id}),(0,_.jsx)(z,{tone:m.exists?"ok":"bad",children:m.exists?e("entriesExists"):e("entriesMissing")}),(0,_.jsx)(z,{children:m.managed?e("entriesManaged"):e("entriesUnmanaged")}),m.drift.length>0?(0,_.jsx)(z,{tone:"warn",children:`${e("entriesDrift")} ${Pt(m.drift)}`}):null]}),(0,_.jsx)("span",{className:"hh-item-spacer"}),m.intent.id===d&&m.managed&&v?.status==="conflict"?(0,_.jsxs)(b,{disabled:r!==null,onClick:()=>{window.confirm(e("restartDshConfirm",{id:d}))&&n("servers.restart",()=>x("servers.restart",{id:d,workspace:t.workspace,handoff:!0}))},children:[e("serversRestart")," ",d]}):null,(0,_.jsx)("span",{className:"hh-item-meta",children:v===null?e("entriesNotRunning"):`${B(v.status)}${v.pid===null?"":` \xB7 pid ${v.pid}`}`})]},m.intent.id)})}),a&&!l&&p?.config&&(0,_.jsx)(Zt,{config:p.config,t:e,status:t,busy:r,run:n},JSON.stringify([t.workspace,d,p.config.bind,p.config.args]))]})}var Le=require("react");var q=require("react/jsx-runtime");function eo(e,t,n){return t.installed?t.installedVersion===null?e("skillsInstalled"):n!==null&&t.installedVersion!==n?e("skillsInstalledOther",{installed:t.installedVersion,version:n}):e("skillsInstalledVersion",{version:t.installedVersion}):e("skillsNotInstalled")}function en({t:e,status:t,run:n,busy:r,updateSettings:o}){let[a,s]=(0,Le.useState)(null),[l,d]=(0,Le.useState)(null);(0,Le.useEffect)(()=>{let y=!0;return s(null),d(null),x("skills.manage",{action:"status"}).then(E=>{y&&(E.ok?s(E.value):d(E.error.message))}).catch(E=>{y&&d(String(E))}),()=>{y=!1}},[t.settings.dshSkill,t.panelRoot]);let p=async y=>{let E=await n(`skills.${y}`,()=>x("skills.manage",{action:y}));E.ok?(s(E.value),d(null)):d(E.error.message)},u=a?.targets??[],v=u.filter(y=>y.id!=="dsh").some(y=>y.installed),L=r==="skills.install"||r==="skills.uninstall";return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(fe,{label:e("skillsDshLabel"),checked:t.settings.dshSkill!==!1,disabled:r!==null,onChange:y=>o(E=>({...E,dshSkill:y}))}),(0,q.jsx)(f,{children:e("skillsDshHint")}),a?.dshSkillError?(0,q.jsx)(f,{children:e("skillsDshFailed",{detail:a.dshSkillError})}):null,l===null?null:(0,q.jsx)(f,{children:l}),u.map(y=>(0,q.jsx)("div",{className:"hh-field-block",children:(0,q.jsx)(z,{tone:y.installed?"ok":"idle",children:`${y.root} \u2014 ${eo(e,y,a?.version??null)}`})},y.id)),(0,q.jsx)(f,{children:e("skillsOthersHint")}),(0,q.jsx)("div",{className:"hh-field-block",children:(0,q.jsx)(b,{variant:v?"default":"primary",busy:L,disabled:a===null,onClick:()=>{p(v?"uninstall":"install")},children:e(v?"skillsOthersRemove":"skillsOthersInstall")})})]})}var W=require("react/jsx-runtime");function tn({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.settings.autostart,l=Pe(t.boot.candidates??[],s.mechanism),d=o==="boot.install"||o==="boot.uninstall";return(0,W.jsxs)(ge,{icon:(0,W.jsx)(lt,{}),title:e("panelSettingsTitle"),children:[(0,W.jsx)(Te,{title:e("bootTitle"),note:e("bootSubsectionNote"),action:(0,W.jsx)(ve,{value:l,options:Kt(t,e),label:e("bootMechanism"),disabled:o==="settings"||d,onChange:p=>r(u=>({...u,autostart:{...u.autostart,mechanism:p}}))}),children:(0,W.jsx)(Yt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})}),(0,W.jsx)(Te,{title:e("entriesTitle"),note:e("entriesSubsectionNote",{id:t.defaultEntryId??"dsh"}),children:(0,W.jsx)(Qt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})})]})}function nn({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.settings;return(0,W.jsxs)(ge,{icon:(0,W.jsx)(dt,{}),title:e("pluginSettingsTitle"),children:[(0,W.jsxs)(Te,{title:e("pluginStartupTitle"),children:[(0,W.jsx)(fe,{label:e("pluginStartWithDsh"),checked:s.autostartWithDsh===!0,disabled:o==="settings",onChange:l=>r(d=>({...d,autostartWithDsh:l}))}),(0,W.jsx)(f,{children:e("pluginStartWithDshHint")}),(0,W.jsx)(f,{children:e("pluginStartWithDshVsBoot")}),t.startupStart===void 0||t.startupStart===null||t.startupStart.length===0?null:(0,W.jsx)(f,{children:e("pluginStartWithDshLast",{detail:t.startupStart})})]}),(0,W.jsx)(Te,{title:e("agentTitle"),children:(0,W.jsx)(zt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})}),(0,W.jsx)(Te,{title:e("skillsTitle"),children:(0,W.jsx)(en,{t:e,status:t,run:n,busy:o,updateSettings:r})})]})}var we=require("react");var on=require("react");var T=require("react/jsx-runtime");function et(e){return{id:e.id,label:e.label??"",command:e.command??"",args:(e.args??[]).join(`
`),cwd:e.cwd??"",port:e.port===null||e.port===void 0?"":String(e.port),autostart:e.autostart===void 0?"inherit":e.autostart?"on":"off",onPortConflict:e.onPortConflict??""}}function rn(e){return e.split(`
`).map(t=>t.trim()).filter(t=>t.length>0)}function tt(e){let t=e.trim();if(t.length===0)return null;let n=Number(t);return!Number.isInteger(n)||n<1||n>65535?"invalid":n}function an(e){return/^[a-z0-9][a-z0-9_-]*$/.test(e)}function to(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}function sn(e){let t=e.id.trim(),n=e.command.trim();if(!an(t)||n.length===0)return null;let r={id:t,command:n},o=e.label.trim();o.length>0&&(r.label=o);let a=rn(e.args);a.length>0&&(r.args=a);let s=e.cwd.trim();s.length>0&&(r.cwd=s);let l=tt(e.port);return l!=="invalid"&&l!==null&&(r.port=l),e.autostart==="on"&&(r.autostart=!0),e.onPortConflict!==""&&(r.onPortConflict=e.onPortConflict),r}function ln(e,t){let n={},r=t.label.trim();r!==(e.label??"")&&(n.label=r.length>0?r:null);let o=t.command.trim();o.length>0&&o!==(e.command??"")&&(n.command=o);let a=rn(t.args);to(a,e.args??[])||(n.args=a);let s=t.cwd.trim();s.length>0&&s!==(e.cwd??"")&&(n.cwd=s);let l=tt(t.port);if(l!=="invalid"&&l!==(e.port??null)&&(n.port=l),t.autostart!=="inherit"){let d=t.autostart==="on";e.autostart!==d&&(n.autostart=d)}return t.onPortConflict!==""&&t.onPortConflict!==e.onPortConflict&&(n.onPortConflict=t.onPortConflict),Object.keys(n).length>0?n:null}function ye({label:e,hint:t,children:n}){return(0,T.jsxs)("div",{className:"hh-field-block",children:[(0,T.jsxs)("div",{className:"hh-field",children:[(0,T.jsx)("span",{className:"hh-field-label",children:e}),n]}),t===void 0?null:(0,T.jsx)(f,{children:t})]})}function nt({t:e,title:t,initial:n,submitLabel:r,busy:o,lockId:a,onSubmit:s,onCancel:l}){let[d,p]=(0,on.useState)(n),u=(k,O)=>p(Y=>({...Y,[k]:O})),m=d.id.trim(),v=!a&&m.length>0&&!an(m),L=tt(d.port),y=!a&&m.length===0,E=d.command.trim().length===0,U=o||y||E||v||L==="invalid",$=e(y||E?"fieldRequired":v?"fieldIdInvalid":"fieldPortInvalid");return(0,T.jsx)("div",{className:"hh-note",role:"group","aria-label":t,children:(0,T.jsxs)("div",{className:"hh-note-body",children:[(0,T.jsx)("strong",{children:t}),(0,T.jsx)(ye,{label:e("fieldId"),hint:e("fieldIdHint"),children:(0,T.jsx)("input",{className:"hh-input",value:d.id,readOnly:a,disabled:o,onChange:k=>u("id",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldCommand"),children:(0,T.jsx)("input",{className:"hh-input",value:d.command,disabled:o,onChange:k=>u("command",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldArgs"),hint:e("fieldArgsHint"),children:(0,T.jsx)("textarea",{className:"hh-input",rows:3,value:d.args,disabled:o,onChange:k=>u("args",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldCwd"),children:(0,T.jsx)("input",{className:"hh-input",value:d.cwd,disabled:o,onChange:k=>u("cwd",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldLabel"),children:(0,T.jsx)("input",{className:"hh-input",value:d.label,disabled:o,onChange:k=>u("label",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldPort"),hint:e("fieldPortHint"),children:(0,T.jsx)("input",{className:"hh-input",type:"number",value:d.port,placeholder:"\u2014",disabled:o,onChange:k=>u("port",k.target.value)})}),(0,T.jsx)(ye,{label:e("fieldAutostart"),children:(0,T.jsx)(ve,{value:d.autostart,label:e("fieldAutostart"),disabled:o,options:[{value:"inherit",label:e("fieldInherit")},{value:"on",label:e("yes")},{value:"off",label:e("no")}],onChange:k=>u("autostart",k)})}),(0,T.jsx)(ye,{label:e("fieldOnPortConflict"),children:(0,T.jsx)(ve,{value:d.onPortConflict,label:e("fieldOnPortConflict"),disabled:o,options:[{value:"",label:e("fieldInherit")},...wt.map(k=>({value:k,label:k}))],onChange:k=>u("onPortConflict",k)})}),(0,T.jsx)(f,{children:e("serversEditorHint")}),U&&!o?(0,T.jsx)(f,{children:$}):null,(0,T.jsxs)("div",{className:"hh-btn-row",children:[(0,T.jsx)(b,{variant:"primary",busy:o,disabled:U,onClick:()=>s(d),children:r}),(0,T.jsx)(b,{variant:"ghost",disabled:o,onClick:l,children:e("confirmCancel")})]})]})})}var no=5e3;function Ne(e,t){let n=e[t];return typeof n=="number"&&Number.isFinite(n)?n:null}function dn(e,t){let n=e[t];return typeof n=="string"&&n.length>0?n:null}function cn(e){let t=e/1e3;return`${Number.isInteger(t)?t:t.toFixed(1)}s`}function pn(e,t,n){if(!ee(e))return"\u2014";if(e.enabled!==!0)return n("serversDisabled");let r=dn(e,"mode"),o=ee(e.http)?e.http:null,a;if(r==="http"||r===null&&o!==null){let l=(o===null?null:dn(o,"path"))??"/",d=o===null?null:Ne(o,"expectStatus"),p=o===null?null:Ne(o,"expectStatusBelow");a=d!==null?n("serversHealthHttp",{status:d,path:l}):p!==null?n("serversHealthHttpBelow",{status:p,path:l}):n("serversHealthHttpProbe",{path:l})}else t!==null?a=n("serversHealthPort",{port:t}):a=n("serversHealthProbe");let s=Ne(e,"intervalMs");return s!==null&&s!==no?`${a} \xB7 ${n("serversHealthEvery",{seconds:cn(s)})}`:a}function hn(e,t){if(!ee(e))return"\u2014";if(e.enabled===!1)return t("serversDisabled");let n=Ne(e,"maxRetries"),r=Ne(e,"baseDelayMs"),o=Ne(e,"factor");return n===null||r===null||o===null?t("serversEnabled"):t("serversRestartSummary",{retries:n,base:cn(r),factor:o})}var oo={"not-installed":"idle","installed-disabled":"warn","enabled-running":"ok","enabled-failing":"bad",unsupported:"idle"};function ro(...e){return e.filter(t=>t!==null&&t.length>0).join(" \xB7 ")}function ao(e,t){let{panel:n}=e;return n.reachable?{key:"panel",tone:"ok",name:t("sigPanel"),state:t("stateAnswering"),meta:B(n.version),href:n.url}:{key:"panel",tone:e.lastError===null?"idle":"bad",name:t("sigPanel"),state:t("stateNotAnswering"),meta:n.home,href:null}}function so(e,t){let{boot:n}=e,o=e.settings.autostart.enabled&&n.state==="not-installed"?"warn":oo[n.state]??"idle",a=Pe(n.candidates??[],e.settings.autostart.mechanism),s=n.mechanism??(a==="auto"?null:a);return{key:"autostart",tone:o,name:t("sigAutostart"),state:t(_e[n.state]??"bootStateUnsupported"),meta:s??"",href:null}}function io(e,t){let n=(e.entries??[]).filter(u=>u.intent.id===(e.defaultEntryId??"dsh")),r=t("sigEntry",{id:e.defaultEntryId??"dsh"}),o=e.settings.manageDsh===!0,a=e.surface==="desktop",s=n.filter(u=>!u.exists).length,l=n.filter(u=>u.drift.length>0).length,d=n.find(u=>u.live!==null)?.live??null;return{key:"entry",tone:a?"idle":o?s>0?"bad":l>0?"warn":d!==null?"ok":"warn":"idle",name:r,state:t(a?"stateWebOnly":o?"stateManaged":"stateNotManaged"),meta:!o||a?"":d===null?t("entriesNotRunning"):ro(B(d.status),d.pid===null?null:`pid ${d.pid}`),href:null}}function un(e,t){return[ao(e,t),so(e,t),io(e,t)]}function gn(e,t){let n=e.filter(r=>r.status==="running").length;return t("serversCount",{running:n,total:e.length})}var c=require("react/jsx-runtime");function Ge(e,t){return{workspace:e,id:t}}function lo(e,t){return{workspace:e,entry:t}}function co(e,t,n){return{workspace:e,id:t,patch:n}}function po(e,t){return{workspace:e,id:t}}function re(e,t,n){return`${t}:${e}/${n}`}function ze(e,t){return t!==null&&t.workspace===e?t.value:null}function ho({handoff:e,t,workspace:n,server:r,run:o,busy:a,offline:s,onEdit:l,onDelete:d,onFreePort:p}){let u=r.status==="running";return(0,c.jsxs)(c.Fragment,{children:[e?null:(0,c.jsx)(b,{variant:"ghost",disabled:s||u,busy:a===re(n,"servers.start",r.id),onClick:()=>{o(re(n,"servers.start",r.id),()=>x("servers.start",Ge(n,r.id)))},children:t("serversStart")}),(0,c.jsx)(b,{variant:"ghost",disabled:s||!u,busy:a===re(n,"servers.stop",r.id),onClick:()=>{o(re(n,"servers.stop",r.id),()=>x("servers.stop",Ge(n,r.id)))},children:t("serversStop")}),(0,c.jsx)(b,{variant:"ghost",disabled:s||!u&&!e,busy:a===re(n,"servers.restart",r.id),onClick:()=>{e&&!window.confirm(t("restartDshConfirm",{id:r.id}))||o(re(n,"servers.restart",r.id),()=>x("servers.restart",{...Ge(n,r.id),...e?{handoff:!0}:{}}))},children:t("serversRestart")}),(0,c.jsx)(b,{variant:"ghost",disabled:s,onClick:l,children:t("serversEdit")}),(0,c.jsx)(b,{variant:"ghost",disabled:s,onClick:d,children:t("serversDelete")}),e||r.config.port==null?null:(0,c.jsx)(b,{variant:"ghost",disabled:s,onClick:p,children:t("serversFreePort")})]})}function mn({t:e,server:t}){return t.stoppedByPanel===!0&&t.status==="stopped"?(0,c.jsx)("span",{title:e("serversStoppedByPanel"),children:(0,c.jsx)(z,{tone:"warn",children:e("serversStopped")})}):(0,c.jsx)(z,{tone:t.status==="running"?"ok":"idle",children:t.status})}function fn({text:e}){return e.length===0?(0,c.jsx)(c.Fragment,{children:"\u2014"}):(0,c.jsx)("span",{className:"hh-nowrap",title:e,children:(0,c.jsx)(ne,{children:e})})}function vn({t:e,status:t,run:n,busy:r,uiStyle:o,workspace:a,servers:s,serversError:l}){let d=!t.panel.reachable||r!==null,p=l!==null||a===t.workspace&&!!t.lastError,u=new Map(a===t.workspace?(t.entries??[]).map(g=>[g.intent.id,g.intent]):[]),[m,v]=(0,we.useState)(!1),[L,y]=(0,we.useState)(null),[E,U]=(0,we.useState)(null),[$,k]=(0,we.useState)(null),[O,Y]=(0,we.useState)(null),A=ze(a,L),D=ze(a,E),Z=ze(a,$),he=ze(a,O),M=()=>{v(!0),y(null),U(null),k(null)},j=g=>{v(!1),y({workspace:a,value:g}),U(null),k(null)},X=()=>{v(!1),y(null)},I=async g=>{let H=sn(g);if(H===null)return;(await n("servers.create",()=>x("servers.create",lo(a,H)))).ok&&X()},se=async(g,H,Q)=>{let ce=ln(Q.config,H);if(ce===null){y(null);return}(await n(re(a,"servers.update",g),()=>x("servers.update",co(a,g,ce)))).ok&&y(null)},ie=async g=>{U(null),await n(re(a,"servers.delete",g),()=>x("servers.delete",po(a,g)))},be=async g=>{k(null);let H=await n(re(a,"servers.freePort",g.id),()=>x("servers.freePort",Ge(a,g.id)));if(!H.ok){Y({workspace:a,value:e("serversPortRefused",{message:H.error.message})});return}let Q=H.value,ce=Q?.port??g.config.port??"\u2014";if(Q?.free===!0){Y({workspace:a,value:e("serversPortFreed",{port:ce})});return}Y({workspace:a,value:Q?.skipped!==void 0&&Q.skipped.length>0?e("serversPortSkipped"):e("serversPortHeld",{port:ce})})},ue=Z===null?null:s.find(g=>g.id===Z)??null;return(0,c.jsxs)(ge,{icon:(0,c.jsx)(De,{}),title:e("serversTitle"),action:p?null:(0,c.jsx)(z,{children:gn(s,e)}),children:[(0,c.jsxs)(f,{children:[`${e("serversWorkspace")} `,(0,c.jsx)(ne,{children:a})," \xB7 ",t.panel.url===null?e("serversHintNoPanel"):(0,c.jsxs)(c.Fragment,{children:[`${e("serversHintPanel")} `,(0,c.jsx)(me,{href:t.panel.url,children:t.panel.url})]})]}),l===null?null:(0,c.jsx)(Ue,{title:e("errorTitle"),detail:`${l.code} \u2014 ${l.message}`}),(0,c.jsx)("div",{className:"hh-btn-row",children:(0,c.jsx)(b,{variant:"primary",disabled:d||m,onClick:M,children:e("serversAdd")})}),m?(0,c.jsx)(nt,{t:e,title:e("serversCreateTitle"),initial:et({id:"",command:""}),submitLabel:e("serversCreate"),busy:r==="servers.create",lockId:!1,onSubmit:g=>{I(g)},onCancel:X},"create"):null,ue===null?null:(0,c.jsxs)(F,{tone:"warn",title:e("serversFreePortTitle",{port:B(ue.config.port)}),children:[(0,c.jsx)("p",{children:e("serversFreePortBody")}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(b,{onClick:()=>k(null),children:e("confirmCancel")}),(0,c.jsx)(b,{variant:"danger",busy:r===re(a,"servers.freePort",ue.id),onClick:()=>{be(ue)},children:e("serversFreePortGo")})]})]}),he===null?null:(0,c.jsx)(f,{children:he}),s.length===0?p?null:(0,c.jsx)(f,{children:e("serversEmpty")}):(0,c.jsx)("div",{className:o==="detailed"?"hh-cards":"hh-list",children:s.map(g=>{let H=g.config,Q=A===g.id?(0,c.jsx)(nt,{t:e,title:e("serversEditTitle",{id:g.id}),initial:et(H),submitLabel:e("serversSave"),busy:r===re(a,"servers.update",g.id),lockId:!0,onSubmit:Ae=>{se(g.id,Ae,g)},onCancel:()=>y(null)},`edit:${g.id}`):null,ce=D===g.id?(0,c.jsxs)(F,{tone:"warn",title:e("serversDeleteTitle",{id:g.id}),children:[(0,c.jsx)("p",{children:e("serversDeleteBody",{workspace:a})}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(b,{onClick:()=>U(null),children:e("confirmCancel")}),(0,c.jsx)(b,{variant:"danger",busy:r===re(a,"servers.delete",g.id),onClick:()=>{ie(g.id)},children:e("serversDeleteGo")})]})]}):null,Re=(0,c.jsx)(ho,{handoff:g.status==="conflict"&&t.settings.manageDsh===!0&&t.surface!=="desktop"&&a===t.workspace&&g.id===(t.defaultEntryId??"dsh"),t:e,workspace:a,server:g,run:n,busy:r,offline:d,onEdit:()=>j(g.id),onDelete:()=>{U({workspace:a,value:g.id}),y(null),v(!1)},onFreePort:()=>{k({workspace:a,value:g.id}),y(null),v(!1)}});if(o==="detailed"){let Ae=(H.args??[]).join(" "),He=H.cwd??"",Ke=u.get(g.id)?.persistent;return(0,c.jsxs)("article",{className:"hh-card",children:[(0,c.jsxs)("div",{className:"hh-card-head",children:[(0,c.jsx)("span",{className:"hh-item-name",children:g.id}),(0,c.jsx)(mn,{t:e,server:g}),Ke===!0?(0,c.jsx)("span",{title:e("serversPersistentHint"),children:(0,c.jsx)(z,{tone:"accent",children:e("serversPersistent")})}):null,(0,c.jsx)("span",{className:"hh-item-spacer"}),(0,c.jsx)("span",{className:"hh-item-actions",children:Re})]}),(0,c.jsxs)("div",{className:"hh-card-facts",children:[(0,c.jsx)(N,{label:e("serversUrl"),children:g.url===null?B(g.url):(0,c.jsx)(me,{href:g.url,children:g.url})}),(0,c.jsx)(N,{label:e("serversPid"),children:B(g.pid)}),(0,c.jsx)(N,{label:e("serversPort"),children:B(H.port)}),(0,c.jsx)(N,{label:e("serversAutostart"),children:H.autostart===void 0?"\u2014":H.autostart?e("yes"):e("no")})]}),(0,c.jsxs)(oe,{label:e("serversConfiguration"),children:[(0,c.jsx)(N,{label:e("serversCommand"),children:(0,c.jsx)(fn,{text:H.command??""})}),(0,c.jsx)(N,{label:e("serversArgs"),children:(0,c.jsx)(fn,{text:Ae})}),(0,c.jsx)(N,{label:e("serversCwd"),children:He.length===0?"\u2014":(0,c.jsx)("span",{className:"hh-nowrap",title:He,children:(0,c.jsx)(ne,{children:We(He)})})}),(0,c.jsx)(N,{label:e("serversOnPortConflict"),children:B(H.onPortConflict)}),(0,c.jsx)(N,{label:e("serversHealth"),children:pn(H.health,H.port??null,e)}),(0,c.jsx)(N,{label:e("serversRestartPolicy"),children:hn(H.restart,e)})]}),(0,c.jsx)(oe,{label:e("serversRawConfig"),children:(0,c.jsx)("pre",{className:"hh-output",children:JSON.stringify(H,null,2)})}),Q,ce]},g.id)}return(0,c.jsxs)(we.Fragment,{children:[(0,c.jsxs)("div",{className:"hh-item",children:[(0,c.jsxs)("span",{className:"hh-item-main",children:[(0,c.jsx)("span",{className:"hh-item-name",children:g.id}),(0,c.jsx)(mn,{t:e,server:g}),g.url===null?null:(0,c.jsx)(me,{href:g.url,children:g.url})]}),(0,c.jsx)("span",{className:"hh-item-spacer"}),g.pid===null?null:(0,c.jsx)("span",{className:"hh-item-meta",children:`${e("serversPid")} ${g.pid}`}),(0,c.jsx)("span",{className:"hh-item-actions",children:Re})]}),Q,ce]},g.id)})})]})}var J=require("react/jsx-runtime");function uo(e){let t=typeof e.label=="string"?e.label.trim():"";return t.length===0||t===e.id?e.id:`${e.id} \u2014 ${t}`}function go(e,t){return e.source==="file"?t("workspacesCountsFile",{servers:e.servers}):t("workspacesCounts",{servers:e.servers,running:e.running})}function bn({t:e,status:t,viewing:n,onView:r}){let o=t.workspaces??[],a=t.workspace??yt,s=t.defaultEntryId??"dsh",l=t.legacyRoot===!0||(t.lastError??"").includes("pre-0.7"),d=o.some(p=>p.source==="file");return(0,J.jsxs)(ge,{icon:(0,J.jsx)(De,{}),title:e("workspacesTitle"),action:(0,J.jsx)(z,{tone:"accent",children:n}),children:[(0,J.jsx)(f,{children:e("workspacesHint",{id:s})}),o.length===0?(0,J.jsx)(f,{children:e("workspacesEmpty")}):(0,J.jsx)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("workspacesViewLabel"),children:o.map(p=>{let u=p.id===a?(0,J.jsx)($e,{children:e("workspacesManagedTag")}):p.id===n?(0,J.jsx)(z,{tone:"accent",children:e("workspacesViewingTag")}):void 0;return(0,J.jsx)(Fe,{label:uo(p),meta:go(p,e),hint:u,checked:p.id===n,onChange:()=>r(p.id)},p.id)})}),d?(0,J.jsx)(F,{tone:"warn",children:e("workspacesDegraded")}):null,l?(0,J.jsx)(F,{tone:"warn",title:e("workspaceLegacyTitle"),children:(0,J.jsx)("p",{children:e("workspaceLegacyBody")})}):null]})}var ot=`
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
.hh-note-actions { display: flex; gap: 8px; margin-top: 6px; }
.hh-note-body { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.hh-note-title { font-weight: 500; }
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
  align-items: center;
  gap: 9px;
  padding: 7px 0;
  border-top: 1px solid var(--hh-line-soft);
  min-width: 0;
}

.hh-item:first-child { border-top: 0; }

.hh-item-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.hh-item-name { font-weight: 500; }
.hh-item-meta {
  color: var(--hh-faint);
  font-size: var(--hh-fs-sm);
  font-family: var(--hh-code);
  font-variant-numeric: tabular-nums;
}
.hh-item-spacer { flex: 1 1 auto; }

.hh-item-actions {
  display: flex;
  flex: none;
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
`;var S=require("react/jsx-runtime");function mo({signal:e}){return(0,S.jsxs)("div",{className:"hh-signal","data-tone":e.tone,children:[(0,S.jsx)("span",{className:"hh-signal-dot","aria-hidden":"true"}),(0,S.jsx)("span",{className:"hh-signal-name",children:e.name}),(0,S.jsx)("span",{className:"hh-signal-state",children:e.state}),e.meta.length===0&&e.href===null?null:(0,S.jsxs)("span",{className:"hh-signal-meta",children:[e.meta,e.href===null?null:(0,S.jsxs)(S.Fragment,{children:[e.meta.length===0?null:" \xB7 ",(0,S.jsx)(me,{href:e.href,children:e.href})]})]})]})}function yn(e){let t=vt(e.t),{data:n,error:r,loading:o,refresh:a}=kt(),[s,l]=(0,de.useState)(null),[d,p]=(0,de.useState)(null),[u,m]=(0,de.useState)(null),[v,L]=(0,de.useState)(0),y=u??n?.workspace??null,E=y===n?.workspace,{servers:U,serversError:$,loadingServers:k}=xt(E?null:y,v),O=(0,de.useCallback)((I,se)=>(p(I),l(null),(async()=>{try{let ie=await se();return ie.ok||l(ie.error),ie}catch(ie){let be={code:"client",message:Ve(ie)};return l(be),{ok:!1,error:be}}finally{await a(),L(ie=>ie+1),p(null)}})()),[a]),Y=async()=>{p("status.refresh"),l(null);try{await a(!0),L(I=>I+1)}finally{p(null)}},A=(0,de.useCallback)(I=>{if(n===null)return;let se=$t(n.settings,I(n.settings));Object.keys(se).length!==0&&O("settings",()=>St(se))},[n,O]),D=n?.settings.uiStyle??"detailed",[Z,he]=(0,de.useState)(D);(0,de.useEffect)(()=>{he(D)},[D]);let M=I=>{he(I),A(se=>({...se,uiStyle:I}))};if(n===null)return(0,S.jsxs)("div",{className:"hh-root",children:[(0,S.jsx)("style",{children:ot}),o?(0,S.jsx)(f,{children:t("loading")}):(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(Be,{error:r??{code:"status",message:t("statusUnavailable")},title:t("errorTitle")}),(0,S.jsx)("div",{className:"hh-btn-row",children:(0,S.jsx)(b,{onClick:()=>{a()},children:t("retry")})})]})]});let j={t,status:n,run:O,updateSettings:A,busy:d,uiStyle:Z},X=y??n.workspace??"default";return(0,S.jsxs)("div",{className:"hh-root",children:[(0,S.jsx)("style",{children:ot}),(0,S.jsxs)("header",{className:"hh-head",children:[(0,S.jsx)("span",{className:"hh-head-icon",children:(0,S.jsx)(Oe,{})}),(0,S.jsx)("h2",{className:"hh-title",children:t("tab")}),(0,S.jsx)("span",{className:"hh-head-spacer"}),(0,S.jsx)(ve,{value:Z,label:t("uiStyleLabel"),disabled:d==="settings",options:[{value:"detailed",label:t("uiStyleDetailed")},{value:"compact",label:t("uiStyleCompact")}],onChange:I=>M(I)}),(0,S.jsx)(b,{variant:"ghost",icon:(0,S.jsx)(ct,{size:13}),busy:d==="status.refresh",onClick:()=>{Y()},children:t("refresh")})]}),(0,S.jsx)("div",{className:"hh-signals","data-busy":d!==null,children:un(n,t).map(I=>(0,S.jsx)(mo,{signal:I},I.key))}),n.lastError===null?null:(0,S.jsx)(Be,{error:{code:"panel",message:n.lastError},title:t("errorTitle")}),(0,S.jsx)(Be,{error:r,title:t("errorTitle")}),(0,S.jsx)(Be,{error:s,title:t("errorTitle")}),(0,S.jsx)(Lt,{...j}),(0,S.jsx)(nn,{...j}),(0,S.jsx)(tn,{...j}),(0,S.jsx)(bn,{...j,viewing:X,onView:m}),k?(0,S.jsx)(f,{children:t("loading")}):(0,S.jsx)(vn,{...j,workspace:X,servers:E?n.servers:U,serversError:$})]})}var Ee="data-dsh-home-hosted-nav-icon",fo='[role="dialog"] nav button',Se=16;function vo(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${Je}"/></svg>`}function bo(){return`data:image/svg+xml,${encodeURIComponent(vo())}`}function yo(e,t){let n=String(t??"").trim();return n.length===0?!1:String(e??"").trim()===n}function wo(e){return[`[${Ee}] svg { display: none; }`,`[${Ee}]::before {`,"  content: '';","  flex: none;",`  width: ${Se}px;`,`  height: ${Se}px;`,"  background-color: currentColor;",`  -webkit-mask-image: url("${e}");`,"  -webkit-mask-repeat: no-repeat;","  -webkit-mask-position: center;",`  -webkit-mask-size: ${Se}px ${Se}px;`,`  mask-image: url("${e}");`,"  mask-repeat: no-repeat;","  mask-position: center;",`  mask-size: ${Se}px ${Se}px;`,"}"].join(`
`)}function wn(e,t){if(typeof document>"u")return()=>{};let n=()=>{let o=document.createElement("style");o.setAttribute("data-plugin-css","dsh-home-hosted/settings-nav-icon"),o.textContent=wo(bo()),document.head.append(o);let a=()=>{let l=t(),d=document.querySelectorAll(fo),p=null;for(let u=0;u<d.length;u+=1){let m=d.item(u);m!==null&&(p===null&&yo(m.textContent,l)?p=m:m.removeAttribute(Ee))}p?.setAttribute(Ee,"")};a();let s=new MutationObserver(a);return s.observe(document.body,{childList:!0,subtree:!0,characterData:!0}),()=>{s.disconnect();let l=document.querySelectorAll(`[${Ee}]`);for(let d=0;d<l.length;d+=1)l.item(d)?.removeAttribute(Ee);o.remove()}},r=()=>{};return typeof e.effect=="function"?e.effect(()=>{r=n()},"dsh-home-hosted: settings nav icon"):r=n(),()=>r()}var xn=require("react/jsx-runtime"),So=["slots","locale"],Sn="[dsh-home-hosted]";function ae(e,t){t===void 0?console.warn(`${Sn} ${e}`):console.warn(`${Sn} ${e}`,t)}function kn(e,t){try{let n=e.get?.(t);if(n!=null)return n}catch{}try{let n=e[t];if(n!=null)return n}catch{}}function rt(e,t,n){if(typeof e.effect=="function")try{e.effect(t,n);return}catch(r){ae(`registering the effect "${n}" failed`,r);return}try{t()}catch(r){ae(`the effect "${n}" failed`,r)}}function ko(e){try{let t=kn(e,"locale"),n=ft(t);t===void 0?ae("the locale service is unavailable; the page keeps its bundled English copy"):rt(e,()=>{let s=[];try{s.push(t.register(Me,{en:Ze,zh:gt}))}catch(l){ae("registering the dictionaries failed",l)}return()=>{for(let l of s)try{l()}catch(d){ae("disposing a dictionary failed",d)}}},"dsh-home-hosted: dictionaries");let r=kn(e,"slots");if(r===void 0){ae("the slots service is unavailable; the settings section was not registered");return}rt(e,()=>{try{return r.inject("settings.section",()=>{try{return r.register({name:"settings.section",id:"home-hosted",order:60,label:()=>n("tab"),locale:Me,inject:()=>({t:n})},yn)}catch(s){return ae("registering the settings section failed",s),()=>{}}})}catch(s){return ae("injecting into settings.section failed",s),()=>{}}},"dsh-home-hosted: settings section");let o,a=!1;rt(e,()=>{let s=()=>{};try{s=r.inject("settings.section.icon",()=>{a=!0,o?.(),o=void 0;try{return r.register({name:"settings.section.icon",id:"home-hosted",order:60},(l={})=>(0,xn.jsx)(Oe,{size:l.size??Se}))}catch(l){return ae("registering the settings nav icon failed",l),()=>{}}})}catch(l){ae("injecting into settings.section.icon failed",l)}return()=>{try{s()}catch(l){ae("disposing the settings nav icon failed",l)}}},"dsh-home-hosted: settings nav icon"),a||(o=wn(e,()=>n("tab")))}catch(t){ae("client bootstrap failed",t)}}

return module.exports; } });
