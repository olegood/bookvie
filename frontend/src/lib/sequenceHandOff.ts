// What the Sequences page and an open sequence hand each other across a
// navigation, in the router location state: focus and one `status` line on
// arrival. It is cleared from the history entry once used, so Back, a reload
// or another tab never plays it again.

/** A sequence was just created: its page opens on Search titles. */
export type CreatedState = { sequenceCreated: true }
/** A sequence was just removed on its own page: Sequences says so. */
export type RemovedState = { sequenceRemoved: string }

export function wasCreated(state: unknown): boolean {
  return typeof state === 'object' && state !== null && (state as Partial<CreatedState>).sequenceCreated === true
}

/** The removed sequence's name, or `null` when the state carries none. */
export function removedName(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) return null
  const name = (state as Partial<RemovedState>).sequenceRemoved
  return typeof name === 'string' ? name : null
}

/** Drops a used hand-off from this history entry. */
export function clearSequenceHandOff(): void {
  const entry: unknown = window.history.state
  if (typeof entry !== 'object' || entry === null) return
  const { usr, ...rest } = entry as { usr?: unknown }
  if (wasCreated(usr) || removedName(usr) !== null) window.history.replaceState({ ...rest, usr: null }, '')
}
