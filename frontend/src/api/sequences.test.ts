import assert from 'node:assert/strict'
import { afterEach, describe, it, mock } from 'node:test'
import { QueryClient } from '@tanstack/react-query'
import { toIntentResult, type IntentResult } from './envelope.ts'
import {
  addToSequence,
  createSequence,
  removeFromSequence,
  removeSequence,
  renameSequence,
  reorderSequence,
} from './sequences.ts'

describe('the sequence intents', () => {
  afterEach(() => mock.restoreAll())

  const cases: [string, (client: QueryClient) => Promise<IntentResult>, object][] = [
    [
      'create-sequence',
      (client) => createSequence(client, ' Learn Rust ', ['b1']),
      { name: ' Learn Rust ', bookIds: ['b1'] },
    ],
    ['rename-sequence', (client) => renameSequence(client, 's1', 'Rust'), { sequenceId: 's1', name: 'Rust' }],
    ['add-to-sequence', (client) => addToSequence(client, 's1', 'b1'), { sequenceId: 's1', bookId: 'b1' }],
    ['remove-from-sequence', (client) => removeFromSequence(client, 's1', 'b1'), { sequenceId: 's1', bookId: 'b1' }],
    [
      'reorder-sequence',
      (client) => reorderSequence(client, 's1', ['b2', 'b1']),
      { sequenceId: 's1', bookIds: ['b2', 'b1'] },
    ],
    ['remove-sequence', (client) => removeSequence(client, 's1'), { sequenceId: 's1' }],
  ]
  for (const [verb, send, intent] of cases) {
    it(`posts ${verb} with its keys as the intent part`, async () => {
      const fetch = mock.method(globalThis, 'fetch', async (..._args: [string, RequestInit]) =>
        Response.json({ ok: true }),
      )
      const client = new QueryClient()
      assert.deepEqual(await send(client), { kind: 'ok', ids: {}, reachedLastPage: false })
      const [url, init] = fetch.mock.calls[0].arguments
      assert.equal(url, `/api/intents/${verb}`)
      assert.deepEqual(JSON.parse((init!.body as FormData).get('intent') as string), intent)
      client.clear()
    })
  }
})

describe('movedFrom', () => {
  const moved = { bookId: 'b1', sequenceId: 's2', name: 'Leadership' }

  it('is read from the answer', () => {
    const result = toIntentResult(200, { ok: true, ids: { sequenceId: 's1' }, movedFrom: [moved] })
    assert.deepEqual(result, { kind: 'ok', ids: { sequenceId: 's1' }, reachedLastPage: false, movedFrom: [moved] })
  })

  it('is left out when no Book moved, or when an entry is not one', () => {
    for (const movedFrom of [undefined, null, [], [{ bookId: 'b1' }], 'Leadership']) {
      assert.deepEqual(toIntentResult(200, { ok: true, movedFrom }), { kind: 'ok', ids: {}, reachedLastPage: false })
    }
  })
})
