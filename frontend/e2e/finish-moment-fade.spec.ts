// Story 20.1 Finished spines step back: the finish moment's fade (ATDD,
// AC-12 to AC-16). A finish fills the spine in full color from its fill to the
// top with the highlight ring, as since Story 3.7; a finished re-read now fills
// its re-ink the same way from `fromReinkPercent`. The ring holds, and as it
// fades the spine and its segment in Home's Sequence pane fade with it to the
// finished fade, where they stay (UX-DR161, UX-DR162, AR107). Under reduced
// motion both land faded at once; a finish waiting for the `sequences` view
// waits as its look before the finish; and nothing replays.
//
// Motion is read by two init scripts on one clock: `recordMotion` for spines
// (`timedMotions` adds when each started) and `recordSegmentMotion` for the
// pane's segments. A spine's motion is the ring's, the fill (`height`) or the
// fade (anything else: the property isn't assumed), as `motionKind` sorts
// them; a segment's is the fill (`width`) or the fade (`segmentKind`). Lists
// are read once the ring has gone, never after a poll that stops at the first
// motion (Epic 20 gate, pitfalls 3 and 4).
//
// A faded fill is compared with `fadedFill`, the computed style of a probe
// element with the same `color-mix`, or read from pixels as `fadedRgb` or
// `fadedCss`; never as an `rgb()` string (pitfall 1).
//
// Seeds: Learn Rust, with Hard Conversations from Leadership in Up next chosen
// by hand, so only the finish visit keeps the pane on Learn Rust. The
// criteria's Books take the third Book's place, in its color: AC-12's Main book
// at p.192 of 330 (Async Rust in Practice, given 330 pages), and AC-13's
// *Thinking in Systems*, 240 pages, finished and re-read at p.96 (40%).
// `useFinishPhase`'s stage names are code, not behavior: no leaf reads them.

import type { Locator, Page } from '@playwright/test'
import { finished, measureFill, SPINE_UNREAD_FILL, spineColumn } from './bookcase.ts'
import { main } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { fadedCss, fadedFill, fadedRgb } from './finished.ts'
import {
  fillStart,
  finishLine,
  meter,
  motionKind,
  motions,
  recordMotion,
  recordSpineLevels,
  REREAD_AT_300,
  resetMotion,
  ringed,
  SPINE_COLOR,
  spineLevels,
  type TimedMotion,
  timedMotions,
  twoFrames,
} from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { LEFT_HAND, mainBookCard, sliceSpine, startDialog, upNextPane } from './home.ts'
import { FINISH_READING, sendIntent, UPDATE_PAGE } from './intents.ts'
import { COULDNT_SAVE, detailButton, failView, holdRoute, routeCouldntSave } from './library.ts'
import {
  ASYNC_AT,
  ASYNC_SPINE,
  asyncAt,
  doneOverACachedCopy,
  doneWithAGap,
  finishDialog,
  HOME_VIEW,
  paintShareAt,
  recordSegmentMotion,
  refocus,
  RUST_COLORS,
  RUST_HEX,
  rustShelf,
  savePage,
  type SegmentMotion,
  segmentKind,
  segmentMotions,
  sequencePane,
} from './sequence-bar.ts'
import { ASYNC, HARD, HOOD, OWNERSHIP, RUST_TITLES, SEQUENCES_VIEW } from './sequences.ts'
import { near, rgbOf as tupleOf } from './tile-marks.ts'

/** The third Book's Spine color: Async Rust's, and Thinking in Systems' in its place. */
const HEX = RUST_HEX[ASYNC_AT]
const FULL = RUST_COLORS[ASYNC_AT]
const FADED_PIXELS = fadedCss(HEX, 'light')

/** The Main book at p.192 of 330, never finished, third of five in Learn Rust. 6 of 13 finished. */
const AT_192 = rustShelf({ [ASYNC.id]: { pages: 330, readings: [{ startDate: '2026-10-01', currentPage: 192 }] } })
/** The same, with Learn Rust's fourth Book in Up next, so the pane stays on Learn Rust after the visit. */
const AT_192_HOOD_NEXT = rustShelf(
  { [ASYNC.id]: { pages: 330, readings: [{ startDate: '2026-10-01', currentPage: 192 }] } },
  { upNextBookId: HOOD.id },
)
const ASYNC_FINISHED = `Finished ${ASYNC.title}. 7 of 13 finished.`

/** Thinking in Systems, 240 pages, finished and re-read as the Main book at p.96 (40%). 7 of 13 finished. */
const TIS = { title: 'Thinking in Systems', authors: ['Donella H. Meadows'], pages: 240 }
const TIS_SPINE = `${TIS.title} by ${TIS.authors[0]}, finished`
const REREAD_AT_96 = rustShelf({
  [ASYNC.id]: { ...TIS, readings: [...finished(TIS.pages), { startDate: '2026-10-01', currentPage: 96 }] },
})
/** The same Book re-read from p.0 (0%): faded, with no re-ink and no line yet. 7 of 13 finished. */
const REREAD_AT_0 = rustShelf({
  [ASYNC.id]: { ...TIS, readings: [...finished(TIS.pages), { startDate: '2026-10-01', currentPage: 0 }] },
})
const FINISH_ASYNC = { bookId: ASYNC.id, finishedOn: '2026-10-20', purposeFulfilled: null, rating: null }

