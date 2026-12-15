window.__ModuleLoader__.load({ id: "dsh-home-hosted", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";var Ge=Object.defineProperty;var yn=Object.getOwnPropertyDescriptor;var Sn=Object.getOwnPropertyNames;var wn=Object.prototype.hasOwnProperty;var kn=(e,t)=>{for(var n in t)Ge(e,n,{get:t[n],enumerable:!0})},xn=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Sn(t))!wn.call(e,o)&&o!==n&&Ge(e,o,{get:()=>t[o],enumerable:!(r=yn(t,o))||r.enumerable});return e};var Pn=e=>xn(Ge({},"__esModule",{value:!0}),e);var vo={};kn(vo,{apply:()=>fo,inject:()=>mo});module.exports=Pn(vo);var x=require("react/jsx-runtime");function ce({size:e=14,children:t}){return(0,x.jsx)("svg",{width:e,height:e,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.4,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",children:t})}var je="M2.6 6.9 8 2.6l5.4 4.3M3.9 6.4v6.2a.6.6 0 0 0 .6.6h2.1V9.9h2.8v3.3h2.1a.6.6 0 0 0 .6-.6V6.4";function Me(e){return(0,x.jsx)(ce,{...e,children:(0,x.jsx)("path",{d:je})})}function rt(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("rect",{x:"2.2",y:"3",width:"11.6",height:"7.6",rx:"1.6"}),(0,x.jsx)("path",{d:"M6.6 13.4h2.8M8 10.6v2.8"})]})}function at(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("path",{d:"M8 2.4v5.2"}),(0,x.jsx)("path",{d:"M11.6 4.4a5 5 0 1 1-7.2 0"})]})}function st(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("rect",{x:"2.2",y:"2.8",width:"11.6",height:"10.4",rx:"1.6"}),(0,x.jsx)("path",{d:"M5.2 6.9l1.8 1.8-1.8 1.8M8.7 10.5h2.2"})]})}function Le(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("path",{d:"M8 2.3l5.4 2.9L8 8.1 2.6 5.2z"}),(0,x.jsx)("path",{d:"M2.6 8.6l5.4 2.9 5.4-2.9"}),(0,x.jsx)("path",{d:"M2.6 11.4l5.4 2.9 5.4-2.9"})]})}function it(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("path",{d:"M13.4 9.4A5.5 5.5 0 1 1 12.2 4.4"}),(0,x.jsx)("path",{d:"M12.8 1.7v2.9h-2.9"})]})}function lt(e){return(0,x.jsx)(ce,{...e,children:(0,x.jsx)("path",{d:"M6.2 3.8L10.4 8l-4.2 4.2"})})}function dt(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("path",{d:"M6.6 3.4H3.4v9.2h9.2V9.4"}),(0,x.jsx)("path",{d:"M9.4 3.4h3.2v3.2M12.6 3.4L7.8 8.2"})]})}function we(e){return(0,x.jsxs)(ce,{...e,children:[(0,x.jsx)("path",{d:"M8 2.6l5.7 10.2H2.3z"}),(0,x.jsx)("path",{d:"M8 6.4v3.1M8 11.5h.01"})]})}function ct(e){return(0,x.jsx)(ce,{...e,children:(0,x.jsx)("path",{d:"M3 8.4l3.3 3.3L13 5"})})}var Fe="homeHosted",Ke={tab:"Home Hosted",loading:"Loading\u2026",refresh:"Refresh",retry:"Retry",errorTitle:"Error",statusUnavailable:"The panel did not answer.",yes:"Yes",no:"No",copy:"Copy",copied:"Copied",details:"Details",uiStyleLabel:"Page style",uiStyleDetailed:"Detailed",uiStyleCompact:"Compact",workspacesTitle:"Workspaces",workspacesHint:"Every workspace this panel serves. Viewing one decides what this page lists.",workspacesViewLabel:"Workspace to view",workspacesEmpty:"The panel reports no workspaces yet.",workspacesManagedTag:"managed by the plugin",workspacesViewingTag:"viewing",workspacesCounts:"{servers} servers \xB7 {running} running",workspacesCountsFile:"{servers} in the config files",workspacesDegraded:"The panel is not answering, so these counts \u2014 and the entry list below \u2014 come from the workspace config files, not from live state.",workspaceLegacyTitle:"This state root still uses the pre-0.7 layout",workspaceLegacyBody:"home-hosted 0.8 no longer relocates it, and the plugin cannot read or write these files until they move into .hh. Install the latest 0.7.x once \u2014 its first run does the move \u2014 then start this release. Nothing has been changed or deleted.",sigPanel:"Panel",sigAutostart:"Autostart",sigEntry:"{id} entry",stateAnswering:"answering",stateNotAnswering:"not answering",stateManaged:"managed",stateNotManaged:"not managed",stateWebOnly:"web only",panelTitle:"Panel",panelCopy:"Which copy runs the panel",panelCopyHint:"The pinned copy ships with this plugin; the global one is on PATH.",optionsPreferPinned:"Pinned dependency",optionsPreferGlobal:"Global install",optionsRecommended:"recommended",optionsConfigOverride:"The plugin row sets homeHostedCommand, and that always wins.",optionsInstallLabel:"Install a global copy",optionsInstallHint:"No global install was found. Install the pinned range, then choose it above:",optionsInstall:"Install globally",panelHome:"Panel root",panelUrl:"URL",panelVersion:"Version",panelPid:"PID",panelWriteVia:"Writes via",panelToken:"API token",panelCliSource:"CLI",panelCliPath:"CLI path",panelCliConfig:"configured command",panelCliDependency:"pinned dependency",panelCliPathSource:"global install (PATH)",panelCliMissing:"not found",panelCliNotPinned:"This host resolved a global home-hosted instead of the pinned copy ({range}).",panelCliUnsupported:"This home-hosted is older than the oldest release the plugin supports.",panelCliLauncherFailed:"The boot launcher did not answer, so a boot entry may fail to start the panel.",panelPort:"Panel port",panelPortHint:"Only changeable while the panel is stopped.",panelPortFree:"Leave empty to use the port in the config.",panelPortInvalid:"Enter a port between 1 and 65535.",panelStart:"Start the panel",panelStop:"Stop the panel",panelStopTitle:"Stop the running panel?",panelStopBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. If an autostart entry is installed, it stops the panel itself, so it stays down.",panelStopping:"Stopping the panel\u2026",panelStopped:"The panel stopped.",panelStopFailed:"The panel did not stop: {message}",panelStartFailed:"The panel did not start: {message}",panelReplaceFailed:"The panel was not replaced: {message}",panelInstallFailed:"Installing home-hosted globally failed: {message}",panelRootLegacy:"Adopted from ~/.home-hosted. Set HHOSTED_HOME to give this dsh its own panel.",confirmStop:"Stop",panelOutdated:"Outdated panel",panelReplace:"Restart with {copy}",panelCopyPinned:"pinned dependency",panelCopyGlobal:"global install",panelTakeoverTitle:"Restart the running panel?",panelTakeoverBody:"Stops the panel and every non-persistent server it supervises. Persistent entries keep running. Needs the {id} entry adopted with autostart on.",confirmCancel:"Cancel",confirmReplace:"Restart",writeViaApi:"authenticated API",writeViaFile:"config file",writeViaNone:"unavailable",tokenEnrolled:"enrolled",tokenPresent:"present",tokenAbsent:"absent",tokenStale:"stale",tokenUnknown:"unknown",panelTokenWarningTitle:"The panel API token is missing or refused",panelTokenWarnAbsent:"This plugin has no API token for the panel, so it cannot read or write the panel; regenerate one.",panelTokenWarnPresent:"home-hosted holds an API token this plugin does not have, so the plugin cannot authenticate; regenerate one to replace it.",panelTokenWarnStale:"The panel refused this plugin's API token; regenerate it.",panelTokenWarnUnreachable:"The plugin could not reach the panel to check its API token, so it cannot read or write the panel; the panel may need starting.",panelTokenWarnPanelDown:"The panel is not answering right now, so it may need starting too.",panelTokenRegenerate:"Regenerate token",panelTokenRegenerated:"A fresh API token was enrolled for the panel.",panelTokenRegenerateFailed:"The token was not replaced: {message}",panelFirstRunPasswordTitle:"The panel is still using its first-run password",panelFirstRunPasswordBody:"home-hosted generated this password when the panel first started and prints it once, on the machine that started the panel. This plugin started it for you, so here it is.",panelFirstRunPasswordAccount:"Sign in as",panelFirstRunPasswordLost:"The generated password is still in use, but its text is no longer recorded \u2014 a restored backup keeps the hash, not always the text \u2014 so it cannot be read back. Set a new one below; you do not need a terminal.",panelPasswordReset:"Set a new password",panelPasswordResetTitle:"New panel password",panelPasswordResetBody:"This password is now the panel's. Sign in with it \u2014 the panel picks it up immediately, and anyone already signed in was signed out.",panelPasswordResetOnce:"Copy it now: it is shown once and is not stored anywhere.",panelFirstRunPasswordChange:'Sign in with the account "{account}" and this password, then change it in Global settings \u2192 Authentication.',panelInstances:"{count} panels found",panelInstanceManaged:"managed by this plugin",panelInstanceOther:"another panel",panelInstanceHosts:"hosts this dsh",panelInstancesHint:"This plugin drives only the managed one; the others are read from their state roots and never written to.",bootTitle:"Autostart",bootEnabled:"Enable autostart",bootUninstall:"Uninstall",bootSwitchMode:"Switch autostart",bootRecheck:"Re-check",bootMechanism:"Mechanism",bootMechanismAuto:"Automatic",bootMechanismAutoHint:"Picked from what this machine can actually use, preferring a mechanism that starts before you log in.",bootMechanismAutoPicks:"The next install would use {mechanism}.",bootState:"State",bootStateNotInstalled:"not installed",bootStateInstalledDisabled:"installed, off",bootStateEnabledRunning:"enabled, running",bootStateEnabledFailing:"enabled, failing",bootStateUnsupported:"unsupported",bootBootCapable:"Starts before login",bootPrivileged:"This process can install it",bootUnitPath:"Unit path",bootCommandsLabel:"Install by hand",bootCommandsExplain:"This process cannot elevate. Run these commands to install autostart:",bootRequestedNotInstalled:"Autostart is requested, but no boot entry is installed.",bootHandover:"Stops the panel this plugin started and starts it through the entry instead. Persistent entries keep running, so this session stays up; the page shows the panel again once it answers.",bootSwitchRetires:"Stops the panel and removes the previous autostart entry. Persistent entries keep running, so this session stays up; the page shows the panel again once the entry starts one.",bootActionInstall:"install",bootActionUninstall:"uninstall",bootAttemptFailed:"{action} failed",bootAttemptSucceeded:"{action} succeeded \u2014 {detail}",bootAttemptNoDetail:"The host did not explain the refusal.",bootAttemptCommands:"Run these yourself:",panelActionOutput:"Panel output",pluginStartupTitle:"Startup",panelPortConflictTitle:"Port {port} is in use, so the panel could not start",panelPortConflictGone:"Nothing is listening on that port any more \u2014 start the panel again.",panelPortConflictProtected:"managed here",panelPortClaim:"Free port {port}",panelPortClaimTitle:"Stop what holds port {port}?",panelPortClaimBody:"Those processes are stopped, and the panel is started again. Anything they were serving stops with them, and this cannot be undone.",confirmClaimPort:"Stop it and start the panel",panelSettingsTitle:"Panel settings",bootSubsectionNote:"Starts the panel at boot, before you sign in, whether or not dsh is running.",entriesSubsectionNote:"What this plugin manages inside the panel. The {id} entry is this dsh itself.",pluginSettingsTitle:"Plugin settings",pluginStartWithDsh:"Start the panel when dsh starts",pluginStartWithDshHint:"When dsh launches and the panel is not already answering, it is started for you, so it is ready when you open this page. Nothing is installed on your machine.",pluginStartWithDshVsBoot:"This only lasts while dsh runs. To keep the panel up through a reboot with no dsh at all, use Autostart under Panel settings instead.",pluginStartWithDshLast:"Last automatic start: {detail}",entriesTitle:"Managed entry",entriesManage:"Manage {id}",entriesManageNote:"Hands {id} to home-hosted: boot autostart, panel control, port reclaim.",entriesManageDesktop:"Available for dsh web only. Desktop starts its own profile, so it is never one of the panel's entries \u2014 servers are still managed here.",entriesManageWinWarning:"On Windows, `{id}` is managed via the `kill` onPortConflict policy, so when it is restarted detached by another plugin it may briefly fail to boot while home-hosted reclaims the process and port.",entriesEmpty:"{id} is not managed yet.",entriesExists:"exists",entriesMissing:"missing",entriesManaged:"managed",entriesUnmanaged:"unmanaged",entriesDrift:"drift",entriesNotRunning:"not running",agentTitle:"Agent tools",skillsTitle:"Agent skill (other agents)",agentCount:"{enabled} of {total} on",agentMaster:"Let the agent use these tools",agentApproval:"Tools that change something ask for approval first.",agentApprovalBadge:"approval",reclaimAutoLabel:"Regenerate token automatically",reclaimAutoHint:"A tool call that finds a refused token re-enrols one and retries instead of failing.",instancesNoticeLabel:"Tell the agent about other panels",instancesNoticeHint:"Adds the panel inventory to the agent's context, and asks which panel to act on when several exist.",agentToolStatus:"Status",agentToolWorkspacesList:"List workspaces",agentToolServersList:"List servers",agentToolServersLifecycle:"Start, stop, restart",agentToolServersEdit:"Create, update, delete",agentToolAutostartManage:"Manage boot autostart",agentToolUiManage:"Manage Panel UI",agentToolPanelLogs:"Panel Logs",agentToolSkillsManage:"Agent Skill",agentToolDescStatus:"Read the panel, the CLI copy in use and the managed entry. Nothing changes.",agentToolDescWorkspacesList:"List every workspace the panel serves, with its entry and running counts. A server id is only unique inside a workspace.",agentToolDescServersList:"List the servers of one workspace, with status, port and URL.",agentToolDescServersLifecycle:"Start, stop and restart supervised servers.",agentToolDescServersEdit:"Create, update and delete server entries.",agentToolDescAutostartManage:"Install or remove the boot entry that starts the panel.",agentToolDescUiManage:"Inspect, update, revert or install an official UI build.",agentToolDescPanelLogs:"Read the panel's own console output. Needs no API token, so it works when the panel is up but not answering.",agentToolDescSkillsManage:"Install the agent skill that lets coding agents outside dsh find this panel and its servers.",serversTitle:"Servers",serversCount:"{running} of {total} running",serversHintPanel:"Entries are managed in the home-hosted panel:",serversHintNoPanel:"Entries cannot be managed right now: the panel is not running.",serversEmpty:"The panel reports no servers.",serversStopped:"Stopped by the panel",serversStoppedByPanel:"The panel gave up on this entry because it never passed its health check. Starting it again clears the flag.",serversPid:"PID",serversUrl:"URL",serversCommand:"Command",serversArgs:"Args",serversCwd:"Working dir",serversPort:"Port",serversOnPortConflict:"On port conflict",serversAutostart:"Autostart",serversPersistent:"Persistent",serversPersistentHint:"Run by home-hosted's own nanny, so stopping or restarting the panel leaves it alive.",serversHealth:"Health",serversRestartPolicy:"Restart",serversConfiguration:"Configuration",serversRawConfig:"Raw config",serversDisabled:"disabled",serversEnabled:"enabled",serversHealthHttp:"HTTP {status} on {path}",serversHealthHttpBelow:"HTTP <{status} on {path}",serversHealthHttpProbe:"HTTP probe on {path}",serversHealthPort:"port {port}",serversHealthProbe:"port probe",serversHealthEvery:"every {seconds}",serversRestartSummary:"{retries} retries \xB7 {base} \u2192 \xD7{factor}",serversStart:"Start",serversStop:"Stop",serversRestart:"Restart",serversWorkspace:"Workspace",serversAdd:"Add server",serversEdit:"Edit",serversEditTitle:"Edit {id}",serversCreateTitle:"Add a server",serversEditorHint:"Only the fields you change are written. These are the common ones \u2014 the panel link above edits every field, including bootstrap, env files, resources and restart policy.",serversCreate:"Create",serversSave:"Save",serversDelete:"Delete",serversDeleteTitle:"Delete {id}?",serversDeleteBody:"This removes the entry from workspace {workspace}. A running server is stopped with it.",serversDeleteGo:"Delete",serversFreePort:"Free port",serversFreePortTitle:"Free port {port}?",serversFreePortBody:"Stops whatever holds the port, unless the panel supervises it. Processes get SIGTERM first, then a forced stop.",serversFreePortGo:"Free",serversPortFreed:"Port {port} is free.",serversPortHeld:"Port {port} is still held.",serversPortSkipped:"The listener belongs to a server the panel supervises, so it was left alone.",serversPortRefused:"The port was not freed: {message}",fieldId:"Id",fieldIdHint:"Lowercase letters, digits, `_` and `-`; unique inside the workspace.",fieldIdInvalid:"An id starts with a lowercase letter or digit and uses only a-z, 0-9, _ and -.",fieldLabel:"Label",fieldCommand:"Command",fieldArgs:"Arguments",fieldArgsHint:"One argument per line.",fieldCwd:"Working directory",fieldPort:"Port",fieldPortHint:"Empty means the entry has no port.",fieldPortInvalid:"Enter a port between 1 and 65535, or leave it empty.",fieldAutostart:"Start with the panel",fieldOnPortConflict:"On port conflict",fieldInherit:"Inherit",fieldRequired:"Id and command are required."},pt={tab:"Home Hosted",loading:"\u52A0\u8F7D\u4E2D\u2026",refresh:"\u5237\u65B0",retry:"\u91CD\u8BD5",errorTitle:"\u9519\u8BEF",statusUnavailable:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\u3002",yes:"\u662F",no:"\u5426",copy:"\u590D\u5236",copied:"\u5DF2\u590D\u5236",details:"\u8BE6\u60C5",uiStyleLabel:"\u9875\u9762\u6837\u5F0F",uiStyleDetailed:"\u8BE6\u7EC6",uiStyleCompact:"\u7D27\u51D1",workspacesTitle:"\u5DE5\u4F5C\u533A",workspacesHint:"\u6B64\u9762\u677F\u63D0\u4F9B\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u3002\u67E5\u770B\u54EA\u4E2A\u5C31\u5217\u51FA\u54EA\u4E2A\u3002",workspacesViewLabel:"\u8981\u67E5\u770B\u7684\u5DE5\u4F5C\u533A",workspacesEmpty:"\u9762\u677F\u5C1A\u672A\u62A5\u544A\u4EFB\u4F55\u5DE5\u4F5C\u533A\u3002",workspacesManagedTag:"\u7531\u63D2\u4EF6\u7BA1\u7406",workspacesViewingTag:"\u6B63\u5728\u67E5\u770B",workspacesCounts:"{servers} \u4E2A\u670D\u52A1\u5668 \xB7 {running} \u4E2A\u8FD0\u884C\u4E2D",workspacesCountsFile:"\u914D\u7F6E\u6587\u4EF6\u4E2D {servers} \u4E2A",workspacesDegraded:"\u9762\u677F\u6CA1\u6709\u54CD\u5E94\uFF0C\u56E0\u6B64\u8FD9\u4E9B\u8BA1\u6570\u2014\u2014\u4EE5\u53CA\u4E0B\u65B9\u7684\u6761\u76EE\u5217\u8868\u2014\u2014\u6765\u81EA\u5DE5\u4F5C\u533A\u914D\u7F6E\u6587\u4EF6\uFF0C\u800C\u4E0D\u662F\u5B9E\u65F6\u72B6\u6001\u3002",workspaceLegacyTitle:"\u8BE5\u72B6\u6001\u76EE\u5F55\u4ECD\u662F 0.7 \u4E4B\u524D\u7684\u5E03\u5C40",workspaceLegacyBody:"home-hosted 0.8 \u4E0D\u518D\u8FC1\u79FB\u8BE5\u5E03\u5C40\uFF0C\u5728\u8FD9\u4E9B\u6587\u4EF6\u79FB\u5165 .hh \u4E4B\u524D\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u5B83\u4EEC\u3002\u8BF7\u5148\u5B89\u88C5\u5E76\u8FD0\u884C\u4E00\u6B21\u6700\u65B0\u7684 0.7.x\u2014\u2014\u5B83\u9996\u6B21\u8FD0\u884C\u5373\u5B8C\u6210\u8FC1\u79FB\u2014\u2014\u7136\u540E\u542F\u52A8\u672C\u7248\u672C\u3002\u4E0D\u4F1A\u6539\u52A8\u6216\u5220\u9664\u4EFB\u4F55\u5185\u5BB9\u3002",sigPanel:"\u9762\u677F",sigAutostart:"\u5F00\u673A\u81EA\u542F",sigEntry:"{id} \u6761\u76EE",stateAnswering:"\u54CD\u5E94\u4E2D",stateNotAnswering:"\u672A\u54CD\u5E94",stateManaged:"\u5DF2\u63A5\u7BA1",stateNotManaged:"\u672A\u63A5\u7BA1",stateWebOnly:"\u4EC5 web",panelTitle:"\u9762\u677F",panelCopy:"\u7531\u54EA\u4E2A\u526F\u672C\u8FD0\u884C\u9762\u677F",panelCopyHint:"\u56FA\u5B9A\u526F\u672C\u968F\u63D2\u4EF6\u4E00\u8D77\u5B89\u88C5\uFF1B\u5168\u5C40\u526F\u672C\u6765\u81EA PATH\u3002",optionsPreferPinned:"\u56FA\u5B9A\u4F9D\u8D56",optionsPreferGlobal:"\u5168\u5C40\u5B89\u88C5",optionsRecommended:"\u63A8\u8350",optionsConfigOverride:"\u63D2\u4EF6\u884C\u4E2D\u7684 homeHostedCommand \u4F18\u5148\u7EA7\u6700\u9AD8\uFF0C\u59CB\u7EC8\u751F\u6548\u3002",optionsInstallLabel:"\u5B89\u88C5\u5168\u5C40\u526F\u672C",optionsInstallHint:"\u672A\u627E\u5230\u5168\u5C40\u5B89\u88C5\u3002\u5B89\u88C5\u56FA\u5B9A\u7248\u672C\u8303\u56F4\u540E\uFF0C\u5728\u4E0A\u65B9\u9009\u62E9\u5B83\uFF1A",optionsInstall:"\u5168\u5C40\u5B89\u88C5",panelHome:"\u9762\u677F\u6839\u76EE\u5F55",panelUrl:"URL",panelVersion:"\u7248\u672C",panelPid:"PID",panelWriteVia:"\u5199\u5165\u65B9\u5F0F",panelToken:"API \u4EE4\u724C",panelCliSource:"CLI",panelCliPath:"CLI \u8DEF\u5F84",panelCliConfig:"\u914D\u7F6E\u7684\u547D\u4EE4",panelCliDependency:"\u56FA\u5B9A\u7684\u4F9D\u8D56\u7248\u672C",panelCliPathSource:"\u5168\u5C40\u5B89\u88C5\uFF08PATH\uFF09",panelCliMissing:"\u672A\u627E\u5230",panelCliNotPinned:"\u6B64\u5BBF\u4E3B\u89E3\u6790\u5230\u7684\u662F\u5168\u5C40 home-hosted\uFF0C\u800C\u4E0D\u662F\u56FA\u5B9A\u526F\u672C\uFF08{range}\uFF09\u3002",panelCliUnsupported:"\u6B64 home-hosted \u65E9\u4E8E\u63D2\u4EF6\u652F\u6301\u7684\u6700\u8001\u7248\u672C\u3002",panelCliLauncherFailed:"\u5F00\u673A\u542F\u52A8\u5668\u6CA1\u6709\u5E94\u7B54\uFF0C\u5F00\u673A\u9879\u53EF\u80FD\u65E0\u6CD5\u542F\u52A8\u9762\u677F\u3002",panelPort:"\u9762\u677F\u7AEF\u53E3",panelPortHint:"\u4EC5\u5728\u9762\u677F\u505C\u6B62\u65F6\u53EF\u4FEE\u6539\u3002",panelPortFree:"\u7559\u7A7A\u5219\u4F7F\u7528\u914D\u7F6E\u6587\u4EF6\u4E2D\u7684\u7AEF\u53E3\u3002",panelPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\u3002",panelStart:"\u542F\u52A8\u9762\u677F",panelStop:"\u505C\u6B62\u9762\u677F",panelStopTitle:"\u505C\u6B62\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelStopBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u82E5\u5DF2\u5B89\u88C5\u81EA\u542F\u6761\u76EE\uFF0C\u505C\u6B62\u7531\u8BE5\u6761\u76EE\u6267\u884C\uFF0C\u56E0\u6B64\u4E0D\u4F1A\u518D\u88AB\u62C9\u8D77\u3002",panelStopping:"\u6B63\u5728\u505C\u6B62\u9762\u677F\u2026",panelStopped:"\u9762\u677F\u5DF2\u505C\u6B62\u3002",panelStopFailed:"\u9762\u677F\u672A\u80FD\u505C\u6B62\uFF1A{message}",panelStartFailed:"\u9762\u677F\u672A\u80FD\u542F\u52A8\uFF1A{message}",panelReplaceFailed:"\u9762\u677F\u672A\u80FD\u66FF\u6362\uFF1A{message}",panelInstallFailed:"\u5168\u5C40\u5B89\u88C5 home-hosted \u5931\u8D25\uFF1A{message}",panelRootLegacy:"\u6CBF\u7528\u4E86 ~/.home-hosted\u3002\u8BBE\u7F6E HHOSTED_HOME \u53EF\u8BA9\u6B64 dsh \u4F7F\u7528\u81EA\u5DF1\u7684\u9762\u677F\u3002",confirmStop:"\u505C\u6B62",panelOutdated:"\u9762\u677F\u5DF2\u8FC7\u65F6",panelReplace:"\u4F7F\u7528{copy}\u91CD\u542F",panelCopyPinned:"\u56FA\u5B9A\u4F9D\u8D56",panelCopyGlobal:"\u5168\u5C40\u5B89\u88C5",panelTakeoverTitle:"\u91CD\u542F\u6B63\u5728\u8FD0\u884C\u7684\u9762\u677F\uFF1F",panelTakeoverBody:"\u505C\u6B62\u9762\u677F\u53CA\u5176\u76D1\u7BA1\u7684\u6240\u6709\u975E\u6301\u4E45\u5316\u670D\u52A1\u5668\uFF1B\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002\u9700\u8981 {id} \u6761\u76EE\u5DF2\u88AB\u63A5\u7BA1\u4E14\u5DF2\u542F\u7528\u81EA\u542F\u3002",confirmCancel:"\u53D6\u6D88",confirmReplace:"\u91CD\u542F",writeViaApi:"\u5DF2\u8BA4\u8BC1 API",writeViaFile:"\u914D\u7F6E\u6587\u4EF6",writeViaNone:"\u4E0D\u53EF\u7528",tokenEnrolled:"\u5DF2\u767B\u8BB0",tokenPresent:"\u5DF2\u5B58\u5728",tokenAbsent:"\u4E0D\u5B58\u5728",tokenStale:"\u5DF2\u5931\u6548",tokenUnknown:"\u672A\u77E5",panelTokenWarningTitle:"\u9762\u677F API \u4EE4\u724C\u7F3A\u5931\u6216\u5DF2\u88AB\u62D2\u7EDD",panelTokenWarnAbsent:"\u672C\u63D2\u4EF6\u6CA1\u6709\u6B64\u9762\u677F\u7684 API \u4EE4\u724C\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E00\u4E2A\u3002",panelTokenWarnPresent:"home-hosted \u6301\u6709\u4E00\u4E2A\u672C\u63D2\u4EF6\u6CA1\u6709\u7684 API \u4EE4\u724C\uFF0C\u63D2\u4EF6\u65E0\u6CD5\u901A\u8FC7\u8BA4\u8BC1\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E00\u4E2A\u4EE5\u66FF\u6362\u5B83\u3002",panelTokenWarnStale:"\u9762\u677F\u62D2\u7EDD\u4E86\u672C\u63D2\u4EF6\u7684 API \u4EE4\u724C\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u3002",panelTokenWarnUnreachable:"\u672C\u63D2\u4EF6\u65E0\u6CD5\u8BBF\u95EE\u9762\u677F\u4EE5\u68C0\u67E5\u5176 API \u4EE4\u724C\uFF0C\u56E0\u6B64\u65E0\u6CD5\u8BFB\u53D6\u6216\u5199\u5165\u9762\u677F\uFF1B\u9762\u677F\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u3002",panelTokenWarnPanelDown:"\u9762\u677F\u5F53\u524D\u6CA1\u6709\u54CD\u5E94\uFF0C\u53EF\u80FD\u8FD8\u9700\u8981\u5148\u542F\u52A8\u9762\u677F\u3002",panelTokenRegenerate:"\u91CD\u65B0\u751F\u6210\u4EE4\u724C",panelTokenRegenerated:"\u5DF2\u4E3A\u9762\u677F\u767B\u8BB0\u65B0\u4EE4\u724C\u3002",panelTokenRegenerateFailed:"\u4EE4\u724C\u672A\u66FF\u6362\uFF1A{message}",panelFirstRunPasswordTitle:"\u9762\u677F\u4ECD\u5728\u4F7F\u7528\u9996\u6B21\u8FD0\u884C\u5BC6\u7801",panelFirstRunPasswordBody:"home-hosted \u5728\u9762\u677F\u9996\u6B21\u542F\u52A8\u65F6\u751F\u6210\u4E86\u6B64\u5BC6\u7801\uFF0C\u5E76\u4E14\u53EA\u5728\u542F\u52A8\u9762\u677F\u7684\u90A3\u53F0\u673A\u5668\u4E0A\u663E\u793A\u4E00\u6B21\u3002\u672C\u6B21\u662F\u7531\u672C\u63D2\u4EF6\u4E3A\u4F60\u542F\u52A8\u7684\uFF0C\u6240\u4EE5\u8FD9\u91CC\u663E\u793A\u51FA\u6765\u3002",panelFirstRunPasswordAccount:"\u767B\u5F55\u8D26\u53F7",panelFirstRunPasswordLost:"\u751F\u6210\u5BC6\u7801\u4ECD\u5728\u4F7F\u7528\uFF0C\u4F46\u5176\u660E\u6587\u5DF2\u4E0D\u518D\u8BB0\u5F55\u2014\u2014\u4ECE\u5907\u4EFD\u6062\u590D\u4F1A\u4FDD\u7559\u54C8\u5E0C\uFF0C\u4F46\u4E0D\u4E00\u5B9A\u4FDD\u7559\u660E\u6587\u2014\u2014\u56E0\u6B64\u65E0\u6CD5\u518D\u8BFB\u53D6\u3002\u8BF7\u5728\u4E0B\u65B9\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u65E0\u9700\u4F7F\u7528\u7EC8\u7AEF\u3002",panelPasswordReset:"\u8BBE\u7F6E\u65B0\u5BC6\u7801",panelPasswordResetTitle:"\u65B0\u7684\u9762\u677F\u5BC6\u7801",panelPasswordResetBody:"\u6B64\u5BC6\u7801\u73B0\u5728\u5373\u4E3A\u9762\u677F\u5BC6\u7801\uFF0C\u8BF7\u7528\u5B83\u767B\u5F55\u2014\u2014\u9762\u677F\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u5DF2\u767B\u5F55\u7684\u7528\u6237\u5747\u5DF2\u88AB\u767B\u51FA\u3002",panelPasswordResetOnce:"\u8BF7\u7ACB\u5373\u590D\u5236\uFF1A\u5B83\u53EA\u663E\u793A\u4E00\u6B21\uFF0C\u4E0D\u4F1A\u4FDD\u5B58\u5728\u4EFB\u4F55\u5730\u65B9\u3002",panelFirstRunPasswordChange:"\u8BF7\u4F7F\u7528\u8D26\u53F7\u300C{account}\u300D\u548C\u6B64\u5BC6\u7801\u767B\u5F55\uFF0C\u7136\u540E\u5728\u300C\u5168\u5C40\u8BBE\u7F6E \u2192 \u8EAB\u4EFD\u9A8C\u8BC1\u300D\u4E2D\u4FEE\u6539\u5B83\u3002",panelInstances:"\u53D1\u73B0 {count} \u4E2A\u9762\u677F",panelInstanceManaged:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelInstanceOther:"\u5176\u4ED6\u9762\u677F",panelInstanceHosts:"\u6258\u7BA1\u5F53\u524D dsh",panelInstancesHint:"\u672C\u63D2\u4EF6\u53EA\u9A71\u52A8\u88AB\u7BA1\u7406\u7684\u90A3\u4E00\u4E2A\uFF1B\u5176\u4ED6\u9762\u677F\u4EC5\u4ECE\u5176\u72B6\u6001\u76EE\u5F55\u8BFB\u53D6\uFF0C\u7EDD\u4E0D\u5199\u5165\u3002",bootTitle:"\u5F00\u673A\u81EA\u542F",bootEnabled:"\u542F\u7528\u5F00\u673A\u81EA\u542F",bootUninstall:"\u5378\u8F7D",bootSwitchMode:"\u5207\u6362\u81EA\u542F\u673A\u5236",bootRecheck:"\u91CD\u65B0\u68C0\u67E5",bootMechanism:"\u673A\u5236",bootMechanismAuto:"\u81EA\u52A8",bootMechanismAutoHint:"\u6839\u636E\u672C\u673A\u5B9E\u9645\u53EF\u7528\u7684\u65B9\u5F0F\u81EA\u52A8\u9009\u62E9\uFF0C\u4F18\u5148\u9009\u62E9\u5728\u767B\u5F55\u524D\u5373\u53EF\u542F\u52A8\u7684\u673A\u5236\u3002",bootMechanismAutoPicks:"\u4E0B\u6B21\u5B89\u88C5\u5C06\u4F7F\u7528 {mechanism}\u3002",bootState:"\u72B6\u6001",bootStateNotInstalled:"\u672A\u5B89\u88C5",bootStateInstalledDisabled:"\u5DF2\u5B89\u88C5\uFF0C\u672A\u542F\u7528",bootStateEnabledRunning:"\u5DF2\u542F\u7528\uFF0C\u8FD0\u884C\u4E2D",bootStateEnabledFailing:"\u5DF2\u542F\u7528\uFF0C\u542F\u52A8\u5931\u8D25",bootStateUnsupported:"\u4E0D\u652F\u6301",bootBootCapable:"\u767B\u5F55\u524D\u542F\u52A8",bootPrivileged:"\u672C\u8FDB\u7A0B\u53EF\u5B89\u88C5",bootUnitPath:"\u5355\u5143\u6587\u4EF6\u8DEF\u5F84",bootCommandsLabel:"\u624B\u52A8\u5B89\u88C5",bootCommandsExplain:"\u672C\u8FDB\u7A0B\u65E0\u6CD5\u63D0\u6743\u3002\u8BF7\u81EA\u884C\u6267\u884C\u4EE5\u4E0B\u547D\u4EE4\u6765\u5B89\u88C5\u81EA\u542F\uFF1A",bootRequestedNotInstalled:"\u5DF2\u8BF7\u6C42\u5F00\u673A\u81EA\u542F\uFF0C\u4F46\u5C1A\u672A\u5B89\u88C5\u4EFB\u4F55\u5F00\u673A\u9879\u3002",bootHandover:"\u505C\u6B62\u672C\u63D2\u4EF6\u542F\u52A8\u7684\u9762\u677F\uFF0C\u6539\u7531\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u9762\u677F\u6062\u590D\u5E94\u7B54\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootSwitchRetires:"\u505C\u6B62\u9762\u677F\u5E76\u79FB\u9664\u5148\u524D\u7684\u81EA\u542F\u9879\u3002\u6301\u4E45\u5316\u6761\u76EE\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u4F1A\u8BDD\u4E0D\u53D7\u5F71\u54CD\uFF1B\u8BE5\u5F00\u673A\u9879\u542F\u52A8\u65B0\u9762\u677F\u540E\u9875\u9762\u4F1A\u91CD\u65B0\u663E\u793A\u5B83\u3002",bootActionInstall:"\u5B89\u88C5",bootActionUninstall:"\u5378\u8F7D",bootAttemptFailed:"{action}\u5931\u8D25",bootAttemptSucceeded:"{action}\u6210\u529F \u2014 {detail}",bootAttemptNoDetail:"\u5BBF\u4E3B\u6CA1\u6709\u8BF4\u660E\u5931\u8D25\u539F\u56E0\u3002",bootAttemptCommands:"\u4F60\u53EF\u4EE5\u81EA\u884C\u8FD0\u884C\u4EE5\u4E0B\u547D\u4EE4\uFF1A",panelActionOutput:"\u9762\u677F\u8F93\u51FA",pluginStartupTitle:"\u542F\u52A8",panelPortConflictTitle:"\u7AEF\u53E3 {port} \u5DF2\u88AB\u5360\u7528\uFF0C\u9762\u677F\u65E0\u6CD5\u542F\u52A8",panelPortConflictGone:"\u8BE5\u7AEF\u53E3\u73B0\u5728\u6CA1\u6709\u76D1\u542C\u8FDB\u7A0B\u4E86\u2014\u2014\u8BF7\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002",panelPortConflictProtected:"\u7531\u672C\u63D2\u4EF6\u7BA1\u7406",panelPortClaim:"\u91CA\u653E\u7AEF\u53E3 {port}",panelPortClaimTitle:"\u505C\u6B62\u5360\u7528\u7AEF\u53E3 {port} \u7684\u8FDB\u7A0B\uFF1F",panelPortClaimBody:"\u5C06\u505C\u6B62\u8FD9\u4E9B\u8FDB\u7A0B\uFF0C\u5E76\u91CD\u65B0\u542F\u52A8\u9762\u677F\u3002\u5B83\u4EEC\u539F\u672C\u8FD0\u884C\u7684\u670D\u52A1\u4E5F\u4F1A\u4E00\u5E76\u505C\u6B62\uFF0C\u4E14\u65E0\u6CD5\u64A4\u9500\u3002",confirmClaimPort:"\u505C\u6B62\u5E76\u542F\u52A8\u9762\u677F",panelSettingsTitle:"\u9762\u677F\u8BBE\u7F6E",bootSubsectionNote:"\u5F00\u673A\u65F6\u542F\u52A8\u9762\u677F\u2014\u2014\u5728\u4F60\u767B\u5F55\u4E4B\u524D\uFF0C\u65E0\u8BBA dsh \u662F\u5426\u8FD0\u884C\u3002",entriesSubsectionNote:"\u672C\u63D2\u4EF6\u5728\u9762\u677F\u4E2D\u7BA1\u7406\u7684\u6761\u76EE\u3002\u5176\u4E2D {id} \u6761\u76EE\u5C31\u662F\u5F53\u524D\u8FD9\u4E2A dsh \u672C\u8EAB\u3002",pluginSettingsTitle:"\u63D2\u4EF6\u8BBE\u7F6E",pluginStartWithDsh:"dsh \u542F\u52A8\u65F6\u81EA\u52A8\u542F\u52A8\u9762\u677F",pluginStartWithDshHint:"\u5F53 dsh \u542F\u52A8\u4E14\u9762\u677F\u5C1A\u672A\u54CD\u5E94\u65F6\uFF0C\u4F1A\u81EA\u52A8\u4E3A\u4F60\u542F\u52A8\u9762\u677F\uFF0C\u6253\u5F00\u672C\u9875\u9762\u5373\u53EF\u4F7F\u7528\u3002\u4E0D\u4F1A\u5728\u4F60\u7684\u673A\u5668\u4E0A\u5B89\u88C5\u4EFB\u4F55\u4E1C\u897F\u3002",pluginStartWithDshVsBoot:"\u6B64\u9009\u9879\u4EC5\u5728 dsh \u8FD0\u884C\u65F6\u6709\u6548\u3002\u82E5\u5E0C\u671B\u91CD\u542F\u540E\u5373\u4F7F\u4E0D\u8FD0\u884C dsh \u9762\u677F\u4E5F\u4FDD\u6301\u5728\u7EBF\uFF0C\u8BF7\u4F7F\u7528\u300C\u9762\u677F\u8BBE\u7F6E\u300D\u4E2D\u7684\u300C\u5F00\u673A\u81EA\u542F\u300D\u3002",pluginStartWithDshLast:"\u4E0A\u6B21\u81EA\u52A8\u542F\u52A8\uFF1A{detail}",entriesTitle:"\u53D7\u7BA1\u6761\u76EE",entriesManage:"\u63A5\u7BA1 {id}",entriesManageNote:"\u628A {id} \u4EA4\u7ED9 home-hosted\uFF1A\u5F00\u673A\u81EA\u542F\u3001\u9762\u677F\u63A7\u5236\u3001\u7AEF\u53E3\u56DE\u6536\u3002",entriesManageDesktop:"\u4EC5\u9002\u7528\u4E8E dsh web\u3002Desktop \u542F\u52A8\u81EA\u5DF1\u7684 profile\uFF0C\u56E0\u6B64\u5B83\u6C38\u8FDC\u4E0D\u4F1A\u6210\u4E3A\u9762\u677F\u4E2D\u7684\u6761\u76EE\u2014\u2014\u670D\u52A1\u5668\u4ECD\u53EF\u5728\u6B64\u7BA1\u7406\u3002",entriesManageWinWarning:"\u5728 Windows \u4E0A\uFF0C`{id}` \u901A\u8FC7 `kill` \u7AEF\u53E3\u51B2\u7A81\u7B56\u7565\u7BA1\u7406\uFF1B\u5F53\u5B83\u88AB\u5176\u4ED6\u63D2\u4EF6\u4EE5\u5206\u79BB\u65B9\u5F0F\u91CD\u542F\u65F6\uFF0Chome-hosted \u56DE\u6536\u8FDB\u7A0B\u4E0E\u7AEF\u53E3\u671F\u95F4\u53EF\u80FD\u77ED\u6682\u65E0\u6CD5\u542F\u52A8\u3002",entriesEmpty:"\u5C1A\u672A\u63A5\u7BA1 {id}\u3002",entriesExists:"\u5B58\u5728",entriesMissing:"\u7F3A\u5931",entriesManaged:"\u5DF2\u63A5\u7BA1",entriesUnmanaged:"\u672A\u63A5\u7BA1",entriesDrift:"\u6F02\u79FB",entriesNotRunning:"\u672A\u8FD0\u884C",agentTitle:"Agent \u5DE5\u5177",skillsTitle:"Agent \u6280\u80FD\uFF08\u5176\u4ED6\u667A\u80FD\u4F53\uFF09",agentCount:"\u5DF2\u5F00\u542F {enabled}/{total}",agentMaster:"\u5141\u8BB8 Agent \u8C03\u7528\u8FD9\u4E9B\u5DE5\u5177",agentApproval:"\u4F1A\u6539\u53D8\u72B6\u6001\u7684\u5DE5\u5177\u5728\u8FD0\u884C\u524D\u4F1A\u8BF7\u6C42\u6279\u51C6\u3002",agentApprovalBadge:"\u9700\u6279\u51C6",reclaimAutoLabel:"\u88AB\u62D2\u7EDD\u65F6\u81EA\u52A8\u91CD\u65B0\u751F\u6210\u4EE4\u724C",reclaimAutoHint:"\u5DE5\u5177\u8C03\u7528\u9047\u5230\u88AB\u62D2\u7EDD\u7684\u4EE4\u724C\u65F6\u4F1A\u91CD\u65B0\u767B\u8BB0\u5E76\u91CD\u8BD5\uFF0C\u800C\u4E0D\u662F\u76F4\u63A5\u5931\u8D25\u3002",instancesNoticeLabel:"\u5411 Agent \u8BF4\u660E\u5176\u4ED6\u9762\u677F",instancesNoticeHint:"\u628A\u9762\u677F\u6E05\u5355\u52A0\u5165 Agent \u4E0A\u4E0B\u6587\uFF1B\u5B58\u5728\u591A\u4E2A\u9762\u677F\u65F6\u4F1A\u5148\u8BE2\u95EE\u8981\u64CD\u4F5C\u54EA\u4E00\u4E2A\u3002",agentToolStatus:"\u67E5\u770B\u72B6\u6001",agentToolWorkspacesList:"\u5217\u51FA\u5DE5\u4F5C\u533A",agentToolServersList:"\u5217\u51FA\u670D\u52A1\u5668",agentToolServersLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u3001\u91CD\u542F",agentToolServersEdit:"\u521B\u5EFA\u3001\u66F4\u65B0\u3001\u5220\u9664",agentToolAutostartManage:"\u7BA1\u7406\u5F00\u673A\u81EA\u542F",agentToolUiManage:"\u7BA1\u7406\u9762\u677F UI",agentToolPanelLogs:"\u9762\u677F\u65E5\u5FD7",agentToolSkillsManage:"Agent \u6280\u80FD",agentToolDescStatus:"\u8BFB\u53D6\u9762\u677F\u3001\u6B63\u5728\u4F7F\u7528\u7684 CLI \u526F\u672C\u548C\u53D7\u7BA1\u6761\u76EE\u3002\u4E0D\u6539\u53D8\u4EFB\u4F55\u72B6\u6001\u3002",agentToolDescWorkspacesList:"\u5217\u51FA\u9762\u677F\u63D0\u4F9B\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u53CA\u5176\u6761\u76EE\u6570\u548C\u8FD0\u884C\u6570\u3002\u670D\u52A1\u5668 id \u53EA\u5728\u5DE5\u4F5C\u533A\u5185\u552F\u4E00\u3002",agentToolDescServersList:"\u5217\u51FA\u67D0\u4E2A\u5DE5\u4F5C\u533A\u4E2D\u88AB\u76D1\u7BA1\u7684\u670D\u52A1\u5668\u53CA\u5176\u72B6\u6001\u3001\u7AEF\u53E3\u548C URL\u3002",agentToolDescServersLifecycle:"\u542F\u52A8\u3001\u505C\u6B62\u548C\u91CD\u542F\u53D7\u76D1\u7BA1\u7684\u670D\u52A1\u5668\u3002",agentToolDescServersEdit:"\u521B\u5EFA\u3001\u66F4\u65B0\u548C\u5220\u9664\u670D\u52A1\u5668\u6761\u76EE\u3002",agentToolDescAutostartManage:"\u5B89\u88C5\u6216\u79FB\u9664\u542F\u52A8\u9762\u677F\u7684\u5F00\u673A\u9879\u3002",agentToolDescUiManage:"\u67E5\u770B\u3001\u66F4\u65B0\u3001\u56DE\u9000\u6216\u5B89\u88C5\u5B98\u65B9 UI \u6784\u5EFA\u3002",agentToolDescPanelLogs:"\u8BFB\u53D6\u9762\u677F\u81EA\u8EAB\u7684\u63A7\u5236\u53F0\u8F93\u51FA\u3002\u65E0\u9700 API \u4EE4\u724C\uFF0C\u56E0\u6B64\u9762\u677F\u5728\u8FD0\u884C\u4F46\u65E0\u54CD\u5E94\u65F6\u4E5F\u80FD\u4F7F\u7528\u3002",agentToolDescSkillsManage:"\u5B89\u88C5 Agent \u6280\u80FD\uFF0C\u8BA9 dsh \u4E4B\u5916\u7684\u667A\u80FD\u4F53\u80FD\u53D1\u73B0\u672C\u9762\u677F\u53CA\u5176\u670D\u52A1\u5668\u3002",serversTitle:"\u670D\u52A1\u5668",serversCount:"{total} \u4E2A\u4E2D {running} \u4E2A\u8FD0\u884C\u4E2D",serversHintPanel:"\u5728 home-hosted \u9762\u677F\u4E2D\u7BA1\u7406\u6761\u76EE\uFF1A",serversHintNoPanel:"\u5F53\u524D\u65E0\u6CD5\u7BA1\u7406\u6761\u76EE\uFF1A\u9762\u677F\u6CA1\u6709\u8FD0\u884C\u3002",serversEmpty:"\u9762\u677F\u672A\u62A5\u544A\u4EFB\u4F55\u670D\u52A1\u5668\u3002",serversStopped:"\u88AB\u9762\u677F\u505C\u6B62",serversStoppedByPanel:"\u8BE5\u6761\u76EE\u59CB\u7EC8\u672A\u901A\u8FC7\u5065\u5EB7\u68C0\u67E5\uFF0C\u9762\u677F\u5DF2\u653E\u5F03\u5B83\u3002\u91CD\u65B0\u542F\u52A8\u5373\u53EF\u6E05\u9664\u6B64\u6807\u8BB0\u3002",serversPid:"PID",serversUrl:"URL",serversCommand:"\u547D\u4EE4",serversArgs:"\u53C2\u6570",serversCwd:"\u5DE5\u4F5C\u76EE\u5F55",serversPort:"\u7AEF\u53E3",serversOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",serversAutostart:"\u81EA\u542F",serversPersistent:"\u6301\u4E45\u5316",serversPersistentHint:"\u7531 home-hosted \u81EA\u5E26\u7684 nanny \u6258\u7BA1\uFF0C\u505C\u6B62\u6216\u91CD\u542F\u9762\u677F\u4E0D\u4F1A\u505C\u6B62\u5B83\u3002",serversHealth:"\u5065\u5EB7\u68C0\u67E5",serversRestartPolicy:"\u91CD\u542F",serversConfiguration:"\u914D\u7F6E",serversRawConfig:"\u539F\u59CB\u914D\u7F6E",serversDisabled:"\u5DF2\u505C\u7528",serversEnabled:"\u5DF2\u542F\u7528",serversHealthHttp:"HTTP {status} \u4E8E {path}",serversHealthHttpBelow:"HTTP <{status} \u4E8E {path}",serversHealthHttpProbe:"HTTP \u63A2\u6D4B {path}",serversHealthPort:"\u7AEF\u53E3 {port}",serversHealthProbe:"\u7AEF\u53E3\u63A2\u6D4B",serversHealthEvery:"\u6BCF {seconds}",serversRestartSummary:"{retries} \u6B21\u91CD\u8BD5 \xB7 {base} \u2192 \xD7{factor}",serversStart:"\u542F\u52A8",serversStop:"\u505C\u6B62",serversRestart:"\u91CD\u542F",serversWorkspace:"\u5DE5\u4F5C\u533A",serversAdd:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEdit:"\u7F16\u8F91",serversEditTitle:"\u7F16\u8F91 {id}",serversCreateTitle:"\u6DFB\u52A0\u670D\u52A1\u5668",serversEditorHint:"\u53EA\u5199\u5165\u4F60\u6539\u52A8\u7684\u5B57\u6BB5\u3002\u8FD9\u91CC\u53EA\u5217\u51FA\u5E38\u7528\u5B57\u6BB5\u2014\u2014\u4E0A\u65B9\u9762\u677F\u94FE\u63A5\u53EF\u7F16\u8F91\u5168\u90E8\u5B57\u6BB5\uFF0C\u5305\u62EC\u5F15\u5BFC\u547D\u4EE4\u3001\u73AF\u5883\u53D8\u91CF\u6587\u4EF6\u3001\u8D44\u6E90\u9650\u5236\u4E0E\u91CD\u542F\u7B56\u7565\u3002",serversCreate:"\u521B\u5EFA",serversSave:"\u4FDD\u5B58",serversDelete:"\u5220\u9664",serversDeleteTitle:"\u5220\u9664 {id}\uFF1F",serversDeleteBody:"\u8FD9\u4F1A\u4ECE\u5DE5\u4F5C\u533A {workspace} \u4E2D\u79FB\u9664\u8BE5\u6761\u76EE\uFF0C\u8FD0\u884C\u4E2D\u7684\u670D\u52A1\u5668\u4E5F\u4F1A\u968F\u4E4B\u505C\u6B62\u3002",serversDeleteGo:"\u5220\u9664",serversFreePort:"\u91CA\u653E\u7AEF\u53E3",serversFreePortTitle:"\u91CA\u653E\u7AEF\u53E3 {port}\uFF1F",serversFreePortBody:"\u505C\u6B62\u5360\u7528\u8BE5\u7AEF\u53E3\u7684\u8FDB\u7A0B\uFF0C\u9664\u975E\u5B83\u7531\u9762\u677F\u76D1\u7BA1\u3002\u8FDB\u7A0B\u5148\u6536\u5230 SIGTERM\uFF0C\u4E4B\u540E\u4F1A\u88AB\u5F3A\u5236\u505C\u6B62\u3002",serversFreePortGo:"\u91CA\u653E",serversPortFreed:"\u7AEF\u53E3 {port} \u5DF2\u91CA\u653E\u3002",serversPortHeld:"\u7AEF\u53E3 {port} \u4ECD\u88AB\u5360\u7528\u3002",serversPortSkipped:"\u8BE5\u76D1\u542C\u8005\u5C5E\u4E8E\u9762\u677F\u76D1\u7BA1\u7684\u670D\u52A1\u5668\uFF0C\u56E0\u6B64\u672A\u88AB\u52A8\u5B83\u3002",serversPortRefused:"\u7AEF\u53E3\u672A\u80FD\u91CA\u653E\uFF1A{message}",fieldId:"Id",fieldIdHint:"\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u3001`_` \u548C `-`\uFF1B\u5728\u5DE5\u4F5C\u533A\u5185\u552F\u4E00\u3002",fieldIdInvalid:"id \u4EE5\u5C0F\u5199\u5B57\u6BCD\u6216\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B a-z\u30010-9\u3001_ \u548C -\u3002",fieldLabel:"\u6807\u7B7E",fieldCommand:"\u547D\u4EE4",fieldArgs:"\u53C2\u6570",fieldArgsHint:"\u6BCF\u884C\u4E00\u4E2A\u53C2\u6570\u3002",fieldCwd:"\u5DE5\u4F5C\u76EE\u5F55",fieldPort:"\u7AEF\u53E3",fieldPortHint:"\u7559\u7A7A\u8868\u793A\u8BE5\u6761\u76EE\u6CA1\u6709\u7AEF\u53E3\u3002",fieldPortInvalid:"\u8BF7\u8F93\u5165 1 \u5230 65535 \u4E4B\u95F4\u7684\u7AEF\u53E3\uFF0C\u6216\u7559\u7A7A\u3002",fieldAutostart:"\u968F\u9762\u677F\u542F\u52A8",fieldOnPortConflict:"\u7AEF\u53E3\u51B2\u7A81\u65F6",fieldInherit:"\u7EE7\u627F",fieldRequired:"Id \u548C\u547D\u4EE4\u4E3A\u5FC5\u586B\u3002"};function Tn(e,t){return t===void 0?e:e.replace(/\{(\w+)\}/g,(n,r)=>Object.prototype.hasOwnProperty.call(t,r)?String(t[r]):n)}var ht=(e,t)=>Tn(Ke[e]??e,t);function ut(e){if(e!==void 0)try{let t=e.bind(Fe);if(typeof t=="function")return t}catch{}return ht}function gt(e,t=ht){return e===void 0?t:(n,r)=>{let o;try{o=e(n,r)}catch{o=void 0}return o===void 0||o.length===0||o===n?t(n,r):o}}var $=require("react");var pe=require("react");var mt="/home-hosted";var ft="default";function ie(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var vt=["block","warn","follow","reclaim","kill"];var ue=["status","workspaces_list","servers_list","servers_lifecycle","servers_edit","autostart_manage","ui_manage","panel_logs","skills_manage"],bt=["servers_lifecycle","servers_edit","autostart_manage","ui_manage","skills_manage"],Cn=3,wo={version:Cn,autostart:{enabled:!1,mechanism:"auto"},manageDsh:!1,entries:[],agentTools:{enabled:!0,allow:[...ue]},panel:{port:null},authNotice:!0,reclaimToken:!0,instancesNotice:!0,autostartWithDsh:!0,uiStyle:"detailed",cli:{prefer:"pinned"}};var Nn="/api";function le(e,t,n){return{ok:!1,error:n===void 0?{code:e,message:t}:{code:e,message:t,detail:n}}}function En(e){return e instanceof Error?e.message:String(e)}function Rn(e){if(!ie(e))return le("bad-response","The panel returned a non-object response");if(typeof e.v=="number"&&e.v!==1)return le("version-mismatch",`Response protocol v${e.v} does not match the expected v${1}`);let t=e.result;if(!ie(t))return le("bad-response","The panel returned no result");if(t.ok===!0)return"value"in t?{ok:!0,value:t.value}:le("bad-response","A successful response carried no value");if(t.ok===!1){let n=t.error;return ie(n)&&typeof n.message=="string"?le(typeof n.code=="string"?n.code:"error",n.message,n.detail):le("error","The panel reported a failure without a message")}return le("bad-response","The panel returned an unrecognised result")}async function S(e,t,n={}){let r=n.fetch??globalThis.fetch;if(typeof r!="function")return le("no-fetch","No fetch implementation is available");let o={v:1,endpoint:e,payload:t},a;try{a=await r(`${Nn}${mt}`,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(o)})}catch(l){return le("network",En(l))}if(!a.ok){let l=a.statusText.length>0?` ${a.statusText}`:"";return le("http",`HTTP ${a.status}${l}`)}let s;try{s=await a.json()}catch{return le("bad-json","The panel returned invalid JSON")}return Rn(s)}function yt(e,t={}){return S("settings.update",{patch:e},t)}var An=5e3;function St(e=An){let[t,n]=(0,pe.useState)(null),[r,o]=(0,pe.useState)(null),[a,s]=(0,pe.useState)(!0),l=(0,pe.useRef)(!0),d=(0,pe.useCallback)(async()=>{let h=await S("status",{});l.current&&(h.ok?(n(h.value),o(null)):o(h.error),s(!1))},[]);return(0,pe.useEffect)(()=>{l.current=!0,d();let h=setInterval(()=>{d()},e);return()=>{l.current=!1,clearInterval(h)}},[d,e]),{data:t,error:r,loading:a,refresh:d}}var X=require("react");var ee="\u2014";function R(e){if(e==null)return ee;let t=String(e);return t.length>0?t:ee}function wt(e){return e.length>0?e.map(In).join(", "):ee}function In(e){let t=e.replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").trim().toLowerCase();return t.length===0?e:t.charAt(0).toUpperCase()+t.slice(1)}function qe(e){return bt.includes(e)}var Je={status:"agentToolStatus",workspaces_list:"agentToolWorkspacesList",servers_list:"agentToolServersList",servers_lifecycle:"agentToolServersLifecycle",servers_edit:"agentToolServersEdit",autostart_manage:"agentToolAutostartManage",ui_manage:"agentToolUiManage",panel_logs:"agentToolPanelLogs",skills_manage:"agentToolSkillsManage"},kt={status:"agentToolDescStatus",workspaces_list:"agentToolDescWorkspacesList",servers_list:"agentToolDescServersList",servers_lifecycle:"agentToolDescServersLifecycle",servers_edit:"agentToolDescServersEdit",autostart_manage:"agentToolDescAutostartManage",ui_manage:"agentToolDescUiManage",panel_logs:"agentToolDescPanelLogs",skills_manage:"agentToolDescSkillsManage"},xt={api:"writeViaApi",file:"writeViaFile",none:"writeViaNone"},Pt={enrolled:"tokenEnrolled",present:"tokenPresent",absent:"tokenAbsent",stale:"tokenStale",unknown:"tokenUnknown"},De={"not-installed":"bootStateNotInstalled","installed-disabled":"bootStateInstalledDisabled","enabled-running":"bootStateEnabledRunning","enabled-failing":"bootStateEnabledFailing",unsupported:"bootStateUnsupported"},Tt={config:"panelCliConfig",dependency:"panelCliDependency",path:"panelCliPathSource",none:"panelCliMissing"};function Oe(e,t=52){if(e.length<=t)return e;let n=e.includes("\\")?"\\":"/",r=e.split(/[\\/]/).filter(l=>l.length>0);if(r.length<4)return e;let o=/^[A-Za-z]:$/.test(r[0]??"")?3:2;if(r.length<=o)return e;let s=`${/^[\\/]/.test(e)?n:""}${r.slice(0,o).join(n)}${n}\u2026${n}${r.slice(-2).join(n)}`;return s.length<e.length?s:e}function Ct(e){let t=n=>e.source===n&&e.path!==null?{source:n,path:e.path,version:e.version}:null;return{dependency:e.dependency??t("dependency"),global:e.global??t("path")}}var Et=require("react");async function Nt(e){try{if(typeof navigator<"u"&&navigator.clipboard!==void 0)return await navigator.clipboard.writeText(e),!0}catch{}return!1}var p=require("react/jsx-runtime");function Hn(...e){return e.filter(t=>typeof t=="string"&&t.length>0).join(" ")}function ge({icon:e,title:t,action:n,children:r}){return(0,p.jsxs)("section",{className:"hh-section",children:[(0,p.jsxs)("header",{className:"hh-section-head",children:[e===void 0?null:(0,p.jsx)("span",{className:"hh-section-icon",children:e}),(0,p.jsx)("h3",{className:"hh-section-title",children:t}),(0,p.jsx)("span",{className:"hh-section-rule","aria-hidden":"true"}),n===void 0?null:(0,p.jsx)("span",{className:"hh-section-action",children:n})]}),(0,p.jsx)("div",{className:"hh-section-body",children:r})]})}function Pe({title:e,note:t,children:n}){return(0,p.jsxs)("div",{className:"hh-subsection",children:[(0,p.jsx)("h4",{className:"hh-subsection-head",children:e}),t===void 0||t.length===0?null:(0,p.jsx)("p",{className:"hh-subsection-note",children:t}),n]})}function T({label:e,children:t}){return(0,p.jsxs)("div",{className:"hh-spec",children:[(0,p.jsx)("span",{className:"hh-spec-label",children:e}),(0,p.jsx)("span",{className:"hh-spec-value",children:t})]})}function Z({children:e}){return(0,p.jsx)("code",{className:"hh-code",children:e})}function f({children:e}){return typeof e=="string"&&e.length===0?null:(0,p.jsx)("p",{className:"hh-hint",children:e})}function A({tone:e,children:t}){return(0,p.jsx)("span",{className:"hh-chip","data-tone":e??"idle",children:t})}function me({href:e,children:t}){return(0,p.jsxs)("a",{className:"hh-link",href:e,target:"_blank",rel:"noreferrer noopener",children:[t??e,(0,p.jsx)("span",{className:"hh-link-icon","aria-hidden":"true",children:(0,p.jsx)(dt,{size:11})})]})}function he({label:e,open:t=!1,children:n}){return(0,p.jsxs)("details",{className:"hh-details",open:t||void 0,children:[(0,p.jsxs)("summary",{className:"hh-summary",children:[(0,p.jsx)("span",{className:"hh-chevron","aria-hidden":"true",children:(0,p.jsx)(lt,{size:12})}),e]}),(0,p.jsx)("div",{className:"hh-details-body",children:n})]})}function V({tone:e="bad",icon:t=!0,title:n,children:r}){return(0,p.jsxs)("div",{className:"hh-note","data-tone":e,role:e==="bad"?"alert":"note",children:[t?(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}):null,(0,p.jsxs)("div",{className:"hh-note-body",children:[n===void 0?null:(0,p.jsx)("span",{className:"hh-note-title",children:n}),typeof r=="string"?(0,p.jsx)("p",{children:r}):r]})]})}function Rt({title:e,output:t}){return(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:e}),(0,p.jsx)("pre",{className:"hh-output",children:Bn(t)})]})]})}function Bn(e){let t="";for(let n=0;n<e.length;n++){let r=e[n];if(r!=="\x1B"){t+=r;continue}let o=e[n+1];if(o==="[")for(n+=2;n<e.length&&!(e.charCodeAt(n)>=64&&e.charCodeAt(n)<=126);)n++;else if(o==="]"){for(n+=2;n<e.length&&e[n]!=="\x07"&&!(e[n]==="\x1B"&&e[n+1]==="\\");)n++;e[n]==="\x1B"&&n++}else n++}return t}function _e({title:e,detail:t}){return(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:e}),t.length>0?(0,p.jsx)("p",{children:t}):null]})]})}function Ae({error:e,title:t}){return e===null?null:(0,p.jsxs)("div",{className:"hh-note",role:"alert",children:[(0,p.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,p.jsx)(we,{size:13})}),(0,p.jsxs)("div",{className:"hh-note-body",children:[(0,p.jsx)("strong",{children:t}),(0,p.jsxs)("p",{children:[(0,p.jsx)("code",{children:e.code})," \u2014 ",e.message]})]})]})}function Mn(){return(0,p.jsx)("span",{className:"hh-spinner","aria-hidden":"true"})}function b({children:e,onClick:t,disabled:n,busy:r,variant:o="default",icon:a,title:s}){let l=n===!0||r===!0;return(0,p.jsxs)("button",{type:"button",className:Hn("hh-btn",o!=="default"&&`hh-btn-${o}`),onClick:t,disabled:l,title:s,children:[r===!0?(0,p.jsx)(Mn,{}):a,e]})}function ve({label:e,checked:t,disabled:n,onChange:r}){return(0,p.jsxs)("button",{type:"button",role:"switch",className:"hh-switch","aria-checked":t,disabled:n,onClick:()=>r(!t),children:[(0,p.jsx)("span",{className:"hh-switch-track","aria-hidden":"true",children:(0,p.jsx)("span",{className:"hh-switch-knob"})}),(0,p.jsx)("span",{className:"hh-check-label",children:e})]})}function At({label:e,checked:t,disabled:n,onChange:r}){return(0,p.jsxs)("label",{className:"hh-check",children:[(0,p.jsx)("input",{type:"checkbox",checked:t,disabled:n,onChange:o=>r(o.target.checked)}),(0,p.jsx)("span",{className:"hh-check-label",children:e})]})}function ke({value:e,options:t,disabled:n,label:r,onChange:o}){return(0,p.jsx)("select",{className:"hh-select",value:e,disabled:n,"aria-label":r,onChange:a=>o(a.target.value),children:t.map(a=>(0,p.jsx)("option",{value:a.value,children:a.label},a.value))})}function Ie({label:e,meta:t,path:n,hint:r,checked:o,disabled:a,onChange:s}){return(0,p.jsxs)("label",{className:"hh-choice-option","data-disabled":a===!0,children:[(0,p.jsx)("input",{type:"radio",checked:o,disabled:a,onChange:()=>s()}),(0,p.jsxs)("span",{className:"hh-choice-label",children:[(0,p.jsx)("span",{children:e}),r]}),t===void 0?null:(0,p.jsx)("span",{className:"hh-choice-meta",children:t}),n===void 0?null:(0,p.jsx)("span",{className:"hh-choice-path",title:n,children:Oe(n)})]})}function Ve({children:e}){return(0,p.jsxs)(A,{tone:"accent",children:[(0,p.jsx)(ct,{size:10}),e]})}function xe({text:e,copyLabel:t,copiedLabel:n}){let[r,o]=(0,Et.useState)(!1);return(0,p.jsxs)("div",{className:"hh-code-box",children:[(0,p.jsx)("textarea",{className:"hh-code-text",readOnly:!0,value:e,rows:Math.min(e.split(`
`).length,4)}),(0,p.jsx)("div",{className:"hh-btn-row",children:(0,p.jsx)(b,{variant:"ghost",onClick:()=>{Nt(e).then(o)},children:r?n:t})})]})}var i=require("react/jsx-runtime"),Ln={absent:"panelTokenWarnAbsent",present:"panelTokenWarnPresent",stale:"panelTokenWarnStale"};function Fn(e){if(e.token!=="enrolled")return e.token!=="unknown"?Ln[e.token]:e.url===null?void 0:"panelTokenWarnUnreachable"}function Dn(e,t){if(!e.ok)return t("panelTokenRegenerateFailed",{message:e.error.message});let n=e.value?.panel;return n!==void 0&&n.detail.length>0?n.detail:t("panelTokenRegenerated")}var On=new Set(["network","no-fetch","client"]);function _n(e,t){return e.ok?e.value?.detail||t("panelStopped"):On.has(e.error.code)?t("panelStopping"):t("panelStopFailed",{message:e.error.message})}function Vn(e){let t=/(?:control )?port (\d{1,5}) is already in use/i.exec(e);if(t===null)return null;let n=Number(t[1]);return n>=1&&n<=65535?n:null}function It(e,t,n){let r=n==="start"?"panelStartFailed":"panelReplaceFailed";if(!e.ok)return t(r,{message:e.error.message});let o=e.value;return o?.ok===!1?t(r,{message:o.detail??""}):o?.detail&&o.detail.length>0?o.detail:null}function Wn({value:e,label:t,hint:n,invalidLabel:r,placeholder:o,disabled:a,onChange:s}){let[l,d]=(0,X.useState)(e===null?"":String(e));(0,X.useEffect)(()=>{d(e===null?"":String(e))},[e]);let h=l.trim()===""?null:Number(l),g=h!==null&&(!Number.isInteger(h)||h<1||h>65535),m=()=>{if(g){d(e===null?"":String(e));return}h!==e&&s(h)};return(0,i.jsxs)("div",{className:"hh-field-block",children:[(0,i.jsxs)("div",{className:"hh-field",children:[(0,i.jsx)("label",{className:"hh-field-label",htmlFor:"hh-panel-port",children:t}),(0,i.jsx)("input",{id:"hh-panel-port",className:"hh-input",type:"number",value:l,placeholder:o,disabled:a,onChange:D=>d(D.target.value),onBlur:m,onKeyDown:D=>{D.key==="Enter"&&m()}})]}),(0,i.jsx)(f,{children:g?r:n})]})}function Ht({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.panel,l=t.cli,d=t.instances??[],h=l?.prefer??t.settings.cli?.prefer??"pinned",[g,m]=(0,X.useState)(!1),[D,I]=(0,X.useState)(null),[Q,W]=(0,X.useState)(null),[de,U]=(0,X.useState)(!1),[k,L]=(0,X.useState)(null),[re,z]=(0,X.useState)(null),[M,Y]=(0,X.useState)(null),[fe,H]=(0,X.useState)(!1),[G,j]=(0,X.useState)(null),ae=Fn(s),O=l?.version??null,q=O!==null&&s.version!==null,_=s.reachable&&q&&O!==s.version,{dependency:u,global:K}=l===void 0?{dependency:null,global:null}:Ct(l),N=l===void 0?[]:[`pnpm add -g home-hosted@${l.expectedRange}`,`npm install -g home-hosted@${l.expectedRange}`],se=v=>{r(E=>({...E,cli:{...E.cli,prefer:v}}))},Ne=async()=>{let v=await n("cli.installGlobal",()=>S("cli.installGlobal",{}));if(!v.ok){I(e("panelInstallFailed",{message:v.error.message}));return}let E=v.value;E?.ok===!1?I(E.output&&E.output.length>0?E.output:e("panelInstallFailed",{message:E.detail??""})):I(typeof E?.output=="string"?E.output:null)},Be=async()=>{W(Dn(await n("panel.reclaimToken",()=>S("panel.reclaimToken",{})),e))},Ee=async()=>{let v=await n("panel.resetPassword",()=>S("panel.resetPassword",{}));if(!v.ok){j(null),z(v.error.message);return}let E=v.value;j(typeof E?.password=="string"?E.password:null),z(null)},Re=async v=>{let E=v===null?null:Vn(v);if(E===null){Y(null);return}let nt=await n("panel.portHolders",()=>S("panel.portHolders",{port:E}));if(!nt.ok){Y(null);return}let ot=nt.value;Y({port:ot.port,holders:ot.holders})},$e=async()=>{if(M===null)return;H(!1);let v=await n("panel.claimPort",()=>S("panel.claimPort",{port:M.port}));if(!v.ok){z(v.error.message);return}let E=v.value;if(E?.ok===!1){z(E.detail??"");return}Y(null),await ze()},ze=async()=>{H(!1);let v=It(await n("panel.start",()=>S("panel.start",{})),e,"start");z(v),await Re(v)},vn=async()=>{m(!1),z(It(await n("panel.takeover",()=>S("panel.takeover",{})),e,"replace"))},bn=async()=>{U(!1),L(e("panelStopping")),L(_n(await n("panel.stop",()=>S("panel.stop",{})),e))};return(0,i.jsxs)(ge,{icon:(0,i.jsx)(rt,{}),title:e("panelTitle"),children:[ae===void 0?null:(0,i.jsxs)(V,{tone:"warn",title:e("panelTokenWarningTitle"),children:[(0,i.jsx)("p",{children:e(ae)}),s.reachable||s.token==="unknown"?null:(0,i.jsx)("p",{children:e("panelTokenWarnPanelDown")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.reclaimToken",onClick:()=>{Be()},children:e("panelTokenRegenerate")})})]}),Q===null?null:(0,i.jsx)(f,{children:Q}),G===null?null:(0,i.jsxs)(V,{tone:"warn",title:e("panelPasswordResetTitle"),children:[(0,i.jsx)("p",{children:e("panelPasswordResetBody")}),(0,i.jsx)(xe,{text:G,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelPasswordResetOnce")})]}),s.firstRunPassword===void 0?null:(0,i.jsx)(V,{tone:"warn",title:e("panelFirstRunPasswordTitle"),children:s.firstRunPassword.state==="recorded"?(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordBody")}),(0,i.jsx)(T,{label:e("panelFirstRunPasswordAccount"),children:(0,i.jsx)(Z,{children:s.firstRunPassword.account})}),(0,i.jsx)(xe,{text:s.firstRunPassword.password,copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("p",{children:e("panelFirstRunPasswordChange",{account:s.firstRunPassword.account})})]}):(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("p",{children:e("panelFirstRunPasswordLost")}),(0,i.jsx)("div",{className:"hh-note-actions",children:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.resetPassword",onClick:()=>{Ee()},children:e("panelPasswordReset")})})]})}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsxs)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("panelCopy"),children:[(0,i.jsx)(Ie,{label:e("optionsPreferPinned"),hint:(0,i.jsx)(Ve,{children:e("optionsRecommended")}),meta:u===null?void 0:R(u.version),path:u?.path??void 0,checked:h==="pinned",disabled:u===null||o==="settings",onChange:()=>se("pinned")}),(0,i.jsx)(Ie,{label:e("optionsPreferGlobal"),meta:K===null?void 0:R(K.version),path:K?.path??void 0,checked:h==="global",disabled:K===null||o==="settings",onChange:()=>se("global")})]}),(0,i.jsx)(f,{children:e("panelCopyHint")}),l.source==="config"?(0,i.jsx)(f,{children:e("optionsConfigOverride")}):null,l.source==="path"&&h!=="global"?(0,i.jsx)(f,{children:e("panelCliNotPinned",{range:l.expectedRange})}):null,l.supported?null:(0,i.jsx)(V,{tone:"warn",children:e("panelCliUnsupported")}),l.launcherPath!=null&&l.launcherVersion==null?(0,i.jsx)(V,{tone:"warn",children:e("panelCliLauncherFailed")}):null]}),(0,i.jsx)(Wn,{value:t.settings.panel?.port??null,label:e("panelPort"),hint:s.reachable?e("panelPortHint"):e("panelPortFree"),invalidLabel:e("panelPortInvalid"),placeholder:s.configPort==null?void 0:String(s.configPort),disabled:s.reachable||o!==null,onChange:v=>r(E=>({...E,panel:{...E.panel,port:v}}))}),t.panelRootSource!=="legacy"?null:(0,i.jsx)(f,{children:e("panelRootLegacy")}),d.length<=1?null:(0,i.jsxs)(he,{label:e("panelInstances",{count:d.length}),open:a==="detailed",children:[d.map(v=>(0,i.jsxs)(T,{label:v.managed?e("panelInstanceManaged"):e("panelInstanceOther"),children:[(0,i.jsx)(Z,{children:v.home}),v.url===null?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",(0,i.jsx)(me,{href:v.url,children:v.url})]}),` \xB7 ${v.running?e("stateAnswering"):e("stateNotAnswering")}`,v.version===null?null:` \xB7 ${v.version}`,v.hosting?` \xB7 ${e("panelInstanceHosts")}`:null]},v.home)),(0,i.jsx)(f,{children:e("panelInstancesHint")})]}),_?(0,i.jsx)(f,{children:e("panelOutdated")}):null,(0,i.jsxs)("div",{className:"hh-btn-row",children:[s.reachable?null:(0,i.jsx)(b,{variant:"primary",busy:o==="panel.start",onClick:()=>{ze()},children:e("panelStart")}),s.reachable?(0,i.jsx)(b,{variant:"danger",disabled:o!==null,onClick:()=>U(!0),children:e("panelStop")}):null,_&&!g?(0,i.jsx)(b,{variant:"primary",onClick:()=>m(!0),children:e("panelReplace",{copy:e(h==="global"?"panelCopyGlobal":"panelCopyPinned")})}):null]}),k===null?null:(0,i.jsx)(f,{children:k}),re===null?null:(0,i.jsx)(Rt,{title:e("panelActionOutput"),output:re}),M===null?null:(0,i.jsxs)("div",{className:"hh-note","data-tone":"warn",role:"note",children:[(0,i.jsx)("span",{className:"hh-note-icon","aria-hidden":"true",children:(0,i.jsx)(we,{size:13})}),(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortConflictTitle",{port:String(M.port)})}),M.holders.length===0?(0,i.jsx)("p",{children:e("panelPortConflictGone")}):(0,i.jsx)("ul",{className:"hh-holder-list",children:M.holders.map(v=>(0,i.jsxs)("li",{children:[(0,i.jsx)(Z,{children:v.name??`pid ${String(v.pid)}`}),(0,i.jsx)("span",{className:"hh-item-meta",children:`pid ${String(v.pid)}`}),v.protected===!0?(0,i.jsx)(A,{tone:"warn",children:e("panelPortConflictProtected")}):null]},v.pid))}),M.holders.length===0||M.holders.some(v=>v.protected!==!0)?fe?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelPortClaimTitle",{port:String(M.port)}),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelPortClaimTitle",{port:String(M.port)})}),(0,i.jsx)("p",{children:e("panelPortClaimBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>H(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.claimPort",onClick:()=>{$e()},children:e("confirmClaimPort")})]})]})}):(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>{ze()},children:e("retry")}),(0,i.jsx)(b,{variant:"danger",onClick:()=>H(!0),children:e("panelPortClaim",{port:String(M.port)})})]}):null]})]}),de?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelStopTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelStopTitle")}),(0,i.jsx)("p",{children:e("panelStopBody")}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>U(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.stop",onClick:()=>{bn()},children:e("confirmStop")})]})]})}):null,_&&g?(0,i.jsx)("div",{className:"hh-note",role:"alertdialog","aria-label":e("panelTakeoverTitle"),children:(0,i.jsxs)("div",{className:"hh-note-body",children:[(0,i.jsx)("strong",{children:e("panelTakeoverTitle")}),(0,i.jsx)("p",{children:e("panelTakeoverBody",{id:t.defaultEntryId??"dsh"})}),(0,i.jsxs)("div",{className:"hh-note-actions",children:[(0,i.jsx)(b,{onClick:()=>m(!1),children:e("confirmCancel")}),(0,i.jsx)(b,{variant:"danger",busy:o==="panel.takeover",onClick:()=>{vn()},children:e("confirmReplace")})]})]})}):null,l!==void 0&&K===null?(0,i.jsxs)(he,{label:e("optionsInstallLabel"),open:a==="detailed",children:[(0,i.jsx)(f,{children:e("optionsInstallHint")}),(0,i.jsx)(xe,{text:N.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")}),(0,i.jsx)("div",{className:"hh-btn-row",children:(0,i.jsx)(b,{busy:o==="cli.installGlobal",onClick:()=>{Ne()},children:e("optionsInstall")})}),D===null?null:(0,i.jsx)("pre",{className:"hh-output",children:D})]}):null,(0,i.jsxs)(he,{label:e("details"),open:a==="detailed",children:[(0,i.jsxs)(T,{label:e("panelHome"),children:[(0,i.jsx)(Z,{children:s.home}),t.bootUnitName===void 0?null:(0,i.jsxs)(i.Fragment,{children:[" \xB7 ",t.bootUnitName]})]}),(0,i.jsx)(T,{label:e("panelUrl"),children:s.url===null?R(s.url):(0,i.jsx)(me,{href:s.url,children:s.url})}),(0,i.jsx)(T,{label:e("panelVersion"),children:R(s.version)}),(0,i.jsx)(T,{label:e("panelPid"),children:R(s.pid)}),(0,i.jsx)(T,{label:e("panelWriteVia"),children:e(xt[s.writeVia]??"writeViaNone")}),(0,i.jsx)(T,{label:e("panelToken"),children:e(Pt[s.token]??"tokenUnknown")}),l===void 0?null:(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(T,{label:e("panelCliSource"),children:`${e(Tt[l.source]??"panelCliMissing")} \xB7 ${R(l.version)}`}),(0,i.jsx)(T,{label:e("panelCliPath"),children:(0,i.jsx)(Z,{children:R(l.path)})}),l.detail.length>0?(0,i.jsx)(f,{children:l.detail}):null]}),s.detail.length>0?(0,i.jsx)(f,{children:s.detail}):null]})]})}function Un(e,t){if(Object.is(e,t))return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}function Bt(e,t){let n={};for(let r of Object.keys(t)){let o=e[r],a=t[r];if(ie(o)&&ie(a)){let s=Bt(o,a);Object.keys(s).length>0&&(n[r]=s)}else Un(o,a)||(n[r]=a)}return n}function Mt(e,t){return Bt(e,t)}function Lt(e,t,n){let r=new Set(e);return n?r.add(t):r.delete(t),ue.filter(o=>r.has(o))}var C=require("react/jsx-runtime");function Ft(e){let t=e.settings.agentTools.allow??[];return ue.filter(n=>t.includes(n)).length}function Dt({t:e,status:t,updateSettings:n,busy:r,uiStyle:o}){let a=t.settings.agentTools,s=a.allow??[],l=(d,h)=>{n(g=>({...g,agentTools:{...g.agentTools,allow:Lt(g.agentTools.allow??[],d,h)}}))};return(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(ve,{label:e("agentMaster"),checked:a.enabled,disabled:r==="settings",onChange:d=>n(h=>({...h,agentTools:{...h.agentTools,enabled:d}}))}),(0,C.jsxs)("div",{className:"hh-field-block",children:[(0,C.jsx)(ve,{label:e("reclaimAutoLabel"),checked:t.settings.reclaimToken!==!1,disabled:r==="settings",onChange:d=>n(h=>({...h,reclaimToken:d}))}),(0,C.jsx)(f,{children:e("reclaimAutoHint")})]}),(0,C.jsxs)("div",{className:"hh-field-block",children:[(0,C.jsx)(ve,{label:e("instancesNoticeLabel"),checked:t.settings.instancesNotice!==!1,disabled:r==="settings",onChange:d=>n(h=>({...h,instancesNotice:d}))}),(0,C.jsx)(f,{children:e("instancesNoticeHint")})]}),(0,C.jsx)(f,{children:e("agentApproval")}),o==="detailed"?(0,C.jsx)("div",{className:"hh-tool-cards",children:ue.map(d=>(0,C.jsxs)("label",{className:"hh-tool-card",children:[(0,C.jsx)("input",{type:"checkbox",checked:s.includes(d),disabled:!a.enabled,onChange:h=>l(d,h.target.checked)}),(0,C.jsxs)("span",{className:"hh-tool-card-body",children:[(0,C.jsxs)("span",{className:"hh-tool-card-head",children:[(0,C.jsx)("span",{className:"hh-tool-card-name",children:e(Je[d])}),qe(d)?(0,C.jsx)(A,{tone:"warn",children:e("agentApprovalBadge")}):null]}),(0,C.jsx)("span",{className:"hh-tool-card-desc",children:e(kt[d])})]})]},d))}):(0,C.jsx)("div",{className:"hh-tools",children:ue.map(d=>(0,C.jsx)(At,{label:(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)("span",{className:"hh-check-text",children:e(Je[d])}),qe(d)?(0,C.jsx)(A,{tone:"warn",children:e("agentApprovalBadge")}):null]}),checked:s.includes(d),disabled:!a.enabled,onChange:h=>l(d,h)},d))})]})}var zt=require("react");function Ot(e){return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}function _t(e){if(typeof e!="object"||e===null)return null;let t=e.result;if(typeof t!="object"||t===null)return null;let{ok:n,detail:r,commands:o}=t;return n!==!1?null:{detail:typeof r=="string"?r:"",commands:Ot(o)}}function Vt(e){return typeof e!="object"||e===null||Array.isArray(e)?null:{ok:e.ok===!0,action:e.action==="uninstall"?"uninstall":"install",detail:typeof e.detail=="string"?e.detail:"",commands:Ot(e.commands),mechanism:e.mechanism??null}}var $n=["enabled-running","enabled-failing","installed-disabled"];function Wt(e,t){let n=e.filter(a=>a.available).map(a=>a.mechanism),r=n.filter(a=>a!=="unsupported"),o=["auto",...r.length>0?r:n];return o.includes(t)||o.push(t),o}function Ut(e,t){return e!==null&&e!==t}function zn(e,t){return e===null||e.ok?!1:e.action==="install"?$n.includes(t):t==="not-installed"}function $t(e,t,n,r){return e!==null&&e.state===n&&e.mechanism===r?e:t!==null&&t.mechanism!==r||zn(t,n)?null:t}var w=require("react/jsx-runtime");function Gt(e,t){return Wt(e.boot.candidates??[],e.settings.autostart.mechanism).map(n=>({value:n,label:n==="auto"?t("bootMechanismAuto"):n}))}function jt({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.boot,l=t.settings.autostart,d=s.candidates??[],h=s.commands??[],[g,m]=(0,zt.useState)(null),D=o==="boot.install"||o==="boot.uninstall",I=Ut(s.mechanism,l.mechanism),Q=G=>d.find(j=>j.mechanism===G)?.reason??null,W=typeof s.recommended=="string"&&s.recommended.length>0&&s.recommended!==s.mechanism?s.recommended:null,de=W===null?e("bootMechanismAutoHint"):`${e("bootMechanismAutoHint")} ${e("bootMechanismAutoPicks",{mechanism:W})}`,U=l.mechanism==="auto"?de:Q(l.mechanism),k=s.mechanism===null?null:Q(s.mechanism),L=s.mechanism!==null,re=t.panel.reachable&&!I&&!L,z=t.panel.reachable&&I,M=G=>e(G==="install"?"bootActionInstall":"bootActionUninstall"),Y=async G=>{let j=await n(`boot.${G}`,async()=>G==="install"?S("boot.install",l.mechanism==="auto"?{}:{mechanism:l.mechanism}):S("boot.uninstall",{}));if(!j.ok){m(null);return}let ae=_t(j.value);m(ae===null?null:{ok:!1,action:G,detail:ae.detail,commands:ae.commands,state:s.state,mechanism:s.mechanism})},fe=Vt(l.lastAttempt),H=$t(g,fe,s.state,s.mechanism);return(0,w.jsxs)(w.Fragment,{children:[U!==null&&U.length>0?(0,w.jsx)(f,{children:U}):null,re?(0,w.jsx)(f,{children:e("bootHandover")}):null,z?(0,w.jsx)(V,{tone:"warn",children:e("bootSwitchRetires")}):null,(0,w.jsxs)("div",{className:"hh-btn-row",children:[(0,w.jsx)(b,{variant:L?"default":"primary",disabled:l.mechanism==="unsupported",busy:o==="boot.install",onClick:()=>{Y("install")},children:e(I?"bootSwitchMode":"bootEnabled")}),(0,w.jsx)(b,{disabled:!L,busy:o==="boot.uninstall",onClick:()=>{Y("uninstall")},children:e("bootUninstall")}),(0,w.jsx)(b,{variant:"ghost",busy:o==="boot.verify",onClick:()=>{n("boot.verify",()=>S("boot.verify",{}))},children:e("bootRecheck")})]}),l.enabled&&s.state==="not-installed"?(0,w.jsx)(V,{tone:"warn",children:e("bootRequestedNotInstalled")}):null,H!==null&&!H.ok?(0,w.jsxs)("div",{className:"hh-section-body",children:[(0,w.jsx)(_e,{title:e("bootAttemptFailed",{action:M(H.action)}),detail:H.detail.length>0?H.detail:e("bootAttemptNoDetail")}),H.commands.length>0?(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(f,{children:e("bootAttemptCommands")}),(0,w.jsx)(xe,{text:H.commands.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null]}):null,H!==null&&H.ok?(0,w.jsx)(f,{children:e("bootAttemptSucceeded",{action:M(H.action),detail:H.detail})}):null,h.length>0?(0,w.jsxs)(he,{label:e("bootCommandsLabel"),open:a==="detailed",children:[(0,w.jsx)(f,{children:e("bootCommandsExplain")}),(0,w.jsx)(xe,{text:h.join(`
`),copyLabel:e("copy"),copiedLabel:e("copied")})]}):null,(0,w.jsxs)(he,{label:e("details"),open:a==="detailed",children:[(0,w.jsx)(T,{label:e("bootState"),children:e(De[s.state]??"bootStateUnsupported")}),(0,w.jsx)(T,{label:e("bootBootCapable"),children:s.bootCapable?e("yes"):e("no")}),(0,w.jsx)(T,{label:e("bootPrivileged"),children:s.privileged?e("yes"):e("no")}),(0,w.jsx)(T,{label:e("bootUnitPath"),children:(0,w.jsx)(Z,{children:R(s.unitPath)})}),(0,w.jsx)(T,{label:e("bootMechanism"),children:R(s.mechanism)}),k===null?null:(0,w.jsx)(f,{children:k}),s.detail.length>0?(0,w.jsx)(f,{children:s.detail}):null]})]})}var F=require("react/jsx-runtime");function Gn(e){return e.defaultEntryId??"dsh"}function Kt({t:e,status:t,run:n,busy:r}){let o=t.entries??[],a=t.settings.manageDsh===!0,s=t.boot.platform==="win32",l=t.surface==="desktop",d=Gn(t),h=g=>{if(g){let m={id:d,autostart:!0};n("entries.apply",()=>S("entries.apply",{intents:[m]}))}else n("entries.remove",()=>S("entries.remove",{id:d}))};return(0,F.jsxs)(F.Fragment,{children:[(0,F.jsx)(ve,{label:e("entriesManage",{id:d}),checked:l?!1:a,disabled:r!==null||l,onChange:h}),l?(0,F.jsx)(V,{tone:"warn",children:e("entriesManageDesktop",{id:d})}):(0,F.jsx)(f,{children:e("entriesManageNote",{id:d})}),s&&!l?(0,F.jsx)(V,{tone:"warn",children:e("entriesManageWinWarning",{id:d})}):null,o.length===0?(0,F.jsx)(f,{children:e("entriesEmpty",{id:d})}):(0,F.jsx)("div",{className:"hh-list",children:o.map(g=>{let m=g.live;return(0,F.jsxs)("div",{className:"hh-item",children:[(0,F.jsxs)("span",{className:"hh-item-main",children:[(0,F.jsx)("span",{className:"hh-item-name",children:g.intent.id}),(0,F.jsx)(A,{tone:g.exists?"ok":"bad",children:g.exists?e("entriesExists"):e("entriesMissing")}),(0,F.jsx)(A,{children:g.managed?e("entriesManaged"):e("entriesUnmanaged")}),g.drift.length>0?(0,F.jsx)(A,{tone:"warn",children:`${e("entriesDrift")} ${wt(g.drift)}`}):null]}),(0,F.jsx)("span",{className:"hh-item-spacer"}),(0,F.jsx)("span",{className:"hh-item-meta",children:m===null?e("entriesNotRunning"):`${R(m.status)}${m.pid===null?"":` \xB7 pid ${m.pid}`}`})]},g.intent.id)})})]})}var He=require("react");var te=require("react/jsx-runtime"),jn={agents:"~/.agents/skills",claude:"~/.claude/skills"};function Kn(e,t){return e.installed?e.installedVersion===null?"installed":t!==null&&e.installedVersion!==t?`installed ${e.installedVersion} \u2014 this release is ${t}`:`installed ${e.installedVersion}`:"not installed"}function Yt({run:e,busy:t}){let[n,r]=(0,He.useState)(null),[o,a]=(0,He.useState)(null),s=m=>{m!==null&&r(m)};(0,He.useEffect)(()=>{(async()=>{let m=await e("skills.status",()=>S("skills.manage",{action:"status"}));m.ok?s(m.value):a(m.error.message)})()},[]);let l=async m=>{let D=await e(`skills.${m}`,()=>S("skills.manage",{action:m}));D.ok?(s(D.value),a(null)):a(D.error.message)},d=n?.targets??[],h=d.some(m=>m.installed),g=t==="skills.install"||t==="skills.uninstall";return(0,te.jsxs)(te.Fragment,{children:[(0,te.jsx)(f,{children:"A coding agent only looks for the panel if something tells it the panel exists. This installs the Agent Skills folder the panel publishes \u2014 into the cross-client root every spec-following agent scans, so one install reaches all of them."}),o===null?null:(0,te.jsx)(f,{children:o}),d.map(m=>(0,te.jsx)("div",{className:"hh-field-block",children:(0,te.jsx)(A,{tone:m.installed?"ok":"idle",children:`${jn[m.id]??m.root} \u2014 ${Kn(m,n?.version??null)}`})},m.id)),(0,te.jsx)("div",{className:"hh-field-block",children:(0,te.jsx)(b,{variant:h?"default":"primary",busy:g,disabled:n===null,onClick:()=>{l(h?"uninstall":"install")},children:h?"Uninstall the agent skill":"Install the agent skill"})}),n===null?null:(0,te.jsx)(f,{children:n.detail})]})}var B=require("react/jsx-runtime");function qt({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.settings.autostart,l=o==="boot.install"||o==="boot.uninstall",d=t.boot.mechanism!==null;return(0,B.jsxs)(ge,{icon:(0,B.jsx)(at,{}),title:e("panelSettingsTitle"),action:(0,B.jsx)(ke,{value:s.mechanism,options:Gt(t,e),label:e("bootMechanism"),disabled:o==="settings"||l||!d,onChange:h=>r(g=>({...g,autostart:{...g.autostart,mechanism:h}}))}),children:[(0,B.jsx)(Pe,{title:e("bootTitle"),note:e("bootSubsectionNote"),children:(0,B.jsx)(jt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})}),(0,B.jsx)(Pe,{title:e("entriesTitle"),note:e("entriesSubsectionNote",{id:t.defaultEntryId??"dsh"}),children:(0,B.jsx)(Kt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})})]})}function Jt({t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a}){let s=t.settings;return(0,B.jsxs)(ge,{icon:(0,B.jsx)(st,{}),title:e("pluginSettingsTitle"),action:(0,B.jsx)(A,{children:e("agentCount",{enabled:Ft(t),total:ue.length})}),children:[(0,B.jsxs)(Pe,{title:e("pluginStartupTitle"),children:[(0,B.jsx)(ve,{label:e("pluginStartWithDsh"),checked:s.autostartWithDsh===!0,disabled:o==="settings",onChange:l=>r(d=>({...d,autostartWithDsh:l}))}),(0,B.jsx)(f,{children:e("pluginStartWithDshHint")}),(0,B.jsx)(f,{children:e("pluginStartWithDshVsBoot")}),t.startupStart===void 0||t.startupStart===null||t.startupStart.length===0?null:(0,B.jsx)(f,{children:e("pluginStartWithDshLast",{detail:t.startupStart})})]}),(0,B.jsx)(Pe,{title:e("agentTitle"),children:(0,B.jsx)(Dt,{t:e,status:t,run:n,updateSettings:r,busy:o,uiStyle:a})}),(0,B.jsx)(Pe,{title:e("skillsTitle"),children:(0,B.jsx)(Yt,{run:n,busy:o})})]})}var ye=require("react");var Zt=require("react");var P=require("react/jsx-runtime");function Ze(e){return{id:e.id,label:e.label??"",command:e.command??"",args:(e.args??[]).join(`
`),cwd:e.cwd??"",port:e.port===null||e.port===void 0?"":String(e.port),autostart:e.autostart===void 0?"inherit":e.autostart?"on":"off",onPortConflict:e.onPortConflict??""}}function Xt(e){return e.split(`
`).map(t=>t.trim()).filter(t=>t.length>0)}function Xe(e){let t=e.trim();if(t.length===0)return null;let n=Number(t);return!Number.isInteger(n)||n<1||n>65535?"invalid":n}function Qt(e){return/^[a-z0-9][a-z0-9_-]*$/.test(e)}function Yn(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}function en(e){let t=e.id.trim(),n=e.command.trim();if(!Qt(t)||n.length===0)return null;let r={id:t,command:n},o=e.label.trim();o.length>0&&(r.label=o);let a=Xt(e.args);a.length>0&&(r.args=a);let s=e.cwd.trim();s.length>0&&(r.cwd=s);let l=Xe(e.port);return l!=="invalid"&&l!==null&&(r.port=l),e.autostart==="on"&&(r.autostart=!0),e.onPortConflict!==""&&(r.onPortConflict=e.onPortConflict),r}function tn(e,t){let n={},r=t.label.trim();r!==(e.label??"")&&(n.label=r.length>0?r:null);let o=t.command.trim();o.length>0&&o!==(e.command??"")&&(n.command=o);let a=Xt(t.args);Yn(a,e.args??[])||(n.args=a);let s=t.cwd.trim();s.length>0&&s!==(e.cwd??"")&&(n.cwd=s);let l=Xe(t.port);if(l!=="invalid"&&l!==(e.port??null)&&(n.port=l),t.autostart!=="inherit"){let d=t.autostart==="on";e.autostart!==d&&(n.autostart=d)}return t.onPortConflict!==""&&t.onPortConflict!==e.onPortConflict&&(n.onPortConflict=t.onPortConflict),Object.keys(n).length>0?n:null}function be({label:e,hint:t,children:n}){return(0,P.jsxs)("div",{className:"hh-field-block",children:[(0,P.jsxs)("div",{className:"hh-field",children:[(0,P.jsx)("span",{className:"hh-field-label",children:e}),n]}),t===void 0?null:(0,P.jsx)(f,{children:t})]})}function Qe({t:e,title:t,initial:n,submitLabel:r,busy:o,lockId:a,onSubmit:s,onCancel:l}){let[d,h]=(0,Zt.useState)(n),g=(k,L)=>h(re=>({...re,[k]:L})),m=d.id.trim(),D=!a&&m.length>0&&!Qt(m),I=Xe(d.port),Q=!a&&m.length===0,W=d.command.trim().length===0,de=o||Q||W||D||I==="invalid",U=e(Q||W?"fieldRequired":D?"fieldIdInvalid":"fieldPortInvalid");return(0,P.jsx)("div",{className:"hh-note",role:"group","aria-label":t,children:(0,P.jsxs)("div",{className:"hh-note-body",children:[(0,P.jsx)("strong",{children:t}),(0,P.jsx)(be,{label:e("fieldId"),hint:e("fieldIdHint"),children:(0,P.jsx)("input",{className:"hh-input",value:d.id,readOnly:a,disabled:o,onChange:k=>g("id",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldCommand"),children:(0,P.jsx)("input",{className:"hh-input",value:d.command,disabled:o,onChange:k=>g("command",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldArgs"),hint:e("fieldArgsHint"),children:(0,P.jsx)("textarea",{className:"hh-input",rows:3,value:d.args,disabled:o,onChange:k=>g("args",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldCwd"),children:(0,P.jsx)("input",{className:"hh-input",value:d.cwd,disabled:o,onChange:k=>g("cwd",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldLabel"),children:(0,P.jsx)("input",{className:"hh-input",value:d.label,disabled:o,onChange:k=>g("label",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldPort"),hint:e("fieldPortHint"),children:(0,P.jsx)("input",{className:"hh-input",type:"number",value:d.port,placeholder:"\u2014",disabled:o,onChange:k=>g("port",k.target.value)})}),(0,P.jsx)(be,{label:e("fieldAutostart"),children:(0,P.jsx)(ke,{value:d.autostart,label:e("fieldAutostart"),disabled:o,options:[{value:"inherit",label:e("fieldInherit")},{value:"on",label:e("yes")},{value:"off",label:e("no")}],onChange:k=>g("autostart",k)})}),(0,P.jsx)(be,{label:e("fieldOnPortConflict"),children:(0,P.jsx)(ke,{value:d.onPortConflict,label:e("fieldOnPortConflict"),disabled:o,options:[{value:"",label:e("fieldInherit")},...vt.map(k=>({value:k,label:k}))],onChange:k=>g("onPortConflict",k)})}),(0,P.jsx)(f,{children:e("serversEditorHint")}),de&&!o?(0,P.jsx)(f,{children:U}):null,(0,P.jsxs)("div",{className:"hh-btn-row",children:[(0,P.jsx)(b,{variant:"primary",busy:o,disabled:de,onClick:()=>s(d),children:r}),(0,P.jsx)(b,{variant:"ghost",disabled:o,onClick:l,children:e("confirmCancel")})]})]})})}var qn=5e3;function Te(e,t){let n=e[t];return typeof n=="number"&&Number.isFinite(n)?n:null}function nn(e,t){let n=e[t];return typeof n=="string"&&n.length>0?n:null}function on(e){let t=e/1e3;return`${Number.isInteger(t)?t:t.toFixed(1)}s`}function rn(e,t,n){if(!ie(e))return ee;if(e.enabled!==!0)return n("serversDisabled");let r=nn(e,"mode"),o=ie(e.http)?e.http:null,a;if(r==="http"||r===null&&o!==null){let l=(o===null?null:nn(o,"path"))??"/",d=o===null?null:Te(o,"expectStatus"),h=o===null?null:Te(o,"expectStatusBelow");a=d!==null?n("serversHealthHttp",{status:d,path:l}):h!==null?n("serversHealthHttpBelow",{status:h,path:l}):n("serversHealthHttpProbe",{path:l})}else t!==null?a=n("serversHealthPort",{port:t}):a=n("serversHealthProbe");let s=Te(e,"intervalMs");return s!==null&&s!==qn?`${a} \xB7 ${n("serversHealthEvery",{seconds:on(s)})}`:a}function an(e,t){if(!ie(e))return ee;if(e.enabled===!1)return t("serversDisabled");let n=Te(e,"maxRetries"),r=Te(e,"baseDelayMs"),o=Te(e,"factor");return n===null||r===null||o===null?t("serversEnabled"):t("serversRestartSummary",{retries:n,base:on(r),factor:o})}var Jn={"not-installed":"idle","installed-disabled":"warn","enabled-running":"ok","enabled-failing":"bad",unsupported:"idle"};function Zn(...e){return e.filter(t=>t!==null&&t.length>0).join(" \xB7 ")}function Xn(e,t){let{panel:n}=e;return n.reachable?{key:"panel",tone:"ok",name:t("sigPanel"),state:t("stateAnswering"),meta:R(n.version),href:n.url}:{key:"panel",tone:e.lastError===null?"idle":"bad",name:t("sigPanel"),state:t("stateNotAnswering"),meta:n.home,href:null}}function Qn(e,t){let{boot:n}=e,o=e.settings.autostart.enabled&&n.state==="not-installed"?"warn":Jn[n.state]??"idle",a=n.mechanism??(e.settings.autostart.mechanism==="auto"?null:e.settings.autostart.mechanism);return{key:"autostart",tone:o,name:t("sigAutostart"),state:t(De[n.state]??"bootStateUnsupported"),meta:a??"",href:null}}function eo(e,t){let n=e.entries??[],r=t("sigEntry",{id:e.defaultEntryId??"dsh"}),o=e.settings.manageDsh===!0,a=e.surface==="desktop",s=n.filter(g=>!g.exists).length,l=n.filter(g=>g.drift.length>0).length,d=n.find(g=>g.live!==null)?.live??null;return{key:"entry",tone:a?"idle":o?s>0?"bad":l>0?"warn":d!==null?"ok":"warn":"idle",name:r,state:t(a?"stateWebOnly":o?"stateManaged":"stateNotManaged"),meta:d===null?t("entriesNotRunning"):Zn(R(d.status),d.pid===null?null:`pid ${d.pid}`),href:null}}function sn(e,t){return[Xn(e,t),Qn(e,t),eo(e,t)]}function ln(e,t){let n=e.filter(r=>r.status==="running").length;return t("serversCount",{running:n,total:e.length})}var c=require("react/jsx-runtime");function Ue(e,t){return{workspace:e,id:t}}function to(e,t){return{workspace:e,entry:t}}function no(e,t,n){return{workspace:e,id:t,patch:n}}function oo(e,t){return{workspace:e,id:t}}function ne(e,t,n){return`${t}:${e}/${n}`}function We(e,t){return t!==null&&t.workspace===e?t.value:null}function ro({t:e,workspace:t,server:n,run:r,busy:o,offline:a,onEdit:s,onDelete:l,onFreePort:d}){let h=n.status==="running";return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(b,{variant:"ghost",disabled:a||h,busy:o===ne(t,"servers.start",n.id),onClick:()=>{r(ne(t,"servers.start",n.id),()=>S("servers.start",Ue(t,n.id)))},children:e("serversStart")}),(0,c.jsx)(b,{variant:"ghost",disabled:a||!h,busy:o===ne(t,"servers.stop",n.id),onClick:()=>{r(ne(t,"servers.stop",n.id),()=>S("servers.stop",Ue(t,n.id)))},children:e("serversStop")}),(0,c.jsx)(b,{variant:"ghost",disabled:a||!h,busy:o===ne(t,"servers.restart",n.id),onClick:()=>{r(ne(t,"servers.restart",n.id),()=>S("servers.restart",Ue(t,n.id)))},children:e("serversRestart")}),(0,c.jsx)(b,{variant:"ghost",disabled:a,onClick:s,children:e("serversEdit")}),(0,c.jsx)(b,{variant:"ghost",disabled:a,onClick:l,children:e("serversDelete")}),n.config.port==null?null:(0,c.jsx)(b,{variant:"ghost",disabled:a,onClick:d,children:e("serversFreePort")})]})}function dn({t:e,server:t}){return t.stoppedByPanel===!0&&t.status==="stopped"?(0,c.jsx)("span",{title:e("serversStoppedByPanel"),children:(0,c.jsx)(A,{tone:"warn",children:e("serversStopped")})}):(0,c.jsx)(A,{tone:t.status==="running"?"ok":"idle",children:t.status})}function ao({text:e}){return e.length===0?(0,c.jsx)(c.Fragment,{children:ee}):(0,c.jsx)("span",{className:"hh-nowrap",title:e,children:(0,c.jsx)(Z,{children:e})})}function cn({t:e,status:t,run:n,busy:r,uiStyle:o,workspace:a,servers:s,serversError:l}){let d=!t.panel.reachable||r!==null,h=new Map(a===t.workspace?(t.entries??[]).map(u=>[u.intent.id,u.intent]):[]),[g,m]=(0,ye.useState)(!1),[D,I]=(0,ye.useState)(null),[Q,W]=(0,ye.useState)(null),[de,U]=(0,ye.useState)(null),[k,L]=(0,ye.useState)(null),re=We(a,D),z=We(a,Q),M=We(a,de),Y=We(a,k),fe=()=>{m(!0),I(null),W(null),U(null)},H=u=>{m(!1),I({workspace:a,value:u}),W(null),U(null)},G=()=>{m(!1),I(null)},j=async u=>{let K=en(u);if(K===null)return;(await n("servers.create",()=>S("servers.create",to(a,K)))).ok&&G()},ae=async(u,K,N)=>{let se=tn(N.config,K);if(se===null){I(null);return}(await n(ne(a,"servers.update",u),()=>S("servers.update",no(a,u,se)))).ok&&I(null)},O=async u=>{W(null),await n(ne(a,"servers.delete",u),()=>S("servers.delete",oo(a,u)))},q=async u=>{U(null);let K=await n(ne(a,"servers.freePort",u.id),()=>S("servers.freePort",Ue(a,u.id)));if(!K.ok){L({workspace:a,value:e("serversPortRefused",{message:K.error.message})});return}let N=K.value,se=N?.port??u.config.port??ee;if(N?.free===!0){L({workspace:a,value:e("serversPortFreed",{port:se})});return}L({workspace:a,value:N?.skipped!==void 0&&N.skipped.length>0?e("serversPortSkipped"):e("serversPortHeld",{port:se})})},_=M===null?null:s.find(u=>u.id===M)??null;return(0,c.jsxs)(ge,{icon:(0,c.jsx)(Le,{}),title:e("serversTitle"),action:(0,c.jsx)(A,{children:ln(s,e)}),children:[(0,c.jsxs)(f,{children:[`${e("serversWorkspace")} `,(0,c.jsx)(Z,{children:a})," \xB7 ",t.panel.url===null?e("serversHintNoPanel"):(0,c.jsxs)(c.Fragment,{children:[`${e("serversHintPanel")} `,(0,c.jsx)(me,{href:t.panel.url,children:t.panel.url})]})]}),l===null?null:(0,c.jsx)(_e,{title:e("errorTitle"),detail:`${l.code} \u2014 ${l.message}`}),(0,c.jsx)("div",{className:"hh-btn-row",children:(0,c.jsx)(b,{variant:"primary",disabled:d||g,onClick:fe,children:e("serversAdd")})}),g?(0,c.jsx)(Qe,{t:e,title:e("serversCreateTitle"),initial:Ze({id:"",command:""}),submitLabel:e("serversCreate"),busy:r==="servers.create",lockId:!1,onSubmit:u=>{j(u)},onCancel:G},"create"):null,_===null?null:(0,c.jsxs)(V,{tone:"warn",title:e("serversFreePortTitle",{port:R(_.config.port)}),children:[(0,c.jsx)("p",{children:e("serversFreePortBody")}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(b,{onClick:()=>U(null),children:e("confirmCancel")}),(0,c.jsx)(b,{variant:"danger",busy:r===ne(a,"servers.freePort",_.id),onClick:()=>{q(_)},children:e("serversFreePortGo")})]})]}),Y===null?null:(0,c.jsx)(f,{children:Y}),s.length===0?(0,c.jsx)(f,{children:e("serversEmpty")}):(0,c.jsx)("div",{className:o==="detailed"?"hh-cards":"hh-list",children:s.map(u=>{let K=u.status==="running",N=u.config,se=re===u.id?(0,c.jsx)(Qe,{t:e,title:e("serversEditTitle",{id:u.id}),initial:Ze(N),submitLabel:e("serversSave"),busy:r===ne(a,"servers.update",u.id),lockId:!0,onSubmit:Ee=>{ae(u.id,Ee,u)},onCancel:()=>I(null)},`edit:${u.id}`):null,Ne=z===u.id?(0,c.jsxs)(V,{tone:"warn",title:e("serversDeleteTitle",{id:u.id}),children:[(0,c.jsx)("p",{children:e("serversDeleteBody",{workspace:a})}),(0,c.jsxs)("div",{className:"hh-note-actions",children:[(0,c.jsx)(b,{onClick:()=>W(null),children:e("confirmCancel")}),(0,c.jsx)(b,{variant:"danger",busy:r===ne(a,"servers.delete",u.id),onClick:()=>{O(u.id)},children:e("serversDeleteGo")})]})]}):null,Be=(0,c.jsx)(ro,{t:e,workspace:a,server:u,run:n,busy:r,offline:d,onEdit:()=>H(u.id),onDelete:()=>{W({workspace:a,value:u.id}),I(null),m(!1)},onFreePort:()=>{U({workspace:a,value:u.id}),I(null),m(!1)}});if(o==="detailed"){let Ee=(N.args??[]).join(" "),Re=N.cwd??"",$e=h.get(u.id)?.persistent;return(0,c.jsxs)("article",{className:"hh-card",children:[(0,c.jsxs)("div",{className:"hh-card-head",children:[(0,c.jsx)("span",{className:"hh-item-name",children:u.id}),(0,c.jsx)(dn,{t:e,server:u}),$e===!0?(0,c.jsx)("span",{title:e("serversPersistentHint"),children:(0,c.jsx)(A,{tone:"accent",children:e("serversPersistent")})}):null,(0,c.jsx)("span",{className:"hh-item-spacer"}),(0,c.jsx)("span",{className:"hh-item-actions",children:Be})]}),(0,c.jsxs)("div",{className:"hh-card-facts",children:[(0,c.jsx)(T,{label:e("serversUrl"),children:u.url===null?R(u.url):(0,c.jsx)(me,{href:u.url,children:u.url})}),(0,c.jsx)(T,{label:e("serversPid"),children:R(u.pid)}),(0,c.jsx)(T,{label:e("serversPort"),children:R(N.port)}),(0,c.jsx)(T,{label:e("serversAutostart"),children:N.autostart===void 0?ee:N.autostart?e("yes"):e("no")})]}),(0,c.jsxs)(he,{label:e("serversConfiguration"),children:[(0,c.jsx)(T,{label:e("serversCommand"),children:N.command===void 0||N.command.length===0?ee:(0,c.jsx)("span",{className:"hh-nowrap",title:N.command,children:(0,c.jsx)(Z,{children:N.command})})}),(0,c.jsx)(T,{label:e("serversArgs"),children:(0,c.jsx)(ao,{text:Ee})}),(0,c.jsx)(T,{label:e("serversCwd"),children:Re.length===0?ee:(0,c.jsx)("span",{className:"hh-nowrap",title:Re,children:(0,c.jsx)(Z,{children:Oe(Re)})})}),(0,c.jsx)(T,{label:e("serversOnPortConflict"),children:R(N.onPortConflict)}),(0,c.jsx)(T,{label:e("serversHealth"),children:rn(N.health,N.port??null,e)}),(0,c.jsx)(T,{label:e("serversRestartPolicy"),children:an(N.restart,e)})]}),(0,c.jsx)(he,{label:e("serversRawConfig"),children:(0,c.jsx)("pre",{className:"hh-output",children:JSON.stringify(N,null,2)})}),se,Ne]},u.id)}return(0,c.jsxs)(ye.Fragment,{children:[(0,c.jsxs)("div",{className:"hh-item",children:[(0,c.jsxs)("span",{className:"hh-item-main",children:[(0,c.jsx)("span",{className:"hh-item-name",children:u.id}),(0,c.jsx)(dn,{t:e,server:u}),u.url===null?null:(0,c.jsx)(me,{href:u.url,children:u.url})]}),(0,c.jsx)("span",{className:"hh-item-spacer"}),u.pid===null?null:(0,c.jsx)("span",{className:"hh-item-meta",children:`${e("serversPid")} ${u.pid}`}),(0,c.jsx)("span",{className:"hh-item-actions",children:Be})]}),se,Ne]},u.id)})})]})}var J=require("react/jsx-runtime");function so(e){let t=typeof e.label=="string"?e.label.trim():"";return t.length===0||t===e.id?e.id:`${e.id} \u2014 ${t}`}function io(e,t){return e.source==="file"?t("workspacesCountsFile",{servers:e.servers}):t("workspacesCounts",{servers:e.servers,running:e.running})}function pn({t:e,status:t,viewing:n,onView:r}){let o=t.workspaces??[],a=t.workspace??ft,s=t.defaultEntryId??"dsh",l=t.legacyRoot===!0||(t.lastError??"").includes("pre-0.7"),d=o.some(h=>h.source==="file");return(0,J.jsxs)(ge,{icon:(0,J.jsx)(Le,{}),title:e("workspacesTitle"),action:(0,J.jsx)(A,{tone:"accent",children:n}),children:[(0,J.jsx)(f,{children:e("workspacesHint",{id:s})}),o.length===0?(0,J.jsx)(f,{children:e("workspacesEmpty")}):(0,J.jsx)("div",{className:"hh-choice",role:"radiogroup","aria-label":e("workspacesViewLabel"),children:o.map(h=>{let g=h.id===a?(0,J.jsx)(Ve,{children:e("workspacesManagedTag")}):h.id===n?(0,J.jsx)(A,{tone:"accent",children:e("workspacesViewingTag")}):void 0;return(0,J.jsx)(Ie,{label:so(h),meta:io(h,e),hint:g,checked:h.id===n,onChange:()=>r(h.id)},h.id)})}),d?(0,J.jsx)(V,{tone:"warn",children:e("workspacesDegraded")}):null,l?(0,J.jsx)(V,{tone:"warn",title:e("workspaceLegacyTitle"),children:(0,J.jsx)("p",{children:e("workspaceLegacyBody")})}):null]})}var et=`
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
`;var y=require("react/jsx-runtime");function lo({signal:e}){return(0,y.jsxs)("div",{className:"hh-signal","data-tone":e.tone,children:[(0,y.jsx)("span",{className:"hh-signal-dot","aria-hidden":"true"}),(0,y.jsx)("span",{className:"hh-signal-name",children:e.name}),(0,y.jsx)("span",{className:"hh-signal-state",children:e.state}),e.meta.length===0&&e.href===null?null:(0,y.jsxs)("span",{className:"hh-signal-meta",children:[e.meta,e.href===null?null:(0,y.jsxs)(y.Fragment,{children:[e.meta.length===0?null:" \xB7 ",(0,y.jsx)(me,{href:e.href,children:e.href})]})]})]})}function hn(e){let t=gt(e.t),{data:n,error:r,loading:o,refresh:a}=St(),[s,l]=(0,$.useState)(null),[d,h]=(0,$.useState)(null),[g,m]=(0,$.useState)(null),[D,I]=(0,$.useState)([]),[Q,W]=(0,$.useState)(null),[de,U]=(0,$.useState)(0),k=(0,$.useRef)(null),L=g??n?.workspace??null,re=(0,$.useCallback)(async O=>{let q=await S("servers.list",{workspace:O});q.ok?(I(q.value),W(null)):W(q.error)},[]);(0,$.useEffect)(()=>{L!==null&&(k.current!==L&&(k.current=L,I([]),W(null)),re(L))},[L,de,re]);let z=(0,$.useCallback)((O,q)=>(h(O),l(null),(async()=>{try{let _=await q();return _.ok||l(_.error),_}catch(_){let u={code:"client",message:_ instanceof Error?_.message:String(_)};return l(u),{ok:!1,error:u}}finally{h(null),await a(),U(_=>_+1)}})()),[a]),M=(0,$.useCallback)(O=>{if(n===null)return;let q=Mt(n.settings,O(n.settings));Object.keys(q).length!==0&&z("settings",()=>yt(q))},[n,z]),Y=n?.settings.uiStyle??"detailed",[fe,H]=(0,$.useState)(Y);(0,$.useEffect)(()=>{H(Y)},[Y]);let G=O=>{H(O),M(q=>({...q,uiStyle:O}))};if(n===null)return(0,y.jsxs)("div",{className:"hh-root",children:[(0,y.jsx)("style",{children:et}),o?(0,y.jsx)(f,{children:t("loading")}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(Ae,{error:r??{code:"status",message:t("statusUnavailable")},title:t("errorTitle")}),(0,y.jsx)("div",{className:"hh-btn-row",children:(0,y.jsx)(b,{onClick:()=>{a()},children:t("retry")})})]})]});let j={t,status:n,run:z,updateSettings:M,busy:d,uiStyle:fe},ae=L??n.workspace??"default";return(0,y.jsxs)("div",{className:"hh-root",children:[(0,y.jsx)("style",{children:et}),(0,y.jsxs)("header",{className:"hh-head",children:[(0,y.jsx)("span",{className:"hh-head-icon",children:(0,y.jsx)(Me,{})}),(0,y.jsx)("h2",{className:"hh-title",children:t("tab")}),(0,y.jsx)("span",{className:"hh-head-spacer"}),(0,y.jsx)(ke,{value:fe,label:t("uiStyleLabel"),disabled:d==="settings",options:[{value:"detailed",label:t("uiStyleDetailed")},{value:"compact",label:t("uiStyleCompact")}],onChange:O=>G(O)}),(0,y.jsx)(b,{variant:"ghost",icon:(0,y.jsx)(it,{size:13}),busy:d==="status.refresh",onClick:()=>{z("status.refresh",()=>S("status",{refresh:!0}))},children:t("refresh")})]}),(0,y.jsx)("div",{className:"hh-signals","data-busy":d!==null,children:sn(n,t).map(O=>(0,y.jsx)(lo,{signal:O},O.key))}),n.lastError===null?null:(0,y.jsx)(Ae,{error:{code:"panel",message:n.lastError},title:t("errorTitle")}),(0,y.jsx)(Ae,{error:r,title:t("errorTitle")}),(0,y.jsx)(Ae,{error:s,title:t("errorTitle")}),(0,y.jsx)(Ht,{...j}),(0,y.jsx)(Jt,{...j}),(0,y.jsx)(qt,{...j}),(0,y.jsx)(pn,{...j,viewing:ae,onView:m}),(0,y.jsx)(cn,{...j,workspace:ae,servers:D,serversError:Q})]})}var Ce="data-dsh-home-hosted-nav-icon",co='[role="dialog"] nav button',Se=16;function po(){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${je}"/></svg>`}function ho(){return`data:image/svg+xml,${encodeURIComponent(po())}`}function uo(e,t){let n=String(t??"").trim();return n.length===0?!1:String(e??"").trim()===n}function go(e){return[`[${Ce}] svg { display: none; }`,`[${Ce}]::before {`,"  content: '';","  flex: none;",`  width: ${Se}px;`,`  height: ${Se}px;`,"  background-color: currentColor;",`  -webkit-mask-image: url("${e}");`,"  -webkit-mask-repeat: no-repeat;","  -webkit-mask-position: center;",`  -webkit-mask-size: ${Se}px ${Se}px;`,`  mask-image: url("${e}");`,"  mask-repeat: no-repeat;","  mask-position: center;",`  mask-size: ${Se}px ${Se}px;`,"}"].join(`
`)}function un(e,t){if(typeof document>"u")return()=>{};let n=()=>{let o=document.createElement("style");o.setAttribute("data-plugin-css","dsh-home-hosted/settings-nav-icon"),o.textContent=go(ho()),document.head.append(o);let a=()=>{let l=t(),d=document.querySelectorAll(co),h=null;for(let g=0;g<d.length;g+=1){let m=d.item(g);m!==null&&(h===null&&uo(m.textContent,l)?h=m:m.removeAttribute(Ce))}h?.setAttribute(Ce,"")};a();let s=new MutationObserver(a);return s.observe(document.body,{childList:!0,subtree:!0,characterData:!0}),()=>{s.disconnect();let l=document.querySelectorAll(`[${Ce}]`);for(let d=0;d<l.length;d+=1)l.item(d)?.removeAttribute(Ce);o.remove()}},r=()=>{};return typeof e.effect=="function"?e.effect(()=>{r=n()},"dsh-home-hosted: settings nav icon"):r=n(),()=>r()}var fn=require("react/jsx-runtime"),mo=["slots","locale"],gn="[dsh-home-hosted]";function oe(e,t){t===void 0?console.warn(`${gn} ${e}`):console.warn(`${gn} ${e}`,t)}function mn(e,t){try{let n=e.get?.(t);if(n!=null)return n}catch{}try{let n=e[t];if(n!=null)return n}catch{}}function tt(e,t,n){if(typeof e.effect=="function")try{e.effect(t,n);return}catch(r){oe(`registering the effect "${n}" failed`,r);return}try{t()}catch(r){oe(`the effect "${n}" failed`,r)}}function fo(e){try{let t=mn(e,"locale"),n=ut(t);t===void 0?oe("the locale service is unavailable; the page keeps its bundled English copy"):tt(e,()=>{let s=[];try{s.push(t.register(Fe,{en:Ke,zh:pt}))}catch(l){oe("registering the dictionaries failed",l)}return()=>{for(let l of s)try{l()}catch(d){oe("disposing a dictionary failed",d)}}},"dsh-home-hosted: dictionaries");let r=mn(e,"slots");if(r===void 0){oe("the slots service is unavailable; the settings section was not registered");return}tt(e,()=>{try{return r.inject("settings.section",()=>{try{return r.register({name:"settings.section",id:"home-hosted",order:60,label:()=>n("tab"),locale:Fe,inject:()=>({t:n})},hn)}catch(s){return oe("registering the settings section failed",s),()=>{}}})}catch(s){return oe("injecting into settings.section failed",s),()=>{}}},"dsh-home-hosted: settings section");let o,a=!1;tt(e,()=>{let s=()=>{};try{s=r.inject("settings.section.icon",()=>{a=!0,o?.(),o=void 0;try{return r.register({name:"settings.section.icon",id:"home-hosted",order:60},(l={})=>(0,fn.jsx)(Me,{size:l.size??Se}))}catch(l){return oe("registering the settings nav icon failed",l),()=>{}}})}catch(l){oe("injecting into settings.section.icon failed",l)}return()=>{try{s()}catch(l){oe("disposing the settings nav icon failed",l)}}},"dsh-home-hosted: settings nav icon"),a||(o=un(e,()=>n("tab")))}catch(t){oe("client bootstrap failed",t)}}

return module.exports; } });
