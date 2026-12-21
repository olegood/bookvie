// Story 20.1 Finished spines step back (automate). `momentLook` is the one
// mapping from a finish moment's stage to what its spine on Home's slice and
// its segment in the Sequence pane show (AR107); both call it, so they move in
// the same commit. The e2e leaves read its result through pixels and motions;
// this pins the mapping itself, stage by stage, for a first finish and a re-read.
//
// - `settled`: `null`, the static look from the view.
// - `base`: the unread outline for a first finish at `from` and `filling`,
//   faded from `full` on; faded at every stage for a re-read.
// - `level`: `fromLevel` (the old fill, or the re-ink) at `from`, the top after.
// - `faded`: only at `fading`. `motion`: `fill` at `filling`, `fade` at `fading`.

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { type FinishStage, momentLook } from './useFinishMoment.ts'

describe('Story 20.1 Finished spines step back (automate): momentLook', () => {
  test('[P1] a first finish fills the unread outline from its old fill to the top, then fades it, then draws the view', () => {
    const first = { reread: false, fromLevel: 40 }
    assert.deepEqual(momentLook('from', first), { base: 'outline', level: 40, faded: false, motion: null })
    assert.deepEqual(momentLook('filling', first), { base: 'outline', level: 'top', faded: false, motion: 'fill' })
    assert.deepEqual(momentLook('full', first), { base: 'faded', level: 'top', faded: false, motion: null })
    assert.deepEqual(momentLook('fading', first), { base: 'faded', level: 'top', faded: true, motion: 'fade' })
    assert.equal(momentLook('settled', first), null)
  })

  test('[P1] a re-read fills its re-ink on the faded spine from fromLevel to the top, then fades it, then draws the view', () => {
    const reread = { reread: true, fromLevel: 12 }
    assert.deepEqual(momentLook('from', reread), { base: 'faded', level: 12, faded: false, motion: null })
    assert.deepEqual(momentLook('filling', reread), { base: 'faded', level: 'top', faded: false, motion: 'fill' })
    assert.deepEqual(momentLook('full', reread), { base: 'faded', level: 'top', faded: false, motion: null })
    assert.deepEqual(momentLook('fading', reread), { base: 'faded', level: 'top', faded: true, motion: 'fade' })
    assert.equal(momentLook('settled', reread), null)
  })

  test('[P2] the start level is carried as given at from, 0 and 100 included, and replaced by the top at every later stage', () => {
    const later: FinishStage[] = ['filling', 'full', 'fading']
    for (const reread of [false, true]) {
      for (const fromLevel of [0, 100]) {
        assert.equal(
          momentLook('from', { reread, fromLevel })?.level,
          fromLevel,
          `from, reread ${reread}, ${fromLevel}`,
        )
        for (const stage of later) {
          assert.equal(
            momentLook(stage, { reread, fromLevel })?.level,
            'top',
            `${stage}, reread ${reread}, ${fromLevel}`,
          )
        }
        assert.equal(momentLook('settled', { reread, fromLevel }), null, `settled, reread ${reread}, ${fromLevel}`)
      }
    }
  })
})