/** The spine's motions by kind, read once its ring has gone. */
async function spineMotions(page: Page, label: string) {
  const on = (await timedMotions(page)).filter((motion) => motion.spine === label)
  const of = (kind: ReturnType<typeof motionKind>): TimedMotion[] => on.filter((motion) => motionKind(motion) === kind)
  return { fills: of('fill'), rings: of('ring'), fades: of('fade') }
}

/** The third segment's motions by kind, read once the ring has gone. */
async function segmentMotionsOf(page: Page) {
  const on = (await segmentMotions(page)).filter((motion) => motion.segment === ASYNC_AT)
  const of = (kind: ReturnType<typeof segmentKind>): SegmentMotion[] =>
    on.filter((motion) => segmentKind(motion) === kind)
  return { fills: of('fill'), fades: of('fade') }
}

const backgroundOf = (spine: Locator) => spine.evaluate((element) => getComputedStyle(element).backgroundColor)

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference', forcedColors: 'none' })
  await page.context().addInitScript(recordMotion)
  await page.context().addInitScript(recordSegmentMotion)
})

test.describe('Story 20.1 The finish moment fades (ATDD)', () => {
  test('[P0] AC-12 Done at the last page fills the spine in full color with the ring over 600 ms, the ring holds 600 ms, then the spine and its segment fade with the ring to the finished fade and stay; the header, meter and announcement are as before', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(AT_192)
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await expect(meter(page)).toHaveAttribute('aria-valuenow', '6')
    await savePage(page, 330)
    await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()

    const spine = sliceSpine(page, ASYNC.title)
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    // The criterion: once the ring has gone, the spine is in the finished fade.
    const faded = await fadedFill(page, HEX, 'light')
    await expect(spine).toHaveCSS('background-color', faded)

    // One fill in full color, 600 ms ease-out; the ring holds about 600 ms; the fade starts with the ring's and lasts about 600 ms.
    await twoFrames(page)
    const { fills, rings, fades } = await spineMotions(page, ASYNC_SPINE)
    expect(fills).toHaveLength(1)
    expect(fills[0].easing).toBe('ease-out')
    expect(fills[0].duration).toBeGreaterThanOrEqual(500)
    expect(fills[0].duration).toBeLessThanOrEqual(700)
    expect(rings, "the ring's fade").toHaveLength(1)
    // Shipped: the ring's fade starts 1,204 ms after the fill (600 ms fill, 600 ms hold).
    expect(rings[0].at - fills[0].at).toBeGreaterThan(1_100)
    expect(rings[0].at - fills[0].at).toBeLessThan(1_500)
    // The ring itself fades over about 600 ms (added by the Epic 20 trace, retro item 138).
    expect(rings[0].duration, "the ring's fade").toBeGreaterThanOrEqual(500)
    expect(rings[0].duration, "the ring's fade").toBeLessThanOrEqual(700)
    expect(fades).toHaveLength(1)
    expect(Math.abs(fades[0].at - rings[0].at), 'the spine fades with the ring').toBeLessThan(100)
    expect(fades[0].duration).toBeGreaterThanOrEqual(500)
    expect(fades[0].duration).toBeLessThanOrEqual(700)

    // The segment fills to full over the same 600 ms, then fades in step, and ends faded.
    const segment = await segmentMotionsOf(page)
    expect(segment.fills).toHaveLength(1)
    expect(segment.fills[0]).toMatchObject({ duration: 600, easing: 'ease-out' })
    expect(Math.abs(segment.fills[0].at - fills[0].at), 'the segment and the spine fill together').toBeLessThan(100)
    expect(segment.fades).toHaveLength(1)
    expect(Math.abs(segment.fades[0].at - fades[0].at), 'the segment and the spine fade together').toBeLessThan(100)
    expect(segment.fades[0].duration).toBeGreaterThanOrEqual(500)
    expect(segment.fades[0].duration).toBeLessThanOrEqual(700)
    expect(await segmentMotions(page), 'no other segment moves').toHaveLength(2)
    await expect.poll(async () => (await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThanOrEqual(0.9)
    expect(await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).toMatchObject({ start: 'edge', end: 'edge' })

    // Header line, meter and announcement unchanged; the spine stays faded.
    await expect(finishLine(page)).toHaveText(`Finished ${ASYNC.title}.`)
    await expect(meter(page)).toHaveAttribute('aria-valuenow', '7')
    await expect(page.getByRole('status')).toHaveText(`${ASYNC_FINISHED} Learn Rust: 3 of 5 Books.`)
    expect(await backgroundOf(spine)).toBe(faded)
  })

  test('[P0] AC-13 a finished re-read at 40%, finished by Done on Home and by Mark finished, fills its re-ink from 40% to the top in full color with the ring, then fades with it, its segment too; "Finished Thinking in Systems again." and the meter stays', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    for (const how of ['Done on Home', 'Mark finished'] as const) {
      const server = await seededServer(REREAD_AT_96)
      await page.goto(server.url)
      await expect(sequencePane(page), how).toBeVisible()
      await expect(meter(page), how).toHaveAttribute('aria-valuenow', '7')
      if (how === 'Done on Home') await savePage(page, TIS.pages)
      else {
        await mainBookCard(page).getByRole('link', { name: TIS.title, exact: true }).click()
        await detailButton(page, 'Mark finished').click()
      }
      await finishDialog(page, TIS.title).getByRole('button', { name: 'Done', exact: true }).click()

      // The criterion: one height fill, from the re-ink at 40% of the open area (`fromReinkPercent`).
      const { from, body } = await fillStart(page, TIS_SPINE, 4_000)
      expect(Math.abs(from - 0.4 * body), how).toBeLessThanOrEqual(3)

      const spine = sliceSpine(page, TIS.title)
      await expect(spine, how).toHaveAccessibleName(TIS_SPINE)
      await expect(finishLine(page), how).toHaveText(`Finished ${TIS.title} again.`)
      await expect.poll(() => ringed(spine), how).toBe(true)
      await expect.poll(() => ringed(spine), { message: how, timeout: 4_000 }).toBe(false)
      await expect(spine, how).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))

      await twoFrames(page)
      const { fills, rings, fades } = await spineMotions(page, TIS_SPINE)
      expect(fills, how).toHaveLength(1)
      expect(fills[0].easing, how).toBe('ease-out')
      expect(fills[0].duration, how).toBeGreaterThanOrEqual(500)
      expect(fills[0].duration, how).toBeLessThanOrEqual(700)
      expect(rings, how).toHaveLength(1)
      expect(fades, how).toHaveLength(1)
      expect(Math.abs(fades[0].at - rings[0].at), `${how}: the re-ink fades with the ring`).toBeLessThan(100)

      // Its segment fills its re-ink from 40% with the spine, then fades with it.
      const segment = await segmentMotionsOf(page)
      expect(segment.fills, how).toHaveLength(1)
      expect(segment.fills[0].from, how).toBeCloseTo(0.4, 1)
      expect(Math.abs(segment.fills[0].at - fills[0].at), how).toBeLessThan(100)
      expect(segment.fades, how).toHaveLength(1)
      expect(Math.abs(segment.fades[0].at - fades[0].at), how).toBeLessThan(100)
      await expect.poll(async () => (await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, how).toBeGreaterThan(0.9)

      await expect(meter(page), how).toHaveAttribute('aria-valuenow', '7')
      await expect(page.getByRole('status'), how).toHaveText(
        `Finished ${TIS.title} again. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
      )
    }
  })

  test('[P1] AC-14 under reduced motion a first finish and a re-read land faded at once, spine and segment, and the ring turns on and off without a transition', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'none' })
    for (const [how, seed, book, label, line] of [
      ['first finish', AT_192, { title: ASYNC.title, pages: 330 }, ASYNC_SPINE, `Finished ${ASYNC.title}.`],
      ['re-read', REREAD_AT_96, TIS, TIS_SPINE, `Finished ${TIS.title} again.`],
    ] as const) {
      const server = await seededServer(seed)
      await page.goto(server.url)
      await expect(sequencePane(page), how).toBeVisible()
      await savePage(page, book.pages)
      await finishDialog(page, book.title).getByRole('button', { name: 'Done', exact: true }).click()
      await expect(finishLine(page), how).toHaveText(line)
      const spine = sliceSpine(page, book.title)
      await expect(spine, how).toHaveAccessibleName(label)
      await twoFrames(page)

      // The criterion: faded as soon as the finish shows, with nothing moving.
      const faded = await fadedFill(page, HEX, 'light')
      expect(await backgroundOf(spine), how).toBe(faded)
      expect(
        (await motions(page)).filter((motion) => motion.spine === label),
        how,
      ).toEqual([])
      expect(await segmentMotions(page), how).toEqual([])
      expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, how).toBeGreaterThanOrEqual(0.9)

      // The ring turns on and off without a transition, and the spine stays faded.
      await expect.poll(() => ringed(spine), how).toBe(true)
      await expect.poll(() => ringed(spine), { message: how, timeout: 4_000 }).toBe(false)
      await twoFrames(page)
      expect(
        (await motions(page)).filter((motion) => motion.spine === label),
        how,
      ).toEqual([])
      expect(await segmentMotions(page), how).toEqual([])
      expect(await backgroundOf(spine), how).toBe(faded)
    }
  })

  test('[P1] AC-15 with the sequences view still loading a re-read waits faded with its re-ink at 40% and a first finish as an outline filled to its start, a re-read from 0% faded with no re-ink and no line; spine and segment play together once it is in, and the pane keeps the moment until it is settled', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    // From Book detail: on Home, Done itself waits for every view on screen to refetch.
    const server = await seededServer(REREAD_AT_96)
    const release = await doneOverACachedCopy(page, server.url, TIS.title)
    const reread = sliceSpine(page, TIS.title)
    await expect(reread).toHaveAccessibleName(TIS_SPINE)
    await twoFrames(page)

    // The criterion: the full color from the plank to 40% of the open area, then the faded color.
    const reink = measureFill(await spineColumn(page, reread), tupleOf(FULL))
    expect(Math.abs(reink.fillPx - 0.4 * reink.areaPx)).toBeLessThanOrEqual(2)
    expect(near(reink.above, fadedRgb(HEX, 'light'), 8), `above the re-ink: ${reink.above}`).toBe(true)
    // Its segment waits with its re-ink at 40% too, and nothing has started.
    expect((await paintShareAt(page, ASYNC_AT, FULL)).share).toBeCloseTo(0.4, 1)
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThan(0.45)
    expect(await ringed(reread)).toBe(false)
    expect([await spineMotions(page, TIS_SPINE), await segmentMotions(page)]).toEqual([
      { fills: [], rings: [], fades: [] },
      [],
    ])
    await expect(page.getByRole('status')).toHaveText('')

    release()
    await expect.poll(() => ringed(reread)).toBe(true)
    await expect.poll(() => ringed(reread), { timeout: 4_000 }).toBe(false)
    await expect(reread).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const spine = await spineMotions(page, TIS_SPINE)
    const segment = await segmentMotionsOf(page)
    expect([spine.fills.length, segment.fills.length], 'one fill each').toEqual([1, 1])
    expect(segment.fills[0].from).toBeCloseTo(0.4, 1)
    expect(Math.abs(segment.fills[0].at - spine.fills[0].at), 'they fill together').toBeLessThan(100)
    // The pane keeps the moment to its end: its segment fades with the spine.
    expect([spine.fades.length, segment.fades.length], 'one fade each').toEqual([1, 1])
    expect(Math.abs(segment.fades[0].at - spine.fades[0].at), 'they fade together').toBeLessThan(100)
    await expect(sequencePane(page).getByRole('link')).toHaveText(['Learn Rust'])
    await expect.poll(async () => (await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThan(0.9)
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${TIS.title} again. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
    await page.unrouteAll({ behavior: 'wait' })

    // A first finish waits as an outline filled to its start (p.160 of 400), then plays the same way.
    const first = await seededServer(asyncAt(160))
    const go = await doneOverACachedCopy(page, first.url, ASYNC.title)
    const outlined = sliceSpine(page, ASYNC.title)
    await expect(outlined).toHaveAccessibleName(ASYNC_SPINE)
    await twoFrames(page)
    const start = measureFill(await spineColumn(page, outlined), tupleOf(FULL))
    expect(Math.abs(start.fillPx - 0.4 * start.areaPx)).toBeLessThanOrEqual(2)
    expect(near(start.above, tupleOf(SPINE_UNREAD_FILL), 8), `above the fill: ${start.above}`).toBe(true)
    expect((await paintShareAt(page, ASYNC_AT, FULL)).share).toBeCloseTo(0.4, 1)
    expect([await spineMotions(page, ASYNC_SPINE), await segmentMotions(page)]).toEqual([
      { fills: [], rings: [], fades: [] },
      [],
    ])

    go()
    await expect.poll(() => ringed(outlined)).toBe(true)
    await expect.poll(() => ringed(outlined), { timeout: 4_000 }).toBe(false)
    await expect(outlined).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const spineAgain = await spineMotions(page, ASYNC_SPINE)
    const segmentAgain = await segmentMotionsOf(page)
    expect([spineAgain.fills.length, segmentAgain.fills.length]).toEqual([1, 1])
    expect(Math.abs(segmentAgain.fills[0].at - spineAgain.fills[0].at)).toBeLessThan(100)
    expect([spineAgain.fades.length, segmentAgain.fades.length]).toEqual([1, 1])
    expect(Math.abs(segmentAgain.fades[0].at - spineAgain.fades[0].at)).toBeLessThan(100)
    await expect.poll(async () => (await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThan(0.9)
    await expect(page.getByRole('status')).toHaveText(`${ASYNC_FINISHED} Learn Rust: 3 of 5 Books.`)
    await page.unrouteAll({ behavior: 'wait' })

    // A re-read from 0% waits faded with no re-ink: no full color and no line at the plank, on the spine or the segment.
    const zero = await seededServer(REREAD_AT_0)
    const fill = await doneOverACachedCopy(page, zero.url, TIS.title)
    const fromZero = sliceSpine(page, TIS.title)
    await expect(fromZero).toHaveAccessibleName(TIS_SPINE)
    await twoFrames(page)
    const none = measureFill(await spineColumn(page, fromZero), tupleOf(FULL))
    expect(none.fillPx, 'no full color at the plank').toBeLessThanOrEqual(1)
    expect(none.linePx, 'no re-ink line at the plank').toBe(0)
    expect(near(none.above, fadedRgb(HEX, 'light'), 8), `at the plank: ${none.above}`).toBe(true)
    expect((await paintShareAt(page, ASYNC_AT, FULL)).share).toBeLessThan(0.02)
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThan(0.9)
    expect([await spineMotions(page, TIS_SPINE), await segmentMotions(page)]).toEqual([
      { fills: [], rings: [], fades: [] },
      [],
    ])

    fill()
    await expect.poll(() => ringed(fromZero)).toBe(true)
    await expect.poll(() => ringed(fromZero), { timeout: 4_000 }).toBe(false)
    await expect(fromZero).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const spineFromZero = await spineMotions(page, TIS_SPINE)
    const segmentFromZero = await segmentMotionsOf(page)
    expect([spineFromZero.fills.length, segmentFromZero.fills.length], 'one fill each').toEqual([1, 1])
    // From the very start: only the re-ink line's 2px, which comes with the fill, stand at its start.
    expect(segmentFromZero.fills[0].from).toBeLessThan(0.05)
    expect([spineFromZero.fades.length, segmentFromZero.fades.length], 'one fade each').toEqual([1, 1])
    await expect.poll(async () => (await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share).toBeGreaterThan(0.9)
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P0] AC-16 nothing replays: after a reload, on a return to Home, for a Book finished in another tab and after a failed sequences view, the spine and segment are drawn faded at once with no transition', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(120_000)
    const pane = sequencePane(page)
    const spine = sliceSpine(page, ASYNC.title)
    const finishOnHome = async () => {
      await expect(pane).toBeVisible()
      await savePage(page, 330)
      await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()
      await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    }

    // A moment that has run, then a reload: a new document, recorded from its start.
    const server = await seededServer(AT_192_HOOD_NEXT)
    await page.goto(server.url)
    await finishOnHome()
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await page.reload()
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await twoFrames(page)
    // The criterion: drawn faded at once, and nothing animates on load.
    const faded = await fadedFill(page, HEX, 'light')
    expect(await backgroundOf(spine), 'after a reload').toBe(faded)
    expect(await motions(page), 'after a reload').toEqual([])
    expect(await segmentMotions(page), 'after a reload').toEqual([])
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, 'after a reload').toBeGreaterThanOrEqual(0.9)

    // A moment that has run, then Catalog and Home again.
    const visit = await seededServer(AT_192_HOOD_NEXT)
    await page.goto(visit.url)
    await finishOnHome()
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', faded)
    await resetMotion(page)
    const played = (await segmentMotions(page)).length
    await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
    await expect(main(page).getByRole('heading', { level: 1, name: 'Catalog', exact: true })).toBeAttached()
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await twoFrames(page)
    expect(await backgroundOf(spine), 'back on Home').toBe(faded)
    expect(
      (await motions(page)).filter((motion) => motion.spine === ASYNC_SPINE),
      'back on Home',
    ).toEqual([])
    expect(await segmentMotions(page), 'back on Home').toHaveLength(played)
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, 'back on Home').toBeGreaterThanOrEqual(0.9)

    // Finished in another tab: this one only refetches the views.
    const other = await seededServer(asyncAt(160, { upNextBookId: HOOD.id }))
    await page.goto(other.url)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await sendIntent(page.request, other, FINISH_READING, FINISH_ASYNC)
    await refocus(page)
    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await twoFrames(page)
    expect(await backgroundOf(spine), 'another tab').toBe(faded)
    expect(
      (await motions(page)).filter((motion) => motion.spine === ASYNC_SPINE),
      'another tab',
    ).toEqual([])
    expect(await segmentMotions(page), 'another tab').toEqual([])
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, 'another tab').toBeGreaterThanOrEqual(0.9)

    // The sequences view failed after Done: the spine plays alone; a later fetch draws the segment faded at once.
    const failing = await seededServer(AT_192)
    await page.goto(failing.url)
    await expect(pane).toBeVisible()
    await savePage(page, 330)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await failView(page, SEQUENCES_VIEW)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(ASYNC_FINISHED)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', faded)
    expect(await segmentMotions(page), 'the sequences view failed').toEqual([])
    await page.unrouteAll({ behavior: 'wait' })
    await resetMotion(page)
    await refocus(page)
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await twoFrames(page)
    expect(
      (await motions(page)).filter((motion) => motion.spine === ASYNC_SPINE),
      'a later fetch',
    ).toEqual([])
    expect(await segmentMotions(page), 'a later fetch').toEqual([])
    expect((await paintShareAt(page, ASYNC_AT, FADED_PIXELS)).share, 'a later fetch').toBeGreaterThanOrEqual(0.9)
    expect(await backgroundOf(spine), 'a later fetch').toBe(faded)
  })
})

// Epic 20 retro item 135 (E20-R2; spec-epic-20-retro-item-135-…): after a re-read's last-page
// save the view says 100%, so its spine stood full behind the Finish dialog, then dropped to
// `fromReinkPercent` on Done and filled again. Home now holds the spine at that level, as it
// holds the segment. Levels are recorded on every frame (`recordSpineLevels`): only a record
// that starts before Done can see a drop.

const TIS_AT_LAST = `${TIS_SPINE}, re-reading, 100%`
/** The Left Hand of Darkness, finished and re-read as the Main book at p.132 of 330 (40%), in no sequence. */
const ALONE_AT_132 = {
  ...REREAD_AT_300,
  books: [
    {
      ...REREAD_AT_300.books[0],
      readings: [
        { startDate: '2026-03-01', finishDate: '2026-04-20', finishedPages: 330, currentPage: 330, rating: 5 },
        { startDate: '2026-10-01', currentPage: 132 },
      ],
    },
    ...REREAD_AT_300.books.slice(1),
  ],
}

/** The levels of a record, without repeats in a row. */
const levelsOf = (record: { level: number }[]) =>
  record.map(({ level }) => level).filter((level, n, all) => level !== all[n - 1])

test.describe("Epic 20 retro item 135: a re-read's spine holds its old re-ink until it fills (ATDD)", () => {
  test('[P0] AC-1 after its last page is saved on Home, a re-read at 40% keeps its spine re-inked at 40% while the save is out and behind the Finish dialog, in a sequence and in none', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    // The save resolves only once every view on screen has refetched: with one held it is still out.
    const release = await holdRoute(page, SEQUENCES_VIEW)
    await savePage(page, TIS.pages)
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    await twoFrames(page)
    // The criterion: the view says 100%, and the spine still stands at 40%, its line on top.
    expect(levelsOf(await spineLevels(page)), 'while the save is out').toEqual([40])
    await expect(finishDialog(page, TIS.title)).toHaveCount(0)

    release()
    await expect(finishDialog(page, TIS.title)).toBeVisible()
    await twoFrames(page)
    const held = await spineLevels(page)
    expect(levelsOf(held), 'behind the dialog').toEqual([40])
    expect(held.at(-1)).toEqual({ level: 40, line: 2, dialog: true, name: TIS_AT_LAST })
    await expect(spine, 'above the re-ink').toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await page.unrouteAll({ behavior: 'wait' })

    // In no sequence there is no pane and no segment: the spine is held all the same.
    const alone = await seededServer(ALONE_AT_132)
    await page.goto(alone.url)
    await expect(sliceSpine(page, LEFT_HAND.title)).toHaveAccessibleName(/, finished, re-reading, 40%$/)
    await expect(sequencePane(page)).toHaveCount(0)
    await recordSpineLevels(page, LEFT_HAND.title, SPINE_COLOR.rgb)
    await savePage(page, 330)
    await expect(finishDialog(page, LEFT_HAND.title)).toBeVisible()
    await expect(sliceSpine(page, LEFT_HAND.title)).toHaveAccessibleName(/, finished, re-reading, 100%$/)
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'in no sequence').toEqual([40])
  })

  test('[P0] AC-2 from the save through Done to the settled fade, the spine of a re-read at 40% stands at 40% until it fills, only rises to the top, then fades, with its segment', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    await expect(finishDialog(page, TIS.title)).toBeVisible()
    // Between Done's refetch and the new history entry the view shows the Book finished, with no Reading.
    await doneWithAGap(page, TIS.title, async () => {
      expect(levelsOf(await spineLevels(page)), 'in the gap after Done').toEqual([40])
    })
    // Not above 40% either: a jump up before the fill is no drop, so the record's check below can't see it.
    const { from, body } = await fillStart(page, TIS_SPINE, 4_000)
    expect(Math.abs(from - 0.4 * body), `the fill starts at ${from} of ${body}`).toBeLessThanOrEqual(3)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)

    // The criterion: from the save to the settled fade, the level never falls until the fade takes the full color away.
    const levels = levelsOf(await spineLevels(page))
    const top = Math.max(...levels)
    const drops = levels.filter((level, n) => n > 0 && level < levels[n - 1])
    expect(drops, JSON.stringify(levels)).toEqual([0])
    expect(levels[0]).toBe(40)
    // It reaches past the body's top, and the fade is the last thing recorded. How many steps the rise shows is the machine's.
    expect(top).toBeGreaterThan(100)
    expect(levels.slice(-2)).toEqual([top, 0])

    // One fill and one fade each; the segment starts from the same 40%, together with the spine.
    const { fills, fades } = await spineMotions(page, TIS_SPINE)
    const segment = await segmentMotionsOf(page)
    expect([fills.length, fades.length, segment.fills.length, segment.fades.length]).toEqual([1, 1, 1, 1])
    expect(segment.fills[0].from).toBeCloseTo(0.4, 1)
    expect(Math.abs(segment.fills[0].at - fills[0].at), 'they fill together').toBeLessThan(100)
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P1] AC-3 Cancel and Esc let a held re-read go to its re-ink at 100% at once; a failed save leaves it at 40%, and a later save of an earlier page draws that page', async ({
    page,
    seededServer,
  }) => {
    for (const how of ['Cancel', 'Esc'] as const) {
      const server = await seededServer(REREAD_AT_96)
      await page.goto(server.url)
      await expect(sliceSpine(page, TIS.title), how).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
      await recordSpineLevels(page, TIS.title, FULL)
      await savePage(page, TIS.pages)
      const dialog = finishDialog(page, TIS.title)
      await expect(dialog, how).toBeVisible()
      await twoFrames(page)
      if (how === 'Cancel') await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
      else await page.keyboard.press('Escape')
      await expect(dialog, how).toHaveCount(0)
      await twoFrames(page)

      // The criterion: held while the dialog is open, then one step to the full re-ink, kept 2px under the strip for its line.
      const record = await spineLevels(page)
      expect(levelsOf(record.filter((entry) => entry.dialog)), how).toEqual([40])
      const levels = levelsOf(record)
      expect(levels, how).toHaveLength(2)
      expect(levels[1], how).toBeGreaterThan(90)
      expect(record.at(-1), how).toMatchObject({ line: 2, dialog: false, name: TIS_AT_LAST })
      expect(await motions(page), how).toEqual([])
    }

    const failing = await seededServer(REREAD_AT_96)
    await page.goto(failing.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await routeCouldntSave(page, UPDATE_PAGE)
    await savePage(page, TIS.pages)
    await expect(mainBookCard(page).getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'a failed save').toEqual([40])
    // Nothing is held any more: p.120 of 240 is drawn as the view says.
    await page.unrouteAll({ behavior: 'wait' })
    await savePage(page, 120)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 50%`)
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'a later save').toEqual([40, 50])
  })

  test('[P1] AC-4 a re-read at 0% shows no re-ink and no line from the save of its last page until its fill starts', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_0)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 0%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    await expect(finishDialog(page, TIS.title)).toBeVisible()
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    await twoFrames(page)
    // The criterion: faded, with no full color and no line, though the view says 100%.
    const held = await spineLevels(page)
    expect(
      held.map(({ level, line }) => [level, line]),
      'behind the dialog',
    ).toEqual(held.map(() => [0, 0]))
    expect(held.at(-1)).toMatchObject({ dialog: true, name: TIS_AT_LAST })

    await finishDialog(page, TIS.title).getByRole('button', { name: 'Done', exact: true }).click()
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    // It fills from the plank, and only the fade brings the level down.
    const levels = levelsOf(await spineLevels(page))
    expect(levels[0]).toBe(0)
    expect(Math.max(...levels), JSON.stringify(levels)).toBeGreaterThan(100)
    expect(levels.filter((level, n) => n > 0 && level < levels[n - 1])).toEqual([0])
  })
})

