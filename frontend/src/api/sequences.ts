// Sequence intents (AD-23): each form is one `intent` part with the keys the
// server reads. Names are sent as typed: the server trims and checks them.
// Each sender resolves after the views have refetched.

import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import type { IntentResult } from './envelope.ts'
import { sendIntent } from './intents.ts'

function intentForm(intent: object): FormData {
  const form = new FormData()
  form.set('intent', JSON.stringify(intent))
  return form
}

/** Sends `create-sequence` with its Books in order (none or one from the app); answers `ids.sequenceId`. */
export function createSequence(client: QueryClient, name: string, bookIds: readonly string[]): Promise<IntentResult> {
  return sendIntent(client, 'create-sequence', intentForm({ name, bookIds }))
}

export function useCreateSequence(): (name: string, bookIds: readonly string[]) => Promise<IntentResult> {
  const client = useQueryClient()
  return (name, bookIds) => createSequence(client, name, bookIds)
}

export function renameSequence(client: QueryClient, sequenceId: string, name: string): Promise<IntentResult> {
  return sendIntent(client, 'rename-sequence', intentForm({ sequenceId, name }))
}

export function useRenameSequence(): (sequenceId: string, name: string) => Promise<IntentResult> {
  const client = useQueryClient()
  return (sequenceId, name) => renameSequence(client, sequenceId, name)
}

/** Sends `add-to-sequence`: the Book goes to the end; `movedFrom` says which sequence it left. */
export function addToSequence(client: QueryClient, sequenceId: string, bookId: string): Promise<IntentResult> {
  return sendIntent(client, 'add-to-sequence', intentForm({ sequenceId, bookId }))
}

export function useAddToSequence(): (sequenceId: string, bookId: string) => Promise<IntentResult> {
  const client = useQueryClient()
  return (sequenceId, bookId) => addToSequence(client, sequenceId, bookId)
}

export function removeFromSequence(client: QueryClient, sequenceId: string, bookId: string): Promise<IntentResult> {
  return sendIntent(client, 'remove-from-sequence', intentForm({ sequenceId, bookId }))
}

export function useRemoveFromSequence(): (sequenceId: string, bookId: string) => Promise<IntentResult> {
  const client = useQueryClient()
  return (sequenceId, bookId) => removeFromSequence(client, sequenceId, bookId)
}

/** Sends `reorder-sequence` with the whole order; refused when its Books have changed since. */
export function reorderSequence(
  client: QueryClient,
  sequenceId: string,
  bookIds: readonly string[],
): Promise<IntentResult> {
  return sendIntent(client, 'reorder-sequence', intentForm({ sequenceId, bookIds }))
}

export function useReorderSequence(): (sequenceId: string, bookIds: readonly string[]) => Promise<IntentResult> {
  const client = useQueryClient()
  return (sequenceId, bookIds) => reorderSequence(client, sequenceId, bookIds)
}

export function removeSequence(client: QueryClient, sequenceId: string): Promise<IntentResult> {
  return sendIntent(client, 'remove-sequence', intentForm({ sequenceId }))
}

export function useRemoveSequence(): (sequenceId: string) => Promise<IntentResult> {
  const client = useQueryClient()
  return (sequenceId) => removeSequence(client, sequenceId)
}
