/**
 * The value after a flag (`--x v` or `--x=v`), or undefined. Only the words before `--` count: after
 * it come the declared server's own arguments, whose `--home` is not this CLI's.
 */
export function flagValue(args: readonly string[], name: string): string | undefined {
  const end = args.indexOf('--')
  const words = end === -1 ? args : args.slice(0, end)
  for (let index = 0; index < words.length; index++) {
    const word = words[index]!
    if (word === name)
      return words[index + 1]
    if (word.startsWith(`${name}=`))
      return word.slice(name.length + 1)
  }
  return undefined
}

export interface PeeledArgs {
  /** The words left for the command itself. */
  rest: string[]
  home?: string
  /** Why these words mean one thing here and another to the CLI. */
  problem?: string
}

/**
 * Take `--home` and `--project` off the way the CLI does before it reads anything else: anywhere, each
 * with the next word as its value whatever that word is. Reading `--home --help` as a request for help
 * would let the command behind it through unasked.
 */
export function peelDirFlags(args: readonly string[]): PeeledArgs {
  const rest: string[] = []
  let home: string | undefined
  for (let index = 0; index < args.length; index++) {
    const word = args[index]!
    const name = word.split('=', 1)[0]!
    if (name !== '--home' && name !== '--project') {
      rest.push(word)
      continue
    }
    if (rest.includes('--'))
      return { rest, problem: `some home-hosted releases take a ${name} after \`--\` as their own, and would act on another panel` }
    const value = word === name ? args[++index] : word.slice(name.length + 1)
    if (value === undefined || value.length === 0 || value.startsWith('-'))
      return { rest, problem: `${name} needs a directory` }
    if (name === '--home')
      home = value
  }
  return { rest, home }
}
