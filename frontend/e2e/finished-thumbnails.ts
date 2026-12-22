// Story 20.3 Finished thumbnails get the mini stamp: the seeds and the shared
// checks of finished-thumbnails.spec.ts's leaves. The 44×64 thumbnails come
// in two drawings:
// - `components/Cover` at `thumb`, in Home's Up next pane and the empty Main
//   book card's suggestion: an `img` "Cover of *Title*" (object-fit: cover),
//   or the dashed "No cover" placeholder;
// - `components/CoverThumb`, in the Stats finished list and a sequence's rows:
//   an `alt=""` `img` contained at the bottom with a hairline, or the typeset
//   cover with no text. Everything in it is `aria-hidden`.
// Pictures are 20.2's flat-color PNGs, so a finished one's gray is computable
// (`washedGrayRgb`). The mini stamp is found by its word (`stampsOver`).

import type { Locator } from '@playwright/test'
import { finished } from './bookcase.ts'
import {
  BLEAK_HOUSE,
  DUNE,
  DUNE_ID,
  EMMA,
  EMMA_ID,
  GOOD_OMENS,
  KINDRED,
  MIDDLEMARCH,
  stampTurn,
  TIS_COVER,
} from './finished-covers.ts'
import { centeredOn, pixelsIn, type Stamp, stampInk, stampPaper, stampsOver } from './finished.ts'
import { expect } from './fixtures.ts'
import { bookId, SURFACE_INSET } from './library.ts'
import { LEARN_RUST, sequence } from './sequences.ts'
import { OLIVE, type Rect } from './tile-marks.ts'
import { count } from './typeset-covers.ts'

export { BLEAK_HOUSE, DUNE, GOOD_OMENS, KINDRED, MIDDLEMARCH }

/** *Bleak House* (a picture, `WIDE_COVER`), finished and re-read, paused at p.132 of 330: 40%. */
export const BLEAK_HOUSE_AT_40 = {
  ...BLEAK_HOUSE,
  readings: [...finished(330), { startDate: '2026-09-20', currentPage: 132, pausedAt: '2026-10-05' }],
}

/**
 * Home with a Main book: *Emma* (never finished) at p.212, and finished, not
 * started *Dune* (a picture) Up next. Its other finished Books are made Up
 * next one at a time with the `set-up-next` intent: *Good Omens* (no cover),
 * *Middlemarch* (a broken file), *Bleak House* (re-read, paused at 40%); and
 * *Kindred*, never read.
 */
export const HOME_SHELF = {
  mainBookId: EMMA_ID,
  upNextBookId: DUNE_ID,
  books: [DUNE, GOOD_OMENS, MIDDLEMARCH, BLEAK_HOUSE_AT_40, KINDRED, EMMA],
}

/** Home with no Main book, so the empty card suggests the Up next Book: finished *Dune* first. */
export const NO_MAIN_SHELF = {
  upNextBookId: DUNE_ID,
  books: [DUNE, GOOD_OMENS, MIDDLEMARCH, BLEAK_HOUSE_AT_40, KINDRED],
}

export const TIS_ID = bookId(7)
export const TIS_TITLE = 'Thinking in Systems'

/**
 * *Thinking in Systems* (a picture, `TIS_COVER`): finished in May 2024 and in
 * November 2025, and re-read now as the Main book at p.40 of 330: 12%. Its
 * two Stats rows both carry the current Reading's percent.
 */
export const TIS_REREAD = {
  id: TIS_ID,
  title: TIS_TITLE,
  authors: ['Donella H. Meadows'],
  pages: 330,
  coverFile: TIS_COVER,
  spineColorUser: '#4B7C7B',
  readings: [
    { startDate: '2024-05-01', finishDate: '2024-05-10', finishedPages: 330, currentPage: 330 },
    { startDate: '2025-11-01', finishDate: '2025-11-30', finishedPages: 330, currentPage: 330 },
    { startDate: '2026-10-11', currentPage: 40 },
  ],
}

/**
 * The Stats finished list, read at All time: finished *Dune* (a picture),
 * *Good Omens* (no cover, `OLIVE`), *Middlemarch* (a broken file, `PURPLE`),
 * each finished 20 Mar 2026, and *Thinking in Systems*' two finishes, re-read
 * at 12%. Five rows.
 */
export const STATS_SHELF = {
  mainBookId: TIS_ID,
  books: [DUNE, GOOD_OMENS, MIDDLEMARCH, TIS_REREAD],
}
export const STATS_ALL_TIME = '/stats?range=allTime'

/** The five rows' names, as Story 17.1's `finishRowName` writes them; the story leaves them alone. */
export const STATS_ROW_NAMES = [
  'Dune, Frank Herbert, finished 20 Mar 2026, 330 pages',
  'Good Omens, Terry Pratchett, finished 20 Mar 2026, 330 pages',
  'Middlemarch, George Eliot, finished 20 Mar 2026, 330 pages',
  `${TIS_TITLE}, Donella H. Meadows, finished 30 Nov 2025, 330 pages`,
  `${TIS_TITLE}, Donella H. Meadows, finished 10 May 2024, 330 pages`,
]

