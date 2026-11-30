import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { pruneRecentlyViewed, readRecentlyViewed, recordView } from './recentlyViewed.ts'

// Story 18.3 Viewing a Book counts as use, in this browser (AR83).

const scope = globalThis as { window?: unknown }
const KEY = 'bookvie.recentlyViewed'
const NOON = '2026-10-28T12:00:00.000Z'

/** A storage holding `value` under the key, recording every write. */
function withStored(value: string | null): [string, string][] {
  const written: [string, string][] = []
  scope.window = {
    localStorage: {
      getItem: (key: string) => (key === KEY ? value : null),
      setItem: (key: string, next: string) => void written.push([key, next]),
    },
  }
  return written
}

function withThrowingStorage(): void {
  const fail = () => {
    throw new Error('denied')
  }
  scope.window = { localStorage: { getItem: fail, setItem: fail } }
}

afterEach(() => {
  delete scope.window
})

describe('reading recently viewed', () => {
  it('reads the stored views', () => {
    withStored(JSON.stringify({ a: NOON, b: '2026-10-28T13:00:00+01:00' }))
    assert.deepEqual(readRecentlyViewed(), { a: NOON, b: '2026-10-28T13:00:00+01:00' })
  })

  it('gives no views when the key is absent or storage throws', () => {
    withStored(null)
    assert.deepEqual(readRecentlyViewed(), {})
    withThrowingStorage()
    assert.deepEqual(readRecentlyViewed(), {})
  })

  it('gives no views for a value that isn’t an object', () => {
    for (const junk of ['not json', '"text"', '42', 'null', '[]', `["${NOON}"]`, 'true']) {
      withStored(junk)
      assert.deepEqual(readRecentlyViewed(), {}, junk)
    }
  })

  it('ignores a bad entry alone', () => {
    withStored(JSON.stringify({ a: NOON, b: 'not a time', c: 42, d: null, e: { at: NOON }, f: '' }))
    assert.deepEqual(readRecentlyViewed(), { a: NOON })
  })
})

describe('recording a view', () => {
  it('stores the browser’s now as ISO under the Book’s id, keeping every other entry as it is', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-10-28T13:07:11.123Z') })
    const written = withStored(JSON.stringify({ a: NOON, b: 'not a time' }))
    recordView('c')
    assert.equal(written.length, 1)
    assert.equal(written[0][0], KEY)
    assert.deepEqual(JSON.parse(written[0][1]), { a: NOON, b: 'not a time', c: '2026-10-28T13:07:11.123Z' })
  })

  it('replaces an earlier view of the same Book', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-10-28T14:00:00.000Z') })
    const written = withStored(JSON.stringify({ a: NOON }))
    recordView('a')
    assert.deepEqual(JSON.parse(written[0][1]), { a: '2026-10-28T14:00:00.000Z' })
  })

  it('starts afresh over a missing key or junk', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse(NOON) })
    for (const value of [null, 'not json', '[]']) {
      const written = withStored(value)
      recordView('a')
      assert.deepEqual(JSON.parse(written[0][1]), { a: NOON }, String(value))
    }
  })

  it('swallows storage that throws', () => {
    withThrowingStorage()
    assert.doesNotThrow(() => recordView('a'))
  })
})

describe('pruning recently viewed', () => {
  it('drops ids not kept, keeping the other entries as stored, a bad value included', () => {
    const written = withStored(JSON.stringify({ a: NOON, b: 'not a time', gone: NOON }))
    pruneRecentlyViewed(new Set(['a', 'b']))
    assert.equal(written.length, 1)
    assert.equal(written[0][0], KEY)
    assert.deepEqual(JSON.parse(written[0][1]), { a: NOON, b: 'not a time' })
  })

  it('writes nothing when no id is dropped', () => {
    const written = withStored(`{ "a" : "${NOON}" }`)
    pruneRecentlyViewed(new Set(['a', 'b']))
    assert.deepEqual(written, [])
  })

  it('never writes a missing key, an empty object or junk', () => {
    for (const value of [null, '{}', 'not json', '"text"', '42', 'null', '[]']) {
      const written = withStored(value)
      pruneRecentlyViewed(new Set())
      assert.deepEqual(written, [], String(value))
    }
  })

  it('swallows storage that throws', () => {
    withThrowingStorage()
    assert.doesNotThrow(() => pruneRecentlyViewed(new Set()))
  })
})
