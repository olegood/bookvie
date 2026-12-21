// Story 20.1 Finished spines step back (ATDD). `lib/finishedLook` turns a
// view's two facts, `finished` and `percent`, into the finished look: faded
// (= finished), stamped (= finished; drawn on covers only) and the re-ink
// level (`percent` when finished and above 0, else none) (AR102).
//
// `finishedLook(finished, percent)` returns `null` for "nothing", else
// `{ faded: true, stamped: true, reink: number | null }`.

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { finishedLook } from './finishedLook.ts'

describe('Story 20.1 Finished spines step back (ATDD)', () => {
  test('[P0] AC-4 finishedLook gives nothing for an unfinished Book, faded and stamped for a finished one, and re-inks only a percent above 0', () => {
    // The criterion: a finished Book re-read at 12% is faded, stamped and re-inked to 12.
    assert.deepEqual(finishedLook(true, 12), { faded: true, stamped: true, reink: 12 })

    // A Book never finished gets nothing, whatever its percent.
    assert.equal(finishedLook(false, 40), null)
    assert.equal(finishedLook(false, null), null)
    // No current Reading, and a re-read at 0% (or queued in Up next, not started): faded and stamped, no re-ink, no line.
    assert.deepEqual(finishedLook(true, null), { faded: true, stamped: true, reink: null })
    assert.deepEqual(finishedLook(true, 0), { faded: true, stamped: true, reink: null })
    // The edges: 1% re-inks, 100% (a re-read on its last page, not yet finished) re-inks in full.
    assert.deepEqual(finishedLook(true, 1), { faded: true, stamped: true, reink: 1 })
    assert.deepEqual(finishedLook(true, 100), { faded: true, stamped: true, reink: 100 })
  })
})
