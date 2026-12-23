// src/index.ts
import path23 from "node:path";

// src/config.ts
import z from "@deepseek-ai/schemastery";
var Config = z.object({
  stateDir: z.string().description("Plugin state directory; defaults to $DSH_HOME/dsh-home-hosted"),
  homeHostedCommand: z.string().description("home-hosted executable to put in a generated autostart entry"),
  defaultEntryId: z.string().default("dsh").description("Server entry id used for the running harness"),
  instanceRoots: z.array(z.string()).default([]).description("Other home-hosted state roots (--home) to report as other panels")
});

// src/shared/contracts.ts
var RPC_PATH = "/home-hosted";
var RPC_VERSION = 1;
var RPC_ENDPOINT_NAMES = [
  "status",
  "servers.list",
  "workspaces.list",
  "servers.get",
  "servers.create",
  "servers.update",
  "servers.delete",
  "servers.start",
  "servers.stop",
  "servers.restart",
  "servers.freePort",
  "entries.apply",
  "entries.remove",
  "entries.restore",
  "boot.install",
  "boot.uninstall",
  "boot.verify",
  "panel.start",
  "panel.stop",
  "panel.takeover",
  "panel.portHolders",
  "panel.claimPort",
  "panel.reclaimToken",
  "panel.resetPassword",
  "panel.console",
  "skills.manage",
  "cli.installGlobal",
  "ui.manage",
  "settings.update"
];
var DEFAULT_WORKSPACE = "default";
var WORKSPACE_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;
function isWorkspaceId(value) {
  return typeof value === "string" && WORKSPACE_ID_PATTERN.test(value);
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
var FOREIGN_MECHANISMS = {
  "workspaces.list": ["file"],
  "servers.list": ["file", "api"],
  "servers.create": ["file", "api"],
  "servers.update": ["file", "api"],
  "servers.delete": ["file", "api"],
  "servers.start": ["cli", "api"],
  "servers.stop": ["cli", "api"],
  "servers.restart": ["cli", "api"],
  "ui.manage": ["cli"]
};
var ON_PORT_CONFLICT_POLICIES = ["block", "warn", "follow", "reclaim", "kill"];
function isOnPortConflict(value) {
  return typeof value === "string" && ON_PORT_CONFLICT_POLICIES.includes(value);
}
var BOOT_MECHANISM_NAMES = [
  "systemd-user",
  "systemd-system",
  "xdg-autostart",
  "launchd-agent",
  "launchd-daemon",
  "windows-run",
  "windows-task",
  "windows-boot",
  "container",
  "unsupported"
];
function isBootMechanismName(value) {
  return typeof value === "string" && BOOT_MECHANISM_NAMES.includes(value);
}
var AGENT_TOOL_NAMES = ["cli", "api"];
var APPROVAL_CLASSES = ["lifecycle", "config", "maintenance"];
var SETTINGS_VERSION = 4;
var DEFAULT_SETTINGS = {
  version: SETTINGS_VERSION,
  autostart: { enabled: false, mechanism: "auto" },
  manageDsh: false,
  entries: [],
  // Every tool on by default; the session's own permission mode is what gates them.
  agentTools: { enabled: true, autoApprove: [] },
  panel: { port: null, home: null },
  dshSkill: true,
  authNotice: true,
  instancesNotice: true,
  autostartWithDsh: true,
  uiStyle: "detailed",
  cli: { prefer: "pinned" }
};

// src/rpc.ts
function answer(endpoint, result) {
  return Response.json({ v: RPC_VERSION, endpoint, result });
}
function registerRpc(ctx, service) {
  ctx.inject(["connection"], (scoped) => {
    const connection = scoped.connection;
    if (connection?.fetch?.register === void 0)
      return;
    scoped.effect(() => {
      let dispose;
      try {
        dispose = connection.fetch.register({
          // The exact-route registry is keyed by the full request path, so the
          // `/api` prefix belongs here; the page composes the same URL from
          // API_BASE + RPC_PATH.
          path: `/api${RPC_PATH}`,
          methods: ["POST"],
          requestBody: "buffered",
          fetch: async (request) => {
            let body;
            try {
              body = await request.json();
            } catch {
              return Response.json({ error: "the request body is not JSON" }, { status: 400 });
            }
            if (body === null || typeof body !== "object" || body.v !== RPC_VERSION) {
              return Response.json(
                { error: `this page and the host disagree on the protocol version (expected ${String(RPC_VERSION)})` },
                { status: 409 }
              );
            }
            try {
              const value = await service.call(body.endpoint, body.payload);
              return answer(body.endpoint, { ok: true, value });
            } catch (error) {
              const code = error?.code;
              const message2 = error instanceof Error ? error.message : String(error);
              const detail = error?.detail;
              return answer(body.endpoint, { ok: false, error: { code: typeof code === "string" ? code : "INTERNAL", message: message2, ...detail === void 0 ? {} : { detail } } });
            }
          }
        });
      } catch (error) {
        const logger = scoped.logger;
        logger?.warn?.(`[dsh-home-hosted] could not register ${RPC_PATH}: ${error instanceof Error ? error.message : String(error)}`);
        return () => {
        };
      }
      return () => {
        void Promise.resolve(dispose()).catch(() => {
        });
      };
    }, "dsh-home-hosted: rpc route");
  });
}

// src/service.ts
import { Service } from "@deepseek-ai/cordis";
import fs25 from "node:fs";
import os6 from "node:os";
import path22 from "node:path";
import process12 from "node:process";
import { fileURLToPath } from "node:url";

// src/boot/common.ts
import fs2 from "node:fs";
import os from "node:os";
import path2 from "node:path";

// src/util/fsx.ts
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}
function decodeStateFile(bytes) {
  if (bytes.length >= 2) {
    if (bytes[0] === 255 && bytes[1] === 254)
      return stripBom(bytes.subarray(2).toString("utf16le"));
    if (bytes[0] === 254 && bytes[1] === 255) {
      const swapped = Buffer.from(bytes.subarray(2));
      swapped.swap16();
      return stripBom(swapped.toString("utf16le"));
    }
  }
  return stripBom(bytes.toString("utf8"));
}
function stripBom(text) {
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}
function readStateFile(file) {
  try {
    return decodeStateFile(fs.readFileSync(file));
  } catch {
    return null;
  }
}
function readJson(file) {
  const text = readStateFile(file);
  if (text === null)
    return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
function ensureDir(dir, mode = 448) {
  fs.mkdirSync(dir, { recursive: true, mode });
}
function writeFileAtomic(file, data, mode) {
  ensureDir(path.dirname(file));
  const temp = path.join(path.dirname(file), `.${path.basename(file)}.${randomUUID()}.tmp`);
  const fd = fs.openSync(temp, "wx", mode ?? 420);
  try {
    try {
      fs.writeFileSync(fd, data, "utf8");
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (mode !== void 0)
      fs.chmodSync(temp, mode);
    fs.renameSync(temp, file);
  } catch (error) {
    try {
      fs.unlinkSync(temp);
    } catch {
    }
    throw error;
  }
}
function writeJsonAtomic(file, value, mode) {
  writeFileAtomic(file, `${JSON.stringify(value, null, 2)}
`, mode);
}

// src/boot/common.ts
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function existsOf(ctx, file) {
  return ctx.exists ? ctx.exists(file) : fs2.existsSync(file);
}
function posixJoin(...parts) {
  return path2.posix.join(...parts);
}
function configHome(ctx) {
  const xdg = ctx.env.XDG_CONFIG_HOME?.trim();
  return xdg ? path2.posix.resolve(xdg) : posixJoin(ctx.home, ".config");
}
function localAppData(ctx) {
  const value = ctx.env.LOCALAPPDATA?.trim();
  return value ? value : path2.join(ctx.home, "AppData", "Local");
}
function tempDir(ctx) {
  const value = ctx.env.TMPDIR?.trim() || ctx.env.TEMP?.trim() || ctx.env.TMP?.trim();
  return value || os.tmpdir();
}
function parsePasswd(text) {
  return text.split("\n").map((line) => {
    const fields = line.split(":");
    const uidText = fields[2] ?? "";
    const uid = /^\d+$/.test(uidText.trim()) ? Number.parseInt(uidText.trim(), 10) : Number.NaN;
    return fields.length < 6 || !Number.isSafeInteger(uid) || (fields[0] ?? "").length === 0 ? null : { name: fields[0] ?? "", uid, home: fields[5] ?? "" };
  }).filter((entry) => entry !== null);
}
function readPasswd() {
  try {
    return parsePasswd(fs2.readFileSync("/etc/passwd", "utf8"));
  } catch {
    return [];
  }
}
function numberFrom(value) {
  const text = value?.trim();
  if (text === void 0 || text.length === 0)
    return null;
  return /^\d+$/.test(text) ? Number.parseInt(text, 10) : null;
}
function accountFrom(row, ambientHome) {
  const home = row.home.length > 0 ? row.home : ambientHome?.trim() || null;
  return { name: row.name, uid: row.uid, home, root: row.uid === 0, verified: true };
}
function declaredName(env) {
  const value = env.SUDO_USER?.trim() || env.PKEXEC_USER?.trim();
  return value !== void 0 && value.length > 0 ? value : null;
}
function sessionName(env) {
  const value = env.LOGNAME?.trim() || env.USER?.trim() || env.USERNAME?.trim();
  return value !== void 0 && value.length > 0 ? value : null;
}
function ownerAccount(paths, passwd) {
  for (const path24 of paths ?? []) {
    try {
      const uid = fs2.statSync(path24).uid;
      if (uid === 0)
        continue;
      const row = passwd.find((entry) => entry.uid === uid);
      if (row !== void 0)
        return accountFrom(row);
    } catch {
    }
  }
  return null;
}
function accountOf(input) {
  const passwd = input.passwd ?? readPasswd();
  const byUid = (uid) => uid === null ? null : passwd.find((entry) => entry.uid === uid) ?? null;
  const byName = (name2) => name2 === null ? null : passwd.find((entry) => entry.name === name2) ?? null;
  const elevatedUid = numberFrom(input.env.SUDO_UID) ?? numberFrom(input.env.PKEXEC_UID);
  const elevatedName = declaredName(input.env);
  if (elevatedUid !== null || elevatedName !== null) {
    const row = byUid(elevatedUid) ?? byName(elevatedName);
    if (row !== null)
      return accountFrom(row);
    if (elevatedUid !== null && elevatedUid !== 0 && elevatedName !== null)
      return { name: elevatedName, uid: elevatedUid, home: null, root: false, verified: false };
  }
  const euid = input.uid === void 0 ? process.getuid?.() ?? null : input.uid;
  const ownUid = euid ?? numberFrom(input.env.UID);
  const session = sessionName(input.env);
  if (session !== null && session.toLowerCase() !== "root") {
    const sessionRow = byName(session);
    if (sessionRow !== null)
      return accountFrom(sessionRow, input.env.HOME);
    const uidRow = byUid(ownUid === 0 ? null : ownUid);
    if (uidRow !== null)
      return accountFrom(uidRow, input.env.HOME);
    return { name: session, uid: ownUid, home: input.env.HOME?.trim() || null, root: false, verified: false };
  }
  const ownRow = ownUid === 0 ? null : byUid(ownUid);
  if (ownRow !== null)
    return accountFrom(ownRow);
  const owner = ownerAccount(input.ownerPaths, passwd);
  if (owner !== null)
    return owner;
  if (ownUid === 0 || session?.toLowerCase() === "root")
    return { name: "root", uid: 0, home: input.env.HOME?.trim() || "/root", root: true, verified: true };
  return null;
}
function currentUser(ctx) {
  const account = accountOf(ctx);
  if (account !== null && !account.root)
    return account.name;
  const value = sessionName(ctx.env);
  return value !== null && value.toLowerCase() !== "root" ? value : null;
}
function bootUserName(ctx) {
  const account = accountOf(ctx);
  if (account === null) {
    warnAccount(ctx, "no account could be resolved for the entry, so a system unit would run the panel as root. Install it from the account that should own the panel, or set User= yourself.");
    return null;
  }
  if (account.root) {
    warnAccount(ctx, "the only account available is root; a system unit would run the panel as root. Install it from the account that should own the panel, or set User= yourself.");
    return null;
  }
  if (!isUserName(account.name)) {
    warnAccount(ctx, `the account name ${JSON.stringify(account.name)} is not a usable user name, so no User= line was written`);
    return null;
  }
  if (!account.verified) {
    warnAccount(ctx, `the account ${JSON.stringify(account.name)} could not be found in the user database, so no User= line was written: systemd would refuse to start the unit (status=217/USER). Set User= yourself if that account resolves through LDAP or NIS.`);
    return null;
  }
  return account.name;
}
function isUserName(name2) {
  return /^[A-Za-z_][A-Za-z0-9._-]*$/.test(name2);
}
function warnAccount(ctx, message2) {
  try {
    (ctx.warn ?? ((line) => console.warn(`[dsh-home-hosted] ${line}`)))(message2);
  } catch {
  }
}
function uidOf(ctx) {
  const uid = ctx.uid === void 0 ? process.getuid?.() ?? null : ctx.uid;
  if (uid !== null)
    return String(uid);
  const configured = numberFrom(ctx.env.UID);
  return configured === null ? null : String(configured);
}
function inspectOwned(file, marker) {
  if (!fs2.existsSync(file))
    return { exists: false, owned: false, text: null, reason: null };
  const text = readText(file);
  if (text === null)
    return { exists: true, owned: false, text: null, reason: `${file} exists but is unreadable, so it cannot be proven to be ours` };
  if (!text.includes(marker))
    return { exists: true, owned: false, text, reason: `${file} exists and does not carry this plugin's marker (${marker}); refusing to touch an artifact we did not write` };
  return { exists: true, owned: true, text, reason: null };
}
function writeOwned(file, marker, content, mode = 420) {
  const own = inspectOwned(file, marker);
  if (own.exists && !own.owned)
    return { changed: false, refusal: own.reason };
  if (own.exists && own.text === content)
    return { changed: false, refusal: null };
  writeFileAtomic(file, content, mode);
  return { changed: true, refusal: null };
}
function removeOwned(file, marker) {
  const own = inspectOwned(file, marker);
  if (!own.exists)
    return { removed: false, refusal: null };
  if (!own.owned)
    return { removed: false, refusal: own.reason };
  try {
    fs2.rmSync(file, { force: true });
    return { removed: true, refusal: null };
  } catch (error) {
    return { removed: false, refusal: `could not delete ${file}: ${errorMessage(error)}` };
  }
}
function failed(detail, extra = {}) {
  return { ok: false, changed: false, detail, commands: [], needsPrivilege: false, ...extra };
}
function bootState(installed, enabled, failing) {
  if (!installed)
    return "not-installed";
  if (!enabled)
    return "installed-disabled";
  return failing ? "enabled-failing" : "enabled-running";
}
function isInstalledState(state) {
  return state === "installed-disabled" || state === "enabled-running" || state === "enabled-failing";
}

// src/boot/ladder.ts
import os2 from "node:os";
import process2 from "node:process";

// src/util/exec.ts
import { spawn } from "node:child_process";
import { StringDecoder } from "node:string_decoder";
function failureOutput(result) {
  const parts = [result.error, result.stderr, result.stdout].filter((part) => typeof part === "string" && part.trim().length > 0);
  return parts.length === 0 ? null : parts.join("\n").trim();
}
async function run(command, args = [], options = {}) {
  const maxBytes = options.maxBytes ?? 256 * 1024;
  const timeoutMs = options.timeoutMs ?? 2e4;
  return await new Promise((resolve) => {
    let settled = false;
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const finish = (result) => {
      if (settled)
        return;
      settled = true;
      resolve({
        command,
        args,
        code: result.code ?? null,
        signal: result.signal ?? null,
        stdout: result.stdout ?? stdout,
        stderr: result.stderr ?? stderr,
        timedOut,
        error: result.error ?? null
      });
    };
    let child;
    try {
      child = spawn(command, args, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        shell: false,
        windowsHide: true,
        stdio: [options.input === void 0 ? "ignore" : "pipe", "pipe", "pipe"]
      });
      if (options.input !== void 0)
        child.stdin?.end(options.input);
    } catch (error) {
      finish({ error: error instanceof Error ? error.message : String(error) });
      return;
    }
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    const outDecoder = new StringDecoder("utf8");
    const errDecoder = new StringDecoder("utf8");
    child.stdout?.on("data", (chunk) => {
      if (stdout.length < maxBytes)
        stdout = (stdout + outDecoder.write(chunk)).slice(0, maxBytes);
    });
    child.stderr?.on("data", (chunk) => {
      if (stderr.length < maxBytes)
        stderr = (stderr + errDecoder.write(chunk)).slice(0, maxBytes);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      finish({ error: error.message });
    });
    child.on("close", (code, signal) => {
      stdout = (stdout + outDecoder.end()).slice(0, maxBytes);
      stderr = (stderr + errDecoder.end()).slice(0, maxBytes);
      clearTimeout(timer);
      finish({ code, signal });
    });
  });
}
async function sudoAvailable() {
  if (process.getuid?.() === 0)
    return true;
  const result = await run("sudo", ["-n", "true"], { timeoutMs: 5e3 });
  return result.code === 0;
}

// src/boot/systemd.ts
import fs3 from "node:fs";

// src/boot/escape.ts
var CONTROL = /[\u0000-\u001F\u007F]/;
function assertNoControl(value, what) {
  if (CONTROL.test(value))
    throw new Error(`${what} must not contain control characters or newlines`);
  return value;
}
function assertUnitName(name2) {
  if (!/^[A-Za-z0-9._@-]+$/.test(name2))
    throw new Error(`unit name ${JSON.stringify(name2)} must match ^[A-Za-z0-9._@-]+$`);
  if (name2.startsWith("-") || name2.startsWith(".") || name2.includes(".."))
    throw new Error(`unit name ${JSON.stringify(name2)} must not be option-like or traverse paths`);
  return name2;
}
function assertMarker(marker) {
  if (marker.trim() === "")
    throw new Error("marker must not be empty");
  return assertNoControl(marker, "marker");
}
function assertUserName(name2) {
  if (!/^[A-Za-z_][A-Za-z0-9._-]*$/.test(name2))
    throw new Error(`user name ${JSON.stringify(name2)} must match ^[A-Za-z_][A-Za-z0-9._-]*$`);
  return name2;
}
function assertEnvKey(key) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key))
    throw new Error(`environment key ${JSON.stringify(key)} is not a valid name`);
  return key;
}
function isAbsolutePath(value) {
  return value.startsWith("/") || /^[A-Za-z]:[\\/]/.test(value) || value.startsWith("\\\\");
}
function assertAbsolute(value, what) {
  if (!isAbsolutePath(value))
    throw new Error(`${what} must be absolute, got ${JSON.stringify(value)}`);
  return assertNoControl(value, what);
}
function assertLabel(value) {
  if (value.trim() === "")
    throw new Error("label must not be empty");
  return assertNoControl(value, "label");
}
function assertArg(value, what = "argument") {
  return assertNoControl(value, what);
}
function replaceAll(value, pairs) {
  let out = value;
  for (const [from, to] of pairs)
    out = out.split(from).join(to);
  return out;
}
function shellQuote(value) {
  if (value !== "" && /^[A-Za-z0-9._/:=@%+,-]+$/.test(value))
    return value;
  return `'${value.split("'").join("'\\''")}'`;
}
function shellCommand(program, args) {
  return [program, ...args].map(shellQuote).join(" ");
}
function systemdExecWord(value) {
  assertNoControl(value, "ExecStart word");
  const escaped = replaceAll(value, [["\\", "\\\\"], ['"', '\\"'], ["$", "$$"], ["%", "%%"]]);
  return escaped !== value || /[\s"';]/.test(value) ? `"${escaped}"` : value;
}
function systemdText(value) {
  assertNoControl(value, "unit setting");
  const escaped = value.split("%").join("%%");
  return escaped.endsWith("\\") ? `${escaped} ` : escaped;
}
function systemdPath(value, what = "path") {
  assertAbsolute(value, what);
  assertNoControl(value, what);
  if (value.includes('"'))
    throw new Error(`${what} must not contain a double quote: ${JSON.stringify(value)}`);
  const escaped = value.split("%").join("%%");
  return escaped.endsWith("\\") ? `${escaped} ` : escaped;
}
function systemdEnvLine(key, value) {
  assertEnvKey(key);
  assertNoControl(value, `environment value for ${key}`);
  const escaped = replaceAll(value, [["\\", "\\\\"], ['"', '\\"'], ["%", "%%"]]);
  return escaped !== value || /[\s"']/.test(value) ? `"${key}=${escaped}"` : `${key}=${value}`;
}
function xmlEscape(value) {
  assertNoControl(value, "xml value");
  return replaceAll(value, [["&", "&amp;"], ["<", "&lt;"], [">", "&gt;"], ['"', "&quot;"], ["'", "&apos;"]]);
}
function xmlUnescape(value) {
  return replaceAll(value, [["&lt;", "<"], ["&gt;", ">"], ["&quot;", '"'], ["&apos;", "'"], ["&amp;", "&"]]);
}
function assertXmlCommentSafe(value) {
  if (value.includes("--"))
    throw new Error("marker must not contain `--` when it is written inside an XML comment");
  return value;
}
var DESKTOP_RESERVED = /[\s"'\\><~|&;$*?#()`]/;
function desktopValueEscape(value) {
  assertNoControl(value, "desktop value");
  return value.split("\\").join("\\\\");
}
function desktopWord(value) {
  assertNoControl(value, "desktop Exec word");
  const escaped = replaceAll(value, [["\\", "\\\\"], ['"', '\\"'], ["`", "\\`"], ["$", "\\$"], ["%", "%%"]]);
  const word = DESKTOP_RESERVED.test(value) || escaped !== value ? `"${escaped}"` : value;
  return desktopValueEscape(word);
}
function desktopExec(program, args) {
  return [program, ...args].map(desktopWord).join(" ");
}
function desktopValue(key, value) {
  assertNoControl(value, `desktop ${key}`);
  if (key.includes("=") || key.includes("\n"))
    throw new Error(`desktop key ${JSON.stringify(key)} is not valid`);
  return `${key}=${desktopValueEscape(value)}`;
}
function crtQuote(value) {
  let out = '"';
  let backslashes = 0;
  for (const char of value) {
    if (char === "\\") {
      backslashes += 1;
      continue;
    }
    if (char === '"') {
      out += `${"\\".repeat(backslashes * 2 + 1)}"`;
      backslashes = 0;
      continue;
    }
    out += `${"\\".repeat(backslashes)}${char}`;
    backslashes = 0;
  }
  out += `${"\\".repeat(backslashes * 2)}"`;
  return out;
}
function windowsArg(value) {
  assertNoControl(value, "windows argument");
  if (value !== "" && !/[\s"]/.test(value))
    return value;
  return crtQuote(value);
}
function windowsCommandLine(program, args) {
  return [program, ...args].map(windowsArg).join(" ");
}
function batchCommandLine(program, args) {
  return batchEscape(windowsCommandLine(program, args));
}
function batchEscape(line) {
  assertNoControl(line, "batch command line");
  return replaceAll(line, [
    ["^", "^^"],
    ["&", "^&"],
    ["|", "^|"],
    ["<", "^<"],
    [">", "^>"],
    ["(", "^("],
    [")", "^)"],
    ["%", "%%"]
  ]);
}
function powershellLiteral(value) {
  assertNoControl(value, "powershell value");
  return `'${value.split("'").join("''")}'`;
}
var NON_ASCII = /[^\u0000-\u007F]/;
function vbscriptString(value) {
  assertNoControl(value, "vbscript value");
  if (!NON_ASCII.test(value))
    return `"${value.split('"').join('""')}"`;
  const parts = [];
  let ascii = "";
  const flush = () => {
    if (ascii !== "") {
      parts.push(`"${ascii.split('"').join('""')}"`);
      ascii = "";
    }
  };
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 128) {
      ascii += char;
      continue;
    }
    flush();
    if (code <= 65535) {
      parts.push(`ChrW(&H${code.toString(16).toUpperCase().padStart(4, "0")})`);
      continue;
    }
    const offset = code - 65536;
    const high = 55296 + (offset >> 10);
    const low = 56320 + (offset & 1023);
    parts.push(`ChrW(&H${high.toString(16).toUpperCase()})`, `ChrW(&H${low.toString(16).toUpperCase()})`);
  }
  flush();
  return parts.join(" & ");
}
function cmdQuote(value) {
  assertNoControl(value, "cmd argument");
  if (value !== "" && !/[\s"&|<>^]/.test(value))
    return value;
  return crtQuote(value);
}
function windowsDisplayCommand(program, args) {
  return [program, ...args].map(cmdQuote).join(" ");
}
function assertRegistryValueName(name2) {
  if (name2.trim() === "")
    throw new Error("registry value name must not be empty");
  return assertNoControl(name2, "registry value name");
}

// src/boot/systemd.ts
var ENABLED_UNIT_STATES = /* @__PURE__ */ new Set(["enabled", "enabled-runtime", "alias", "static", "indirect", "generated", "transient"]);
var FAILED_RESULTS = /* @__PURE__ */ new Set(["failed", "exit-code", "signal", "timeout", "core-dump", "watchdog", "start-limit-hit", "oom-kill"]);
var ACTIVE_STATES = /* @__PURE__ */ new Set(["active", "activating", "deactivating", "reloading", "refreshing"]);
function journalHint(unit, scope) {
  return scope === "user" ? `its output is in the journal: \`journalctl --user -u ${unit}\`` : `its output is in the journal: \`journalctl -u ${unit}\``;
}
function validate(spec) {
  assertUnitName(spec.unitName);
  assertMarker(spec.marker);
  assertLabel(spec.label);
  assertAbsolute(spec.command, "spec.command");
  assertAbsolute(spec.cwd, "spec.cwd");
  assertAbsolute(spec.logDir, "spec.logDir");
  for (const arg of spec.args)
    assertArg(arg);
  for (const key of Object.keys(spec.env))
    assertEnvKey(key);
}
function envLines(spec) {
  return Object.entries(spec.env).map(([key, value]) => `Environment=${systemdEnvLine(key, value)}`);
}
var MANAGED = (spec) => `# Managed by ${spec.marker}`;
function codeOf(result) {
  return result.error ? null : result.code;
}
function accountNote(own, ctx) {
  if (!own.owned || own.text === null)
    return "";
  const declared = /^User=(.*)$/m.exec(own.text)?.[1]?.trim() ?? "";
  return declared === "" || declared === "root" ? "; the unit names no other user, so the panel runs as root \u2014 install again from the account that should own it" : "";
}
function systemdUserUnit(spec) {
  validate(spec);
  return `${[
    MANAGED(spec),
    "[Unit]",
    `Description=${systemdText(spec.label)}`,
    "After=network-online.target",
    "",
    "[Service]",
    "Type=exec",
    `ExecStart=${[spec.command, ...spec.args].map(systemdExecWord).join(" ")}`,
    `WorkingDirectory=${systemdPath(spec.cwd, "spec.cwd")}`,
    // A persistent entry survives a panel restart only because its nanny is not
    // the panel. The nanny is spawned `detached`, which gives it its own session —
    // but *not* its own cgroup, so the default `KillMode=control-group` kills it
    // with the panel and takes the entry down too, quietly falsifying what
    // `persistent: true` promises. `process` signals the panel alone. (An ordinary
    // entry is spawned detached as well, so this keeps every supervised server, not
    // only the nannies — the panel re-adopts such a survivor by its port.)
    "KillMode=process",
    "Restart=always",
    "RestartSec=5",
    ...envLines(spec),
    "",
    "[Install]",
    "WantedBy=default.target",
    ""
  ].join("\n")}`;
}
function systemdSystemUnit(spec, user = null) {
  validate(spec);
  return `${[
    MANAGED(spec),
    "[Unit]",
    `Description=${systemdText(spec.label)}`,
    "After=network-online.target",
    "StartLimitIntervalSec=60",
    "StartLimitBurst=5",
    "",
    "[Service]",
    ...user === null || user === "" || user === "root" ? [] : [`User=${assertUserName(user)}`],
    "Type=exec",
    `ExecStart=${[spec.command, ...spec.args].map(systemdExecWord).join(" ")}`,
    `WorkingDirectory=${systemdPath(spec.cwd, "spec.cwd")}`,
    // See the user unit: `control-group` would kill the nannies too.
    "KillMode=process",
    "Restart=always",
    "RestartSec=5",
    ...envLines(spec),
    "",
    "[Install]",
    "WantedBy=multi-user.target",
    ""
  ].join("\n")}`;
}
function parseKeyValues(stdout) {
  const out = {};
  for (const line of stdout.split("\n")) {
    const eq = line.indexOf("=");
    if (eq > 0)
      out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return out;
}
async function readUnit(ctx, unit, scope) {
  const scopeArgs = scope === "user" ? ["--user"] : [];
  const show = await ctx.run("systemctl", [...scopeArgs, "show", "-p", "UnitFileState", "-p", "ActiveState", "-p", "Result", "-p", "NRestarts", unit]);
  const props = parseKeyValues(show.stdout);
  const isEnabled = await ctx.run("systemctl", [...scopeArgs, "is-enabled", unit]);
  const enabledCode = codeOf(isEnabled);
  const unitFileState = props.UnitFileState ?? "";
  const knownState = unitFileState !== "" && unitFileState !== "not-found";
  const enabled = enabledCode === 0 || ENABLED_UNIT_STATES.has(unitFileState);
  const installed = enabled || knownState;
  const result = props.Result ?? "";
  return {
    unitFileState,
    activeState: props.ActiveState ?? "",
    result,
    enabled,
    installed,
    reachable: show.error === void 0 || show.error === null,
    detail: `UnitFileState=${unitFileState || "(none)"} ActiveState=${props.ActiveState || "(none)"} Result=${result || "(none)"} NRestarts=${props.NRestarts ?? "0"}`
  };
}
async function mayCommand(ctx, spec, file, unit, scope) {
  if (inspectOwned(file, spec.marker).owned)
    return true;
  const scopeArgs = scope === "user" ? ["--user"] : [];
  const probe = await ctx.run("systemctl", [...scopeArgs, "show", "-p", "FragmentPath", unit]);
  const loaded = parseKeyValues(probe.stdout).FragmentPath ?? "";
  if (loaded === "")
    return true;
  return inspectOwned(loaded, spec.marker).owned;
}
async function startVerb(ctx, unit, scope) {
  const scopeArgs = scope === "user" ? ["--user"] : [];
  const probe = await ctx.run("systemctl", [...scopeArgs, "show", "-p", "ActiveState", unit]);
  const active = parseKeyValues(probe.stdout).ActiveState ?? "";
  return ACTIVE_STATES.has(active) ? "restart" : "start";
}
async function userScopeReachable(ctx) {
  const probe = await ctx.run("systemctl", ["--user", "is-system-running"]);
  if (probe.error)
    return { reachable: false, reason: `systemctl --user is not available here (${probe.error})` };
  if (`${probe.stdout}
${probe.stderr}`.includes("Failed to connect to user scope bus"))
    return { reachable: false, reason: "systemctl --user cannot reach a user manager: Failed to connect to user scope bus" };
  return { reachable: true, reason: "" };
}
async function lingerEnabled(ctx) {
  const user = currentUser(ctx);
  if (!user)
    return false;
  const probe = await ctx.run("loginctl", ["show-user", user, "--property=Linger"]);
  if (codeOf(probe) !== 0)
    return false;
  return /(^|\n)Linger=yes(\n|$)/.test(probe.stdout);
}
function problem(run2, command) {
  const code = codeOf(run2);
  if (code === 0)
    return null;
  if (code === null)
    return run2.error ? `${command}: ${run2.error}` : `${command}: no exit code`;
  return `${command} exited ${code}: ${(run2.stderr || run2.stdout).trim() || "(no output)"}`;
}
function createSystemdUserProvider(ctx) {
  const mechanism = "systemd-user";
  const unitOf = (spec) => `${assertUnitName(spec.unitName)}.service`;
  const pathOf = (spec) => posixJoin(configHome(ctx), "systemd", "user", unitOf(spec));
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "linux")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "systemd is Linux-only" };
      const bus = await userScopeReachable(ctx);
      if (!bus.reachable)
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: bus.reason };
      const linger = await lingerEnabled(ctx);
      const privileged = linger || await ctx.sudo();
      return {
        mechanism,
        available: true,
        bootCapable: linger,
        privileged,
        reason: linger ? "a systemd user manager is reachable and linger is on, so the unit starts at boot" : "a systemd user manager is reachable, but linger is off: the unit starts at login until `loginctl enable-linger` succeeds"
      };
    },
    async status(spec) {
      try {
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const own = inspectOwned(file, assertMarker(spec.marker));
        if (own.exists && !own.owned)
          return { state: "not-installed", unitPath: file, detail: own.reason ?? "foreign file", commands: [] };
        const probe = await readUnit(ctx, unit, "user");
        const installed = own.owned || probe.installed;
        const state = bootState(installed, probe.enabled, FAILED_RESULTS.has(probe.result));
        const user = currentUser(ctx);
        const linger = await lingerEnabled(ctx);
        const commands = [];
        if (!linger && user)
          commands.push(shellCommand("sudo", ["loginctl", "enable-linger", user]));
        const detail = `${probe.detail}; ${linger ? "linger is on (boot-capable)" : "linger is off (login-scoped)"}` + (installed ? `; ${journalHint(unit, "user")}` : "");
        return { state, unitPath: file, detail, commands };
      } catch (error) {
        return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate(spec);
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const write = writeOwned(file, spec.marker, systemdUserUnit(spec), 420);
        if (write.refusal)
          return failed(write.refusal);
        const before = await readUnit(ctx, unit, "user");
        let changed = write.changed;
        if (write.changed || !before.enabled) {
          const reloadCommand = shellCommand("systemctl", ["--user", "daemon-reload"]);
          const reload = await ctx.run("systemctl", ["--user", "daemon-reload"]);
          const reloadProblem = problem(reload, reloadCommand);
          if (reloadProblem)
            return failed(reloadProblem, { changed, commands: [reloadCommand] });
          const enableCommand = shellCommand("systemctl", ["--user", "enable", "--now", unit]);
          const enable = await ctx.run("systemctl", ["--user", "enable", "--now", unit]);
          const enableProblem = problem(enable, enableCommand);
          if (enableProblem)
            return failed(enableProblem, { changed: true, commands: [enableCommand] });
          changed = true;
        }
        const after = await readUnit(ctx, unit, "user");
        if (!after.enabled)
          return failed(`unit ${unit} is not enabled after install (${after.detail})`, { changed });
        let linger = await lingerEnabled(ctx);
        const user = currentUser(ctx);
        const commands = [];
        if (!linger && user) {
          const res = await ctx.run("loginctl", ["enable-linger", user]);
          if (codeOf(res) === 0) {
            linger = true;
            changed = true;
          } else {
            commands.push(shellCommand("sudo", ["loginctl", "enable-linger", user]));
          }
        }
        const detail = linger ? `${file} installed and enabled; linger is on, so ${unit} starts at boot` : `${file} installed and enabled, but linger is off: ${unit} starts at login only. ${commands.length ? `Run \`${commands[0]}\` to make it boot-capable.` : "No target user could be determined to enable linger for."}`;
        return { ok: true, changed, detail, commands, needsPrivilege: !linger };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        validate(spec);
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const own = inspectOwned(file, spec.marker);
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        const before = await readUnit(ctx, unit, "user");
        if (!before.reachable && !own.exists) {
          return { ok: true, changed: false, detail: `no unit file at ${file} and systemctl is unavailable; nothing to remove`, commands: [], needsPrivilege: false };
        }
        if (!own.owned && !own.exists && before.installed)
          return failed(`a unit named ${unit} exists but no unit file of ours is at ${file}; refusing to disable a unit this plugin did not install`);
        if (own.owned && before.reachable) {
          const disableCommand = shellCommand("systemctl", ["--user", "disable", "--now", unit]);
          const disable = await ctx.run("systemctl", ["--user", "disable", "--now", unit]);
          const disableCode = codeOf(disable);
          if (disableCode !== 0 && disableCode !== 1 && disableCode !== 4)
            return failed(problem(disable, disableCommand) ?? "disable failed", { commands: [disableCommand] });
        }
        const remove = removeOwned(file, spec.marker);
        if (remove.refusal)
          return failed(remove.refusal);
        let changed = remove.removed;
        if (before.installed || remove.removed) {
          await ctx.run("systemctl", ["--user", "daemon-reload"]);
          changed = true;
        }
        const after = await readUnit(ctx, unit, "user");
        if (after.installed)
          return failed(`unit ${unit} is still known to systemd after removal (${after.detail})`, { changed });
        return {
          ok: true,
          changed,
          detail: remove.removed ? `disabled and removed ${file}` : `${file} was already gone`,
          commands: [],
          needsPrivilege: false
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * `restart` stops the panel and starts it again under the unit, so nothing
     * else may stop it first: stopping it from outside would race this call.
     *
     * The proof is that the entry is *installed and enabled*, never that it is
     * already active: `enable --now` just started it while the panel still holds
     * `run.json`, and home-hosted refuses a second panel (`already running (pid
     * …)`), so the unit is `activating`/`failed` at exactly the moment this plan
     * runs. Requiring `is-active` therefore refuses every handover.
     */
    async activate(spec) {
      const unit = unitOf(spec);
      return {
        commands: [["systemctl", "--user", "restart", unit]],
        requires: { commands: [["systemctl", "--user", "is-enabled", unit]], files: [pathOf(spec)] },
        display: [shellCommand("systemctl", ["--user", "restart", unit])]
      };
    },
    /** Stops the panel the unit supervises, keeping the unit enabled. */
    async stopCommands(spec) {
      if (!await mayCommand(ctx, spec, pathOf(spec), unitOf(spec), "user"))
        return null;
      return {
        commands: [["systemctl", "--user", "stop", unitOf(spec)]],
        display: [shellCommand("systemctl", ["--user", "stop", unitOf(spec)])]
      };
    },
    /**
     * The verb follows the unit's own state: `start` when it is not running, and
     * `restart` when it is — a wedged panel is still active, where `start` is a
     * no-op. Probing matters: the trigger is a 2 s `/healthz` probe, so a merely
     * slow panel would otherwise be restarted (and its servers stopped) for nothing.
     */
    async startCommands(spec) {
      if (!await mayCommand(ctx, spec, pathOf(spec), unitOf(spec), "user"))
        return null;
      const unit = unitOf(spec);
      const verb = await startVerb(ctx, unit, "user");
      return {
        commands: [["systemctl", "--user", verb, unit]],
        display: [shellCommand("systemctl", ["--user", verb, unit])]
      };
    },
    /**
     * No `--now`: the panel is already down when a switch runs this.
     *
     * Only our own artifact is retired. `status()` reports a unit as installed from
     * its name alone (`installed = own.owned || probe.installed`), so a
     * `home-hosted.service` somebody else wrote anywhere on the search path would
     * otherwise reach `disable` here — and `home-hosted` is the generic name the
     * machine-default install uses. The marker is what proves it is ours.
     */
    async retireCommands(spec) {
      const unit = unitOf(spec);
      const file = pathOf(spec);
      if (!inspectOwned(file, spec.marker).owned)
        return { commands: [], display: [] };
      return {
        commands: [
          ["systemctl", "--user", "disable", unit],
          ["rm", "-f", file],
          ["systemctl", "--user", "daemon-reload"]
        ],
        display: [
          shellCommand("systemctl", ["--user", "disable", unit]),
          shellCommand("rm", ["-f", file]),
          shellCommand("systemctl", ["--user", "daemon-reload"])
        ]
      };
    }
  };
}
function stageUnit(ctx, unit, content) {
  const staged = posixJoin(tempDir(ctx), `home-hosted-${unit}`);
  fs3.writeFileSync(staged, content, { mode: 420 });
  return staged;
}
function createSystemdSystemProvider(ctx) {
  const mechanism = "systemd-system";
  const unitOf = (spec) => `${assertUnitName(spec.unitName)}.service`;
  const pathOf = (spec) => posixJoin("/etc", "systemd", "system", unitOf(spec));
  const contentOf = (spec) => systemdSystemUnit(spec, bootUserName(ctx));
  const installCommands = (staged, file, unit) => [
    shellCommand("sudo", ["install", "-m", "0644", staged, file]),
    shellCommand("sudo", ["systemctl", "daemon-reload"]),
    shellCommand("sudo", ["systemctl", "enable", "--now", unit])
  ];
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "linux")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "systemd is Linux-only" };
      if (!existsOf(ctx, "/run/systemd/system"))
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "systemd is not the init system here (no /run/systemd/system)" };
      const privileged = ctx.isRoot || await ctx.sudo();
      const who = accountOf(ctx);
      const scope = who === null || who.root ? "no account was resolved for the entry, so it would run the panel as root" : `the entry runs the panel as ${who.name}`;
      return {
        mechanism,
        available: privileged,
        bootCapable: privileged,
        privileged,
        reason: privileged ? `systemd is PID 1 and this process can use root, so a system unit starts at boot; ${scope}` : "systemd is PID 1, but installing a system unit needs root or passwordless sudo"
      };
    },
    async status(spec) {
      try {
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const own = inspectOwned(file, assertMarker(spec.marker));
        if (own.exists && !own.owned)
          return { state: "not-installed", unitPath: file, detail: own.reason ?? "foreign file", commands: [] };
        const probe = await readUnit(ctx, unit, "system");
        const installed = own.owned || probe.installed;
        const state = bootState(installed, probe.enabled, FAILED_RESULTS.has(probe.result));
        const privileged = ctx.isRoot || await ctx.sudo();
        const commands = [];
        if (installed && !probe.enabled && !privileged)
          commands.push(shellCommand("sudo", ["systemctl", "enable", "--now", unit]));
        return {
          state,
          unitPath: file,
          detail: `${probe.detail}${privileged ? "" : "; needs root to change"}${accountNote(own, ctx)}` + (installed ? `; ${journalHint(unit, "system")}` : ""),
          commands
        };
      } catch (error) {
        return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate(spec);
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const content = contentOf(spec);
        const own = inspectOwned(file, spec.marker);
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        const before = await readUnit(ctx, unit, "system");
        const changed = !own.exists || own.text !== content;
        if (!ctx.isRoot && !await ctx.sudo()) {
          const staged = stageUnit(ctx, unit, content);
          return failed(`installing a system unit needs root; the unit is staged at ${staged}`, {
            changed: false,
            needsPrivilege: true,
            commands: installCommands(staged, file, unit)
          });
        }
        if (ctx.isRoot) {
          const write = writeOwned(file, spec.marker, content, 420);
          if (write.refusal)
            return failed(write.refusal);
        } else {
          const staged = stageUnit(ctx, unit, content);
          const installCommand = shellCommand("sudo", ["install", "-m", "0644", staged, file]);
          const install = await ctx.run("sudo", ["-n", "install", "-m", "0644", staged, file]);
          const installProblem = problem(install, installCommand);
          if (installProblem)
            return failed(installProblem, { needsPrivilege: true, commands: installCommands(staged, file, unit) });
          fs3.rmSync(staged, { force: true });
        }
        if (changed || !before.enabled) {
          const sudoPrefix = ctx.isRoot ? [] : ["-n"];
          const reloadCommand = shellCommand("sudo", ["systemctl", "daemon-reload"]);
          const reload = await ctx.run("sudo", [...sudoPrefix, "systemctl", "daemon-reload"]);
          const reloadProblem = problem(reload, reloadCommand);
          if (reloadProblem)
            return failed(reloadProblem, { changed, needsPrivilege: !ctx.isRoot, commands: [reloadCommand] });
          const enableCommand = shellCommand("sudo", ["systemctl", "enable", "--now", unit]);
          const enable = await ctx.run("sudo", [...sudoPrefix, "systemctl", "enable", "--now", unit]);
          const enableProblem = problem(enable, enableCommand);
          if (enableProblem)
            return failed(enableProblem, { changed: true, needsPrivilege: !ctx.isRoot, commands: [enableCommand] });
        }
        const after = await readUnit(ctx, unit, "system");
        if (!after.enabled)
          return failed(`unit ${unit} is not enabled after install (${after.detail})`, { changed });
        return {
          ok: true,
          changed: changed || !before.enabled,
          detail: `${file} installed and enabled as a system unit (${after.detail})`,
          commands: [],
          needsPrivilege: !ctx.isRoot
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        const unit = unitOf(spec);
        const file = pathOf(spec);
        const own = inspectOwned(file, spec.marker);
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        const privileged = ctx.isRoot || await ctx.sudo();
        if (!privileged) {
          if (!own.exists)
            return { ok: true, changed: false, detail: `no unit file at ${file} and no privilege to change systemd; nothing to remove`, commands: [], needsPrivilege: false };
          return failed("removing a system unit needs root", {
            needsPrivilege: true,
            commands: [
              shellCommand("sudo", ["systemctl", "disable", "--now", unit]),
              shellCommand("sudo", ["rm", "-f", file]),
              shellCommand("sudo", ["systemctl", "daemon-reload"])
            ]
          });
        }
        const prefix = ctx.isRoot ? [] : ["-n"];
        if (!own.exists && !own.owned)
          return failed(`no unit file of ours at ${file}; refusing to disable a unit this plugin did not install`);
        const disableCommand = shellCommand("sudo", ["systemctl", "disable", "--now", unit]);
        const disable = await ctx.run("sudo", [...prefix, "systemctl", "disable", "--now", unit]);
        const disableCode = codeOf(disable);
        if (disableCode !== 0 && disableCode !== 1 && disableCode !== 4)
          return failed(problem(disable, disableCommand) ?? "disable failed", { needsPrivilege: !ctx.isRoot, commands: [disableCommand] });
        if (own.exists) {
          if (ctx.isRoot) {
            const remove = removeOwned(file, spec.marker);
            if (remove.refusal)
              return failed(remove.refusal);
          } else {
            if (!own.owned)
              return failed(own.reason ?? "foreign file");
            const rmCommand = shellCommand("sudo", ["rm", "-f", file]);
            const rm = await ctx.run("sudo", ["-n", "rm", "-f", file]);
            const rmProblem = problem(rm, rmCommand);
            if (rmProblem)
              return failed(rmProblem, { needsPrivilege: true, commands: [rmCommand] });
          }
        }
        await ctx.run("sudo", [...prefix, "systemctl", "daemon-reload"]);
        const after = await readUnit(ctx, unit, "system");
        if (after.installed)
          return failed(`unit ${unit} is still known to systemd after removal (${after.detail})`, { changed: true, needsPrivilege: !ctx.isRoot });
        return {
          ok: true,
          changed: own.exists || disableCode === 0,
          detail: own.exists ? `disabled and removed ${file}` : `${file} was already gone`,
          commands: [],
          needsPrivilege: !ctx.isRoot
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * `restart` stops the panel and starts it again under the unit, so nothing
     * else may stop it first. A system unit needs root; `sudo -n` never prompts,
     * which is the only elevation a detached helper can get.
     *
     * Installed-and-enabled is the proof, not active — see the user unit's
     * `activate` for why a freshly enabled unit can never be active here.
     */
    async activate(spec) {
      const unit = unitOf(spec);
      const elevate = (args) => ctx.isRoot ? args : ["sudo", "-n", ...args];
      return {
        commands: [elevate(["systemctl", "restart", unit])],
        requires: { commands: [elevate(["systemctl", "is-enabled", unit])], files: [pathOf(spec)] },
        display: [shellCommand("sudo", ["systemctl", "restart", unit])]
      };
    },
    /**
     * Stops the panel the unit supervises. Without this a switch would lose the
     * race: `Restart=always` brings the panel back as soon as the CLI's `down`
     * ends, before the new entry starts one.
     */
    async stopCommands(spec) {
      if (!await mayCommand(ctx, spec, pathOf(spec), unitOf(spec), "system"))
        return null;
      const unit = unitOf(spec);
      const elevate = (args) => ctx.isRoot ? args : ["sudo", "-n", ...args];
      return {
        commands: [elevate(["systemctl", "stop", unit])],
        display: [shellCommand("sudo", ["systemctl", "stop", unit])]
      };
    },
    /** See the user unit: `restart` only when the unit is already active. */
    async startCommands(spec) {
      if (!await mayCommand(ctx, spec, pathOf(spec), unitOf(spec), "system"))
        return null;
      const unit = unitOf(spec);
      const elevate = (args) => ctx.isRoot ? args : ["sudo", "-n", ...args];
      const verb = await startVerb(ctx, unit, "system");
      return {
        commands: [elevate(["systemctl", verb, unit])],
        display: [shellCommand("sudo", ["systemctl", verb, unit])]
      };
    },
    /**
     * The retirement for a switch. Deliberately no `--now`: this runs in the
     * helper *after* the panel is already down, and `--now` here would race the
     * start command that follows.
     */
    async retireCommands(spec) {
      const unit = unitOf(spec);
      const file = pathOf(spec);
      if (!inspectOwned(file, spec.marker).owned)
        return { commands: [], display: [] };
      const elevate = (args) => ctx.isRoot ? args : ["sudo", "-n", ...args];
      return {
        commands: [
          elevate(["systemctl", "disable", unit]),
          elevate(["rm", "-f", file]),
          elevate(["systemctl", "daemon-reload"])
        ],
        display: [
          shellCommand("sudo", ["systemctl", "disable", unit]),
          shellCommand("sudo", ["rm", "-f", file]),
          shellCommand("sudo", ["systemctl", "daemon-reload"])
        ]
      };
    }
  };
}

// src/boot/launchd.ts
import fs4 from "node:fs";
import path3 from "node:path";
var LAUNCHD_LABEL_PREFIX = "dev.home-hosted.";
var LAUNCHCTL_ALREADY_LOADED = 5;
var LAUNCHCTL_NOT_LOADED = 113;
var LAUNCHCTL_NO_SUCH_PROCESS = 3;
function validate2(spec) {
  assertUnitName(spec.unitName);
  assertMarker(spec.marker);
  assertLabel(spec.label);
  assertAbsolute(spec.command, "spec.command");
  assertAbsolute(spec.cwd, "spec.cwd");
  assertAbsolute(spec.logDir, "spec.logDir");
  for (const arg of spec.args)
    assertArg(arg);
  for (const key of Object.keys(spec.env))
    assertEnvKey(key);
}
function launchdLabel(spec) {
  return `${LAUNCHD_LABEL_PREFIX}${assertUnitName(spec.unitName)}`;
}
function launchdLogPaths(spec, label = launchdLabel(spec)) {
  return {
    out: path3.posix.join(spec.logDir, `${label}.out.log`),
    err: path3.posix.join(spec.logDir, `${label}.err.log`)
  };
}
function launchdPlist(spec, options = {}) {
  validate2(spec);
  const label = launchdLabel(spec);
  const named = options.userName?.trim();
  const userName = named === void 0 || named.length === 0 ? void 0 : assertUserName(named);
  const { out, err } = launchdLogPaths(spec, label);
  const envKeys = Object.keys(spec.env);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    "<dict>",
    "	<key>Label</key>",
    `	<string>${xmlEscape(label)}</string>`,
    ...userName === void 0 || userName.length === 0 ? [] : ["	<key>UserName</key>", `	<string>${xmlEscape(userName)}</string>`],
    "	<key>ProgramArguments</key>",
    "	<array>",
    ...[spec.command, ...spec.args].map((arg) => `		<string>${xmlEscape(arg)}</string>`),
    "	</array>",
    "	<key>RunAtLoad</key>",
    "	<true/>",
    "	<key>KeepAlive</key>",
    "	<dict>",
    "		<key>SuccessfulExit</key>",
    "		<false/>",
    "	</dict>",
    "	<key>ThrottleInterval</key>",
    "	<integer>10</integer>",
    "	<key>WorkingDirectory</key>",
    `	<string>${xmlEscape(spec.cwd)}</string>`,
    ...envKeys.length ? [
      "	<key>EnvironmentVariables</key>",
      "	<dict>",
      ...envKeys.flatMap((key) => [`		<key>${xmlEscape(key)}</key>`, `		<string>${xmlEscape(spec.env[key] ?? "")}</string>`]),
      "	</dict>"
    ] : [],
    "	<key>StandardOutPath</key>",
    `	<string>${xmlEscape(out)}</string>`,
    "	<key>StandardErrorPath</key>",
    `	<string>${xmlEscape(err)}</string>`,
    `	<!-- Managed by ${assertXmlCommentSafe(spec.marker)} -->`,
    "</dict>",
    "</plist>",
    ""
  ];
  return lines.join("\n");
}
function codeOf2(result) {
  return result.error ? null : result.code;
}
function problem2(run2, command) {
  const code = codeOf2(run2);
  if (code === 0)
    return null;
  if (code === null)
    return run2.error ? `${command}: ${run2.error}` : `${command}: no exit code`;
  return `${command} exited ${code}: ${(run2.stderr || run2.stdout).trim() || "(no output)"}`;
}
function ensureDirQuiet(dir) {
  try {
    fs4.mkdirSync(dir, { recursive: true });
  } catch {
  }
}
function createLaunchdProvider(ctx, mode) {
  const mechanism = mode === "agent" ? "launchd-agent" : "launchd-daemon";
  const pathOf = (spec) => mode === "agent" ? posixJoin(ctx.home, "Library", "LaunchAgents", `${launchdLabel(spec)}.plist`) : posixJoin("/Library", "LaunchDaemons", `${launchdLabel(spec)}.plist`);
  const domainOf = async () => {
    if (mode === "daemon")
      return "system";
    const uid = uidOf(ctx);
    if (!uid)
      return null;
    const gui = `gui/${uid}`;
    if (codeOf2(await ctx.run("launchctl", ["print", gui])) === 0)
      return gui;
    const user = `user/${uid}`;
    if (codeOf2(await ctx.run("launchctl", ["print", user])) === 0)
      return user;
    return null;
  };
  const privileged = async () => mode === "agent" ? true : ctx.isRoot || await ctx.sudo();
  const runPrivileged = async (program, args) => mode === "agent" || ctx.isRoot ? await ctx.run(program, args) : await ctx.run("sudo", ["-n", program, ...args]);
  const commands = (file, label) => mode === "agent" ? [] : [
    shellCommand("sudo", ["launchctl", "bootstrap", "system", file]),
    shellCommand("sudo", ["launchctl", "enable", `system/${label}`])
  ];
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "darwin")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "launchd is macOS-only" };
      if (mode === "agent") {
        const domain = await domainOf();
        return {
          mechanism,
          // A plist in ~/Library/LaunchAgents is loaded at login whether or not
          // this process can reach launchd right now, so an unreachable domain
          // is a diagnostic, not a reason to refuse.
          available: true,
          bootCapable: false,
          privileged: true,
          reason: domain === null ? `a LaunchAgent loads at login; launchd's domain is not reachable from this process for uid ${uidOf(ctx) ?? "?"} right now, so it is loaded at the next login` : `launchd ${domain} domain is reachable; a LaunchAgent loads at login, not at boot`
        };
      }
      const canElevate = ctx.isRoot || await ctx.sudo();
      return {
        mechanism,
        // Always selectable: without root the plugin stages the plist and hands
        // over the three sudo commands, which is the only way to start before
        // login on a Mac that has no passwordless sudo.
        available: true,
        bootCapable: true,
        privileged: canElevate,
        reason: canElevate ? "this process can write /Library/LaunchDaemons, so a LaunchDaemon starts at boot" : "a LaunchDaemon starts at boot but needs root here, so the plugin stages the plist and shows the sudo commands"
      };
    },
    async status(spec) {
      try {
        const file = pathOf(spec);
        const label = launchdLabel(spec);
        const own = inspectOwned(file, assertMarker(spec.marker));
        if (own.exists && !own.owned)
          return { state: "not-installed", unitPath: file, detail: own.reason ?? "foreign file", commands: [] };
        const domain = await domainOf();
        if (!own.owned)
          return { state: "not-installed", unitPath: file, detail: `no plist at ${file}`, commands: [] };
        if (domain === null) {
          const { out: out2, err: err2 } = launchdLogPaths(spec, label);
          return { state: "enabled-running", unitPath: file, detail: `${file} is present; launchd has no reachable domain for uid ${uidOf(ctx) ?? "?"}, so it loads at the next login; its output goes to ${out2} and ${err2}`, commands: [] };
        }
        const probe = await ctx.run("launchctl", ["print", `${domain}/${label}`]);
        const loaded = codeOf2(probe) === 0;
        const state = bootState(true, true, false);
        const { out, err } = launchdLogPaths(spec, label);
        return {
          state,
          unitPath: file,
          detail: `${file} is present; ${loaded ? `loaded in ${domain}` : `not loaded right now (RunAtLoad loads it at the next login)`}; its output goes to ${out} and ${err}`,
          commands: []
        };
      } catch (error) {
        return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate2(spec);
        const file = pathOf(spec);
        const label = launchdLabel(spec);
        const content = launchdPlist(spec, mode === "daemon" ? { userName: bootUserName(ctx) } : {});
        const own = inspectOwned(file, spec.marker);
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        const staged = posixJoin(tempDir(ctx), `${label}.plist`);
        if (!await privileged()) {
          ensureDirQuiet(path3.posix.dirname(staged));
          fs4.writeFileSync(staged, content, { mode: 420 });
          return failed("writing /Library/LaunchDaemons needs root; the plist is staged for you to install", {
            needsPrivilege: true,
            commands: [
              shellCommand("sudo", ["install", "-m", "0644", staged, file]),
              shellCommand("sudo", ["launchctl", "bootstrap", "system", file]),
              shellCommand("sudo", ["launchctl", "enable", `system/${label}`])
            ]
          });
        }
        const domain = await domainOf();
        ensureDirQuiet(path3.posix.dirname(file));
        ensureDirQuiet(spec.logDir);
        const loaded = domain !== null && codeOf2(await ctx.run("launchctl", ["print", `${domain}/${label}`])) === 0;
        const before = { text: own.text, exists: own.exists };
        let changed = false;
        if (mode === "agent" || ctx.isRoot) {
          const write = writeOwned(file, spec.marker, content, 420);
          if (write.refusal)
            return failed(write.refusal);
          changed = write.changed;
        } else {
          ensureDirQuiet(path3.dirname(staged));
          fs4.writeFileSync(staged, content, { mode: 420 });
          changed = !before.exists || before.text !== content;
          if (!changed) {
            fs4.rmSync(staged, { force: true });
          } else {
            const installCommand = shellCommand("sudo", ["install", "-m", "0644", staged, file]);
            const install = await runPrivileged("install", ["-m", "0644", staged, file]);
            if (codeOf2(install) !== 0)
              return failed(problem2(install, installCommand) ?? "launchctl failed", { needsPrivilege: true, commands: [installCommand] });
            fs4.rmSync(staged, { force: true });
          }
        }
        const lint = await runPrivileged("plutil", ["-lint", file]);
        if (codeOf2(lint) !== 0)
          return failed(`plutil -lint rejected the generated plist: ${(lint.stderr || lint.stdout).trim() || "no output"}`, { changed, commands: commands(file, label) });
        if (domain === null) {
          return {
            ok: true,
            changed,
            detail: `${file} is in place; launchd's domain is not reachable from this process, so it loads at the next login`,
            commands: [],
            needsPrivilege: false
          };
        }
        if (loaded && changed) {
          const bootout = await runPrivileged("launchctl", ["bootout", `${domain}/${label}`]);
          const bootoutCode = codeOf2(bootout);
          if (bootoutCode !== 0 && bootoutCode !== LAUNCHCTL_NO_SUCH_PROCESS && bootoutCode !== LAUNCHCTL_NOT_LOADED)
            return failed(problem2(bootout, shellCommand("launchctl", ["bootout", `${domain}/${label}`])) ?? "launchctl failed", { changed, commands: commands(file, label) });
        }
        if (changed || !loaded) {
          const boot = await runPrivileged("launchctl", ["bootstrap", domain, file]);
          const bootCode = codeOf2(boot);
          if (bootCode !== 0 && bootCode !== LAUNCHCTL_ALREADY_LOADED)
            return failed(problem2(boot, shellCommand("launchctl", ["bootstrap", domain, file])) ?? "launchctl failed", { changed, commands: commands(file, label) });
          if (bootCode === 0)
            changed = true;
          const enable = await runPrivileged("launchctl", ["enable", `${domain}/${label}`]);
          if (codeOf2(enable) !== 0)
            return failed(problem2(enable, shellCommand("launchctl", ["enable", `${domain}/${label}`])) ?? "launchctl failed", { changed, commands: commands(file, label) });
        }
        const verify = await runPrivileged("launchctl", ["print", `${domain}/${label}`]);
        if (codeOf2(verify) !== 0)
          return failed(`launchctl print ${domain}/${label} did not confirm the job (exit ${String(codeOf2(verify))})`, { changed, commands: commands(file, label) });
        return {
          ok: true,
          changed,
          detail: `${file} installed and loaded in ${domain}`,
          commands: [],
          needsPrivilege: mode === "daemon" && !ctx.isRoot
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        const file = pathOf(spec);
        const label = launchdLabel(spec);
        const own = inspectOwned(file, spec.marker);
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        if (mode === "daemon" && !ctx.isRoot && !await ctx.sudo()) {
          if (!own.exists)
            return { ok: true, changed: false, detail: `no plist at ${file} and no privilege to change launchd; nothing to remove`, commands: [], needsPrivilege: false };
          return failed("removing a LaunchDaemon needs root", {
            needsPrivilege: true,
            commands: [
              shellCommand("sudo", ["launchctl", "bootout", `system/${label}`]),
              shellCommand("sudo", ["rm", "-f", file])
            ]
          });
        }
        const domain = await domainOf();
        if (!own.exists && !own.owned)
          return failed(`no plist of ours at ${file}; refusing to unload a job this plugin did not install`);
        let changed = false;
        if (domain !== null) {
          const bootout = await runPrivileged("launchctl", ["bootout", `${domain}/${label}`]);
          const bootoutCode = codeOf2(bootout);
          if (bootoutCode === 0)
            changed = true;
          else if (bootoutCode !== LAUNCHCTL_NO_SUCH_PROCESS && bootoutCode !== LAUNCHCTL_NOT_LOADED)
            return failed(problem2(bootout, shellCommand("launchctl", ["bootout", `${domain}/${label}`])) ?? "launchctl failed", { commands: commands(file, label) });
        }
        if (own.exists) {
          if (mode === "agent" || ctx.isRoot) {
            const remove = removeOwned(file, spec.marker);
            if (remove.refusal)
              return failed(remove.refusal);
            if (remove.removed)
              changed = true;
          } else {
            if (!own.owned)
              return failed(own.reason ?? "foreign file");
            const rmCommand = shellCommand("sudo", ["rm", "-f", file]);
            const rm = await runPrivileged("rm", ["-f", file]);
            if (codeOf2(rm) !== 0)
              return failed(problem2(rm, rmCommand) ?? "launchctl failed", { needsPrivilege: true, commands: [rmCommand] });
            changed = true;
          }
        }
        if (domain !== null) {
          const verify = await runPrivileged("launchctl", ["print", `${domain}/${label}`]);
          if (codeOf2(verify) === 0)
            return failed(`${label} is still loaded in ${domain} after bootout`, { changed });
        }
        return {
          ok: true,
          changed,
          detail: own.exists ? `unloaded and removed ${file}` : `no plist at ${file} (already gone)`,
          commands: [],
          needsPrivilege: mode === "daemon" && !ctx.isRoot
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * A LaunchAgent that was written but never booted is exactly the state an
     * install leaves behind, and nothing else can start it: `kickstart -k` needs
     * the label loaded first, so loading it is part of the start.
     */
    async activate(spec) {
      const file = pathOf(spec);
      const label = launchdLabel(spec);
      const domain = await domainOf();
      if (domain === null)
        return null;
      const job = `${domain}/${label}`;
      if (mode === "daemon") {
        return {
          commands: [
            ["sudo", "-n", "launchctl", "bootstrap", "system", file],
            ["sudo", "-n", "launchctl", "kickstart", "-k", job]
          ],
          requires: { commands: [], files: [file] },
          display: [
            shellCommand("sudo", ["launchctl", "bootstrap", "system", file]),
            shellCommand("sudo", ["launchctl", "kickstart", "-k", job])
          ]
        };
      }
      const loaded = codeOf2(await ctx.run("launchctl", ["print", job])) === 0;
      return {
        commands: [
          ...loaded ? [] : [["launchctl", "bootstrap", domain, file]],
          ["launchctl", "kickstart", "-k", job]
        ],
        requires: { commands: [], files: [file] },
        display: [
          ...loaded ? [] : [shellCommand("launchctl", ["bootstrap", domain, file])],
          shellCommand("launchctl", ["kickstart", "-k", job])
        ]
      };
    },
    /**
     * `KeepAlive` would resurrect the panel, so the job itself has to stop it.
     *
     * Guarded like the start: `status()` calls a written plist `enabled-running`
     * even when launchd has not loaded it, and `kill` on an unknown label fails —
     * which would report a refusal where the CLI would have worked. `null` sends
     * the caller there instead.
     */
    async stopCommands(spec) {
      const label = launchdLabel(spec);
      const domain = await domainOf();
      if (domain === null)
        return null;
      const job = `${domain}/${label}`;
      if (codeOf2(await ctx.run("launchctl", ["print", job])) !== 0)
        return null;
      return mode === "daemon" ? { commands: [["sudo", "-n", "launchctl", "kill", "SIGTERM", job]], display: [shellCommand("sudo", ["launchctl", "kill", "SIGTERM", job])] } : { commands: [["launchctl", "kill", "SIGTERM", job]], display: [shellCommand("launchctl", ["kill", "SIGTERM", job])] };
    },
    /**
     * `kickstart -k`, like the activation plan: plain `kickstart` leaves a running
     * job alone, and `KeepAlive` means the wedged panel the Start button exists for
     * is still running. An unloaded job is not something a stopped panel implies,
     * so a missing domain or unknown label answers null and the caller uses the CLI.
     */
    async startCommands(spec) {
      const label = launchdLabel(spec);
      const domain = await domainOf();
      if (domain === null)
        return null;
      const job = `${domain}/${label}`;
      if (codeOf2(await ctx.run("launchctl", ["print", job])) !== 0)
        return null;
      return mode === "daemon" ? { commands: [["sudo", "-n", "launchctl", "kickstart", "-k", job]], display: [shellCommand("sudo", ["launchctl", "kickstart", "-k", job])] } : { commands: [["launchctl", "kickstart", "-k", job]], display: [shellCommand("launchctl", ["kickstart", "-k", job])] };
    },
    /**
     * launchd has no "unload but leave running": `bootout` always stops the job.
     * That is why retirement is handed to the caller instead of run during the
     * install — here it runs once the panel is already down, and the entry being
     * started is a different mechanism's, so stopping this job is harmless.
     */
    async retireCommands(spec) {
      const file = pathOf(spec);
      const label = launchdLabel(spec);
      const domain = await domainOf();
      const bootout = mode === "daemon" ? ["sudo", "-n", "launchctl", "bootout", `system/${label}`] : domain === null ? null : ["launchctl", "bootout", `${domain}/${label}`];
      const remove = mode === "daemon" ? ["sudo", "-n", "rm", "-f", file] : ["rm", "-f", file];
      return {
        commands: [...bootout === null ? [] : [bootout], remove],
        // The display mirrors the command that actually runs: an agent's bootout is
        // unprivileged and names the agent's own domain, so printing the `system/`
        // form with `sudo` showed a person a command this plugin never runs.
        display: [
          ...bootout === null ? [] : [shellCommand(bootout[0], bootout.slice(1))],
          shellCommand(remove[0], remove.slice(1))
        ]
      };
    }
  };
}
function createLaunchdAgentProvider(ctx) {
  return createLaunchdProvider(ctx, "agent");
}
function createLaunchdDaemonProvider(ctx) {
  return createLaunchdProvider(ctx, "daemon");
}

// src/boot/xdg.ts
import fs5 from "node:fs";
import path4 from "node:path";
function validate3(spec) {
  assertUnitName(spec.unitName);
  assertMarker(spec.marker);
  assertLabel(spec.label);
  assertAbsolute(spec.command, "spec.command");
  assertAbsolute(spec.cwd, "spec.cwd");
  for (const arg of spec.args)
    assertArg(arg);
  for (const key of Object.keys(spec.env))
    assertEnvKey(key);
}
function fileMarker(spec) {
  return desktopValueEscape(assertMarker(spec.marker));
}
function xdgDesktopEntry(spec) {
  validate3(spec);
  return `${[
    "[Desktop Entry]",
    "Type=Application",
    desktopValue("Name", spec.label),
    desktopValue("Comment", `home-hosted daemon, managed by ${spec.marker}`),
    `Exec=${desktopExec(spec.command, spec.args)}`,
    desktopValue("Path", spec.cwd),
    "Terminal=false",
    "X-GNOME-Autostart-enabled=true",
    desktopValue("X-HomeHosted-Marker", spec.marker),
    ""
  ].join("\n")}`;
}
function desktopFlag(text, key) {
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith(`${key}=`))
      return trimmed.slice(key.length + 1).trim();
  }
  return null;
}
function createXdgAutostartProvider(ctx) {
  const mechanism = "xdg-autostart";
  const unitOf = (spec) => `${assertUnitName(spec.unitName)}.desktop`;
  const pathOf = (spec) => posixJoin(configHome(ctx), "autostart", unitOf(spec));
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "linux")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "XDG autostart is Linux-only" };
      return {
        mechanism,
        available: true,
        bootCapable: false,
        privileged: true,
        reason: `a .desktop entry under ${posixJoin(configHome(ctx), "autostart")} needs no privilege, but it starts at login rather than at boot`
      };
    },
    async status(spec) {
      try {
        const file = pathOf(spec);
        const own = inspectOwned(file, fileMarker(spec));
        if (own.exists && !own.owned)
          return { state: "not-installed", unitPath: file, detail: own.reason ?? "foreign file", commands: [] };
        if (!own.owned || own.text === null)
          return { state: "not-installed", unitPath: file, detail: `no autostart entry at ${file}`, commands: [] };
        const enabled = desktopFlag(own.text, "X-GNOME-Autostart-enabled") !== "false" && desktopFlag(own.text, "Hidden") !== "true";
        const state = bootState(true, enabled, false);
        return {
          state,
          unitPath: file,
          detail: `${file} is present; ${enabled ? "it starts at login" : "it is disabled"} (login scope, not boot)`,
          commands: []
        };
      } catch (error) {
        return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate3(spec);
        const file = pathOf(spec);
        fs5.mkdirSync(path4.dirname(file), { recursive: true });
        const write = writeOwned(file, fileMarker(spec), xdgDesktopEntry(spec), 420);
        if (write.refusal)
          return failed(write.refusal);
        const text = inspectOwned(file, fileMarker(spec)).text;
        const enabled = text !== null && desktopFlag(text, "X-GNOME-Autostart-enabled") !== "false" && desktopFlag(text, "Hidden") !== "true";
        if (!enabled)
          return failed(`${file} was written but does not read back as enabled`, { changed: write.changed });
        return {
          ok: true,
          changed: write.changed,
          detail: write.changed ? `${file} installed; it starts at login (not at boot)` : `${file} was already installed and enabled`,
          commands: [],
          needsPrivilege: false
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        const file = pathOf(spec);
        const own = inspectOwned(file, fileMarker(spec));
        if (own.exists && !own.owned)
          return failed(own.reason ?? "foreign file");
        const remove = removeOwned(file, fileMarker(spec));
        if (remove.refusal)
          return failed(remove.refusal);
        return {
          ok: true,
          changed: remove.removed,
          detail: remove.removed ? `removed ${file}` : `${file} was already gone`,
          commands: [],
          needsPrivilege: false
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * A `.desktop` entry has no launcher of its own: the desktop session reads
     * the file at login. Nothing here can start or stop the panel, and claiming a
     * command would be a fiction, so the caller falls back to the CLI.
     */
    async activate() {
      return null;
    },
    /** A file the session reads at login: deleting it stops nothing. */
    async retireCommands(spec) {
      const file = pathOf(spec);
      return { commands: [["rm", "-f", file]], display: [shellCommand("rm", ["-f", file])] };
    }
  };
}

// src/boot/windows.ts
import fs6 from "node:fs";
import path5 from "node:path";
var RUN_KEY = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run";
var MARKER_KEY = "HKCU\\Software\\home-hosted";
var RUN_VALUE_LIMIT = 260;
function wscriptExecutable(ctx) {
  const root = ctx.env.SystemRoot?.trim() || ctx.env.windir?.trim();
  if (root === void 0 || root === "" || !isAbsolutePath(root))
    return null;
  const candidate = path5.win32.join(root, "System32", "wscript.exe");
  return existsOf(ctx, candidate) ? candidate : null;
}
function mayExpandByWscript(commandLine) {
  return /%[^%]+%/.test(commandLine);
}
function hiddenLaunchPath(ctx, spec) {
  return path5.join(localAppData(ctx), "home-hosted", `${assertUnitName(spec.unitName)}.vbs`);
}
var WRAPPER_FAILURE = 90;
function hiddenLaunchScript(spec, marker = spec.marker) {
  validate4(spec);
  assertMarker(marker);
  return [
    `' ${marker}`,
    "On Error Resume Next",
    'Set sh = CreateObject("WScript.Shell")',
    `If Err.Number <> 0 Then WScript.Quit ${WRAPPER_FAILURE}`,
    `rc = sh.Run(${vbscriptString(windowsCommandLine(spec.command, spec.args))}, 0, True)`,
    `If Err.Number <> 0 Then WScript.Quit ${WRAPPER_FAILURE}`,
    "WScript.Quit rc",
    ""
  ].join("\r\n");
}
function hiddenLaunch(ctx, spec) {
  validate4(spec);
  const wscript = wscriptExecutable(ctx);
  if (wscript === null || mayExpandByWscript(windowsCommandLine(spec.command, spec.args)))
    return { spec, scriptPath: null };
  const scriptPath = hiddenLaunchPath(ctx, spec);
  return { spec: { ...spec, command: wscript, args: ["//B", "//nologo", scriptPath] }, scriptPath };
}
function validate4(spec) {
  assertUnitName(spec.unitName);
  assertMarker(spec.marker);
  assertLabel(spec.label);
  assertAbsolute(spec.command, "spec.command");
  assertAbsolute(spec.cwd, "spec.cwd");
  for (const arg of spec.args)
    assertArg(arg);
  for (const key of Object.keys(spec.env))
    assertEnvKey(key);
}
function codeOf3(result) {
  return result.error ? null : result.code;
}
function problem3(run2, command) {
  const code = codeOf3(run2);
  if (code === 0)
    return null;
  if (code === null)
    return run2.error ? `${command}: ${run2.error}` : `${command}: no exit code`;
  return `${command} exited ${code}: ${(run2.stderr || run2.stdout).trim() || "(no output)"}`;
}
async function queryReg(ctx, key, name2) {
  const res = await ctx.run("reg.exe", ["query", key, "/v", name2]);
  if (res.error || res.code !== 0)
    return { exists: false, data: null };
  for (const line of res.stdout.split(/\r?\n/)) {
    const match = /^\s{2,}(.+?)\s{2,}(REG_[A-Z_]+)\s{2,}(.*)$/.exec(line);
    if (match && match[1]?.trim() === name2)
      return { exists: true, data: (match[3] ?? "").trim() };
  }
  return { exists: false, data: null };
}
function windowsRunPayload(ctx, spec) {
  validate4(spec);
  const direct = windowsCommandLine(spec.command, spec.args);
  if (direct.length <= RUN_VALUE_LIMIT)
    return { data: direct, wrapperPath: null, wrapperContent: null };
  const wrapperPath = path5.join(localAppData(ctx), "home-hosted", `${spec.unitName}.cmd`);
  return {
    data: `cmd.exe /c ${windowsArg(wrapperPath)}`,
    wrapperPath,
    wrapperContent: `@echo off\r
rem ${spec.marker}\r
${batchCommandLine(spec.command, spec.args)}\r
`
  };
}
function legacyWrapperPath(ctx, spec) {
  return path5.join(localAppData(ctx), "home-hosted", `${assertUnitName(spec.unitName)}.cmd`);
}
function runArtifacts(ctx, spec) {
  return { script: hiddenLaunchPath(ctx, spec), wrapper: legacyWrapperPath(ctx, spec) };
}
function foreignArtifact(files, marker) {
  for (const file of files) {
    const own = inspectOwned(file, marker);
    if (own.exists && !own.owned)
      return own.reason ?? `${file} was not written by this plugin; refusing to touch it`;
  }
  return null;
}
function createWindowsRunProviderImpl(ctx) {
  const mechanism = "windows-run";
  const nameOf = (spec) => assertRegistryValueName(assertUnitName(spec.unitName));
  const addValue = (key, name2, data) => ctx.run("reg.exe", ["add", key, "/v", name2, "/t", "REG_SZ", "/d", data, "/f"]);
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "win32")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "the Run key is Windows-only" };
      return {
        mechanism,
        available: true,
        bootCapable: false,
        privileged: true,
        reason: `HKCU\\\u2026\\Run needs no admin, but it starts at login rather than at boot`
      };
    },
    async status(spec) {
      try {
        const name2 = nameOf(spec);
        const marker = assertMarker(spec.marker);
        const value = await queryReg(ctx, RUN_KEY, name2);
        if (!value.exists)
          return { state: "not-installed", unitPath: RUN_KEY, detail: `no ${RUN_KEY}\\${name2} value`, commands: [] };
        const markerValue = await queryReg(ctx, MARKER_KEY, name2);
        const owned = markerValue.data?.includes(marker) === true;
        if (!owned)
          return { state: "not-installed", unitPath: RUN_KEY, detail: `${name2} exists under ${RUN_KEY} but is not marked as ours; refusing to treat it as this plugin's entry`, commands: [] };
        const launch = hiddenLaunch(ctx, spec);
        if (launch.scriptPath !== null && !existsOf(ctx, launch.scriptPath)) {
          const state2 = bootState(true, true, true);
          return { state: state2, unitPath: RUN_KEY, detail: `${RUN_KEY}\\${name2} starts at login, but its wrapper ${launch.scriptPath} is missing, so it would start nothing`, commands: [] };
        }
        const wanted = windowsRunPayload(ctx, launch.spec);
        if (value.data !== null && value.data !== wanted.data) {
          const state2 = bootState(true, true, true);
          return { state: state2, unitPath: RUN_KEY, detail: `${RUN_KEY}\\${name2} does not name this machine's launch (expected ${wanted.data}), so a reinstall is needed`, commands: [] };
        }
        const state = bootState(true, true, false);
        return { state, unitPath: RUN_KEY, detail: `${RUN_KEY}\\${name2} starts at login (not at boot)`, commands: [] };
      } catch (error) {
        return { state: "not-installed", unitPath: RUN_KEY, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate4(spec);
        const name2 = nameOf(spec);
        const marker = assertMarker(spec.marker);
        const launch = hiddenLaunch(ctx, spec);
        const artifacts = runArtifacts(ctx, spec);
        const foreign = foreignArtifact([artifacts.script, artifacts.wrapper], marker);
        if (foreign !== null)
          return failed(foreign);
        const payload = windowsRunPayload(ctx, launch.spec);
        const markerValue = await queryReg(ctx, MARKER_KEY, name2);
        const owned = markerValue.data?.includes(marker) === true;
        const current = await queryReg(ctx, RUN_KEY, name2);
        if (current.exists && !owned)
          return failed(`${RUN_KEY}\\${name2} already exists and was not written by this plugin; refusing to overwrite it`);
        const commands = [
          windowsDisplayCommand("reg.exe", ["add", RUN_KEY, "/v", name2, "/t", "REG_SZ", "/d", payload.data, "/f"])
        ];
        const wanted = [];
        if (launch.scriptPath !== null)
          wanted.push({ path: launch.scriptPath, content: hiddenLaunchScript(spec, marker) });
        if (payload.wrapperPath !== null && payload.wrapperContent !== null)
          wanted.push({ path: payload.wrapperPath, content: payload.wrapperContent });
        const stale = [artifacts.script, artifacts.wrapper].filter((file) => !wanted.some((entry) => entry.path === file));
        let changed = false;
        for (const artifact of wanted) {
          const write = writeOwned(artifact.path, marker, artifact.content, 420);
          if (write.refusal)
            return failed(write.refusal);
          changed = write.changed || changed;
        }
        for (const file of stale) {
          const remove = removeOwned(file, marker);
          if (remove.refusal)
            return failed(remove.refusal);
          changed = remove.removed || changed;
        }
        if (!current.exists || current.data !== payload.data) {
          const add = await addValue(RUN_KEY, name2, payload.data);
          const addProblem = problem3(add, commands[0] ?? "reg.exe add");
          if (addProblem)
            return failed(addProblem, { changed, commands });
          changed = true;
        }
        if (!owned) {
          const mark = await addValue(MARKER_KEY, name2, marker);
          const markProblem = problem3(mark, windowsDisplayCommand("reg.exe", ["add", MARKER_KEY, "/v", name2, "/t", "REG_SZ", "/d", marker, "/f"]));
          if (markProblem)
            return failed(markProblem, { changed, commands });
          changed = true;
        }
        const after = await queryReg(ctx, RUN_KEY, name2);
        if (after.data !== payload.data)
          return failed(`${RUN_KEY}\\${name2} does not read back as the value that was written`, { changed, commands });
        return {
          ok: true,
          changed,
          detail: changed ? `${RUN_KEY}\\${name2} installed; it starts at login (not at boot)` : `${RUN_KEY}\\${name2} was already installed`,
          commands: [],
          needsPrivilege: false
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        const name2 = nameOf(spec);
        const marker = assertMarker(spec.marker);
        const current = await queryReg(ctx, RUN_KEY, name2);
        const markerValue = await queryReg(ctx, MARKER_KEY, name2);
        const owned = markerValue.data?.includes(marker) === true;
        const launch = hiddenLaunch(ctx, spec);
        const payload = windowsRunPayload(ctx, launch.spec);
        const artifacts = runArtifacts(ctx, spec);
        if (current.exists && !owned) {
          const artifactOwned = [artifacts.script, artifacts.wrapper].some((file) => inspectOwned(file, marker).owned);
          if (current.data !== payload.data && !artifactOwned)
            return failed(`${RUN_KEY}\\${name2} is not marked as ours; refusing to delete a foreign Run value`);
        }
        const foreign = foreignArtifact([artifacts.script, artifacts.wrapper], marker);
        if (foreign !== null)
          return failed(foreign);
        let changed = false;
        if (current.exists) {
          const del = await ctx.run("reg.exe", ["delete", RUN_KEY, "/v", name2, "/f"]);
          const delCode = codeOf3(del);
          if (delCode !== 0 && delCode !== 1)
            return failed(problem3(del, windowsDisplayCommand("reg.exe", ["delete", RUN_KEY, "/v", name2, "/f"])) ?? "reg.exe delete failed");
          changed = delCode === 0;
        }
        if (owned) {
          await ctx.run("reg.exe", ["delete", MARKER_KEY, "/v", name2, "/f"]);
          changed = true;
        }
        for (const file of [artifacts.script, artifacts.wrapper]) {
          const remove = removeOwned(file, marker);
          if (remove.refusal)
            return failed(remove.refusal);
          changed = remove.removed || changed;
        }
        const after = await queryReg(ctx, RUN_KEY, name2);
        if (after.exists)
          return failed(`${RUN_KEY}\\${name2} still exists after removal`, { changed });
        return {
          ok: true,
          changed,
          detail: changed ? `removed ${RUN_KEY}\\${name2}` : `${RUN_KEY}\\${name2} was already gone`,
          commands: [],
          needsPrivilege: false
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * The `Run` key is read by the shell at logon; there is no way to make it
     * start something now. Reporting none is what sends the caller back to the
     * CLI, which is the only honest way to bring the panel up here — and, for the
     * same reason, the only way to stop what it started.
     */
    async activate() {
      return null;
    },
    /**
     * Deleting the value and its marker stops nothing that is already running.
     *
     * The wrapper goes too, or every switch away from this mechanism would leave a `.vbs`
     * that a later login could never run. Ownership is decided **here**, at plan time,
     * exactly as the systemd retirement decides it: the step is only emitted for a file
     * this plugin wrote. `Remove-Item -LiteralPath` is used rather than `del` because
     * these steps run argv-only, with no shell to quote `&` or `%` for.
     */
    async retireCommands(spec) {
      const name2 = nameOf(spec);
      const marker = assertMarker(spec.marker);
      const artifacts = runArtifacts(ctx, spec);
      const ours = [artifacts.script, artifacts.wrapper].filter((file) => inspectOwned(file, marker).owned);
      const removeFiles = ours.map((file) => ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", `Remove-Item -LiteralPath ${powershellLiteral(file)} -Force -ErrorAction SilentlyContinue`]);
      return {
        commands: [
          ["reg.exe", "delete", RUN_KEY, "/v", name2, "/f"],
          ["reg.exe", "delete", MARKER_KEY, "/v", name2, "/f"],
          ...removeFiles
        ],
        display: [
          windowsDisplayCommand("reg.exe", ["delete", RUN_KEY, "/v", name2, "/f"]),
          windowsDisplayCommand("reg.exe", ["delete", MARKER_KEY, "/v", name2, "/f"]),
          ...ours.map((file) => windowsDisplayCommand("powershell.exe", ["-NoProfile", "-Command", `Remove-Item -LiteralPath ${powershellLiteral(file)} -Force`]))
        ]
      };
    }
  };
}
function scheduledTaskXml(spec) {
  validate4(spec);
  const args = spec.args.map(windowsArg).join(" ");
  return `${[
    '<?xml version="1.0" encoding="UTF-16"?>',
    '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">',
    "<RegistrationInfo>",
    `<Description>${xmlEscape(spec.marker)}</Description>`,
    "</RegistrationInfo>",
    "<Triggers>",
    "<LogonTrigger>",
    "<Enabled>true</Enabled>",
    "</LogonTrigger>",
    "</Triggers>",
    "<Principals>",
    '<Principal id="Author">',
    "<LogonType>InteractiveToken</LogonType>",
    "<RunLevel>LeastPrivilege</RunLevel>",
    "</Principal>",
    "</Principals>",
    "<Settings>",
    "<MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>",
    "<DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>",
    "<StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>",
    "<StartWhenAvailable>true</StartWhenAvailable>",
    "<RestartOnFailure>",
    "<Interval>PT1M</Interval>",
    "<Count>3</Count>",
    "</RestartOnFailure>",
    "<ExecutionTimeLimit>PT0S</ExecutionTimeLimit>",
    "</Settings>",
    '<Actions Context="Author">',
    "<Exec>",
    `<Command>${xmlEscape(spec.command)}</Command>`,
    `<Arguments>${xmlEscape(args)}</Arguments>`,
    `<WorkingDirectory>${xmlEscape(spec.cwd)}</WorkingDirectory>`,
    "</Exec>",
    "</Actions>",
    "</Task>",
    ""
  ].join("\r\n")}`;
}
function bootTaskNameOf(unitName) {
  return `${assertUnitName(unitName)}-boot`;
}
function bootTaskXml(spec) {
  validate4(spec);
  const args = spec.args.map(windowsArg).join(" ");
  return `${[
    '<?xml version="1.0" encoding="UTF-16"?>',
    '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">',
    "<RegistrationInfo>",
    `<Description>${xmlEscape(spec.marker)}</Description>`,
    "</RegistrationInfo>",
    "<Triggers>",
    // `Delay` gives the network stack and disks a moment, matching the systemd
    // unit's `After=network-online.target` intent.
    "<BootTrigger>",
    "<Enabled>true</Enabled>",
    "<Delay>PT15S</Delay>",
    "</BootTrigger>",
    "</Triggers>",
    "<Principals>",
    '<Principal id="Author">',
    "<UserId>S-1-5-18</UserId>",
    "<RunLevel>HighestAvailable</RunLevel>",
    "</Principal>",
    "</Principals>",
    "<Settings>",
    "<MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>",
    "<DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>",
    "<StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>",
    "<StartWhenAvailable>true</StartWhenAvailable>",
    "<RestartOnFailure>",
    "<Interval>PT1M</Interval>",
    "<Count>3</Count>",
    "</RestartOnFailure>",
    "<ExecutionTimeLimit>PT0S</ExecutionTimeLimit>",
    "</Settings>",
    '<Actions Context="Author">',
    "<Exec>",
    `<Command>${xmlEscape(spec.command)}</Command>`,
    `<Arguments>${xmlEscape(args)}</Arguments>`,
    `<WorkingDirectory>${xmlEscape(spec.cwd)}</WorkingDirectory>`,
    "</Exec>",
    "</Actions>",
    "</Task>",
    ""
  ].join("\r\n")}`;
}
function registerBootTaskScript(spec) {
  validate4(spec);
  const name2 = bootTaskNameOf(spec.unitName);
  const args = spec.args.map(windowsArg).join(" ");
  return [
    `$action = New-ScheduledTaskAction -Execute ${powershellLiteral(spec.command)} -Argument ${powershellLiteral(args)} -WorkingDirectory ${powershellLiteral(spec.cwd)}`,
    "$trigger = New-ScheduledTaskTrigger -AtStartup",
    `$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest`,
    "$settings = New-ScheduledTaskSettingsSet -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero)",
    `Register-ScheduledTask -TaskName ${powershellLiteral(name2)} -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description ${powershellLiteral(spec.marker)} -Force | Out-Null`
  ].join("; ");
}
function registerTaskScript(spec) {
  validate4(spec);
  const args = spec.args.map(windowsArg).join(" ");
  return [
    `$action = New-ScheduledTaskAction -Execute ${powershellLiteral(spec.command)} -Argument ${powershellLiteral(args)} -WorkingDirectory ${powershellLiteral(spec.cwd)}`,
    "$trigger = New-ScheduledTaskTrigger -AtLogOn",
    "$settings = New-ScheduledTaskSettingsSet -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries",
    `Register-ScheduledTask -TaskName ${powershellLiteral(spec.unitName)} -Action $action -Trigger $trigger -Settings $settings -Description ${powershellLiteral(spec.marker)} -Force | Out-Null`
  ].join("; ");
}
function unregisterTaskScript(name2) {
  return `Unregister-ScheduledTask -TaskName ${powershellLiteral(assertUnitName(name2))} -Confirm:$false`;
}
function xmlTag(xml, tag) {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(xml);
  return match?.[1] === void 0 ? null : xmlUnescape(match[1].trim());
}
var LOGON_TASK = {
  mechanism: "windows-task",
  nameOf: (spec) => assertUnitName(spec.unitName),
  xml: scheduledTaskXml,
  script: registerTaskScript,
  // Measured `visible=True` for a task that starts node.exe at logon; a wrapper is
  // the only shape that removes the console rather than hiding it.
  hideWindow: true,
  describe: "runs at logon, not at boot",
  bootCapable: false,
  detectReason: {
    elevated: "administrator rights are available; the task is registered for logon (not for boot)",
    anonymous: "registering a scheduled task needs an elevated process"
  }
};
var BOOT_TASK = {
  mechanism: "windows-boot",
  nameOf: (spec) => bootTaskNameOf(spec.unitName),
  xml: bootTaskXml,
  script: registerBootTaskScript,
  // No wrapper: session 0 has no interactive desktop, so a SYSTEM task that starts
  // node.exe directly already measured `visible=False`. See `TaskFlavour.hideWindow`.
  hideWindow: false,
  describe: "runs at boot as SYSTEM, before any login, in session 0",
  bootCapable: true,
  detectReason: {
    elevated: "administrator rights are available; the boot task runs as SYSTEM in session 0, with no interactive desktop",
    anonymous: "registering a boot task needs an elevated process"
  }
};
function createTaskProvider(ctx, flavour) {
  const mechanism = flavour.mechanism;
  const nameOf = flavour.nameOf;
  const entryOf = (spec) => flavour.hideWindow ? hiddenLaunch(ctx, spec) : { spec, scriptPath: null };
  const artifactOf = (spec) => flavour.hideWindow ? hiddenLaunchPath(ctx, spec) : null;
  const query = async (name2) => {
    const res = await ctx.run("schtasks.exe", ["/Query", "/TN", name2, "/XML"]);
    if (res.error || res.code !== 0)
      return { exists: false, xml: null };
    return { exists: true, xml: res.stdout };
  };
  const inspect = async (spec) => {
    const found = await query(nameOf(spec));
    if (!found.exists || found.xml === null)
      return { exists: false, xml: null, marked: false, matches: false };
    const marked = xmlUnescape(found.xml).includes(spec.marker);
    const entry = entryOf(spec).spec;
    const args = entry.args.map(windowsArg).join(" ");
    const matches = marked && xmlTag(found.xml, "Command") === entry.command && xmlTag(found.xml, "Arguments") === args && (xmlTag(found.xml, "WorkingDirectory") ?? spec.cwd) === spec.cwd;
    return { exists: true, xml: found.xml, marked, matches };
  };
  const syncArtifact = (spec, entry) => {
    if (entry.scriptPath === null)
      return { changed: false, refusal: null };
    const write = writeOwned(entry.scriptPath, assertMarker(spec.marker), hiddenLaunchScript(spec, spec.marker), 420);
    return { changed: write.changed, refusal: write.refusal };
  };
  const hasRegisterCmdlet = async () => {
    const probe = await ctx.run("powershell.exe", ["-NoProfile", "-Command", "Get-Command Register-ScheduledTask"]);
    return probe.error === void 0 || probe.error === null ? /Register-ScheduledTask/.test(probe.stdout) : false;
  };
  const isElevated = async () => {
    const script = "([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)";
    const probe = await ctx.run("powershell.exe", ["-NoProfile", "-Command", script]);
    return probe.error === void 0 || probe.error === null ? /^true$/im.test(probe.stdout.trim()) : false;
  };
  return {
    mechanism,
    async detect() {
      if (ctx.platform !== "win32")
        return { mechanism, available: false, bootCapable: false, privileged: false, reason: "scheduled tasks are Windows-only" };
      const elevated = await isElevated();
      return {
        mechanism,
        available: elevated,
        bootCapable: flavour.bootCapable,
        privileged: elevated,
        reason: elevated ? flavour.detectReason.elevated : flavour.detectReason.anonymous
      };
    },
    async status(spec) {
      try {
        const name2 = nameOf(spec);
        const info = await inspect(spec);
        if (!info.exists)
          return { state: "not-installed", unitPath: null, detail: `no scheduled task named ${name2}`, commands: [] };
        if (!info.marked)
          return { state: "not-installed", unitPath: null, detail: `task ${name2} exists but does not carry this plugin's marker; refusing to treat it as this plugin's entry`, commands: [] };
        const launch = entryOf(spec);
        if (launch.scriptPath !== null && !existsOf(ctx, launch.scriptPath)) {
          const state2 = bootState(true, true, true);
          return { state: state2, unitPath: null, detail: `scheduled task ${name2} is registered, but its wrapper ${launch.scriptPath} is missing, so it would start nothing (${flavour.describe})`, commands: [] };
        }
        if (!info.matches) {
          const state2 = bootState(true, true, true);
          return { state: state2, unitPath: null, detail: `scheduled task ${name2} does not name this machine's launch, so a reinstall is needed (${flavour.describe})`, commands: [] };
        }
        const state = bootState(true, true, false);
        return { state, unitPath: null, detail: `scheduled task ${name2} is registered (${flavour.describe})`, commands: [] };
      } catch (error) {
        return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
      }
    },
    async install(spec) {
      try {
        validate4(spec);
        const name2 = nameOf(spec);
        const marker = assertMarker(spec.marker);
        const info = await inspect(spec);
        if (info.exists && !info.marked)
          return failed(`scheduled task ${name2} already exists and was not written by this plugin; refusing to overwrite it`);
        if (!await isElevated())
          return failed("registering a scheduled task needs an elevated process", { needsPrivilege: true });
        const elevatedCommands = [
          windowsDisplayCommand("powershell.exe", ["-NoProfile", "-Command", unregisterTaskScript(name2)]),
          windowsDisplayCommand("schtasks.exe", ["/Query", "/TN", name2, "/XML"])
        ];
        const entry = entryOf(spec);
        if (info.exists && info.matches) {
          const artifact2 = syncArtifact(spec, entry);
          if (artifact2.refusal)
            return failed(artifact2.refusal, { needsPrivilege: true });
          const verify = await query(name2);
          if (verify.exists)
            return { ok: true, changed: artifact2.changed, detail: artifact2.changed ? `scheduled task ${name2} was already registered; its wrapper was rewritten` : `scheduled task ${name2} is already registered`, commands: [], needsPrivilege: true };
        }
        const artifact = syncArtifact(spec, entry);
        if (artifact.refusal)
          return failed(artifact.refusal, { needsPrivilege: true });
        const cmdlet = await hasRegisterCmdlet();
        if (cmdlet) {
          const script = flavour.script(entry.spec);
          const res = await ctx.run("powershell.exe", ["-NoProfile", "-Command", script]);
          if (codeOf3(res) !== 0)
            return failed(problem3(res, windowsDisplayCommand("powershell.exe", ["-NoProfile", "-Command", script])) ?? "Register-ScheduledTask failed", { needsPrivilege: true, commands: elevatedCommands });
        } else {
          const xmlFile = path5.join(tempDir(ctx), `${name2}.xml`);
          fs6.mkdirSync(path5.dirname(xmlFile), { recursive: true });
          fs6.writeFileSync(xmlFile, Buffer.from(`\uFEFF${flavour.xml(entry.spec)}`, "utf16le"));
          const createCommand = windowsDisplayCommand("schtasks.exe", ["/Create", "/TN", name2, "/XML", xmlFile, "/F"]);
          const create = await ctx.run("schtasks.exe", ["/Create", "/TN", name2, "/XML", xmlFile, "/F"]);
          if (codeOf3(create) !== 0)
            return failed(problem3(create, createCommand) ?? "schtasks /Create failed", { needsPrivilege: true, commands: [createCommand] });
          fs6.rmSync(xmlFile, { force: true });
        }
        const after = await query(name2);
        if (!after.exists)
          return failed(`scheduled task ${name2} was not found after registration`, { changed: true, needsPrivilege: true, commands: elevatedCommands });
        return {
          ok: true,
          changed: true,
          detail: `scheduled task ${name2} registered (${flavour.describe})`,
          commands: [],
          needsPrivilege: true
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    async uninstall(spec) {
      try {
        const name2 = nameOf(spec);
        const marker = assertMarker(spec.marker);
        const info = await inspect(spec);
        const scriptPath = artifactOf(spec);
        if (scriptPath !== null) {
          const own = inspectOwned(scriptPath, marker);
          if (own.exists && !own.owned)
            return failed(own.reason ?? `${scriptPath} was not written by this plugin; refusing to remove anything`);
        }
        if (!info.exists) {
          const orphan = scriptPath === null ? { removed: false, refusal: null } : removeOwned(scriptPath, marker);
          if (orphan.refusal)
            return failed(orphan.refusal);
          return { ok: true, changed: orphan.removed, detail: orphan.removed ? `no scheduled task named ${name2}; removed its orphaned wrapper` : `no scheduled task named ${name2}; already gone`, commands: [], needsPrivilege: false };
        }
        if (!info.marked)
          return failed(`scheduled task ${name2} is not marked as ours; refusing to delete a foreign task`);
        if (!await isElevated())
          return failed("deleting a scheduled task needs an elevated process", { needsPrivilege: true });
        const cmdlet = await hasRegisterCmdlet();
        const res = cmdlet ? await ctx.run("powershell.exe", ["-NoProfile", "-Command", unregisterTaskScript(name2)]) : await ctx.run("schtasks.exe", ["/Delete", "/TN", name2, "/F"]);
        const code = codeOf3(res);
        if (code !== 0 && code !== 1)
          return failed(problem3(res, cmdlet ? "powershell.exe Unregister-ScheduledTask" : windowsDisplayCommand("schtasks.exe", ["/Delete", "/TN", name2, "/F"])) ?? "unregistering the task failed", { needsPrivilege: true });
        const after = await query(name2);
        if (after.exists)
          return failed(`scheduled task ${name2} still exists after removal`, { changed: true, needsPrivilege: true });
        const remove = scriptPath === null ? { removed: false, refusal: null } : removeOwned(scriptPath, marker);
        if (remove.refusal)
          return failed(remove.refusal, { changed: true, needsPrivilege: true });
        return {
          ok: true,
          changed: true,
          detail: `unregistered scheduled task ${name2}`,
          commands: [],
          needsPrivilege: true
        };
      } catch (error) {
        return failed(errorMessage(error));
      }
    },
    /**
     * `/Run` starts the registered task now, and the query proves the task is
     * really registered before the panel is touched. A task does not restart a
     * panel it does not own, so the caller stops the one it drove first.
     */
    async activate(spec) {
      const name2 = nameOf(spec);
      return {
        commands: [["schtasks.exe", "/Run", "/TN", name2]],
        requires: { commands: [["schtasks.exe", "/Query", "/TN", name2]], files: [] },
        display: [windowsDisplayCommand("schtasks.exe", ["/Run", "/TN", name2])]
      };
    },
    /**
     * `/Run` starts the registered task now. Unlike systemd's `restart` this
     * cannot recover a *wedged* panel: the task is written
     * `MultipleInstancesPolicy=IgnoreNew`, so `/Run` on a running instance is a
     * no-op. There is no graceful restart in `schtasks`, so the wait then reports
     * that the panel did not answer rather than claiming it restarted.
     */
    async startCommands(spec) {
      const name2 = nameOf(spec);
      return {
        commands: [["schtasks.exe", "/Run", "/TN", name2]],
        display: [windowsDisplayCommand("schtasks.exe", ["/Run", "/TN", name2])]
      };
    },
    /**
     * No stop command, deliberately — measured on Windows 11 via WSL interop: `/End`
     * delivers no shutdown request (a PowerShell `trap` in the task never ran) and
     * left orphans alive while reporting success. The CLI's `down`, which signals
     * the panel's pids, is the only stop here that runs the stop policy.
     */
    async stopCommands() {
      return null;
    },
    /**
     * Unregistering a task stops nothing that is already running.
     *
     * The wrapper is removed in the same plan, and only when the marker proves it is
     * ours: a switch retires the mechanism it came from, and leaving a `.vbs` behind
     * would accumulate an artifact no entry names. `Remove-Item -LiteralPath` runs
     * argv-only, so no shell quotes it and a path with `&` needs no escaping.
     */
    async retireCommands(spec) {
      const name2 = nameOf(spec);
      const scriptPath = artifactOf(spec);
      const ours = scriptPath !== null && inspectOwned(scriptPath, assertMarker(spec.marker)).owned;
      const cmdlet = await hasRegisterCmdlet();
      return {
        commands: [
          cmdlet ? ["powershell.exe", "-NoProfile", "-Command", unregisterTaskScript(name2)] : ["schtasks.exe", "/Delete", "/TN", name2, "/F"],
          ...ours && scriptPath !== null ? [["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", `Remove-Item -LiteralPath ${powershellLiteral(scriptPath)} -Force -ErrorAction SilentlyContinue`]] : []
        ],
        display: [
          windowsDisplayCommand("schtasks.exe", ["/Delete", "/TN", name2, "/F"]),
          ...ours && scriptPath !== null ? [windowsDisplayCommand("powershell.exe", ["-NoProfile", "-Command", `Remove-Item -LiteralPath ${powershellLiteral(scriptPath)} -Force`])] : []
        ]
      };
    }
  };
}
function createWindowsTaskProvider(ctx) {
  return createTaskProvider(ctx, LOGON_TASK);
}
function createWindowsBootProvider(ctx) {
  return createTaskProvider(ctx, BOOT_TASK);
}
function createWindowsRunProvider(ctx) {
  return createWindowsRunProviderImpl(ctx);
}

// src/boot/fallback.ts
var RESTART_POLICY = "use the container restart policy instead: `docker run --restart unless-stopped`, or `restart: unless-stopped` in a compose file";
function detectContainer(ctx) {
  if (existsOf(ctx, "/.dockerenv"))
    return "Docker (/.dockerenv)";
  if (existsOf(ctx, "/run/.containerenv"))
    return "Podman (/run/.containerenv)";
  if (ctx.env.container?.trim())
    return `container environment (container=${ctx.env.container.trim()})`;
  const cgroup = existsOf(ctx, "/proc/1/cgroup") ? readText("/proc/1/cgroup") : null;
  if (cgroup) {
    if (cgroup.includes("kubepods"))
      return "Kubernetes (cgroup kubepods)";
    if (cgroup.includes("docker"))
      return "Docker (cgroup docker)";
    if (cgroup.includes("lxc"))
      return "LXC (cgroup lxc)";
    if (cgroup.includes("containerd"))
      return "containerd (cgroup)";
  }
  return null;
}
function createContainerProvider(ctx) {
  const mechanism = "container";
  return {
    mechanism,
    async detect() {
      const container = detectContainer(ctx);
      return {
        mechanism,
        available: container !== null,
        bootCapable: false,
        privileged: false,
        reason: container === null ? "this process does not look like it is inside a container" : `this process runs inside ${container}; an OS boot entry would live on the host, not here`
      };
    },
    async status() {
      const container = detectContainer(ctx);
      return {
        state: "unsupported",
        unitPath: null,
        detail: container === null ? "no container detected" : `running inside ${container}; ${RESTART_POLICY}`,
        commands: []
      };
    },
    async install() {
      const container = detectContainer(ctx);
      return failed(
        container === null ? `no container detected; ${RESTART_POLICY}` : `this process runs inside ${container}; an OS boot entry would be installed outside the container \u2014 ${RESTART_POLICY}`
      );
    },
    async uninstall() {
      return failed("nothing to uninstall: this plugin installed no OS boot entry for a container; the container restart policy is what starts it");
    },
    async activate() {
      return null;
    }
  };
}
function createUnsupportedProvider(platform) {
  const mechanism = "unsupported";
  const reason = `no boot mechanism is known for ${platform}`;
  return {
    mechanism,
    async detect() {
      return { mechanism, available: true, bootCapable: false, privileged: false, reason };
    },
    async status(_spec) {
      return { state: "unsupported", unitPath: null, detail: reason, commands: [] };
    },
    async install(_spec) {
      return failed(`this plugin has no boot mechanism for ${platform}; start home-hosted from your platform's own service manager`);
    },
    async uninstall(_spec) {
      return failed(`this plugin has no boot mechanism for ${platform}, so it installed nothing to remove`);
    },
    async activate() {
      return null;
    }
  };
}

// src/boot/ladder.ts
function platformKind(platform) {
  if (platform === "linux" || platform === "darwin" || platform === "win32")
    return platform;
  return "other";
}
function bootProviders(ctx, platform = ctx.platform) {
  const container = createContainerProvider(ctx);
  const unsupported = createUnsupportedProvider(platform);
  switch (platform) {
    case "linux":
      return [createSystemdUserProvider(ctx), createSystemdSystemProvider(ctx), createXdgAutostartProvider(ctx), container, unsupported];
    case "darwin":
      return [createLaunchdAgentProvider(ctx), createLaunchdDaemonProvider(ctx), unsupported];
    case "win32":
      return [createWindowsRunProvider(ctx), createWindowsTaskProvider(ctx), createWindowsBootProvider(ctx), unsupported];
    default:
      return [container, unsupported];
  }
}
function createBootLadder(options = {}) {
  const platform = options.platform ?? process2.platform;
  const uid = options.uid === void 0 ? process2.getuid?.() ?? null : options.uid;
  const isRoot = uid === 0;
  const ctx = {
    platform,
    home: options.home ?? os2.homedir(),
    env: options.env ?? process2.env,
    run: options.run ?? run,
    sudo: options.sudo ?? (async () => isRoot ? true : await sudoAvailable()),
    isRoot,
    uid: options.uid,
    ownerPaths: options.ownerPaths,
    passwd: options.passwd,
    warn: options.warn,
    exists: options.exists
  };
  const providers = bootProviders(ctx, platform);
  const kind = platformKind(platform);
  async function detectAll() {
    const candidates = await Promise.all(providers.map(async (provider) => {
      try {
        return await provider.detect();
      } catch (error) {
        return {
          mechanism: provider.mechanism,
          available: false,
          bootCapable: false,
          privileged: false,
          reason: `detection failed: ${errorMessage(error)}`
        };
      }
    }));
    return { platform: kind, candidates };
  }
  async function safeStatus(provider, spec) {
    try {
      return await provider.status(spec);
    } catch (error) {
      return { state: "not-installed", unitPath: null, detail: errorMessage(error), commands: [] };
    }
  }
  const OPT_IN_ONLY = /* @__PURE__ */ new Set(["windows-boot"]);
  function recommend(candidates) {
    const byMechanism = new Map(candidates.map((candidate) => [candidate.mechanism, candidate]));
    const available = providers.map((provider) => provider.mechanism).filter((mechanism) => byMechanism.get(mechanism)?.available === true);
    const usable = (mechanism) => mechanism !== "container" && mechanism !== "unsupported" && !OPT_IN_ONLY.has(mechanism);
    if (available.includes("container"))
      return "container";
    const readyBoot = available.find((mechanism) => usable(mechanism) && byMechanism.get(mechanism)?.bootCapable === true && byMechanism.get(mechanism)?.privileged === true);
    if (readyBoot)
      return readyBoot;
    const ready = available.find((mechanism) => usable(mechanism) && byMechanism.get(mechanism)?.privileged === true);
    if (ready)
      return ready;
    const bootCapable = available.find((mechanism) => usable(mechanism) && byMechanism.get(mechanism)?.bootCapable === true);
    if (bootCapable)
      return bootCapable;
    return available.find((mechanism) => mechanism !== "unsupported") ?? available[0] ?? null;
  }
  async function buildStatus(spec, mechanism) {
    const { candidates } = await detectAll();
    const byMechanism = new Map(candidates.map((candidate2) => [candidate2.mechanism, candidate2]));
    const statuses = /* @__PURE__ */ new Map();
    for (const [provider, status2] of await Promise.all(providers.map(async (provider2) => [provider2, await safeStatus(provider2, spec)])))
      statuses.set(provider.mechanism, status2);
    const explicit = mechanism ? providers.find((provider) => provider.mechanism === mechanism) : void 0;
    const installedProvider = [...providers].filter((provider) => {
      const status2 = statuses.get(provider.mechanism);
      return status2 !== void 0 && isInstalledState(status2.state);
    }).sort((left, right) => rankInstalled(statuses.get(left.mechanism)?.state) - rankInstalled(statuses.get(right.mechanism)?.state))[0];
    const recommended = recommend(candidates);
    const target = explicit ?? installedProvider ?? (recommended ? providers.find((provider) => provider.mechanism === recommended) : void 0);
    const explicitStatus = explicit ? statuses.get(explicit.mechanism) : void 0;
    const installedMechanism = explicit && explicitStatus && isInstalledState(explicitStatus.state) ? explicit.mechanism : installedProvider?.mechanism ?? null;
    const common = { platform: kind, mechanism: installedMechanism, recommended, candidates };
    if (!target) {
      return {
        ...common,
        state: "unsupported",
        bootCapable: false,
        privileged: false,
        unitPath: null,
        commands: [],
        detail: `no boot mechanism is available on ${platform}`
      };
    }
    const status = statuses.get(target.mechanism);
    const candidate = byMechanism.get(target.mechanism);
    const alsoInstalled = providers.filter((provider) => provider.mechanism !== target.mechanism && isInstalledState(statuses.get(provider.mechanism)?.state ?? "unsupported")).map((provider) => provider.mechanism);
    return {
      ...common,
      state: status?.state ?? "unsupported",
      bootCapable: candidate?.bootCapable ?? false,
      privileged: candidate?.privileged ?? false,
      unitPath: status?.unitPath ?? null,
      commands: status?.commands ?? [],
      detail: `${status?.detail ?? "no detail"}${alsoInstalled.length ? `; also installed: ${alsoInstalled.join(", ")}` : ""}`
    };
  }
  async function safeInstall(provider, spec) {
    try {
      return await provider.install(spec);
    } catch (error) {
      return failed(errorMessage(error));
    }
  }
  async function safeUninstall(provider, spec) {
    try {
      return await provider.uninstall(spec);
    } catch (error) {
      return failed(errorMessage(error));
    }
  }
  async function safeActivate(provider, spec) {
    if (provider.activate === void 0)
      return null;
    try {
      return await provider.activate(spec);
    } catch {
      return null;
    }
  }
  async function safeRetirement(provider, spec) {
    if (provider.retireCommands === void 0)
      return null;
    try {
      return await provider.retireCommands(spec);
    } catch {
      return null;
    }
  }
  async function safeStop(provider, spec) {
    if (provider.stopCommands === void 0)
      return [];
    try {
      return (await provider.stopCommands(spec))?.commands ?? [];
    } catch {
      return [];
    }
  }
  async function safeControl(provider, spec, action) {
    const method = action === "start" ? provider.startCommands : provider.stopCommands;
    if (method === void 0)
      return null;
    try {
      return await method.call(provider, spec);
    } catch {
      return null;
    }
  }
  function rankInstalled(state) {
    if (state === "enabled-running")
      return 0;
    if (state === "enabled-failing")
      return 1;
    return 2;
  }
  async function installedMechanisms(spec) {
    const probes = await Promise.all(providers.map(async (provider) => [provider, await safeStatus(provider, spec)]));
    return probes.filter(([, status]) => isInstalledState(status.state)).map(([provider]) => provider);
  }
  function pick(status, mechanism) {
    return pickOf(mechanism ?? status.mechanism);
  }
  function pickOf(mechanism) {
    return mechanism === null || mechanism === void 0 ? void 0 : providers.find((provider) => provider.mechanism === mechanism);
  }
  return {
    providers,
    detect: detectAll,
    status: buildStatus,
    async install(spec, mechanism) {
      const before = await buildStatus(spec, mechanism);
      const target = pickOf(mechanism ?? before.mechanism ?? before.recommended);
      if (!target) {
        return {
          ...failed(`no boot mechanism is available on ${platform}`),
          mechanism: null,
          status: before
        };
      }
      const result = await safeInstall(target, spec);
      const status = await buildStatus(spec, mechanism);
      return {
        ...result,
        mechanism: result.ok ? target.mechanism : status.mechanism,
        status
      };
    },
    async uninstall(spec, mechanism) {
      const before = await buildStatus(spec, mechanism);
      const target = pick(before, mechanism);
      if (!target) {
        return {
          ok: true,
          changed: false,
          detail: "no OS boot entry is installed for this plugin, so there is nothing to uninstall",
          commands: [],
          needsPrivilege: false,
          status: before
        };
      }
      const result = await safeUninstall(target, spec);
      const status = await buildStatus(spec, mechanism);
      return { ...result, status };
    },
    /**
     * The start steps for the installed mechanism, plus the retirement of every
     * other entry on this machine.
     *
     * A switch is the whole reason this exists: the old entry has to go, and it
     * can only go after the panel is down — retiring it first would stop the
     * panel, and the plugin with it, before the new entry was ever told to
     * start. So both halves are handed to one caller that runs them in order,
     * detached. Nothing is stopped here.
     *
     * `from` is the mechanism being left, which the caller knows and this cannot
     * infer: `install()` has already run, so the *target* reads as installed too
     * and the mechanism that is actually holding the panel is no longer the first
     * installed one. Without it there is nothing to detach — stopping the target
     * would be a no-op while the previous entry's restart policy revived the
     * panel the moment the CLI's `down` returned.
     */
    async activate(spec, mechanism, from) {
      const status = await buildStatus(spec, mechanism);
      const target = pick(status, mechanism);
      if (!target)
        return null;
      const start = await safeActivate(target, spec);
      if (start === null)
        return null;
      const others = (await installedMechanisms(spec)).filter((provider) => provider.mechanism !== target.mechanism);
      const retirements = await Promise.all(others.map(async (provider) => [provider, await safeRetirement(provider, spec)]));
      const usable = retirements.filter((pair) => pair[1] !== null);
      const supervised = from === void 0 || from === null ? void 0 : providers.find((provider) => provider.mechanism === from);
      const stop = supervised === void 0 ? [] : await safeStop(supervised, spec);
      return {
        ...start,
        stop,
        // A mechanism whose entry cannot be removed without stopping the panel is
        // left alone here: one stale entry is better than a panel nothing starts.
        retire: usable.flatMap(([, retirement]) => retirement.commands),
        retired: usable.map(([provider]) => provider.mechanism),
        retireDisplay: usable.flatMap(([, retirement]) => retirement.display)
      };
    },
    /**
     * The installed entry's own start or stop for the panel it supervises.
     *
     * The answer is deliberately the *installed* mechanism, never the recommended
     * one: a machine with no entry at all is exactly when the CLI is right
     * (`null`). `mechanism` lets the caller pass the one it reported, so the entry
     * that acts is the entry the page names.
     */
    async control(spec, action, mechanism) {
      const status = await buildStatus(spec, mechanism ?? void 0);
      const provider = status.mechanism === null ? void 0 : pickOf(status.mechanism);
      if (provider === void 0)
        return null;
      const control = await safeControl(provider, spec, action);
      return control === null ? null : { ...control, mechanism: provider.mechanism };
    }
  };
}

// src/home-hosted/config-file.ts
import fs13 from "node:fs";
import path12 from "node:path";

// src/home-hosted/layout.ts
import fs7 from "node:fs";
import path6 from "node:path";
var HH_DIR = ".hh";
function hhDir(home) {
  return path6.join(home, HH_DIR);
}
function globalSettingsFile(home) {
  return path6.join(hhDir(home), "settings.json");
}
function workspacesFile(home) {
  return path6.join(hhDir(home), "workspaces.json");
}
function secretsFile(home) {
  return path6.join(hhDir(home), ".control-secrets.json");
}
function sharedCredentialFile(home) {
  return path6.join(hhDir(home), ".shared-credential");
}
function runFile(home) {
  return path6.join(hhDir(home), "run.json");
}
function installedUiRecordFile(home) {
  return path6.join(hhDir(home), ".ui", "ui.json");
}
function workspaceDir(home, workspace) {
  if (!isWorkspaceId(workspace))
    throw new Error(`workspace id ${JSON.stringify(workspace)} must match ^[a-z0-9][a-z0-9_-]*$`);
  return path6.join(hhDir(home), workspace);
}
function serversFile(home, workspace) {
  return path6.join(workspaceDir(home, workspace), "servers.config.json");
}
function readWorkspaces(home) {
  const file = workspacesFile(home);
  if (!fs7.existsSync(file))
    return { workspaces: [], error: null };
  let parsed;
  try {
    const text = readStateFile(file);
    if (text === null)
      throw new Error("unreadable");
    parsed = JSON.parse(text);
  } catch {
    return { workspaces: [], error: `${path6.relative(home, file)} could not be parsed` };
  }
  const list = isRecord(parsed) && Array.isArray(parsed.workspaces) ? parsed.workspaces : null;
  if (list === null)
    return { workspaces: [], error: `${path6.relative(home, file)} has no workspaces list` };
  const workspaces = [];
  for (const entry of list) {
    if (!isRecord(entry) || typeof entry.id !== "string" || entry.id.length === 0)
      return { workspaces: [], error: `${path6.relative(home, file)} has an entry without an id` };
    if (!isWorkspaceId(entry.id))
      return { workspaces: [], error: `${path6.relative(home, file)} has an id that is not a valid workspace id (${JSON.stringify(entry.id)})` };
    workspaces.push({ id: entry.id, label: typeof entry.label === "string" && entry.label.length > 0 ? entry.label : entry.id });
  }
  return { workspaces, error: null };
}
function defaultWorkspace(home) {
  const { workspaces } = readWorkspaces(home);
  return workspaces.find((entry) => entry.id === DEFAULT_WORKSPACE)?.id ?? workspaces[0]?.id ?? DEFAULT_WORKSPACE;
}
function isHhRoot(home) {
  return fs7.existsSync(workspacesFile(home)) || fs7.existsSync(globalSettingsFile(home));
}
function isLegacyRoot(home) {
  if (isHhRoot(home))
    return false;
  return ["servers.config.json", ".control-secrets.json", "run.json", ".state"].some((name2) => fs7.existsSync(path6.join(home, name2)));
}
function migrationRefusal(home) {
  if (!isLegacyRoot(home))
    return null;
  return `${home} still uses the pre-0.7 layout (state at the top level), which home-hosted 0.8 no longer relocates. Install the latest 0.7.x once \u2014 its first run moves that state into .hh/ \u2014 then start this release.`;
}

// src/home-hosted/panel-schema.ts
import fs12 from "node:fs";
import path11 from "node:path";

// src/home-hosted/resolve.ts
import { createRequire } from "node:module";
import fs11 from "node:fs";
import path10 from "node:path";
import process5 from "node:process";

// src/home-hosted/launch.ts
import fs9 from "node:fs";
import path8 from "node:path";
import process3 from "node:process";

// src/util/paths.ts
import crypto from "node:crypto";
import fs8 from "node:fs";
import os3 from "node:os";
import path7 from "node:path";
function expandHome(value) {
  if (value === "~")
    return os3.homedir();
  if (value.startsWith("~/") || value.startsWith("~\\"))
    return path7.join(os3.homedir(), value.slice(2));
  return value;
}
function resolveUnder(value, homeDir) {
  if (value === "~")
    return path7.resolve(homeDir);
  if (value.startsWith("~/") || value.startsWith("~\\"))
    return path7.resolve(path7.join(homeDir, value.slice(2)));
  return path7.isAbsolute(value) ? path7.resolve(value) : path7.resolve(homeDir, value);
}
function dshHome() {
  const configured = process.env.DSH_HOME?.trim();
  return configured ? path7.resolve(expandHome(configured)) : path7.join(os3.homedir(), ".dsh");
}
function resolveHomeHostedHome(stateDir, env = process.env, homeDir = os3.homedir(), chosen = null) {
  const configured = env.HHOSTED_HOME?.trim();
  if (configured)
    return { home: resolveUnder(configured, homeDir), source: "env" };
  if (chosen !== null && chosen.trim().length > 0)
    return { home: resolveUnder(chosen.trim(), homeDir), source: "setting" };
  const state = resolveUnder(stateDir, homeDir);
  const own = path7.join(state, "panel");
  if (fs8.existsSync(own))
    return { home: own, source: "instance" };
  const legacy = path7.join(homeDir, ".home-hosted");
  if (isEstablishedInstance(state, homeDir) && hasLivePanel(legacy))
    return { home: legacy, source: "legacy" };
  return { home: own, source: "instance" };
}
function isEstablishedInstance(stateDir, homeDir) {
  if (stateDir === path7.join(homeDir, ".dsh", "dsh-home-hosted"))
    return true;
  try {
    return fs8.statSync(path7.join(stateDir, "settings.json")).isFile();
  } catch {
    return false;
  }
}
function hasLivePanel(home) {
  if (isHhRoot(home) || fs8.existsSync(path7.join(home, "servers.config.json")))
    return true;
  for (const file of [runFile(home), path7.join(home, "run.json")]) {
    try {
      const raw = JSON.parse(fs8.readFileSync(file, "utf8"));
      if (typeof raw.pid !== "number")
        continue;
      process.kill(raw.pid, 0);
      return true;
    } catch {
    }
  }
  return false;
}
function bootUnitName(stateDir) {
  if (isMachineDefaultStateDir(stateDir))
    return "home-hosted";
  const key = path7.resolve(expandHome(stateDir?.trim() ?? ""));
  return `home-hosted-${crypto.createHash("sha256").update(key).digest("hex").slice(0, 8)}`;
}
function isMachineDefaultStateDir(stateDir) {
  const bare = stateDir?.trim();
  if (bare === void 0 || bare.length === 0)
    return true;
  return path7.resolve(expandHome(bare)) === path7.join(os3.homedir(), ".dsh", "dsh-home-hosted");
}
function pluginStateDir(override) {
  const configured = override?.trim();
  if (configured)
    return path7.resolve(expandHome(configured));
  return path7.join(dshHome(), "dsh-home-hosted");
}

// src/home-hosted/launch.ts
var LEGACY_BOOT_UNIT_NAME = "home-hosted";
function isExecutableFile(candidate) {
  try {
    if (!fs9.statSync(candidate).isFile())
      return false;
    fs9.accessSync(candidate, fs9.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}
async function whichAll(command, options = {}) {
  const platform = options.platform ?? process3.platform;
  if (platform === "win32") {
    const exec = options.exec ?? ((program, args) => run(program, args, { timeoutMs: 5e3 }));
    const result = await exec("where.exe", [command]);
    return result.code !== 0 ? [] : result.stdout.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  }
  if (command.includes("/"))
    return isExecutableFile(command) ? [path8.resolve(command)] : [];
  const hits = [];
  for (const dir of ((options.env ?? process3.env).PATH ?? "").split(path8.delimiter)) {
    if (dir.length === 0)
      continue;
    const candidate = path8.resolve(dir, command);
    if (!hits.includes(candidate) && isExecutableFile(candidate))
      hits.push(candidate);
  }
  return hits;
}
async function which(command, options = {}) {
  return (await whichAll(command, options))[0] ?? null;
}
function isWindowsSystemPath(candidate, options = {}) {
  if ((options.platform ?? process3.platform) !== "win32")
    return false;
  const env = options.env ?? process3.env;
  const declared = [env.SystemRoot, env.WINDIR].filter((value) => typeof value === "string" && value.trim().length > 0);
  const roots = declared.length > 0 ? declared : ["C:\\Windows"];
  return roots.some((root) => {
    const relative = path8.win32.relative(path8.win32.resolve(root), path8.win32.resolve(candidate));
    return relative.length > 0 && relative !== ".." && !relative.startsWith(`..${path8.win32.sep}`) && !path8.win32.isAbsolute(relative);
  });
}
function parseVersion(output) {
  const match = /(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/.exec(output ?? "");
  return match === null ? null : `${match[1]}.${match[2]}.${match[3]}${match[4] === void 0 ? "" : `-${match[4]}`}`;
}
function resolveShimmedCli(absolute, nodePath = process3.execPath) {
  if (!fs9.existsSync(absolute))
    return null;
  if (/\.(?:mjs|cjs|js)$/.test(absolute))
    return { program: nodePath, args: [absolute], cliEntry: absolute, shimPath: null, source: "entry" };
  const shimTarget = /^#\s*cmd-shim-target=(.+)$/m.exec(readText(absolute) ?? "")?.[1]?.trim();
  if (shimTarget !== void 0 && fs9.existsSync(shimTarget))
    return { program: nodePath, args: [shimTarget], cliEntry: shimTarget, shimPath: absolute, source: "shim-target" };
  return { program: absolute, args: [], cliEntry: null, shimPath: absolute, source: "shim" };
}
function homeHostedEnv(facts, launch, extra = {}) {
  const source = facts.env ?? process3.env;
  const dirs = [
    launch.shimPath === null ? null : path8.dirname(launch.shimPath),
    path8.dirname(process3.execPath),
    ...(source.PATH ?? "").split(path8.delimiter),
    "/usr/local/bin",
    "/usr/bin",
    "/bin"
  ].filter((dir) => typeof dir === "string" && dir.length > 0);
  const seen = /* @__PURE__ */ new Set();
  const pathValue = dirs.filter((dir) => {
    if (seen.has(dir))
      return false;
    seen.add(dir);
    return true;
  }).join(path8.delimiter);
  const env = {
    PATH: pathValue,
    HOME: source.HOME ?? source.USERPROFILE ?? "",
    HHOSTED_HOME: facts.home,
    ...extra
  };
  const accountHome = facts.accountHome?.trim();
  if (accountHome !== void 0 && accountHome.length > 0) {
    if (accountHome !== env.HOME)
      env.HOME = accountHome;
  } else if (facts.accountHome === null) {
    delete env.HOME;
  }
  if (facts.projectDir)
    env.HHOSTED_PROJECT = facts.projectDir;
  return env;
}
function buildHomeHostedBootSpec(facts, launch, options) {
  const logDir = path8.join(facts.home, ".logs");
  fs9.mkdirSync(logDir, { recursive: true });
  const args = [...launch.args, "up", "--foreground", "--home", facts.home];
  if (facts.projectDir)
    args.push("--project", facts.projectDir);
  return {
    command: launch.program,
    args,
    cwd: facts.projectDir ?? facts.home,
    env: homeHostedEnv(
      {
        ...facts,
        // `undefined` means the option was not given; `null` is a decision (an
        // account whose home is unknowable), and `??` would erase it.
        accountHome: options.accountHome === void 0 ? facts.accountHome : options.accountHome,
        env: options.env ?? facts.env
      },
      launch
    ),
    marker: options.marker ?? "managed by dsh-home-hosted",
    // One artifact per state root, so two plugin instances cannot overwrite or
    // delete each other's entry. The machine-default install keeps the old name.
    unitName: options.unitName ?? bootUnitName(options.stateDir),
    label: "home-hosted control panel",
    logDir
  };
}

// src/home-hosted/node-interpreter.ts
import fs10 from "node:fs";
import path9 from "node:path";
import process4 from "node:process";
var BUNDLED_NODE_DIRS = ["runtime", "primary-runtime", "dependencies", "node", "bin"];
var PROBE_TIMEOUT_MS = 5e3;
var FAILURE_TTL_MS = 6e4;
var NO_INTERPRETER_DETAIL = "the home-hosted CLI was found, but no node that can run it was: this process is the DeepSeek Harness Desktop application, an autostart entry carries no environment so the entry cannot be told to behave as node, and neither the node bundled with Desktop nor a `node` on PATH answered. Install Node, or run dsh under plain node";
function processResourcesPath() {
  const value = process4.resourcesPath;
  return typeof value === "string" && value.length > 0 ? value : null;
}
async function runVersion(file) {
  const result = await run(file, ["--version"], { timeoutMs: PROBE_TIMEOUT_MS });
  if (result.code !== 0)
    return false;
  return parseVersion(result.stdout) !== null || parseVersion(result.stderr) !== null;
}
async function resolveNodeInterpreter(deps = {}) {
  const platform = deps.platform ?? process4.platform;
  const execPath = deps.execPath ?? process4.execPath;
  const electron = deps.electron === void 0 ? process4.versions.electron : deps.electron;
  if (electron === null || electron === void 0 || electron.length === 0)
    return { path: execPath, source: "execPath" };
  const resourcesPath = deps.resourcesPath === void 0 ? processResourcesPath() : deps.resourcesPath;
  const exists = deps.exists ?? fs10.existsSync;
  const probe = deps.probe ?? runVersion;
  if (typeof resourcesPath === "string" && resourcesPath.length > 0) {
    const bundled = (platform === "win32" ? path9.win32 : path9.posix).join(resourcesPath, ...BUNDLED_NODE_DIRS, platform === "win32" ? "node.exe" : "node");
    if (exists(bundled) && await probe(bundled))
      return { path: bundled, source: "bundled" };
  }
  const found = await (deps.findOnPath ?? which)("node");
  if (found !== null && await probe(found))
    return { path: found, source: "path" };
  return null;
}
function launchRunsScript(launch) {
  if (launch === null)
    return false;
  return launch.args.length > 0 || launch.cliEntry !== null;
}
var CMD_METACHARACTER = /[&|<>^%]/;
function cmdShimArgv(program, words, platform = process4.platform) {
  if (!/\.(?:cmd|bat)$/i.test(program))
    return { kind: "none" };
  if (platform !== "win32")
    return { kind: "refused", reason: `${program} is a Windows command shim, which ${platform} cannot run` };
  if (CMD_METACHARACTER.test(program))
    return { kind: "refused", reason: `${program} carries a cmd.exe metacharacter, so it cannot be passed to cmd.exe safely` };
  return { kind: "argv", argv: [process4.env.ComSpec ?? "cmd.exe", "/d", "/c", program, ...words] };
}
async function launchArgv(launch, words, source = nodeInterpreter, platform = process4.platform) {
  const shim = cmdShimArgv(launch.program, words, platform);
  if (shim.kind === "refused")
    return null;
  if (shim.kind === "argv")
    return shim.argv;
  if (launchRunsScript(launch)) {
    const interpreter = await source();
    return interpreter === null ? null : [interpreter.path, ...launch.args, ...words];
  }
  return [launch.program, ...words];
}
function helperArgv(launch, words, platform = process4.platform) {
  const shim = cmdShimArgv(launch.program, words, platform);
  if (shim.kind === "refused")
    return null;
  if (shim.kind === "argv")
    return { program: shim.argv[0] ?? "cmd.exe", args: shim.argv.slice(1) };
  if (launchRunsScript(launch)) {
    return { program: "process.execPath", args: [...launch.args, ...words] };
  }
  return { program: launch.program, args: words };
}
var cached = null;
async function nodeInterpreter() {
  const now = Date.now();
  if (cached !== null && (cached.value !== null || now - cached.at < FAILURE_TTL_MS))
    return cached.value;
  const value = await resolveNodeInterpreter();
  cached = { at: now, value };
  return value;
}

// src/home-hosted/resolve.ts
var EXPECTED_RANGE = "^0.24.9";
var MIN_SUPPORTED_VERSION = "0.22.3";
function pinnedManifestPath() {
  try {
    return createRequire(import.meta.url).resolve("home-hosted/package.json");
  } catch {
    return null;
  }
}
function binEntryFromManifest(manifestPath) {
  try {
    const manifest = JSON.parse(fs11.readFileSync(manifestPath, "utf8"));
    const declared = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.["home-hosted"] ?? Object.values(manifest.bin ?? {})[0];
    return typeof declared === "string" && declared.length > 0 ? path10.resolve(path10.dirname(manifestPath), declared) : null;
  } catch {
    return null;
  }
}
function compareVersions(a, b) {
  const split = (value) => {
    const [core, pre = ""] = value.split("-", 2);
    return {
      parts: (core ?? "").split(".").map((part) => Number.parseInt(part, 10) || 0),
      pre: pre.length > 0 ? pre.split(".") : []
    };
  };
  const left = split(a);
  const right = split(b);
  for (let index = 0; index < 3; index += 1) {
    const diff = (left.parts[index] ?? 0) - (right.parts[index] ?? 0);
    if (diff !== 0)
      return diff < 0 ? -1 : 1;
  }
  if (left.pre.length === 0 || right.pre.length === 0) {
    if (left.pre.length === right.pre.length)
      return 0;
    return left.pre.length === 0 ? 1 : -1;
  }
  for (let index = 0; index < Math.max(left.pre.length, right.pre.length); index += 1) {
    const one = left.pre[index];
    const two = right.pre[index];
    if (one === void 0)
      return -1;
    if (two === void 0)
      return 1;
    if (one === two)
      continue;
    const oneNum = /^\d+$/.test(one) ? Number.parseInt(one, 10) : null;
    const twoNum = /^\d+$/.test(two) ? Number.parseInt(two, 10) : null;
    if (oneNum !== null && twoNum !== null)
      return oneNum < twoNum ? -1 : 1;
    if (oneNum !== null)
      return -1;
    if (twoNum !== null)
      return 1;
    return one < two ? -1 : 1;
  }
  return 0;
}
function detailFor(source, version, supported, prefer, unusableOverride = null) {
  const shown = version ?? "unknown version";
  switch (source) {
    case "config":
      if (unusableOverride === null) {
        return supported ? `from the configured command (${shown})` : `the configured command (${shown}) is below the oldest supported release (${MIN_SUPPORTED_VERSION})`;
      }
      return unusableOverride.reason === "missing" ? `the configured command could not be used: ${unusableOverride.path} does not exist (or is not a file this plugin can run); fix homeHostedCommand, or clear it to let the plugin choose` : `the configured command could not be used: ${unusableOverride.path} did not identify as home-hosted (it answered no version), so it was not run; fix homeHostedCommand, or clear it to let the plugin choose`;
    case "dependency":
      return supported ? `the pinned dependency (${shown})` : `the pinned dependency is below the oldest supported release (${MIN_SUPPORTED_VERSION})`;
    case "path":
      if (!supported)
        return `the global install on PATH (${shown}) is below the oldest supported release (${MIN_SUPPORTED_VERSION})`;
      return prefer === "global" ? `the global install on PATH (${shown})` : `a global install on PATH (${shown}), not the pinned dependency ${EXPECTED_RANGE}`;
    default:
      return "no home-hosted CLI found: install the plugin with its dependencies, or put home-hosted on PATH";
  }
}
function rejectionReason(entry) {
  switch (entry.reason) {
    case "system-directory":
      return `${entry.path} is in the Windows system directory, where a package manager never installs`;
    case "not-runnable":
      return `${entry.path} is not a file this plugin can run`;
    default:
      return `${entry.path} did not identify as home-hosted`;
  }
}
function pathRejectionNote(rejected) {
  if (rejected.length === 0)
    return null;
  const clauses = rejected.map(rejectionReason);
  return `on PATH: ${clauses.join("; ")}`;
}
async function defaultReadVersion(launch, timeoutMs, source) {
  const argv = await launchArgv(launch, ["--version"], source);
  if (argv === null)
    return null;
  const [program, ...args] = argv;
  if (program === void 0)
    return null;
  const result = await run(program, args, { timeoutMs });
  return parseVersion(result.stdout) ?? parseVersion(result.stderr);
}
async function resolveCli(options = {}) {
  const timeoutMs = options.timeoutMs ?? 5e3;
  const prefer = options.prefer ?? "pinned";
  const readVersion = options.readVersion ?? ((launch) => defaultReadVersion(launch, timeoutMs, options.nodeInterpreter));
  const locate = options.findOnPath ?? which;
  const override = options.override?.trim();
  let unusableOverride = null;
  if (override !== void 0 && override.length > 0) {
    const launch = resolveShimmedCli(path10.resolve(override));
    if (launch === null) {
      unusableOverride = { reason: "missing", path: override };
    } else {
      const version2 = await readVersion(launch);
      if (version2 === null) {
        unusableOverride = { reason: "not-identified", path: launch.cliEntry ?? launch.shimPath ?? launch.program };
      } else {
        const supported2 = compareVersions(version2, MIN_SUPPORTED_VERSION) >= 0;
        return {
          launch,
          status: {
            source: "config",
            path: launch.cliEntry ?? launch.shimPath ?? launch.program,
            version: version2,
            expectedRange: EXPECTED_RANGE,
            supported: supported2,
            prefer,
            dependency: null,
            global: null,
            detail: detailFor("config", version2, supported2, prefer)
          }
        };
      }
    }
  }
  const manifest = (options.packageManifest ?? pinnedManifestPath)();
  const dependencyEntry = manifest === null ? null : binEntryFromManifest(manifest);
  let dependency = null;
  if (dependencyEntry !== null && fs11.existsSync(dependencyEntry)) {
    let version2 = null;
    try {
      version2 = JSON.parse(fs11.readFileSync(manifest, "utf8")).version ?? null;
    } catch {
      version2 = null;
    }
    dependency = {
      candidate: { source: "dependency", path: dependencyEntry, version: version2 },
      launch: { program: process5.execPath, args: [dependencyEntry], cliEntry: dependencyEntry, shimPath: null, source: "entry" }
    };
  }
  const platform = options.platform ?? process5.platform;
  const listAll = options.findAllOnPath ?? (options.findOnPath !== void 0 ? async (command) => [await locate(command)].filter((hit) => hit !== null) : async (command) => await whichAll(command, { platform }));
  const rejected = [];
  let global = null;
  for (const command of ["home-hosted", "hh"]) {
    for (const hit of await listAll(command)) {
      const absolute = path10.resolve(hit);
      if (isWindowsSystemPath(absolute, { platform, env: options.env })) {
        rejected.push({ path: absolute, reason: "system-directory" });
        continue;
      }
      const launch = resolveShimmedCli(absolute);
      if (launch === null) {
        rejected.push({ path: absolute, reason: "not-runnable" });
        continue;
      }
      const version2 = await readVersion(launch);
      if (version2 === null) {
        rejected.push({ path: launch.cliEntry ?? launch.shimPath ?? launch.program, reason: "not-identified" });
        continue;
      }
      global = {
        candidate: { source: "path", path: launch.cliEntry ?? launch.shimPath ?? launch.program, version: version2 },
        launch
      };
      break;
    }
    if (global !== null)
      break;
  }
  const order = prefer === "global" ? [global, dependency] : [dependency, global];
  const chosen = order.find((item) => item !== null) ?? null;
  const dependencySummary = dependency?.candidate ?? null;
  const globalSummary = global?.candidate ?? null;
  const withRejections = (detail) => [detail, pathRejectionNote(rejected)].filter((part) => part !== null).join("; ");
  if (unusableOverride !== null) {
    return {
      launch: null,
      status: {
        source: "config",
        path: unusableOverride.path,
        version: null,
        expectedRange: EXPECTED_RANGE,
        supported: false,
        prefer,
        dependency: dependencySummary,
        global: globalSummary,
        detail: withRejections(detailFor("config", null, false, prefer, unusableOverride))
      }
    };
  }
  if (chosen === null) {
    return {
      launch: null,
      status: {
        source: "none",
        path: null,
        version: null,
        expectedRange: EXPECTED_RANGE,
        supported: false,
        prefer,
        dependency: dependencySummary,
        global: globalSummary,
        detail: withRejections(detailFor("none", null, false, prefer))
      }
    };
  }
  const version = chosen.candidate.version;
  const pinned = chosen.candidate.source === "dependency";
  const supported = version === null ? pinned : compareVersions(version, MIN_SUPPORTED_VERSION) >= 0;
  return {
    launch: chosen.launch,
    status: {
      source: chosen.candidate.source,
      path: chosen.candidate.path,
      version,
      expectedRange: EXPECTED_RANGE,
      supported,
      prefer,
      dependency: dependencySummary,
      global: globalSummary,
      detail: withRejections(detailFor(chosen.candidate.source, version, supported, prefer))
    }
  };
}

// src/home-hosted/panel-schema.ts
var cached2 = null;
function panelConfigSchema() {
  if (cached2 === null)
    cached2 = { schema: readConfigSchemaFrom(pinnedManifestPath()) };
  return cached2.schema;
}
function readConfigSchemaFrom(manifestPath) {
  if (manifestPath === null)
    return null;
  for (const mapPath of publishedSourcemaps(path11.dirname(manifestPath))) {
    let map;
    try {
      map = JSON.parse(fs12.readFileSync(mapPath, "utf8"));
    } catch {
      continue;
    }
    for (const text of map.sourcesContent ?? []) {
      if (typeof text !== "string" || !text.includes("export const CONFIG_SCHEMA"))
        continue;
      const match = /export const CONFIG_SCHEMA = (\d+)/.exec(text);
      if (match !== null)
        return Number.parseInt(match[1], 10);
    }
  }
  return null;
}
function publishedSourcemaps(packageRoot) {
  const dist = path11.join(packageRoot, "dist");
  const entry = path11.join(dist, "cli.js.map");
  const found = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs12.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const item of entries) {
      const full = path11.join(dir, item.name);
      if (item.isDirectory())
        walk(full);
      else if (item.name.endsWith(".js.map"))
        found.push(full);
    }
  };
  walk(dist);
  return found.sort((a, b) => a === entry ? -1 : b === entry ? 1 : a.length - b.length);
}

// src/home-hosted/config-file.ts
var ConfigLayoutError = class extends Error {
  name = "ConfigLayoutError";
  /** The wire code a caller reports; the root's layout is a readable config problem, not a crash. */
  code = "CONFIG_UNREADABLE";
};
var ConfigPatchError = class extends Error {
  name = "ConfigPatchError";
  code = "INVALID_PATCH";
};
function readConfig(home, workspace = DEFAULT_WORKSPACE) {
  const refusal = migrationRefusal(home);
  if (refusal !== null)
    return { raw: null, exists: false, error: refusal };
  const file = serversFile(home, workspace);
  const raw = readJson(file);
  if (raw === null) {
    const exists = fs13.existsSync(file);
    return { raw: null, exists, error: exists ? "the workspace config file could not be parsed" : null };
  }
  if (!isRecord(raw))
    return { raw: null, exists: true, error: "the workspace config file does not contain a JSON object" };
  if (!Array.isArray(raw.servers) && raw.servers !== void 0)
    return { raw: null, exists: true, error: "the workspace config file has a servers field that is not an array" };
  if (Array.isArray(raw.servers)) {
    const index = raw.servers.findIndex((entry) => !isRecord(entry));
    if (index >= 0)
      return { raw: null, exists: true, error: `the workspace config file has an entry at servers[${index}] that is not an object` };
  }
  return { raw, exists: true, error: null };
}
function writeConfig(home, raw, writtenBy = "dsh-home-hosted", workspace = DEFAULT_WORKSPACE) {
  refuseUnmigrated(home);
  const file = serversFile(home, workspace);
  const next = { ...raw, meta: stampedMeta(raw.meta, writtenBy, `servers.config.json in ${path12.dirname(file)}`, file) };
  writeFileAtomic(file, `${JSON.stringify(next, null, 2)}
`);
}
function schemaRefusal(meta, where, creating) {
  const pinned = panelConfigSchema();
  if (pinned === null)
    return null;
  const declared = isRecord(meta) && typeof meta.schema === "number" ? meta.schema : null;
  if (declared === null) {
    return creating ? null : `${where} carries no meta.schema, so its config shape is unknown; run \`home-hosted migrate\` before this plugin writes it`;
  }
  if (declared === pinned)
    return null;
  return declared < pinned ? `${where} is on config schema ${declared}, which home-hosted ${pinned} refuses to boot; run \`home-hosted migrate\` before this plugin writes it` : `${where} is on config schema ${declared}, written by a newer home-hosted than this plugin's ${pinned}; update home-hosted, or pin this plugin to the release that wrote it`;
}
function stampedMeta(existing, writtenBy, where, file) {
  const onDisk = fs13.existsSync(file) ? readJson(file) : null;
  const diskMeta = isRecord(onDisk) && isRecord(onDisk.meta) ? onDisk.meta : {};
  const meta = { ...diskMeta, ...isRecord(existing) ? existing : {} };
  if (onDisk === null) {
    const pinned = panelConfigSchema();
    if (pinned !== null)
      meta.schema = pinned;
  } else {
    const refusal = schemaRefusal(meta, where, false);
    if (refusal !== null)
      throw new ConfigLayoutError(refusal);
  }
  meta.writtenBy = writtenBy;
  return meta;
}
function readGlobalSettings(home) {
  const refusal = migrationRefusal(home);
  if (refusal !== null)
    return { raw: null, exists: false, error: refusal };
  const file = globalSettingsFile(home);
  const raw = readJson(file);
  if (raw === null) {
    const exists = fs13.existsSync(file);
    return { raw: null, exists, error: exists ? "the panel settings file could not be parsed" : null };
  }
  if (!isRecord(raw))
    return { raw: null, exists: true, error: "the panel settings file does not contain a JSON object" };
  if (raw.control !== void 0 && !isRecord(raw.control))
    return { raw: null, exists: true, error: "the panel settings file has a control field that is not an object" };
  return { raw, exists: true, error: null };
}
function writeGlobalSettings(home, raw, writtenBy = "dsh-home-hosted") {
  refuseUnmigrated(home);
  const file = globalSettingsFile(home);
  const meta = stampedMeta(raw.meta, writtenBy, "settings.json in the panel state root", file);
  writeFileAtomic(file, `${JSON.stringify({ ...raw, meta }, null, 2)}
`);
}
function setControl(home, patch, writtenBy = "dsh-home-hosted") {
  const read = readGlobalSettings(home);
  if (read.error !== null)
    throw new ConfigLayoutError(read.error);
  writeGlobalSettings(home, patchControl(read.raw ?? {}, patch), writtenBy);
}
function refuseUnmigrated(home) {
  const refusal = migrationRefusal(home);
  if (refusal !== null)
    throw new ConfigLayoutError(refusal);
}
function findEntry(raw, id) {
  return (raw.servers ?? []).find((entry) => entry.id === id) ?? null;
}
function upsertEntry(raw, entry) {
  const servers = [...raw.servers ?? []];
  const index = servers.findIndex((candidate) => candidate.id === entry.id);
  if (index >= 0)
    servers[index] = entry;
  else
    servers.push(entry);
  return { ...raw, servers };
}
var SERVER_MERGE_KEYS = /* @__PURE__ */ new Set(["restart", "health", "stop"]);
var CONTROL_MERGE_KEYS = /* @__PURE__ */ new Set(["auth", "tls"]);
function mergeGroup(target, patch) {
  const merged = { ...target };
  for (const [key, value] of Object.entries(patch)) {
    if (value === void 0)
      continue;
    if (value === null) {
      delete merged[key];
      continue;
    }
    if (isRecord(value) && isRecord(merged[key])) {
      merged[key] = mergeGroup(merged[key], value);
      continue;
    }
    merged[key] = value;
  }
  return merged;
}
function nullGroupRefusal(patch, mergeKeys) {
  for (const key of mergeKeys) {
    if (patch[key] === null)
      return `${key} must be an object (was null): the panel refuses to boot a config that carries it`;
  }
  return null;
}
function applyPatchFields(target, patch, mergeKeys) {
  const next = { ...target };
  for (const [key, value] of Object.entries(patch)) {
    if (value === void 0)
      continue;
    if (mergeKeys.has(key) && isRecord(value) && isRecord(next[key])) {
      next[key] = mergeGroup(next[key], value);
      continue;
    }
    if (value === null) {
      delete next[key];
      continue;
    }
    next[key] = value;
  }
  return next;
}
function patchEntry(raw, id, patch) {
  const refusal = nullGroupRefusal(patch, SERVER_MERGE_KEYS);
  if (refusal !== null)
    throw new ConfigPatchError(refusal);
  const servers = (raw.servers ?? []).map((entry) => entry.id === id ? applyPatchFields(entry, patch, SERVER_MERGE_KEYS) : entry);
  return { ...raw, servers };
}
function patchControl(raw, patch) {
  const refusal = nullGroupRefusal(patch, CONTROL_MERGE_KEYS);
  if (refusal !== null)
    throw new ConfigPatchError(refusal);
  return { ...raw, control: applyPatchFields(raw.control ?? {}, patch, CONTROL_MERGE_KEYS) };
}
function removeEntry(raw, id) {
  return { ...raw, servers: (raw.servers ?? []).filter((entry) => entry.id !== id) };
}

// src/home-hosted/dsh-entry.ts
import fs15 from "node:fs";
import path14 from "node:path";
import process7 from "node:process";

// src/home-hosted/launcher.ts
import fs14 from "node:fs";
import path13 from "node:path";
import process6 from "node:process";
import { isDeepStrictEqual } from "node:util";

// src/home-hosted/panel-migrate.ts
var MIGRATION_STEP_ANCHOR = /^migrating .+: config schema \d+ → \d+$/m;
var MIGRATION_STEP_SOURCE = MIGRATION_STEP_ANCHOR.source;
function cliText(answer2) {
  return [answer2.stdout, answer2.stderr].filter((part) => typeof part === "string" && part.trim().length > 0).join("\n").trim();
}
function migrationSteps(answer2) {
  const text = [answer2.stdout, answer2.stderr].join("\n");
  return text.split("\n").filter((line) => MIGRATION_STEP_ANCHOR.test(line));
}
function migrationTransitions(steps) {
  const jumps = steps.map((step) => /config schema (\d+) → (\d+)/.exec(step)).filter((match) => match !== null).map((match) => `${match[1]} \u2192 ${match[2]}`);
  return [...new Set(jumps)];
}
function migrationNote(transitions) {
  const from = transitions.length === 0 ? "the config schema" : `config schema ${transitions.join(", ")}`;
  return `${from} made this panel refuse to start, so it was lifted with \`home-hosted migrate --yes\` (a .bak sits beside each rewritten file)`;
}
async function repairPanelMigration(run2) {
  const plan = await run2(["migrate", "--dry-run"]);
  const steps = migrationSteps(plan);
  if (steps.length === 0)
    return { note: null, failure: null };
  const applied = await run2(["migrate", "--yes"]);
  if (applied.code !== 0)
    return { note: null, failure: cliText(applied) || `home-hosted migrate exited ${String(applied.code)}` };
  return { note: migrationNote(migrationTransitions(steps)), failure: null };
}

// src/home-hosted/launcher.ts
function launcherDir(stateDir) {
  return path13.join(stateDir, "bin");
}
function launcherPath(stateDir) {
  return path13.join(launcherDir(stateDir), "home-hosted.mjs");
}
var LAUNCH_CHILD = `let current = null
let stopping = false
for (const signal of ['SIGTERM', 'SIGINT', 'SIGQUIT', 'SIGHUP'])
  process.on(signal, () => { stopping = true; try { current.kill(signal) } catch {} })

/**
 * How to run a Windows \`.cmd\`/\`.bat\` CLI: \`cmd.exe /d /c <shim> <words>\`.
 *
 * A shell with the argv joined is NOT this. Measured on Windows: that concatenates the argv into one
 * command line without quoting, so a path with a space is silently split \u2014 a panel root of
 * \`C:UsersJane Doehome-hosted\` arrived as two words and the panel died with
 * \`Unexpected argument 'Doehome-hosted'\`. Passing the shim as its **own argv word** to
 * \`cmd.exe /d /c\` keeps spaces, parentheses and \`%\` intact, because \`spawn\` passes each
 * word separately and \`cmd\` does its own quoting. A path carrying a cmd metacharacter is
 * refused rather than quoted: guessing that quoting is how a value becomes a command.
 */
function cmdShimArgv(program, words) {
  if (process.platform !== 'win32' || !/.(cmd|bat)$/i.test(program)) return null
  if (/[&|<>^%]/.test(program)) return null
  return [process.env.ComSpec || 'cmd.exe', '/d', '/c', program, ...words]
}

/**
 * The argv to spawn for a resolved CLI, whichever shape it is: a script (node + entry), a
 * Windows command shim (\`cmd.exe /d /c\`), or a real executable. Null when it cannot be run.
 */
function spawnArgv(program, prefix, words) {
  const shim = cmdShimArgv(program, [...prefix, ...words])
  if (shim !== null) return shim
  // A .cmd that was refused must never fall through to being spawned directly: that is the
  // bare shim, which \`spawn\` rejects with EINVAL.
  if (process.platform === 'win32' && /.(cmd|bat)$/i.test(program)) return null
  return [program, ...prefix, ...words]
}

/** Run a child with this process's own stdio; resolves with how it ended. */
function launchChild(program, prefix, words) {
  return new Promise((resolve) => {
    const argv = spawnArgv(program, prefix, words)
    if (argv === null) {
      console.error('[dsh-home-hosted] refusing to run ' + program + ': it is a command shim that cannot be passed to cmd.exe safely')
      resolve({ code: 1, signal: null, failedToSpawn: true })
      return
    }
    // Never a shell: the argv is complete, and a shell re-parses it, which splits a path that
    // contains a space (measured). windowsHide: this launcher starts the panel in the
    // background, so a console window here is one a person did not ask for.
    // An invalid executable on Windows can throw EFTYPE before a child exists.
    function failed(error) {
      console.error('[dsh-home-hosted] could not start ' + program + ': ' + error.message)
      // A child that never started is a failure, and exitWith reads a null code with no signal as
      // success \u2014 which would report a launcher that started nothing as having exited cleanly.
      resolve({ code: 1, signal: null, failedToSpawn: true })
    }
    try {
      const child = spawn(argv[0], argv.slice(1), { stdio: 'inherit', windowsHide: true })
      current = child
      child.on('exit', (code, signal) => resolve({ code, signal }))
      child.on('error', failed)
    } catch (error) {
      failed(error)
    }
  })
}

/** The exit code a launcher reports for a child's outcome, as before. */
function exitWith(result) {
  process.exit(result.code ?? (result.signal ? 1 : 0))
}`;
var MIGRATION_REPAIR = `/**
 * Ask the panel's own migrate whether this root needs lifting, apply it if so, and say
 * whether a retry is worthwhile (null means "no, the original failure stands").
 *
 * Only this script's own '--foreground' daemon run is repaired. The boot entry passes it, so a
 * failure there is the one nothing else can heal; a 'down' or a one-off command that failed is
 * left alone, because lifting a config is not what a person asked those for.
 */
async function repairMigration(program, prefix, args) {
  if (!args.includes('--foreground')) return null
  const dirs = []
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '--home' && args[index + 1] !== undefined) dirs.push('--home', args[index + 1])
    if (args[index] === '--project' && args[index + 1] !== undefined) dirs.push('--project', args[index + 1])
  }

  // The decision is the panel's answer, never its failure text: one 'migrating ...' line per
  // file it would lift, at column 0. A failed start for any other reason prints none.
  const plan = await runQuiet(program, prefix, ['migrate', '--dry-run', ...dirs])
  const anchor = new RegExp(${JSON.stringify(MIGRATION_STEP_SOURCE)}, 'm')
  if (!anchor.test(plan.output))
    return null

  console.error('[dsh-home-hosted] the panel config is on an older schema, which this panel refuses to boot; lifting it with \`home-hosted migrate --yes\` (a .bak is kept beside each file)')
  // Not through launchChild: a stop signal must not kill the process that is rewriting the
  // person's config, so 'current' stays null and a pending stop waits for this to finish.
  const applied = await runQuiet(program, prefix, ['migrate', '--yes', ...dirs])
  if (applied.code !== 0) {
    console.error('[dsh-home-hosted] the migration did not succeed: ' + applied.output)
    return null
  }
  console.error('[dsh-home-hosted] migrated; starting the panel again')
  return true
}

/** Run the CLI with its output captured (both streams), for a question rather than a daemon. */
function runQuiet(program, prefix, words) {
  return new Promise((resolve) => {
    const argv = spawnArgv(program, prefix, words)
    // A .cmd spawned with no shell at all is EINVAL (measured), and an uncaught throw here would
    // kill the launcher instead of reporting a failed question.
    if (argv === null) {
      resolve({ code: 1, output: 'refusing to run ' + program + ': command shim cannot be passed to cmd.exe safely' })
      return
    }
    const failed = error => resolve({ code: 1, output: String(error && error.message) })
    let child
    try {
      child = spawn(argv[0], argv.slice(1), { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
    } catch (error) {
      failed(error)
      return
    }
    let output = ''
    const collect = (chunk) => { output = (output + chunk).slice(-65536) }
    child.stdout?.on('data', collect)
    child.stderr?.on('data', collect)
    // Wait for both pipes to drain before looking for a migration plan.
    child.on('close', code => resolve({ code: code ?? 1, output }))
    child.on('error', failed)
  })
}`;
function launcherRecordPath(stateDir) {
  return path13.join(launcherDir(stateDir), "resolved.json");
}
function readLauncherRecord(stateDir) {
  return readJson(launcherRecordPath(stateDir));
}
var COMPARE_VERSIONS_SOURCE = String.raw`function compare(a, b) {
  const split = value => {
    const [core, pre = ''] = String(value).split('-', 2)
    return { parts: core.split('.').map(part => Number.parseInt(part, 10) || 0), pre: pre.length > 0 ? pre.split('.') : [] }
  }
  const left = split(a); const right = split(b)
  for (let i = 0; i < 3; i += 1) {
    const diff = (left.parts[i] ?? 0) - (right.parts[i] ?? 0)
    if (diff !== 0) return diff < 0 ? -1 : 1
  }
  if (left.pre.length === 0 || right.pre.length === 0) {
    if (left.pre.length === right.pre.length) return 0
    return left.pre.length === 0 ? 1 : -1
  }
  for (let i = 0; i < Math.max(left.pre.length, right.pre.length); i += 1) {
    const one = left.pre[i]; const two = right.pre[i]
    if (one === undefined) return -1
    if (two === undefined) return 1
    if (one === two) continue
    const oneNum = /^\d+$/.test(one) ? Number.parseInt(one, 10) : null
    const twoNum = /^\d+$/.test(two) ? Number.parseInt(two, 10) : null
    if (oneNum !== null && twoNum !== null) return oneNum < twoNum ? -1 : 1
    if (oneNum !== null) return -1
    if (twoNum !== null) return 1
    return one < two ? -1 : 1
  }
  return 0
}`;
function buildLauncherSource(options) {
  const marker = options.marker ?? "managed by dsh-home-hosted";
  const record = launcherRecordPath(options.stateDir);
  return `#!/usr/bin/env node
// ${marker} \u2014 rewritten on every plugin start; do not edit.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { isDeepStrictEqual } from 'node:util'
import { spawn } from 'node:child_process'

const DSH_HOME = ${JSON.stringify(options.dshHome)}
const RECORD = ${JSON.stringify(record)}
const MIN_VERSION = ${JSON.stringify(options.minVersion)}
const PLUGIN_ROOT = ${JSON.stringify(options.pluginRoot ?? null)}

${LAUNCH_CHILD}

/** A package-manager shim's real target, as the shim itself records it. */
const SHIM_TARGET = /^#\\s*cmd-shim-target=(.+)$/m

function readRecord() {
  try { return JSON.parse(fs.readFileSync(RECORD, 'utf8')) } catch { return null }
}

/**
 * The version of the package a CLI entry belongs to, following a package-manager
 * shim to the file it actually runs.
 *
 * A pnpm/npm shim is a shell script whose 'cmd-shim-target' comment names the real
 * entry \u2014 and it lives *inside* the plugin's own package, so walking up from the
 * shim reads this plugin's package.json and reports the plugin's version for the
 * CLI. That is not cosmetic: 'choose' sorts by version, so the plugin's own number
 * let a PATH fallback outrank the recorded pinned copy and boot a different
 * home-hosted than this plugin shipped.
 */
function versionOf(entry) {
  let target = entry
  try {
    if (fs.statSync(entry).isFile()) {
      const shimTarget = SHIM_TARGET.exec(fs.readFileSync(entry, 'utf8'))?.[1]?.trim()
      if (shimTarget !== undefined && shimTarget.length > 0) target = shimTarget
    }
  } catch {}
  let dir = path.dirname(target)
  for (let hop = 0; hop < 4; hop += 1) {
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
      if (typeof manifest.version === 'string') return manifest.version
    } catch {}
    dir = path.dirname(dir)
  }
  return null
}

${COMPARE_VERSIONS_SOURCE}

function collect(out, entry, tier) {
  if (typeof entry === 'string' && entry.length > 0 && fs.existsSync(entry)) out.push({ entry, tier })
}

function collectRoot(root, out, tier) {
  collect(out, path.join(root, 'node_modules', 'home-hosted', 'bin', 'home-hosted.mjs'), tier)
  const store = path.join(root, 'node_modules', '.pnpm')
  let names = []
  try { names = fs.readdirSync(store) } catch { return }
  for (const name of names) {
    if (name.startsWith('home-hosted@') || name.startsWith('dsh-home-hosted@'))
      collect(out, path.join(store, name, 'node_modules', 'home-hosted', 'bin', 'home-hosted.mjs'), tier)
  }
}

/**
 * Where a copy can come from, best first. A plain version sort let a copy of the
 * plugin's own version \u2014 read from the package-manager shim, or an unrelated
 * global install \u2014 outrank the copy the plugin actually pinned. A recorded pin is
 * an instruction; PATH is a hope.
 */
const TIER_RECORD = 0
const TIER_LOCAL = 1
const TIER_PATH = 2

/** The best copy within a tier: the highest version, first-found when equal. */
function bestOfTier(items) {
  const known = items.filter(item => item.version !== null)
  const pool = known.length === 0 ? items : known
  return [...pool].sort((a, b) => compare(b.version ?? '0.0.0', a.version ?? '0.0.0'))[0] ?? null
}

/**
 * Candidates, one tier at a time, best first.
 *
 * The PATH fallback is a scan of every directory on PATH \u2014 38 on the machine this was
 * measured on, and reading each hit's manifest \u2014 so building the whole list up front made a
 * *recorded* pin pay for a search it wins anyway. TIER_RECORD is tried first and usually
 * answers, so the lower tiers are now produced only if the ones above them fail.
 */
function * tiers() {
  const record = readRecord()
  const recorded = []
  if (record && typeof record.entry === 'string') {
    collect(recorded, record.entry, TIER_RECORD)
    // The record carries the version writeLauncher resolved, so it is used instead of
    // re-deriving it: walking the filesystem for a number this file already holds is what
    // made a recorded pin fall through to the local tier (and its .pnpm scan) whenever the
    // entry was not a package layout versionOf recognises.
    if (typeof record.version === 'string')
      for (const item of recorded) item.version = record.version
  }
  yield recorded

  const local = []
  if (PLUGIN_ROOT !== null) collectRoot(PLUGIN_ROOT, local, TIER_LOCAL)
  try {
    for (const name of fs.readdirSync(path.join(DSH_HOME, 'profiles')))
      collectRoot(path.join(DSH_HOME, 'profiles', name), local, TIER_LOCAL)
  } catch {}
  collectRoot(path.join(DSH_HOME), local, TIER_LOCAL)
  yield local

  const onPath = []
  for (const dir of (process.env.PATH ?? '').split(path.delimiter)) {
    if (dir.length === 0) continue
    // Windows npm installs the POSIX shell script beside its runnable .cmd shim.
    const names = process.platform === 'win32' ? ['home-hosted.exe', 'home-hosted.cmd'] : ['home-hosted']
    for (const name of names) collect(onPath, path.join(dir, name), TIER_PATH)
  }
  yield onPath
}

function choose() {
  // Two passes over the tiers, as before: a supported copy anywhere beats an unsupported
  // copy above it, and a too-old copy still beats no panel at all.
  for (const requireSupported of [true, false]) {
    const unsupported = []
    for (const tier of tiers()) {
      // tiers() already put the recorded version on the record tier; re-deriving it here
      // overwrote it with versionOf, which reads a package manifest and returns null for a
      // Windows .cmd shim \u2014 so a recorded pin lost its version, dropped out of the supported
      // pass, and a DIFFERENT installed copy won the boot. Keep what the tier carries, and only
      // ask the filesystem when it carries nothing.
      const found = tier.map(item => ({ ...item, version: item.version !== undefined ? item.version : versionOf(item.entry) }))
      const supported = requireSupported
        ? found.filter(item => item.version !== null && compare(item.version, MIN_VERSION) >= 0)
        : found
      const best = bestOfTier(supported)
      if (best !== null) return best.entry
      unsupported.push(...found)
    }
  }
  return null
}

const entry = choose()
if (entry === null) {
  console.error('[dsh-home-hosted] no home-hosted CLI found (looked in ' + DSH_HOME + ' and PATH). Reinstall the plugin with its dependencies, or set homeHostedCommand in the plugin row.')
  process.exit(1)
}

${MIGRATION_REPAIR}

const args = process.argv.slice(2)
const isScript = /\\.(mjs|cjs|js)$/.test(entry)
const program = isScript ? process.execPath : entry

// What precedes the command word: node runs an entry script, and a shim or global executable is
// itself the program. launchChild/spawnArgv decide how to spawn it (a Windows .cmd needs
// 'cmd.exe /d /c'), so nothing here branches on the platform.
const prefix = isScript ? [entry] : []

const first = await launchChild(program, prefix, args)
if (first.code === 0 || first.failedToSpawn || stopping) exitWith(first)

// The panel refused to start, and at boot nothing else can repair it: this launcher is
// what the entry runs, and a config on an older schema fails here forever. Ask the
// panel's own migrate whether that is the reason, lift it if so, and retry once.
const repaired = await repairMigration(program, prefix, args)
// A stop that arrived while the migration ran has already reported its outcome: starting the
// panel now would undo it, and a unit stopping while its launcher starts a daemon is the
// orphaned-panel case this launcher exists to prevent.
if (repaired === null || stopping) exitWith(first)
exitWith(await launchChild(program, prefix, args))
`;
}
function saveRecord(file, previous, next) {
  if (previous && Number.isFinite(previous.writtenAt) && isDeepStrictEqual(previous, { ...next, writtenAt: previous.writtenAt })) {
    const stat = fs14.lstatSync(file, { throwIfNoEntry: false });
    if (stat?.isFile() && (process6.platform === "win32" || (stat.mode & 511) === 384))
      return;
  }
  writeJsonAtomic(file, { ...next, writtenAt: Date.now() }, 384);
}
function writeLauncher(options) {
  const file = launcherPath(options.stateDir);
  const source = buildLauncherSource(options);
  const previous = fs14.existsSync(file) ? fs14.readFileSync(file, "utf8") : null;
  const changed = previous !== source;
  if (changed) {
    writeFileAtomic(file, source, 493);
    fs14.chmodSync(file, 493);
  }
  saveRecord(launcherRecordPath(options.stateDir), readLauncherRecord(options.stateDir), {
    entry: options.resolvedEntry,
    version: options.resolvedVersion ?? null,
    pluginRoot: options.pluginRoot ?? null
  });
  return { path: file, changed };
}
async function preflightLauncher(stateDir, timeoutMs = 1e4, env, options = {}) {
  const file = launcherPath(stateDir);
  if (!fs14.existsSync(file))
    return null;
  const runOptions = { timeoutMs, ...env === void 0 ? {} : { env } };
  if ((options.platform ?? process6.platform) !== "win32") {
    const direct = await run(file, ["--version"], runOptions);
    return parseVersion(direct.stdout) ?? parseVersion(direct.stderr);
  }
  const interpreter = await (options.nodeInterpreter ?? nodeInterpreter)();
  if (interpreter === null)
    return null;
  const result = await run(interpreter.path, [file, "--version"], runOptions);
  return parseVersion(result.stdout) ?? parseVersion(result.stderr);
}
function dshLauncherRecordPath(stateDir) {
  return path13.join(launcherDir(stateDir), "dsh-resolved.json");
}
function dshLauncherPath(stateDir, entryExtension) {
  const extension = (entryExtension ?? "").toLowerCase() === ".cjs" ? ".cjs" : ".mjs";
  return path13.join(launcherDir(stateDir), `dsh${extension}`);
}
function readDshLauncherRecord(stateDir) {
  return readJson(dshLauncherRecordPath(stateDir));
}
function buildDshLauncherSource(options) {
  const esm = (options.entryExtension ?? "").toLowerCase() !== ".cjs";
  const prelude = esm ? `import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { isDeepStrictEqual } from 'node:util'
import { spawn } from 'node:child_process'` : `const fs = require('node:fs')
const path = require('node:path')
const process = require('node:process')
const { spawn } = require('node:child_process')`;
  const searchRoots = [
    options.resolvedEntry === null ? null : dshSearchRoot(options.resolvedEntry),
    options.pinnedEntry === null || options.pinnedEntry === void 0 ? null : dshSearchRoot(options.pinnedEntry),
    ...options.searchRoots ?? []
  ].filter((root) => typeof root === "string" && root.length > 0);
  return `#!/usr/bin/env node
// managed by dsh-home-hosted \u2014 rewritten on every plugin start; do not edit.
${prelude}

const DSH_HOME = ${JSON.stringify(options.dshHome)}
const RECORD = ${JSON.stringify(dshLauncherRecordPath(options.stateDir))}
const SEARCH_ROOTS = ${JSON.stringify([...new Set(searchRoots)])}
// The image this plugin was installed on, when the record had one to carry.
const PINNED = ${JSON.stringify(options.pinnedEntry ?? null)}

${LAUNCH_CHILD}

function readRecord() {
  try { return JSON.parse(fs.readFileSync(RECORD, 'utf8')) } catch { return null }
}

function isFile(file) {
  let stat = null
  try { stat = fs.statSync(file) } catch { return false }
  return stat.isFile()
}

// One identity per file: a recorded path and a candidate reached through a
// symlink must compare equal, or a macOS clone would look like a different copy.
function canon(file) {
  try { return fs.realpathSync(file) } catch { return file }
}

// Keep what can actually boot: a JavaScript entry, or a shim whose recorded
// target is one. A bare shim found on PATH is not a script, so requiring the
// extension would silently drop the last resort.
//
// Each candidate carries how it was found, which is what ordering uses:
//   TIER_REAL   a dsh by construction (a manifest, or node_modules/dsh)
//   TIER_PROBE  a root that merely offers a build file \u2014 any package may
//   TIER_PATH   a dsh executable found on PATH
const TIER_REAL = 2
const TIER_PROBE = 1
const TIER_PATH = 0

function collect(out, entry, source, tier) {
  const argument = typeof source === 'string' && source.length > 0 ? source : entry
  const file = typeof entry === 'string' && isFile(entry) ? canon(entry) : null
  if (file !== null && /\\.(?:mjs|cjs|js)$/.test(file)) {
    if (!out.has(file) || (out.get(file) ?? 0) < tier) out.set(file, tier)
    return
  }
  // Anything else is a shim: only its recorded target can boot, and a shim
  // without one is not a candidate at all (never a second pass over itself).
  if (typeof argument !== 'string' || !isFile(argument)) return
  let text = ''
  try { text = fs.readFileSync(argument, 'utf8') } catch { return }
  const marker = 'cmd-shim-target='
  const at = text.indexOf(marker)
  if (at === -1) return
  const target = text.slice(at + marker.length).split('\\n')[0].trim()
  if (target.length === 0) return
  const real = canon(target)
  if (!/\\.(?:mjs|cjs|js)$/.test(real)) return
  if (!out.has(real) || (out.get(real) ?? 0) < tier) out.set(real, tier)
}

function collectStore(root, out) {
  const store = path.join(root, 'node_modules', '.pnpm')
  let names = []
  try { names = fs.readdirSync(store) } catch { return }
  for (const name of names) {
    if (!name.startsWith('dsh@') && !name.startsWith('@deepseek-ai+dsh@')) continue
    collect(out, path.join(store, name, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js'), null, TIER_REAL)
    collect(out, path.join(store, name, 'node_modules', 'dsh', 'bin', 'dsh.js'), null, TIER_REAL)
  }
}

function collectRoot(root, out) {
  collect(out, path.join(root, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js'), null, TIER_REAL)
  collect(out, path.join(root, 'node_modules', 'dsh', 'bin', 'dsh.js'), null, TIER_REAL)
  collectStore(root, out)
  // A clone keeps its build output at its own root, not under node_modules.
  for (const entry of ['lib/bin.js', 'lib/bin.mjs', 'lib/bin.cjs', 'dist/bin.js'])
    collect(out, path.join(root, entry), null, TIER_PROBE)
}

function candidates(skipPath) {
  const out = new Map()
  const record = readRecord()
  if (record && typeof record.entry === 'string') collect(out, record.entry, record.entry, TIER_REAL)
  for (const root of [...(Array.isArray(record?.roots) ? record.roots : []), ...SEARCH_ROOTS]) collectRoot(root, out)
  collectRoot(DSH_HOME, out)
  let profiles = []
  try { profiles = fs.readdirSync(path.join(DSH_HOME, 'profiles')) } catch {}
  for (const name of profiles) collectRoot(path.join(DSH_HOME, 'profiles', name), out)
  // Last resort: a dsh on the entry's own PATH. It is no longer an equal
  // candidate: a copy found there is only booted when nothing else answers.
  if (skipPath) return out
  for (const dir of (process.env.PATH ?? '').split(path.delimiter)) {
    const shim = path.join(dir, 'dsh')
    collect(out, shim, shim, TIER_PATH)
    collect(out, path.join(dir, 'dsh.cmd'), path.join(dir, 'dsh.cmd'), TIER_PATH)
  }
  return out
}

function versionOf(entry) {
  let dir = path.dirname(entry)
  for (let hop = 0; hop < 4; hop += 1) {
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
      if (typeof manifest.version === 'string') return manifest.version
    } catch {}
    dir = path.dirname(dir)
  }
  return null
}

${COMPARE_VERSIONS_SOURCE}

function findPin(pin, found) {
  if (typeof pin !== 'string' || pin.length === 0) return null
  const real = canon(pin)
  return found.find(item => item.entry === real)?.entry ?? null
}

// A root that only offers a build file (lib/bin.js) is a guess: any package may
// have one. Those stay usable but never outrank a copy that is dsh by
// construction, or a dsh executable from PATH below them.
function bestOfTier(found, tier) {
  const at = found.filter(item => item.tier >= tier)
  const known = at.filter(item => item.version !== null)
  if (known.length > 0) {
    known.sort((a, b) => compare(b.version, a.version))
    return known[0].entry
  }
  return at[0]?.entry ?? null
}

// Choose the image this plugin was installed on, and only then fall back to a
// version sort: a higher version elsewhere is not an invitation to boot it.
function choose() {
  const record = readRecord()
  const pin = typeof record?.pinned === 'string' && record.pinned.length > 0 ? record.pinned : PINNED
  const found = [...candidates(true)].map(([entry, tier]) => ({ entry, tier, version: versionOf(entry) }))
  const pinned = findPin(pin, found)
  if (pinned !== null) return pinned
  // Real dsh installs first; a bare build-file guess only when nothing else
  // exists; PATH only when nothing local answered at all.
  return bestOfTier(found, TIER_REAL)
    ?? bestOfTier(found, TIER_PROBE)
    ?? bestOfTier([...candidates(false)].map(([entry, tier]) => ({ entry, tier, version: versionOf(entry) })), TIER_PATH)
}

const entry = choose()
if (entry === null) {
  console.error('[dsh-home-hosted] no dsh entry found for ' + DSH_HOME + ' (pinned path, recorded path, $DSH_HOME node_modules, profiles/*, PATH). Reinstall dsh, or restart: dsh web')
  process.exit(1)
}

const args = process.argv.slice(2)
const isScript = /\\.(mjs|cjs|js)$/.test(entry)
const program = isScript ? process.execPath : entry
const prefix = isScript ? [entry] : []
// .then rather than top-level await: this launcher ships as CommonJS too (a .cjs entry gets a
// .cjs launcher), where top-level await is a syntax error \u2014 and a launcher that cannot parse is a
// boot entry that starts nothing.
launchChild(program, prefix, args).then(exitWith)
`;
}
function writeDshLauncher(options) {
  const file = dshLauncherPath(options.stateDir, options.entryExtension);
  const previousRecord = readDshLauncherRecord(options.stateDir);
  const recordedPin = existingEntry(previousRecord?.pinned);
  const offered = existingEntry(options.pinnedEntry);
  const pinned = options.repin === true ? offered ?? recordedPin : recordedPin ?? offered;
  const source = buildDshLauncherSource({
    ...options,
    pinnedEntry: pinned === null ? options.pinnedEntry ?? null : pinned
  });
  const changed = (fs14.existsSync(file) ? fs14.readFileSync(file, "utf8") : null) !== source;
  if (changed) {
    writeFileAtomic(file, source, 493);
    fs14.chmodSync(file, 493);
  }
  const raw = [dshSearchRoot(options.resolvedEntry), dshSearchRoot(pinned), ...options.searchRoots ?? [], ...previousRecord?.roots ?? []];
  const known = raw.filter((root) => typeof root === "string" && root.length > 0 && dshRootUsable(root));
  const roots = [...new Set(known)];
  saveRecord(dshLauncherRecordPath(options.stateDir), previousRecord, {
    entry: options.resolvedEntry,
    pinned,
    pinnedAt: pinned === null ? null : pinned === recordedPin ? previousRecord?.pinnedAt ?? Date.now() : Date.now(),
    roots
  });
  return { path: file, changed };
}
function existingEntry(file) {
  if (typeof file !== "string" || file.length === 0)
    return null;
  if (!fs14.existsSync(file))
    return null;
  try {
    return fs14.realpathSync(file);
  } catch {
    return null;
  }
}
function dshCandidatesUnder(root) {
  const out = [];
  for (const entry of [
    path13.join(root, "node_modules", "@deepseek-ai", "dsh", "lib", "bin.js"),
    path13.join(root, "node_modules", "dsh", "bin", "dsh.js")
  ]) {
    if (fs14.existsSync(entry))
      out.push(entry);
  }
  const store = path13.join(root, "node_modules", ".pnpm");
  if (fs14.existsSync(store)) {
    for (const name2 of fs14.readdirSync(store)) {
      if (!name2.startsWith("dsh@") && !name2.startsWith("@deepseek-ai+dsh@"))
        continue;
      for (const entry of [
        path13.join(store, name2, "node_modules", "@deepseek-ai", "dsh", "lib", "bin.js"),
        path13.join(store, name2, "node_modules", "dsh", "bin", "dsh.js")
      ]) {
        if (fs14.existsSync(entry))
          out.push(entry);
      }
    }
  }
  return out;
}
function dshSearchRoot(entry) {
  if (typeof entry !== "string" || entry.length === 0)
    return null;
  const parts = entry.split(path13.sep);
  const store = parts.lastIndexOf(".pnpm");
  const modules = parts.lastIndexOf("node_modules");
  const root = store > 0 ? parts.lastIndexOf("node_modules", store) : modules;
  if (root > 0)
    return parts.slice(0, root).join(path13.sep);
  return ownerRoot(entry) ?? (parts.length > 2 ? parts.slice(0, -2).join(path13.sep) : null);
}
function ownerRoot(entry) {
  let dir = path13.dirname(entry);
  for (let hop = 0; hop < 4; hop += 1) {
    const manifestPath = path13.join(dir, "package.json");
    const manifest = readJson(manifestPath);
    if (manifest !== null) {
      const declared = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.["dsh"] ?? Object.values(manifest.bin ?? {})[0];
      if (typeof declared === "string" && path13.resolve(path13.dirname(manifestPath), declared) === entry)
        return dir;
    }
    const parent = path13.dirname(dir);
    if (parent === dir)
      break;
    dir = parent;
  }
  return null;
}
function dshRootUsable(root) {
  return dshCandidatesUnder(root).length > 0 || fs14.existsSync(path13.join(root, "node_modules", ".pnpm")) || ["lib/bin.js", "lib/bin.mjs", "lib/bin.cjs", "dist/bin.js"].some((entry) => fs14.existsSync(path13.join(root, entry)));
}

// src/home-hosted/dsh-entry.ts
function detectProfile(argv, env = {}) {
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--profile" && typeof argv[index + 1] === "string" && !argv[index + 1].startsWith("-"))
      return argv[index + 1];
    if (arg?.startsWith("--profile="))
      return arg.slice("--profile=".length);
  }
  const dir = env.DSH_PROFILE_DIR;
  if (typeof dir === "string" && dir.length > 0) {
    const base = path14.basename(dir);
    if (base.length > 0 && base !== "." && base !== path14.sep)
      return base;
  }
  const app = argv.slice(2).find((candidate) => candidate !== void 0 && !candidate.startsWith("-"));
  if (app !== void 0 && app.length > 0)
    return app;
  const fromEnv = env.DSH_PROFILE;
  return typeof fromEnv === "string" && fromEnv.length > 0 ? fromEnv : "web";
}
function versionOf(entry) {
  let dir = path14.dirname(entry);
  for (let hop = 0; hop < 4; hop += 1) {
    const manifest = readJson(path14.join(dir, "package.json"));
    if (typeof manifest?.version === "string")
      return manifest.version;
    dir = path14.dirname(dir);
  }
  return null;
}
function isEntry(file) {
  return /\.[cm]?js$/.test(file) && fs15.existsSync(file) && !fs15.statSync(file).isDirectory();
}
function realPath(file) {
  try {
    return fs15.realpathSync(file);
  } catch {
    return file;
  }
}
function cloneEntryFrom(argv1) {
  if (!isEntry(argv1))
    return null;
  const root = path14.dirname(path14.dirname(argv1));
  for (const candidate of [
    path14.join(root, "lib", "bin.js"),
    path14.join(root, "lib", "bin.mjs"),
    path14.join(root, "lib", "bin.cjs"),
    path14.join(root, "dist", "bin.js"),
    path14.join(root, "bin", "dsh.js"),
    path14.join(root, "bin", "dsh.mjs")
  ]) {
    if (isEntry(candidate))
      return candidate;
  }
  return argv1;
}
function launchedEntry(argv1) {
  const real = realPath(argv1);
  const direct = cloneEntryFrom(real);
  if (direct !== null)
    return direct;
  const shimmed = resolveShimmedCli(real, process7.execPath);
  return shimmed?.cliEntry == null ? null : cloneEntryFrom(shimmed.cliEntry);
}
function findDshEntry(dshHome2) {
  const found = [];
  found.push(...dshCandidatesUnder(dshHome2));
  for (const name2 of readdirNames(path14.join(dshHome2, "profiles")))
    found.push(...dshCandidatesUnder(path14.join(dshHome2, "profiles", name2)));
  const withVersion = found.map((entry) => ({ entry, version: versionOf(entry) }));
  withVersion.sort((a, b) => compareVersions(b.version ?? "0.0.0", a.version ?? "0.0.0"));
  return withVersion[0]?.entry ?? null;
}
function readdirNames(dir) {
  try {
    return fs15.readdirSync(dir);
  } catch {
    return [];
  }
}
function projectDshEntry(dir, depth = 4) {
  let current = resolveDir(dir);
  for (let hop = 0; hop <= depth; hop += 1) {
    const shim = path14.join(current, "node_modules", ".bin", "dsh");
    const shimmed = resolveShimmedCli(shim, process7.execPath);
    if (shimmed?.cliEntry != null && isEntry(shimmed.cliEntry))
      return shimmed.cliEntry;
    const found = dshCandidatesUnder(current).map((entry) => ({ entry, version: versionOf(entry) })).sort((a, b) => compareVersions(b.version ?? "0.0.0", a.version ?? "0.0.0"));
    if (found[0] !== void 0)
      return found[0].entry;
    const parent = path14.dirname(current);
    if (parent === current)
      break;
    current = parent;
  }
  return null;
}
function resolveDir(dir) {
  try {
    return fs15.realpathSync(dir);
  } catch {
    return path14.resolve(dir);
  }
}
async function resolveDshLaunch(options = {}) {
  const argv1 = options.argv1 === void 0 ? process7.argv[1] : options.argv1;
  const dshHome2 = options.dshHome ?? dshHome();
  const stateDir = options.stateDir ?? pluginStateDir();
  const projectDir = options.projectDir === void 0 ? process7.cwd() : options.projectDir;
  const declared = projectDir === null || projectDir.trim().length === 0 ? null : projectDshEntry(projectDir);
  if (declared !== null && realPath(declared) !== realPath(launcherFor(stateDir, declared))) {
    const launcher = writeDshLauncher({
      stateDir,
      dshHome: dshHome2,
      resolvedEntry: declared,
      pinnedEntry: declared,
      repin: true,
      entryExtension: path14.extname(declared),
      searchRoots: [dshSearchRoot(declared), projectDir].filter((root) => typeof root === "string" && root.length > 0)
    });
    return { program: process7.execPath, args: [declared], cliEntry: declared, shimPath: null, source: "entry", launcherPath: launcher.path };
  }
  const local = typeof argv1 === "string" && argv1.length > 0 ? launchedEntry(argv1) : null;
  if (local !== null && realPath(local) !== realPath(dshLauncherPath(stateDir, path14.extname(local)))) {
    const launcher = writeDshLauncher({
      stateDir,
      dshHome: dshHome2,
      resolvedEntry: local,
      // The running image is the one a boot entry must keep running: a global
      // copy that reports a higher version is not an upgrade of this install.
      pinnedEntry: local,
      repin: true,
      entryExtension: path14.extname(local),
      // Where this install sits, so a rebuilt/moved copy is found next boot.
      searchRoots: [dshSearchRoot(local)].filter((root) => root !== null)
    });
    return { program: process7.execPath, args: [local], cliEntry: local, shimPath: null, source: "entry", launcherPath: launcher.path };
  }
  if (argv1 !== void 0 && argv1 !== null && realPath(argv1) === realPath(dshLauncherPath(stateDir, path14.extname(local ?? argv1)))) {
    const pinned = readDshLauncherRecord(stateDir)?.pinned ?? null;
    if (pinned !== null) {
      const launcher = dshLauncherPath(stateDir, path14.extname(pinned));
      const launch2 = resolveShimmedCli(pinned, process7.execPath);
      const cliEntry = launch2?.cliEntry ?? pinned;
      if (readDshLauncherRecord(stateDir)?.entry !== pinned)
        writeDshLauncher({ stateDir, dshHome: dshHome2, resolvedEntry: cliEntry, pinnedEntry: pinned, entryExtension: path14.extname(pinned) });
      return { program: process7.execPath, args: [launcher], cliEntry, shimPath: null, source: "entry", launcherPath: launcher };
    }
  }
  const installed = findDshEntry(dshHome2);
  if (installed !== null) {
    const launcher = writeDshLauncher({ stateDir, dshHome: dshHome2, resolvedEntry: installed, entryExtension: path14.extname(installed) });
    return { program: process7.execPath, args: [installed], cliEntry: installed, shimPath: null, source: "entry", launcherPath: launcher.path };
  }
  const found = await (options.findOnPath ?? which)("dsh");
  if (found === null)
    return null;
  if (readDshLauncherRecord(stateDir)?.pinned != null)
    return null;
  const launch = resolveShimmedCli(found, process7.execPath);
  return launch === null ? null : { ...launch, launcherPath: null };
}
function launcherFor(stateDir, entry) {
  return dshLauncherPath(stateDir, path14.extname(entry));
}
function buildCommand(launch, launcherPath2) {
  if (launcherPath2 !== null && launcherPath2.length > 0)
    return { command: process7.execPath, entryArgs: [launcherPath2] };
  return { command: launch.program, entryArgs: launch.args };
}
function entryScript(config) {
  const program = config.command;
  if (typeof program !== "string" || program.length === 0)
    return null;
  if (!path14.isAbsolute(program))
    return program;
  const rest = config.args ?? [];
  return rest.find((arg) => path14.isAbsolute(arg)) ?? program;
}
function localDshCommand(projectDir, entry) {
  if (typeof projectDir !== "string" || projectDir.trim().length === 0 || entry === null)
    return null;
  const shim = resolveShimmedCli(path14.join(projectDir, "node_modules", ".bin", "dsh"))?.cliEntry ?? null;
  if (shim === null)
    return null;
  return realPath(shim) === realPath(entry) ? "dsh" : null;
}
function pinnedScriptFor(launch, projectDir) {
  if (launch === null)
    return null;
  const entry = launch.cliEntry ?? launch.args.find((arg) => path14.isAbsolute(arg)) ?? null;
  if (localDshCommand(projectDir, entry) === "dsh")
    return "dsh";
  const launcher = launch.launcherPath;
  if (launcher !== null && launcher.length > 0)
    return launcher;
  return entry;
}
function isBareCommand(stored, platform = process7.platform) {
  if (/[/\\]/.test(stored))
    return false;
  const lower = stored.toLowerCase();
  const shim = lower === "dsh.cmd" || lower === "dsh.exe";
  return shim || (platform === "win32" ? lower === "dsh" : stored === "dsh");
}
function needsLauncherRepair(config, platform = process7.platform) {
  const program = config.command;
  if (typeof program !== "string" || program.length === 0)
    return false;
  if (path14.isAbsolute(program))
    return true;
  if (isBareCommand(program, platform))
    return true;
  return (config.args ?? []).some((arg) => path14.isAbsolute(arg));
}
function argsWithoutScript(config, storedBare, pinned) {
  const args = config.args ?? [];
  const script = storedBare ? -1 : args.findIndex((arg) => path14.isAbsolute(arg) || arg === pinned);
  return script === -1 ? args : args.filter((_, index) => index !== script);
}
var legacyWebArgs = ["--port", "{port}", "--host", "127.0.0.1", "--no-open", "--trusted-host", "localhost:{port}"];
var webArgs = [
  "--port",
  "{port}",
  "--host",
  "{displayHost}",
  "--no-open",
  "--trusted-host",
  "{displayHost}:{port}",
  "--trusted-host",
  "localhost:{port}"
];
function hasLegacyWebArgs(args) {
  const prefix = args.slice(0, -legacyWebArgs.length);
  if (prefix[0] && path14.isAbsolute(prefix[0]))
    prefix.shift();
  const generated = prefix.length === 1 && prefix[0] === "web" || prefix.length === 2 && prefix[0] === "--profile";
  return generated && legacyWebArgs.every((arg, i) => args[args.length - legacyWebArgs.length + i] === arg);
}
function launcherRepair(config, launch, options = {}) {
  const repair = repairExecutable(config, launch, options);
  const command = repair?.command ?? config.command;
  const args = repair?.args ?? config.args;
  if (!options.ownedCommand || !command || !args || !hasLegacyWebArgs(args))
    return repair;
  return { ...repair, command, args: [...args.slice(0, -legacyWebArgs.length), ...webArgs] };
}
function repairExecutable(config, launch, options = {}) {
  const pinned = pinnedScriptFor(launch, options.projectDir);
  if (pinned === null || launch === null)
    return null;
  const targetBare = pinned === "dsh";
  const storedBare = isBareCommand(entryScript(config) ?? "", options.platform ?? process7.platform);
  const stored = entryScript(config);
  if (stored === null)
    return null;
  const program = config.command ?? "";
  const programDrift = options.ownedCommand === true && !targetBare && (!path14.isAbsolute(program) || path14.resolve(program) !== path14.resolve(process7.execPath));
  if (stored === pinned && !programDrift)
    return null;
  if (!storedBare && options.ownedCommand !== true) {
    const target = resolveShimmedCli(stored, process7.execPath)?.cliEntry ?? stored;
    if (target !== launch.cliEntry && target !== pinned)
      return null;
  }
  const rest = argsWithoutScript(config, storedBare, pinned);
  return targetBare ? { command: "dsh", args: rest, ...typeof options.projectDir === "string" && options.projectDir.length > 0 ? { cwd: options.projectDir } : {} } : { command: process7.execPath, args: [pinned, ...rest] };
}
function buildDshEntry(facts) {
  const launch = facts.launch;
  const profile = facts.profile === null || facts.profile === void 0 ? "web" : facts.profile;
  const appArgs = facts.port === null ? [] : webArgs;
  const launcherArgs = profile === "web" ? ["web"] : ["--profile", profile];
  const projectDir = facts.projectDir === void 0 || facts.projectDir === null ? process7.cwd() : facts.projectDir;
  const local = launch === null ? null : localDshCommand(projectDir, launch.cliEntry);
  const generated = launch === null || local === "dsh" ? { command: "dsh", entryArgs: [] } : buildCommand(launch, facts.launcherPath ?? null);
  return {
    id: facts.id,
    label: "DSH web",
    enabled: true,
    autostart: true,
    command: generated.command,
    args: [...generated.entryArgs, ...launcherArgs, ...appArgs],
    bind: "local",
    port: facts.port,
    cwd: projectDir,
    env: {},
    dataEnvs: { DSH_HOME: facts.dshHome },
    onPortConflict: "kill",
    stop: { killPortHolders: true },
    health: {
      enabled: true,
      mode: "http",
      // 401 is normal here: the panel answers the login route when auth is on.
      http: { path: "/", method: "GET", expectStatusBelow: 500, expectBody: "" }
    }
  };
}

// src/home-hosted/instances.ts
import fs17 from "node:fs";
import os4 from "node:os";
import path15 from "node:path";

// src/home-hosted/runtime.ts
import { createHash } from "node:crypto";
import fs16 from "node:fs";
import http from "node:http";
import https from "node:https";
import process8 from "node:process";
function readRuntime(home) {
  const raw = readJson(runFile(home));
  if (raw === null)
    return null;
  const url = typeof raw.url === "string" ? raw.url : null;
  const pid = typeof raw.pid === "number" ? raw.pid : null;
  if (url === null || pid === null)
    return null;
  return {
    version: typeof raw.version === "string" ? raw.version : "unknown",
    pid,
    startedAt: typeof raw.startedAt === "number" ? raw.startedAt : void 0,
    url: url.replace(/\/+$/, ""),
    probeUrl: typeof raw.probeUrl === "string" ? raw.probeUrl : void 0,
    protocol: typeof raw.protocol === "string" ? raw.protocol : void 0,
    port: typeof raw.port === "number" ? raw.port : 0,
    bindHost: typeof raw.bindHost === "string" ? raw.bindHost : void 0,
    projectDir: typeof raw.projectDir === "string" ? raw.projectDir : void 0,
    dataRoot: typeof raw.dataRoot === "string" ? raw.dataRoot : void 0,
    configPath: typeof raw.configPath === "string" ? raw.configPath : void 0,
    logFile: typeof raw.logFile === "string" ? raw.logFile : void 0
  };
}
function pidAlive(pid) {
  try {
    process8.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}
async function probePanel(url, timeoutMs = 2e3) {
  return await healthBody(url, timeoutMs) !== null;
}
function credentialOrigin(runtime) {
  return (runtime.probeUrl ?? runtime.url).replace(/\/+$/, "");
}
function homeFingerprint(home) {
  let resolved = home;
  try {
    resolved = fs16.realpathSync(home);
  } catch {
  }
  return createHash("sha256").update(resolved).digest("hex").slice(0, 16);
}
async function answersForHome(home, runtime, timeoutMs = 2e3) {
  if (!pidAlive(runtime.pid))
    return false;
  const origin = credentialOrigin(runtime);
  const body = await healthBody(origin, timeoutMs);
  try {
    const health = JSON.parse(body ?? "null");
    if (health?.home !== void 0)
      return health.home === homeFingerprint(home);
    return !isLoopbackOrigin(origin) && startedWhenRecorded(health?.uptimeMs, runtime);
  } catch {
    return false;
  }
}
function isLoopbackOrigin(origin) {
  return /^(?:127\.|localhost$|\[::1\]$)/.test(new URL(origin).hostname);
}
function startedWhenRecorded(uptimeMs, runtime) {
  return typeof uptimeMs === "number" && runtime.startedAt !== void 0 && Math.abs(Date.now() - uptimeMs - runtime.startedAt) < 3e4;
}
async function healthBody(url, timeoutMs) {
  const target = `${url.replace(/\/+$/, "")}/healthz`;
  return await new Promise((resolve) => {
    let settled = false;
    const done = (value) => {
      if (settled)
        return;
      settled = true;
      resolve(value);
    };
    let parsed;
    try {
      parsed = new URL(target);
    } catch {
      done(null);
      return;
    }
    const transport = parsed.protocol === "https:" ? https : http;
    const request = transport.get(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: `${parsed.pathname}${parsed.search}`,
        timeout: timeoutMs,
        rejectUnauthorized: false
      },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body = body.length < 65536 ? body + chunk : body;
        });
        response.on("end", () => done(body));
        response.on("close", () => done(""));
      }
    );
    request.on("timeout", () => {
      request.destroy();
      done(null);
    });
    request.on("error", () => done(null));
  });
}

// src/home-hosted/instances.ts
var SIBLING_PATTERN = /^\.home-hosted(?:[._-].*)?$/;
function canonicalPath(value) {
  const resolved = path15.resolve(expandHome(value));
  try {
    return fs17.realpathSync.native(resolved);
  } catch {
    return resolved;
  }
}
function defaultListDir(dir) {
  try {
    return fs17.readdirSync(dir);
  } catch {
    return null;
  }
}
function isStateRoot(home) {
  try {
    if (!fs17.statSync(home).isDirectory())
      return false;
  } catch {
    return false;
  }
  if (isHhRoot(home) || isLegacyRoot(home))
    return true;
  return fs17.existsSync(runFile(home));
}
function viewOf(candidate, managed, envHome, hosting, alive) {
  const runtime = readRuntime(candidate.home);
  const read = readConfig(candidate.home, defaultWorkspace(candidate.home));
  return {
    home: candidate.home,
    managed: candidate.home === managed,
    hosting: hosting && candidate.home === envHome,
    url: runtime?.url ?? null,
    port: runtime?.port ?? null,
    pid: runtime?.pid ?? null,
    version: runtime?.version ?? null,
    // A `run.json` names the process that wrote it; a recycled pid is not worth
    // chasing here, because a stale one only mislabels a panel nobody acts on.
    running: runtime !== null && alive(runtime.pid),
    projectDir: runtime?.projectDir ?? null,
    servers: read.error === null ? (read.raw?.servers ?? []).length : null,
    source: candidate.source
  };
}
function discoverInstances(options) {
  const managed = canonicalPath(options.managedHome);
  const listDir = options.listDir ?? defaultListDir;
  const alive = options.alive ?? pidAlive;
  const envRaw = options.envHome?.trim();
  const envHome = envRaw !== void 0 && envRaw.length > 0 ? canonicalPath(envRaw) : null;
  const hostingEntryId = options.hostingEntryId?.trim() ?? "";
  const candidates = [{ home: managed, source: "managed" }];
  if (envHome !== null)
    candidates.push({ home: envHome, source: "env" });
  for (const root of options.extraRoots ?? []) {
    if (root.trim().length > 0)
      candidates.push({ home: canonicalPath(root), source: "configured" });
  }
  const homeDir = options.homeDir ?? os4.homedir();
  for (const name2 of listDir(homeDir) ?? []) {
    if (SIBLING_PATTERN.test(name2))
      candidates.push({ home: canonicalPath(path15.join(homeDir, name2)), source: "sibling" });
  }
  const seen = /* @__PURE__ */ new Set();
  const views = [];
  for (const candidate of candidates) {
    if (seen.has(candidate.home))
      continue;
    seen.add(candidate.home);
    if (candidate.source !== "managed" && !isStateRoot(candidate.home))
      continue;
    views.push(viewOf(candidate, managed, envHome, hostingEntryId.length > 0, alive));
  }
  views.sort((left, right) => left.managed === right.managed ? left.home.localeCompare(right.home) : left.managed ? -1 : 1);
  return views;
}
function describeInstance(instance) {
  if (instance.url === null)
    return `${instance.home} (no runtime)`;
  return `${instance.home} (${instance.url}${instance.running ? "" : ", stopped"})`;
}
function instancesNoticeText(instances) {
  const managed = instances.find((instance) => instance.managed);
  const others = instances.filter((instance) => !instance.managed);
  if (managed === void 0 || others.length === 0)
    return null;
  return [
    `home-hosted: ${instances.length} panels were found on this machine, and this plugin manages only ${describeInstance(managed)}.`,
    `Other panels: ${others.map(describeInstance).join("; ")}.`,
    'Act on the managed panel unless the user names another; a home_hosted_* call takes "instance" to name one.',
    "Naming another panel is allowed for methods that can reach it: the plugin asks the user how, then edits that panel's config file, runs the CLI against its state root, or \u2014 only if they choose it \u2014 uses its API as that panel's shared agent account, creating it if there is none."
  ].join(" ");
}

// src/home-hosted/entries.ts
function defaultOnPortConflict(platform = process.platform) {
  return platform === "win32" ? "kill" : "follow";
}
function defaultIntent(id, platform = process.platform) {
  return {
    id,
    autostart: true,
    onPortConflict: defaultOnPortConflict(platform),
    stopKillPortHolders: true,
    persistent: true
  };
}
function ownedPatch(intent, live) {
  const stop = live?.stop ?? {};
  return {
    autostart: intent.autostart,
    onPortConflict: intent.onPortConflict,
    persistent: intent.persistent,
    stop: { ...stop, killPortHolders: intent.stopKillPortHolders }
  };
}
function ownedDrift(live, intent) {
  if (live === null)
    return ["missing entry"];
  const drift = [];
  if (live.autostart !== intent.autostart)
    drift.push("autostart");
  if (live.onPortConflict !== intent.onPortConflict)
    drift.push("onPortConflict");
  if ((live.persistent ?? false) !== intent.persistent)
    drift.push("persistent");
  const killPortHolders = live.stop?.killPortHolders;
  if (killPortHolders !== intent.stopKillPortHolders)
    drift.push("stop.killPortHolders");
  return drift;
}
function isCreatedEntry(snapshot) {
  if (snapshot === void 0)
    return false;
  return Object.keys(snapshot).length === 1 && typeof snapshot.id === "string";
}
function snapshotOwned(live) {
  const killPortHolders = live.stop?.killPortHolders;
  return {
    id: live.id,
    autostart: typeof live.autostart === "boolean" ? live.autostart : false,
    onPortConflict: isOnPortConflict(live.onPortConflict) ? live.onPortConflict : "block",
    persistent: live.persistent === true,
    stop: { killPortHolders: typeof killPortHolders === "boolean" ? killPortHolders : false }
  };
}
function restorePatch(live, snapshot) {
  const stop = live.stop ?? {};
  const previous = snapshot?.stop ?? {};
  return {
    autostart: snapshot?.autostart ?? false,
    onPortConflict: snapshot?.onPortConflict ?? "block",
    persistent: snapshot?.persistent === true,
    stop: {
      ...stop,
      killPortHolders: typeof previous.killPortHolders === "boolean" ? previous.killPortHolders : false
    }
  };
}

// src/home-hosted/port.ts
import fs18 from "node:fs";
import path16 from "node:path";
import process9 from "node:process";
var LOOKUP_TIMEOUT_MS = 8e3;
var FREE_POLL_MS = 200;
var FREE_POLL_ATTEMPTS = 15;
function numberOrNull(text) {
  const trimmed = (text ?? "").trim();
  if (!/^\d+$/.test(trimmed))
    return null;
  const value = Number(trimmed);
  return value > 0 && value <= 2147483647 ? value : null;
}
async function execText(command, args) {
  try {
    const result = await run(command, args, { timeoutMs: LOOKUP_TIMEOUT_MS });
    return result.error === null || result.error === void 0 ? result.stdout : null;
  } catch {
    return null;
  }
}
async function holdersWindows(port) {
  const script = [
    `$conns = @(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue)`,
    "if ($conns.Count -eq 0) { exit 0 }",
    // pid|name|question-mark as a field separator, because a Windows path can hold any delimiter
    // a comma or a pipe cannot appear in a *name*, and the command line is last so it may.
    "$conns | ForEach-Object { $p = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; ",
    '  "PAIR|" + $_.OwningProcess + "|" + $(if ($p) { $p.ProcessName } else { "" }) + "|" + ',
    '  $(try { (Get-CimInstance Win32_Process -Filter ("ProcessId=" + $_.OwningProcess)).CommandLine } catch { "" }) }'
  ].join("\n");
  const out = await execText("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script]);
  if (out !== null && out.includes("PAIR|")) {
    const holders2 = [];
    for (const line of out.split(/\r?\n/)) {
      if (!line.startsWith("PAIR|"))
        continue;
      const [, rawPid, name2, command] = line.split("|");
      const pid = numberOrNull(rawPid);
      if (pid === null)
        continue;
      holders2.push({
        pid,
        name: (name2 ?? "").trim() || null,
        command: (command ?? "").trim() || null,
        detail: null
      });
    }
    return { holders: holders2, failure: null };
  }
  const netstat = await execText("netstat", ["-ano"]);
  if (netstat === null)
    return { holders: [], failure: "neither Get-NetTCPConnection nor netstat answered" };
  const pattern = new RegExp(`:${port}\\s+\\S+\\s+LISTENING\\s+(\\d+)`, "i");
  const holders = [];
  for (const line of netstat.split(/\r?\n/)) {
    const match = pattern.exec(line);
    const pid = numberOrNull(match?.[1]);
    if (pid !== null && !holders.some((holder) => holder.pid === pid))
      holders.push({ pid, name: null, command: null, detail: null });
  }
  return { holders, failure: null };
}
function parseLsofFields(out) {
  const holders = [];
  let current = null;
  for (const raw of out.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("p")) {
      const pid = numberOrNull(line.slice(1));
      current = pid === null || holders.some((holder) => holder.pid === pid) ? null : { pid, name: null, command: null, detail: null };
      if (current !== null)
        holders.push(current);
    } else if (line.startsWith("c") && current !== null && current.name === null) {
      current.name = line.slice(1) || null;
    }
  }
  return holders;
}
async function holdersPosix(port) {
  const out = await execText("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-Fpc"]);
  if (out !== null) {
    return { holders: parseLsofFields(out), failure: null };
  }
  const inodes = /* @__PURE__ */ new Set();
  for (const file of ["/proc/net/tcp", "/proc/net/tcp6"]) {
    let text;
    try {
      text = fs18.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const line of text.split("\n").slice(1)) {
      const fields = line.trim().split(/\s+/);
      if (fields.length < 10 || fields[3] !== "0A")
        continue;
      if (Number.parseInt(fields[1]?.split(":")[1] ?? "", 16) === port)
        inodes.add(fields[9]);
    }
  }
  if (inodes.size === 0)
    return { holders: [], failure: null };
  const holders = [];
  let entries;
  try {
    entries = fs18.readdirSync("/proc");
  } catch {
    return { holders: [], failure: "neither lsof nor /proc is available to inspect sockets" };
  }
  for (const entry of entries) {
    if (!/^\d+$/.test(entry))
      continue;
    let fds;
    try {
      fds = fs18.readdirSync(path16.join("/proc", entry, "fd"));
    } catch {
      continue;
    }
    let owns = false;
    for (const fd of fds) {
      let target;
      try {
        target = fs18.readlinkSync(path16.join("/proc", entry, "fd", fd));
      } catch {
        continue;
      }
      const match = /^socket:\[(\d+)\]$/.exec(target);
      if (match !== null && inodes.has(match[1])) {
        owns = true;
        break;
      }
    }
    if (!owns)
      continue;
    let name2 = null;
    try {
      name2 = fs18.readFileSync(path16.join("/proc", entry, "comm"), "utf8").trim() || null;
    } catch {
      name2 = null;
    }
    holders.push({ pid: Number(entry), name: name2, command: null, detail: null });
  }
  return { holders, failure: null };
}
async function portHolders(port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    return { holders: [], failure: `"${String(port)}" is not a port number` };
  return process9.platform === "win32" ? await holdersWindows(port) : await holdersPosix(port);
}
async function portBusy(port) {
  return (await portHolders(port)).holders.length > 0;
}
function isAlive(pid) {
  try {
    process9.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}
async function terminate(pid) {
  if (process9.platform === "win32")
    await execText("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `Stop-Process -Id ${pid} -Force -ErrorAction SilentlyContinue`]);
  else
    await execText("kill", ["-TERM", String(pid)]);
}
async function forceKill(pid) {
  if (process9.platform === "win32")
    await execText("taskkill", ["/PID", String(pid), "/T", "/F"]);
  else
    await execText("kill", ["-KILL", String(pid)]);
}
var sleep = async (ms) => await new Promise((resolve) => setTimeout(resolve, ms));
async function claimPort(deps) {
  const { port } = deps;
  const protect = new Set(deps.protect ?? []);
  const lookup = await portHolders(port);
  if (lookup.failure !== null)
    return { ok: false, detail: `the port could not be inspected: ${lookup.failure}`, stopped: [] };
  if (lookup.holders.length === 0)
    return { ok: true, detail: `nothing is listening on port ${String(port)} any more`, stopped: [] };
  const refused = lookup.holders.filter((holder) => protect.has(holder.pid));
  if (refused.length > 0) {
    const names = refused.map((holder) => `${holder.name ?? "pid"} (${String(holder.pid)})`).join(", ");
    return {
      ok: false,
      detail: `port ${String(port)} is held by ${names}, which this plugin must not stop \u2014 it is this dsh or the panel itself`,
      stopped: []
    };
  }
  const stopped = [];
  for (const holder of lookup.holders) {
    await terminate(holder.pid);
    for (let attempt = 0; attempt < 10 && isAlive(holder.pid); attempt++)
      await sleep(FREE_POLL_MS);
    if (isAlive(holder.pid))
      await forceKill(holder.pid);
    stopped.push(holder.pid);
  }
  for (let attempt = 0; attempt < FREE_POLL_ATTEMPTS; attempt++) {
    if (!await portBusy(port)) {
      const what = lookup.holders.map((holder) => holder.name ?? `pid ${String(holder.pid)}`).join(", ");
      return { ok: true, detail: `stopped ${what}; port ${String(port)} is free`, stopped };
    }
    await sleep(FREE_POLL_MS);
  }
  const remaining = await portHolders(port);
  const who = remaining.holders.map((holder) => `${holder.name ?? "pid"} (${String(holder.pid)})`).join(", ");
  return {
    ok: false,
    detail: `stopped ${stopped.length} process(es), but port ${String(port)} is still held${who.length > 0 ? ` by ${who}` : " by an unattributable listener"}`,
    stopped
  };
}

// src/home-hosted/panel-control.ts
import { spawn as spawn2 } from "node:child_process";
import fs19 from "node:fs";
import path17 from "node:path";
function cliArgs(deps, words) {
  return [...deps.launch?.args ?? [], ...panelWords(deps, words)];
}
function panelWords(deps, words) {
  const out = [...words, "--home", deps.home];
  if (deps.projectDir)
    out.push("--project", deps.projectDir);
  return out;
}
async function runCliArgs(deps, words) {
  const args = cliArgs(deps, words);
  if (deps.exec !== void 0)
    return await deps.exec(args, deps.env);
  const launch = deps.launch;
  if (launch === null)
    return { command: "", args, code: null, signal: null, stdout: "", stderr: "no home-hosted CLI is available", timedOut: false, error: null };
  const argv = await launchArgv(launch, panelWords(deps, words), deps.nodeInterpreter ?? nodeInterpreter);
  if (argv === null)
    return { command: "", args, code: null, signal: null, stdout: "", stderr: NO_INTERPRETER_DETAIL, timedOut: false, error: null };
  return await run(argv[0] ?? "", argv.slice(1), {
    env: deps.env,
    timeoutMs: deps.timeoutMs ?? 9e4
  });
}
async function startPanel(deps) {
  const result = await runCliArgs(deps, ["up"]);
  if (result.code === 0) {
    const match2 = /https?:\/\/[^\s]+/.exec(result.stdout);
    return { ok: true, detail: "the panel is answering", url: match2?.[0] ?? null };
  }
  const failed2 = result.stderr.trim() || result.stdout.trim() || `the CLI exited ${String(result.code)}`;
  const migration = await repairPanelMigration((words) => runCliArgs(deps, words));
  if (migration.failure !== null)
    return { ok: false, detail: `${failed2}; the panel config needs a migration and it did not apply: ${migration.failure}` };
  if (migration.note === null)
    return { ok: false, detail: failed2 };
  const retried = await runCliArgs(deps, ["up"]);
  if (retried.code !== 0) {
    const again = retried.stderr.trim() || retried.stdout.trim() || `the CLI exited ${String(retried.code)}`;
    return { ok: false, detail: `${migration.note}, but the panel still did not start: ${again}` };
  }
  const match = /https?:\/\/[^\s]+/.exec(retried.stdout);
  return { ok: true, detail: `${migration.note}; the panel is answering`, url: match?.[0] ?? null };
}
async function stopPanel(deps) {
  const result = await runCliArgs(deps, ["down"]);
  if (result.code !== 0) {
    const detail = result.error ?? (result.stderr.trim() || result.stdout.trim() || `the CLI exited ${String(result.code)}`);
    return { ok: false, detail: `the panel did not stop: ${detail}` };
  }
  return { ok: true, detail: "the panel stopped; the servers it supervised stopped with it" };
}
function takeoverHelperPath(stateDir) {
  return path17.join(launcherDir(stateDir), "panel-takeover.mjs");
}
function takeoverLogPath(stateDir) {
  return path17.join(launcherDir(stateDir), "panel-takeover.log");
}
function activationHelperPath(stateDir) {
  return path17.join(launcherDir(stateDir), "panel-activate.mjs");
}
function activationLogPath(stateDir) {
  return path17.join(launcherDir(stateDir), "panel-activate.log");
}
function buildActivationSource(plan, marker = "managed by dsh-home-hosted") {
  return `#!/usr/bin/env node
// ${marker} \u2014 starts the panel through its autostart entry; do not edit.
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const STEPS = ${JSON.stringify(plan.commands)}
const REQUIRES = ${JSON.stringify(plan.requires)}
const FILES = ${JSON.stringify(plan.files)}
const STOP = ${JSON.stringify(plan.stop)}
const DETACH = ${JSON.stringify(plan.detach)}
const OLD_PID = ${JSON.stringify(plan.oldPid)}
const RETIRE = ${JSON.stringify(plan.retire)}
const LOG = ${JSON.stringify(plan.logPath)}

function log(line) {
  try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + line + '\\n') } catch {}
}

function fail(line) {
  log(line)
  process.exit(1)
}

function alive(pid) {
  if (typeof pid !== 'number') return false
  // EPERM means the pid exists and is not ours to signal; treating it as gone
  // would skip the escalation and start a second panel over a live one.
  try { process.kill(pid, 0); return true } catch (error) { return error?.code === 'EPERM' }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// Everything is proven while the panel is still answering: a start that could
// never work must not be attempted after the old panel is already gone.
for (const file of FILES) {
  if (!fs.existsSync(file))
    fail('refusing to stop the panel: ' + file + ' is not there')
}
for (const probe of REQUIRES) {
  const result = spawnSync(probe[0], probe.slice(1), { stdio: 'ignore' })
  if (result.error || result.status !== 0)
    fail('refusing to stop the panel: ' + probe.join(' ') + ' did not confirm (' + String(result.status ?? result.error) + ')')
}

// A panel the previous mechanism supervises must be stopped through that
// mechanism first: its restart policy would revive it the moment 'down' ends.
for (const step of DETACH) {
  log('detaching from the previous autostart entry: ' + step.join(' '))
  const result = spawnSync(step[0], step.slice(1), { stdio: 'ignore' })
  log('exited ' + String(result.status ?? result.error))
}

// The panel has to be gone before the entry runs: home-hosted refuses to start a
// second panel while run.json names a live pid, so starting over a running one
// leaves the entry failed while the old panel keeps the port.
log('stopping the answering panel: ' + STOP.join(' '))
const stopped = spawnSync(STOP[0], STOP.slice(1), { stdio: 'ignore', timeout: 90000 })
log('down exited ' + String(stopped.status ?? stopped.error))

/**
 * Never signal OLD_PID from here.
 *
 * The CLI's own 'down' is the only thing that may stop the panel, and it already escalates
 * (SIGTERM, then SIGKILL) for a panel it can prove is alive. A pid is not an identity: the OS
 * recycles pids, so the number in run.json may belong to an unrelated process, and this helper
 * has no birth time to tell them apart. Signalling on "the pid answers" is how a takeover
 * SIGTERMs a stranger \u2014 measured, before this guard existed.
 *
 * 'down' succeeds on both real cases, so there is usually nothing to wait for: it returns once
 * the panel exited, and since home-hosted 0.7.20 the start below succeeds even when the recorded
 * pid was recycled (its 'up' overwrites a record it cannot prove is live), where earlier releases
 * refused with "already running". The wait is kept for a 'down' that did not report success, and
 * it never signals.
 */
if (stopped.status !== 0 && alive(OLD_PID)) {
  log('down did not report success and the recorded pid is still alive; waiting, and NOT signalling it \u2014 it may not be the panel any more')
  for (let i = 0; i < 40 && alive(OLD_PID); i += 1)
    await sleep(250)
  if (alive(OLD_PID))
    log('the recorded pid is still alive after waiting; the start below may be refused')
}

for (const step of STEPS) {
  log('running ' + step.join(' '))
  const result = spawnSync(step[0], step.slice(1), { stdio: 'ignore' })
  log('exited ' + String(result.status ?? result.error))
  if (result.error || result.status !== 0)
    fail(step.join(' ') + ' did not succeed, so the panel is down')
}

// Only now: the entry being removed may be the one that just started the panel,
// and a failure to remove it is logged rather than fatal \u2014 the panel is up.
for (const step of RETIRE) {
  log('retiring ' + step.join(' '))
  const result = spawnSync(step[0], step.slice(1), { stdio: 'ignore' })
  log('exited ' + String(result.status ?? result.error))
}

log('the autostart entry was told to start the panel')
`;
}
function buildTakeoverSource(deps, oldPid, control = null, marker = "managed by dsh-home-hosted") {
  const upWords = ["up", "--home", deps.home, ...deps.projectDir ? ["--project", deps.projectDir] : []];
  const up = deps.launch === null ? null : helperArgv(deps.launch, upWords);
  const down = deps.launch === null ? null : helperArgv(deps.launch, ["down", "--home", deps.home]);
  const program = up === null ? "process.execPath" : up.program;
  const args = up === null ? [] : up.args;
  const downArgs = down === null ? [] : down.args;
  const stopSteps = control === null ? null : control.stop;
  const startSteps = control === null ? null : control.start;
  return `#!/usr/bin/env node
// ${marker} \u2014 replaces the panel; do not edit.
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const OLD_PID = ${JSON.stringify(oldPid)}
const DOWN_ARGS = ${JSON.stringify(downArgs)}
const PROGRAM = ${program === "process.execPath" ? "process.execPath" : JSON.stringify(program)}
const ARGS = ${JSON.stringify(args)}
const ENV = ${JSON.stringify(deps.env)}
const LOG = ${JSON.stringify(takeoverLogPath(deps.stateDir))}
const ENTRY_STOP = ${JSON.stringify(stopSteps)}
const ENTRY_START = ${JSON.stringify(startSteps)}

function log(line) {
  try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + line + '\\n') } catch {}
}

function alive(pid) {
  if (typeof pid !== 'number') return false
  // EPERM means the pid exists and is not ours to signal; treating it as gone
  // would skip the escalation and start a second panel over a live one.
  try { process.kill(pid, 0); return true } catch (error) { return error?.code === 'EPERM' }
}

function runSteps(steps) {
  for (const step of steps) {
    log('running ' + step.join(' '))
    const result = spawnSync(step[0], step.slice(1), { stdio: 'ignore' })
    log('exited ' + String(result.status ?? result.error))
    if (result.error || result.status !== 0)
      return result
  }
  return { status: 0 }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * The stop goes through the entry when one supervises the panel, the CLI otherwise.
 *
 * A CLI 'down' under an entry with 'Restart=always' is a death the entry did not cause, so systemd
 * revives the panel seconds later: the swap races its own mechanism and the unit reports a run
 * that never started the answering process. Only the entry may stop what it supervises.
 */
let stopped = { status: 0 }
if (ENTRY_STOP === null) {
  log('stopping the answering panel through the CLI: ' + PROGRAM + ' ' + DOWN_ARGS.join(' '))
  stopped = spawnSync(PROGRAM, DOWN_ARGS, { env: { ...process.env, ...ENV }, stdio: 'ignore' })
}
else {
  log('stopping the answering panel through its autostart entry')
  stopped = runSteps(ENTRY_STOP)
  // An entry can be installed and enabled while the answering panel came from somewhere else \u2014
  // a hand-run 'up', another supervisor. Its stop then returns 0 having stopped nothing, and
  // starting over a live panel leaves the entry failed while the old one keeps the port. The
  // CLI's 'down' is the only thing that ends a panel no entry supervises.
  let waited = 0
  while (waited < 40 && alive(OLD_PID)) {
    await sleep(250)
    waited += 1
  }
  if (alive(OLD_PID)) {
    log('the entry stopped nothing this helper can see, so the answering panel is not the one it supervises; stopping it through the CLI')
    stopped = spawnSync(PROGRAM, DOWN_ARGS, { env: { ...process.env, ...ENV }, stdio: 'ignore' })
  }
}
log('stop exited ' + String(stopped.status))

/**
 * Never signal OLD_PID from here \u2014 see the same guard in the activation helper.
 *
 * The stop is the only thing that may end the panel, and the CLI's own 'down' escalates for a
 * panel it can prove is alive. This helper has no birth time, so "the pid answers" cannot tell
 * the panel from a stranger that inherited the number; signalling on it SIGTERMs an unrelated
 * process. A pid still alive after a successful stop is therefore not the panel.
 */
for (let i = 0; i < 40 && stopped.status !== 0 && alive(OLD_PID); i += 1)
  await sleep(250)

if (stopped.status !== 0 && alive(OLD_PID))
  log('the stop did not report success and the recorded pid is still alive; NOT signalling it \u2014 it may not be the panel any more')

/**
 * Start: the entry when there is one, the CLI otherwise.
 *
 * An entry whose stop was just run also starts the panel itself, so the start must be asked of it
 * rather than racing a CLI 'up' against its own restart policy.
 */
let started = { status: 0 }
if (ENTRY_START === null) {
  log('starting through the CLI: ' + PROGRAM + ' ' + ARGS.join(' '))
  started = spawnSync(PROGRAM, ARGS, { env: { ...process.env, ...ENV }, stdio: 'ignore' })
}
else {
  log('starting through its autostart entry')
  started = runSteps(ENTRY_START)
}
log('started with exit ' + String(started.status))
`;
}
function writeTakeoverHelper(deps, oldPid, control = null) {
  const file = takeoverHelperPath(deps.stateDir);
  writeFileAtomic(file, buildTakeoverSource(deps, oldPid, control), 493);
  fs19.chmodSync(file, 493);
  return file;
}
function writeActivationHelper(stateDir, plan) {
  const file = activationHelperPath(stateDir);
  writeFileAtomic(file, buildActivationSource(plan), 493);
  fs19.chmodSync(file, 493);
  return file;
}
async function spawnActivation(stateDir, plan, spawnChild = spawnDetached, source = nodeInterpreter) {
  const program = await helperProgram(source);
  if (program === null)
    return { ok: false, detail: `could not start the autostart helper: ${NO_INTERPRETER_DETAIL}` };
  const helper = writeActivationHelper(stateDir, plan);
  let child;
  try {
    child = spawnChild(program, [helper]);
  } catch (error) {
    return { ok: false, detail: `could not start the autostart helper: ${error instanceof Error ? error.message : String(error)}` };
  }
  child.on("error", () => {
  });
  child.unref();
  return {
    ok: true,
    detail: `starting the panel through its autostart entry now; the page shows it again when it answers`
  };
}
async function helperProgram(source) {
  return (await source())?.path ?? null;
}
function spawnDetached(program, args) {
  return spawn2(program, args, { detached: true, stdio: "ignore", windowsHide: true });
}
async function spawnTakeover(deps, oldPid, options = {}, spawnChild = spawnDetached, source = nodeInterpreter) {
  const control = options.control ?? null;
  const program = await helperProgram(source);
  if (program === null)
    return { ok: false, detail: `could not start the panel-replacement helper: ${NO_INTERPRETER_DETAIL}` };
  const helper = writeTakeoverHelper(deps, oldPid, control);
  let child;
  try {
    child = spawnChild(program, [helper]);
  } catch (error) {
    return { ok: false, detail: `could not start the panel-replacement helper: ${error instanceof Error ? error.message : String(error)}` };
  }
  child.on("error", () => {
  });
  child.unref();
  return {
    ok: true,
    detail: control === null ? "replacing the panel now; the page shows the panel again under the preferred copy once it answers" : `replacing the panel through its ${control.mechanism} entry now; the page shows it again once it answers`
  };
}
async function installGlobal(range, options = {}) {
  const execute = options.run ?? run;
  const usePnpm = options.pnpm ?? true;
  const result = usePnpm ? await execute("pnpm", ["add", "-g", `home-hosted@${range}`], { timeoutMs: 3e5 }) : await execute("npm", ["install", "-g", `home-hosted@${range}`], { timeoutMs: 3e5 });
  const output = `${result.stdout}
${result.stderr}`.trim();
  if (result.code !== 0)
    return { ok: false, detail: result.error ?? `the installer exited ${String(result.code)}`, output };
  return { ok: true, detail: `installed home-hosted@${range} globally`, output };
}

// src/home-hosted/agent-skill-state.ts
import fs20 from "node:fs";
import os5 from "node:os";
import path18 from "node:path";
var SKILL_FOLDER = "home-hosted";
var SKILL_FILE = "SKILL.md";
function skillTargets(home = os5.homedir(), dshHome2 = path18.join(home, ".dsh")) {
  return [
    { id: "dsh", root: path18.join(dshHome2, "skills") },
    { id: "agents", root: path18.join(home, ".agents", "skills") },
    { id: "claude", root: path18.join(home, ".claude", "skills") }
  ];
}
function readSkillVersion(content) {
  return readSkillMetadata(content, "version");
}
function readSkillMetadata(content, key) {
  const normalised = content.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  if (!normalised.startsWith("---\n"))
    return null;
  const end = normalised.indexOf("\n---", 3);
  if (end === -1)
    return null;
  const frontmatter = normalised.slice(4, end);
  const match = new RegExp(`^[ \\t]+${key}:`, "m").exec(frontmatter);
  if (match === null)
    return null;
  const value = (frontmatter.slice(match.index + match[0].length).split("\n", 1)[0] ?? "").trim();
  let unwrapped = value;
  if (value.startsWith('"')) {
    try {
      unwrapped = String(JSON.parse(value));
    } catch {
      unwrapped = value.slice(1, value.endsWith('"') && value.length >= 2 ? -1 : void 0);
    }
  } else if (value.startsWith("'")) {
    unwrapped = value.slice(1, value.endsWith("'") && value.length >= 2 ? -1 : void 0);
  }
  const trimmed = unwrapped.trim();
  return trimmed.length === 0 ? null : trimmed;
}
function readSkillTarget(target) {
  const file = path18.join(target.root, SKILL_FOLDER, SKILL_FILE);
  let content;
  try {
    content = fs20.readFileSync(file, "utf8");
  } catch {
    content = null;
  }
  return {
    id: target.id,
    root: target.root,
    file,
    installed: content !== null,
    installedVersion: content === null ? null : readSkillVersion(content),
    installedHome: content === null ? null : readSkillMetadata(content, "home")
  };
}

// src/home-hosted/panel.ts
var CLIENT_LABEL = "dsh";
var PanelError = class extends Error {
  constructor(message2, code, status = null, detail = void 0) {
    super(message2);
    this.code = code;
    this.status = status;
    this.detail = detail;
    this.name = "PanelError";
  }
  code;
  status;
  detail;
};
var PanelClient = class {
  baseUrl;
  token;
  timeoutMs;
  workspace;
  onRefused;
  constructor(options) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.token = options.token;
    this.timeoutMs = options.timeoutMs ?? 1e4;
    this.workspace = options.workspace ?? null;
    this.onRefused = options.onRefused;
  }
  /**
   * A server path for one workspace. Server ids are only unique inside a
   * workspace, so `?workspace=` is what selects which one is meant; omitting it
   * on a panel that predates workspaces changes nothing.
   */
  /**
   * The panel names a server's workspace `workspaceId`; the plugin's view calls it
   * `workspace`. One mapping, so a caller never has to know both spellings.
   */
  view(raw, workspace) {
    const { workspaceId, ...rest } = raw;
    return { ...rest, workspace: workspaceId ?? workspace ?? this.workspace ?? "" };
  }
  /**
   * A `POST`/`PATCH` answer.
   *
   * The real panel answers the stored entry *flat* here — no `config` wrapper, no
   * `workspaceId`, no live status — while `GET` answers a view. Both are accepted:
   * a body that already carries a `config` object is a view, and anything else is
   * the entry itself. Reading a flat entry as a view is what made `created.config`
   * `undefined`, so the shape is decided here rather than assumed.
   *
   * A flat entry carries no live status, so it is reported as `unknown`: the panel
   * has not said. Callers that need one re-read the list.
   */
  written(raw, workspace) {
    const record = raw;
    if (isRecord(record.config))
      return this.view(raw, workspace);
    const { workspaceId, id, ...config } = record;
    return {
      id: typeof id === "string" ? id : "",
      workspace: typeof workspaceId === "string" ? workspaceId : workspace ?? this.workspace ?? "",
      status: "unknown",
      pid: null,
      url: null,
      config
    };
  }
  ws(path24, workspace) {
    const id = workspace ?? this.workspace;
    if (id === null || id === void 0 || id.length === 0)
      return path24;
    return `${path24}${path24.includes("?") ? "&" : "?"}workspace=${encodeURIComponent(id)}`;
  }
  async request(method, path24, body) {
    let response;
    try {
      response = await fetch(`${this.baseUrl}${path24}`, {
        method,
        headers: {
          authorization: `Bearer ${this.token}`,
          // Every agent shares one account; this says in the panel's audit log which program asked.
          "x-home-hosted-client": CLIENT_LABEL,
          ...body === void 0 ? {} : { "content-type": "application/json" }
        },
        body: body === void 0 ? void 0 : JSON.stringify(body),
        // The panel's API never redirects; following one would carry the credential along.
        redirect: "error",
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      throw new PanelError(
        error instanceof Error ? error.message : String(error),
        "PANEL_UNREACHABLE"
      );
    }
    if (response.status === 401)
      this.onRefused?.();
    const text = await response.text();
    let parsed = null;
    try {
      parsed = text.length > 0 ? JSON.parse(text) : null;
    } catch {
      throw new PanelError(`the panel answered ${response.status} with a non-JSON body`, "PANEL_BAD_RESPONSE", response.status);
    }
    if (!response.ok) {
      const record = parsed;
      const message2 = typeof record?.message === "string" ? record.message : typeof record?.error === "string" ? record.error : `the panel answered ${response.status}`;
      const code = typeof record?.code === "string" ? record.code : "PANEL_ERROR";
      const hint = code === "TOKEN_SCOPE" ? " \u2014 the panel's owner decides what this account may do, under Global settings \u2192 Accounts" : "";
      throw new PanelError(`${message2}${hint}`, code, response.status, record?.detail);
    }
    return parsed;
  }
  /** Who the panel takes this credential for. */
  async session() {
    return await this.request("GET", "/api/auth/session");
  }
  /** Any `/api` call, answered as the panel's JSON; a refusal throws a `PanelError`. */
  async raw(method, path24, body) {
    return await this.request(method, path24, body);
  }
  async listServers(workspace) {
    const answer2 = await this.request("GET", this.ws("/api/servers", workspace));
    return answer2.servers.map((server) => this.view(server, workspace));
  }
  async getServer(id, workspace) {
    const answer2 = await this.request("GET", this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace));
    return this.view(answer2.server, workspace);
  }
  async createServer(entry, workspace) {
    const answer2 = await this.request("POST", this.ws("/api/servers", workspace), entry);
    return this.written(answer2.server, workspace);
  }
  async updateServer(id, patch, workspace) {
    const answer2 = await this.request("PATCH", this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace), patch);
    return this.written(answer2.server, workspace);
  }
  async deleteServer(id, workspace) {
    await this.request("DELETE", this.ws(`/api/servers/${encodeURIComponent(id)}`, workspace));
  }
  async startServer(id, workspace) {
    await this.request("POST", this.ws(`/api/servers/${encodeURIComponent(id)}/start`, workspace));
  }
  async stopServer(id, workspace) {
    await this.request("POST", this.ws(`/api/servers/${encodeURIComponent(id)}/stop`, workspace));
  }
  async restartServer(id, workspace) {
    await this.request("POST", this.ws(`/api/servers/${encodeURIComponent(id)}/restart`, workspace));
  }
  /** The workspaces this panel serves, as its registry reports them. */
  async listWorkspaces() {
    const answer2 = await this.request("GET", "/api/workspaces");
    return answer2.workspaces;
  }
  /** The panel's own settings: `control` is the listener block a port change edits. */
  async settings() {
    return await this.request("GET", "/api/settings");
  }
  /**
   * Re-list the port's listeners and stop what is not the panel's own tree.
   *
   * The page reads `free`, `port` and `skipped`; `stopped` is what the panel
   * answers today. Declared as the shared contract so both halves agree on it.
   */
  async freePort(id, workspace) {
    return await this.request("POST", this.ws(`/api/servers/${encodeURIComponent(id)}/free-port`, workspace));
  }
};
async function probeToken(baseUrl, token, timeoutMs = 5e3) {
  try {
    const session = await new PanelClient({ baseUrl, token, timeoutMs }).session();
    return session.authenticated === true && session.credential?.kind === "token" ? "ok" : "refused";
  } catch (error) {
    return error instanceof PanelError && (error.status === 401 || error.status === 403) ? "refused" : "unreachable";
  }
}

// src/home-hosted/first-run-password.ts
import { scryptSync, timingSafeEqual } from "node:crypto";
import fs21 from "node:fs";
var LEGACY_DEFAULT_PASSWORD = "hh";
function verifies(password, record) {
  if (record.algo !== "scrypt")
    return false;
  if (typeof record.salt !== "string" || typeof record.hash !== "string" || typeof record.keylen !== "number")
    return false;
  if (record.cost === null || typeof record.cost !== "object")
    return false;
  try {
    const expected = Buffer.from(record.hash, "base64");
    const actual = scryptSync(password.normalize("NFKC"), Buffer.from(record.salt, "base64"), record.keylen, { ...record.cost });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
function firstRunPassword(home) {
  let raw;
  try {
    raw = JSON.parse(fs21.readFileSync(secretsFile(home), "utf8"));
  } catch {
    return { state: "unknown" };
  }
  if (raw === null || typeof raw !== "object")
    return { state: "unknown" };
  const record = credentialRecord(raw);
  if (record === null)
    return { state: "unknown" };
  if (record === "own")
    return { state: "own" };
  const password = record;
  if (password.isDefault !== true)
    return { state: "own" };
  const account = typeof password.id === "string" && password.id.length > 0 ? password.id : "default";
  const initial = password.initial;
  if (typeof initial === "string" && initial.length > 0)
    return { state: "recorded", account, password: initial };
  if (verifies(LEGACY_DEFAULT_PASSWORD, password))
    return { state: "recorded", account, password: LEGACY_DEFAULT_PASSWORD };
  return { state: "unrecorded" };
}
function credentialRecord(raw) {
  const accounts = Array.isArray(raw.accounts) ? raw.accounts.filter((entry) => typeof entry === "object" && entry !== null) : [];
  const flagged = accounts.find((entry) => entry.isDefault === true);
  if (flagged !== void 0)
    return flagged;
  if (accounts.length > 0)
    return "own";
  const legacy = raw.password;
  return legacy !== null && typeof legacy === "object" ? legacy : null;
}

// src/home-hosted/panel-password.ts
import { randomBytes } from "node:crypto";
import process10 from "node:process";
var ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
var SECRET_LENGTH = 16;
var DEFAULT_ACCOUNT_ID = "default";
function generatePassword(source = randomBytes(SECRET_LENGTH)) {
  const chars = [...source].map((byte) => ALPHABET[byte % ALPHABET.length]);
  return [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12), chars.slice(12)].map((group) => group.join("")).join("-");
}
function defaultAccountId(home, programIds) {
  const secrets = readJson(secretsFile(home));
  const accounts = (Array.isArray(secrets?.accounts) ? secrets.accounts : []).filter((entry) => typeof entry === "object" && entry !== null);
  const usable = (entry) => typeof entry.id === "string" && entry.id.length > 0 && !programIds.includes(entry.id);
  const flagged = accounts.find((entry) => entry.isDefault === true && usable(entry));
  if (flagged !== void 0 && typeof flagged.id === "string")
    return flagged.id;
  const candidates = accounts.filter(usable);
  const enabledAdmin = candidates.find((entry) => entry.enabled === true && Array.isArray(entry.scopes) && entry.scopes.includes("admin"));
  if (enabledAdmin !== void 0 && typeof enabledAdmin.id === "string")
    return enabledAdmin.id;
  const enabled = candidates.find((entry) => entry.enabled === true);
  if (enabled !== void 0 && typeof enabled.id === "string")
    return enabled.id;
  const anyAccount = candidates[0];
  if (anyAccount !== void 0 && typeof anyAccount.id === "string")
    return anyAccount.id;
  return DEFAULT_ACCOUNT_ID;
}
async function resetPanelPassword(options) {
  const accountId = options.accountId;
  const password = generatePassword();
  const result = await options.exec(
    ["account", "reset", accountId, "--json", "--home", options.home],
    { ...process10.env, HHOSTED_HOME: options.home, HHOSTED_SECRET: password }
  );
  if (result.code !== 0) {
    const output = [result.stdout, result.stderr].filter((part) => typeof part === "string" && part.trim().length > 0).join("\n").trim();
    return {
      ok: false,
      password: null,
      accountId,
      detail: output.length > 0 ? output : `home-hosted account reset exited ${String(result.code)}`
    };
  }
  return {
    ok: true,
    password,
    accountId,
    detail: `a new secret was set for ${accountId}; the panel picks it up immediately, and every signed-in browser session was signed out`
  };
}

// src/home-hosted/panel-console.ts
import fs22 from "node:fs";
import path19 from "node:path";
function panelConsolePath(home) {
  return path19.join(hhDir(home), ".logs", "home-hosted.log");
}
function readPanelConsole(home, options = {}) {
  const file = panelConsolePath(home);
  const limit = options.lines ?? 50;
  const current = limit > 0 ? readTail(file, limit) : readWhole(file);
  if (current.error !== null)
    return { path: file, lines: [], error: current.error };
  if (limit <= 0) {
    const rotated2 = readWhole(`${file}.1`);
    return { path: file, lines: joinRotation(rotated2, current.lines), error: null };
  }
  if (current.newlines >= limit + 1)
    return { path: file, lines: current.lines.slice(-limit), error: null };
  const rotated = readWhole(`${file}.1`);
  return { path: file, lines: joinRotation(rotated, current.lines).slice(-limit), error: null };
}
function joinRotation(rotated, current) {
  if (!rotated.unterminated || rotated.lines.length === 0 || current.length === 0)
    return [...rotated.lines, ...current];
  return [...rotated.lines.slice(0, -1), `${rotated.lines[rotated.lines.length - 1]}${current[0]}`, ...current.slice(1)];
}
function readWhole(file) {
  if (!fs22.existsSync(file))
    return { lines: [], newlines: 0, unterminated: false, error: null };
  try {
    const bytes = fs22.readFileSync(file);
    const text = bytes.toString("utf8");
    return { lines: splitLines(text), newlines: countNewlines(bytes), unterminated: text.length > 0 && !text.endsWith("\n"), error: null };
  } catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: message(error) };
  }
}
var TAIL_BLOCK_BYTES = 64 * 1024;
function countNewlines(block) {
  let count = 0;
  for (let index = 0; index < block.length; index += 1) {
    if (block[index] === 10)
      count += 1;
  }
  return count;
}
function readTail(file, limit) {
  if (!fs22.existsSync(file))
    return { lines: [], newlines: 0, unterminated: false, error: null };
  let fd;
  try {
    fd = fs22.openSync(file, "r");
  } catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: message(error) };
  }
  try {
    const stat = fs22.fstatSync(fd);
    if (!stat.isFile())
      throw new Error("The panel console path is not a regular file");
    const size = stat.size;
    if (size === 0)
      return { lines: [], newlines: 0, unterminated: false, error: null };
    let end = size;
    let text = "";
    let newlines = 0;
    const blocks = [];
    while (end > 0 && newlines < limit + 1) {
      const start = Math.max(0, end - TAIL_BLOCK_BYTES);
      const length = end - start;
      const buffer = Buffer.alloc(length);
      fs22.readSync(fd, buffer, 0, length, start);
      newlines += countNewlines(buffer);
      blocks.unshift(buffer);
      end = start;
    }
    text = Buffer.concat(blocks).toString("utf8");
    return { lines: splitLines(text).slice(-limit), newlines, unterminated: false, error: null };
  } catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: message(error) };
  } finally {
    fs22.closeSync(fd);
  }
}
function splitLines(text) {
  const lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "")
    lines.pop();
  return lines;
}
function message(error) {
  return error instanceof Error ? error.message : String(error);
}

// src/tools.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
import path21 from "node:path";

// src/home-hosted/account-limits.ts
import fs24 from "node:fs";

// src/home-hosted/token.ts
import { createHash as createHash2 } from "node:crypto";
import fs23 from "node:fs";
import path20 from "node:path";
import process11 from "node:process";
var MANAGED_TOKEN_NAME = "dsh-home-hosted";
var SHARED_ACCOUNT_ID = "agents";
var PROGRAM_ACCOUNT_IDS = [MANAGED_TOKEN_NAME, SHARED_ACCOUNT_ID];
var SHARED_ACCOUNT_SCOPES = ["read", "logs", "lifecycle", "config"];
function tokenSlot(home) {
  return createHash2("sha256").update(path20.resolve(home)).digest("hex").slice(0, 16);
}
function storedTokenPath(stateDir, slot) {
  return slot === void 0 ? path20.join(stateDir, "panel-token") : path20.join(stateDir, "panel-tokens", `${slot}.token`);
}
function readStoredToken(stateDir, slot) {
  const text = readText(storedTokenPath(stateDir, slot))?.trim();
  if (text === void 0 || text.length === 0)
    return null;
  return text.includes(":") ? text : `${MANAGED_TOKEN_NAME}:${text}`;
}
function forgetStoredToken(stateDir, slot) {
  fs23.rmSync(storedTokenPath(stateDir, slot), { force: true });
}
function readSharedToken(home) {
  const file = sharedCredentialFile(home);
  const stat = fs23.lstatSync(file, { throwIfNoEntry: false });
  if (stat === void 0 || !stat.isFile() || process11.platform !== "win32" && (stat.mode & 63) !== 0)
    return null;
  const text = readText(file)?.trim() ?? "";
  return text.startsWith(`${SHARED_ACCOUNT_ID}:`) && /^\S+$/.test(text) ? text : null;
}
function heldTokens(home, stateDir, slot) {
  return [readStoredToken(stateDir, slot), readSharedToken(home)].filter((token) => token !== null).filter((token) => accountRecord(home, accountOf2(token))?.enabled !== false);
}
var accountOf2 = (token) => token.slice(0, token.indexOf(":"));
var strings = (value) => Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : null;
function accountRecord(home, id) {
  const accounts = readJson(secretsFile(home))?.accounts;
  return (Array.isArray(accounts) ? accounts : []).find((entry) => typeof entry === "object" && entry !== null && entry.id === id) ?? null;
}
function accountStamp(home, token) {
  const record = accountRecord(home, accountOf2(token));
  return JSON.stringify([record?.hash, record?.enabled, record?.updatedAt]);
}
function sharedAccount(home) {
  const record = accountRecord(home, SHARED_ACCOUNT_ID);
  return record === null ? null : { enabled: record.enabled !== false, scopes: strings(record.scopes), workspaces: strings(record.workspaces), servers: strings(record.servers) };
}
function mayWriteEntries(home, token, workspace) {
  if (!token.startsWith(`${SHARED_ACCOUNT_ID}:`))
    return true;
  const account = sharedAccount(home);
  if (account === null)
    return true;
  const scoped = account.scopes === null || account.scopes.includes("config") || account.scopes.includes("admin");
  return scoped && account.servers === null && (account.workspaces === null || account.workspaces.length === 0 || account.workspaces.includes(workspace));
}
async function runShared(options, flags) {
  const args = ["account", "shared", ...flags, "--json", "--home", options.home];
  let result;
  try {
    result = await options.exec(args, { ...process11.env, HHOSTED_HOME: options.home });
  } catch (error) {
    return { failure: error instanceof Error ? error.message : String(error) };
  }
  const failure = result.error?.trim() || result.stderr.trim() || `exit ${String(result.code)}`;
  if (result.code !== 0)
    return { failure };
  try {
    const state = JSON.parse(result.stdout)?.state;
    if (typeof state === "string")
      return { state, failure };
  } catch {
  }
  return { failure: "the CLI did not report the shared account" };
}
var queue = Promise.resolve();
function sharedSeenFile(stateDir, home) {
  return path20.join(stateDir, "shared-account", tokenSlot(home));
}
function sharedWasSeen(home, stateDir) {
  return fs23.existsSync(sharedSeenFile(stateDir, home));
}
function mayCreateUnasked(home, stateDir) {
  return !rememberShared(home, stateDir) && !sharedWasSeen(home, stateDir) && readStoredToken(stateDir) === null;
}
function rememberShared(home, stateDir) {
  if (sharedAccount(home) === null)
    return false;
  const file = sharedSeenFile(stateDir, home);
  try {
    if (!fs23.existsSync(file)) {
      fs23.mkdirSync(path20.dirname(file), { recursive: true, mode: 448 });
      fs23.writeFileSync(file, "");
    }
  } catch {
  }
  return true;
}
async function setUpSharedAccount(options) {
  const next = queue.then(async () => await setUp(options));
  queue = next.catch(() => void 0);
  return await next;
}
async function setUp(options) {
  const found = await runShared(options, []);
  if (found.state === void 0)
    return { token: null, detail: `could not read the shared account: ${found.failure}. It needs a home-hosted release with \`account shared\`; update home-hosted if yours has none` };
  let detail = "using the shared agent account";
  if (found.state === "none") {
    const created = await runShared(options, ["--create", "--yes", "--scope", SHARED_ACCOUNT_SCOPES.join(",")]);
    if (created.state !== "ready")
      return { token: null, detail: `could not create the shared account: ${created.failure}` };
    detail = `created the shared agent account (${SHARED_ACCOUNT_SCOPES.join(", ")})`;
  } else if (found.state === "unheld" || found.state === "stale") {
    if (!options.rotate)
      return { token: null, detail: `the "${SHARED_ACCOUNT_ID}" account exists, but its current secret is not kept on this machine; \`home-hosted account shared --rotate\` replaces it` };
    const rotated = await runShared(options, ["--rotate", "--yes"]);
    if (rotated.state !== "ready")
      return { token: null, detail: `could not replace the shared account's secret: ${rotated.failure}` };
    detail = "replaced the shared agent account's secret; copies of the old one no longer work";
  } else if (found.state !== "ready") {
    return { token: null, detail: `the "${SHARED_ACCOUNT_ID}" account is ${found.state}; enable it in the panel's Accounts first` };
  }
  const token = readSharedToken(options.home);
  return token === null ? { token: null, detail: `the shared account is ready, but ${sharedCredentialFile(options.home)} could not be read` } : { token, detail };
}

// src/home-hosted/account-limits.ts
var texts = (value) => Array.isArray(value) ? value.filter((entry) => typeof entry === "string" && entry.length > 0) : null;
function limitsOf(record, who) {
  if (record.enabled === false)
    return { known: false, why: `the user disabled ${who}` };
  const scopes = texts(record.scopes) ?? [];
  const workspaces = texts(record.workspaces) ?? [];
  return { known: true, who, scopes: scopes.length === 0 ? ["read"] : scopes, workspaces: workspaces.length === 0 ? null : workspaces, servers: texts(record.servers) };
}
function readAccountLimits(home, stateDir, slot) {
  let accounts = [];
  try {
    const parsed = JSON.parse(decodeStateFile(fs24.readFileSync(secretsFile(home))));
    if (!isRecord(parsed))
      throw new Error("not an object");
    accounts = (Array.isArray(parsed.accounts) ? parsed.accounts : []).filter(isRecord);
  } catch (error) {
    if (error.code !== "ENOENT")
      return { known: false, why: "the panel's accounts file cannot be read" };
  }
  const shared = accounts.find((entry) => entry.id === SHARED_ACCOUNT_ID);
  if (shared !== void 0) {
    rememberShared(home, stateDir);
    return limitsOf(shared, `the shared agent account ("${SHARED_ACCOUNT_ID}")`);
  }
  const stored = readStoredToken(stateDir, slot);
  const id = stored?.slice(0, stored.indexOf(":"));
  const own = accounts.find((entry) => entry.id === id);
  if (own !== void 0)
    return limitsOf(own, `the plugin's own account ("${id}")`);
  if (sharedWasSeen(home, stateDir))
    return { known: false, why: "the user removed the shared agent account" };
  return { known: true, who: "an agent with no shared account yet", scopes: SHARED_ACCOUNT_SCOPES, workspaces: null, servers: null };
}
function allows(held, needed) {
  return held.includes("admin") || held.includes(needed) || needed === "logs" && held.includes("read") || (needed === "read" || needed === "logs") && (held.includes("config") || held.includes("lifecycle"));
}
function limitRefusal(need, limits, defaultWorkspace2) {
  const ask = "Only the user can change that, under Global settings \u2192 Accounts";
  if (!limits.known) {
    return need.reads || need.startsPanel === true ? null : `${limits.why}, so nothing here may be changed. ${ask}`;
  }
  const { who, scopes, workspaces, servers } = limits;
  if (!allows(scopes, need.scope))
    return `this needs the ${need.scope} scope, and ${who} has only ${scopes.join(", ")}. ${ask}`;
  if (workspaces !== null) {
    const only = `${who} may use only workspace ${workspaces.join(", ")}`;
    if (need.spans === true)
      return `this reaches every workspace, and ${only}. Name one with --workspace, or read them all with home_hosted_api GET /api/state. ${ask}`;
    if (need.workspace !== void 0) {
      const target = need.workspace === "" ? defaultWorkspace2 : need.workspace;
      if (!workspaces.includes(target))
        return `this acts on workspace ${target}, and ${only}. ${ask}`;
    }
  }
  if (servers !== null && need.scope === "lifecycle") {
    const only = `${who} may start, stop, restart or deploy ${servers.length === 0 ? "no server" : `only ${servers.join(", ")}`}`;
    if (need.spans === true)
      return `this stops every server, and ${only}. ${ask}`;
    if (need.server !== void 0 && !servers.includes(need.server))
      return `${only}. ${ask}`;
  }
  return null;
}
function narrowStatus(document, limits) {
  if (!limits.known || limits.workspaces === null || !isRecord(document))
    return document;
  const allowed = limits.workspaces;
  const kept = Object.entries(document).map(([key, value]) => [key, Array.isArray(value) ? value.filter((row) => !isRecord(row) || typeof row.workspaceId !== "string" || allowed.includes(row.workspaceId)) : value]);
  return { ...Object.fromEntries(kept), limitedToWorkspaces: allowed };
}

// src/util/args.ts
function flagValue(args, name2) {
  const end = args.indexOf("--");
  const words = end === -1 ? args : args.slice(0, end);
  for (let index = 0; index < words.length; index++) {
    const word = words[index];
    if (word === name2)
      return words[index + 1];
    if (word.startsWith(`${name2}=`))
      return word.slice(name2.length + 1);
  }
  return void 0;
}
function peelDirFlags(args) {
  const rest = [];
  let home;
  for (let index = 0; index < args.length; index++) {
    const word = args[index];
    const name2 = word.split("=", 1)[0];
    if (name2 !== "--home" && name2 !== "--project") {
      rest.push(word);
      continue;
    }
    if (rest.includes("--"))
      return { rest, problem: `some home-hosted releases take a ${name2} after \`--\` as their own, and would act on another panel` };
    const value = word === name2 ? args[++index] : word.slice(name2.length + 1);
    if (value === void 0 || value.length === 0 || value.startsWith("-"))
      return { rest, problem: `${name2} needs a directory` };
    if (name2 === "--home")
      home = value;
  }
  return { rest, home };
}

// src/tools.ts
function sandboxMode(ctx, exec) {
  const policy = ctx.get("sandboxPolicy");
  if (policy?.resolve === void 0)
    return null;
  const session = exec?.agent?.session;
  try {
    return policy.resolve({ ...session === void 0 ? {} : { session } })?.mode ?? null;
  } catch {
    return null;
  }
}
var VALUE_FLAGS = /* @__PURE__ */ new Set(["--home", "--project", "--workspace", "-w", "--lines", "--search", "--stream", "--since", "--events", "--port", "-p", "--host", "--servers", "--token", "--cwd", "--target", "--dir", "--scope", "--secret-env", "--id", "--env", "--name", "--run", "--password", "--include", "--exclude", "--from", "--label", "--asset", "--repo", "--tag", "--file", "--mechanism", "--set", "--unset", "--patch", "--schedule"]);
var BOOLEAN_FLAGS = /* @__PURE__ */ new Set(["--json", "--yes", "-y", "--all", "--timestamps"]);
function positionals(args) {
  return pairWords(args).words;
}
function pairWords(args) {
  const out = [];
  let workspace;
  for (let index = 0; index < args.length; index++) {
    const word = args[index];
    if (word === "--")
      return { words: [...out, ...args.slice(index + 1)], workspace };
    if (word.startsWith("-") && word !== "-") {
      if (word === "-w" || word === "--workspace")
        workspace = args[index + 1];
      else if (word.startsWith("--workspace="))
        workspace = word.slice("--workspace=".length);
      if (VALUE_FLAGS.has(word))
        index++;
      continue;
    }
    out.push(word);
  }
  return { words: out, workspace };
}
var ID_COMMANDS = /* @__PURE__ */ new Set(["start", "stop", "restart", "free-port", "deploy", "show", "edit", "rm", "logs", "job", "secret"]);
function entryRef(word) {
  const parts = word.trim().split("/").map((part) => part.trim());
  if (parts.length > 2 || parts.some((part) => part === "" || part === "." || part === ".." || part.includes("\\")))
    return null;
  return parts.length === 1 ? { id: parts[0] } : { workspace: parts[0], id: parts[1] };
}
var SUBCOMMAND_GROUPS = /* @__PURE__ */ new Set(["job", "workspace", "secret", "backup", "skills", "account", "token", "service"]);
var HARNESS_WARNING = (id) => `"${id}" is the dsh harness running this session: stopping or restarting it ends the session`;
function onlyInforms(command, flags) {
  return command === "help" || command === "version" || flags.some((word) => ["--help", "-h", "--version", "-v"].includes(word));
}
function planCli(args, facts) {
  const refuse = (reason) => ({ verdict: { kind: "refuse", reason } });
  const { rest, home, problem: problem4 } = peelDirFlags(args);
  if (problem4 !== void 0)
    return refuse(`${problem4}. For a server whose own arguments need it, use home_hosted_api with POST /api/servers`);
  if (rest.length === 0)
    return refuse('args is empty \u2014 e.g. ["ls"], ["status"], ["start", "web"]');
  const named = positionals(rest);
  const [command, second] = named;
  const separator = rest.indexOf("--");
  const flags = separator < 0 ? rest : rest.slice(0, separator);
  const has = (flag) => flags.includes(flag);
  if (rest[0].startsWith("-") && !["--help", "-h", "--version", "-v"].includes(rest[0]))
    return refuse('put the command first, e.g. ["ls", "--json"]');
  if (command === void 0 || onlyInforms(command, flags))
    return { verdict: { kind: "read" } };
  if (SUBCOMMAND_GROUPS.has(command) && rest.slice(1).some((word) => word === "-" || !word.startsWith("-")) && (second === void 0 || second === "-" || second !== rest[1]))
    return refuse(`put the subcommand right after "${command}"`);
  if (has("-f") || flags.some((word) => /^--follow(?:=|$)/.test(word)))
    return refuse("--follow never ends; read the latest lines with --lines <n> and call again");
  const misread = flags.find((word, at) => /^-[^-]./.test(word) || /^--no-.*=/.test(word) || word.startsWith("--no-") && VALUE_FLAGS.has(flags[at - 1] ?? ""));
  if (misread !== void 0)
    return refuse(`write "${misread}" another way: long flags take two dashes, short ones stand alone, a value starting with "-" goes in --flag=value, and --no-\u2026 takes no value`);
  if (separator > 0 && VALUE_FLAGS.has(rest[separator - 1]))
    return refuse(`"${rest[separator - 1]}" would take the "--" after it as its value`);
  const standsAlone = (at) => {
    const before = flags[at - 1] ?? "";
    return separator < 0 && (!before.startsWith("-") || before.includes("=") || BOOLEAN_FLAGS.has(before));
  };
  const workspaceAt = flags.findIndex((word) => word === "-w" || word === "--workspace" || word.startsWith("--workspace="));
  const workspace = workspaceAt < 0 ? void 0 : flagValue(flags.slice(workspaceAt), flags[workspaceAt].split("=", 1)[0]) ?? "";
  if (flags.some((word, at) => at !== workspaceAt && /^(?:--(?:no-)?w(?:orkspace)?(?:=|$)|-w$)/.test(word)) || workspace !== void 0 && command !== "account" && command !== "token" && !/^[^\s-]\S*$/.test(workspace))
    return refuse("name one workspace, once, as --workspace <id>");
  const idWord = ID_COMMANDS.has(command) ? named[SUBCOMMAND_GROUPS.has(command) ? 2 : 1] : void 0;
  const target = idWord === void 0 ? null : entryRef(idWord);
  if (idWord !== void 0 && target === null)
    return refuse(idWord.trim() === "" ? `the id after "${command}" is blank` : `${JSON.stringify(idWord)} is not an id: give <id> with --workspace <id>`);
  if (target?.workspace !== void 0 && workspace !== void 0 && target.workspace !== workspace)
    return refuse(`"${idWord}" and --workspace ${workspace} name different workspaces`);
  const dryRunWords = flags.filter((word) => /^--?(?:no-)?dry-?run/i.test(word));
  const dryRun = dryRunWords.length === 1 && dryRunWords[0] === "--dry-run" && standsAlone(flags.indexOf("--dry-run"));
  const foreign = home === void 0 || path21.resolve(home) === path21.resolve(facts.home) ? null : home;
  const elsewhere = workspace !== void 0 && workspace !== "default" && standsAlone(workspaceAt);
  const isHarness = (value) => {
    const ref = entryRef(value);
    return ref?.id === facts.entryId && (ref.workspace === void 0 ? !elsewhere : ref.workspace === "default");
  };
  const harness = rest.slice(1).some((word) => isHarness(word) || isHarness(word.slice(word.indexOf("=") + 1)));
  const change = (kind, always) => {
    const reason = foreign === null ? always : `it changes another panel (${foreign}), not the one this plugin manages`;
    return { verdict: reason === void 0 ? { kind } : { kind, always: reason } };
  };
  const read = { verdict: { kind: "read" } };
  const wholePanel = command === "up" || command === "down" || command === "restart" && second === void 0 && !harness;
  const extra = rest.slice(1).find((word) => word !== "--json" && !(command === "up" && word === "--foreground"));
  if (wholePanel && foreign === null && extra !== void 0)
    return refuse(`"${command}" takes nothing else here, and "${extra}" would be ignored: call ["${command}"], or ask the user to run it in their own terminal`);
  switch (command) {
    case "status":
    case "ls":
    case "usage":
    case "logs":
      return read;
    case "up":
      if (has("--foreground"))
        return { verdict: { kind: "refuse", reason: 'up --foreground never returns; plain ["up"] starts the panel' } };
      return foreign === null ? { verdict: { kind: "lifecycle" }, panel: "start" } : change("lifecycle");
    case "down":
      return foreign === null ? { verdict: { kind: "lifecycle", always: "it stops the panel and its non-persistent servers" }, panel: "stop" } : change("lifecycle", "it stops a whole panel");
    case "restart":
      if (second === void 0 && harness)
        return refuse('put the server id right after "restart"');
      if (second === void 0) {
        return foreign === null ? { verdict: { kind: "lifecycle", always: "it restarts the whole panel" }, panel: "restart" } : change("lifecycle", "it restarts a whole panel");
      }
      return change("lifecycle", harness ? HARNESS_WARNING(facts.entryId) : void 0);
    case "start":
      return change("lifecycle", harness && flags.some((word) => /^--free-?port/i.test(word)) ? HARNESS_WARNING(facts.entryId) : void 0);
    case "stop":
    case "free-port":
    case "deploy":
      return change("lifecycle", harness ? HARNESS_WARNING(facts.entryId) : void 0);
    case "job":
      if (second === "ls" || second === "runs" || second === "log" || second === "edit" && dryRun)
        return read;
      return change(second === "run" || second === "stop" ? "lifecycle" : "config", second === "rm" ? "it removes the job" : void 0);
    case "show":
      return read;
    case "add":
      return change("config");
    case "edit":
      if (dryRun)
        return read;
      return change("config", harness ? `"${facts.entryId}" is the dsh harness running this session: a change to it applies when it restarts, which ends the session` : void 0);
    case "rm":
      if (second === void 0)
        return { verdict: { kind: "refuse", reason: 'rm needs a server id: ["rm", "<id>", "--yes"]' } };
      if (harness)
        return { verdict: { kind: "refuse", reason: `"${facts.entryId}" is the dsh harness running this session; it is not removed from here` } };
      return change("config", "it stops the server and removes its declaration");
    case "workspace":
      if (second === "ls" || second === void 0)
        return read;
      return change("config", second === "rm" ? "it stops every server in the workspace and deletes its config, secrets and logs" : void 0);
    case "import":
      if (flags.some((word) => /^--?allow-?js/i.test(word)))
        return refuse("--allow-js runs the file as code outside the sandbox: ask the user to run this import in their own terminal");
      return dryRun ? read : change("config");
    case "migrate":
      return dryRun ? read : change("config");
    case "secret":
      if (second === "ls")
        return read;
      if (second === "set" && !has("--stdin"))
        return { verdict: { kind: "refuse", reason: "secret set prompts for the value: pass --stdin and give the value as `stdin`, or ask the user to run it themselves" } };
      return change("config");
    case "backup":
      return second === "list" || second === void 0 ? read : change("maintenance", second === "restore" ? "a restore overwrites the panel's state" : void 0);
    case "skills":
      return second === "status" || second === "export" && rest[2] === "-" ? read : change("maintenance");
    case "account":
    case "token":
      if (command === "account" && second === "shared") {
        return rest.slice(2).every((word) => word === "--json") ? read : refuse(`only the user sets up or replaces the shared agent account. Ask them to select "Set up shared account" on the plugin's Panel page, or to run this command in their own terminal`);
      }
      if (rest.slice(2).some((word) => word.trim() === "agents") && second !== "ls")
        return refuse("only the user changes the shared agent account: ask them to do it under Global settings \u2192 Accounts, or in their own terminal");
      return second === "ls" ? read : change("maintenance");
    case "ui-switch":
    case "ui-update":
    case "ui-revert":
    case "setup-temp":
      return change("maintenance");
    case "service":
      return second === "status" || second === void 0 ? read : { verdict: { kind: "refuse", reason: "the panel's boot entry belongs to this plugin: change it in the plugin's Boot settings" } };
    case "mcp":
      return { verdict: { kind: "refuse", reason: "mcp is a stdio server for another client; this tool already is the bridge" } };
    case "init":
      return { verdict: { kind: "refuse", reason: "init scaffolds a project in the current directory; run it in a shell inside that project" } };
    default:
      return { verdict: { kind: "refuse", reason: `"${command}" is not a home-hosted command; ["--help"] lists them` } };
  }
}
function cliNeed(args, reads) {
  const { rest } = peelDirFlags(args);
  const { words, workspace: flag } = pairWords(rest);
  const [command, second] = words;
  const separator = rest.indexOf("--");
  const flags = separator < 0 ? rest : rest.slice(0, separator);
  if (command === void 0 || onlyInforms(command, flags))
    return null;
  const idWord = ID_COMMANDS.has(command) ? words[SUBCOMMAND_GROUPS.has(command) ? 2 : 1] : void 0;
  const target = idWord === void 0 ? null : entryRef(idWord);
  const workspace = target?.workspace ?? flag ?? "";
  const change = reads ? "read" : "config";
  switch (command) {
    case "status":
      return { scope: "read", reads };
    case "ls":
      return flags.some((word) => /^--(?:all|port)(?:=|$)/.test(word)) ? { scope: "read", reads, spans: true } : { scope: "read", reads, workspace };
    case "usage":
      return { scope: "read", reads, spans: true };
    case "logs":
      return target === null ? { scope: "logs", reads, spans: true } : { scope: "logs", reads, workspace };
    case "show":
      return { scope: "read", reads, workspace };
    case "up":
      return { scope: "lifecycle", reads, startsPanel: true };
    case "down":
      return { scope: "lifecycle", reads, spans: true };
    case "start":
    case "stop":
    case "restart":
    case "deploy":
      return target === null ? { scope: "lifecycle", reads, spans: true } : { scope: "lifecycle", reads, workspace, server: target.id };
    case "free-port":
      return { scope: "lifecycle", reads, workspace };
    case "job":
      return { scope: second === "log" ? "logs" : second === "run" || second === "stop" ? "lifecycle" : change, reads, workspace };
    case "add":
    case "edit":
    case "rm":
    case "import":
    case "secret":
      return { scope: change, reads, workspace };
    case "migrate":
      return { scope: change, reads, spans: true };
    case "workspace":
      if (second === "ls" || second === void 0)
        return { scope: "read", reads, spans: true };
      return second === "add" ? { scope: "config", reads } : { scope: "config", reads, workspace: words[2]?.trim() ?? "" };
    case "backup":
      return { scope: second === "restore" ? "admin" : change, reads, spans: true };
    case "skills":
    case "setup-temp":
      return { scope: change, reads };
    case "service":
      return { scope: "read", reads };
    case "account":
      return { scope: second === "shared" ? "read" : "admin", reads };
    default:
      return { scope: "admin", reads };
  }
}
var NOT_JSON = [/^\/api\/events$/, /^\/api\/servers\/[^/]+\/stream$/, /^\/api\/metrics$/, /\/download$/];
var LIFECYCLE_API = [
  /^\/api\/servers\/[^/]+\/(?:start|stop|restart|free-port|deploy|clear-logs)$/,
  /^\/api\/servers\/(?:start-all|stop-all)$/,
  /^\/api\/servers\/orphans\/[^/]+\/stop$/,
  /^\/api\/jobs\/[^/]+\/(?:run|stop)$/,
  /^\/api\/logs\/[^/]+$/
];
var CONFIG_API = [/^\/api\/servers(?:\/|$)/, /^\/api\/jobs(?:\/|$)/, /^\/api\/workspaces(?:\/|$)/, /^\/api\/settings\/workspace$/, /^\/api\/ddns(?:\/|$)/, /^\/api\/notifications(?:\/|$)/];
function planApi(method, apiPath, facts) {
  const verb = method.toUpperCase();
  if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(verb))
    return { kind: "refuse", reason: "method must be GET, POST, PUT, PATCH or DELETE" };
  if (!apiPath.startsWith("/api/") || /[\\#\r\n\t]/.test(apiPath))
    return { kind: "refuse", reason: "Use a panel-relative /api/ path with an optional query." };
  const url = new URL(apiPath, "http://panel");
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return { kind: "refuse", reason: "Invalid path encoding." };
  }
  if (!pathname.startsWith("/api/") || url.searchParams.getAll("workspace").length > 1)
    return { kind: "refuse", reason: "Choose one workspace and a route under /api/." };
  if (pathname === "/api/mcp")
    return { kind: "refuse", reason: "/api/mcp is for MCP clients; call the route a tool would call instead" };
  if (verb === "GET")
    return NOT_JSON.some((pattern) => pattern.test(pathname)) ? { kind: "refuse", reason: "this route answers a stream or a file, not JSON" } : { kind: "read" };
  const workspace = url.searchParams.get("workspace");
  const harnessPath = new RegExp(`^/api/servers/${facts.entryId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:/|$)`);
  const harness = harnessPath.test(pathname) && (workspace === null || workspace === "" || workspace === "default");
  if (harness && verb === "DELETE")
    return { kind: "refuse", reason: `"${facts.entryId}" is the dsh harness running this session; it is not removed from here` };
  const always = harness ? HARNESS_WARNING(facts.entryId) : verb === "DELETE" && /^\/api\/(servers|jobs|workspaces)\/[^/]+\/?$/.test(pathname) ? "it removes a server, job or workspace" : pathname === "/api/backups/restore" && url.searchParams.getAll("confirm").some((value) => value !== "false" && value !== "0") ? "a restore overwrites the panel state" : pathname === "/api/servers/stop-all" && (workspace === null || workspace === "" || workspace === "default") ? HARNESS_WARNING(facts.entryId) : void 0;
  const kind = LIFECYCLE_API.some((pattern) => pattern.test(pathname)) && verb === (pathname.startsWith("/api/logs/") ? "DELETE" : "POST") ? "lifecycle" : CONFIG_API.some((pattern) => pattern.test(pathname)) ? "config" : "maintenance";
  return always === void 0 ? { kind } : { kind, always };
}
function redactSecrets(text) {
  return text.replace(/\bhh_[\w-]{12,}/g, "hh_\u2026(withheld)");
}
var MAX_OUTPUT = 12e3;
function tail(text, max = MAX_OUTPUT) {
  return text.length <= max ? text : `\u2026(${text.length - max} earlier characters cut)
${text.slice(-max)}`;
}
function compact(value) {
  return redactSecrets(JSON.stringify(value, (_key, part) => typeof part === "string" ? redactSecrets(part) : part) ?? "null");
}
function fitJson(value, max = MAX_OUTPUT) {
  const text = compact(value);
  if (text.length <= max)
    return text;
  if (isRecord(value) && Array.isArray(value.lines)) {
    const lines = value.lines;
    const envelope = compact({ ...value, lines: [], earlierLinesCut: lines.length }).length;
    let from = lines.length;
    for (let size = envelope; from > 0; from--) {
      size += compact(lines[from - 1]).length + 1;
      if (size > max)
        break;
    }
    if (from < lines.length)
      return compact({ ...value, lines: lines.slice(from), earlierLinesCut: from });
  }
  return `(cut: the first ${max} of ${text.length} characters, so this JSON is incomplete; ask for less, such as one workspace or one id)
${text.slice(0, max)}`;
}
function cliOutput(result, json, view) {
  const join = (...parts) => parts.filter((part) => part.length > 0).join("\n");
  const notes = redactSecrets(join(result.stderr.trimEnd(), result.error ?? ""));
  if (json) {
    try {
      const document = JSON.parse(result.stdout);
      const said = tail(notes, 2e3);
      return join(fitJson(view(document), MAX_OUTPUT - said.length), said);
    } catch {
    }
  }
  return tail(join(redactSecrets(result.stdout.trimEnd()), notes));
}
function redactForAgent(result) {
  if (result === null || typeof result !== "object")
    return result;
  const panel = result.panel;
  if (panel === null || typeof panel !== "object")
    return result;
  const view = panel.firstRunPassword;
  if (view === void 0 || view === null)
    return result;
  const { password: _withheld, ...rest } = view;
  return { ...result, panel: { ...panel, firstRunPassword: rest } };
}
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
var TOOL_DESCRIPTIONS = {
  cli: 'Manage servers and jobs through the host, within what the shared agent account may do. Pass command words. Start with ["status"]: always JSON, and on current releases its `entries` list every service in every workspace with what is wrong. Then ["show","web"], ["logs","web","--lines","100"]; ["ls"] covers one workspace, ["ls","--all"] every one. Use the panel skill for command syntax. To hand over the current dsh session, use Manage dsh \u2192 Restart dsh in Settings.',
  api: "Call the managed panel with this machine's shared agent account. Read /api/meta first. For settings, DNS and reverse proxy changes, verify the result and check applyError."
};
var TOOL_PARAMETERS = {
  cli: {
    args: { type: "array", items: { type: "string" }, required: true, description: "The command words, one per item; --home is added for the managed panel" },
    stdin: { type: "string", description: `Text for the command's stdin, e.g. a secret value with ["secret","set","<id>","NAME","--stdin"]` }
  },
  api: {
    method: { type: "string", enum: ["GET", "POST", "PUT", "PATCH", "DELETE"], required: true, description: "HTTP method" },
    path: { type: "string", required: true, description: "/api/\u2026 with its query, e.g. /api/servers?workspace=default" },
    // An open object, never `type: 'json'`: a json node projects to a schema with no type at all.
    body: { type: "object", additionalProperties: true, description: "JSON body for POST/PUT/PATCH" }
  }
};
function toolNameFor(name2) {
  return `home_hosted_${name2}`;
}
async function permission(ctx, exec, settings, toolName, verdict, what) {
  if (verdict.kind === "read" || verdict.kind === "refuse")
    return null;
  const autoApproved = verdict.always === void 0 && settings.get().agentTools.autoApprove.includes(verdict.kind);
  const mode = sandboxMode(ctx, exec);
  if (autoApproved || mode === "danger-full-access")
    return null;
  const remedy = "Set the session to Full access (danger-full-access), auto-approve this kind of change in the plugin's settings, or use a session where approvals can be answered.";
  const approval = ctx.get("approval");
  if (approval?.request === void 0)
    return `refused: this session runs in ${mode ?? "an unknown"} sandbox and has no approval service. ${remedy}`;
  const reason = `home-hosted ${verdict.kind} change: ${what}${verdict.always === void 0 ? "" : ` \u2014 ${verdict.always}`}`;
  const outcome = await approval.request({ agent: exec?.agent, toolName, reason });
  return outcome === "allowed-once" ? null : `refused: approval answered "${outcome}". ${remedy}`;
}
async function runCliTool(ctx, exec, service, settings, input) {
  const args = input.args;
  if (!Array.isArray(args) || args.some((word) => typeof word !== "string") || args.length > 64)
    return 'failed: args must be an array of at most 64 strings, e.g. ["ls"]';
  const stdin = typeof input.stdin === "string" ? input.stdin : void 0;
  const facts = { home: service.panelHome(), entryId: service.harnessEntryId() };
  const plan = planCli(args, facts);
  if (plan.verdict.kind === "refuse")
    return `refused: ${plan.verdict.reason}`;
  const need = cliNeed(args, plan.verdict.kind === "read");
  const { limits, defaultWorkspace: defaultWorkspace2 } = service.agentLimits(peelDirFlags(args).home);
  if (need === null && plan.verdict.kind !== "read")
    return "refused: this call could not be checked against the account's limits";
  const beyond = need === null ? null : limitRefusal(need, limits, defaultWorkspace2);
  if (beyond !== null)
    return `refused: ${beyond}`;
  const denied = await permission(ctx, exec, settings, toolNameFor("cli"), plan.verdict, JSON.stringify(args));
  if (denied !== null)
    return denied;
  try {
    if (plan.panel !== void 0) {
      if (plan.panel !== "start") {
        const stopped = await service.call("panel.stop", {});
        if (!isRecord(stopped) || stopped.ok !== true)
          return redactSecrets(JSON.stringify(stopped ?? { ok: false, detail: "No stop result" }));
        if (plan.panel === "stop")
          return redactSecrets(JSON.stringify(stopped));
      }
      const result2 = await service.startPanelNow();
      return redactSecrets(JSON.stringify(redactForAgent(result2)));
    }
    const words = args;
    const { rest, home } = peelDirFlags(words);
    const status = rest[0] === "status";
    const safeArgs = status ? [...home === void 0 ? [] : ["--home", home], "status", "--json"] : words;
    const result = await service.runCli(safeArgs, stdin);
    const separator = rest.indexOf("--");
    const json = status || (separator < 0 ? rest : rest.slice(0, separator)).includes("--json");
    const ended = result.timedOut ? "timed out" : `exit ${String(result.code)}`;
    return `${ended}
${cliOutput(result, json, (document) => status ? narrowStatus(document, limits) : document)}`.trimEnd();
  } catch (error) {
    return `failed: ${redactSecrets(messageOf(error))}`;
  }
}
async function runApiTool(ctx, exec, service, settings, input) {
  const method = typeof input.method === "string" ? input.method.toUpperCase() : "";
  const apiPath = typeof input.path === "string" ? input.path.trim() : "";
  const verdict = planApi(method, apiPath, { home: service.panelHome(), entryId: service.harnessEntryId() });
  if (verdict.kind === "refuse")
    return `refused: ${verdict.reason}`;
  const denied = await permission(ctx, exec, settings, toolNameFor("api"), verdict, `${method} ${apiPath}`);
  if (denied !== null)
    return denied;
  try {
    return fitJson(redactForAgent(await service.apiRequest(method, apiPath, input.body)));
  } catch (error) {
    return `failed: ${redactSecrets(messageOf(error))}`;
  }
}
function registerOne(ctx, service, settings, name2) {
  return ctx.tools.register(defineTool({
    name: toolNameFor(name2),
    description: TOOL_DESCRIPTIONS[name2],
    parameters: TOOL_PARAMETERS[name2],
    output: {
      schema: { type: "string" },
      render: (_args, value) => [{ type: "text", text: value }]
    },
    async execute(args, exec) {
      const input = args ?? {};
      return name2 === "cli" ? await runCliTool(ctx, exec, service, settings, input) : await runApiTool(ctx, exec, service, settings, input);
    }
  }));
}
function registerAgentTools(ctx, service, settings) {
  ctx.inject(["tools"], (scoped) => {
    const disposers = [];
    const sync = () => {
      while (disposers.length > 0)
        disposers.pop()?.();
      if (!settings.get().agentTools.enabled)
        return;
      for (const name2 of AGENT_TOOL_NAMES) {
        try {
          disposers.push(registerOne(scoped, service, settings, name2));
        } catch {
        }
      }
    };
    scoped.effect(() => {
      sync();
      const off = settings.onChange(sync);
      return () => {
        off();
        while (disposers.length > 0)
          disposers.pop()?.();
      };
    }, "dsh-home-hosted: agent tools");
  });
}

// src/util/suggest.ts
function editDistance(left, right) {
  if (left === right)
    return 0;
  if (left.length === 0 || right.length === 0)
    return Math.max(left.length, right.length);
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row, ...Array.from({ length: right.length }, () => 0)];
    for (let column = 1; column <= right.length; column += 1) {
      const substitution = (previous[column - 1] ?? 0) + (left[row - 1] === right[column - 1] ? 0 : 1);
      current[column] = Math.min((previous[column] ?? 0) + 1, (current[column - 1] ?? 0) + 1, substitution);
    }
    previous = current;
  }
  return previous[right.length] ?? 0;
}
function withinRange(distance, candidate, given) {
  const shorter = Math.min(candidate.length, given.length);
  if (distance > 2)
    return false;
  if (shorter <= 3)
    return distance <= 1;
  return distance <= Math.floor(shorter / 3);
}
function suggestName(given, valid) {
  const needle = given.trim().toLowerCase();
  if (needle.length === 0)
    return null;
  if (valid.some((name2) => name2.toLowerCase() === needle))
    return null;
  let best = null;
  for (const name2 of valid) {
    const lower = name2.toLowerCase();
    const distance = editDistance(needle, lower);
    if (!withinRange(distance, lower, needle))
      continue;
    if (best === null || distance < best.distance)
      best = { name: name2, distance };
  }
  return best?.name ?? null;
}

// src/service.ts
var ENTRY_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;
var TOKEN_PROBE_TIMEOUT_MS = 3e3;
var CONSOLE_DEFAULT_LINES = 50;
var CONSOLE_MAX_LINES = 5e3;
var ENTRY_RECOVERY_INTERVAL_MS = 3e4;
var INSTANCES_CACHE_MS = 1e4;
var PANEL_CONTROL_WAIT_MS = 2e4;
var PANEL_STOP_WAIT_MS = 5e3;
var PANEL_CONTROL_POLL_MS = 250;
var PANEL_CONTROL_STEP_TIMEOUT_MS = 18e4;
function pluginRoot() {
  try {
    return path22.dirname(path22.dirname(fileURLToPath(import.meta.url)));
  } catch {
    return null;
  }
}
var HomeHostedError = class extends Error {
  constructor(message2, code) {
    super(message2);
    this.code = code;
    this.name = "HomeHostedError";
  }
  code;
};
function foreignView(entry, workspace) {
  return { id: entry.id, workspace, status: "unknown", pid: null, url: null, config: entry };
}
function samePanel(a, b) {
  return a.url === b.url && a.pid === b.pid && a.startedAt === b.startedAt;
}
var HomeHostedService = class extends Service {
  constructor(ctx, options) {
    super(ctx, "homeHosted");
    this.options = options;
    this.snapshotsFile = path22.join(options.stateDir, "snapshots.json");
  }
  options;
  clientCache = null;
  /** The last token this service proved against a panel, so a poll does not re-probe it. */
  refusals = /* @__PURE__ */ new Map();
  tokenProof = null;
  tokenDetail = "";
  /** When a missing managed entry was last put back, so a poll cannot become a write loop. */
  entryRecoveryAt = 0;
  /** When a managed row was last re-pointed at the pinned dsh, for the same reason. */
  commandRepairAt = 0;
  /** The last panel inventory, so a model-step assembly never reads the disk. */
  instanceCache = null;
  /**
   * Set when the person stops the panel in this session.
   *
   * Startup-with-dsh must not resurrect a panel somebody deliberately stopped: a panel that
   * comes back by itself after Stop is exactly what makes an automatic behaviour untrustworthy,
   * and the fix is not a shorter delay but remembering the intent. Deliberately in memory only —
   * a fresh dsh start is a fresh decision.
   */
  panelStoppedByUser = false;
  /** What the last automatic start did, for the page to report without re-running it. */
  startupStartDetail = null;
  snapshotsFile;
  projectDir() {
    return this.options.projectDir ?? process12.cwd();
  }
  /**
   * The workspace this plugin manages. Fixed to the panel's own default: one
   * workspace is what its intent (reconcile, the harness entry, snapshots) is
   * about, and a setting for it bought nothing but a way to write into the wrong
   * one. Every other workspace is still reachable per call.
   */
  managedWorkspace() {
    return DEFAULT_WORKSPACE;
  }
  async resolveDsh(dshHome2, projectDir = this.projectDir()) {
    return await (this.options.resolveDsh ?? ((options) => resolveDshLaunch(options)))({
      dshHome: dshHome2,
      stateDir: this.options.stateDir,
      projectDir
    });
  }
  // -------------------------------------------------------------------------
  // Panels on this machine
  // -------------------------------------------------------------------------
  /**
   * The panel inventory, cached for a short while: the page polls status and
   * the prompt provider reads it at every assembly. `refresh` (or an expired
   * cache) re-reads the disk.
   */
  async instances(refresh = false) {
    if (refresh || this.instanceCache === null || Date.now() - this.instanceCache.at >= INSTANCES_CACHE_MS)
      return this.measureInstances();
    return this.instanceCache.list;
  }
  /**
   * The inventory for a caller that cannot await — a prompt provider runs
   * synchronously before a model step. Discovery is synchronous too, so this
   * re-measures a stale cache in place and never blocks the step.
   */
  instancesNow() {
    if (this.instanceCache !== null && Date.now() - this.instanceCache.at < INSTANCES_CACHE_MS)
      return this.instanceCache.list;
    return this.measureInstances();
  }
  measureInstances() {
    const now = Date.now();
    try {
      this.instanceCache = {
        at: now,
        list: discoverInstances({
          managedHome: this.options.home,
          extraRoots: this.options.instanceRoots,
          envHome: this.options.envHome === void 0 ? process12.env.HHOSTED_HOME ?? null : this.options.envHome,
          homeDir: this.options.homeDir,
          hostingEntryId: this.selfEntryId()
        })
      };
    } catch {
      this.instanceCache = { at: now, list: [] };
    }
    return this.instanceCache.list;
  }
  /** The inventory as last measured, without touching the disk. */
  instancesSnapshot() {
    return this.instanceCache?.list ?? [];
  }
  // -------------------------------------------------------------------------
  // Acting on another panel
  // -------------------------------------------------------------------------
  /**
   * The state root a call targets: the managed one unless it names another panel
   * discovery reported. A caller-supplied path is never acted on directly, so a
   * stray string cannot become a way to write anywhere on the disk.
   */
  async targetHome(requested) {
    if (requested === void 0 || requested === null || requested === "")
      return { home: this.options.home, foreign: false };
    if (typeof requested !== "string")
      throw new HomeHostedError("a panel target must be a state root path", "INSTANCE_INVALID");
    if (requested.trim().length === 0)
      return { home: this.options.home, foreign: false };
    const home = canonicalPath(requested);
    if (home === canonicalPath(this.options.home))
      return { home: this.options.home, foreign: false };
    const instances = await this.instances();
    if (!instances.some((instance) => instance.home === home && !instance.managed))
      throw new HomeHostedError(`"${requested}" is not a home-hosted panel this machine reports`, "INSTANCE_UNKNOWN");
    return { home, foreign: true };
  }
  /**
   * How a call reaches another panel. `via` names it; without one the endpoint's
   * least invasive mechanism is used, which is the order the shared list keeps.
   */
  mechanismFor(endpoint, requested) {
    const allowed = FOREIGN_MECHANISMS[endpoint];
    if (allowed === void 0)
      throw new HomeHostedError(`"${endpoint}" cannot be aimed at another panel`, "INSTANCE_UNSUPPORTED");
    if (requested === void 0 || requested === null)
      return allowed[0];
    if (typeof requested === "string" && allowed.includes(requested))
      return requested;
    throw new HomeHostedError(
      `"${String(requested)}" is not a way to reach another panel for ${endpoint}; use one of ${allowed.join(", ")}`,
      "MECHANISM_UNSUPPORTED"
    );
  }
  /**
   * The first credential held for a panel that it accepts. It never makes one: a poll reaches this.
   * `probe` is what the panel said when none was accepted, or `null` when none is held.
   */
  async acceptedToken(home, runtime, slot, timeoutMs = 5e3) {
    rememberShared(home, this.options.stateDir);
    const held = heldTokens(home, this.options.stateDir, slot);
    if (held.length === 0)
      return { token: null, probe: null };
    if (!await answersForHome(home, runtime))
      return { token: null, probe: "unreachable" };
    let refused = false;
    let probe = null;
    for (const token of held) {
      const proven = this.tokenProven(runtime, token);
      const answer2 = proven ? "ok" : this.tokenRefused(home, runtime, token) ? "refused" : await probeToken(credentialOrigin(runtime), token, timeoutMs);
      if (answer2 === "ok") {
        if (refused)
          forgetStoredToken(this.options.stateDir, slot);
        if (!proven)
          this.proveToken(runtime, token);
        return { token, probe: answer2 };
      }
      if (answer2 === "refused") {
        refused = true;
        this.refuseToken(home, runtime, token);
      }
      probe = probe === "unreachable" ? probe : answer2;
    }
    return { token: null, probe };
  }
  /** A client that reports a refusal back, so the proof and the cached client go with it. */
  clientFor(home, runtime, token, options = {}) {
    return new PanelClient({
      baseUrl: credentialOrigin(runtime),
      token,
      ...options,
      onRefused: () => this.refuseToken(home, runtime, token)
    });
  }
  /** An automatic read uses a credential already held for that panel, and never makes one. */
  async storedForeignClient(home) {
    const runtime = readRuntime(home);
    if (!runtime?.url)
      return null;
    const slot = tokenSlot(home);
    const held = heldTokens(home, this.options.stateDir, slot);
    const only = held.length === 1 && !this.tokenRefused(home, runtime, held[0]) && await answersForHome(home, runtime) ? held[0] : null;
    const token = held.length > 1 ? (await this.acceptedToken(home, runtime, slot)).token : only;
    return token === null ? null : this.clientFor(home, runtime, token, { timeoutMs: 5e3 });
  }
  /**
   * A client for another panel, because the caller chose its API: that panel's shared account, created
   * when there is none. One that exists with a secret nobody here holds is left alone, since replacing
   * it would cut off whatever does.
   */
  async foreignClient(home) {
    const runtime = readRuntime(home);
    if (runtime === null || runtime.url.length === 0 || !await answersForHome(home, runtime))
      throw new HomeHostedError(`no panel is running at ${home}, so its API cannot be used`, "PANEL_UNAVAILABLE");
    const accepted = await this.acceptedToken(home, runtime, tokenSlot(home));
    if (accepted.probe === "unreachable")
      throw new HomeHostedError(`the panel at ${home} did not say whether it accepts this credential`, "PANEL_UNAVAILABLE");
    let { token } = accepted;
    if (token === null) {
      const shared = await this.setUpShared(home, false);
      if (shared.token === null)
        throw new HomeHostedError(shared.detail, "TOKEN_UNAVAILABLE");
      if (this.tokenRefused(home, runtime, shared.token))
        throw new HomeHostedError(`the panel at ${home} refuses its shared account's credential; try again in a few minutes`, "TOKEN_UNAVAILABLE");
      token = shared.token;
    }
    return this.clientFor(home, runtime, token, { workspace: this.managedWorkspace() });
  }
  /**
   * Another panel's own entries. Its managed workspace is not knowable from here,
   * so its default one is read and written.
   */
  readForeignConfig(home, workspace = defaultWorkspace(home)) {
    const read = readConfig(home, workspace);
    if (read.error !== null || read.raw === null)
      throw new HomeHostedError(read.error ?? `no servers config in ${home}`, "CONFIG_UNREADABLE");
    return read.raw;
  }
  /**
   * Every workspace a panel serves, with counts. The running panel answers with
   * live numbers; otherwise the registry plus each workspace's config file is
   * enough to name them and count their entries.
   */
  async workspaceSummaries(home, client, managedCount) {
    try {
      if (client !== null) {
        const live = await client.listWorkspaces();
        return live.map((entry) => ({ id: entry.id, label: entry.label, servers: entry.serverCount, running: entry.runningCount, source: "api" }));
      }
    } catch {
    }
    const registry = readWorkspaces(home);
    return registry.workspaces.map((entry) => ({
      id: entry.id,
      label: entry.label,
      servers: managedCount !== void 0 && entry.id === this.managedWorkspace() ? managedCount : (readConfig(home, entry.id).raw?.servers ?? []).length,
      running: 0,
      source: "file"
    }));
  }
  /** Another panel's entries as its config holds them: live status needs its API token. */
  listForeign(home, workspace = defaultWorkspace(home)) {
    return (this.readForeignConfig(home, workspace).servers ?? []).map((entry) => foreignView(entry, workspace));
  }
  /**
   * A workspace's entries read from disk, for when no panel client is available.
   * The page shows them with `status: 'unknown'`, which is the truth: nothing is
   * supervising them from this process's point of view.
   */
  fileServers(home, workspace) {
    const read = readConfig(home, workspace);
    return {
      servers: (read.raw?.servers ?? []).map((entry) => foreignView(entry, workspace)),
      file: read
    };
  }
  createForeign(home, entry, workspace = defaultWorkspace(home)) {
    const raw = this.readForeignConfig(home, workspace);
    if (findEntry(raw, entry.id) !== null)
      throw new HomeHostedError(`"${entry.id}" already exists in ${serversFile(home, workspace)}`, "DUPLICATE_SERVER");
    writeConfig(home, upsertEntry(raw, { ...entry, autostart: false }), this.writtenBy(home), workspace);
    const added = this.readForeignConfig(home, workspace);
    writeConfig(home, patchEntry(added, entry.id, { autostart: entry.autostart === true }), this.writtenBy(home), workspace);
    return this.writtenForeignEntry(home, entry.id, workspace);
  }
  updateForeign(home, id, patch, workspace = defaultWorkspace(home)) {
    const raw = this.readForeignConfig(home, workspace);
    if (findEntry(raw, id) === null)
      throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, "UNKNOWN_SERVER");
    const next = patchEntry(raw, id, { ...patch, id });
    writeConfig(home, next, this.writtenBy(home), workspace);
    return this.writtenForeignEntry(home, id, workspace);
  }
  /** What a write actually left on disk, never what it was asked to write. */
  writtenForeignEntry(home, id, workspace = defaultWorkspace(home)) {
    const entry = findEntry(this.readForeignConfig(home, workspace), id);
    if (entry === null)
      throw new HomeHostedError(`the write to ${serversFile(home, workspace)} did not take`, "FOREIGN_WRITE_LOST");
    return foreignView(entry, workspace);
  }
  deleteForeign(home, id, workspace = defaultWorkspace(home)) {
    const raw = this.readForeignConfig(home, workspace);
    if (findEntry(raw, id) === null)
      throw new HomeHostedError(`no server "${id}" exists in ${serversFile(home, workspace)}`, "UNKNOWN_SERVER");
    writeConfig(home, removeEntry(raw, id), this.writtenBy(home), workspace);
    return { id, home, via: "file" };
  }
  /**
   * Start, stop or restart one entry through that panel's own CLI: this plugin
   * holds no API token for a panel it does not manage, and a config edit cannot
   * start anything.
   *
   * `restart <id>` is one command in every supported release, and it is what the
   * panel's own UI does. The stop-then-start pair it replaces was never equivalent:
   * it is not atomic, and a stop that is not followed by a start left the entry
   * **down**.
   */
  async lifecycleForeign(home, action, id, workspace = defaultWorkspace(home)) {
    const result = await this.cliExec([action, id, "--workspace", workspace, "--home", home], { ...process12.env, HHOSTED_HOME: home });
    if (result.code !== 0) {
      const output = failureOutput(result);
      throw new HomeHostedError(output ?? `home-hosted ${action} ${id} exited ${String(result.code)}`, "CLI_FAILED");
    }
    return { home, workspace, id, action, via: "cli" };
  }
  // -------------------------------------------------------------------------
  // Facts
  // -------------------------------------------------------------------------
  runtime() {
    return readRuntime(this.options.home);
  }
  /** The entry id this very process was started as, when the panel supervises us. */
  selfEntryId() {
    const id = process12.env.HHOSTED_SERVER_ID;
    return id !== void 0 && id.length > 0 ? id : null;
  }
  /** What the config's `meta.writtenBy` names: the panel release when we can read it. */
  writtenBy(home = this.options.home) {
    return readRuntime(home)?.version ?? "dsh-home-hosted";
  }
  webServer() {
    const service = this.ctx.get("webServer");
    const port = typeof service?.port === "number" ? service.port : null;
    return { port };
  }
  cliCache = null;
  /**
   * Resolve the preferred CLI, refresh the stable launcher a boot entry runs, and
   * preflight that launcher the same way the entry will invoke it.
   */
  async cli() {
    const prefer = this.options.settings.get().cli.prefer;
    if (this.cliCache !== null && this.cliCache.until > Date.now() && this.cliCache.prefer === prefer)
      return this.cliCache;
    const resolution = await resolveCli({ override: this.options.homeHostedCommand, prefer });
    let launcher = null;
    let launcherVersion = null;
    if (resolution.launch !== null) {
      launcher = writeLauncher({
        stateDir: this.options.stateDir,
        dshHome: dshHome(),
        resolvedEntry: resolution.launch.cliEntry ?? resolution.launch.shimPath ?? null,
        resolvedVersion: resolution.status.version,
        pluginRoot: pluginRoot(),
        minVersion: MIN_SUPPORTED_VERSION
      }).path;
      launcherVersion = await (this.options.preflight ?? preflightLauncher)(this.options.stateDir);
    }
    this.cliCache = { prefer, resolution, launcher, launcherVersion, until: Date.now() + 6e4 };
    return this.cliCache;
  }
  async panelControlDeps() {
    const { resolution } = await this.cli();
    const launch = resolution.launch;
    const projectDir = process12.env.HHOSTED_PROJECT ?? this.runtime()?.projectDir ?? null;
    return {
      launch,
      home: this.options.home,
      projectDir,
      stateDir: this.options.stateDir,
      env: launch === null ? {} : homeHostedEnv({ home: this.options.home, projectDir }, launch),
      exec: this.options.execCli,
      nodeInterpreter: this.options.nodeInterpreter ?? nodeInterpreter
    };
  }
  async cliExec(args, env, timeoutMs = 3e4, input) {
    if (this.options.execCli !== void 0)
      return await this.options.execCli(args, env);
    const { resolution } = await this.cli();
    const launch = resolution.launch;
    if (launch === null)
      throw new HomeHostedError(resolution.status.detail, "CLI_NOT_FOUND");
    const argv = await launchArgv(launch, args, this.options.nodeInterpreter ?? nodeInterpreter);
    if (argv === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, "NODE_NOT_FOUND");
    return await run(argv[0] ?? "", argv.slice(1), { env, timeoutMs, ...input === void 0 ? {} : { input } });
  }
  // -------------------------------------------------------------------------
  // Panel
  // -------------------------------------------------------------------------
  /** The panel page showing this session's log, where its tokenised URL is. */
  panelLogUrl() {
    const url = this.runtime()?.url;
    if (url === void 0 || url.length === 0)
      return null;
    return `${url.replace(/\/+$/, "")}/w/${encodeURIComponent(this.managedWorkspace())}/logs?server=${encodeURIComponent(this.options.defaultEntryId)}`;
  }
  /** The port the panel's settings hold, without touching a running panel. */
  configuredPort() {
    const control = readGlobalSettings(this.options.home).raw?.control;
    return typeof control?.port === "number" ? control.port : null;
  }
  /** Write the chosen panel port into the state the panel boots from. */
  applyPanelPort() {
    const port = this.options.settings.get().panel.port;
    if (port === null || port === this.configuredPort())
      return;
    setControl(this.options.home, { port }, this.writtenBy());
  }
  /** Whether this exact token was already proved against this exact panel. */
  tokenProven(runtime, token) {
    return this.tokenProof !== null && this.tokenProof.until > Date.now() && samePanel(this.tokenProof.runtime, runtime) && this.tokenProof.token === token;
  }
  /**
   * Whether this panel refused this token and nothing about its account changed since. Every refusal
   * counts towards the panel's lockout for this address, which a person on this machine shares, so it
   * is asked again ever more rarely. Not never: the panel also refuses a good one while locked out.
   */
  tokenRefused(home, runtime, token) {
    const known = this.refusals.get(token);
    return known !== void 0 && known.until > Date.now() && samePanel(known.runtime, runtime) && known.stamp === accountStamp(home, token);
  }
  refuseToken(home, runtime, token) {
    if (this.tokenProof?.token === token)
      this.tokenProof = null;
    if (this.clientCache?.token === token)
      this.clientCache = null;
    if (this.tokenRefused(home, runtime, token))
      return;
    const stamp = accountStamp(home, token);
    const known = this.refusals.get(token);
    const times = known !== void 0 && known.stamp === stamp && samePanel(known.runtime, runtime) ? known.times + 1 : 0;
    this.refusals.set(token, { runtime, stamp, times, until: Date.now() + Math.min(6e4 * 2 ** times, 36e5) });
  }
  proveToken(runtime, token) {
    this.refusals.delete(token);
    this.tokenProof = { runtime, token, until: Date.now() + 3e4 };
  }
  async panelStatus() {
    const runtime = this.runtime();
    const answered = runtime !== null && await probePanel(runtime.url);
    let token = "unknown";
    let tokenVerified = false;
    let mayWrite = false;
    const shared = sharedAccount(this.options.home);
    if (answered) {
      const accepted = await this.acceptedToken(this.options.home, runtime, void 0, TOKEN_PROBE_TIMEOUT_MS);
      if (accepted.probe === null) {
        token = shared === null ? "absent" : "present";
      } else if (accepted.probe !== "unreachable") {
        token = accepted.token === null ? "stale" : "enrolled";
        tokenVerified = true;
      }
      mayWrite = accepted.token !== null && mayWriteEntries(this.options.home, accepted.token, this.managedWorkspace());
    }
    const writeVia = mayWrite ? "api" : "file";
    const password = firstRunPassword(this.options.home);
    return {
      home: this.options.home,
      reachable: answered,
      configPort: this.configuredPort(),
      url: runtime?.url ?? null,
      version: runtime?.version ?? null,
      pid: runtime?.pid ?? null,
      writeVia,
      token,
      tokenVerified,
      ...token !== "enrolled" && shared?.scopes ? { sharedScopes: shared.scopes } : {},
      ...password.state === "recorded" || password.state === "unrecorded" ? { firstRunPassword: password.state === "recorded" ? { state: "recorded", account: password.account, password: password.password } : { state: "unrecorded" } } : {},
      // Reported, never re-run: a status read must not be able to start anything.
      ...this.startupStartDetail === null ? {} : { startupStart: this.startupStartDetail },
      detail: answered ? token === "enrolled" ? mayWrite ? this.tokenDetail || "the panel is answering and accepts this plugin's credential" : "the shared agent account may not change servers here, so entry changes go to the workspace config file; grant it `config` in the panel's Accounts to use the API" : token === "stale" ? "the panel refused this plugin's credential, so writes go straight to the workspace config file until the shared agent account is set up again" : token === "present" ? shared?.enabled === false ? "the shared agent account is disabled; enable it in the panel's Accounts to use it" : "the panel is answering, but the shared agent account's secret is not kept on this machine" : token === "absent" ? "the panel is answering but there is no shared agent account yet; writes go to the workspace config file until one is created" : "the panel answered, but this plugin's credential could not be checked" : runtime === null ? "no .hh/run.json: the panel is not running, so entries are written straight to the workspace config file" : token === "present" || token === "stale" ? "the panel process is up but does not answer with this plugin's API token, so this page cannot reach it" : "the panel process is alive but is not answering"
    };
  }
  /**
   * Make the machine's shared agent account usable and prove it: create it, or replace a secret this
   * machine no longer holds. Only the page's button calls this.
   *
   * The panel is not required to be *answering*: a refused credential is a common reason it cannot be
   * reached. Only a panel that was never started is refused.
   */
  async reclaimPanelToken() {
    const runtime = this.runtime();
    if (runtime === null) {
      throw new HomeHostedError(
        "the panel has not been started, so it has no accounts yet; start it first",
        "PANEL_UNAVAILABLE"
      );
    }
    const answering = await probePanel(runtime.url);
    const result = await this.setUpShared(this.options.home, true);
    this.clientCache = null;
    this.tokenProof = null;
    this.tokenDetail = result.detail;
    if (result.token === null)
      throw new HomeHostedError(result.detail, "TOKEN_RECLAIM_FAILED");
    if (!answering) {
      this.tokenDetail = `${result.detail}; the panel is not answering, so it could not be proved yet`;
      return await this.status();
    }
    const probe = await answersForHome(this.options.home, runtime) ? await probeToken(credentialOrigin(runtime), result.token, TOKEN_PROBE_TIMEOUT_MS) : "unreachable";
    if (probe !== "ok") {
      throw new HomeHostedError(
        probe === "refused" ? "the shared account is ready, but the panel refused it; check the panel log before trying again" : "the shared account is ready, but the panel stopped answering before it could be verified",
        "TOKEN_RECLAIM_UNVERIFIED"
      );
    }
    forgetStoredToken(this.options.stateDir);
    this.proveToken(runtime, result.token);
    return await this.status();
  }
  /** Every way to the account passes here, so its removal is known for what it is, whoever made it. */
  async setUpShared(home, rotate) {
    const result = await setUpSharedAccount({ home, rotate, exec: (args, env) => this.cliExec(args, env) });
    rememberShared(home, this.options.stateDir);
    return result;
  }
  /**
   * Make this panel's shared account the first time it runs here, so an install works without a visit to
   * the page. Only when there never was one: a person who removed or disabled it meant to. Never throws;
   * the page says what is missing, and its button says why.
   */
  async ensureSharedAccount() {
    const { home, stateDir } = this.options;
    try {
      const runtime = this.runtime();
      if (runtime === null || !await answersForHome(home, runtime) || !mayCreateUnasked(home, stateDir))
        return;
      const result = await this.setUpShared(home, false);
      if (result.token === null)
        return;
      this.clientCache = null;
      this.tokenDetail = result.detail;
    } catch {
    }
  }
  /** A start a person asked for, or dsh made, ends with an account to use the panel with. */
  async thenSharedAccount(start) {
    const result = await start;
    if (result.ok)
      await this.ensureSharedAccount();
    return result;
  }
  async tryClient() {
    const runtime = this.runtime();
    const cached3 = this.clientCache;
    if (runtime && cached3 && cached3.until > Date.now() && pidAlive(runtime.pid) && samePanel(cached3.runtime, runtime) && heldTokens(this.options.home, this.options.stateDir).includes(cached3.token))
      return cached3.client;
    this.clientCache = null;
    if (runtime === null || !await probePanel(runtime.url))
      return null;
    const { token } = await this.acceptedToken(this.options.home, runtime);
    if (token === null)
      return null;
    const client = this.clientFor(this.options.home, runtime, token, { workspace: this.managedWorkspace() });
    this.clientCache = { client, runtime, token, until: Date.now() + 3e4 };
    return client;
  }
  /** A client that may change entries; `null` means the caller writes the config file instead. */
  async writeClient() {
    const client = await this.tryClient();
    const token = this.clientCache?.token;
    return client !== null && token !== void 0 && mayWriteEntries(this.options.home, token, this.managedWorkspace()) ? client : null;
  }
  async requireClient() {
    const client = await this.tryClient();
    if (client === null) {
      const status = await this.panelStatus();
      const repair = status.token === "absent" || status.token === "present" || status.token === "stale" ? `. Ask the user to select "Set up shared account" on the plugin's Panel page` : "";
      throw new HomeHostedError(`${status.detail}${repair}`, "PANEL_UNAVAILABLE");
    }
    return client;
  }
  // -------------------------------------------------------------------------
  // Snapshot bookkeeping
  // -------------------------------------------------------------------------
  /**
   * What an adopted entry looked like before this plugin touched it, keyed by id
   * inside the workspace those snapshots belong to. A file from another workspace
   * is ignored: ids repeat across workspaces, and restoring the wrong one would
   * rewrite an entry this plugin never adopted.
   */
  snapshots() {
    const raw = readJson(this.snapshotsFile);
    if (raw === null)
      return {};
    if (raw.version === 2 && isRecord(raw.entries))
      return raw.workspace === this.managedWorkspace() ? raw.entries : {};
    return this.managedWorkspace() === DEFAULT_WORKSPACE ? raw : {};
  }
  saveSnapshots(snapshots) {
    writeJsonAtomic(this.snapshotsFile, { version: 2, workspace: this.managedWorkspace(), entries: snapshots }, 384);
  }
  // -------------------------------------------------------------------------
  // Entries
  // -------------------------------------------------------------------------
  async liveEntries() {
    const map = /* @__PURE__ */ new Map();
    const client = await this.tryClient();
    if (client !== null) {
      try {
        for (const view of await client.listServers())
          map.set(view.id, { view, config: view.config });
        return map;
      } catch {
      }
    }
    const workspace = this.managedWorkspace();
    const read = readConfig(this.options.home, workspace);
    for (const entry of read.raw?.servers ?? [])
      map.set(entry.id, { view: foreignView(entry, workspace), config: entry });
    return map;
  }
  async createEntry(intent, patch) {
    if (intent.id !== this.options.defaultEntryId)
      return null;
    const harnessHome = process12.env.DSH_HOME ?? dshHome();
    const dsh = await this.resolveDsh(harnessHome);
    const { port } = this.webServer();
    const generated = buildDshEntry({
      id: intent.id,
      port,
      profile: detectProfile(process12.argv, process12.env),
      dshHome: harnessHome,
      launch: dsh,
      launcherPath: dsh?.launcherPath ?? null,
      projectDir: this.projectDir()
    });
    return { ...generated, ...patch };
  }
  /**
   * An entry written before the launcher existed still runs a clone's build
   * output directly. Point it at the stable launcher, or the fix would only
   * ever apply to freshly created entries — the plugin never rewrites an
   * existing entry's command.
   */
  async dshCommandRepair(live) {
    if (live === null || !needsLauncherRepair(live))
      return null;
    const harnessHome = process12.env.DSH_HOME ?? dshHome();
    const dsh = await this.resolveDsh(harnessHome);
    const owned = isCreatedEntry(this.snapshots()[live.id]);
    return launcherRepair(live, dsh, { ownedCommand: owned, projectDir: this.projectDir() });
  }
  async writeOwned(intent) {
    const live = (await this.liveEntries()).get(intent.id) ?? null;
    const snapshots = this.snapshots();
    if (snapshots[intent.id] === void 0) {
      snapshots[intent.id] = live === null ? { id: intent.id } : snapshotOwned(live.config);
      this.saveSnapshots(snapshots);
    }
    const patch = ownedPatch(intent, live?.config ?? null);
    const repair = intent.id === this.options.defaultEntryId ? await this.dshCommandRepair(live?.config ?? null) : null;
    const client = await this.writeClient();
    if (client !== null) {
      if (live !== null) {
        await client.updateServer(intent.id, { ...patch, ...repair ?? {} });
        return;
      }
      const entry2 = await this.createEntry(intent, patch);
      if (entry2 === null) {
        throw new HomeHostedError(
          `no server "${intent.id}" exists; create it first, then this plugin can adopt its autostart and conflict policy`,
          "ENTRY_MISSING"
        );
      }
      await client.createServer(entry2);
      return;
    }
    const workspace = this.managedWorkspace();
    const read = readConfig(this.options.home, workspace);
    if (read.error !== null)
      throw new HomeHostedError(read.error, "CONFIG_UNREADABLE");
    let raw = read.raw ?? {};
    if (findEntry(raw, intent.id) !== null) {
      writeConfig(this.options.home, patchEntry(raw, intent.id, { ...patch, ...repair ?? {} }), this.writtenBy(), workspace);
      return;
    }
    const entry = await this.createEntry(intent, patch);
    if (entry === null)
      throw new HomeHostedError(`no server "${intent.id}" exists in ${serversFile(this.options.home, workspace)}`, "ENTRY_MISSING");
    if (await this.panelRunning()) {
      writeConfig(this.options.home, upsertEntry(raw, { ...entry, autostart: false }), this.writtenBy(), workspace);
      raw = readConfig(this.options.home, workspace).raw ?? raw;
      writeConfig(this.options.home, patchEntry(raw, intent.id, { autostart: intent.autostart }), this.writtenBy(), workspace);
      return;
    }
    writeConfig(this.options.home, upsertEntry(raw, entry), this.writtenBy(), workspace);
  }
  /**
   * Is a panel up and watching this workspace's config?
   *
   * Deliberately still `pid alive OR answering`, unlike the status read: this only chooses between
   * one write and two, and a live pid errs toward the *cautious* two-step write (add disabled, then
   * flip autostart) for a panel too wedged to answer — whose watcher may still fire and would start
   * a new autostart entry at once. A recycled pid therefore costs a redundant second write, which is
   * the harmless direction; the harmful one was signalling it, which no helper here does any more.
   */
  async panelRunning() {
    const runtime = this.runtime();
    return runtime !== null && (pidAlive(runtime.pid) || await probePanel(runtime.url));
  }
  /**
   * The refusal a harness-entry mutation gets in Desktop, or null when the
   * surface can manage one. Desktop boots its own reserved profile, so there is
   * nothing for a server entry to start: `dsh --profile desktop` is refused by
   * the CLI, and dsh has no separate Desktop binary — Desktop *is* the web
   * surface, carried in Electron. A row this plugin wrote there could only ever
   * crash-loop. Server management is untouched.
   */
  desktopEntryRefusal() {
    if (this.options.surface !== "desktop")
      return null;
    return new HomeHostedError(
      `the "${this.options.defaultEntryId}" entry is available for dsh web only, and this is the dsh Desktop client. Desktop starts its own profile, so it is never one of the panel's server entries; server management is unaffected.`,
      "DESKTOP_ENTRY_UNSUPPORTED"
    );
  }
  async applyIntents(intents) {
    for (const raw of intents) {
      if (!ENTRY_ID_PATTERN.test(raw.id))
        throw new HomeHostedError(`"${raw.id}" is not a valid server id`, "INVALID_ID");
      if (raw.id === this.options.defaultEntryId) {
        const refusal = this.desktopEntryRefusal();
        if (refusal !== null)
          throw refusal;
      }
      const requested = raw.onPortConflict;
      if (requested !== void 0 && requested !== null && !isOnPortConflict(requested))
        throw new HomeHostedError(
          `"${String(requested)}" is not a port-conflict policy; use one of ${ON_PORT_CONFLICT_POLICIES.join(", ")}`,
          "INVALID_POLICY"
        );
      const fallback = defaultIntent(raw.id);
      const intent = {
        id: raw.id,
        autostart: raw.autostart === true,
        onPortConflict: isOnPortConflict(requested) ? requested : fallback.onPortConflict,
        stopKillPortHolders: raw.stopKillPortHolders ?? fallback.stopKillPortHolders,
        persistent: raw.persistent ?? fallback.persistent
      };
      await this.writeOwned(intent);
      const current = this.options.settings.get();
      const entries = current.entries.filter((entry) => entry.id !== intent.id);
      entries.push(intent);
      this.options.settings.update({
        // The page's toggle reads this flag, so managing the harness has to record
        // itself; restoring or removing that entry clears it again. A paused intent
        // (`autostart: false`) is not management, or the toggle could never go off.
        ...intent.id === this.options.defaultEntryId ? { manageDsh: intent.autostart } : {},
        entries
      });
    }
    return await this.entriesStatus();
  }
  /**
   * Stop managing an entry: restore what it was when we only adopted it, or
   * remove it when this plugin created it. Removing an entry the panel
   * supervises stops that process — which may be this session.
   */
  async removeManagedEntry(id) {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal();
      if (refusal !== null)
        throw refusal;
    }
    const snapshots = this.snapshots();
    const snapshot = snapshots[id];
    const adopted = snapshot !== void 0 && Object.keys(snapshot).some((key) => key !== "id");
    if (adopted)
      return await this.restoreEntry(id);
    if (id === this.selfEntryId())
      return await this.pauseManagedEntry(id);
    const client = await this.writeClient();
    if (client !== null) {
      try {
        await client.deleteServer(id);
      } catch (error) {
        const missing = error instanceof PanelError && (error.status === 404 || error.code === "UNKNOWN_SERVER");
        if (!missing)
          throw error;
      }
    } else {
      const read = readConfig(this.options.home, this.managedWorkspace());
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? "the config file is unreadable", "CONFIG_UNREADABLE");
      writeConfig(this.options.home, removeEntry(read.raw, id), this.writtenBy(), this.managedWorkspace());
    }
    delete snapshots[id];
    this.saveSnapshots(snapshots);
    const current = this.options.settings.get();
    this.options.settings.update({
      // Only the harness entry drives the page's manage toggle.
      ...id === this.options.defaultEntryId ? { manageDsh: false } : {},
      entries: current.entries.filter((entry) => entry.id !== id)
    });
    return await this.entriesStatus();
  }
  /** Turn off the autostart intent for one entry, keeping the entry itself. */
  async pauseManagedEntry(id) {
    const intent = this.options.settings.intentFor(id);
    await this.applyIntents([{ ...intent, autostart: false }]);
    const current = this.options.settings.get();
    this.options.settings.update({
      ...id === this.options.defaultEntryId ? { manageDsh: false } : {},
      entries: current.entries
    });
    return await this.entriesStatus();
  }
  /**
   * Drive the panel's own UI through its CLI, and report what is installed.
   *
   * `ui-switch --asset` is preferred over a local zip for an official UI: the
   * panel's own CLI picks the release for its version, matches the asset name
   * and downloads it, so nothing here has to reimplement a GitHub lookup or
   * guess which release belongs to the running panel.
   */
  /** The skills roots, read from the same homes the CLI below is told to write. */
  skillHomes() {
    const userHome = this.options.homeDir ?? os6.homedir();
    return { userHome, dshHome: this.options.dshHome ?? (this.options.homeDir === void 0 ? dshHome() : path22.join(userHome, ".dsh")) };
  }
  readSkills() {
    const { userHome, dshHome: dsh } = this.skillHomes();
    return skillTargets(userHome, dsh).map((entry) => readSkillTarget(entry));
  }
  /**
   * Run the panel CLI's `skills` command for this panel. `HOME` and `DSH_HOME` decide which roots
   * it writes, exactly as they decide what `readSkills` reads; the panel root rides in `--home`.
   */
  async runSkillsCli(words) {
    const home = this.options.home;
    const { userHome, dshHome: dsh } = this.skillHomes();
    const full = ["skills", ...words, "--home", home];
    const env = { ...process12.env, HHOSTED_HOME: home, HOME: userHome, USERPROFILE: userHome, DSH_HOME: dsh };
    const result = await this.cliExec(full, env, 12e4);
    return { ok: result.code === 0, output: failureOutput(result) ?? "" };
  }
  /**
   * The agent skill home-hosted publishes, so a coding agent on this machine finds the panel.
   *
   * `status` reads the roots and never runs anything. `install`/`uninstall` act on the roots other
   * agents read (`agents`, `claude`) — the machine-wide choice the page offers. dsh's own root is
   * {@link ensureDshSkill}'s, driven by the `dshSkill` setting. Both run the panel CLI's own `skills`
   * command, so the target list and the file format have one owner.
   */
  async skillsManage(action) {
    const cli = await this.cli();
    const version = cli?.resolution.status.version ?? null;
    if (action === "status") {
      await this.skillSync;
      const targets = this.readSkills();
      const installed = targets.filter((entry) => entry.installed);
      return {
        ok: true,
        targets,
        version,
        detail: installed.length === 0 ? "no agent skill is installed, so coding agents do not know about this panel" : `installed for ${installed.map((entry) => entry.id).join(", ")}`
      };
    }
    const result = await this.runSkillsCli([action, "--target", "agents,claude"]);
    return {
      ok: result.ok,
      targets: this.readSkills(),
      version,
      output: result.output,
      detail: result.ok ? action === "uninstall" ? "the agent skill was removed for other agents" : "the agent skill is installed for other agents, for a new session to find" : `the ${action} did not run`
    };
  }
  /** The last dsh-skill attempt, for the page: `null` until one ran. */
  dshSkillOutcome = null;
  /**
   * Keep dsh's own skill in step with the `dshSkill` setting: installed and pointing at this panel
   * while it is on, gone while it is off. Runs at startup and when the setting changes; a copy that
   * is registered and current needs no subprocess. Once installed, the panel itself keeps it current.
   */
  ensureDshSkill() {
    const task = this.skillSync.then(() => this.syncDshSkill());
    this.skillSync = task.catch(() => {
    });
    return task;
  }
  skillSync = Promise.resolve();
  async syncDshSkill() {
    const want = this.options.settings.get().dshSkill;
    const target = this.readSkills().find((entry) => entry.id === "dsh");
    if (!target) return;
    const pointsHere = target.installedHome != null && path22.resolve(target.installedHome) === path22.resolve(this.options.home);
    if (want && pointsHere) {
      const tracked = readJson(path22.join(hhDir(this.options.home), "agent-skills.json"));
      if (Array.isArray(tracked?.dirs) && tracked.dirs.includes(path22.resolve(target.root)))
        return;
    }
    if (!want && (!target.installed || !pointsHere && target.installedHome !== null))
      return;
    try {
      const result = await this.runSkillsCli([want ? "install" : "uninstall", "--dir", target.root]);
      this.dshSkillOutcome = {
        ok: result.ok,
        detail: result.ok ? want ? "installed for dsh" : "removed from dsh" : result.output || "the panel CLI refused"
      };
    } catch (error) {
      this.dshSkillOutcome = { ok: false, detail: error instanceof Error ? error.message : String(error) };
    }
  }
  /**
   * Run a CLI command for an agent, against this panel. `--home` is added unless the caller named
   * another panel. A tool, not the page, is the caller: the tool asked whatever needed asking.
   */
  async runCli(args, stdin) {
    const home = this.options.home;
    const { home: other, rest } = peelDirFlags(args);
    const named = other !== void 0;
    const words = named ? [...args] : ["--home", home, ...args];
    const startsPanel = rest[0] === "up" || rest[0] === "restart" && positionals(rest).length === 1;
    const label = startsPanel ? {} : { HHOSTED_CLIENT: CLIENT_LABEL };
    return await this.cliExec(words, { ...process12.env, ...named ? {} : { HHOSTED_HOME: home }, ...label }, 15e4, stdin);
  }
  /** What agents may do on a panel (this one, or the one a call names), read afresh each time. */
  agentLimits(named) {
    const home = path22.resolve(named ?? this.options.home);
    const slot = home === path22.resolve(this.options.home) ? void 0 : tokenSlot(home);
    return { limits: readAccountLimits(home, this.options.stateDir, slot), defaultWorkspace: defaultWorkspace(home) };
  }
  /** The managed panel's state root. */
  panelHome() {
    return this.options.home;
  }
  /** The entry the running harness is, in the managed workspace: a tool never stops it unasked. */
  harnessEntryId() {
    return this.options.defaultEntryId;
  }
  /** One call on the managed panel's `/api`, with the credential this plugin holds. */
  async apiRequest(method, apiPath, body) {
    return await (await this.requireClient()).raw(method, apiPath, body);
  }
  async uiManage(action, options = {}, target) {
    const home = target ?? this.options.home;
    const cli = action === "status" ? null : await this.cli();
    const runUi = async (args) => {
      const launch = cli?.resolution.launch ?? null;
      if (launch === null)
        throw new HomeHostedError(cli?.resolution.status.detail ?? "no home-hosted CLI could be resolved", "CLI_NOT_FOUND");
      const words = [...args, "--home", home];
      const full = [...launch.args, ...words];
      const env = { ...process12.env, HHOSTED_HOME: home };
      const argv = await launchArgv(launch, words, this.options.nodeInterpreter ?? nodeInterpreter);
      if (argv === null)
        throw new HomeHostedError(NO_INTERPRETER_DETAIL, "NODE_NOT_FOUND");
      const result = this.options.execCli !== void 0 ? await this.options.execCli(full, env) : await run(argv[0] ?? "", argv.slice(1), { env, timeoutMs: 3e5 });
      return { code: result.code, output: failureOutput(result) ?? "" };
    };
    const active = () => {
      const meta = readJson(installedUiRecordFile(home));
      return meta === null ? null : { name: meta.name ?? null, version: meta.version ?? null, repo: meta.repo ?? null, tag: meta.tag ?? null };
    };
    const releaseFlags = () => [
      ...options.repo === void 0 ? [] : ["--repo", options.repo],
      ...options.tag === void 0 ? [] : ["--tag", options.tag]
    ];
    switch (action) {
      case "status": {
        const ui = active();
        return { ok: true, ui, detail: ui === null ? "the panel is using its stock UI" : `${ui.name ?? "a custom UI"}${ui.version === null ? "" : ` ${ui.version}`}` };
      }
      case "update": {
        const result = await runUi(["ui-update", "--yes", ...releaseFlags()]);
        return { ok: result.code === 0, detail: result.code === 0 ? "the panel UI is up to date" : "the update did not run", ui: active(), output: result.output };
      }
      case "revert": {
        const result = await runUi(["ui-revert"]);
        return { ok: result.code === 0, detail: result.code === 0 ? "back to the stock UI" : "the revert did not run", ui: active(), output: result.output };
      }
      case "switch": {
        const file = options.file?.trim();
        const asset = options.asset?.trim();
        if (file === void 0 || file.length === 0) {
          if (asset === void 0 || asset.length === 0)
            throw new HomeHostedError("switching the UI needs an asset name or a local zip", "UI_SOURCE_REQUIRED");
          const result2 = await runUi(["ui-switch", "--asset", asset, "--yes", ...releaseFlags()]);
          return { ok: result2.code === 0, detail: result2.code === 0 ? `installed the ${asset} UI` : "the switch did not run", ui: active(), output: result2.output };
        }
        if (!fs25.existsSync(file))
          throw new HomeHostedError(`no file at ${file}`, "UI_FILE_MISSING");
        const result = await runUi(["ui-switch", "--file", file, "--yes"]);
        return { ok: result.code === 0, detail: result.code === 0 ? "the UI was replaced" : "the switch did not run", ui: active(), output: result.output };
      }
      default:
        throw new HomeHostedError(`unknown ui action "${String(action)}"`, "UNKNOWN_UI_ACTION");
    }
  }
  async restoreEntry(id) {
    if (id === this.options.defaultEntryId) {
      const refusal = this.desktopEntryRefusal();
      if (refusal !== null)
        throw refusal;
    }
    const live = (await this.liveEntries()).get(id) ?? null;
    if (live === null)
      throw new HomeHostedError(`no server "${id}" exists`, "ENTRY_MISSING");
    const snapshots = this.snapshots();
    if (snapshots[id] === void 0)
      throw new HomeHostedError(`"${id}" was never adopted by this plugin, so there is nothing to restore; adopt it first`, "NOT_ADOPTED");
    const patch = restorePatch(live.config, snapshots[id] ?? null);
    const client = await this.writeClient();
    if (client !== null)
      await client.updateServer(id, patch);
    else {
      const read = readConfig(this.options.home, this.managedWorkspace());
      if (read.error !== null || read.raw === null)
        throw new HomeHostedError(read.error ?? "the config file is unreadable", "CONFIG_UNREADABLE");
      writeConfig(this.options.home, patchEntry(read.raw, id, patch), this.writtenBy(), this.managedWorkspace());
    }
    delete snapshots[id];
    this.saveSnapshots(snapshots);
    const current = this.options.settings.get();
    this.options.settings.update({
      ...id === this.options.defaultEntryId ? { manageDsh: false } : {},
      entries: current.entries.filter((entry) => entry.id !== id)
    });
    return await this.entriesStatus();
  }
  /** The current host cannot finish a second RPC after it exits. Queue start outside it. */
  async handoffDsh(id, workspace) {
    if (this.options.surface === "desktop" || id !== this.options.defaultEntryId || workspace !== this.managedWorkspace() || !this.options.settings.get().manageDsh || this.snapshots()[id] === void 0)
      throw new HomeHostedError("Only the managed web harness can be handed over.", "BAD_REQUEST");
    const { resolution } = await this.cli();
    const source = this.options.nodeInterpreter ?? nodeInterpreter;
    const node = await source();
    if (!node || !resolution.launch)
      throw new HomeHostedError("A working panel CLI and Node are required.", "CLI_NOT_FOUND");
    const argv = await launchArgv(resolution.launch, ["start", id, "--workspace", workspace, "--home", this.options.home], source);
    if (!argv)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, "NODE_NOT_FOUND");
    const view = await (await this.requireClient()).getServer(id, workspace);
    const port = view.config.port;
    if (view.status !== "conflict" || !port)
      throw new HomeHostedError("The conflict changed. Refresh the page.", "BAD_REQUEST");
    const lookup = await portHolders(port);
    if (lookup.failure || !lookup.holders.length || lookup.holders.some((holder) => holder.pid !== process12.pid))
      throw new HomeHostedError("Cannot verify this dsh owns the port. Nothing was stopped.", "BAD_REQUEST");
    const waitForExit = `
      const { spawnSync } = require('node:child_process')
      const [pid, program, ...args] = process.argv.slice(1)
      const deadline = Date.now() + 30000
      const timer = setInterval(() => {
        if (Date.now() > deadline) process.exit(1)
        try { process.kill(Number(pid), 0) }
        catch (error) {
          if (error.code !== 'ESRCH') process.exit(1)
          clearInterval(timer)
          process.exit(spawnSync(program, args, { windowsHide: true, timeout: 60000 }).status ?? 1)
        }
      }, 200)
    `;
    const helper = spawnDetached(node.path, ["--input-type=commonjs", "-e", waitForExit, "--", String(process12.pid), ...argv]);
    await new Promise((resolve, reject) => {
      helper.once("error", reject);
      helper.once("spawn", resolve);
    });
    helper.unref();
    setTimeout(() => process12.kill(process12.pid, "SIGTERM"), 500).unref();
    return { queued: true };
  }
  async entriesStatus() {
    return this.describeEntries(await this.liveEntries());
  }
  describeEntries(live) {
    const settings = this.options.settings.get();
    const snapshots = this.snapshots();
    const ids = /* @__PURE__ */ new Set([this.options.defaultEntryId, ...settings.entries.map((entry) => entry.id)]);
    return [...ids].map((id) => {
      const intent = this.options.settings.intentFor(id);
      const entry = live.get(id) ?? null;
      return {
        intent,
        exists: entry !== null,
        managed: snapshots[id] !== void 0,
        drift: entry === null ? ["missing entry"] : ownedDrift(entry.config, intent),
        live: entry?.view ?? null,
        snapshot: snapshots[id] ?? null
      };
    });
  }
  // -------------------------------------------------------------------------
  // Boot autostart
  // -------------------------------------------------------------------------
  /**
   * Everything account resolution reads.
   *
   * The state paths matter: they name the person the panel belongs to, so a root
   * process launched at boot (a system unit that names no `User=`) can still be
   * told whose panel it is running.
   */
  /** This process's environment, from the test seam when one is supplied. */
  processEnv() {
    return this.options.env ?? process12.env;
  }
  accountFacts() {
    return {
      env: this.processEnv(),
      uid: this.options.uid,
      ownerPaths: [this.options.home, this.options.stateDir],
      passwd: this.options.passwd
    };
  }
  /**
   * The ladder resolves the account per provider, and the spec below resolves it
   * for the entry's environment. Both are handed the *same* facts, so the `User=`
   * line and the `HOME=` line can never describe two different people.
   */
  ladder() {
    if (this.options.createLadder !== void 0)
      return this.options.createLadder();
    return createBootLadder(this.accountFacts());
  }
  /**
   * Everything a boot artifact needs, or why it cannot be built.
   *
   * The two failures are kept apart because they are different statements about the
   * machine with different remedies: no CLI resolved at all, versus a CLI that resolved
   * and a node that did not. Calling the second one "no home-hosted CLI is available"
   * would be false about a machine whose CLI is fine.
   */
  async bootArtifact(options = {}) {
    const { resolution, launcher } = await this.cli();
    const launch = resolution.launch;
    if (launch === null)
      return { failure: { reason: "cli", detail: resolution.status.detail } };
    const runtime = this.runtime();
    const account = accountOf(this.accountFacts());
    const spec = buildHomeHostedBootSpec(
      {
        home: this.options.home,
        projectDir: process12.env.HHOSTED_PROJECT ?? runtime?.projectDir ?? null,
        version: runtime?.version ?? null
      },
      launch,
      {
        stateDir: this.options.stateDir,
        unitName: bootUnitName(this.options.stateDir),
        // `undefined` when no account was resolved: the entry then runs as this
        // process (or as root), and this process's own HOME is the right one. A
        // spec that merely repeats this environment stays byte-identical, so
        // reconcile does not rewrite the entry on every start.
        accountHome: account === null ? void 0 : account.home,
        env: this.processEnv()
      }
    );
    if (launcher === null)
      return { failure: { reason: "cli", detail: resolution.status.detail } };
    const cliArgs2 = spec.args.slice(launch.args.length);
    if (this.bootPlatform() === "win32") {
      const program = await this.nodeInterpreterPath();
      if (program === null) {
        if (options.legacyCommandWhenNoNode !== true)
          return { failure: { reason: "node", detail: NO_INTERPRETER_DETAIL } };
      } else {
        spec.command = program;
      }
      spec.args = [launcher, ...cliArgs2];
    } else {
      spec.command = launcher;
      spec.args = cliArgs2;
    }
    return { spec };
  }
  /** The node that runs a JS file here, or null; the seam is `options.nodeInterpreter`. */
  async nodeInterpreterPath() {
    return (await (this.options.nodeInterpreter ?? nodeInterpreter)())?.path ?? null;
  }
  /** The platform a boot artifact is generated for; `options.bootPlatform` pins it in a test. */
  bootPlatform() {
    return this.options.bootPlatform ?? process12.platform;
  }
  /** Refuse a boot action that cannot produce an artifact, naming the real cause. */
  bootUnavailable(failure) {
    return new HomeHostedError(failure.detail, failure.reason === "cli" ? "CLI_NOT_FOUND" : "NODE_NOT_FOUND");
  }
  async bootStatus(mechanism) {
    const bootPlatform = this.bootPlatform();
    const platform = bootPlatform === "linux" ? "linux" : bootPlatform === "darwin" ? "darwin" : bootPlatform === "win32" ? "win32" : "other";
    const artifact = await this.bootArtifact();
    if ("failure" in artifact) {
      if (artifact.failure.reason === "node") {
        const installed = await this.installedEntryStatus(mechanism);
        if (installed !== null)
          return installed;
      }
      return {
        platform,
        mechanism: null,
        recommended: null,
        state: "unsupported",
        bootCapable: false,
        privileged: false,
        unitPath: null,
        commands: [],
        detail: artifact.failure.reason === "cli" ? "no home-hosted CLI is available, so no boot entry can be generated; install the plugin with its dependencies" : NO_INTERPRETER_DETAIL,
        candidates: []
      };
    }
    return await this.ladder().status(artifact.spec, mechanism ?? this.requestedMechanism());
  }
  /**
   * The status of an entry that exists, when no new spec can be built.
   *
   * Null when nothing is installed, so the caller falls back to `unsupported`: an entry that
   * is not there is genuinely nothing to report. When one *is*, its own status is returned
   * with the reason no new one can be written appended, because both facts are true and a
   * person needs both — the entry to remove, and why the install button will not work.
   */
  async installedEntryStatus(mechanism) {
    const artifact = await this.bootArtifact({ legacyCommandWhenNoNode: true });
    if ("failure" in artifact)
      return null;
    try {
      const status = await this.ladder().status(artifact.spec, mechanism ?? this.requestedMechanism());
      if (!isInstalledState(status.state))
        return null;
      return { ...status, detail: `${status.detail} [cannot generate a new entry: ${NO_INTERPRETER_DETAIL}]` };
    } catch {
      return null;
    }
  }
  /** The mechanism the settings name, or `undefined` for `auto`. */
  requestedMechanism() {
    const choice = this.options.settings.get().autostart.mechanism;
    return choice === "auto" ? void 0 : choice;
  }
  async installBoot(mechanism) {
    const artifact = await this.bootArtifact();
    if ("failure" in artifact)
      throw this.bootUnavailable(artifact.failure);
    const spec = artifact.spec;
    const panel = await this.panelStatus();
    const before = await this.bootStatus(mechanism);
    const result = await this.ladder().install(spec, mechanism);
    if (result.ok)
      await this.retireLegacyBootEntry(spec, mechanism);
    const installed = mechanism ?? result.mechanism ?? null;
    const handover = result.ok ? await this.bootHandoverPlan(spec, installed ?? void 0, panel, before.mechanism) : { detail: null, commands: [], stateDir: null, plan: null, display: [] };
    const detail = [result.detail, handover.detail].filter((line) => line !== null).join("; ");
    const commands = [...result.commands, ...handover.commands];
    const current = this.options.settings.get().autostart;
    this.options.settings.update({
      autostart: {
        // The preference follows the outcome for a real install, and the last
        // attempt is recorded either way so a failure is visible after a reload.
        enabled: result.ok ? true : current.enabled,
        mechanism: result.ok ? mechanism ?? result.mechanism ?? current.mechanism : current.mechanism,
        lastAttempt: {
          ok: result.ok,
          action: "install",
          mechanism: result.mechanism ?? mechanism ?? null,
          detail,
          commands,
          at: Date.now()
        }
      }
    });
    if (handover.plan !== null && handover.stateDir !== null) {
      const spawned = await (this.options.spawnActivation ?? spawnActivation)(handover.stateDir, handover.plan);
      this.clientCache = null;
      this.tokenProof = null;
      return {
        result: {
          ...result,
          detail: `${detail}; ${spawned.detail}`,
          // A helper that never started leaves the panel up, so a person needs the
          // exact steps to do it by hand.
          commands: spawned.ok ? commands : [...commands, ...handover.display]
        },
        status: await this.bootStatus(mechanism)
      };
    }
    return {
      result: { ...result, detail, commands },
      status: await this.bootStatus(mechanism)
    };
  }
  /**
   * The hand-over this install needs, if any: the plan for a detached helper, or
   * just the note explaining why the panel is being left alone.
   *
   * An install alone proves nothing: the panel the plugin drove keeps running, so
   * nothing shows whether the entry would ever start one. Starting it is the only
   * way to know. Nothing is spawned here — the caller persists the intent first,
   * because the helper stops the panel and this process may not outlive it.
   *
   * When the mechanism cannot start anything (a `Run` value, a `.desktop` file the
   * session reads at login), nothing is stopped: leaving a working panel up beats
   * killing it for an entry that would not bring it back.
   */
  async bootHandoverPlan(spec, mechanism, panel, previousMechanism) {
    const activation = await this.ladder().activate(spec, mechanism, previousMechanism);
    if (activation === null) {
      return {
        detail: panel.reachable ? `${mechanism ?? "this mechanism"} cannot start the panel itself, so it was left running rather than stopped with nothing to bring it back` : null,
        commands: [],
        stateDir: null,
        plan: null,
        display: []
      };
    }
    if (!panel.reachable) {
      return {
        detail: "no panel is answering, so the entry was not started now; it starts the panel at boot or login",
        commands: [],
        stateDir: null,
        plan: null,
        display: []
      };
    }
    if (previousMechanism !== null && previousMechanism === mechanism) {
      return {
        detail: `the panel is already running under ${mechanism}, so it was left alone`,
        commands: [],
        stateDir: null,
        plan: null,
        display: []
      };
    }
    const deps = await this.panelControlDeps();
    if (deps.launch === null)
      throw new HomeHostedError((await this.cli()).resolution.status.detail, "CLI_NOT_FOUND");
    const stop = await launchArgv(deps.launch, ["down", "--home", deps.home], deps.nodeInterpreter ?? nodeInterpreter);
    if (stop === null)
      throw new HomeHostedError(NO_INTERPRETER_DETAIL, "NODE_NOT_FOUND");
    const retire = activation.retired.length > 0 ? `; retiring ${activation.retired.join(", ")}` : "";
    return {
      detail: `handing the panel to ${mechanism ?? "the entry"} now; the page shows the panel again when it answers${retire}`,
      commands: [],
      stateDir: deps.stateDir,
      display: [...activation.display, ...activation.retireDisplay],
      plan: {
        commands: activation.commands,
        requires: activation.requires.commands,
        files: activation.requires.files,
        // The CLI's own `down`, never the mechanism's `restart`: home-hosted
        // refuses to start a second panel while `run.json` names a live pid, so
        // the old one has to be gone first or the entry just fails while the
        // orphan keeps the port.
        stop,
        detach: activation.stop,
        oldPid: panel.pid,
        retire: activation.retire,
        logPath: activationLogPath(deps.stateDir)
      }
    };
  }
  async uninstallBoot(mechanism) {
    const artifact = await this.bootArtifact({ legacyCommandWhenNoNode: true });
    if ("failure" in artifact)
      throw this.bootUnavailable(artifact.failure);
    const spec = artifact.spec;
    const result = await this.ladder().uninstall(spec, mechanism);
    if (result.ok)
      await this.retireLegacyBootEntry(spec, mechanism);
    const current = this.options.settings.get().autostart;
    this.options.settings.update({
      autostart: {
        ...current,
        enabled: result.ok ? false : current.enabled,
        lastAttempt: {
          ok: result.ok,
          action: "uninstall",
          mechanism: result.mechanism ?? mechanism ?? null,
          detail: result.detail,
          commands: result.commands,
          at: Date.now()
        }
      }
    });
    return { result, status: await this.bootStatus(mechanism) };
  }
  /**
   * Remove the pre-per-instance artifact once this state root has its own.
   *
   * An install that used to write `home-hosted` now writes `home-hosted-<hash>`,
   * and a machine left with both would autostart the panel twice — or keep
   * starting it from an entry the page no longer reports. Only an artifact
   * carrying this plugin's marker is touched, so somebody else's unit survives.
   */
  async retireLegacyBootEntry(spec, mechanism) {
    if (spec.unitName === LEGACY_BOOT_UNIT_NAME)
      return;
    const legacy = { ...spec, unitName: LEGACY_BOOT_UNIT_NAME };
    try {
      const status = await this.ladder().status(legacy, mechanism);
      if (status.unitPath === null || status.state === "not-installed" || status.state === "unsupported")
        return;
      if (path22.isAbsolute(status.unitPath) && !fs25.existsSync(status.unitPath))
        return;
      await this.ladder().uninstall(legacy, status.mechanism ?? mechanism);
    } catch {
    }
  }
  // -------------------------------------------------------------------------
  // Panel lifecycle
  // -------------------------------------------------------------------------
  /**
   * The installed entry's own start or stop; null when nothing installed can do it.
   *
   * Whoever supervises the panel may change its state; the reason the CLI is wrong
   * in both directions is in `.agentDocs/gotchas/boot-platforms.md`.
   */
  async bootControl(action) {
    const artifact = await this.bootArtifact();
    if ("failure" in artifact)
      return null;
    const spec = artifact.spec;
    try {
      return await this.ladder().control(spec, action, this.requestedMechanism());
    } catch {
      return null;
    }
  }
  /** Run an entry's steps in order (a daemon's `bootstrap` must precede its `kickstart`). */
  async runControl(control, action) {
    if (control.commands.length === 0)
      return { ok: false, detail: `${control.mechanism} produced no command to ${action} the panel` };
    for (const step of control.commands) {
      const [program, ...args] = step;
      if (program === void 0)
        return { ok: false, detail: `${control.mechanism} produced an empty ${action} command` };
      const result = this.options.execControl !== void 0 ? await this.options.execControl(step) : await run(program, args, { timeoutMs: PANEL_CONTROL_STEP_TIMEOUT_MS });
      if (result.code !== 0) {
        const reason = failureOutput(result) ?? `${program} exited ${String(result.code)}`;
        return {
          ok: false,
          detail: `${control.mechanism} could not ${action} the panel: ${reason}; run \`${control.display.join(" && ")}\` by hand to see why`
        };
      }
    }
    return null;
  }
  controlWaitMs() {
    return this.options.controlWaitMs ?? PANEL_CONTROL_WAIT_MS;
  }
  /** Wait for the panel to answer, up to the deadline; null means it never did. */
  async awaitPanelAnswer(deadlineMs = this.controlWaitMs()) {
    const until = Date.now() + deadlineMs;
    for (; ; ) {
      const runtime = this.runtime();
      if (runtime !== null && await probePanel(runtime.url))
        return { url: runtime.url, version: runtime.version };
      if (Date.now() >= until)
        return null;
      await new Promise((resolve) => setTimeout(resolve, PANEL_CONTROL_POLL_MS));
    }
  }
  /** Wait for the panel to stop answering; false means it still answers. */
  async awaitPanelSilent(deadlineMs = this.options.controlWaitMs ?? PANEL_STOP_WAIT_MS) {
    const until = Date.now() + deadlineMs;
    for (; ; ) {
      const runtime = this.runtime();
      if (runtime === null || !await probePanel(runtime.url))
        return true;
      if (Date.now() >= until)
        return false;
      await new Promise((resolve) => setTimeout(resolve, PANEL_CONTROL_POLL_MS));
    }
  }
  /**
   * The port a port-conflict action should act on: the one the caller named, else the one the
   * panel will try to bind — the configured port, falling back to the plugin's own preferred port
   * setting. Never the wildcard `0`: an unknown port is reported, not guessed.
   */
  portArg(requested) {
    if (typeof requested === "number" && Number.isInteger(requested) && requested >= 1 && requested <= 65535)
      return requested;
    const port = this.configuredPort() ?? this.options.settings.get().panel.port;
    if (port === null)
      throw new HomeHostedError("no panel port is configured, so there is no port to inspect", "NO_PANEL_PORT");
    return port;
  }
  /**
   * Pids a port action must never stop: this process, and whatever answers as the panel right now.
   *
   * The first is the dsh hosting this page — killing it would end the session the person is
   * clicking in. The second is the panel itself, which is a thing to stop through `down` so its
   * supervised servers are handled, not through a raw process kill.
   */
  protectedPids() {
    const pids = [process12.pid];
    const runtime = this.runtime();
    if (runtime !== null && typeof runtime.pid === "number")
      pids.push(runtime.pid);
    return pids;
  }
  /** Who holds the panel's port, so the page can offer to free it. Read-only. */
  async portHoldersNow(requested) {
    const port = this.portArg(requested);
    const lookup = await portHolders(port);
    return {
      port,
      // A protected pid is still listed — the page must show *what* is there — but flagged, so the
      // offer to kill it is never made for something this plugin would refuse anyway.
      holders: lookup.holders.map((holder) => ({ ...holder, protected: this.protectedPids().includes(holder.pid) })),
      failure: lookup.failure
    };
  }
  /** Stop whatever holds the panel's port, then confirm it is actually free. */
  async claimPortNow(requested) {
    const port = this.portArg(requested);
    const result = await claimPort({ port, protect: this.protectedPids() });
    this.clientCache = null;
    this.tokenProof = null;
    return { ok: result.ok, detail: result.detail, port };
  }
  /**
   * Start the panel: through its autostart entry when one supervises it, else
   * through the preferred CLI's `up`, which detaches itself.
   *
   * `applyPanelPort` runs either way: the port lives in the panel's own settings,
   * and the entry's `up --foreground` reads the same state root.
   */
  async startPanelNow() {
    this.panelStoppedByUser = false;
    const { resolution } = await this.cli();
    const deps = await this.panelControlDeps();
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, "CLI_NOT_FOUND");
    const runtime = this.runtime();
    if (runtime !== null && await probePanel(runtime.url)) {
      return { ok: true, detail: "a panel is already answering", url: runtime.url, version: runtime.version };
    }
    this.applyPanelPort();
    const control = await this.bootControl("start");
    if (control !== null) {
      const refused = await this.runControl(control, "start");
      if (refused !== null)
        return refused;
      const answered = await this.awaitPanelAnswer();
      this.clientCache = null;
      return answered !== null ? { ok: true, detail: `the panel was started by its ${control.mechanism} entry`, url: answered.url, version: answered.version } : { ok: false, detail: `${control.mechanism} was told to start the panel, but it did not answer within ${this.controlWaitMs() / 1e3}s; check the entry's own output` };
    }
    const result = await startPanel(deps);
    this.clientCache = null;
    return result;
  }
  /**
   * Stop the panel the plugin drives, and the non-persistent servers it supervises.
   *
   * Through the installed entry when there is one ({@link bootControl}), else the
   * CLI's `down`. A persistent entry survives the panel, so this usually answers
   * normally; if this process *is* a non-persistent one of those servers the answer
   * may never arrive, and the page treats a dropped call as "the panel is stopping"
   * rather than a failure.
   */
  async stopPanelNow() {
    const { resolution } = await this.cli();
    const runtime = this.runtime();
    if (runtime === null || !await probePanel(runtime.url)) {
      return { ok: true, detail: "no panel is answering, so there was nothing to stop" };
    }
    const deps = await this.panelControlDeps();
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, "CLI_NOT_FOUND");
    const control = await this.bootControl("stop");
    if (control !== null) {
      const refused = await this.runControl(control, "stop");
      if (refused !== null)
        return refused;
      if (await this.awaitPanelSilent()) {
        this.clientCache = null;
        this.tokenProof = null;
        return { ok: true, detail: `the panel was stopped by its ${control.mechanism} entry; the servers it supervised stopped with it` };
      }
      const fallback = await stopPanel(deps);
      this.clientCache = null;
      this.tokenProof = null;
      return fallback;
    }
    const result = await stopPanel(deps);
    this.clientCache = null;
    this.tokenProof = null;
    return result;
  }
  /**
   * Replace an answering panel with the preferred copy.
   *
   * Two questions have to be answered, and they are not the same one:
   *
   * *Does a panel come back?* Only an `autostart` entry starts one, and the entry that does it
   * is the managed one. *Does this session survive?* `down` stops every non-persistent server,
   * so a session the panel spawned without `persistent` would not be there to see it.
   *
   * The work goes to a detached helper that outlives this process, and it stops and starts the
   * panel **through the installed entry** when one supervises it — see `spawnTakeover`.
   */
  async takeoverPanel(force = false) {
    const { resolution } = await this.cli();
    const deps = await this.panelControlDeps();
    if (deps.launch === null)
      throw new HomeHostedError(resolution.status.detail, "CLI_NOT_FOUND");
    const runtime = this.runtime();
    if (runtime === null || !await probePanel(runtime.url))
      return await this.startPanelNow();
    if (runtime.version !== null && resolution.status.version !== null && runtime.version === resolution.status.version) {
      return { ok: true, detail: `the answering panel is already ${runtime.version}`, url: runtime.url, version: runtime.version };
    }
    const live = await this.liveEntries();
    const managed = live.get(this.options.defaultEntryId) ?? null;
    const managedStartsAtBoot = managed !== null && managed.config.autostart === true;
    if (!force) {
      if (!managedStartsAtBoot) {
        throw new HomeHostedError(
          `replacing the panel stops it, and only an autostart entry starts one again: adopt the "${this.options.defaultEntryId}" entry with autostart first, or pass force`,
          "TAKEOVER_UNSAFE"
        );
      }
      const selfId = this.selfEntryId();
      const self = selfId === null ? null : live.get(selfId) ?? null;
      if (selfId !== null && (self?.config.persistent ?? false) !== true) {
        throw new HomeHostedError(
          `this session runs as the panel's "${selfId}" server and is not persistent, so replacing the panel would stop it: make that entry persistent first, or pass force`,
          "TAKEOVER_UNSAFE"
        );
      }
    }
    const stop = await this.bootControl("stop");
    const start = await this.bootControl("start");
    const control = stop !== null && start !== null ? { mechanism: stop.mechanism, stop: stop.commands, start: start.commands } : null;
    const result = await spawnTakeover(deps, runtime.pid, { control });
    this.clientCache = null;
    this.tokenProof = null;
    return result;
  }
  /**
   * Install the pinned range globally, so the `global` preference has a copy to run.
   *
   * The cache is **dropped** rather than left to expire: it holds the answer for the current
   * `prefer`, and a `global` install immediately followed by a status read would otherwise
   * serve a cached "not found" for up to a minute — the person installs the thing and the page
   * still says it is missing.
   */
  async installGlobalCli() {
    const result = await (this.options.installGlobal ?? installGlobal)(EXPECTED_RANGE);
    this.cliCache = null;
    return { ok: result.ok, detail: result.detail, output: result.output };
  }
  /**
   * Start the panel because dsh started, when the setting is on and it is not already up.
   *
   * The everyday case this exists for: someone runs dsh to drive their servers and the panel is
   * down, so previously they had to click Start — or configure machine-level autostart for a
   * panel they may only ever use through dsh. Reusing {@link startPanelNow} rather than writing
   * a second `up` is deliberate: that path already probes before spawning, defers to an installed
   * boot entry, and applies the configured port, and a parallel implementation would drift from
   * every one of those rules within a release.
   *
   * It does **not** install a boot entry: that stays the explicit Autostart toggle, because it
   * needs elevation and changes what the machine does outside dsh.
   *
   * Returns the detail for the page, and never throws — a startup that cannot reach a CLI is a
   * sentence on the status card, not a failed dsh start.
   */
  async startPanelWithDsh() {
    const off = (detail) => {
      this.startupStartDetail = detail;
      return { ok: false, detail };
    };
    if (!this.options.settings.get().autostartWithDsh)
      return off("the panel is not started with dsh; that setting is off");
    if (this.panelStoppedByUser)
      return off("the panel was stopped in this session, so it is left down until dsh starts again");
    try {
      const result = await this.startPanelNow();
      this.startupStartDetail = result.detail;
      return result;
    } catch (error) {
      return off(`the panel could not be started: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  /** What the last automatic start did, so the page can report it without doing it again. */
  startupStart() {
    return this.startupStartDetail;
  }
  /** Re-assert an entry that is already installed: a node or CLI upgrade moves the
   * paths a unit was written with, and the fix is to rewrite it.
   *
   * Never installs one that is not there. Installing is a deliberate act — it can
   * need root and it makes this machine start something at boot — so it happens on
   * an explicit click or an approved tool call, not as a side effect of startup.
   */
  async reconcile() {
    if (this.options.surface === "desktop") {
      await this.repairBootEntry();
      await this.migrateBootEntryName();
      return;
    }
    await this.ensureManagedEntry();
    await this.repairManagedCommand();
    await this.repairBootEntry();
    await this.migrateBootEntryName();
  }
  /**
   * An upgrade from a release that named every artifact `home-hosted` leaves
   * that one behind while this state root now writes its own name. Once our own
   * artifact is in place, the old one is retired — otherwise the machine
   * autostarts the panel twice, or from an entry the page no longer reports.
   */
  async migrateBootEntryName() {
    if (!this.options.settings.get().autostart.enabled)
      return;
    const artifact = await this.bootArtifact();
    if ("failure" in artifact || artifact.spec.unitName === LEGACY_BOOT_UNIT_NAME)
      return;
    const spec = artifact.spec;
    try {
      const own = await this.bootStatus();
      if (own.state !== "enabled-running" && own.state !== "enabled-failing" && own.state !== "installed-disabled")
        return;
      await this.retireLegacyBootEntry(spec, own.mechanism ?? void 0);
    } catch {
    }
  }
  /**
   * Put back a managed entry that no longer exists, while its intent still wants
   * autostart. A paused intent is a deliberate stop and is left alone.
   *
   * Called from startup `reconcile()` as well as the status read, because a person
   * who deletes the entry from the panel is looking at the page right then — not
   * at the next plugin start. A failed attempt is not repeated for a while, so a
   * config that cannot be written does not turn every poll into a write.
   */
  async ensureManagedEntry() {
    const { settings } = this.options;
    const id = this.options.defaultEntryId;
    if (this.options.surface === "desktop")
      return;
    if (!settings.get().manageDsh || !settings.intentFor(id).autostart)
      return;
    const now = Date.now();
    if (now - this.entryRecoveryAt < ENTRY_RECOVERY_INTERVAL_MS)
      return;
    this.entryRecoveryAt = now;
    if ((await this.entriesStatus()).every((entry) => entry.intent.id !== id || entry.exists))
      return;
    try {
      await this.writeOwned({ ...settings.intentFor(id), autostart: true });
    } catch {
    }
  }
  /**
   * Re-point a managed `dsh` row that runs the wrong dsh.
   *
   * A row created before the launcher existed, or by an older release that took
   * whatever PATH answered, keeps starting that copy — and no click would fix
   * it, because the plugin only writes the row when the toggle is applied. So
   * the drift is repaired where the entry's existence is already checked, under
   * the same throttle, and only for a row this plugin owns.
   */
  async repairManagedCommand() {
    const id = this.options.defaultEntryId;
    if (this.options.surface === "desktop")
      return;
    if (!this.options.settings.get().manageDsh || !this.options.settings.intentFor(id).autostart)
      return;
    const now = Date.now();
    if (now - this.commandRepairAt < ENTRY_RECOVERY_INTERVAL_MS)
      return;
    this.commandRepairAt = now;
    if (this.snapshots()[id] === void 0)
      return;
    const live = (await this.liveEntries()).get(id)?.config ?? null;
    if (live === null || !needsLauncherRepair(live))
      return;
    const repair = await this.dshCommandRepair(live);
    if (repair === null)
      return;
    try {
      await this.writeOwned({ ...this.options.settings.intentFor(id), autostart: true });
    } catch {
    }
  }
  /** Re-assert the boot entry when the OS still has it but it stopped working. */
  async repairBootEntry() {
    if (!this.options.settings.get().autostart.enabled)
      return;
    const status = await this.bootStatus();
    if (status.state !== "enabled-failing" && status.state !== "installed-disabled")
      return;
    const fileBacked = status.mechanism === "systemd-user" || status.mechanism === "systemd-system" || status.mechanism === "xdg-autostart" || status.mechanism === "launchd-agent" || status.mechanism === "launchd-daemon";
    if (fileBacked && (status.unitPath === null || !fs25.existsSync(status.unitPath)))
      return;
    try {
      await this.installBoot();
    } catch {
    }
  }
  // -------------------------------------------------------------------------
  // Status
  // -------------------------------------------------------------------------
  async status(refresh = false) {
    if (refresh)
      this.refusals.clear();
    let client = null;
    let clientError = null;
    try {
      client = await this.tryClient();
    } catch (error) {
      clientError = error instanceof Error ? error.message : String(error);
    }
    const panel = await this.panelStatus();
    const { resolution, launcher, launcherVersion } = await this.cli();
    const cliDetail = resolution.status.detail;
    const panelVersion = panel.version;
    const cli = {
      ...resolution.status,
      launcherPath: launcher,
      launcherVersion,
      // A panel left running from an older install is the usual reason to see
      // two versions on this page; say so instead of leaving it ambiguous.
      detail: panelVersion !== null && resolution.status.version !== null && panelVersion !== resolution.status.version ? `${cliDetail}; the running panel is ${panelVersion}` : cliDetail
    };
    await this.ensureManagedEntry();
    await this.repairManagedCommand();
    let managedCount;
    let servers = [];
    let lastError = null;
    if (client !== null) {
      try {
        servers = await client.listServers(this.managedWorkspace());
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
      }
    }
    if (client === null || lastError !== null) {
      if (panel.reachable)
        lastError ??= clientError ?? panel.detail;
      const { servers: views, file } = this.fileServers(this.options.home, this.managedWorkspace());
      servers = views;
      managedCount = views.length;
      lastError ??= file.error;
      lastError ??= schemaRefusal(file.raw?.meta, `servers.config.json in ${this.managedWorkspace()}`, !file.exists);
    }
    return {
      defaultEntryId: this.options.defaultEntryId,
      lanAddress: detectLanAddress(),
      surface: this.options.surface ?? "web",
      workspace: this.managedWorkspace(),
      workspaces: await this.workspaceSummaries(this.options.home, client, managedCount).catch(() => []),
      legacyRoot: isLegacyRoot(this.options.home),
      panel,
      panelRoot: this.options.home,
      panelRootSource: this.options.panelHomeSource ?? "instance",
      bootUnitName: bootUnitName(this.options.stateDir),
      instances: await this.instances(refresh),
      boot: await this.bootStatus(),
      entries: this.describeEntries(new Map(servers.map((view) => [view.id, { view, config: view.config }]))),
      servers,
      settings: this.options.settings.get(),
      cli,
      lastError
    };
  }
  // -------------------------------------------------------------------------
  // Endpoint dispatch
  // -------------------------------------------------------------------------
  /**
   * Which workspace an endpoint call acts on. A caller may name any workspace the
   * panel serves; omitted means the one this plugin manages, which for another
   * panel is its default.
   */
  callWorkspace(input, home, foreign) {
    const named = typeof input.workspace === "string" ? input.workspace.trim() : "";
    if (named.length > 0) {
      if (!isWorkspaceId(named))
        throw new HomeHostedError(`"${named}" is not a workspace id (expected ^[a-z0-9][a-z0-9_-]*$)`, "INVALID_WORKSPACE");
      return named;
    }
    return foreign ? defaultWorkspace(home) : this.managedWorkspace();
  }
  /**
   * A mechanism a caller named, or `undefined` for "let the host choose".
   *
   * The cast this replaced accepted any string, so a mistyped `systemd_user` reached the
   * ladder, found no provider and came back as **"no boot mechanism is available on linux"** —
   * false, since mechanisms are available, and silent about the actual mistake. Naming what
   * would be accepted is the fix; the list comes from the shared constant, so this cannot
   * suggest a mechanism that does not exist.
   */
  mechanismArg(requested) {
    if (requested === void 0 || requested === null || requested === "")
      return void 0;
    if (!isBootMechanismName(requested)) {
      const known = BOOT_MECHANISM_NAMES.join(", ");
      throw new HomeHostedError(
        `${JSON.stringify(requested)} is not a boot mechanism; one of ${known} \u2014 omit it to let the host choose`,
        "INVALID_MECHANISM"
      );
    }
    return requested;
  }
  async call(endpoint, payload) {
    const input = payload ?? {};
    const suggestion = suggestName(String(endpoint), RPC_ENDPOINT_NAMES);
    const meant = suggestion === null ? "" : `; did you mean "${suggestion}"?`;
    if (typeof input.home === "string" && input.home.trim().length > 0 && FOREIGN_MECHANISMS[endpoint] === void 0) {
      throw new HomeHostedError(
        `"${endpoint}" is about the panel this plugin manages and cannot be aimed at another one`,
        "INSTANCE_UNSUPPORTED"
      );
    }
    switch (endpoint) {
      case "status":
        return await this.status(input.refresh === true);
      case "settings.update": {
        const patch = input.patch ?? {};
        this.options.settings.update(patch);
        if (patch.dshSkill !== void 0)
          await this.skillSync;
        return await this.status();
      }
      case "workspaces.list": {
        const target = await this.targetHome(input.home);
        if (target.foreign) {
          this.mechanismFor(endpoint, input.via);
          return await this.workspaceSummaries(target.home, input.via === "file" ? null : await this.storedForeignClient(target.home));
        }
        return await this.workspaceSummaries(target.home, await this.tryClient().catch(() => null));
      }
      case "servers.list": {
        const target = await this.targetHome(input.home);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (!target.foreign) {
          const client2 = await this.tryClient();
          return client2 === null ? this.fileServers(target.home, workspace).servers : await client2.listServers(workspace);
        }
        const via = this.mechanismFor("servers.list", input.via);
        if (via === "api")
          return await (await this.foreignClient(target.home)).listServers(workspace);
        const client = input.via === void 0 ? await this.storedForeignClient(target.home) : null;
        if (client !== null) {
          try {
            return await client.listServers(workspace);
          } catch (error) {
            if (error instanceof PanelError && error.status !== null && error.status < 500 && error.status !== 401 && error.status !== 403 && error.code !== "AUTH_REQUIRED")
              throw error;
          }
        }
        return this.listForeign(target.home, workspace);
      }
      case "servers.get":
        return await (await this.requireClient()).getServer(String(input.id), this.callWorkspace(input, this.options.home, false));
      case "servers.create": {
        const entry = input.entry;
        if (typeof entry?.id !== "string" || !ENTRY_ID_PATTERN.test(entry.id))
          throw new HomeHostedError("a server entry needs an id matching ^[a-z0-9][a-z0-9_-]*$", "INVALID_ID");
        const target = await this.targetHome(input.home);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (!target.foreign)
          return await (await this.requireClient()).createServer(entry, workspace);
        return this.mechanismFor("servers.create", input.via) === "api" ? await (await this.foreignClient(target.home)).createServer(entry, workspace) : this.createForeign(target.home, entry, workspace);
      }
      case "servers.update": {
        const target = await this.targetHome(input.home);
        const id = String(input.id);
        const patch = input.patch ?? {};
        const refusal = nullGroupRefusal(patch, SERVER_MERGE_KEYS);
        if (refusal !== null)
          throw new HomeHostedError(refusal, "INVALID_PATCH");
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (!target.foreign)
          return await (await this.requireClient()).updateServer(id, patch, workspace);
        return this.mechanismFor("servers.update", input.via) === "api" ? await (await this.foreignClient(target.home)).updateServer(id, patch, workspace) : this.updateForeign(target.home, id, patch, workspace);
      }
      case "servers.delete": {
        const id = String(input.id);
        const target = await this.targetHome(input.home);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (target.foreign) {
          return this.mechanismFor("servers.delete", input.via) === "api" ? await (await this.foreignClient(target.home)).deleteServer(id, workspace).then(() => ({ id, workspace, home: target.home, via: "api" })) : this.deleteForeign(target.home, id, workspace);
        }
        if (id === this.selfEntryId()) {
          throw new HomeHostedError(
            `"${id}" is the entry this very process runs as, and deleting it stops this session; pause it (autostart off) or restore it instead`,
            "SELF_ENTRY"
          );
        }
        await (await this.requireClient()).deleteServer(id, workspace);
        return { id, workspace };
      }
      case "servers.start": {
        const target = await this.targetHome(input.home);
        const id = String(input.id);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (target.foreign) {
          if (this.mechanismFor("servers.start", input.via) === "api") {
            await (await this.foreignClient(target.home)).startServer(id, workspace);
            return { home: target.home, workspace, id, action: "start", via: "api" };
          }
          return await this.lifecycleForeign(target.home, "start", id, workspace);
        }
        await (await this.requireClient()).startServer(id, workspace);
        return await this.entriesStatus();
      }
      case "servers.stop": {
        const target = await this.targetHome(input.home);
        const id = String(input.id);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (target.foreign) {
          if (this.mechanismFor("servers.stop", input.via) === "api") {
            await (await this.foreignClient(target.home)).stopServer(id, workspace);
            return { home: target.home, workspace, id, action: "stop", via: "api" };
          }
          return await this.lifecycleForeign(target.home, "stop", id, workspace);
        }
        await (await this.requireClient()).stopServer(id, workspace);
        return await this.entriesStatus();
      }
      case "servers.restart": {
        const target = await this.targetHome(input.home);
        const id = String(input.id);
        const workspace = this.callWorkspace(input, target.home, target.foreign);
        if (target.foreign) {
          if (this.mechanismFor("servers.restart", input.via) === "api") {
            await (await this.foreignClient(target.home)).restartServer(id, workspace);
            return { home: target.home, workspace, id, action: "restart", via: "api" };
          }
          return await this.lifecycleForeign(target.home, "restart", id, workspace);
        }
        if (input.handoff === true)
          return await this.handoffDsh(id, workspace);
        await (await this.requireClient()).restartServer(id, workspace);
        return await this.entriesStatus();
      }
      case "servers.freePort":
        return await (await this.requireClient()).freePort(String(input.id), this.callWorkspace(input, this.options.home, false));
      case "entries.apply": {
        const intents = Array.isArray(input.intents) ? input.intents : [];
        return await this.applyIntents(intents);
      }
      case "entries.remove":
        return await this.removeManagedEntry(String(input.id));
      case "entries.restore":
        return await this.restoreEntry(String(input.id));
      case "ui.manage": {
        const target = await this.targetHome(input.home);
        if (target.foreign)
          this.mechanismFor("ui.manage", input.via);
        return await this.uiManage(
          input.action,
          {
            file: typeof input.file === "string" ? input.file : void 0,
            asset: typeof input.asset === "string" ? input.asset : void 0,
            repo: typeof input.repo === "string" ? input.repo : void 0,
            tag: typeof input.tag === "string" ? input.tag : void 0
          },
          target.foreign ? target.home : void 0
        );
      }
      case "boot.install":
        return await this.installBoot(this.mechanismArg(input.mechanism));
      case "boot.uninstall":
        return await this.uninstallBoot(this.mechanismArg(input.mechanism));
      case "boot.verify":
        return await this.bootStatus();
      case "panel.start":
        return await this.thenSharedAccount(this.startPanelNow());
      case "panel.stop":
        this.panelStoppedByUser = true;
        return await this.stopPanelNow();
      case "panel.takeover":
        return await this.thenSharedAccount(this.takeoverPanel(input.force === true));
      case "panel.portHolders":
        return await this.portHoldersNow(typeof input.port === "number" ? input.port : void 0);
      case "panel.claimPort":
        return await this.claimPortNow(typeof input.port === "number" ? input.port : void 0);
      case "panel.reclaimToken":
        return await this.reclaimPanelToken();
      /**
       * The locked-out recovery path: the panel's own `account reset`, so a person who cannot
       * sign in does not also need a terminal. Returns the new secret once.
       *
       * The account is named explicitly and never left to the CLI's `recoveryTarget`. That
       * target picks the highest-ranked `admin` account, and the one an earlier release of this
       * plugin minted is exactly that shape — enabled, admin, all workspaces — so a bare
       * `account reset` would replace the plugin's credential instead of the person's and report success while locking
       * the plugin out of the panel it manages.
       */
      case "panel.resetPassword": {
        const reset = await resetPanelPassword({
          home: this.options.home,
          accountId: defaultAccountId(this.options.home, PROGRAM_ACCOUNT_IDS),
          exec: async (args, env) => await this.cliExec(args, env)
        });
        if (!reset.ok)
          throw new HomeHostedError(reset.detail, "PASSWORD_NOT_RESET");
        return { ok: true, password: reset.password, detail: reset.detail };
      }
      /**
       * The panel's console, read from disk: no session, no API token, and no
       * dependence on the panel answering. This is the diagnostic that still works
       * in the case it exists for — a panel that is up but misbehaving.
       */
      case "panel.console": {
        const requested = typeof input.lines === "number" ? input.lines : Number.NaN;
        const lines = Number.isFinite(requested) ? Math.min(Math.max(Math.trunc(requested), 0), CONSOLE_MAX_LINES) : CONSOLE_DEFAULT_LINES;
        return readPanelConsole(this.options.home, { lines });
      }
      /**
       * The agent skill the panel CLI publishes. It belongs to whichever `home-hosted` CLI drives
       * this panel, so a name other than this one is read by that CLI or not at all.
       */
      case "skills.manage": {
        const action = input.action;
        if (action !== "status" && action !== "install" && action !== "uninstall")
          throw new HomeHostedError("skills.manage takes action status, install or uninstall", "BAD_REQUEST");
        return await this.skillsManage(action);
      }
      case "cli.installGlobal":
        return await this.installGlobalCli();
      default:
        throw new HomeHostedError(`unknown endpoint "${String(endpoint)}"${meant}`, "UNKNOWN_ENDPOINT");
    }
  }
};
function detectLanAddress() {
  try {
    for (const entries of Object.values(os6.networkInterfaces())) {
      const ipv4 = entries?.find((entry) => entry.family === "IPv4" && !entry.internal);
      if (ipv4) return ipv4.address;
    }
  } catch {
  }
  return null;
}

// src/home-hosted/instances-notice.ts
var INSTANCES_CONTEXT_ORDER = 130;
function instancesContextText(instances, enabled) {
  return enabled ? instancesNoticeText(instances) ?? "" : "";
}
function registerInstancesNotice(ctx, deps) {
  ctx.inject(["systemPrompt"], (scoped) => {
    const prompt = scoped.systemPrompt;
    if (typeof prompt?.context !== "function")
      return;
    scoped.effect(() => prompt.context({
      name: "dsh-home-hosted:instances",
      order: INSTANCES_CONTEXT_ORDER,
      text: () => instancesContextText(deps.instances(), deps.enabled())
    }), "dsh-home-hosted: instance notice");
  });
}

// src/home-hosted/web-notice.ts
var STOCK_UNAUTHORIZED = "dsh web authentication required; reopen the URL printed by dsh web.";
function authNoticeBody(logUrl) {
  if (logUrl === null)
    return `${STOCK_UNAUTHORIZED}
`;
  return `${STOCK_UNAUTHORIZED}
home-hosted: the URL with its token is in the dsh log at ${logUrl}. An authentication plugin can sign you in seamlessly instead.
`;
}
function wrap(auth, logUrlOf) {
  const original = auth.writeUnauthorized.bind(auth);
  auth.writeUnauthorized = (req, res) => {
    const response = res;
    const end = response.end;
    if (typeof end !== "function" || response.writableEnded === true) {
      original(req, res);
      return;
    }
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      try {
        response.end = end;
      } catch {
      }
    };
    try {
      response.end = (...args) => {
        restore();
        const [chunk, ...rest] = args;
        let body = chunk;
        if (typeof chunk === "string" && chunk.trim() === STOCK_UNAUTHORIZED) {
          try {
            body = authNoticeBody(logUrlOf());
          } catch {
            body = chunk;
          }
        }
        return end.call(response, body, ...rest);
      };
    } catch {
      original(req, res);
      return;
    }
    try {
      response.once?.("finish", restore);
      response.once?.("close", restore);
    } catch {
    }
    original(req, res);
  };
  return () => {
    auth.writeUnauthorized = original;
  };
}
function registerAuthNotice(ctx, logUrlOf) {
  ctx.inject(["connection"], (scoped) => {
    scoped.effect(() => {
      const connection = scoped.get("connection");
      const auth = connection?.browserAuth;
      if (typeof auth?.writeUnauthorized !== "function")
        return () => {
        };
      return wrap(auth, logUrlOf);
    }, "dsh-home-hosted: sign-in notice");
  });
}

// src/settings.ts
var TOOL_TO_CLASS = {
  servers_lifecycle: "lifecycle",
  servers_edit: "config",
  maintenance: "maintenance"
};
function approvalClass(value) {
  if (typeof value !== "string")
    return null;
  if (APPROVAL_CLASSES.includes(value))
    return value;
  return TOOL_TO_CLASS[value] ?? null;
}
function panelHome(value) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}
function normalizeIntent(value, fallbackId) {
  const base = defaultIntent(typeof value?.id === "string" && value.id.length > 0 ? value.id : fallbackId);
  return {
    id: base.id,
    autostart: typeof value?.autostart === "boolean" ? value.autostart : base.autostart,
    // Absent means a stored intent from before persistence existed: it wants it.
    persistent: typeof value?.persistent === "boolean" ? value.persistent : base.persistent,
    // Only a policy the panel's own schema parses may reach the config it boots from.
    onPortConflict: isOnPortConflict(value?.onPortConflict) ? value.onPortConflict : base.onPortConflict,
    stopKillPortHolders: typeof value?.stopKillPortHolders === "boolean" ? value.stopKillPortHolders : base.stopKillPortHolders
  };
}
var PRE_MERGE_SETTINGS_VERSION = 2;
function isBootMechanism(value) {
  return value === "auto" || isBootMechanismName(value);
}
function isBootAttempt(value) {
  return isRecord(value);
}
function normalize(raw, fallbackEntryId) {
  const entries = Array.isArray(raw?.entries) ? raw.entries.map((intent) => normalizeIntent(intent, fallbackEntryId)) : [];
  const declaredAuto = Array.isArray(raw?.agentTools?.autoApprove) ? raw.agentTools.autoApprove : null;
  const autoApprove = declaredAuto === null ? [...DEFAULT_SETTINGS.agentTools.autoApprove] : [...new Set(declaredAuto.map(approvalClass).filter((value) => value !== null))];
  const legacyFile = (typeof raw?.version === "number" ? raw.version : 1) < PRE_MERGE_SETTINGS_VERSION;
  const attempt = raw?.autostart?.lastAttempt;
  return {
    version: SETTINGS_VERSION,
    autostart: {
      enabled: raw?.autostart?.enabled === true,
      mechanism: isBootMechanism(raw?.autostart?.mechanism) ? raw.autostart.mechanism : "auto",
      ...isBootAttempt(attempt) ? { lastAttempt: attempt } : {}
    },
    // A pre-0.2.0 file expressed management only by holding an intent for the
    // harness entry; the page's toggle needs the flag it never had.
    manageDsh: raw?.manageDsh === true || legacyFile && entries.some((entry) => entry.id === fallbackEntryId),
    entries,
    panel: {
      // An integer in range, or nothing: the panel's schema rejects anything else,
      // and a value it cannot parse stops it booting at all.
      port: typeof raw?.panel?.port === "number" && Number.isInteger(raw.panel.port) && raw.panel.port >= 1 && raw.panel.port <= 65535 ? raw.panel.port : null,
      home: panelHome(raw?.panel?.home)
    },
    // Absent means on: dsh sessions should know the panel this plugin installs.
    dshSkill: raw?.dshSkill === void 0 ? DEFAULT_SETTINGS.dshSkill : raw.dshSkill === true,
    authNotice: raw?.authNotice === void 0 ? DEFAULT_SETTINGS.authNotice : raw.authNotice === true,
    // Absent means on: a plugin that owns one panel should say so by default.
    instancesNotice: raw?.instancesNotice === void 0 ? DEFAULT_SETTINGS.instancesNotice : raw.instancesNotice === true,
    /**
     * Absent means on, deliberately: an existing file predates this setting, and the
     * behaviour it enables is what those installs already wanted — a panel they use
     * through dsh, reachable without clicking Start. Only an explicit `false` turns it
     * off, so a person who opts out keeps that choice across upgrades.
     */
    autostartWithDsh: raw?.autostartWithDsh === void 0 ? DEFAULT_SETTINGS.autostartWithDsh : raw.autostartWithDsh === true,
    uiStyle: raw?.uiStyle === "compact" ? "compact" : "detailed",
    agentTools: {
      // Absent means on. An explicit false is honoured: it is the person switching the whole
      // surface off to keep it out of the model's context.
      enabled: raw?.agentTools?.enabled === void 0 ? DEFAULT_SETTINGS.agentTools.enabled : raw.agentTools.enabled === true,
      // Absent means ask about everything; a list names what runs without asking.
      autoApprove
    },
    cli: {
      prefer: raw?.cli?.prefer === "global" ? "global" : "pinned"
    }
  };
}
var SettingsStore = class {
  constructor(file, fallbackEntryId) {
    this.file = file;
    this.fallbackEntryId = fallbackEntryId;
    this.current = normalize(readJson(file), fallbackEntryId);
  }
  file;
  fallbackEntryId;
  current;
  listeners = /* @__PURE__ */ new Set();
  get() {
    return this.current;
  }
  /** The intent for an entry, materialising the default when it has none yet. */
  intentFor(id) {
    return this.current.entries.find((entry) => entry.id === id) ?? defaultIntent(id);
  }
  update(patch) {
    const next = normalize({
      // A patch is not a legacy file: the migration belongs to reading one.
      version: SETTINGS_VERSION,
      autostart: { ...this.current.autostart, ...patch.autostart ?? {} },
      manageDsh: patch.manageDsh ?? this.current.manageDsh,
      entries: patch.entries ?? this.current.entries,
      panel: { ...this.current.panel, ...patch.panel ?? {} },
      authNotice: patch.authNotice ?? this.current.authNotice,
      dshSkill: patch.dshSkill ?? this.current.dshSkill,
      instancesNotice: patch.instancesNotice ?? this.current.instancesNotice,
      autostartWithDsh: patch.autostartWithDsh ?? this.current.autostartWithDsh,
      uiStyle: patch.uiStyle ?? this.current.uiStyle,
      agentTools: { ...this.current.agentTools, ...patch.agentTools ?? {} },
      cli: { ...this.current.cli, ...patch.cli ?? {} }
    }, this.fallbackEntryId);
    this.current = next;
    writeJsonAtomic(this.file, next, 384);
    for (const listener of this.listeners)
      listener(next);
    return next;
  }
  onChange(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
};

// src/util/report-network.ts
function excludeReportNetwork(platform, surface, report) {
  if (platform !== "linux" || surface !== "web" || report?.excludeNetwork !== false)
    return () => {
    };
  report.excludeNetwork = true;
  return () => {
    report.excludeNetwork = false;
  };
}

// src/util/surface.ts
function readSurface(ctx) {
  try {
    const profile = ctx.get("profileContext");
    return profile?.name === "desktop" ? "desktop" : "web";
  } catch {
    return "web";
  }
}

// src/index.ts
var name = "dsh-home-hosted";
var inject = [];
var START_WITH_DSH_DELAY_MS = 2500;
function apply(ctx, config) {
  const surface = readSurface(ctx);
  ctx.effect(
    () => excludeReportNetwork(process.platform, surface, process.report),
    "dsh-home-hosted: avoid synchronous DNS during Linux session startup"
  );
  const resolved = {
    stateDir: config?.stateDir,
    homeHostedCommand: config?.homeHostedCommand,
    defaultEntryId: config?.defaultEntryId ?? "dsh",
    instanceRoots: config?.instanceRoots ?? []
  };
  const stateDir = pluginStateDir(resolved.stateDir);
  ensureDir(stateDir, 448);
  const settings = new SettingsStore(path23.join(stateDir, "settings.json"), resolved.defaultEntryId);
  const panel = resolveHomeHostedHome(stateDir, process.env, void 0, settings.get().panel.home);
  const service = new HomeHostedService(ctx, {
    home: panel.home,
    panelHomeSource: panel.source,
    stateDir,
    homeHostedCommand: resolved.homeHostedCommand,
    defaultEntryId: resolved.defaultEntryId,
    instanceRoots: resolved.instanceRoots,
    surface,
    settings
  });
  registerRpc(ctx, service);
  ctx.effect(() => settings.onChange((next) => {
    if (resolveHomeHostedHome(stateDir, process.env, void 0, next.panel.home).home === panel.home)
      return;
    setTimeout(() => {
      void ctx.fiber.restart().catch(() => {
      });
    }, 250);
  }), "dsh-home-hosted: reload on a new panel root");
  registerAgentTools(ctx, service, settings);
  registerInstancesNotice(ctx, {
    instances: () => service.instancesNow(),
    enabled: () => settings.get().instancesNotice
  });
  registerAuthNotice(ctx, () => settings.get().authNotice ? service.panelLogUrl() : null);
  void service.instances().catch(() => {
  });
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.reconcile().catch(() => {
      });
    }, 5e3);
    return () => clearTimeout(timer);
  }, "dsh-home-hosted: startup reconcile");
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.startPanelWithDsh().catch(() => {
      }).then(async () => await service.ensureSharedAccount());
    }, START_WITH_DSH_DELAY_MS);
    return () => clearTimeout(timer);
  }, "dsh-home-hosted: start the panel with dsh");
  ctx.effect(() => {
    const timer = setTimeout(() => {
      void service.ensureDshSkill().catch(() => {
      });
    }, START_WITH_DSH_DELAY_MS);
    let last = settings.get().dshSkill;
    const off = settings.onChange((next) => {
      if (next.dshSkill === last)
        return;
      last = next.dshSkill;
      void service.ensureDshSkill().catch(() => {
      });
    });
    return () => {
      clearTimeout(timer);
      off();
    };
  }, "dsh-home-hosted: the dsh skill");
}
export {
  Config,
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
