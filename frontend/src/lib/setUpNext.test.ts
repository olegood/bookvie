import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  detailOffersSetUpNext,
  detailSetUpNextHint,
  KEEPS_UP_NEXT,
  popoverOffersSetUpNext,
  REPLACES_UP_NEXT,
  SETTING_UP_NEXT,
  upNextStatus,
} from './setUpNext.ts'

describe('upNextStatus', () => {
  it('names the Book now Up next', () => {
    assert.equal(upNextStatus('Fahrenheit 451'), 'Fahrenheit 451 is Up next.')
  })
})

describe('copy', () => {
  it('pins the hints and the busy reason', () => {
    assert.equal(REPLACES_UP_NEXT, 'Replaces the current Up next.')
    assert.equal(KEEPS_UP_NEXT, 'Keeps it Up next when you finish a Book of a sequence.')
    assert.equal(SETTING_UP_NEXT, 'Setting the book as Up next.')
  })
})

const inSequence = { sequence: { id: 's1', name: 'Leadership', place: 2, bookCount: 4 } }
const inNone = { sequence: null }

describe('detailOffersSetUpNext', () => {
  it('is offered for every role but Main and Up next', () => {
    for (const place of [inNone, inSequence]) {
      assert.equal(detailOffersSetUpNext({ role: null, upNextChosenByHand: false, ...place }), true)
      assert.equal(detailOffersSetUpNext({ role: 'waiting', upNextChosenByHand: false, ...place }), true)
      assert.equal(detailOffersSetUpNext({ role: 'main', upNextChosenByHand: false, ...place }), false)
      assert.equal(detailOffersSetUpNext({ role: 'upNext', upNextChosenByHand: true, ...place }), false)
    }
  })

  it('is offered for an Up next Book only when it is in a sequence and was not chosen by hand', () => {
    assert.equal(detailOffersSetUpNext({ role: 'upNext', upNextChosenByHand: false, ...inSequence }), true)
    assert.equal(detailOffersSetUpNext({ role: 'upNext', upNextChosenByHand: false, ...inNone }), false)
  })
})

describe('detailSetUpNextHint', () => {
  it('says a parked Book is kept, and any other replaces the Up next Book when there is one', () => {
    assert.equal(detailSetUpNextHint('upNext', true), KEEPS_UP_NEXT)
    assert.equal(detailSetUpNextHint('upNext', false), KEEPS_UP_NEXT)
    assert.equal(detailSetUpNextHint('waiting', true), REPLACES_UP_NEXT)
    assert.equal(detailSetUpNextHint(null, true), REPLACES_UP_NEXT)
    assert.equal(detailSetUpNextHint(null, false), null)
  })
})

describe('popoverOffersSetUpNext', () => {
  it('is offered only for a never-read Book with no role', () => {
    assert.equal(popoverOffersSetUpNext({ role: null, finished: false }), true)
    assert.equal(popoverOffersSetUpNext({ role: null, finished: true }), false)
    assert.equal(popoverOffersSetUpNext({ role: 'waiting', finished: false }), false)
    assert.equal(popoverOffersSetUpNext({ role: 'upNext', finished: false }), false)
    assert.equal(popoverOffersSetUpNext({ role: 'main', finished: false }), false)
  })
})
