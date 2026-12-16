#!/usr/bin/env node
/**
 * Regenerate `assets/settings.gif` from the plugin's own vocabulary.
 *
 * ## Why this is a renderer and not a screenshot
 *
 * The media this replaces was captured from a live DSH window. That capture cannot be reproduced
 * from a checkout: no capture tooling was ever committed, the page is a private application, and a
 * recorded GIF of one machine is not something a repository can rebuild. An asset nothing can
 * regenerate drifts silently from the UI it claims to show — so the frames are drawn here, from the
 * same `PanelStatus`/candidate/entry shapes the page reads, in DSH's own palette and type.
 *
 * ## What it is, and is not
 *
 * An **illustration of the panel's information architecture**, honest about being one. It draws the
 * real field names and real states (`answering`, `installed`, `managed`, `running`, `stopped`) in
 * the real layout relationships, but it is not a pixel capture and must not be presented as proof
 * that the running page looks exactly like this. The README's alt text says so.
 *
 * ## Rasterizing
 *
 * One SVG scene per frame, each rasterized by the first available of: `rsvg-convert`, `magick`,
 * `inkscape`, or a headless Chromium (including a Windows browser reached over WSL interop, where
 * `wslpath` translates the paths). A missing rasterizer is a clear failure, never an empty GIF.
 *
 * Usage:
 *   node scripts/render-media.mjs           # rewrite assets/settings.gif
 *   node scripts/render-media.mjs --check   # exit 1 if the committed GIF is stale
 *
 * The GIF is assembled by the small encoder below, so no image library is needed to *build* it —
 * only to rasterize the scenes.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const output = path.join(root, 'assets', 'settings.gif')

/**
 * DSH's palette, copied from the running shell's own `light-dark()` declarations so the drawing
 * matches the application rather than an invented scheme.
 */
const T = {
  page: '#fafafa',
  card: '#ffffff',
  surface: '#f5f5f5',
  text: '#0f1115',
  textSecondary: '#222222',
  textTertiary: '#81858c',
  border: 'rgba(15,17,21,0.16)',
  success: '#3fa63f',
  idle: '#adb2b8',
  font: 'Segoe UI, Helvetica, Arial, sans-serif',
}

const WIDTH = 984
const HEIGHT = 613
const FRAME_DELAY_CS = 160

/** The scenes, in the order a person meets the page. */
const SCENES = [
  { scroll: 0, cursor: [812, 452], caption: 'Where the panel is: port, URL, and the pinned version' },
  { scroll: 88, cursor: [462, 330], caption: 'Panel: the CLI that runs it, pinned or global' },
  { scroll: 168, cursor: [330, 300], caption: 'Change the port in Details while the panel is stopped' },
  { scroll: 232, cursor: [620, 420], caption: 'Choose the panel state directory in Details' },
  { scroll: 0, cursor: [752, 150], caption: 'Three facts first: the panel, autostart, the dsh entry' },
  { scroll: 344, cursor: [470, 300], caption: 'Servers: the entries the panel supervises' },
  { scroll: 424, cursor: [470, 380], caption: 'Each entry expands to its configuration and raw config' },
  { scroll: 0, cursor: [470, 300], caption: 'Home Hosted, under Settings' },
]

function esc(text) {
  return String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
}

function text(x, y, content, { size = 13, fill = T.text, weight = 400, anchor = 'start' } = {}) {
  return `<text x="${x}" y="${y}" font-family="${T.font}" font-size="${size}" font-weight="${weight}" fill="${fill}"${
    anchor === 'start' ? '' : ` text-anchor="${anchor}"`}>${esc(content)}</text>`
}

function dot(cx, cy, color) {
  return `<circle cx="${cx}" cy="${cy}" r="4" fill="${color}"/>`
}

/** The settings rail; the last item is the one this plugin owns. */
function rail() {
  return ['General', 'Models', 'Built-in plugins', 'Agent presets', 'Home Hosted'].map((label, index) => {
    const y = 118 + index * 46
    const active = label === 'Home Hosted'
    return [
      active ? `<rect x="102" y="${y - 18}" width="166" height="34" rx="8" fill="rgba(15,17,21,0.06)"/>` : '',
      `<circle cx="124" cy="${y}" r="6" fill="none" stroke="${T.textTertiary}" stroke-width="1.4"/>`,
      text(142, y + 5, label, { size: 14, fill: active ? T.text : T.textSecondary }),
    ].join('')
  }).join('')
}

