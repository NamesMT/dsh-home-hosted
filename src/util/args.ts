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
