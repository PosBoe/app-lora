// newSequence numbers the requests of one loader. next() starts a request
// and returns isLatest, which stays true until the loader starts another.
// A loader uses it so a slow answer to an old request cannot replace the
// answer to the newest one.
export function newSequence() {
  let latest = 0
  return {
    next(): () => boolean {
      const request = ++latest
      return () => request === latest
    },
  }
}