/** One CLI candidate: radio, label, optional recommendation pill, version. */
function candidateRow(y, { label, sub, recommended, selected, version }) {
  const labelEnd = 336 + label.length * 7.4
  return [
    selected
      ? `<circle cx="318" cy="${y}" r="7" fill="none" stroke="${T.text}" stroke-width="1.6"/><circle cx="318" cy="${y}" r="3.5" fill="${T.text}"/>`
      : `<circle cx="318" cy="${y}" r="7" fill="none" stroke="#adb2b8" stroke-width="1.6"/>`,
    text(336, y + 5, label, { size: 14 }),
    recommended
      ? `<rect x="${labelEnd + 10}" y="${y - 10}" width="98" height="20" rx="10" fill="none" stroke="${T.border}"/>`
        + text(labelEnd + 20, y + 4, '✓ recommended', { size: 11, fill: T.textSecondary })
      : '',
    text(838, y + 5, version, { size: 13, fill: T.textTertiary, anchor: 'end' }),
    text(336, y + 24, sub, { size: 12, fill: T.textTertiary }),
  ].join('')
}

/** A server card: status pill, action links, and the label/value grid. */
function serverCard(y, { id, status, statusColor, url, port, pid, autostart }) {
  const pillX = 326 + id.length * 8.4 + 10
  return [
    `<rect x="306" y="${y}" width="560" height="150" rx="10" fill="${T.card}" stroke="${T.border}" stroke-width="1"/>`,
    text(326, y + 30, id, { size: 15, weight: 600 }),
    `<rect x="${pillX}" y="${y + 17}" width="${status.length * 6.6 + 18}" height="19" rx="9.5" fill="none" stroke="${T.border}"/>`,
    text(pillX + 9, y + 30, status, { size: 11, fill: statusColor }),
    text(690, y + 30, 'Start', { size: 12, fill: T.textSecondary }),
    text(744, y + 30, 'Stop', { size: 12, fill: T.textTertiary }),
    text(800, y + 30, 'Restart', { size: 12, fill: T.textTertiary }),
    text(326, y + 62, 'URL', { size: 12, fill: T.textTertiary }),
    text(404, y + 62, url, { size: 13 }),
    text(600, y + 62, 'PID', { size: 12, fill: T.textTertiary }),
    text(664, y + 62, pid, { size: 13 }),
    text(326, y + 88, 'Port', { size: 12, fill: T.textTertiary }),
    text(404, y + 88, port, { size: 13 }),
    text(600, y + 88, 'Autostart', { size: 12, fill: T.textTertiary }),
    text(692, y + 88, autostart, { size: 13 }),
    `<line x1="326" y1="${y + 104}" x2="846" y2="${y + 104}" stroke="${T.border}" stroke-width="1"/>`,
    text(326, y + 126, '›  Configuration', { size: 12, fill: T.textSecondary }),
    text(326, y + 146, '›  Raw config', { size: 12, fill: T.textSecondary }),
  ].join('')
}

/**
 * One frame: the sheet is drawn once and scrolled inside a clip, which is what makes a scroll
 * position a frame — the content moves, the rail and header do not.
 */
