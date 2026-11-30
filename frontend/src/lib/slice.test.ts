import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { homeRun, rowCapacity, sliceRows } from './slice.ts'

describe('rowCapacity', () => {
  it('fits floor((W + gap) / (spine + gap)) spines', () => {
    // 10 spines of 28px with 9 gaps of 4px take exactly 316px.
    assert.equal(rowCapacity(316, 28, 4), 10)
    assert.equal(rowCapacity(315.9, 28, 4), 9)
    assert.equal(rowCapacity(1000, 28, 4), 31)
  })

  it('is at least 1, even on a sliver', () => {
    assert.equal(rowCapacity(0, 28, 4), 1)
    assert.equal(rowCapacity(10, 28, 4), 1)
  })
})

/** "b00" … "bNN": `count` ids in run order. */
const shelf = (count: number) => Array.from({ length: count }, (_, n) => `b${String(n).padStart(2, '0')}`)

describe('sliceRows', () => {
  it('packs the run into rows of k and keeps the first 3 rows', () => {
    assert.deepEqual(sliceRows(shelf(20), 4), [
      ['b00', 'b01', 'b02', 'b03'],
      ['b04', 'b05', 'b06', 'b07'],
      ['b08', 'b09', 'b10', 'b11'],
    ])
  })

  it('keeps the run’s order, whatever the ids say', () => {
    assert.deepEqual(sliceRows(['b17', 'b05', 'b10', 'b01', 'b09'], 2), [['b17', 'b05'], ['b10', 'b01'], ['b09']])
  })

  it('shows a partial last row when the run ends inside row 3', () => {
    assert.deepEqual(sliceRows(shelf(10), 4), [
      ['b00', 'b01', 'b02', 'b03'],
      ['b04', 'b05', 'b06', 'b07'],
      ['b08', 'b09'],
    ])
  })

  it('shows fewer rows when the run fills fewer than 3', () => {
    assert.deepEqual(sliceRows(shelf(3), 4), [['b00', 'b01', 'b02']])
    assert.deepEqual(sliceRows(shelf(6), 4), [
      ['b00', 'b01', 'b02', 'b03'],
      ['b04', 'b05'],
    ])
  })

  it('answers no rows for an empty run', () => {
    assert.deepEqual(sliceRows([], 4), [])
  })

  it('treats a capacity under 1 as 1', () => {
    assert.deepEqual(sliceRows(shelf(4), 0), [['b00'], ['b01'], ['b02']])
    assert.deepEqual(sliceRows(shelf(4), 2.7), [
      ['b00', 'b01'],
      ['b02', 'b03'],
    ])
  })
})

describe('homeRun', () => {
  const all = () => true

  it('keeps the head first, in its places, and orders the rest newest first', () => {
    const run = homeRun(
      ['main', 'next', 'a', 'b', 'c'],
      { a: '2026-10-20T10:00:00+02:00', b: '2026-10-25T10:00:00+02:00', c: '2026-10-22T10:00:00+02:00' },
      {},
      all,
    )
    assert.deepEqual(run, ['main', 'next', 'b', 'c', 'a'])
  })

  it('compares instants, not strings, across offsets', () => {
    const run = homeRun(
      ['main', 'a', 'b', 'd'],
      {
        a: '2026-10-28T10:00:00+01:00', // 09:00 UTC
        b: '2026-10-28T09:30:00+00:00', // 09:30 UTC: newest, though its string sorts first
        d: '2026-10-28T09:15:00Z',
      },
      {},
      all,
    )
    assert.deepEqual(run, ['main', 'b', 'd', 'a'])
  })

  it('keeps the server’s order for equal instants', () => {
    const run = homeRun(
      ['c', 'a', 'b'],
      { c: '2026-10-28T08:00:00-01:00', a: '2026-10-28T10:00:00+01:00', b: '2026-10-28T09:00:00Z' },
      {},
      all,
    )
    assert.deepEqual(run, ['c', 'a', 'b'])
  })

  it('ignores ids not in the view, in the priority or the times', () => {
    const inView = (id: string) => id !== 'gone'
    const run = homeRun(
      ['main', 'gone', 'a'],
      { gone: '2026-10-29T00:00:00+01:00', a: '2026-10-20T00:00:00+02:00', other: '2026-10-30T00:00:00Z' },
      {},
      inView,
    )
    assert.deepEqual(run, ['main', 'a'])
  })

  it('sorts a time Date.parse can’t read last', () => {
    const run = homeRun(['a', 'b', 'c'], { a: 'not a time', b: '2026-01-01T00:00:00Z', c: '' }, {}, all)
    assert.deepEqual(run, ['b', 'a', 'c'])
  })

  it('takes the later of lastTouched and a recently viewed time', () => {
    const touched = { a: '2026-10-20T10:00:00+02:00', b: '2026-10-25T10:00:00+02:00' }
    assert.deepEqual(homeRun(['main', 'b', 'a'], touched, {}, all), ['main', 'b', 'a'])
    // A view newer than every touch moves its Book to the front of the run.
    assert.deepEqual(homeRun(['main', 'b', 'a'], touched, { a: '2026-10-26T08:00:00Z' }, all), ['main', 'a', 'b'])
    // An older view changes nothing, and a view never moves the head.
    assert.deepEqual(
      homeRun(['main', 'b', 'a'], touched, { a: '2026-10-01T08:00:00Z', main: '2026-12-01T00:00:00Z' }, all),
      ['main', 'b', 'a'],
    )
  })

  it('keeps the server’s order for a view at exactly its Book’s touch, written in another offset (Story 18.3 AC-3)', () => {
    const touched = { b: '2026-10-28T12:00:00+01:00', a: '2026-10-28T12:00:00+01:00' }
    // The browser writes `Z`: the same instant as the server's noon, so `a` doesn't pass `b`.
    assert.deepEqual(homeRun(['main', 'b', 'a'], touched, { a: '2026-10-28T11:00:00.000Z' }, all), ['main', 'b', 'a'])
  })

  it('answers an empty run for an empty priority', () => {
    assert.deepEqual(homeRun([], { a: '2026-10-20T10:00:00+02:00' }, {}, all), [])
  })
})