// The rows of the item's matrix that the red phase left to the build, and the limits of the hold: which
// spine it holds, and until when.
test.describe("Epic 20 retro item 135: a re-read's spine holds its old re-ink until it fills (build)", () => {
  test('[P2] saved again after Cancel, a re-read at 100% is held there, and Done fills from there', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await savePage(page, TIS.pages)
    const dialog = finishDialog(page, TIS.title)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await twoFrames(page)

    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    await expect(dialog).toBeVisible()
    await doneWithAGap(page, TIS.title)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const levels = levelsOf(await spineLevels(page))
    // 100% as it settles: 2px under the strip, for the line.
    expect(levels[0], JSON.stringify(levels)).toBeGreaterThan(90)
    expect(levels[0], JSON.stringify(levels)).toBeLessThan(100)
    expect(levels.filter((level, n) => n > 0 && level < levels[n - 1])).toEqual([0])
    expect(Math.max(...levels), 'it fills').toBeGreaterThan(100)
    expect(levels.at(-1)).toBe(0)
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P2] a last-page save that lands behind another dialog ends the hold: the re-ink goes to 100% at once, with no Finish dialog', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    const release = await holdRoute(page, SEQUENCES_VIEW)
    await savePage(page, TIS.pages)
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    // The save is still out when the Start dialog opens.
    await upNextPane(page)
      .getByRole('button', { name: `Resume ${HARD.title}`, exact: true })
      .click()
    const start = startDialog(page, `Resume ${HARD.title}?`)
    await expect(start).toBeVisible()
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'while the save is out').toEqual([40])

    release()
    await expect.poll(async () => (await spineLevels(page)).at(-1)!.level).toBeGreaterThan(90)
    await expect(start).toBeVisible()
    await expect(finishDialog(page, TIS.title)).toHaveCount(0)
    expect(levelsOf(await spineLevels(page))).toHaveLength(2)
    expect((await spineLevels(page)).at(-1)).toMatchObject({ line: 2, name: TIS_AT_LAST })
    expect(await motions(page)).toEqual([])
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P2] a finished Side read started at its last page stands at 100% behind the dialog and through Done until it fills', async ({
    page,
    seededServer,
  }) => {
    const reread = [...finished(HOOD.pages), { startDate: '2026-09-01', currentPage: 100, pausedAt: '2026-10-05' }]
    const server = await seededServer(
      rustShelf(
        { [ASYNC.id]: { readings: [] }, [HOOD.id]: { readings: reread } },
        { mainBookId: null, sideReadBookIds: [HOOD.id] },
      ),
    )
    await page.goto(server.url)
    await page
      .getByRole('region', { name: 'On the side' })
      .getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true })
      .click()
    const start = startDialog(page, `Resume ${HOOD.title}?`)
    await start.getByRole('spinbutton', { name: 'Which page?', exact: true }).fill(String(HOOD.pages))
    await start.getByRole('button', { name: 'Resume', exact: true }).click()
    await expect(finishDialog(page, HOOD.title)).toBeVisible()
    const spine = sliceSpine(page, HOOD.title)
    await expect(spine).toHaveAccessibleName(/, re-reading, 100%$/)

    await recordSpineLevels(page, HOOD.title, RUST_COLORS[RUST_TITLES.indexOf(HOOD.title)])
    await doneWithAGap(page, HOOD.title)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await twoFrames(page)
    // No frame without its re-ink in the gap after Done: only the fade takes the full color away.
    const levels = levelsOf(await spineLevels(page))
    expect(levels[0], JSON.stringify(levels)).toBeGreaterThan(90)
    expect(levels.filter((level, n) => n > 0 && level < levels[n - 1])).toEqual([0])
    expect(Math.max(...levels), 'it fills').toBeGreaterThan(100)
    expect(levels.at(-1)).toBe(0)
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P2] under reduced motion a re-read at 40% is held behind the dialog, then faded at once on Done', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'none' })
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    await expect(finishDialog(page, TIS.title)).toBeVisible()
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'behind the dialog').toEqual([40])

    // Between Done's refetch and the new history entry too.
    await doneWithAGap(page, TIS.title, async () => {
      expect(levelsOf(await spineLevels(page)), 'in the gap after Done').toEqual([40])
    })
    await expect(finishLine(page)).toHaveText(`Finished ${TIS.title} again.`)
    await expect(spine).toHaveAccessibleName(TIS_SPINE)
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page))).toEqual([40, 0])
    expect((await motions(page)).filter((motion) => motion.spine === TIS_SPINE)).toEqual([])
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P2] when the home view fails after Done a re-read stays held at 40%, then fills from there once the view is back', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    const dialog = finishDialog(page, TIS.title)
    await expect(dialog).toBeVisible()
    await failView(page, HOME_VIEW)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await twoFrames(page)
    // The view still says 100%: only the hand-off holds the spine now.
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    expect(levelsOf(await spineLevels(page)), 'the home view failed').toEqual([40])

    await page.unrouteAll({ behavior: 'wait' })
    const [{ from, body }] = await Promise.all([fillStart(page, TIS_SPINE), refocus(page)])
    expect(Math.abs(from - 0.4 * body), `the fill starts at ${from} of ${body}`).toBeLessThanOrEqual(3)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const levels = levelsOf(await spineLevels(page))
    expect(
      levels.filter((level, n) => n > 0 && level < levels[n - 1]),
      JSON.stringify(levels),
    ).toEqual([0])
    expect(Math.max(...levels), 'it fills').toBeGreaterThan(100)
  })

  test('[P2] while a re-read is held behind the dialog another finished spine in the slice shows no re-ink and no line', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    await expect(sliceSpine(page, OWNERSHIP.title)).toHaveAccessibleName(/, finished$/)
    await recordSpineLevels(page, OWNERSHIP.title, RUST_COLORS[RUST_TITLES.indexOf(OWNERSHIP.title)])
    await savePage(page, TIS.pages)
    await expect(finishDialog(page, TIS.title)).toBeVisible()
    await expect(sliceSpine(page, TIS.title)).toHaveAccessibleName(TIS_AT_LAST)
    await twoFrames(page)
    const record = await spineLevels(page)
    expect(record.at(-1)).toMatchObject({ dialog: true })
    expect(record.map(({ level, line }) => [level, line])).toEqual(record.map(() => [0, 0]))
  })

  test("[P2] a first finish's spine is not held: finished in another tab behind the dialog, it is faded with no re-ink and no line", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const spine = sliceSpine(page, ASYNC.title)
    await expect(spine).toHaveAccessibleName(/, Main book, 40%$/)
    await recordSpineLevels(page, ASYNC.title, FULL)
    await savePage(page, ASYNC.pages)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
    await sendIntent(page.request, server, FINISH_READING, FINISH_ASYNC)
    await refocus(page)
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await twoFrames(page)
    expect((await spineLevels(page)).at(-1)).toEqual({ level: 0, line: 0, dialog: true, name: ASYNC_SPINE })
  })
})