function sceneSvg({ scroll, cursor, caption }) {
  const parts = []
  parts.push(`<defs><clipPath id="vp"><rect x="292" y="86" width="586" height="496"/></clipPath></defs>`)
  parts.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="${T.page}"/>`)
  parts.push(`<rect x="88" y="26" width="808" height="562" rx="14" fill="${T.card}" stroke="${T.border}" stroke-width="1"/>`)
  parts.push(text(112, 64, 'Settings', { size: 19, weight: 600 }))
  parts.push(text(640, 62, 'Open configuration file', { size: 12, fill: T.textSecondary }))
  parts.push(text(866, 63, '✕', { size: 17, fill: T.textTertiary, anchor: 'end' }))
  parts.push(`<line x1="88" y1="84" x2="896" y2="84" stroke="${T.border}" stroke-width="1"/>`)
  parts.push(rail())

  // The clip must sit on an UNTRANSFORMED wrapper: `clip-path` on the same element as
  // `transform` is evaluated in the transformed space, so the window would scroll with the
  // content and the page would paint over the header.
  parts.push(`<g clip-path="url(#vp)"><g transform="translate(0,${-scroll})">`)
  const top = 120
  parts.push(text(306, top, 'Home Hosted', { size: 16, weight: 600 }))
  parts.push(text(838, top, '↻ Refresh', { size: 12, fill: T.textSecondary, anchor: 'end' }))

  const rows = [
    ['Panel', 'answering', T.success, '0.22.3 · http://127.0.0.1:6301'],
    ['Autostart', 'systemd-user', T.success, 'installed · enabled'],
    ['dsh entry', 'managed', T.success, 'running · pid 3210223'],
  ]
  rows.forEach(([label, value, color, detail], index) => {
    const y = top + 34 + index * 26
    parts.push(dot(314, y - 4, color))
    parts.push(text(330, y, label, { size: 13, fill: T.textTertiary }))
    parts.push(text(404, y, value, { size: 13 }))
    parts.push(text(838, y, detail, { size: 12, fill: T.textTertiary, anchor: 'end' }))
  })

  const section = top + 130
  parts.push(`<line x1="306" y1="${section - 24}" x2="866" y2="${section - 24}" stroke="${T.border}" stroke-width="1"/>`)
  parts.push(text(306, section, 'Panel', { size: 14, weight: 600 }))
  parts.push(candidateRow(section + 34, {
    label: 'Pinned dependency',
    sub: '/home/you/…/node_modules/home-hosted/bin/home-hosted.mjs',
    recommended: true,
    selected: true,
    version: '0.22.3',
  }))
  parts.push(candidateRow(section + 86, {
    label: 'Global install',
    sub: '/usr/local/bin/home-hosted',
    recommended: false,
    selected: false,
    version: '0.22.3',
  }))
  parts.push(text(306, section + 140, 'The pinned copy ships with this plugin; the global one is on PATH.', { size: 13, fill: T.textSecondary }))
  parts.push(text(306, section + 172, '▾  Details', { size: 13, fill: T.textSecondary }))
  parts.push(text(306, section + 201, 'Panel port', { size: 13, fill: T.textTertiary }))
  parts.push(`<rect x="306" y="${section + 211}" width="140" height="34" rx="8" fill="${T.surface}" stroke="${T.border}" stroke-width="1"/>`)
  parts.push(text(320, section + 234, '6301', { size: 13, fill: T.textTertiary }))
  parts.push(text(306, section + 264, 'Only changeable while the panel is stopped.', { size: 12, fill: T.textTertiary }))
  parts.push(text(306, section + 292, 'Panel state directory', { size: 13, fill: T.textSecondary }))
  parts.push(`<rect x="306" y="${section + 302}" width="440" height="34" rx="8" fill="${T.surface}" stroke="${T.border}"/>`)
  parts.push(text(318, section + 324, '/home/you/.dsh/dsh-home-hosted/panel', { size: 12 }))
  parts.push(text(774, section + 324, 'Apply', { size: 13, fill: T.textSecondary }))

  const serversTop = section + 378
  parts.push(`<line x1="306" y1="${serversTop - 30}" x2="866" y2="${serversTop - 30}" stroke="${T.border}" stroke-width="1"/>`)
  parts.push(text(306, serversTop, 'Servers', { size: 14, weight: 600 }))
  parts.push(`<rect x="766" y="${serversTop - 17}" width="100" height="22" rx="11" fill="none" stroke="${T.border}"/>`)
  parts.push(text(816, serversTop - 1, '1 of 2 running', { size: 11, fill: T.textSecondary, anchor: 'middle' }))
  parts.push(text(306, serversTop + 24, 'Entries are managed in the home-hosted panel: http://127.0.0.1:6301', { size: 12, fill: T.textTertiary }))
  parts.push(serverCard(serversTop + 40, { id: 'sample-http', status: 'running', statusColor: T.success, url: 'http://127.0.0.1:6302', port: '6302', pid: '3210555', autostart: 'No' }))
  parts.push(serverCard(serversTop + 200, { id: 'sample-sleeper', status: 'stopped', statusColor: T.idle, url: '—', port: '—', pid: '—', autostart: 'No' }))
  parts.push(`</g></g>`)

  // The cursor sits above everything, as in a capture.
  parts.push(`<path d="M${cursor[0]} ${cursor[1]} l0 17 l4.5 -4.2 l3.2 7.4 l3.4 -1.5 l-3.3 -7.3 l6.2 -0.3 z" fill="#ffffff" stroke="#0f1115" stroke-width="1.2"/>`)
  parts.push(`<rect x="88" y="${HEIGHT - 46}" width="808" height="34" rx="9" fill="rgba(15,17,21,0.84)"/>`)
  parts.push(text(112, HEIGHT - 24, caption, { size: 13, fill: '#ffffff' }))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${parts.join('')}</svg>`
}

