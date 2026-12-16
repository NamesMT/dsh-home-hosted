window.__ModuleLoader__.load({ id: "dsh-home-hosted", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";var ze=Object.defineProperty;var vn=Object.getOwnPropertyDescriptor;var bn=Object.getOwnPropertyNames;var yn=Object.prototype.hasOwnProperty;var wn=(e,t)=>{for(var n in t)ze(e,n,{get:t[n],enumerable:!0})},Sn=(e,t,n,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of bn(t))!yn.call(e,r)&&r!==n&&ze(e,r,{get:()=>t[r],enumerable:!(o=vn(t,r))||o.enumerable});return e};var kn=e=>Sn(ze({},"__esModule",{value:!0}),e);var go={};wn(go,{apply:()=>uo,inject:()=>ho});module.exports=kn(go);var P=require("react/jsx-runtime");function ce({size:e=14,children:t}){return(0,P.jsx)("svg",{width:e,height:e,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.4,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",children:t})}var Ge="M2.6 6.9 8 2.6l5.4 4.3M3.9 6.4v6.2a.6.6 0 0 0 .6.6h2.1V9.9h2.8v3.3h2.1a.6.6 0 0 0 .6-.6V6.4";function Fe(e){return(0,P.jsx)(ce,{...e,children:(0,P.jsx)("path",{d:Ge})})}function ot(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("rect",{x:"2.2",y:"3",width:"11.6",height:"7.6",rx:"1.6"}),(0,P.jsx)("path",{d:"M6.6 13.4h2.8M8 10.6v2.8"})]})}function rt(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("path",{d:"M8 2.4v5.2"}),(0,P.jsx)("path",{d:"M11.6 4.4a5 5 0 1 1-7.2 0"})]})}function at(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("rect",{x:"2.2",y:"2.8",width:"11.6",height:"10.4",rx:"1.6"}),(0,P.jsx)("path",{d:"M5.2 6.9l1.8 1.8-1.8 1.8M8.7 10.5h2.2"})]})}function Le(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("path",{d:"M8 2.3l5.4 2.9L8 8.1 2.6 5.2z"}),(0,P.jsx)("path",{d:"M2.6 8.6l5.4 2.9 5.4-2.9"}),(0,P.jsx)("path",{d:"M2.6 11.4l5.4 2.9 5.4-2.9"})]})}function it(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("path",{d:"M13.4 9.4A5.5 5.5 0 1 1 12.2 4.4"}),(0,P.jsx)("path",{d:"M12.8 1.7v2.9h-2.9"})]})}function st(e){return(0,P.jsx)(ce,{...e,children:(0,P.jsx)("path",{d:"M6.2 3.8L10.4 8l-4.2 4.2"})})}function lt(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("path",{d:"M6.6 3.4H3.4v9.2h9.2V9.4"}),(0,P.jsx)("path",{d:"M9.4 3.4h3.2v3.2M12.6 3.4L7.8 8.2"})]})}function we(e){return(0,P.jsxs)(ce,{...e,children:[(0,P.jsx)("path",{d:"M8 2.6l5.7 10.2H2.3z"}),(0,P.jsx)("path",{d:"M8 6.4v3.1M8 11.5h.01"})]})}function dt(e){return(0,P.jsx)(ce,{...e,children:(0,P.jsx)("path",{d:"M3 8.4l3.3 3.3L13 5"})})}var De="homeHosted",Ke={tab:"Home Hosted",loading:"Loading\u2026",refresh:"Refresh",retry:"Retry",errorTitle:"Error",statusUnavailable:"The panel did not answer.",yes:"Yes",no:"No",copy:"Copy",copied:"Copied",details:"Details",uiStyleLabel:"Page style",uiStyleDetailed:"Detailed",uiStyleCompact:"Compact",workspacesTitle:"Workspaces",workspacesHint:"Every workspace this panel serves. Viewing one decides what this page lists.",workspacesViewLabel:"Workspace to view",workspacesEmpty:"The panel reports no workspaces yet.",workspacesManagedTag:"managed by the plugin",workspacesViewingTag:"viewing",workspacesCounts:"{servers} servers \xB7 {running} running",workspacesCountsFile:"{servers} in the config files",workspacesDegraded:"The panel is not answering, so these counts \u2014 and the entry list below \u2014 come from the workspace config files, not from live state.",workspaceLegacyTitle:"This state root still uses the pre-0.7 layout",workspaceLegacyBody:"home-hosted 0.8 no longer relocates it, and the plugin cannot read or write these files until they move into .hh. Install the latest 0.7.x once \u2014 its first run does the move \u2014 then start this release. Nothing has been changed or deleted.",sigPanel:"Panel",sigAutostart:"Autostart",sigEntry:"{id} entry",stateAnswering:"answering",stateNotAnswering:"not answering",stateManaged:"managed",stateNotManaged:"not managed",stateWebOnly:"web only",panelTitle:"Panel",panelCopy:"Which copy runs the panel",panelCopyHint:"The pinned copy ships with this plugin; the global one is on PATH.",optionsPreferPinned:"Pinned dependency",optionsPreferGlobal:"Global install",optionsRecommended:"recommended",optionsConfigOverride:"The plugin row sets homeHostedCommand, and that always wins.",optionsInstallLabel:"Install a global copy",optionsInstallHint:"No global install was found. Install the pinned range, then choose it above:",optionsInstall:"Install globally",panelHome:"Panel root",panelUrl:"URL",panelVersion:"Version",panelPid:"PID",panelWriteVia:"Writes via",panelToken:"API token",panelCliSource:"CLI",panelCliPath:"CLI path",panelCliConfig:"configured command",panelCliDependency:"pinned dependency",panelCliPathSource:"global install (PATH)",panelCliMissing:"not found",panelCliNotPinned:"This host resolved a global home-hosted instead of the pinned copy ({range}).",panelCliUnsupported:"This home-hosted is older than the oldest release the plugin supports.",panelCliLauncherFailed:"The boot launcher did not answer, so a boot entry may fail to start the panel.",panelPort:"Panel port",panelPortHint:"Only changeable while the panel is stopped.",panelPortFree:"Leave empty to use the port in the config.",panelPortInvalid:"Enter a port between 1 and 65535.",panelStart:"Start the panel",panelStop:"Stop the panel",panelStopTitle:"Stop the running panel?",panelStopBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. If an autostart entry is installed, it stops the panel itself, so it stays down.",panelStopping:"Stopping the panel\u2026",panelStopped:"The panel stopped.",panelStopFailed:"The panel did not stop: {message}",panelStartFailed:"The panel did not start: {message}",panelReplaceFailed:"The panel was not replaced: {message}",panelInstallFailed:"Installing home-hosted globally failed: {message}",panelRootLegacy:"Adopted from ~/.home-hosted. Choose another state directory above to give this dsh its own panel.",skillsDshLabel:"Teach dsh sessions to drive the panel",skillsDshHint:"Installs the home-hosted agent skill into dsh's own skills root, pointing at this panel. The panel keeps it current after an upgrade.",skillsOthersHint:"Other coding agents on this machine (Claude Code, Codex, Cursor, \u2026) find the panel only once the skill is in their roots. That choice reaches beyond dsh, so it is yours to make.",skillsOthersInstall:"Install for other agents",skillsOthersRemove:"Remove from other agents",skillsNotInstalled:"not installed",skillsInstalled:"installed",skillsInstalledVersion:"installed {version}",skillsInstalledOther:"installed {installed} \u2014 this release is {version}",panelHomeField:"Panel state directory",panelHomeHint:"Where the panel keeps its state (--home). Leave empty to choose automatically. Applying reloads the plugin onto that panel; one still running at the old directory keeps running until you stop it.",panelHomeEnv:"HHOSTED_HOME is set for this dsh, and it decides the state directory.",panelHomeApply:"Apply",confirmStop:"Stop",panelOutdated:"Outdated panel",panelReplace:"Restart with {copy}",panelCopyPinned:"pinned dependency",panelCopyGlobal:"global install",panelTakeoverTitle:"Restart the running panel?",panelTakeoverBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. Needs the {id} entry adopted with autostart on.",confirmCancel:"Cancel",confirmReplace:"Restart",writeViaApi:"authenticated API",writeViaFile:"config file",writeViaNone:"unavailable",tokenEnrolled:"enrolled",tokenPresent:"present",tokenAbsent:"absent",tokenStale:"stale",tokenUnknown:"unknown",panelTokenWarningTitle:"The panel API token is missing or refused",panelTokenWarnAbsent:"This plugin has no API token for the panel, so it cannot read or write the panel; regenerate one.",panelTokenWarnPresent:"home-hosted holds an API token this plugin does not have, so the plugin cannot authenticate; regenerate one to replace it.",panelTokenWarnStale:"The panel refused this plugin's API token; regenerate it.",panelTokenWarnUnreachable:"The plugin could not reach the panel to check its API token, so it cannot read or write the panel; the panel may need starting.",panelTokenWarnPanelDown:"The panel is not answering right now, so it may need starting too.",panelTokenRegenerate:"Regenerate token",panelTokenRegenerated:"A fresh API token was enrolled for the panel.",panelTokenRegenerateFailed:"The token was not replaced: {message}",panelFirstRunPasswordTitle:"The panel is still using its first-run password",panelFirstRunPasswordBody:"home-hosted generated this password when the panel first started and prints it once, on the machine that started the panel. This plugin started it for you, so here it is.",panelFirstRunPasswordAccount:"Sign in as",panelFirstRunPasswordLost:"The generated password is still in use, but its text is no longer recorded \u2014 a restored backup keeps the hash, not always the text \u2014 so it cannot be read back. Set a new one below; you do not need a terminal.",panelPasswordReset:"Set a new password",panelPasswordResetTitle:"New panel password",panelPasswordResetBody:"This password is now the panel's. Sign in with it \u2014 the panel picks it up immediately, and anyone already signed in was signed out.",panelPasswordResetOnce:"Copy it now: it is shown once and is not stored anywhere.",panelFirstRunPasswordChange:'Sign in with the account "{account}" and this password, then change it in Global settings \u2192 Authentication.',panelInstances:"{count} panels found",panelInstanceManaged:"managed by this plugin",panelInstanceOther:"another panel",panelInstanceHosts:"hosts this dsh",panelInstancesHint:"This plugin drives only the managed one; the others are read from their state roots and never written to.",bootTitle:"Autostart",bootEnabled:"Enable autostart",bootUninstall:"Uninstall",bootSwitchMode:"Switch autostart",bootRecheck:"Re-check",bootMechanism:"Mechanism",bootMechanismAuto:"Automatic",bootMechanismAutoHint:"Picked from what this machine can actually use, preferring a mechanism that starts before you log in.",bootMechanismAutoPicks:"The next install would use {mechanism}.",bootState:"State",bootStateNotInstalled:"not installed",bootStateInstalledDisabled:"installed, off",bootStateEnabledRunning:"enabled, running",bootStateEnabledFailing:"enabled, failing",bootStateUnsupported:"unsupported",bootBootCapable:"Starts before login",bootPrivileged:"This process can install it",bootUnitPath:"Unit path",bootCommandsLabel:"Install by hand",bootCommandsExplain:"This process cannot elevate. Run these commands to install autostart:",bootRequestedNotInstalled:"Autostart is requested, but no boot entry is installed.",bootHandover:"Stops the panel this plugin started and starts it through the entry instead. Persistent entries keep running, so this session stays up; the page shows the panel again once it answers.",bootSwitchRetires:"Stops the panel and removes the previous autostart entry. Persistent entries keep running, so this session stays up; the page shows the panel again once the entry starts one.",bootActionInstall:"install",bootActionUninstall:"uninstall",bootAttemptFailed:"{action} failed",bootAttemptSucceeded:"{action} succeeded \u2014 {detail}",bootAttemptNoDetail:"The host did not explain the refusal.",bootAttemptCommands:"Run these yourself:",panelActionOutput:"Panel output",pluginStartupTitle:"Startup",panelPortConflictTitle:"Port {port} is in use, so the panel could not start",panelPortConflictGone:"Nothing is listening on that port any more \u2014 start the panel again.",panelPortConflictProtected:"managed here",panelPortClaim:"Free port {port}",panelPortClaimTitle:"Stop what holds port {port}?",panelPortClaimBody:"Those processes are stopped, and the panel is started again. Anything they were serving stops with them, and this cannot be undone.",confirmClaimPort:"Stop it and start the panel",panelSettingsTitle:"Panel settings",bootSubsectionNote:"Starts the panel at boot, before you sign in, whether or not dsh is running.",entriesSubsectionNote:"What this plugin manages inside the panel. The {id} entry is this dsh itself.",pluginSettingsTitle:"Plugin settings",pluginStartWithDsh:"Start the panel when dsh starts",pluginStartWithDshHint:"When dsh launches and the panel is not already answering, it is started for you, so it is ready when you open this page. Nothing is installed on your machine.",pluginStartWithDshVsBoot:"This only lasts while dsh runs. To keep the panel up through a reboot with no dsh at all, use Autostart under Panel settings instead.",pluginStartWithDshLast:"Last automatic start: {detail}",entriesTitle:"Managed entry",entriesManage:"Manage {id}",entriesManageNote:"Hands {id} to home-hosted: boot autostart, panel control, port reclaim.",entriesManageDesktop:"Available for dsh web only. Desktop starts its own profile, so it is never one of the panel's entries \u2014 servers are still managed here.",entriesManageWinWarning:"On Windows, `{id}` is managed via the `kill` onPortConflict policy, so when it is restarted detached by another plugin it may briefly fail to boot while home-hosted reclaims the process and port.",entriesEmpty:"{id} is not managed yet.",entriesExists:"exists",entriesMissing:"missing",entriesManaged:"managed",entriesUnmanaged:"unmanaged",entriesDrift:"drift",entriesNotRunning:"not running",agentTitle:"Agent tools",skillsTitle:"Agent skill",agentCount:"{enabled} of {total} on",agentMaster:"Let the agent use these tools",agentApproval:"Reads never ask. Tick a kind of change to allow running without approval ask. Changes to another panel or actions that stop this session always ask.",agentNeedsApproval:"asks",agentAutoApproved:"runs",agentApprovalBadge:"approval",reclaimAutoLabel:"Regenerate token automatically",reclaimAutoHint:"A tool call that finds a refused token re-enrols one and retries instead of failing.",instancesNoticeLabel:"Tell the agent about other panels",instancesNoticeHint:"Adds the panel inventory to the agent's context, and asks which panel to act on when several exist.",agentClassLifecycle:"Start, stop, restart",agentClassConfig:"Declare and change servers",agentClassMaintenance:"Panel upkeep",agentClassDescLifecycle:"Start, stop or restart a server, free its port, deploy it, run or stop a job.",agentClassDescConfig:"Declare, change or remove servers and jobs, their secrets, imports and config migrations.",agentClassDescMaintenance:"The panel itself: its web UI, backups, accounts and tokens, agent skills and settings.",serversTitle:"Servers",serversCount:"{running} of {total} running",serversHintPanel:"Entries are managed in the home-hosted panel:",serversHintNoPanel:"Entries cannot be managed right now: the panel is not running.",serversEmpty:"The panel reports no servers.",serversStopped:"Stopped by the panel",serversStoppedByPanel:"The panel gave up on this entry because it never passed its health check. Starting it again clears the flag.",serversPid:"PID",serversUrl:"URL",serversCommand:"Command",serversArgs:"Args",serversCwd:"Working dir",serversPort:"Port",serversOnPortConflict:"On port conflict",serversAutostart:"Autostart",serversPersistent:"Persistent",serversPersistentHint:"Run by home-hosted's own nanny, so stopping or restarting the panel leaves it alive.",serversHealth:"Health",serversRestartPolicy:"Restart",serversConfiguration:"Configuration",serversRawConfig:"Raw config",serversDisabled:"disabled",serversEnabled:"enabled",serversHealthHttp:"HTTP {status} on {path}",serversHealthHttpBelow:"HTTP <{status} on {path}",serversHealthHttpProbe:"HTTP probe on {path}",serversHealthPort:"port {port}",serversHealthProbe:"port probe",serversHealthEvery:"every {seconds}",serversRestartSummary:"{retries} retries \xB7 {base} \u2192 \xD7{factor}",serversStart:"Start",serversStop:"Stop",serversRestart:"Restart",restartDshConfirm:"Stop this dsh session and restart {id} under the panel? Reconnect after restart.",serversWorkspace:"Workspace",serversAdd:"Add server",serversEdit:"Edit",serversEditTitle:"Edit {id}",serversCreateTitle:"Add a server",serversEditorHint:"Only the fields you change are written. These are the common ones \u2014 the panel link above edits every field, including bootstrap, env files, resources and restart policy.",serversCreate:"Create",serversSave:"Save",serversDelete:"Delete",serversDeleteTitle:"Delete {id}?",serversDeleteBody:"This removes the entry from workspace {workspace}. A running server is stopped with it.",serversDeleteGo:"Delete",serversFreePort:"Free port",serversFreePortTitle:"Free port {port}?",serversFreePortBody:"Stops whatever holds the port, unless the panel supervises it. Processes get SIGTERM first, then a forced stop.",serversFreePortGo:"Free",serversPortFreed:"Port {port} is free.",serversPortHeld:"Port {port} is still held.",serversPortSkipped:"The listener belongs to a server the panel supervises, so it was left alone.",serversPortRefused:"The port was not freed: {message}",fieldId:"Id",fieldIdHint:"Lowercase letters, digits, `_` and `-`; unique inside the workspace.",fieldIdInvalid:"An id starts with a lowercase letter or digit and uses only a-z, 0-9, _ and -.",fieldLabel:"Label",fieldCommand:"Command",fieldArgs:"Arguments",fieldArgsHint:"One argument per line.",fieldCwd:"Working directory",fieldPort:"Port",fieldPortHint:"Empty means the entry has no port.",fieldPortInvalid:"Enter a port between 1 and 65535, or leave it empty.",fieldAutostart:"Start with the panel",fieldOnPortConflict:"On port conflict",fieldInherit:"Inherit",fieldRequired:"Id and command are required."},ct={tab:"Home Hosted",loading:"\u52A0\u8F7D\u4E2D\u2026",refresh:"\u5237\u65B0",retry:"\u91CD\u8BD5",errorTitle:"\u9519\u8BEF",statusUnavailable:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\u3002",yes:"\u662F",no:"\u5426",copy:"\u590D\u5236",copied:"\u5DF2\u590D\u5236",details:"\u8BE6\u60C5",uiStyleLabel:"\u9875\u9762\u6837\u5F0F",uiStyleDetailed:"\u8BE6\u7EC6",uiStyleCompact:"\u7D27\u51D1",workspacesTitle:"\u5DE5\u4F5C\u533A",workspacesHint:"\u6B64\u9762\u677F\u63D0\u4F9B\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u3002\u67E5\u770B\u54EA\u4E2A\u5C31\u5217\u51FA\u54EA\u4E2A\u3002",workspacesViewLabel:"\u8981\u67E5\u770B\u7684\u5DE5\u4F5C\u533A",workspacesEmpty:"\u9762\u677F\u5C1A\u672A\u62A5\u544A\u4EFB\u4F55\u5DE5\u4F5C\u533A\u3002",workspacesManagedTag:"\u7531\u63D2\u4EF6\u7BA1\u7406",workspacesViewingTag:"\u6B63\u5728\u67E5\u770B",workspacesCounts:"{servers} \u4E2A\u670D\u52A1\u5668 \xB7 {running} \u4E2A\u8FD0\u884C\u4E2D",workspacesCountsFile:"\u914D\u7F6E\u6587\u4EF6\u4E2D {servers} \u4E2A",workspacesDegraded:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\uFF0C\u56E0\u6B64\u8FD9\u4E9B\u8BA1\u6570\u2014\u2014\u4EE5\u53CA\u4E0B\u65B9\u7684\u6761\u76EE\u5217\u8868\u2014\u2014\u6765\u81EA\u5DE5\u4F5C\u533A\u914D\u7F6E\u6587\u4EF6\uFF0C\u800C\u4E0D\u662F\u5B9E\u65F6\u72B6\u6001\u3002",workspaceLegacyTitle:"\u8BE5\u72B6\u6001\u76EE\u5F55\u4ECD\u662F 0.7 \u4E4B\u524D\u7684\u5E03\u5C40",workspaceLegacyBody:"home-hosted 0.8 \u4E0D\u518D\u8FC1\u79FB\u8BE5\u5E03\u5C40\uFF0C\u5728\u8FD9\u4E9B\u6587\u4EF6\u79FB\u5165 .hh \u4E4B\u524D\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u5B83\u4EEC\u3002\u8BF7\u5148\u5B89\u88C5\u5E76\u8FD0\u884C\u4E00\u6B21\u6700\u65B0\u7684 0.7.x\u2014\u2014\u5B83\u9996\u6B21\u8FD0\u884C\u5373\u5B8C\u6210\u8FC1\u79FB\u2014\u2014\u7136\u540E\u542F\u52A8\u672C\u7248\u672C\u3002\u4E0D\u4F1A\u6539\u52A8\u6216\u5220\u9664\u4EFB\u4F55\u5185\u5BB9\u3002",sigPanel:"\u9762\u677F",sigAutostart:"\u5F00\u673A\u81EA\u542F",sigEntry:"{id} \u6761\u76EE",stateAnswering:"\u54CD\u5E94\u4E2D",stateNotAnswering:"\u672A\u54CD\u5E94",stateManaged:"\u5DF2\u63A5\u7BA1",stateNotManaged:"\u672A\u63A5\u7BA1",stateWebOnly:"\u4EC5 web",panelTitle:"\u9762\u677F",panelCopy:"\u7531\u54EA\u4E2A\u526F\u672C\u8FD0\u884C\u9762\u677F",panelCopyHint:"\u56FA\u5B9A\u526F\u672C\u968F\u63D2\u4EF6\u4E00\u8D77\u5B89\u88C5\uFF1B\u5168\u5C40\u526F\u672C\u6765\u81EA PATH\u3002",optionsPreferPinned:"\u56FA\u5B9A\u4F9D\u8D56",optionsPreferGlobal:"\u5168\u5C40\u5B89\u88C5",optionsRecommended:"\u63A8\u8350",optionsConfigOverride:"\u63D2\u4EF6\u884C\u4E2D\u7684 homeHostedCommand \u4F18\u5148\u7EA7\u6700\u9AD8\uFF0C\u59CB\u7EC8\u751F\u6548\u3002",optionsInstallLabel:"\u5B89\u88C5\u5168\u5C40\u526F\u672C",optionsInstallHint:"\u672A\u627E\u5230\u5168\u5C40\u5B89\u88C5\u3002\u5B89\u88C5\u56FA\u5B9A\u7248\u672C\u8303\u56F4\u540E\uFF0C\u5728\u4E0A\u65B9\u9009\u62E9\u5B83\uFF1A",optionsInstall:"\u5168\u5C40\u5B89\u88C5",panelHome:"\u9762\u677F\u6839\u76EE\u5F55",panelUrl:"URL",panelVersion:"\u7248\u672C",panelPid:"PID",panelWriteVia:"\u5199\u5165\u65B9\u5F0F",panelToken:"API \u4EE4\u724C",panelCliSource:"CLI",panelCliPath:"CLI \u8DEF\u5F84",panelCliConfig:"\u914D\u7F6E\u7684\u547D\u4EE4",panelCliDependency:"\u56FA\u5B9A\u7684\u4F9D\u8D56\u7248\u672C",panelCliPathSource:"\u5168\u5C40\u5B89\u88C5\uFF08PATH\uFF09",panelCliMissing:"\u672A\u627E\u5230",panelCliNotPinned:"\u6B64\u5BBF\u4E3B\u89E3\u6790\u5230\u7684\u662F\u5168\u5C40 home-hosted\uFF0C\u800C\u4E0D\u662F\u56FA\u5B9A\u526F\u672C\uFF08{range}\uFF09\u3002",panelCliUnsupported:"\u6B64 home-hosted \u65E9\u4E8E\u63D2\u4EF6\u652F\u6301\u7684\u6700\u8001\u7248\u672C\u3002",panelCliLauncherFailed:"\u5F00\u673A\u542F\u52A8\u5668\u6CA1\u6709\u5E94\u7B54\uFF0C\u5F00\u673A\u9879\u53EF\u80FD\u65E0\u6CD5\u542F\u52A8\u9762\u677F\u3002",panelPort:"\u9762\u677F\u7AEF\u53E3",panelPortHint:"\u4EC5\u5728\u9762\u677F\u505C\u6B62\u65F6\u53EF\u4FEE\u6539\u3002",panelPortFree:"\u7559\u7A7A\u5219\u4F7F\u7528\u914D\u7F6E\u6587\u4EF6\u4E2D\u7684\u7AEF\u53E3\u3002",panelPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\u3002",panelStart:"\u542F\u52A8\u9762\u677F",panelStop:"\u505C\u6B62\u9762\u677F",panelStopTitle:"\u505C\u6B62\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelStopBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u82E5\u5DF2\u5B89\u88C5\u81EA\u542F\u6761\u76EE\uFF0C\u505C\u6B62\u7531\u8BE5\u6761\u76EE\u6267\u884C\uFF0C\u56E0\u6B64\u4E0D\u4F1A\u518D\u88AB\u62C9\u8D77\u3002",panelStopping:"\u6B63\u5728\u505C\u6B62\u9762\u677F\u2026",panelStopped:"\u9762\u677F\u5DF2\u505C\u6B62\u3002",panelStopFailed:"\u9762\u677F\u672A\u80FD\u505C\u6B62\uFF1A{message}",panelStartFailed:"\u9762\u677F\u672A\u80FD\u542F\u52A8\uFF1A{message}",panelReplaceFailed:"\u9762\u677F\u672A\u80FD\u66FF\u6362\uFF1A{message}",panelInstallFailed:"\u5168\u5C40\u5B89\u88C5 home-hosted \u5931\u8D25\uFF1A{message}",panelRootLegacy:"\u6CBF\u7528\u4E86 ~/.home-hosted\u3002\u5728\u4E0A\u65B9\u9009\u62E9\u5176\u4ED6\u72B6\u6001\u76EE\u5F55\uFF0C\u53EF\u8BA9\u6B64 dsh \u4F7F\u7528\u81EA\u5DF1\u7684\u9762\u677F\u3002",skillsDshLabel:"\u8BA9 dsh \u4F1A\u8BDD\u5B66\u4F1A\u64CD\u4F5C\u9762\u677F",skillsDshHint:"\u628A home-hosted Agent \u6280\u80FD\u5B89\u88C5\u5230 dsh \u81EA\u5DF1\u7684\u6280\u80FD\u76EE\u5F55\uFF0C\u5E76\u6307\u5411\u6B64\u9762\u677F\u3002\u9762\u677F\u5347\u7EA7\u540E\u4F1A\u81EA\u52A8\u4FDD\u6301\u5B83\u4E3A\u6700\u65B0\u3002",skillsOthersHint:"\u672C\u673A\u4E0A\u7684\u5176\u4ED6\u7F16\u7A0B Agent\uFF08Claude Code\u3001Codex\u3001Cursor \u7B49\uFF09\u53EA\u6709\u5728\u5176\u6280\u80FD\u76EE\u5F55\u4E2D\u6709\u8BE5\u6280\u80FD\u65F6\u624D\u4F1A\u53D1\u73B0\u9762\u677F\u3002\u8FD9\u4E00\u9009\u62E9\u5F71\u54CD dsh \u4E4B\u5916\u7684\u8303\u56F4\uFF0C\u56E0\u6B64\u7531\u4F60\u51B3\u5B9A\u3002",skillsOthersInstall:"\u4E3A\u5176\u4ED6 Agent \u5B89\u88C5",skillsOthersRemove:"\u4ECE\u5176\u4ED6 Agent \u79FB\u9664",skillsNotInstalled:"\u672A\u5B89\u88C5",skillsInstalled:"\u5DF2\u5B89\u88C5",skillsInstalledVersion:"\u5DF2\u5B89\u88C5 {version}",skillsInstalledOther:"\u5DF2\u5B89\u88C5 {installed}\u2014\u2014\u5F53\u524D\u7248\u672C\u4E3A {version}",panelHomeField:"\u9762\u677F\u72B6\u6001\u76EE\u5F55",panelHomeHint:"\u9762\u677F\u4FDD\u5B58\u72B6\u6001\u7684\u4F4D\u7F6E\uFF08--home\uFF09\u3002\u7559\u7A7A\u5219\u81EA\u52A8\u9009\u62E9\u3002\u5E94\u7528\u540E\u63D2\u4EF6\u4F1A\u91CD\u65B0\u52A0\u8F7D\u5E76\u5207\u6362\u5230\u8BE5\u9762\u677F\uFF1B\u65E7\u76EE\u5F55\u4E0A\u4ECD\u5728\u8FD0\u884C\u7684\u9762\u677F\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u76F4\u5230\u4F60\u505C\u6B62\u5B83\u3002",panelHomeEnv:"\u6B64 dsh \u8BBE\u7F6E\u4E86 HHOSTED_HOME\uFF0C\u7531\u5B83\u51B3\u5B9A\u72B6\u6001\u76EE\u5F55\u3002",panelHomeApply:"\u5E94\u7528",confirmStop:"\u505C\u6B62",panelOutdated:"\u9762\u677F\u5DF2\u8FC7\u65F6",panelReplace:"\u4F7F\u7528{copy}\u91CD\u542F",panelCopyPinned:"\u56FA\u5B9A\u4F9D\u8D56",panelCopyGlobal:"\u5168\u5C40\u5B89\u88C5",panelTakeoverTitle:"\u91CD\u542F\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelTakeoverBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u9700\u8981 {id} \u6761\u76EE\u5DF2\u88AB\u63A5\u7BA1\u4E14\u5DF2\u542F\u7528\u81EA\u542F\u3002",confirmCancel:"\u53D6\u6D88",confirmReplace:"\u91CD\u542F",writeViaApi:"\u5DF2\u8BA4\u8BC1 API",writeViaFile:"\u914D\u7F6E\u6587\u4EF6",writeViaNone:"\u4E0D\u53EF\u7528",tokenEnrolled:"\u5DF2\u767B\u8BB0",tokenPresent:"\u5DF2\u5B58\u5728",tokenAbsent:"\u4E0D\u5B58\u5728",tokenStale:"\u5DF2\u5931\u6548",tokenUnknown:"\u672A\u77E5",panelTokenWarningTitle:"\u9762\u677F API \u4EE4\u724C\u7F3A\u5931\u6216\u5DF2\u88AB\u62D2\u7EDD",panelTokenWarnAbsent:"\u672C\u63D2\u4EF6\u6CA1\u6709\u6B64\u9762\u677F\u7684 API \u4EE4\u724C\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E00\u4E2A\u3002",panelTokenWarnPresent:"home-hosted \u6301\u6709\u4E00\u4E2A\u672C\u63D2\u4EF6\u6CA1\u6709\u7684 API \u4EE4\u724C\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u901A\u8FC7\u8BA4\u8BC1\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E00\u4E2A\u4EE5\u66FF\u6362\u5B83\u3002",panelTokenWarnStale:"\u9762\u677F\u62D2\u7EDD\u4E86\u672C\u63D2\u4EF6\u7684 API \u4EE4\u724C\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u3002",panelTokenWarnUnreachable:"\u672C\u63D2\u4EF6\u65E0\u6CD5\u8BBF\u95EE\u9762\u677F\u4EE5\u68C0\u67E5\u5176 API \u4EE4\u724C\uFF0C\u56E0\u6B64\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u9762\u677F\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u3002",panelTokenWarnPanelDown:"\u9762\u677F\u5F53\u524D\u6CA1\u6709\u54CD\u5E94\uFF0C\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u9762\u677F\u3002",panelTokenRegenerate:"\u91CD\u65B0\u751F\u6210\u4EE4\u724C",panelTokenRegenerated:"\u5DF2\u4E3A\u9762\u677F\u767B\u8BB0\u65B0\u4EE4\u724C\u3002",panelTokenRegenerateFailed:"\u4EE4\u724C\u672A\u66FF\u6362\uFF1A{message}",panelFirstRunPasswordTitle:"\u9762\u677F\u4ECD\u5728\u4F7F\u7528\u9996\u6B21\u8FD0\u884C\u5BC6\u7801",panelFirstRunPasswordBody:"home-hosted \u5728\u9762\u677F\u9996\u6B21\u542F\u52A8\u65F6\u751F\u6210\u4E86\u6B64\u5BC6\u7801\uFF0C\u5E76\u4E14\u53EA\u5728\u542F\u52A8\u9762\u677F\u7684\u90A3\u53F0\u673A\u5668\u4E0A\u663E\u793A\u4E00\u6B21\u3002\u672C\u6B21\u662F\u7531\u672C\u63D2\u4EF6\u4E3A\u4F60\u542F\u52A8\u7684\uFF0C\u6240\u4EE5\u8FD9\u91CC\u663E\u793A\u51FA\u6765\u3002",panelFirstRunPasswordAccount:"\u767B\u5F55\u8D26\u53F7",panelFirstRunPasswordLost:"\u751F\u6210\u5BC6\u7801\u4ECD\u5728\u4F7F\u7528\uFF0C\u4F46\u5176\u660E\u6587\u5DF2\u4E0D\u518D\u8BB0\u5F55\u2014\u2014\u4ECE\u5907\u4EFD\u6062\u590D\u4F1A\u4FDD\u7559\u54C8\u5E0C\uFF0C\u4F46\u4E0D\u4E00\u5B9A\u4FDD\u7559\u660E\u6587\u2014\u2014\u56E0\u6B64\u65E0\u6CD5\u518D\u8BFB\u53D6\u3002\u8BF7\u5728\u4E0B\u65B9\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u65E0\u9700\u4F7F\u7528\u7EC8\u7AEF\u3002",panelPasswordReset:"\u8BBE\u7F6E\u65B0\u5BC6\u7801",panelPasswordResetTitle:"\u65B0\u7684\u9762\u677F\u5BC6\u7801",panelPasswordResetBody:"\u6B64\u5BC6\u7801\u73B0\u5728\u5373\u4E3A\u9762\u677F\u5BC6\u7801\uFF0C\u8BF7\u7528\u5B83\u767B\u5F55\u2014\u2014\u9762\u677F\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u5DF2\u767B\u5F55\u7684\u7528\u6237\u5747\u5DF2\u88AB\u767B\u51FA\u3002",panelPasswordResetOnce:"\u8BF7\u7ACB\u5373\u590D\u5236\uFF1A\u5B83\u53EA\u663E\u793A\u4E00\u6B21\uFF0C\u4E0D\u4F1A\u4FDD\u5B58\u5728\u4EFB\u4F55\u5730\u65B9\u3002",panelFirstRunPasswordChange:"\u8BF7\u4F7F\u7528\u8D26\u53F7\u300C{account}\u300D\u548C\u6B64\u5BC6\u7801\u767B\u5F55\uFF0C\u7136\u540E\u5728\u300C\u5168\u5C40\u8BBE\u7F6E \u2192 \u8EAB\u4EFD\u9A8C\u8BC1\u300D\u4E2D\u4FEE\u6539\u5B83\u3002",panelInstances:"\u53D1\u73B0 {count} \u4E2A\u9762\u677F",panelInstanceManaged:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelInstanceOther:"\u5176\u4ED6\u9762\u677F",panelInstanceHosts:"\u6258\u7BA1\u5F53\u524D dsh",panelInstancesHint:"\u672C\u63D2\u4EF6\u53EA\u9A71\u52A8\u88AB\u7BA1\u7406\u7684\u90A3\u4E00\u4E2A\uFF1B\u5176\u4ED6\u9762\u677F\u4EC5\u4ECE\u5176\u72B6\u6001\u76EE\u5F55\u8BFB\u53D6\uFF0C\u7EDD\u4E0D\u5199\u5165\u3002",bootTitle:"\u5F00\u673A\u81EA\u542F",bootEnabled:"\u542F\u7528\u5F00\u673A\u81EA\u542F",bootUninstall:"\u5378\u8F7D",bootSwitchMode:"\u5207\u6362\u81EA\u542F\u673A\u5236",bootRecheck:"\u91CD\u65B0\u68C0\u67E5",bootMechanism:"\u673A\u5236",bootMechanismAuto:"\u81EA\u52A8",bootMechanismAutoHint:"\u6839\u636E\u672C\u673A\u5B9E\u9645\u53EF\u7528\u7684\u65B9\u5F0F\u81EA\u52A8\u9009\u62E9\uFF0C\u4F18\u5148\u9009\u62E9\u5728\u767B\u5F55\u524D\u5373\u53EF\u542F\u52A8\u7684\u673A\u5236\u3002",bootMechanismAutoPicks:"\u4E0B\u6B21\u5B89\u88C5\u5C06\u4F7F\u7528 {mechanism}\u3002",bootState:"\u72B6\u6001",bootStateNotInstalled:"\u672A\u5B89\u88C5",bootStateInstalledDisabled:"\u5DF2\u5B89\u88C5\uFF0C\u672A\u542F\u7528",bootStateEnabledRunning:"\u5DF2\u542F\u7528\uFF0C\u8FD0\u884C\u4E2D",bootStateEnabledFailing:"\u5DF2\u542F\u7528\uFF0C\u542F\u52A8\u5931\u8D25",bootStateUnsupported:"\u4E0D\u652F\u6301",bootBootCapable:"\u767B\u5F55\u524D\u542F\u52A8",bootPrivileged:"\u672C\u8FDB\u7A0B\u53EF\u5B89\u88C5",bootUnitPath:"\u5355\u5143\u6587\u4EF6\u8DEF\u5F84",bootCommandsLabel:"\u624B\u52A8\u5B89\u88C5",bootCommandsExplain:"\u672C\u8FDB\u7A0B\u65E0\u6CD5\u63D0\u6743\u3002\u8BF7\u81EA\u884C\u6267\u884C\u4EE5\u4E0B\u547D\u4EE4\u6765\u5B89\u88C5\u81EA\u542F\uFF1A",bootRequestedNotInstalled:"\u5DF2\u8BF7\u6C42\u5F00\u673A\u81EA\u542F\uFF0C\u4F46\u5C1A\u672A\u5B89\u88C5\u4EFB\u4F55\u5F00\u673A\u9879\u3002",bootHandover:"\u505C\u6B62\u672C\u63D2\u4EF6\u542F\u52A8\u7684\u9762\u677F\uFF0C\u6539\u7531\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u9762\u677F\u6062\u590D\u5E94\u7B54\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootSwitchRetires:"\u505C\u6B62\u9762\u677F\u5E76\u79FB\u9664\u5148\u524D\u7684\u81EA\u542F\u9879\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u65B0\u9762\u677F\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootActionInstall:"\u5B89\u88C5",bootActionUninstall:"\u5378\u8F7D",bootAttemptFailed:"{action}\u5931\u8D25",bootAttemptSucceeded:"{action}\u6210\u529F \u2014 {detail}",bootAttemptNoDetail:"\u5BBF\u4E3B\u6CA1\u6709\u8BF4\u660E\u5931\u8D25\u539F\u56E0\u3002",bootAttemptCommands:"\u4F60\u53EF\u4EE5\u81EA\u884C\u8FD0\u884C\u4EE5\u4E0B\u547D\u4EE4\uFF1A",panelActionOutput:"\u9762\u677F\u8F93\u51FA",pluginStartupTitle:"\u542F\u52A8",panelPortConflictTitle:"\u7AEF\u53E3 {port} \u5DF2\u88AB\u5360\u7528\uFF0C\u9762\u677F\u65E0\u6CD5\u542F\u52A8",panelPortConflictGone:"\u8BE5\u7AEF\u53E3\u73B0\u5728\u6CA1\u6709\u76D1\u542C\u8FDB\u7A0B\u4E86\u2014\u2014\u8BF7\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002",panelPortConflictProtected:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelPortClaim:"\u91CA\u653E\u7AEF\u53E3 {port}",panelPortClaimTitle:"\u505C\u6B62\u5360\u7528\u7AEF\u53E3 {port} \u7684\u8FDB\u7A0B\uFF1F",panelPortClaimBody:"\u5C06\u505C\u6B62\u8FD9\u4E9B\u8FDB\u7A0B\uFF0C\u5E76\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002\u5B83\u4EEC\u539F\u672C\u8FD0\u884C\u7684\u670D\u52A1\u4E5F\u4F1A\u4E00\u5E76\u505C\u6B62\uFF0C\u4E14\u65E0\u6CD5\u64A4\u9500\u3002",confirmClaimPort:"\u505C\u6B62\u5E76\u542F\u52A8\u9762\u677F",panelSettingsTitle:"\u9762\u677F\u8BBE\u7F6E",bootSubsectionNote:"\u5F00\u673A\u65F6\u542F\u52A8\u9762\u677F\u2014\u2014\u5728\u4F60\u767B\u5F55\u4E4B\u524D\uFF0C\u65E0\u8BBA dsh \u662F\u5426\u8FD0\u884C\u3002",entriesSubsectionNote:"\u672C\u63D2\u4EF6\u5728\u9762\u677F\u4E2D\u7BA1\u7406\u7684\u6761\u76EE\u3002\u5176\u4E2D {id} \u6761\u76EE\u5C31\u662F\u5F53\u524D\u8FD9\u4E2A dsh \u672C\u8EAB\u3002",pluginSettingsTitle:"\u63D2\u4EF6\u8BBE\u7F6E",pluginStartWithDsh:"dsh \u542F\u52A8\u65F6\u81EA\u52A8\u542F\u52A8\u9762\u677F",pluginStartWithDshHint:"\u5F53 dsh \u542F\u52A8\u4E14\u9762\u677F\u5C1A\u672A\u54CD\u5E94\u65F6\uFF0C\u4F1A\u81EA\u52A8\u4E3A\u4F60\u542F\u52A8\u9762\u677F\uFF0C\u6253\u5F00\u672C\u9875\u9762\u5373\u53EF\u4F7F\u7528\u3002\u4E0D\u4F1A\u5728\u4F60\u7684\u673A\u5668\u4E0A\u5B89\u88C5\u4EFB\u4F55\u4E1C\u897F\u3002",pluginStartWithDshVsBoot:"\u6B64\u9009\u9879\u4EC5\u5728 dsh \u8FD0\u884C\u65F6\u6709\u6548\u3002\u82E5\u5E0C\u671B\u91CD\u542F\u540E\u5373\u4F7F\u4E0D\u8FD0\u884C dsh \u9762\u677F\u4E5F\u4FDD\u6301\u5728\u7EBF\uFF0C\u8BF7\u4F7F\u7528\u300C\u9762\u677F\u8BBE\u7F6E\u300D\u4E2D\u7684\u300C\u5F00\u673A\u81EA\u542F\u300D\u3002",pluginStartWithDshLast:"\u4E0A\u6B21\u81EA\u52A8\u542F\u52A8\uFF1A{detail}",entriesTitle:"\u53D7\u7BA1\u6761\u76EE",entriesManage:"\u63A5\u7BA1 {id}",entriesManageNote:"\u628A {id} \u4EA4\u7ED9 home-hosted\uFF1A\u5F00\u673A\u81EA\u542F\u3001\u9762\u677F\u63A7\u5236\u3001\u7AEF\u53E3\u56DE\u6536\u3002",entriesManageDesktop:"\u4EC5\u9002\u7528\u4E8E dsh web\u3002Desktop \u542F\u52A8\u81EA\u5DF1\u7684 profile\uFF0C\u56E0\u6B64\u5B83\u6C38\u8FDC\u4E0D\u4F1A\u6210\u4E3A\u9762\u677F\u4E2D\u7684\u6761\u76EE\u2014\u2014\u670D\u52A1\u5668\u4ECD\u53EF\u5728\u6B64\u7BA1\u7406\u3002",entriesManageWinWarning:"\u5728 Windows \u4E0A\uFF0C`{id}` \u901A\u8FC7 `kill` \u7AEF\u53E3\u51B2\u7A81\u7B56\u7565\u7BA1\u7406\uFF1B\u5F53\u5B83\u88AB\u5176\u4ED6\u63D2\u4EF6\u4EE5\u5206\u79BB\u65B9\u5F0F\u91CD\u542F\u65F6\uFF0Chome-hosted \u56DE\u6536\u8FDB\u7A0B\u4E0E\u7AEF\u53E3\u671F\u95F4\u53EF\u80FD\u77ED\u6682\u65E0\u6CD5\u542F\u52A8\u3002",entriesEmpty:"\u5C1A\u672A\u63A5\u7BA1 {id}\u3002",entriesExists:"\u5B58\u5728",entriesMissing:"\u7F3A\u5931",entriesManaged:"\u5DF2\u63A5\u7BA1",entriesUnmanaged:"\u672A\u63A5\u7BA1",entriesDrift:"\u6F02\u79FB",entriesNotRunning:"\u672A\u8FD0\u884C",agentTitle:"Agent \u5DE5\u5177",skillsTitle:"Agent \u6280\u80FD",agentCount:"\u5DF2\u5F00\u542F {enabled}/{total}",agentMaster:"\u5141\u8BB8 Agent \u8C03\u7528\u8FD9\u4E9B\u5DE5\u5177",agentApproval:"Agent \u83B7\u5F97\u4E24\u4E2A\u5DE5\u5177\u2014\u2014\u9762\u677F CLI \u548C\u5B83\u7684 API\u2014\u2014\u5E76\u4ECE home-hosted \u6280\u80FD\u4E2D\u5F97\u77E5\u8981\u8FD0\u884C\u4EC0\u4E48\u3002\u8BFB\u53D6\u4ECE\u4E0D\u8BF7\u6C42\u6279\u51C6\u3002\u52FE\u9009\u4E00\u7C7B\u66F4\u6539\u5373\u53EF\u514D\u6279\u51C6\u8FD0\u884C\uFF1B\u5BF9\u5176\u4ED6\u9762\u677F\u7684\u66F4\u6539\uFF0C\u6216\u4F1A\u505C\u6B62\u672C\u4F1A\u8BDD\u6240\u5728 harness \u7684\u66F4\u6539\uFF0C\u59CB\u7EC8\u4F1A\u8BF7\u6C42\u6279\u51C6\u3002",agentNeedsApproval:"\u9700\u6279\u51C6",agentAutoApproved:"\u76F4\u63A5\u8FD0\u884C",agentApprovalBadge:"\u9700\u6279\u51C6",reclaimAutoLabel:"\u88AB\u62D2\u7EDD\u65F6\u81EA\u52A8\u91CD\u65B0\u751F\u6210\u4EE4\u724C",reclaimAutoHint:"\u5DE5\u5177\u8C03\u7528\u9047\u5230\u88AB\u62D2\u7EDD\u7684\u4EE4\u724C\u65F6\u4F1A\u91CD\u65B0\u767B\u8BB0\u5E76\u91CD\u8BD5\uFF0C\u800C\u4E0D\u662F\u76F4\u63A5\u5931\u8D25\u3002",instancesNoticeLabel:"\u5411 Agent \u8BF4\u660E\u5176\u4ED6\u9762\u677F",instancesNoticeHint:"\u628A\u9762\u677F\u6E05\u5355\u52A0\u5165 Agent \u4E0A\u4E0B\u6587\uFF1B\u5B58\u5728\u591A\u4E2A\u9762\u677F\u65F6\u4F1A\u5148\u8BE2\u95EE\u8981\u64CD\u4F5C\u54EA\u4E00\u4E2A\u3002",agentClassLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u3001\u91CD\u542F",agentClassConfig:"\u58F0\u660E\u548C\u4FEE\u6539\u670D\u52A1\u5668",agentClassMaintenance:"\u9762\u677F\u7EF4\u62A4",agentClassDescLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u6216\u91CD\u542F\u670D\u52A1\u5668\uFF0C\u91CA\u653E\u5176\u7AEF\u53E3\uFF0C\u90E8\u7F72\u5B83\uFF0C\u8FD0\u884C\u6216\u505C\u6B62\u4EFB\u52A1\u3002",agentClassDescConfig:"\u58F0\u660E\u3001\u4FEE\u6539\u6216\u5220\u9664\u670D\u52A1\u5668\u548C\u4EFB\u52A1\uFF0C\u4EE5\u53CA\u5B83\u4EEC\u7684\u5BC6\u94A5\u3001\u5BFC\u5165\u548C\u914D\u7F6E\u8FC1\u79FB\u3002",agentClassDescMaintenance:"\u9762\u677F\u672C\u8EAB\uFF1AWeb UI\u3001\u5907\u4EFD\u3001\u8D26\u6237\u548C\u4EE4\u724C\u3001Agent \u6280\u80FD\u548C\u8BBE\u7F6E\u3002",serversTitle:"\u670D\u52A1\u5668",serversCount:"{total} \u4E2A\u4E2D {running} \u4E2A\u8FD0\u884C\u4E2D",serversHintPanel:"\u5728 home-hosted \u9762\u677F\u4E2D\u7BA1\u7406\u6761\u76EE\uFF1A",serversHintNoPanel:"\u5F53\u524D\u65E0\u6CD5\u7BA1\u7406\u6761\u76EE\uFF1A\u9762\u677F\u6CA1\u6709\u8FD0\u884C\u3002",serversEmpty:"\u9762\u677F\u672A\u62A5\u544A\u4EFB\u4F55\u670D\u52A1\u5668\u3002",serversStopped:"\u88AB\u9762\u677F\u505C\u6B62",serversStoppedByPanel:"\u8BE5\u6761\u76EE\u59CB\u7EC8\u672A\u901A\u8FC7\u5065\u5EB7\u68C0\u67E5\uFF0C\u9762\u677F\u5DF2\u653E\u5F03\u5B83\u3002\u91CD\u65B0\u542F\u52A8\u5373\u53EF\u6E05\u9664\u6B64\u6807\u8BB0\u3002",serversPid:"PID",serversUrl:"URL",serversCommand:"\u547D\u4EE4",serversArgs:"\u53C2\u6570",serversCwd:"\u5DE5\u4F5C\u76EE\u5F55",serversPort:"\u7AEF\u53E3",serversOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",serversAutostart:"\u81EA\u542F",serversPersistent:"\u6301\u4E45\u5316",serversPersistentHint:"\u7531 home-hosted \u81EA\u5E26\u7684 nanny \u6258\u7BA1\uFF0C\u505C\u6B62\u6216\u91CD\u542F\u9762\u677F\u4E0D\u4F1A\u505C\u6B62\u5B83\u3002",serversHealth:"\u5065\u5EB7\u68C0\u67E5",serversRestartPolicy:"\u91CD\u542F",serversConfiguration:"\u914D\u7F6E",serversRawConfig:"\u539F\u59CB\u914D\u7F6E",serversDisabled:"\u5DF2\u505C\u7528",serversEnabled:"\u5DF2\u542F\u7528",serversHealthHttp:"HTTP {status} \u4E8E {path}",serversHealthHttpBelow:"HTTP <{status} \u4E8E {path}",serversHealthHttpProbe:"HTTP \u63A2\u6D4B {path}",serversHealthPort:"\u7AEF\u53E3 {port}",serversHealthProbe:"\u7AEF\u53E3\u63A2\u6D4B",serversHealthEvery:"\u6BCF {seconds}",serversRestartSummary:"{retries} \u6B21\u91CD\u8BD5 \xB7 {base} \u2192 \xD7{factor}",serversStart:"\u542F\u52A8",serversStop:"\u505C\u6B62",serversRestart:"\u91CD\u542F",restartDshConfirm:"\u505C\u6B62\u5F53\u524D dsh \u4F1A\u8BDD\u5E76\u7531\u9762\u677F\u91CD\u542F {id}\uFF1F\u91CD\u542F\u540E\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002",serversWorkspace:"\u5DE5\u4F5C\u533A",serversAdd:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEdit:"\u7F16\u8F91",serversEditTitle:"\u7F16\u8F91 {id}",serversCreateTitle:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEditorHint:"\u53EA\u5199\u5165\u4F60\u6539\u52A8\u7684\u5B57\u6BB5\u3002\u8FD9\u91CC\u53EA\u5217\u51FA\u5E38\u7528\u5B57\u6BB5\u2014\u2014\u4E0A\u65B9\u9762\u677F\u94FE\u63A5\u53EF\u7F16\u8F91\u5168\u90E8\u5B57\u6BB5\uFF0C\u5305\u62EC\u5F15\u5BFC\u547D\u4EE4\u3001\u73AF\u5883\u53D8\u91CF\u6587\u4EF6\u3001\u8D44\u6E90\u9650\u5236\u4E0E\u91CD\u542F\u7B56\u7565\u3002",serversCreate:"\u521B\u5EFA",serversSave:"\u4FDD\u5B58",serversDelete:"\u5220\u9664",serversDeleteTitle:"\u5220\u9664 {id}\uFF1F",serversDeleteBody:"\u8FD9\u4F1A\u4ECE\u5DE5\u4F5C\u533A {workspace} \u4E2D\u79FB\u9664\u8BE5\u6761\u76EE\uFF0C\u8FD0\u884C\u4E2D\u7684\u670D\u52A1\u5668\u4E5F\u4F1A\u968F\u4E4B\u505C\u6B62\u3002",serversDeleteGo:"\u5220\u9664",serversFreePort:"\u91CA\u653E\u7AEF\u53E3",serversFreePortTitle:"\u91CA\u653E\u7AEF\u53E3 {port}\uFF1F",serversFreePortBody:"\u505C\u6B62\u5360\u7528\u8BE5\u7AEF\u53E3\u7684\u8FDB\u7A0B\uFF0C\u9664\u975E\u5B83\u7531\u9762\u677F\u76D1\u7BA1\u3002\u8FDB\u7A0B\u5148\u6536\u5230 SIGTERM\uFF0C\u4E4B\u540E\u4F1A\u88AB\u5F3A\u5236\u505C\u6B62\u3002",serversFreePortGo:"\u91CA\u653E",serversPortFreed:"\u7AEF\u53E3 {port} \u5DF2\u91CA\u653E\u3002",serversPortHeld:"\u7AEF\u53E3 {port} \u4ECD\u88AB\u5360\u7528\u3002",serversPortSkipped:"\u8BE5\u76D1\u542C\u8005\u5C5E\u4E8E\u9762\u677F\u76D1\u7BA1\u7684\u670D\u52A1\u5668\uFF0C\u56E0\u6B64\u672A\u88AB\u52A8\u5B83\u3002",serversPortRefused:"\u7AEF\u53E3\u672A\u80FD\u91CA\u653E\uFF1A{message}",fieldId:"Id",fieldIdHint:"\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u3001`_` \u548C `-`\uFF1B\u5728\u5DE5\u4F5C\u533A\u5185\u552F\u4E00\u3002",fieldIdInvalid:"id \u4EE5\u5C0F\u5199\u5B57\u6BCD\u6216\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B a-z\u30010-9\u3001_ \u548C -\u3002",fieldLabel:"\u6807\u7B7E",fieldCommand:"\u547D\u4EE4",fieldArgs:"\u53C2\u6570",fieldArgsHint:"\u6BCF\u884C\u4E00\u4E2A\u53C2\u6570\u3002",fieldCwd:"\u5DE5\u4F5C\u76EE\u5F55",fieldPort:"\u7AEF\u53E3",fieldPortHint:"\u7559\u7A7A\u8868\u793A\u8BE5\u6761\u76EE\u6CA1\u6709\u7AEF\u53E3\u3002",fieldPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\uFF0C\u6216\u7559\u7A7A\u3002",fieldAutostart:"\u968F\u9762\u677F\u542F\u52A8",fieldOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",fieldInherit:"\u7EE7\u627F",fieldRequired:"Id \u548C\u547D\u4EE4\u4E3A\u5FC5\u586B\u3002"};function xn(e,t){return t===void 0?e:e.replace(/\{(\w+)\}/g,(n,o)=>Object.prototype.hasOwnProperty.call(t,o)?String(t[o]):n)}var pt=(e,t)=>xn(Ke[e]??e,t);function ht(e){if(e!==void 0)try{let t=e.bind(De);if(typeof t=="function")return t}catch{}return pt}function ut(e,t=pt){return e===void 0?t:(n,o)=>{let r;try{r=e(n,o)}catch{r=void 0}return r===void 0||r.length===0||r===n?t(n,o):r}}var j=require("react");var pe=require("react");var gt="/home-hosted";var mt="default";function se(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var ft=["block","warn","follow","reclaim","kill"];var Ee=["lifecycle","config","maintenance"];var Pn="/api";function le(e,t,n){return{ok:!1,error:n===void 0?{code:e,message:t}:{code:e,message:t,detail:n}}}function Cn(e){return e instanceof Error?e.message:String(e)}function Tn(e){if(!se(e))return le("bad-response","The panel returned a non-object response");if(typeof e.v=="number"&&e.v!==1)return le("version-mismatch",`Response protocol v${e.v} does not match the expected v${1}`);let t=e.result;if(!se(t))return le("bad-response","The panel returned no result");if(t.ok===!0)return"value"in t?{ok:!0,value:t.value}:le("bad-response","A successful response carried no value");if(t.ok===!1){let n=t.error;return se(n)&&typeof n.message=="string"?le(typeof n.code=="string"?n.code:"error",n.message,n.detail):le("error","The panel reported a failure without a message")}return le("bad-response","The panel returned an unrecognised result")}async function w(e,t,n={}){let o=n.fetch??globalThis.fetch;if(typeof o!="function")return le("no-fetch","No fetch implementation is available");let r={v:1,endpoint:e,payload:t},s;try{s=await o(`${Pn}${gt}`,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(r)})}catch(l){return le("network",Cn(l))}if(!s.ok){let l=s.statusText.length>0?` ${s.statusText}`:"";return le("http",`HTTP ${s.status}${l}`)}let a;try{a=await s.json()}catch{return le("bad-json","The panel returned invalid JSON")}return Tn(a)}function vt(e,t={}){return w("settings.update",{patch:e},t)}var Nn=5e3;function bt(e=Nn){let[t,n]=(0,pe.useState)(null),[o,r]=(0,pe.useState)(null),[s,a]=(0,pe.useState)(!0),l=(0,pe.useRef)(!0),d=(0,pe.useCallback)(async()=>{let h=await w("status",{});l.current&&(h.ok?(n(h.value),r(null)):r(h.error),a(!1))},[]);return(0,pe.useEffect)(()=>{l.current=!0,d();let h=setInterval(()=>{d()},e);return()=>{l.current=!1,clearInterval(h)}},[d,e]),{data:t,error:o,loading:s,refresh:d}}var q=require("react");var te="\u2014";function H(e){if(e==null)return te;let t=String(e);return t.length>0?t:te}function yt(e){return e.length>0?e.map(Rn).join(", "):te}function Rn(e){let t=e.replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").trim().toLowerCase();return t.length===0?e:t.charAt(0).toUpperCase()+t.slice(1)}var qe={lifecycle:"agentClassLifecycle",config:"agentClassConfig",maintenance:"agentClassMaintenance"},wt={lifecycle:"agentClassDescLifecycle",config:"agentClassDescConfig",maintenance:"agentClassDescMaintenance"},St={api:"writeViaApi",file:"writeViaFile",none:"writeViaNone"},kt={enrolled:"tokenEnrolled",present:"tokenPresent",absent:"tokenAbsent",stale:"tokenStale",unknown:"tokenUnknown"},Me={"not-installed":"bootStateNotInstalled","installed-disabled":"bootStateInstalledDisabled","enabled-running":"bootStateEnabledRunning","enabled-failing":"bootStateEnabledFailing",unsupported:"bootStateUnsupported"},xt={config:"panelCliConfig",dependency:"panelCliDependency",path:"panelCliPathSource",none:"panelCliMissing"};function Oe(e,t=52){if(e.length<=t)return e;let n=e.includes("\\")?"\\":"/",o=e.split(/[\\/]/).filter(l=>l.length>0);if(o.length<4)return e;let r=/^[A-Za-z]:$/.test(o[0]??"")?3:2;if(o.length<=r)return e;let a=`${/^[\\/]/.test(e)?n:""}${o.slice(0,r).join(n)}${n}\u2026${n}${o.slice(-2).join(n)}`;return a.length<e.length?a:e}function Pt(e){let t=n=>e.source===n&&e.path!==null?{source:n,path:e.path,version:e.version}:null;return{dependency:e.dependency??t("dependency"),global:e.global??t("path")}}var Tt=require("react");async function Ct(e){try{if(typeof navigator<"u"&&navigator.clipboard!==void 0)return await navigator.clipboard.writeText(e),!0}catch{}return!1}var p=require("react/jsx-runtime");function En(...e){return e.filter(t=>typeof t=="string"&&t.length>0).join(" ")}function ge({icon:e,title:t,action:n,children:o}){return(0,p.jsxs)("section",{className:"hh-section",children:[(0,p.jsxs)("header",{className:"hh-section-head",children:[e===void 0?null:(0,p.jsx)("span",{className:"hh-section-icon",children:e}),(0,p.jsx)("h3",{className:"hh-section-title",children:t}),(0,p.jsx)("span",{className:"hh-section-rule","aria-hidden":"true"}),n===void 0?null:(0,p.jsx)("span",{className:"hh-section-action",children:n})]}),(0,p.jsx)("div",{className:"hh-section-body",children:o})]})}function xe({title:e,note:t,action:n,children:o}){return(0,p.jsxs)("div",{className:"hh-subsection",children:[(0,p.jsxs)("div",{className:"hh-subsection-head",children:[(0,p.jsx)("h4",{style:{margin:0,font:"inherit"},children:e}),n]}),t===void 0||t.length===0?null:(0,p.jsx)("p",{className:"hh-subsection-note",children:t}),o]})}function N({label:e,children:t}){return(0,p.jsxs)("div",{className:"hh-spec",children:[(0,p.jsx)("span",{className:"hh-spec-label",children:e}),(0,p.jsx)("span",{className:"hh-spec-value",children:t})]})}function Q({children:e}){return(0,p.jsx)("code",{className:"hh-code",children:e})}function m({children:e}){return typeof e=="string"&&e.length===0?null:(0,p.jsx)("p",{className:"hh-hint",children:e})}function $({tone:e,children:t}){return(0,p.jsx)("span",{className:"hh-chip","data-tone":e??"idle",children:t})}function me({href:e,children:t}){return(0,p.jsxs)("a",{className:"hh-link",href:e,target:"_blank",rel:"noreferrer noopener",children:[t??e,(0,p.jsx)("span",{className:"hh-link-icon","aria-hidden":"true",children:(0,p.jsx)(lt,{size:11})})]})}function he({label:e,open:t=!1,children:n}){return(0,p.jsxs)("details",{className:"hh-details",open:t||void 0,children:[(0,p.jsxs)("summary",{className:"hh-summary",children:[(0,p.jsx)("span",{className:"hh-chevron","aria-hidden":"true",children:(0,p.jsx)(st,{size:12})}),e]}),(0,p.jsx)("div",{className:"hh-details-body",children:n})]})}function W({tone:e="bad",icon:t=!0,title:n,children:o}){return(0,p.jsxs)("div",{className:"hh-note","data-tone":e,role:e==="bad"?"alert":"note",children:[t?(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}):null,(0,p.jsxs)("div",{className:"hh-note-body",children:[n===void 0?null:(0,p.jsx)("span",{className:"hh-note-title",children:n}),typeof o=="string"?(0,p.jsx)("p",{children:o}):o]})]})}function Nt({title:e,output:t}){return(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:e}),(0,p.jsx)("pre",{className:"hh-output",children:An(t)})]})]})}function An(e){let t="";for(let n=0;n<e.length;n++){let o=e[n];if(o!=="\x1B"){t+=o;continue}let r=e[n+1];if(r==="[")for(n+=2;n<e.length&&!(e.charCodeAt(n)>=64&&e.charCodeAt(n)<=126);)n++;else if(r==="]"){for(n+=2;n<e.length&&e[n]!=="\x07"&&!(e[n]==="\x1B"&&e[n+1]==="\\");)n++;e[n]==="\x1B"&&n++}else n++}return t}function Ve({title:e,detail:t}){return(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:e}),t.length>0?(0,p.jsx)("p",{children:t}):null]})]})}function Ae({error:e,title:t}){return e===null?null:(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:t}),(0,p.jsxs)("p",{children:[(0,p.jsx)("code",{children:e.code})," \u2014 ",e.message]})]})]})}function In(){return(0,p.jsx)("span",{className:"hh-spinner","aria-hidden":"true"})}function f({children:e,onClick:t,disabled:n,busy:o,variant:r="default",icon:s,title:a}){let l=n===!0||o===!0;return(0,p.jsxs)("button",{type:"button",className:En("hh-btn",r!=="default"&&`hh-btn-${r}`),onClick:t,disabled:l,title:a,children:[o===!0?(0,p.jsx)(In,{}):s,e]})}function ue({label:e,checked:t,disabled:n,onChange:o}){return(0,p.jsxs)("button",{type:"button",role:"switch",className:"hh-switch","aria-checked":t,disabled:n,onClick:()=>o(!t),children:[(0,p.jsx)("span",{className:"hh-switch-track","aria-hidden":"true",children:(0,p.jsx)("span",{className:"hh-switch-knob"})}),(0,p.jsx)("span",{className:"hh-check-label",children:e})]})}function Rt({label:e,checked:t,disabled:n,onChange:o}){return(0,p.jsxs)("label",{className:"hh-check",children:[(0,p.jsx)("input",{type:"checkbox",checked:t,disabled:n,onChange:r=>o(r.target.checked)}),(0,p.jsx)("span",{className:"hh-check-label",children:e})]})}function Se({value:e,options:t,disabled:n,label:o,onChange:r}){return(0,p.jsx)("select",{className:"hh-select",value:e,disabled:n,"aria-label":o,onChange:s=>r(s.target.value),children:t.map(s=>(0,p.jsx)("option",{value:s.value,children:s.label},s.value))})}function Ie({label:e,meta:t,path:n,hint:o,checked:r,disabled:s,onChange:a}){return(0,p.jsxs)("label",{className:"hh-choice-option","data-disabled":s===!0,children:[(0,p.jsx)("input",{type:"radio",checked:r,disabled:s,onChange:()=>a()}),(0,p.jsxs)("span",{className:"hh-choice-label",children:[(0,p.jsx)("span",{children:e}),o]}),t===void 0?null:(0,p.jsx)("span",{className:"hh-choice-meta",children:t}),n===void 0?null:(0,p.jsx)("span",{className:"hh-choice-path",title:n,children:Oe(n)})]})}function _e({children:e}){return(0,p.jsxs)($,{tone:"accent",children:[(0,p.jsx)(dt,{size:10}),e]})}function ke({text:e,copyLabel:t,copiedLabel:n}){let[o,r]=(0,Tt.useState)(!1);return(0,p.jsxs)("div",{className:"hh-code-box",children:[(0,p.jsx)("textarea",{className:"hh-code-text",readOnly:!0,value:e,rows:Math.min(e.split(`
`).length,4)}),(0,p.jsx)("div",{className:"hh-btn-row",children:(0,p.jsx)(f,{variant:"ghost",onClick:()=>{Ct(e).then(r)},children:o?n:t})})]})}var i=require("react/jsx-runtime"),Hn={absent:"panelTokenWarnAbsent",present:"panelTokenWarnPresent",stale:"panelTokenWarnStale"};function Bn(e){if(e.token!=="enrolled")return e.token!=="unknown"?Hn[e.token]:e.url===null?void 0:"panelTokenWarnUnreachable"}function Fn(e,t){if(!e.ok)return t("panelTokenRegenerateFailed",{message:e.error.message});let n=e.value?.panel;return n!==void 0&&n.detail.length>0?n.detail:t("panelTokenRegenerated")}var Ln=new Set(["network","no-fetch","client"]);function Dn(e,t){return e.ok?e.value?.detail||t("panelStopped"):Ln.has(e.error.code)?t("panelStopping"):t("panelStopFailed",{message:e.error.message})}function Mn(e){let t=/(?:control )?port (\d{1,5}) is already in use/i.exec(e);if(t===null)return null;let n=Number(t[1]);return n>=1&&n<=65535?n:null}function Et(e,t,n){let o=n==="start"?"panelStartFailed":"panelReplaceFailed";if(!e.ok)return t(o,{message:e.error.message});let r=e.value;return r?.ok===!1?t(o,{message:r.detail??""}):r?.detail&&r.detail.length>0?r.detail:null}function On({value:e,current:t,label:n,hint:o,applyLabel:r,disabled:s,onChange:a}){let[l,d]=(0,q.useState)(e??"");(0,q.useEffect)(()=>{d(e??"")},[e]);let h=l.trim()===""?null:l.trim(),u=()=>{h!==e&&a(h)};return(0,i.jsxs)("div",{className:"hh-field-block",children:[(0,i.jsxs)("div",{className:"hh-field",children:[(0,i.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-home",children:n}),(0,i.jsx)("input",{id:"hh-panel-home",className:"hh-input",type:"text",spellCheck:!1,value:l,placeholder:t,disabled:s,onChange:b=>d(b.target.value),onKeyDown:b=>{b.key==="Enter"&&u()}}),(0,i.jsx)(f,{disabled:s||h===e,onClick:u,children:r})]}),(0,i.jsx)(m,{children:o})]})}function Vn({value:e,label:t,hint:n,invalidLabel:o,placeholder:r,disabled:s,onChange:a}){let[l,d]=(0,q.useState)(e===null?"":String(e));(0,q.useEffect)(()=>{d(e===null?"":String(e))},[e]);let h=l.trim()===""?null:Number(l),u=h!==null&&(!Number.isInteger(h)||h<1||h>65535),b=()=>{if(u){d(e===null?"":String(e));return}h!==e&&a(h)};return(0,i.jsxs)("div",{className:"hh-field-block",children:[(0,i.jsxs)("div",{className:"hh-field",children:[(0,i.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-port",children:t}),(0,i.jsx)("input",{id:"hh-panel-port",className:"hh-input",type:"number",value:l,placeholder:r,disabled:s,onChange:F=>d(F.target.value),onBlur:b,onKeyDown:F=>{F.key==="Enter"&&b()}})]}),(0,i.jsx)(m,{children:u?o:n})]})}function At({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s}){let a=t.panel,l=t.cli,d=t.instances??[],h=l?.prefer??t.settings.cli?.prefer??"pinned",[u,b]=(0,q.useState)(!1),[F,A]=(0,q.useState)(null),[k,T]=(0,q.useState)(null),[de,U]=(0,q.useState)(!1),[x,L]=(0,q.useState)(null),[re,z]=(0,q.useState)(null),[D,J]=(0,q.useState)(null),[fe,B]=(0,q.useState)(!1),[G,K]=(0,q.useState)(null),ae=Bn(a),V=l?.version??null,Z=V!==null&&a.version!==null,_=a.reachable&&Z&&V!==a.version,{dependency:g,global:Y}=l===void 0?{dependency:null,global:null}:Pt(l),R=l===void 0?[]:[`pnpm add -g home-hosted@${l.expectedRange}`,`npm install -g home-hosted@${l.expectedRange}`],ie=v=>{o(E=>({...E,cli:{...E.cli,prefer:v}}))},Te=async()=>{let v=await n("cli.installGlobal",()=>w("cli.installGlobal",{}));if(!v.ok){A(e("panelInstallFailed",{message:v.error.message}));return}let E=v.value;E?.ok===!1?A(E.output&&E.output.length>0?E.output:e("panelInstallFailed",{message:E.detail??""})):A(typeof E?.output=="string"?E.output:null)},Be=async()=>{T(Fn(await n("panel.reclaimToken",()=>w("panel.reclaimToken",{})),e))},Ne=async()=>{let v=await n("panel.resetPassword",()=>w("panel.resetPassword",{}));if(!v.ok){K(null),z(v.error.message);return}let E=v.value;K(typeof E?.password=="string"?E.password:null),z(null)},Re=async v=>{let E=v===null?null:Mn(v);if(E===null){J(null);return}let tt=await n("panel.portHolders",()=>w("panel.portHolders",{port:E}));if(!tt.ok){J(null);return}let nt=tt.value;J({port:nt.port,holders:nt.holders})},$e=async()=>{if(D===null)return;B(!1);let v=await n("panel.claimPort",()=>w("panel.claimPort",{port:D.port}));if(!v.ok){z(v.error.message);return}let E=v.value;if(E?.ok===!1){z(E.detail??"");return}J(null),await je()},je=async()=>{B(!1);let v=Et(await n("panel.start",()=>w("panel.start",{})),e,"start");z(v),await Re(v)},mn=async()=>{b(!1),z(Et(await n("panel.takeover",()=>w("panel.takeover",{})),e,"replace"))},fn=async()=>{U(!1),L(e("panelStopping")),L(Dn(await n("panel.stop",()=>w("panel.stop",{})),e))};return(0,i.jsxs)(ge,{icon:(0,i.jsx)(ot,{}),title:e("panelTitle"),children:[ae===void 0?null:(0,i.jsxs)(W,{tone:"warn",title:e("panelTokenWarningTitle"),children:[(0,i.jsx)("p",{children:e(ae)}),a.reachable||a.token==="unknown"?null:(0,i.jsx)("p",{children:e("panelTokenWarnPanelDown")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(f,{variant:"primary",busy:r==="panel.reclaimToken",onClick:()=>{Be()},children:e("panelTokenRegenerate")})})]}),k===null?null:(0,i.jsx)(m,{children:k}),G===null?null:(0,i.jsxs)(W,{tone:"warn",title:e("panelPasswordResetTitle"),children:[(0,i.jsx)("p",{children:e("panelPasswordResetBody")}),(0,i.jsx)(ke,{text:G,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelPasswordResetOnce")})]}),a.firstRunPassword===void 0?null:(0,i.jsx)(W,{tone:"warn",title:e("panelFirstRunPasswordTitle"),children:a.firstRunPassword.state==="recorded"?(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordBody")}),(0,i.jsx)(N,{label:e("panelFirstRunPasswordAccount"),children:(0,i.jsx)(Q,{children:a.firstRunPassword.account})}),(0,i.jsx)(ke,{text:a.firstRunPassword.password,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelFirstRunPasswordChange",{account:a.firstRunPassword.account})})]}):(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordLost")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(f,{variant:"primary",busy:r==="panel.resetPassword",onClick:()=>{Ne()},children:e("panelPasswordReset")})})]})}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsxs)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("panelCopy"),children:[(0,i.jsx)(Ie,{label:e("optionsPreferPinned"),hint:(0,i.jsx)(_e,{children:e("optionsRecommended")}),meta:g===null?void 0:H(g.version),path:g?.path??void 0,checked:h==="pinned",disabled:g===null||r==="settings",onChange:()=>ie("pinned")}),(0,i.jsx)(Ie,{label:e("optionsPreferGlobal"),meta:Y===null?void 0:H(Y.version),path:Y?.path??void 0,checked:h==="global",disabled:Y===null||r==="settings",onChange:()=>ie("global")})]}),(0,i.jsx)(m,{children:e("panelCopyHint")}),l.source==="config"?(0,i.jsx)(m,{children:e("optionsConfigOverride")}):null,l.source==="path"&&h!=="global"?(0,i.jsx)(m,{children:e("panelCliNotPinned",{range:l.expectedRange})}):null,l.supported?null:(0,i.jsx)(W,{tone:"warn",children:e("panelCliUnsupported")}),l.launcherPath!=null&&l.launcherVersion==null?(0,i.jsx)(W,{tone:"warn",children:e("panelCliLauncherFailed")}):null]}),d.length<=1?null:(0,i.jsxs)(he,{label:e("panelInstances",{count:d.length}),open:s==="detailed",children:[d.map(v=>(0,i.jsxs)(N,{label:v.managed?e("panelInstanceManaged"):e("panelInstanceOther"),children:[(0,i.jsx)(Q,{children:v.home}),v.url===null?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",(0,i.jsx)(me,{href:v.url,children:v.url})]}),` \xB7 ${v.running?e("stateAnswering"):e("stateNotAnswering")}`,v.version===null?null:` \xB7 ${v.version}`,v.hosting?` \xB7 ${e("panelInstanceHosts")}`:null]},v.home)),(0,i.jsx)(m,{children:e("panelInstancesHint")})]}),_?(0,i.jsx)(m,{children:e("panelOutdated")}):null,(0,i.jsxs)("div",{className:"hh-btn-row",children:[a.reachable?null:(0,i.jsx)(f,{variant:"primary",busy:r==="panel.start",onClick:()=>{je()},children:e("panelStart")}),a.reachable?(0,i.jsx)(f,{variant:"danger",disabled:r!==null,onClick:()=>U(!0),children:e("panelStop")}):null,_&&!u?(0,i.jsx)(f,{variant:"primary",onClick:()=>b(!0),children:e("panelReplace",{copy:e(h==="global"?"panelCopyGlobal":"panelCopyPinned")})}):null]}),x===null?null:(0,i.jsx)(m,{children:x}),re===null?null:(0,i.jsx)(Nt,{title:e("panelActionOutput"),output:re}),D===null?null:(0,i.jsxs)("div",{className:"hh-note","data-tone":"warn",role:"note",children:[(0,i.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,i.jsx)(we,{size:13})}),(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortConflictTitle",{port:String(D.port)})}),D.holders.length===0?(0,i.jsx)("p",{children:e("panelPortConflictGone")}):(0,i.jsx)("ul",{className:"hh-holder-list",children:D.holders.map(v=>(0,i.jsxs)("li",{children:[(0,i.jsx)(Q,{children:v.name??`pid ${String(v.pid)}`}),(0,i.jsx)("span",{className:"hh-item-meta",children:`pid ${String(v.pid)}`}),v.protected===!0?(0,i.jsx)($,{tone:"warn",children:e("panelPortConflictProtected")}):null]},v.pid))}),D.holders.length===0||D.holders.some(v=>v.protected!==!0)?fe?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelPortClaimTitle",{port:String(D.port)}),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortClaimTitle",{port:String(D.port)})}),(0,i.jsx)("p",{children:e("panelPortClaimBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(f,{onClick:()=>B(!1),children:e("confirmCancel")}),(0,i.jsx)(f,{variant:"danger",busy:r==="panel.claimPort",onClick:()=>{$e()},children:e("confirmClaimPort")})]})]})}):(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(f,{onClick:()=>{je()},children:e("retry")}),(0,i.jsx)(f,{variant:"danger",onClick:()=>B(!0),children:e("panelPortClaim",{port:String(D.port)})})]}):null]})]}),de?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelStopTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelStopTitle")}),(0,i.jsx)("p",{children:e("panelStopBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(f,{onClick:()=>U(!1),children:e("confirmCancel")}),(0,i.jsx)(f,{variant:"danger",busy:r==="panel.stop",onClick:()=>{fn()},children:e("confirmStop")})]})]})}):null,_&&u?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelTakeoverTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelTakeoverTitle")}),(0,i.jsx)("p",{children:e("panelTakeoverBody",{id:t.defaultEntryId??"dsh"})}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(f,{onClick:()=>b(!1),children:e("confirmCancel")}),(0,i.jsx)(f,{variant:"danger",busy:r==="panel.takeover",onClick:()=>{mn()},children:e("confirmReplace")})]})]})}):null,l!==void 0&&Y===null?(0,i.jsxs)(he,{label:e("optionsInstallLabel"),open:s==="detailed",children:[(0,i.jsx)(m,{children:e("optionsInstallHint")}),(0,i.jsx)(ke,{text:R.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("div",{className:"hh-btn-row",children:(0,i.jsx)(f,{busy:r==="cli.installGlobal",onClick:()=>{Te()},children:e("optionsInstall")})}),F===null?null:(0,i.jsx)("pre",{className:"hh-output",children:F})]}):null,(0,i.jsxs)(he,{label:e("details"),open:s==="detailed",children:[(0,i.jsx)(Vn,{value:t.settings.panel?.port??null,label:e("panelPort"),hint:a.reachable?e("panelPortHint"):e("panelPortFree"),invalidLabel:e("panelPortInvalid"),placeholder:a.configPort==null?void 0:String(a.configPort),disabled:a.reachable||r!==null,onChange:v=>o(E=>({...E,panel:{...E.panel,port:v}}))}),(0,i.jsx)(On,{value:t.settings.panel?.home??null,current:t.panelRoot??"",label:e("panelHomeField"),hint:t.panelRootSource==="env"?e("panelHomeEnv"):e("panelHomeHint"),applyLabel:e("panelHomeApply"),disabled:t.panelRootSource==="env"||r!==null,onChange:v=>o(E=>({...E,panel:{...E.panel,home:v}}))}),t.panelRootSource!=="legacy"?null:(0,i.jsx)(m,{children:e("panelRootLegacy")}),(0,i.jsxs)(N,{label:e("panelHome"),children:[(0,i.jsx)(Q,{children:a.home}),t.bootUnitName===void 0?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",t.bootUnitName]})]}),(0,i.jsx)(N,{label:e("panelUrl"),children:a.url===null?H(a.url):(0,i.jsx)(me,{href:a.url,children:a.url})}),(0,i.jsx)(N,{label:e("panelVersion"),children:H(a.version)}),(0,i.jsx)(N,{label:e("panelPid"),children:H(a.pid)}),(0,i.jsx)(N,{label:e("panelWriteVia"),children:e(St[a.writeVia]??"writeViaNone")}),(0,i.jsx)(N,{label:e("panelToken"),children:e(kt[a.token]??"tokenUnknown")}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(N,{label:e("panelCliSource"),children:`${e(xt[l.source]??"panelCliMissing")} \xB7 ${H(l.version)}`}),(0,i.jsx)(N,{label:e("panelCliPath"),children:(0,i.jsx)(Q,{children:H(l.path)})}),l.detail.length>0?(0,i.jsx)(m,{children:l.detail}):null]}),a.detail.length>0?(0,i.jsx)(m,{children:a.detail}):null]})]})}function _n(e,t){if(Object.is(e,t))return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}function It(e,t){let n={};for(let o of Object.keys(t)){let r=e[o],s=t[o];if(se(r)&&se(s)){let a=It(r,s);Object.keys(a).length>0&&(n[o]=a)}else _n(r,s)||(n[o]=s)}return n}function Ht(e,t){return It(e,t)}function Bt(e,t,n){let o=new Set(e);return n?o.add(t):o.delete(t),Ee.filter(r=>o.has(r))}var I=require("react/jsx-runtime");function Ft({t:e,status:t,updateSettings:n,busy:o,uiStyle:r}){let s=t.settings.agentTools,a=s.autoApprove??[],l=(d,h)=>{n(u=>({...u,agentTools:{...u.agentTools,autoApprove:Bt(u.agentTools.autoApprove??[],d,h)}}))};return(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(ue,{label:e("agentMaster"),checked:s.enabled,disabled:o==="settings",onChange:d=>n(h=>({...h,agentTools:{...h.agentTools,enabled:d}}))}),(0,I.jsxs)("div",{className:"hh-field-block",children:[(0,I.jsx)(ue,{label:e("reclaimAutoLabel"),checked:t.settings.reclaimToken!==!1,disabled:o==="settings",onChange:d=>n(h=>({...h,reclaimToken:d}))}),(0,I.jsx)(m,{children:e("reclaimAutoHint")})]}),(0,I.jsxs)("div",{className:"hh-field-block",children:[(0,I.jsx)(ue,{label:e("instancesNoticeLabel"),checked:t.settings.instancesNotice!==!1,disabled:o==="settings",onChange:d=>n(h=>({...h,instancesNotice:d}))}),(0,I.jsx)(m,{children:e("instancesNoticeHint")})]}),(0,I.jsx)(m,{children:e("agentApproval")}),r==="detailed"?(0,I.jsx)("div",{className:"hh-tool-cards",children:Ee.map(d=>(0,I.jsxs)("label",{className:"hh-tool-card",children:[(0,I.jsx)("input",{type:"checkbox",checked:a.includes(d),disabled:!s.enabled||o==="settings",onChange:h=>l(d,h.target.checked)}),(0,I.jsxs)("span",{className:"hh-tool-card-body",children:[(0,I.jsx)("span",{className:"hh-tool-card-head",children:(0,I.jsx)("span",{className:"hh-tool-card-name",children:e(qe[d])})}),(0,I.jsx)("span",{className:"hh-tool-card-desc",children:e(wt[d])})]})]},d))}):(0,I.jsx)("div",{className:"hh-tools",children:Ee.map(d=>(0,I.jsx)(Rt,{label:(0,I.jsx)("span",{className:"hh-check-text",children:e(qe[d])}),checked:a.includes(d),disabled:!s.enabled||o==="settings",onChange:h=>l(d,h)},d))})]})}var Wt=require("react");function Lt(e){return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}function Dt(e){if(typeof e!="object"||e===null)return null;let t=e.result;if(typeof t!="object"||t===null)return null;let{ok:n,detail:o,commands:r}=t;return n!==!1?null:{detail:typeof o=="string"?o:"",commands:Lt(r)}}function Mt(e){return typeof e!="object"||e===null||Array.isArray(e)?null:{ok:e.ok===!0,action:e.action==="uninstall"?"uninstall":"install",detail:typeof e.detail=="string"?e.detail:"",commands:Lt(e.commands),mechanism:e.mechanism??null}}var Wn=["enabled-running","enabled-failing","installed-disabled"];function Ot(e,t){let n=e.filter(s=>s.available).map(s=>s.mechanism),o=n.filter(s=>s!=="unsupported"),r=["auto",...o.length>0?o:n];return r.includes(t)||r.push(t),r}function Vt(e,t){return e!==null&&e!==t}function Un(e,t){return e===null||e.ok?!1:e.action==="install"?Wn.includes(t):t==="not-installed"}function _t(e,t,n,o){return e!==null&&e.state===n&&e.mechanism===o?e:t!==null&&t.mechanism!==o||Un(t,n)?null:t}var S=require("react/jsx-runtime");function Ut(e,t){return Ot(e.boot.candidates??[],e.settings.autostart.mechanism).map(n=>({value:n,label:n==="auto"?t("bootMechanismAuto"):n}))}function $t({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s}){let a=t.boot,l=t.settings.autostart,d=a.candidates??[],h=a.commands??[],[u,b]=(0,Wt.useState)(null),F=r==="boot.install"||r==="boot.uninstall",A=l.mechanism!=="auto"&&Vt(a.mechanism,l.mechanism),k=G=>d.find(K=>K.mechanism===G)?.reason??null,T=typeof a.recommended=="string"&&a.recommended.length>0&&a.recommended!==a.mechanism?a.recommended:null,de=T===null?e("bootMechanismAutoHint"):`${e("bootMechanismAutoHint")} ${e("bootMechanismAutoPicks",{mechanism:T})}`,U=l.mechanism==="auto"?de:k(l.mechanism),x=a.mechanism===null?null:k(a.mechanism),L=a.mechanism!==null,re=t.panel.reachable&&!A&&!L,z=t.panel.reachable&&A,D=G=>e(G==="install"?"bootActionInstall":"bootActionUninstall"),J=async G=>{let K=await n(`boot.${G}`,async()=>G==="install"?w("boot.install",l.mechanism==="auto"?{}:{mechanism:l.mechanism}):w("boot.uninstall",{}));if(!K.ok){b(null);return}let ae=Dt(K.value);b(ae===null?null:{ok:!1,action:G,detail:ae.detail,commands:ae.commands,state:a.state,mechanism:a.mechanism})},fe=Mt(l.lastAttempt),B=_t(u,fe,a.state,a.mechanism);return(0,S.jsxs)(S.Fragment,{children:[U!==null&&U.length>0?(0,S.jsx)(m,{children:U}):null,re?(0,S.jsx)(m,{children:e("bootHandover")}):null,z?(0,S.jsx)(W,{tone:"warn",children:e("bootSwitchRetires")}):null,(0,S.jsxs)("div",{className:"hh-btn-row",children:[(0,S.jsx)(f,{variant:L?"default":"primary",disabled:F||r==="settings"||l.mechanism==="unsupported"||L&&!A&&a.state==="enabled-running",busy:r==="boot.install",onClick:()=>{J("install")},children:e(A?"bootSwitchMode":"bootEnabled")}),(0,S.jsx)(f,{disabled:!L||F,busy:r==="boot.uninstall",onClick:()=>{J("uninstall")},children:e("bootUninstall")}),(0,S.jsx)(f,{variant:"ghost",busy:r==="boot.verify",onClick:()=>{n("boot.verify",()=>w("boot.verify",{}))},children:e("bootRecheck")})]}),l.enabled&&a.state==="not-installed"?(0,S.jsx)(W,{tone:"warn",children:e("bootRequestedNotInstalled")}):null,B!==null&&!B.ok?(0,S.jsxs)("div",{className:"hh-section-body",children:[(0,S.jsx)(Ve,{title:e("bootAttemptFailed",{action:D(B.action)}),detail:B.detail.length>0?B.detail:e("bootAttemptNoDetail")}),B.commands.length>0?(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(m,{children:e("bootAttemptCommands")}),(0,S.jsx)(ke,{text:B.commands.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null]}):null,B!==null&&B.ok?(0,S.jsx)(m,{children:e("bootAttemptSucceeded",{action:D(B.action),detail:B.detail})}):null,h.length>0?(0,S.jsxs)(he,{label:e("bootCommandsLabel"),open:s==="detailed",children:[(0,S.jsx)(m,{children:e("bootCommandsExplain")}),(0,S.jsx)(ke,{text:h.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null,(0,S.jsxs)(he,{label:e("details"),open:s==="detailed",children:[(0,S.jsx)(N,{label:e("bootState"),children:e(Me[a.state]??"bootStateUnsupported")}),(0,S.jsx)(N,{label:e("bootBootCapable"),children:a.bootCapable?e("yes"):e("no")}),(0,S.jsx)(N,{label:e("bootPrivileged"),children:a.privileged?e("yes"):e("no")}),(0,S.jsx)(N,{label:e("bootUnitPath"),children:(0,S.jsx)(Q,{children:H(a.unitPath)})}),(0,S.jsx)(N,{label:e("bootMechanism"),children:H(a.mechanism)}),x===null?null:(0,S.jsx)(m,{children:x}),a.detail.length>0?(0,S.jsx)(m,{children:a.detail}):null]})]})}var O=require("react/jsx-runtime");function jt(e){return e.defaultEntryId??"dsh"}function zt({t:e,status:t,run:n,busy:o}){let r=(t.entries??[]).filter(u=>u.intent.id!==jt(t)||t.settings.manageDsh&&t.surface!=="desktop"),s=t.settings.manageDsh===!0,a=t.boot.platform==="win32",l=t.surface==="desktop",d=jt(t),h=u=>{if(u){let b={id:d,autostart:!0};n("entries.apply",()=>w("entries.apply",{intents:[b]}))}else n("entries.remove",()=>w("entries.remove",{id:d}))};return(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(ue,{label:e("entriesManage",{id:d}),checked:l?!1:s,disabled:o!==null||l,onChange:h}),l?(0,O.jsx)(W,{tone:"warn",children:e("entriesManageDesktop",{id:d})}):(0,O.jsx)(m,{children:e("entriesManageNote",{id:d})}),a&&s&&!l?(0,O.jsx)(W,{tone:"warn",children:e("entriesManageWinWarning",{id:d})}):null,r.length===0?null:(0,O.jsx)("div",{className:"hh-list",children:r.map(u=>{let b=u.live;return(0,O.jsxs)("div",{className:"hh-item",children:[(0,O.jsxs)("span",{className:"hh-item-main",children:[(0,O.jsx)("span",{className:"hh-item-name",children:u.intent.id}),(0,O.jsx)($,{tone:u.exists?"ok":"bad",children:u.exists?e("entriesExists"):e("entriesMissing")}),(0,O.jsx)($,{children:u.managed?e("entriesManaged"):e("entriesUnmanaged")}),u.drift.length>0?(0,O.jsx)($,{tone:"warn",children:`${e("entriesDrift")} ${yt(u.drift)}`}):null]}),(0,O.jsx)("span",{className:"hh-item-spacer"}),u.intent.id===d&&u.managed&&b?.status==="conflict"?(0,O.jsxs)(f,{disabled:o!==null,onClick:()=>{window.confirm(e("restartDshConfirm",{id:d}))&&n("servers.restart",()=>w("servers.restart",{id:d,workspace:t.workspace,handoff:!0}))},children:[e("serversRestart")," ",d]}):null,(0,O.jsx)("span",{className:"hh-item-meta",children:b===null?e("entriesNotRunning"):`${H(b.status)}${b.pid===null?"":` \xB7 pid ${b.pid}`}`})]},u.intent.id)})})]})}var He=require("react");var ee=require("react/jsx-runtime"),$n={dsh:"~/.dsh/skills",agents:"~/.agents/skills",claude:"~/.claude/skills"};function jn(e,t,n){return t.installed?t.installedVersion===null?e("skillsInstalled"):n!==null&&t.installedVersion!==n?e("skillsInstalledOther",{installed:t.installedVersion,version:n}):e("skillsInstalledVersion",{version:t.installedVersion}):e("skillsNotInstalled")}function Gt({t:e,status:t,run:n,busy:o,updateSettings:r}){let[s,a]=(0,He.useState)(null),[l,d]=(0,He.useState)(null);(0,He.useEffect)(()=>{let k=!0;return a(null),d(null),w("skills.manage",{action:"status"}).then(T=>{k&&(T.ok?a(T.value):d(T.error.message))}).catch(T=>{k&&d(String(T))}),()=>{k=!1}},[t.settings.dshSkill,t.panelRoot]);let h=async k=>{let T=await n(`skills.${k}`,()=>w("skills.manage",{action:k}));T.ok?(a(T.value),d(null)):d(T.error.message)},u=s?.targets??[],F=u.filter(k=>k.id!=="dsh").some(k=>k.installed),A=o==="skills.install"||o==="skills.uninstall";return(0,ee.jsxs)(ee.Fragment,{children:[(0,ee.jsx)(ue,{label:e("skillsDshLabel"),checked:t.settings.dshSkill!==!1,disabled:o!==null,onChange:k=>r(T=>({...T,dshSkill:k}))}),(0,ee.jsx)(m,{children:e("skillsDshHint")}),l===null?null:(0,ee.jsx)(m,{children:l}),u.map(k=>(0,ee.jsx)("div",{className:"hh-field-block",children:(0,ee.jsx)($,{tone:k.installed?"ok":"idle",children:`${$n[k.id]??k.root} \u2014 ${jn(e,k,s?.version??null)}`})},k.id)),(0,ee.jsx)(m,{children:e("skillsOthersHint")}),(0,ee.jsx)("div",{className:"hh-field-block",children:(0,ee.jsx)(f,{variant:F?"default":"primary",busy:A,disabled:s===null,onClick:()=>{h(F?"uninstall":"install")},children:e(F?"skillsOthersRemove":"skillsOthersInstall")})})]})}var M=require("react/jsx-runtime");function Kt({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s}){let a=t.settings.autostart,l=r==="boot.install"||r==="boot.uninstall";return(0,M.jsxs)(ge,{icon:(0,M.jsx)(rt,{}),title:e("panelSettingsTitle"),children:[(0,M.jsx)(xe,{title:e("bootTitle"),note:e("bootSubsectionNote"),action:(0,M.jsx)(Se,{value:a.mechanism,options:Ut(t,e),label:e("bootMechanism"),disabled:r==="settings"||l,onChange:d=>o(h=>({...h,autostart:{...h.autostart,mechanism:d}}))}),children:(0,M.jsx)($t,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s})}),(0,M.jsx)(xe,{title:e("entriesTitle"),note:e("entriesSubsectionNote",{id:t.defaultEntryId??"dsh"}),children:(0,M.jsx)(zt,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s})})]})}function Yt({t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s}){let a=t.settings;return(0,M.jsxs)(ge,{icon:(0,M.jsx)(at,{}),title:e("pluginSettingsTitle"),children:[(0,M.jsxs)(xe,{title:e("pluginStartupTitle"),children:[(0,M.jsx)(ue,{label:e("pluginStartWithDsh"),checked:a.autostartWithDsh===!0,disabled:r==="settings",onChange:l=>o(d=>({...d,autostartWithDsh:l}))}),(0,M.jsx)(m,{children:e("pluginStartWithDshHint")}),(0,M.jsx)(m,{children:e("pluginStartWithDshVsBoot")}),t.startupStart===void 0||t.startupStart===null||t.startupStart.length===0?null:(0,M.jsx)(m,{children:e("pluginStartWithDshLast",{detail:t.startupStart})})]}),(0,M.jsx)(xe,{title:e("agentTitle"),children:(0,M.jsx)(Ft,{t:e,status:t,run:n,updateSettings:o,busy:r,uiStyle:s})}),(0,M.jsx)(xe,{title:e("skillsTitle"),children:(0,M.jsx)(Gt,{t:e,status:t,run:n,busy:r,updateSettings:o})})]})}var be=require("react");var qt=require("react");var C=require("react/jsx-runtime");function Je(e){return{id:e.id,label:e.label??"",command:e.command??"",args:(e.args??[]).join(`
`),cwd:e.cwd??"",port:e.port===null||e.port===void 0?"":String(e.port),autostart:e.autostart===void 0?"inherit":e.autostart?"on":"off",onPortConflict:e.onPortConflict??""}}function Jt(e){return e.split(`
`).map(t=>t.trim()).filter(t=>t.length>0)}function Ze(e){let t=e.trim();if(t.length===0)return null;let n=Number(t);return!Number.isInteger(n)||n<1||n>65535?"invalid":n}function Zt(e){return/^[a-z0-9][a-z0-9_-]*$/.test(e)}function zn(e,t){return e.length===t.length&&e.every((n,o)=>n===t[o])}function Xt(e){let t=e.id.trim(),n=e.command.trim();if(!Zt(t)||n.length===0)return null;let o={id:t,command:n},r=e.label.trim();r.length>0&&(o.label=r);let s=Jt(e.args);s.length>0&&(o.args=s);let a=e.cwd.trim();a.length>0&&(o.cwd=a);let l=Ze(e.port);return l!=="invalid"&&l!==null&&(o.port=l),e.autostart==="on"&&(o.autostart=!0),e.onPortConflict!==""&&(o.onPortConflict=e.onPortConflict),o}function Qt(e,t){let n={},o=t.label.trim();o!==(e.label??"")&&(n.label=o.length>0?o:null);let r=t.command.trim();r.length>0&&r!==(e.command??"")&&(n.command=r);let s=Jt(t.args);zn(s,e.args??[])||(n.args=s);let a=t.cwd.trim();a.length>0&&a!==(e.cwd??"")&&(n.cwd=a);let l=Ze(t.port);if(l!=="invalid"&&l!==(e.port??null)&&(n.port=l),t.autostart!=="inherit"){let d=t.autostart==="on";e.autostart!==d&&(n.autostart=d)}return t.onPortConflict!==""&&t.onPortConflict!==e.onPortConflict&&(n.onPortConflict=t.onPortConflict),Object.keys(n).length>0?n:null}function ve({label:e,hint:t,children:n}){return(0,C.jsxs)("div",{className:"hh-field-block",children:[(0,C.jsxs)("div",{className:"hh-field",children:[(0,C.jsx)("span",{className:"hh-field-label",children:e}),n]}),t===void 0?null:(0,C.jsx)(m,{children:t})]})}function Xe({t:e,title:t,initial:n,submitLabel:o,busy:r,lockId:s,onSubmit:a,onCancel:l}){let[d,h]=(0,qt.useState)(n),u=(x,L)=>h(re=>({...re,[x]:L})),b=d.id.trim(),F=!s&&b.length>0&&!Zt(b),A=Ze(d.port),k=!s&&b.length===0,T=d.command.trim().length===0,de=r||k||T||F||A==="invalid",U=e(k||T?"fieldRequired":F?"fieldIdInvalid":"fieldPortInvalid");return(0,C.jsx)("div",{className:"hh-note",role:"group","aria-label":t,children:(0,C.jsxs)("div",{className:"hh-note-body",children:[(0,C.jsx)("strong",{children:t}),(0,C.jsx)(ve,{label:e("fieldId"),hint:e("fieldIdHint"),children:(0,C.jsx)("input",{className:"hh-input",value:d.id,readOnly:s,disabled:r,onChange:x=>u("id",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldCommand"),children:(0,C.jsx)("input",{className:"hh-input",value:d.command,disabled:r,onChange:x=>u("command",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldArgs"),hint:e("fieldArgsHint"),children:(0,C.jsx)("textarea",{className:"hh-input",rows:3,value:d.args,disabled:r,onChange:x=>u("args",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldCwd"),children:(0,C.jsx)("input",{className:"hh-input",value:d.cwd,disabled:r,onChange:x=>u("cwd",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldLabel"),children:(0,C.jsx)("input",{className:"hh-input",value:d.label,disabled:r,onChange:x=>u("label",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldPort"),hint:e("fieldPortHint"),children:(0,C.jsx)("input",{className:"hh-input",type:"number",value:d.port,placeholder:"\u2014",disabled:r,onChange:x=>u("port",x.target.value)})}),(0,C.jsx)(ve,{label:e("fieldAutostart"),children:(0,C.jsx)(Se,{value:d.autostart,label:e("fieldAutostart"),disabled:r,options:[{value:"inherit",label:e("fieldInherit")},{value:"on",label:e("yes")},{value:"off",label:e("no")}],onChange:x=>u("autostart",x)})}),(0,C.jsx)(ve,{label:e("fieldOnPortConflict"),children:(0,C.jsx)(Se,{value:d.onPortConflict,label:e("fieldOnPortConflict"),disabled:r,options:[{value:"",label:e("fieldInherit")},...ft.map(x=>({value:x,label:x}))],onChange:x=>u("onPortConflict",x)})}),(0,C.jsx)(m,{children:e("serversEditorHint")}),de&&!r?(0,C.jsx)(m,{children:U}):null,(0,C.jsxs)("div",{className:"hh-btn-row",children:[(0,C.jsx)(f,{variant:"primary",busy:r,disabled:de,onClick:()=>a(d),children:o}),(0,C.jsx)(f,{variant:"ghost",disabled:r,onClick:l,children:e("confirmCancel")})]})]})})}var Gn=5e3;function Pe(e,t){let n=e[t];return typeof n=="number"&&Number.isFinite(n)?n:null}function en(e,t){let n=e[t];return typeof n=="string"&&n.length>0?n:null}function tn(e){let t=e/1e3;return`${Number.isInteger(t)?t:t.toFixed(1)}s`}function nn(e,t,n){if(!se(e))return te;if(e.enabled!==!0)return n("serversDisabled");let o=en(e,"mode"),r=se(e.http)?e.http:null,s;if(o==="http"||o===null&&r!==null){let l=(r===null?null:en(r,"path"))??"/",d=r===null?null:Pe(r,"expectStatus"),h=r===null?null:Pe(r,"expectStatusBelow");s=d!==null?n("serversHealthHttp",{status:d,path:l}):h!==null?n("serversHealthHttpBelow",{status:h,path:l}):n("serversHealthHttpProbe",{path:l})}else t!==null?s=n("serversHealthPort",{port:t}):s=n("serversHealthProbe");let a=Pe(e,"intervalMs");return a!==null&&a!==Gn?`${s} \xB7 ${n("serversHealthEvery",{seconds:tn(a)})}`:s}function on(e,t){if(!se(e))return te;if(e.enabled===!1)return t("serversDisabled");let n=Pe(e,"maxRetries"),o=Pe(e,"baseDelayMs"),r=Pe(e,"factor");return n===null||o===null||r===null?t("serversEnabled"):t("serversRestartSummary",{retries:n,base:tn(o),factor:r})}var Kn={"not-installed":"idle","installed-disabled":"warn","enabled-running":"ok","enabled-failing":"bad",unsupported:"idle"};function Yn(...e){return e.filter(t=>t!==null&&t.length>0).join(" \xB7 ")}function qn(e,t){let{panel:n}=e;return n.reachable?{key:"panel",tone:"ok",name:t("sigPanel"),state:t("stateAnswering"),meta:H(n.version),href:n.url}:{key:"panel",tone:e.lastError===null?"idle":"bad",name:t("sigPanel"),state:t("stateNotAnswering"),meta:n.home,href:null}}function Jn(e,t){let{boot:n}=e,r=e.settings.autostart.enabled&&n.state==="not-installed"?"warn":Kn[n.state]??"idle",s=n.mechanism??(e.settings.autostart.mechanism==="auto"?null:e.settings.autostart.mechanism);return{key:"autostart",tone:r,name:t("sigAutostart"),state:t(Me[n.state]??"bootStateUnsupported"),meta:s??"",href:null}}function Zn(e,t){let n=(e.entries??[]).filter(u=>u.intent.id===(e.defaultEntryId??"dsh")),o=t("sigEntry",{id:e.defaultEntryId??"dsh"}),r=e.settings.manageDsh===!0,s=e.surface==="desktop",a=n.filter(u=>!u.exists).length,l=n.filter(u=>u.drift.length>0).length,d=n.find(u=>u.live!==null)?.live??null;return{key:"entry",tone:s?"idle":r?a>0?"bad":l>0?"warn":d!==null?"ok":"warn":"idle",name:o,state:t(s?"stateWebOnly":r?"stateManaged":"stateNotManaged"),meta:!r||s?"":d===null?t("entriesNotRunning"):Yn(H(d.status),d.pid===null?null:`pid ${d.pid}`),href:null}}function rn(e,t){return[qn(e,t),Jn(e,t),Zn(e,t)]}function an(e,t){let n=e.filter(o=>o.status==="running").length;return t("serversCount",{running:n,total:e.length})}var c=require("react/jsx-runtime");function Ue(e,t){return{workspace:e,id:t}}function Xn(e,t){return{workspace:e,entry:t}}function Qn(e,t,n){return{workspace:e,id:t,patch:n}}function eo(e,t){return{workspace:e,id:t}}function ne(e,t,n){return`${t}:${e}/${n}`}function We(e,t){return t!==null&&t.workspace===e?t.value:null}function to({handoff:e,t,workspace:n,server:o,run:r,busy:s,offline:a,onEdit:l,onDelete:d,onFreePort:h}){let u=o.status==="running";return(0,c.jsxs)(c.Fragment,{children:[e?null:(0,c.jsx)(f,{variant:"ghost",disabled:a||u,busy:s===ne(n,"servers.start",o.id),onClick:()=>{r(ne(n,"servers.start",o.id),()=>w("servers.start",Ue(n,o.id)))},children:t("serversStart")}),(0,c.jsx)(f,{variant:"ghost",disabled:a||!u,busy:s===ne(n,"servers.stop",o.id),onClick:()=>{r(ne(n,"servers.stop",o.id),()=>w("servers.stop",Ue(n,o.id)))},children:t("serversStop")}),(0,c.jsx)(f,{variant:"ghost",disabled:a||!u&&!e,busy:s===ne(n,"servers.restart",o.id),onClick:()=>{e&&!window.confirm(t("restartDshConfirm",{id:o.id}))||r(ne(n,"servers.restart",o.id),()=>w("servers.restart",{...Ue(n,o.id),...e?{handoff:!0}:{}}))},children:t("serversRestart")}),(0,c.jsx)(f,{variant:"ghost",disabled:a,onClick:l,children:t("serversEdit")}),(0,c.jsx)(f,{variant:"ghost",disabled:a,onClick:d,children:t("serversDelete")}),e||o.config.port==null?null:(0,c.jsx)(f,{variant:"ghost",disabled:a,onClick:h,children:t("serversFreePort")})]})}function sn({t:e,server:t}){return t.stoppedByPanel===!0&&t.status==="stopped"?(0,c.jsx)("span",{title:e("serversStoppedByPanel"),children:(0,c.jsx)($,{tone:"warn",children:e("serversStopped")})}):(0,c.jsx)($,{tone:t.status==="running"?"ok":"idle",children:t.status})}function no({text:e}){return e.length===0?(0,c.jsx)(c.Fragment,{children:te}):(0,c.jsx)("span",{className:"hh-nowrap",title:e,children:(0,c.jsx)(Q,{children:e})})}function ln({t:e,status:t,run:n,busy:o,uiStyle:r,workspace:s,servers:a,serversError:l}){let d=!t.panel.reachable||o!==null,h=new Map(s===t.workspace?(t.entries??[]).map(g=>[g.intent.id,g.intent]):[]),[u,b]=(0,be.useState)(!1),[F,A]=(0,be.useState)(null),[k,T]=(0,be.useState)(null),[de,U]=(0,be.useState)(null),[x,L]=(0,be.useState)(null),re=We(s,F),z=We(s,k),D=We(s,de),J=We(s,x),fe=()=>{b(!0),A(null),T(null),U(null)},B=g=>{b(!1),A({workspace:s,value:g}),T(null),U(null)},G=()=>{b(!1),A(null)},K=async g=>{let Y=Xt(g);if(Y===null)return;(await n("servers.create",()=>w("servers.create",Xn(s,Y)))).ok&&G()},ae=async(g,Y,R)=>{let ie=Qt(R.config,Y);if(ie===null){A(null);return}(await n(ne(s,"servers.update",g),()=>w("servers.update",Qn(s,g,ie)))).ok&&A(null)},V=async g=>{T(null),await n(ne(s,"servers.delete",g),()=>w("servers.delete",eo(s,g)))},Z=async g=>{U(null);let Y=await n(ne(s,"servers.freePort",g.id),()=>w("servers.freePort",Ue(s,g.id)));if(!Y.ok){L({workspace:s,value:e("serversPortRefused",{message:Y.error.message})});return}let R=Y.value,ie=R?.port??g.config.port??te;if(R?.free===!0){L({workspace:s,value:e("serversPortFreed",{port:ie})});return}L({workspace:s,value:R?.skipped!==void 0&&R.skipped.length>0?e("serversPortSkipped"):e("serversPortHeld",{port:ie})})},_=D===null?null:a.find(g=>g.id===D)??null;return(0,c.jsxs)(ge,{icon:(0,c.jsx)(Le,{}),title:e("serversTitle"),action:(0,c.jsx)($,{children:an(a,e)}),children:[(0,c.jsxs)(m,{children:[`${e("serversWorkspace")} `,(0,c.jsx)(Q,{children:s})," \xB7 ",t.panel.url===null?e("serversHintNoPanel"):(0,c.jsxs)(c.Fragment,{children:[`${e("serversHintPanel")} `,(0,c.jsx)(me,{href:t.panel.url,children:t.panel.url})]})]}),l===null?null:(0,c.jsx)(Ve,{title:e("errorTitle"),detail:`${l.code} \u2014 ${l.message}`}),(0,c.jsx)("div",{className:"hh-btn-row",children:(0,c.jsx)(f,{variant:"primary",disabled:d||u,onClick:fe,children:e("serversAdd")})}),u?(0,c.jsx)(Xe,{t:e,title:e("serversCreateTitle"),initial:Je({id:"",command:""}),submitLabel:e("serversCreate"),busy:o==="servers.create",lockId:!1,onSubmit:g=>{K(g)},onCancel:G},"create"):null,_===null?null:(0,c.jsxs)(W,{tone:"warn",title:e("serversFreePortTitle",{port:H(_.config.port)}),children:[(0,c.jsx)("p",{children:e("serversFreePortBody")}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(f,{onClick:()=>U(null),children:e("confirmCancel")}),(0,c.jsx)(f,{variant:"danger",busy:o===ne(s,"servers.freePort",_.id),onClick:()=>{Z(_)},children:e("serversFreePortGo")})]})]}),J===null?null:(0,c.jsx)(m,{children:J}),a.length===0?(0,c.jsx)(m,{children:e("serversEmpty")}):(0,c.jsx)("div",{className:r==="detailed"?"hh-cards":"hh-list",children:a.map(g=>{let Y=g.status==="running",R=g.config,ie=re===g.id?(0,c.jsx)(Xe,{t:e,title:e("serversEditTitle",{id:g.id}),initial:Je(R),submitLabel:e("serversSave"),busy:o===ne(s,"servers.update",g.id),lockId:!0,onSubmit:Ne=>{ae(g.id,Ne,g)},onCancel:()=>A(null)},`edit:${g.id}`):null,Te=z===g.id?(0,c.jsxs)(W,{tone:"warn",title:e("serversDeleteTitle",{id:g.id}),children:[(0,c.jsx)("p",{children:e("serversDeleteBody",{workspace:s})}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(f,{onClick:()=>T(null),children:e("confirmCancel")}),(0,c.jsx)(f,{variant:"danger",busy:o===ne(s,"servers.delete",g.id),onClick:()=>{V(g.id)},children:e("serversDeleteGo")})]})]}):null,Be=(0,c.jsx)(to,{handoff:g.status==="conflict"&&t.settings.manageDsh===!0&&t.surface!=="desktop"&&s===t.workspace&&g.id===(t.defaultEntryId??"dsh"),t:e,workspace:s,server:g,run:n,busy:o,offline:d,onEdit:()=>B(g.id),onDelete:()=>{T({workspace:s,value:g.id}),A(null),b(!1)},onFreePort:()=>{U({workspace:s,value:g.id}),A(null),b(!1)}});if(r==="detailed"){let Ne=(R.args??[]).join(" "),Re=R.cwd??"",$e=h.get(g.id)?.persistent;return(0,c.jsxs)("article",{className:"hh-card",children:[(0,c.jsxs)("div",{className:"hh-card-head",children:[(0,c.jsx)("span",{className:"hh-item-name",children:g.id}),(0,c.jsx)(sn,{t:e,server:g}),$e===!0?(0,c.jsx)("span",{title:e("serversPersistentHint"),children:(0,c.jsx)($,{tone:"accent",children:e("serversPersistent")})}):null,(0,c.jsx)("span",{className:"hh-item-spacer"}),(0,c.jsx)("span",{className:"hh-item-actions",children:Be})]}),(0,c.jsxs)("div",{className:"hh-card-facts",children:[(0,c.jsx)(N,{label:e("serversUrl"),children:g.url===null?H(g.url):(0,c.jsx)(me,{href:g.url,children:g.url})}),(0,c.jsx)(N,{label:e("serversPid"),children:H(g.pid)}),(0,c.jsx)(N,{label:e("serversPort"),children:H(R.port)}),(0,c.jsx)(N,{label:e("serversAutostart"),children:R.autostart===void 0?te:R.autostart?e("yes"):e("no")})]}),(0,c.jsxs)(he,{label:e("serversConfiguration"),children:[(0,c.jsx)(N,{label:e("serversCommand"),children:R.command===void 0||R.command.length===0?te:(0,c.jsx)("span",{className:"hh-nowrap",title:R.command,children:(0,c.jsx)(Q,{children:R.command})})}),(0,c.jsx)(N,{label:e("serversArgs"),children:(0,c.jsx)(no,{text:Ne})}),(0,c.jsx)(N,{label:e("serversCwd"),children:Re.length===0?te:(0,c.jsx)("span",{className:"hh-nowrap",title:Re,children:(0,c.jsx)(Q,{children:Oe(Re)})})}),(0,c.jsx)(N,{label:e("serversOnPortConflict"),children:H(R.onPortConflict)}),(0,c.jsx)(N,{label:e("serversHealth"),children:nn(R.health,R.port??null,e)}),(0,c.jsx)(N,{label:e("serversRestartPolicy"),children:on(R.restart,e)})]}),(0,c.jsx)(he,{label:e("serversRawConfig"),children:(0,c.jsx)("pre",{className:"hh-output",children:JSON.stringify(R,null,2)})}),ie,Te]},g.id)}return(0,c.jsxs)(be.Fragment,{children:[(0,c.jsxs)("div",{className:"hh-item",children:[(0,c.jsxs)("span",{className:"hh-item-main",children:[(0,c.jsx)("span",{className:"hh-item-name",children:g.id}),(0,c.jsx)(sn,{t:e,server:g}),g.url===null?null:(0,c.jsx)(me,{href:g.url,children:g.url})]}),(0,c.jsx)("span",{className:"hh-item-spacer"}),g.pid===null?null:(0,c.jsx)("span",{className:"hh-item-meta",children:`${e("serversPid")} ${g.pid}`}),(0,c.jsx)("span",{className:"hh-item-actions",children:Be})]}),ie,Te]},g.id)})})]})}var X=require("react/jsx-runtime");function oo(e){let t=typeof e.label=="string"?e.label.trim():"";return t.length===0||t===e.id?e.id:`${e.id} \u2014 ${t}`}function ro(e,t){return e.source==="file"?t("workspacesCountsFile",{servers:e.servers}):t("workspacesCounts",{servers:e.servers,running:e.running})}function dn({t:e,status:t,viewing:n,onView:o}){let r=t.workspaces??[],s=t.workspace??mt,a=t.defaultEntryId??"dsh",l=t.legacyRoot===!0||(t.lastError??"").includes("pre-0.7"),d=r.some(h=>h.source==="file");return(0,X.jsxs)(ge,{icon:(0,X.jsx)(Le,{}),title:e("workspacesTitle"),action:(0,X.jsx)($,{tone:"accent",children:n}),children:[(0,X.jsx)(m,{children:e("workspacesHint",{id:a})}),r.length===0?(0,X.jsx)(m,{children:e("workspacesEmpty")}):(0,X.jsx)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("workspacesViewLabel"),children:r.map(h=>{let u=h.id===s?(0,X.jsx)(_e,{children:e("workspacesManagedTag")}):h.id===n?(0,X.jsx)($,{tone:"accent",children:e("workspacesViewingTag")}):void 0;return(0,X.jsx)(Ie,{label:oo(h),meta:ro(h,e),hint:u,checked:h.id===n,onChange:()=>o(h.id)},h.id)})}),d?(0,X.jsx)(W,{tone:"warn",children:e("workspacesDegraded")}):null,l?(0,X.jsx)(W,{tone:"warn",title:e("workspaceLegacyTitle"),children:(0,X.jsx)("p",{children:e("workspaceLegacyBody")})}):null]})}var Qe=`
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

.hh-hint-tight { margin: 0; }

.hh-code {
  font-family: var(--hh-code);
  font-size: 0.94em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.hh-strong { font-weight: 500; }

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
`;var y=require("react/jsx-runtime");function ao({signal:e}){return(0,y.jsxs)("div",{className:"hh-signal","data-tone":e.tone,children:[(0,y.jsx)("span",{className:"hh-signal-dot","aria-hidden":"true"}),(0,y.jsx)("span",{className:"hh-signal-name",children:e.name}),(0,y.jsx)("span",{className:"hh-signal-state",children:e.state}),e.meta.length===0&&e.href===null?null:(0,y.jsxs)("span",{className:"hh-signal-meta",children:[e.meta,e.href===null?null:(0,y.jsxs)(y.Fragment,{children:[e.meta.length===0?null:" \xB7 ",(0,y.jsx)(me,{href:e.href,children:e.href})]})]})]})}function cn(e){let t=ut(e.t),{data:n,error:o,loading:r,refresh:s}=bt(),[a,l]=(0,j.useState)(null),[d,h]=(0,j.useState)(null),[u,b]=(0,j.useState)(null),[F,A]=(0,j.useState)([]),[k,T]=(0,j.useState)(null),[de,U]=(0,j.useState)(0),x=(0,j.useRef)(null),L=u??n?.workspace??null,re=(0,j.useCallback)(async V=>{let Z=await w("servers.list",{workspace:V});Z.ok?(A(Z.value),T(null)):T(Z.error)},[]);(0,j.useEffect)(()=>{L!==null&&(x.current!==L&&(x.current=L,A([]),T(null)),re(L))},[L,de,re]);let z=(0,j.useCallback)((V,Z)=>(h(V),l(null),(async()=>{try{let _=await Z();return _.ok||l(_.error),_}catch(_){let g={code:"client",message:_ instanceof Error?_.message:String(_)};return l(g),{ok:!1,error:g}}finally{h(null),await s(),U(_=>_+1)}})()),[s]),D=(0,j.useCallback)(V=>{if(n===null)return;let Z=Ht(n.settings,V(n.settings));Object.keys(Z).length!==0&&z("settings",()=>vt(Z))},[n,z]),J=n?.settings.uiStyle??"detailed",[fe,B]=(0,j.useState)(J);(0,j.useEffect)(()=>{B(J)},[J]);let G=V=>{B(V),D(Z=>({...Z,uiStyle:V}))};if(n===null)return(0,y.jsxs)("div",{className:"hh-root",children:[(0,y.jsx)("style",{children:Qe}),r?(0,y.jsx)(m,{children:t("loading")}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(Ae,{error:o??{code:"status",message:t("statusUnavailable")},title:t("errorTitle")}),(0,y.jsx)("div",{className:"hh-btn-row",children:(0,y.jsx)(f,{onClick:()=>{s()},children:t("retry")})})]})]});let K={t,status:n,run:z,updateSettings:D,busy:d,uiStyle:fe},ae=L??n.workspace??"default";return(0,y.jsxs)("div",{className:"hh-root",children:[(0,y.jsx)("style",{children:Qe}),(0,y.jsxs)("header",{className:"hh-head",children:[(0,y.jsx)("span",{className:"hh-head-icon",children:(0,y.jsx)(Fe,{})}),(0,y.jsx)("h2",{className:"hh-title",children:t("tab")}),(0,y.jsx)("span",{className:"hh-head-spacer"}),(0,y.jsx)(Se,{value:fe,label:t("uiStyleLabel"),disabled:d==="settings",options:[{value:"detailed",label:t("uiStyleDetailed")},{value:"compact",label:t("uiStyleCompact")}],onChange:V=>G(V)}),(0,y.jsx)(f,{variant:"ghost",icon:(0,y.jsx)(it,{size:13}),busy:d==="status.refresh",onClick:()=>{z("status.refresh",()=>w("status",{refresh:!0}))},children:t("refresh")})]}),(0,y.jsx)("div",{className:"hh-signals","data-busy":d!==null,children:rn(n,t).map(V=>(0,y.jsx)(ao,{signal:V},V.key))}),n.lastError===null?null:(0,y.jsx)(Ae,{error:{code:"panel",message:n.lastError},title:t("errorTitle")}),(0,y.jsx)(Ae,{error:o,title:t("errorTitle")}),(0,y.jsx)(Ae,{error:a,title:t("errorTitle")}),(0,y.jsx)(At,{...K}),(0,y.jsx)(Yt,{...K}),(0,y.jsx)(Kt,{...K}),(0,y.jsx)(dn,{...K,viewing:ae,onView:b}),(0,y.jsx)(ln,{...K,workspace:ae,servers:F,serversError:k})]})}var Ce="data-dsh-home-hosted-nav-icon",io='[role="dialog"] nav button',ye=16;function so(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${Ge}"/></svg>`}function lo(){return`data:image/svg+xml,${encodeURIComponent(so())}`}function co(e,t){let n=String(t??"").trim();return n.length===0?!1:String(e??"").trim()===n}function po(e){return[`[${Ce}] svg { display: none; }`,`[${Ce}]::before {`,"  content: '';","  flex: none;",`  width: ${ye}px;`,`  height: ${ye}px;`,"  background-color: currentColor;",`  -webkit-mask-image: url("${e}");`,"  -webkit-mask-repeat: no-repeat;","  -webkit-mask-position: center;",`  -webkit-mask-size: ${ye}px ${ye}px;`,`  mask-image: url("${e}");`,"  mask-repeat: no-repeat;","  mask-position: center;",`  mask-size: ${ye}px ${ye}px;`,"}"].join(`
`)}function pn(e,t){if(typeof document>"u")return()=>{};let n=()=>{let r=document.createElement("style");r.setAttribute("data-plugin-css","dsh-home-hosted/settings-nav-icon"),r.textContent=po(lo()),document.head.append(r);let s=()=>{let l=t(),d=document.querySelectorAll(io),h=null;for(let u=0;u<d.length;u+=1){let b=d.item(u);b!==null&&(h===null&&co(b.textContent,l)?h=b:b.removeAttribute(Ce))}h?.setAttribute(Ce,"")};s();let a=new MutationObserver(s);return a.observe(document.body,{childList:!0,subtree:!0,characterData:!0}),()=>{a.disconnect();let l=document.querySelectorAll(`[${Ce}]`);for(let d=0;d<l.length;d+=1)l.item(d)?.removeAttribute(Ce);r.remove()}},o=()=>{};return typeof e.effect=="function"?e.effect(()=>{o=n()},"dsh-home-hosted: settings nav icon"):o=n(),()=>o()}var gn=require("react/jsx-runtime"),ho=["slots","locale"],hn="[dsh-home-hosted]";function oe(e,t){t===void 0?console.warn(`${hn} ${e}`):console.warn(`${hn} ${e}`,t)}function un(e,t){try{let n=e.get?.(t);if(n!=null)return n}catch{}try{let n=e[t];if(n!=null)return n}catch{}}function et(e,t,n){if(typeof e.effect=="function")try{e.effect(t,n);return}catch(o){oe(`registering the effect "${n}" failed`,o);return}try{t()}catch(o){oe(`the effect "${n}" failed`,o)}}function uo(e){try{let t=un(e,"locale"),n=ht(t);t===void 0?oe("the locale service is unavailable; the page keeps its bundled English copy"):et(e,()=>{let a=[];try{a.push(t.register(De,{en:Ke,zh:ct}))}catch(l){oe("registering the dictionaries failed",l)}return()=>{for(let l of a)try{l()}catch(d){oe("disposing a dictionary failed",d)}}},"dsh-home-hosted: dictionaries");let o=un(e,"slots");if(o===void 0){oe("the slots service is unavailable; the settings section was not registered");return}et(e,()=>{try{return o.inject("settings.section",()=>{try{return o.register({name:"settings.section",id:"home-hosted",order:60,label:()=>n("tab"),locale:De,inject:()=>({t:n})},cn)}catch(a){return oe("registering the settings section failed",a),()=>{}}})}catch(a){return oe("injecting into settings.section failed",a),()=>{}}},"dsh-home-hosted: settings section");let r,s=!1;et(e,()=>{let a=()=>{};try{a=o.inject("settings.section.icon",()=>{s=!0,r?.(),r=void 0;try{return o.register({name:"settings.section.icon",id:"home-hosted",order:60},(l={})=>(0,gn.jsx)(Fe,{size:l.size??ye}))}catch(l){return oe("registering the settings nav icon failed",l),()=>{}}})}catch(l){oe("injecting into settings.section.icon failed",l)}return()=>{try{a()}catch(l){oe("disposing the settings nav icon failed",l)}}},"dsh-home-hosted: settings nav icon"),s||(r=pn(e,()=>n("tab")))}catch(t){oe("client bootstrap failed",t)}}

return module.exports; } });
