import fs from 'node:fs'
import path from 'node:path'
import { run, type RunOptions } from '../../src/util/exec.js'

/** Use the same invocation as the boot entry on each host. */
export function runLauncher(file: string, args: string[], options?: RunOptions) {
  return process.platform === 'win32' ? run(process.execPath, [file, ...args], options) : run(file, args, options)
}

/** A distinct interpreter path lets the script prove which node actually ran it. */
export function recordingNode(dir: string, script: string) {
  const node = path.join(dir, process.platform === 'win32' ? 'recorder.exe' : 'recorder')
  const marker = path.join(dir, 'node-ran')
  try {
    fs.linkSync(process.execPath, node)
  }
  catch {
    // The CI temp directory may be on a different volume.
    fs.copyFileSync(process.execPath, node)
    fs.chmodSync(node, 0o755)
  }
  const source = fs.readFileSync(script, 'utf8').replace(/^#!.*\n/, '')
  fs.writeFileSync(script, `import { writeFileSync } from 'node:fs'
writeFileSync(${JSON.stringify(marker)}, process.execPath)
${source}`)
  return { path: node, marker }
}