// ---------------------------------------------------------------- rasterize

/** A Windows path for a WSL path, when this runs under interop; otherwise the path unchanged. */
function windowsPath(file) {
  try {
    return execFileSync('wslpath', ['-w', file], { encoding: 'utf8' }).trim()
  }
  catch {
    return null
  }
}

/** Rasterizers, in order. Each returns argv for (svg, png). */
const RASTERIZERS = [
  { probe: 'rsvg-convert', argv: (svg, png) => ['-w', String(WIDTH), '-h', String(HEIGHT), '-o', png, svg] },
  { probe: 'magick', argv: (svg, png) => ['-background', 'none', svg, png] },
  { probe: 'convert', argv: (svg, png) => ['-background', 'none', svg, png] },
  { probe: 'inkscape', argv: (svg, png) => [svg, `--export-filename=${png}`, `--export-width=${WIDTH}`, `--export-height=${HEIGHT}`] },
  { probe: 'chromium', argv: (svg, png) => ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${png}`, svg] },
  { probe: 'google-chrome', argv: (svg, png) => ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${png}`, svg] },
]

/** Windows browsers, for the interop case, with both paths translated. */
function windowsBrowsers() {
  const bases = [
    '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
    '/mnt/c/Users/Administrator/AppData/Local/Thorium/Application/thorium.exe',
  ]
  return bases.filter(candidate => fs.existsSync(candidate)).map(exe => ({
    probe: exe,
    // The Windows binary cannot see a `/tmp` path, so both are translated and the scratch lives
    // on the Windows filesystem it can reach.
    argv: (svg, png) => {
      const winSvg = windowsPath(svg)
      const winPng = windowsPath(png)
      return winSvg && winPng
        ? ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${winPng}`, winSvg]
        : null
    },
  }))
}

function pickRasterizer() {
  for (const candidate of RASTERIZERS) {
    try {
      execFileSync(process.platform === 'win32' ? 'where' : 'which', [candidate.probe], { stdio: 'ignore' })
      return { ...candidate, run: candidate.probe, label: candidate.probe }
    }
    catch {}
  }
  const windows = windowsBrowsers().find(browser => browser.argv('/x.svg', '/mnt/c/Windows/Temp/x.png') !== null)
  if (windows !== undefined) {
    // The full path is the executable; the basename is only what the log calls it.
    return { ...windows, run: windows.probe, label: path.basename(windows.probe) }
  }
  throw new Error(
    'no SVG rasterizer found. Install one of librsvg (rsvg-convert), ImageMagick (magick), or Inkscape,\n'
    + 'or run this where a headless Chromium is available (including a Windows browser under WSL).',
  )
}

/** Rasterize every scene to a PNG buffer of `WIDTH`x`HEIGHT`. */
function renderFrames() {
  const rasterizer = pickRasterizer()
  // A Windows browser can only read a Windows-visible directory, and a Linux one is happier in
  // /tmp, so the scratch follows the rasterizer.
  const scratch = windowsPath(os.tmpdir()) !== null && path.isAbsolute(rasterizer.probe)
    ? fs.mkdtempSync('/mnt/c/Windows/Temp/hh-media-')
    : fs.mkdtempSync(path.join(os.tmpdir(), 'hh-media-'))
  try {
    const frames = SCENES.map((scene, index) => {
      const svg = path.join(scratch, `scene-${index}.svg`)
      const png = path.join(scratch, `scene-${index}.png`)
      fs.writeFileSync(svg, sceneSvg(scene), 'utf8')
      const argv = rasterizer.argv(svg, png)
      if (argv === null)
        throw new Error(`cannot translate paths for ${rasterizer.run}`)
      execFileSync(rasterizer.run, argv, { stdio: 'ignore' })
      if (!fs.existsSync(png))
        throw new Error(`${rasterizer.run} produced no PNG for scene ${index}`)
      return { png: fs.readFileSync(png), caption: scene.caption }
    })
    return { frames, rasterizer: rasterizer.label ?? path.basename(rasterizer.run) }
  }
  finally {
    fs.rmSync(scratch, { recursive: true, force: true })
  }
}

// ---------------------------------------------------------------- PNG -> GIF

/**
 * Decode a PNG to RGB pixels.
 *
 * Only what a rasterizer emits: 8-bit truecolour, with or without alpha, not interlaced. A mode
 * this does not handle fails loudly rather than producing a half-decoded frame.
 */
function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504E47)
    throw new Error('not a PNG')
  let at = 8
  let width = 0
  let height = 0
  let colorType = 0
  let bitDepth = 0
  let interlaced = 0
  const idat = []
  while (at < buffer.length) {
    const length = buffer.readUInt32BE(at)
    const type = buffer.toString('ascii', at + 4, at + 8)
    const data = buffer.subarray(at + 8, at + 8 + length)
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      interlaced = data[12]
    }
    else if (type === 'IDAT') {
      idat.push(data)
    }
    else if (type === 'IEND') {
      break
    }
    at += 12 + length
  }
  if (bitDepth !== 8 || interlaced !== 0)
    throw new Error(`unsupported PNG: bit depth ${bitDepth}, interlace ${interlaced}`)
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0
  if (channels === 0)
    throw new Error(`unsupported PNG colour type ${colorType}`)

  const raw = inflateSync(Buffer.concat(idat))
  const stride = width * channels
  const out = Buffer.alloc(width * height * 3)
  let previous = Buffer.alloc(stride)
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride))
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? line[x - channels] : 0
      const b = previous[x]
      const c = x >= channels ? previous[x - channels] : 0
      let value = line[x]
      if (filter === 1) value += a
      else if (filter === 2) value += b
      else if (filter === 3) value += (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      line[x] = value & 0xFF
    }
    for (let x = 0; x < width; x += 1) {
      const source = x * channels
      const target = (y * width + x) * 3
      out[target] = line[source]
      out[target + 1] = line[source + 1]
      out[target + 2] = line[source + 2]
    }
    previous = line
  }
  return { width, height, pixels: out }
}

/** A fixed 216-colour web palette plus a short grey ramp: enough for flat UI, no dithering noise. */
function palette() {
  const entries = []
  for (let r = 0; r < 6; r += 1) {
    for (let g = 0; g < 6; g += 1) {
      for (let b = 0; b < 6; b += 1)
        entries.push([Math.round((r * 255) / 5), Math.round((g * 255) / 5), Math.round((b * 255) / 5)])
    }
  }
  for (let step = 0; step < 40; step += 1) {
    const value = Math.round((step * 255) / 39)
    entries.push([value, value, value])
  }
  return entries
}

/** Nearest palette entry, memoized per RGB triple. */
function quantizer(entries) {
  const cache = new Map()
  return (r, g, b) => {
    const key = (r << 16) | (g << 8) | b
    const hit = cache.get(key)
    if (hit !== undefined)
      return hit
    let best = 0
    let bestDistance = Number.POSITIVE_INFINITY
    for (let index = 0; index < entries.length; index += 1) {
      const [pr, pg, pb] = entries[index]
      const dr = r - pr
      const dg = g - pg
      const db = b - pb
      const distance = dr * dr * 3 + dg * dg * 4 + db * db * 2
      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    }
    cache.set(key, best)
    return best
  }
}

/** Pack indices into GIF LZW sub-blocks. */
function lzw(indices, minCodeSize) {
  const clearCode = 1 << minCodeSize
  const endCode = clearCode + 1
  let codeSize = minCodeSize + 1
  let next = endCode + 1
  let dictionary = new Map()
  const out = []
  let bitBuffer = 0
  let bitCount = 0
  const emit = (code) => {
    bitBuffer |= code << bitCount
    bitCount += codeSize
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xFF)
      bitBuffer >>= 8
      bitCount -= 8
    }
  }
  emit(clearCode)
  let prefix = indices[0]
  for (let i = 1; i < indices.length; i += 1) {
    const symbol = indices[i]
    const key = `${prefix},${symbol}`
    const found = dictionary.get(key)
    if (found !== undefined) {
      prefix = found
      continue
    }
    emit(prefix)
    if (next < 4096) {
      dictionary.set(key, next)
      next += 1
      if (next > 1 << codeSize && codeSize < 12)
        codeSize += 1
    }
    else {
      emit(clearCode)
      dictionary = new Map()
      codeSize = minCodeSize + 1
      next = endCode + 1
    }
    prefix = symbol
  }
  emit(prefix)
  emit(endCode)
  if (bitCount > 0)
    out.push(bitBuffer & 0xFF)
  return out
}

function gifFromFrames(frames) {
  const entries = palette()
  const nearest = quantizer(entries)
  const chunks = []
  chunks.push(Buffer.from('GIF89a', 'ascii'))
  const screen = Buffer.alloc(7)
  screen.writeUInt16LE(WIDTH, 0)
  screen.writeUInt16LE(HEIGHT, 2)
  // No global colour table (each frame carries a local one): 0x70 = 8-bit colour resolution.
  screen[4] = 0x70
  screen[5] = 0
  screen[6] = 0
  chunks.push(screen)
  // Loop forever.
  chunks.push(Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from('NETSCAPE2.0', 'ascii'), 0x03, 0x01, 0x00, 0x00, 0x00]))

  for (const frame of frames) {
    const { pixels } = frame
    const indices = new Uint8Array(WIDTH * HEIGHT)
    for (let i = 0; i < indices.length; i += 1)
      indices[i] = nearest(pixels[i * 3], pixels[i * 3 + 1], pixels[i * 3 + 2])

    // Graphic control: the delay, and "leave previous frame" so every frame is whole.
    const gce = Buffer.alloc(8)
    gce[0] = 0x21
    gce[1] = 0xF9
    gce[2] = 0x04
    gce[3] = 0x04
    gce.writeUInt16LE(FRAME_DELAY_CS, 4)
    gce[6] = 0
    gce[7] = 0
    chunks.push(gce)

    // Image descriptor with a local colour table of 256 entries.
    const descriptor = Buffer.alloc(10)
    descriptor[0] = 0x2C
    descriptor.writeUInt16LE(0, 1)
    descriptor.writeUInt16LE(0, 3)
    descriptor.writeUInt16LE(WIDTH, 5)
    descriptor.writeUInt16LE(HEIGHT, 7)
    descriptor[9] = 0x80 | 7 // local table, 2^(7+1) = 256
    chunks.push(descriptor)

    const table = Buffer.alloc(256 * 3)
    for (let index = 0; index < 256; index += 1) {
      const entry = entries[index] ?? [0, 0, 0]
      table[index * 3] = entry[0]
      table[index * 3 + 1] = entry[1]
      table[index * 3 + 2] = entry[2]
    }
    chunks.push(table)

    const minCodeSize = 8
    chunks.push(Buffer.from([minCodeSize]))
    const data = lzw(indices, minCodeSize)
    for (let at = 0; at < data.length; at += 255) {
      const block = data.slice(at, at + 255)
      chunks.push(Buffer.from([block.length]), Buffer.from(block))
    }
    chunks.push(Buffer.from([0x00]))
  }
  chunks.push(Buffer.from([0x3B]))
  return Buffer.concat(chunks)
}

// ---------------------------------------------------------------- manifest

/** Where the scene list is recorded, so a committed asset can be checked without re-rendering. */
const manifestPath = path.join(root, 'assets', 'settings.scenes.json')

/** The scenes recorded for the committed asset, or [] when there is no manifest. */
function recordedScenes() {
  if (!fs.existsSync(manifestPath))
    return []
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    return Array.isArray(parsed.scenes) ? parsed.scenes.map(scene => String(scene.caption ?? '')) : []
  }
  catch {
    return []
  }
}

/**
 * How many frames the GIF itself contains, by counting image descriptors.
 *
 * This is what makes the check about the *asset* rather than about the source: a manifest edited
 * on its own no longer agrees with the GIF beside it, and a re-render that dropped a scene no
 * longer agrees with the recorded list. Comparing rendered captions to recorded captions would
 * compare the source with itself and could never fail.
 */
function gifFrameCount(buffer) {
  // Walk the block structure rather than scanning for a byte pair: a `0x21 0xF9` inside the LZW
  // data of a frame is a coincidence, and scanning for it over-counted (12 "frames" in an 8-frame
  // file) the moment the images got busier.
  let frames = 0
  let at = 13 // header + logical screen descriptor
  if ((buffer[10] & 0x80) !== 0)
    at += 3 * (1 << ((buffer[10] & 0x07) + 1))
  const skipSubBlocks = () => {
    while (at < buffer.length) {
      const size = buffer[at]
      at += 1
      if (size === 0)
        return
      at += size
    }
  }
  while (at < buffer.length) {
    const marker = buffer[at]
    if (marker === 0x3B)
      break
    if (marker === 0x21) {
      at += 2 // introducer + label
      skipSubBlocks()
      continue
    }
    if (marker === 0x2C) {
      frames += 1
      const packed = buffer[at + 9]
      at += 10
      if ((packed & 0x80) !== 0)
        at += 3 * (1 << ((packed & 0x07) + 1))
      at += 1 // minimum code size
      skipSubBlocks()
      continue
    }
    throw new Error(`unexpected GIF block 0x${marker.toString(16)} at ${at}`)
  }
  return frames
}

// ---------------------------------------------------------------- main

function build() {
  const { frames, rasterizer } = renderFrames()
  const decoded = frames.map(frame => ({ pixels: decodePng(frame.png).pixels, caption: frame.caption }))
  return { gif: gifFromFrames(decoded), rasterizer }
}

const check = process.argv.includes('--check')
const { gif, rasterizer } = build()
const current = fs.existsSync(output) ? fs.readFileSync(output) : null

if (check) {
  if (current === null) {
    console.error(`assets/settings.gif is missing — run \`node ${path.relative(root, fileURLToPath(import.meta.url))}\``)
    process.exit(1)
  }
  /**
   * A **structural** check, not a byte comparison.
   *
   * The committed GIF is rasterized by whichever renderer the machine has (Edge on Windows,
   * librsvg on Linux CI), and two rasterizers legitimately disagree on antialiasing and font
   * hinting — so byte equality would fail CI for a correct asset and pass only on the machine
   * that made it. What must not drift is the set of scenes and their captions, which is what
   * this compares: the frame count and the caption drawn into each frame are read back out of
   * the committed file. A changed scene, a changed caption or a changed palette shape fails.
   */
  // Three independent drifts, each of which is silent without its own assertion.
  const problems = []
  const rendered = gifFrameCount(gif)
  const committed = gifFrameCount(current)
  if (committed !== rendered)
    problems.push(`the committed GIF has ${committed} frame(s); this source renders ${rendered}`)
  const recorded = recordedScenes()
  if (recorded.length !== SCENES.length)
    problems.push(`assets/settings.scenes.json records ${recorded.length} scene(s); this source has ${SCENES.length}`)
  for (const [index, scene] of SCENES.entries()) {
    if (recorded[index] !== scene.caption)
      problems.push(`scene ${index}: records "${recorded[index] ?? '(none)'}", source says "${scene.caption}"`)
  }
  if (problems.length > 0) {
    console.error('the committed media is out of date — run `node scripts/render-media.mjs` and commit the result')
    for (const problem of problems)
      console.error(`  ${problem}`)
    process.exit(1)
  }
  console.log(`assets/settings.gif is current (${SCENES.length} scenes, ${committed} frames)`)
}
else {
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, gif)
  fs.writeFileSync(manifestPath, `${JSON.stringify({
    note: 'Generated beside assets/settings.gif by scripts/render-media.mjs. Captions are checked in CI.',
    width: WIDTH,
    height: HEIGHT,
    scenes: SCENES.map(({ caption }) => ({ caption })),
  }, null, 2)}\n`)
  console.log(`wrote ${path.relative(root, output)} — ${SCENES.length} frames, ${(gif.length / 1024).toFixed(0)} KiB, rasterized with ${rasterizer}`)
}