// Paths that share the hold's code with the leaves above, but had no spine read of their own.
test.describe("Epic 20 retro item 135: a re-read's spine holds its old re-ink until it fills (automate)", () => {
  test("[P1] a couldn't-save on the first Done keeps a re-read held at 40% behind the dialog, and the retry fills from there", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await savePage(page, TIS.pages)
    const dialog = finishDialog(page, TIS.title)
    await expect(dialog).toBeVisible()
    await routeCouldntSave(page, FINISH_READING)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(dialog.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    await twoFrames(page)
    // The criterion: the finish is still on the way, so the hold stays.
    expect(levelsOf(await spineLevels(page)), 'after the failed Done').toEqual([40])

    await page.unrouteAll({ behavior: 'wait' })
    const [{ from, body }] = await Promise.all([
      fillStart(page, TIS_SPINE),
      dialog.getByRole('button', { name: 'Done', exact: true }).click(),
    ])
    expect(Math.abs(from - 0.4 * body), `the fill starts at ${from} of ${body}`).toBeLessThanOrEqual(3)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, HEX, 'light'))
    await twoFrames(page)
    const levels = levelsOf(await spineLevels(page))
    expect(
      levels.filter((level, n) => n > 0 && level < levels[n - 1]),
      JSON.stringify(levels),
    ).toEqual([0])
  })

  test("[P2] a Finish dialog that can't open ends the hold: the re-ink goes to 100% at once", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(REREAD_AT_96)
    await page.goto(server.url)
    const spine = sliceSpine(page, TIS.title)
    await expect(spine).toHaveAccessibleName(`${TIS_SPINE}, re-reading, 40%`)
    await recordSpineLevels(page, TIS.title, FULL)
    await failView(page, '**/api/views/book?*')
    await savePage(page, TIS.pages)
    await expect(spine).toHaveAccessibleName(TIS_AT_LAST)
    // The criterion: one step from 40% to the full re-ink, with its line and no motion.
    await expect.poll(async () => (await spineLevels(page)).at(-1)!.level).toBeGreaterThan(90)
    await expect(finishDialog(page, TIS.title)).toHaveCount(0)
    const record = await spineLevels(page)
    expect(levelsOf(record)).toHaveLength(2)
    expect(record[0].level).toBe(40)
    expect(record.at(-1)).toMatchObject({ line: 2, dialog: false, name: TIS_AT_LAST })
    expect(await motions(page)).toEqual([])
    await page.unrouteAll({ behavior: 'wait' })
  })

  test('[P2] in no sequence, Cancel lets a held re-read go to its re-ink at 100% at once, and a failed save leaves it at 40%', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(ALONE_AT_132)
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)
    await expect(spine).toHaveAccessibleName(/, finished, re-reading, 40%$/)
    await expect(sequencePane(page)).toHaveCount(0)
    await recordSpineLevels(page, LEFT_HAND.title, SPINE_COLOR.rgb)
    await routeCouldntSave(page, UPDATE_PAGE)
    await savePage(page, 330)
    await expect(mainBookCard(page).getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await twoFrames(page)
    expect(levelsOf(await spineLevels(page)), 'a failed save').toEqual([40])

    await page.unrouteAll({ behavior: 'wait' })
    await savePage(page, 330)
    const dialog = finishDialog(page, LEFT_HAND.title)
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(spine).toHaveAccessibleName(/, finished, re-reading, 100%$/)
    await twoFrames(page)
    // The criterion: held while the dialog is open, then one step to the full re-ink, with no motion.
    const record = await spineLevels(page)
    expect(levelsOf(record.filter((entry) => entry.dialog))).toEqual([40])
    expect(levelsOf(record)).toHaveLength(2)
    expect(record.at(-1)!.level).toBeGreaterThan(90)
    expect(record.at(-1)).toMatchObject({ line: 2, dialog: false })
    expect(await motions(page)).toEqual([])
  })
})
