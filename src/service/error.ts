/** A refusal with a wire `code`. */
export class HomeHostedError extends Error {
  constructor(message: string, readonly code: string) {
    super(message)
    this.name = 'HomeHostedError'
  }
}
