/**
 * The panel's own console output, read straight from disk.
 *
 * This is the one diagnostic that works when nothing else does: `up` redirects the
 * daemon's stdout and stderr into `<root>/.hh/.logs/home-hosted.log`, and a panel
 * that is running but misbehaving is exactly when its API is unreachable and its
 * token is hardest to come by. So it is a file read — no session, no API token,
 * no CLI, and no dependence on the panel answering.
 *
 * The path here mirrors home-hosted's own `daemonLogPath` rather than importing it:
 * this plugin supports panels of several releases, and only the layout is a
 * contract, not that helper's location.
 */
import fs from 'node:fs'
import path from 'node:path'
import { errorMessage } from '../util/error.js'
import { hhDir } from './layout.js'

/** Where a panel under `home` writes its console. */
export function panelConsolePath(home: string): string {
  return path.join(hhDir(home), '.logs', 'home-hosted.log')
}

export interface PanelConsoleRead {
  /** The live log's path, so a person can read the rest of it themselves. */
  path: string
  /** Oldest first. */
  lines: string[]
  /** A real read failure; a missing log is not one. */
  error: string | null
}

/**
 * The last `lines` lines of the panel console, oldest first.
 *
 * `lines <= 0` means the whole log. One rotation is read too (`<log>.1`, which the
 * panel writes with `rotateLog`), because the end of the file that just rotated
 * away is usually where a crash is.
 */
export function readPanelConsole(home: string, options: { lines?: number } = {}): PanelConsoleRead {
  const file = panelConsolePath(home)
  const limit = options.lines ?? 50

  // A counted request reads only as much of the tail as it needs, growing the window
  // when lines are long — rather than loading a 5 MB console to show 20 lines of it.
  const current: ReadResult = limit > 0 ? readTail(file, limit) : readWhole(file)
  if (current.error !== null)
    return { path: file, lines: [], error: current.error }

  if (limit <= 0) {
    const rotated = readWhole(`${file}.1`)
    // A rotated file that cannot be read is not a failure: the live log answered.
    return { path: file, lines: joinRotation(rotated, current.lines), error: null }
  }

  // `limit + 1` separators, because the file's own trailing newline terminates no line —
  // the same test the panel's `logs` makes. Counting *lines* instead would stop short
  // when `.1` is unterminated, since its last line merges into this file's first and
  // the answer then holds one fewer line than asked for.
  if (current.newlines >= limit + 1)
    return { path: file, lines: current.lines.slice(-limit), error: null }

  // The live log is short of the request, so the rotated one supplies the rest.
  const rotated = readWhole(`${file}.1`)
  return { path: file, lines: joinRotation(rotated, current.lines).slice(-limit), error: null }
}

/**
 * The two files' lines as concatenating them would join them.
 *
 * `.1`'s last line is unterminated whenever the panel was killed mid-write, and it and the current
 * file's first line are then **one** line, as the panel's own `logs` shows it.
 */
function joinRotation(rotated: ReadResult, current: string[]): string[] {
  if (!rotated.unterminated || rotated.lines.length === 0 || current.length === 0)
    return [...rotated.lines, ...current]
  return [...rotated.lines.slice(0, -1), `${rotated.lines[rotated.lines.length - 1]}${current[0]}`, ...current.slice(1)]
}

interface ReadResult {
  lines: string[]
  /** Separators seen, so a caller can tell whether it holds `limit` *complete* lines. */
  newlines: number
  /** True when the file does not end in a newline, so its last line is partial. */
  unterminated: boolean
  error: string | null
}

/** `fs.readFileSync` decodes as UTF-8 and replaces invalid bytes, so raw output is safe. */
function readWhole(file: string): ReadResult {
  if (!fs.existsSync(file))
    return { lines: [], newlines: 0, unterminated: false, error: null }
  try {
    const bytes = fs.readFileSync(file)
    const text = bytes.toString('utf8')
    return { lines: splitLines(text), newlines: countNewlines(bytes), unterminated: text.length > 0 && !text.endsWith('\n'), error: null }
  }
  catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: errorMessage(error) }
  }
}

/** One backward read's size; `readTail` takes as many blocks as the request needs. */
const TAIL_BLOCK_BYTES = 64 * 1024

/**
 * `0x0A` bytes in a block. A newline cannot occur inside a multi-byte UTF-8 sequence, so a block
 * can be counted without decoding it, which could split a character at its edge.
 */
function countNewlines(block: Uint8Array): number {
  let count = 0
  for (let index = 0; index < block.length; index += 1) {
    if (block[index] === 10)
      count += 1
  }
  return count
}

/**
 * The last `limit` lines, read backwards from the end of the file.
 *
 * The window grows until `limit` complete lines are present or the file start is reached, because
 * a line's length is unbounded. `limit` is positive here; `readWhole` serves the whole log.
 */
function readTail(file: string, limit: number): ReadResult {
  if (!fs.existsSync(file))
    return { lines: [], newlines: 0, unterminated: false, error: null }
  let fd: number
  try {
    fd = fs.openSync(file, 'r')
  }
  catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: errorMessage(error) }
  }
  try {
    const stat = fs.fstatSync(fd)
    if (!stat.isFile())
      throw new Error('The panel console path is not a regular file')
    const size = stat.size
    if (size === 0)
      return { lines: [], newlines: 0, unterminated: false, error: null }

    let end = size
    let newlines = 0
    const blocks: Buffer[] = []
    // `limit + 1` separators, because a file's own trailing newline terminates no line.
    while (end > 0 && newlines < limit + 1) {
      const start = Math.max(0, end - TAIL_BLOCK_BYTES)
      const length = end - start
      const buffer = Buffer.alloc(length)
      fs.readSync(fd, buffer, 0, length, start)
      newlines += countNewlines(buffer)
      blocks.unshift(buffer)
      end = start
    }

    // Decoded once, over the assembled bytes: a block boundary can split a character.
    const text = Buffer.concat(blocks).toString('utf8')

    // A block boundary can land mid-line; the loop only exits once `limit + 1`
    // separators are present, so at least `limit` complete lines follow the
    // fragment and the trailing `slice(-limit)` can never reach it.
    return { lines: splitLines(text).slice(-limit), newlines, unterminated: false, error: null }
  }
  catch (error) {
    return { lines: [], newlines: 0, unterminated: false, error: errorMessage(error) }
  }
  finally {
    fs.closeSync(fd)
  }
}

/**
 * Split on the trailing newline rather than after it: a log file ends with one, so
 * a plain `split('\n')` leaves an empty last element and quietly returns one fewer
 * line than asked for. Home-hosted's own `readLogLines` makes the same correction.
 */
function splitLines(text: string): string[] {
  const lines = text.split('\n')
  if (lines.length > 0 && lines[lines.length - 1] === '')
    lines.pop()
  return lines
}