// Learn Rust, as the AC lists its rows: a finished picture, a finished Book
// with no cover, a finished Book re-read at 13%, and a Book never finished.
export const RUST_PICTURE = {
  id: bookId(21),
  title: 'Rust from the Ground Up',
  authors: ['M. Okafor'],
  pages: 300,
  coverFile: DUNE.coverFile,
  readings: finished(300),
}
export const RUST_TYPESET = {
  id: bookId(22),
  title: 'Ownership by Example',
  authors: ['Lena Brandt'],
  pages: 380,
  spineColorUser: OLIVE.hex,
  readings: finished(380),
}
/** Finished, then re-read and paused at p.29 of 220: 13%. */
export const RUST_REREAD = {
  id: bookId(23),
  title: 'Rust Under the Hood',
  authors: ['M. Okafor'],
  pages: 220,
  coverFile: TIS_COVER,
  readings: [...finished(220), { startDate: '2026-10-01', currentPage: 29, pausedAt: '2026-10-10' }],
}
export const RUST_UNREAD = {
  id: bookId(24),
  title: 'Building Services in Rust',
  authors: ['Ines Carvalho'],
  pages: 600,
}
export const RUST_ROWS = [RUST_PICTURE, RUST_TYPESET, RUST_REREAD, RUST_UNREAD]
export const RUST_SHELF = {
  books: RUST_ROWS,
  sequences: [sequence(LEARN_RUST, 'Learn Rust', RUST_ROWS)],
}

/** The mini stamp's paper size for `stamp`'s own `textLength` (`stampPaper('mini', …)`). */
export function miniPaper(stamp: Stamp): { width: number; height: number } {
  return stampPaper('mini', Number(stamp.textLength))
}

/**
 * The 44×64 thumbnail's box inside a list row (`scope`), relative to the row:
 * the outermost element of that size that is an `img` or has a fill, as
 * `stats.ts` `thumbnailLook` finds it. One read, no wait.
 */
export function thumbRect(scope: Locator): Promise<Rect> {
  return scope.evaluate((element) => {
    const origin = element.getBoundingClientRect()
    const fits = (node: Element) => {
      const r = node.getBoundingClientRect()
      return Math.abs(r.width - 44) <= 0.5 && Math.abs(r.height - 64) <= 0.5
    }
    const filled = (node: Element) =>
      node.tagName === 'IMG' || getComputedStyle(node).backgroundColor !== 'rgba(0, 0, 0, 0)'
    const boxes = Array.from(element.querySelectorAll('*')).filter(fits)
    const box = boxes.find(filled) ?? boxes[0]
    if (!box) throw new Error('no 44 × 64 thumbnail in the row')
    const r = box.getBoundingClientRect()
    return { x: r.x - origin.x, y: r.y - origin.y, width: r.width, height: r.height }
  })
}

/**
 * `scope` (a thumbnail `img`, a "No cover" placeholder or a list row) has
 * exactly one stamp over it, and it is the mini stamp: `aria-hidden`, turned
 * −12deg, centered on `cover` (the visible cover, relative to `scope`), at
 * the `mini-*` size with no halo, its navy drawn. Unlike 20.2's
 * `expectStampedOnce`, it centers on a rectangle inside a larger scope, checks
 * the mini size and halo, and asks for fewer navy pixels, since the mini
 * stamp is about 39.5×12.5. It must show more than `navy` navy pixels:
 * `MINI_NAVY` at device scale 2, as the leaves run, or `MINI_NAVY_AT_SCALE_1`
 * in a spec that runs at scale 1.
 */
export async function expectMiniStamped(
  scope: Locator,
  cover: Rect,
  label: string,
  navy: number = MINI_NAVY,
): Promise<void> {
  const stamps = await stampsOver(scope)
  expect(stamps, label).toHaveLength(1)
  const [stamp] = stamps as [Stamp]
  expect(stamp.hidden, `${label}: aria-hidden`).toBe(true)
  expect(Math.abs(stamp.rotation - stampTurn()), `${label}: turn ${stamp.rotation}`).toBeLessThanOrEqual(0.5)
  expect(centeredOn(stamp.rect, cover), `${label}: centered`).toBe(true)
  const paper = miniPaper(stamp)
  expect(Math.abs(stamp.size.width - paper.width), `${label}: width ${stamp.size.width}`).toBeLessThanOrEqual(0.5)
  expect(Math.abs(stamp.size.height - paper.height), `${label}: height ${stamp.size.height}`).toBeLessThanOrEqual(0.5)
  expect(stamp.halo, `${label}: halo`).toBe('none')
  expect(count(await pixelsIn(scope, stamp.rect), stampInk(), 12), `${label}: navy`).toBeGreaterThan(navy)
}

/** A drawn mini stamp shows more than this many navy pixels (one per CSS pixel) at device scale 2: a 37.3×12.5 probe stamp showed 125, the shipped 39.5×12.5 one 133. */
export const MINI_NAVY = 40

/**
 * The same at device scale 1, where the turned 1px rules and the 5.5px word
 * are mostly antialiased: the shipped stamp showed 21 (Story 20.3's build,
 * on a Stats row), so it must show more than 12. The Story 17.1 and 19.1
 * leaves that the gate gives a mini stamp check run at device scale 1, so
 * they check against this floor.
 */
export const MINI_NAVY_AT_SCALE_1 = 12

/** The "No cover" placeholder inside `scope` at 44×64: as before (dashed outline, `surface-inset`), and mini-stamped. */
export async function expectMiniPlaceholder(scope: Locator, label: string): Promise<void> {
  const placeholder = scope.getByRole('img', { name: 'No cover', exact: true })
  await expect(placeholder, label).toBeVisible()
  await expect(placeholder).toHaveCSS('border-top-style', 'dashed')
  await expect(placeholder).toHaveCSS('background-color', SURFACE_INSET)
  const box = (await placeholder.boundingBox())!
  expect([Math.round(box.width), Math.round(box.height)], label).toEqual([44, 64])
  await expectMiniStamped(placeholder, { x: 0, y: 0, width: box.width, height: box.height }, label)
}
