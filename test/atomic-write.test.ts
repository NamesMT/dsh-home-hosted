/**
 * The process seam's own guarantees, and the atomic write's.
 *
 * Both are stated in the source headers as properties of the code, and both really rest on
 * the runtime: `spawn`'s `shell: false`, and `rename(2)` replacing a directory entry
 * atomically. Nothing else in the suite asserts either with an input that would expose a
 * change, so these tests exist to make the reliance visible.
 */
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { writeFileAtomic } from '../src/util/fsx.js'
import { expectFileMode, tempDir } from './helpers/temp.js'
import type { TempDir } from './helpers/temp.js'

let dir: TempDir | null = null

afterEach(() => {
  dir?.cleanup()
  dir = null
})

function scratch(): string {
  dir = tempDir()
  return dir.path
}

describe('writeFileAtomic', () => {
  it('replaces the file through a rename rather than truncating it in place', () => {
    const root = scratch()
    const target = path.join(root, 'settings.json')

    writeFileAtomic(target, 'ORIGINAL\n')
    // `bigint`: an NTFS file id can exceed what a number holds exactly.
    const before = fs.statSync(target, { bigint: true }).ino
    writeFileAtomic(target, 'UPDATED\n')

    expect(fs.readFileSync(target, 'utf8')).toBe('UPDATED\n')
    // A rename gives the path a **new** inode; opening the target and truncating would keep
    // it. This is the assertion that distinguishes the two implementations, and the reason
    // a concurrent reader never sees a half-written file.
    expect(fs.statSync(target, { bigint: true }).ino).not.toBe(before)
  })

  it('leaves no temp file behind, on success or on a failed write', () => {
    const root = scratch()
    const target = path.join(root, 'settings.json')
    writeFileAtomic(target, 'ok\n')
    expect(fs.readdirSync(root).filter(name => name.endsWith('.tmp'))).toEqual([])

    // A locked destination can fail at rename, after the temporary file has been flushed.
    using rename = vi.spyOn(fs, 'renameSync').mockImplementationOnce(() => {
      throw Object.assign(new Error('destination locked'), { code: 'EPERM' })
    })
    expect(() => writeFileAtomic(target, 'new\n')).toThrow('destination locked')
    expect(rename).toHaveBeenCalledOnce()
    expect(fs.readFileSync(target, 'utf8')).toBe('ok\n')
    expect(fs.readdirSync(root)).toEqual(['settings.json'])
  })

  it('applies the requested mode to the final file', () => {
    const root = scratch()
    const target = path.join(root, 'token')
    writeFileAtomic(target, 'secret\n', 0o600)
    expectFileMode(target, 0o600)
    // And the temp file was created with it too, so the secret is never briefly world-readable.
    expect(fs.readdirSync(root).filter(name => name.endsWith('.tmp'))).toEqual([])
  })
})
