// Story 19.2 See the sequence's progress, on Home: the Sequence pane (AC-6,
// AC-7) and the finish (AC-8 to AC-14, AC-16). The bar's drawing and the look
// of the pane are in sequence-bar.spec.ts, and which sequence the home view
// names is in backend/tests/test_current_sequence.py.
//
// Every finish here seeds an Up next Book from Leadership, chosen by hand, or
// finishes Learn Rust's last Book: from Story 19.3 on a finish can put the
// sequence's next Book in Up next, and that alone would keep the pane on Learn
// Rust. So only the finish visit can (Epic 18 retro item 120), and no leaf
// asserts an empty Up next.
//
// Motion is read by two init scripts: `recordSegmentMotion` for the bar and
// `recordFillScrollY` for the finished spine, on the same clock.

import type { Locator, Page } from '@playwright/test'
import { finished, measureFill, SPINE_UNREAD_FILL, spineColumn } from './bookcase.ts'
import { main, recordStatus } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { recordFillScrollY, ringed, twoFrames } from './finish-moment.ts'
import { fadedFill } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, slice, sliceSpine, startDialog, upNextPane } from './home.ts'
import { UPDATE_PAGE } from './intents.ts'
import { bottomOf, COULDNT_SAVE, detailButton, failView, holdRoute, routeCouldntSave, topOf } from './library.ts'
import {
  ASYNC_AT,
  ASYNC_SPINE,
  asyncAt,
  barPalette,
  FADED_ACROSS,
  fadedPaintAt,
  fillsOf,
  finishDialog,
  paintOf,
  recordSegmentMotion,
  RUST_COLORS,
  RUST_HEX,
  rustShelf,
  savePage,
  segmentKind,
  segmentMotions,
  sequenceBar,
  sequencePane,
  spineFills,
} from './sequence-bar.ts'
import {
  ASYNC,
  HARD,
  HOOD,
  LEARN_RUST,
  PROGRAMMING,
  SEQUENCES_VIEW,
  sequenceUrl,
  SERVICES,
  THREE_SEQUENCES,
} from './sequences.ts'
import { near, rgbOf as tupleOf } from './tile-marks.ts'

const BEFORE = '2 of 5 Books · 1,052 of 1,900 pages · 55%' // Async Rust at p.372
const SAVED = '2 of 5 Books · 1,080 of 1,900 pages · 56%' // at p.400, not finished
const DONE = '3 of 5 Books · 1,080 of 1,900 pages · 56%'
const FINISHED = `Finished ${ASYNC.title}. 7 of 13 finished.`
const ASYNC_FINISHED = `${ASYNC.title} finished`

const numbers = (page: Page, line: string): Locator => sequencePane(page).getByText(line, { exact: true })
/** How far Async Rust's segment is filled, for `expect.poll`. */
const asyncFill = (page: Page) => async () => (await fillsOf(sequenceBar(sequencePane(page))))[ASYNC_AT]
const asyncPaint = async (page: Page) =>
  (await paintOf(sequenceBar(sequencePane(page)), RUST_COLORS, barPalette('light')))[ASYNC_AT]
const press = (dialog: Locator, name: 'Done' | 'Cancel') => dialog.getByRole('button', { name, exact: true }).click()

/** From Home to the Main book's page by its title, so the views' cache is kept, then **Mark finished**. */
async function markFinished(page: Page): Promise<Locator> {
  await mainBookCard(page).getByRole('link', { name: ASYNC.title, exact: true }).click()
  await detailButton(page, 'Mark finished').click()
  const dialog = finishDialog(page, ASYNC.title)
  await expect(dialog).toBeVisible()
  return dialog
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.context().addInitScript(recordSegmentMotion)
  await page.context().addInitScript(recordFillScrollY, ASYNC_SPINE)
})

test.describe("Story 19.2 Home's Sequence pane (ATDD)", () => {
  test("[P0] AC-6 under the Main book card the pane links its sequence with the place, the numbers and the bar; else it is Up next's, or not there", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()

    await expect(pane.getByRole('heading', { level: 2, name: 'Sequence', exact: true })).toBeVisible()
    await expect(numbers(page, '2 of 5 Books · 840 of 1,900 pages · 44%')).toBeVisible()
    await expect(sequenceBar(pane)).toHaveAttribute('aria-valuenow', '840')
    const [card, box] = [(await mainBookCard(page).boundingBox())!, (await pane.boundingBox())!]
    expect([box.x, box.width]).toEqual([card.x, card.width])
    expect((await topOf(pane)) - (await bottomOf(mainBookCard(page)))).toBeCloseTo(16, 0)
    await pane.getByRole('link', { name: 'Learn Rust', exact: true }).click()
    await expect(page).toHaveURL(sequenceUrl(server, LEARN_RUST))

    // No Main book: the Up next Book's, which is fourth.
    const parked = await seededServer(
      rustShelf({ [ASYNC.id]: { readings: [] } }, { mainBookId: null, upNextBookId: HOOD.id }),
    )
    await page.goto(parked.url)
    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link', { name: 'Learn Rust', exact: true })).toBeVisible()

    // A Main book in no sequence: nothing, though Up next is in one.
    const reading = { readings: [{ startDate: '2026-10-01', currentPage: 10 }] }
    const alone = await seededServer(
      rustShelf(
        { [ASYNC.id]: { readings: [] }, [PROGRAMMING.id]: reading },
        { mainBookId: PROGRAMMING.id, upNextBookId: HOOD.id },
      ),
    )
    await page.goto(alone.url, { waitUntil: 'networkidle' })
    await expect(mainBookCard(page).getByRole('link', { name: PROGRAMMING.title, exact: true })).toBeVisible()
    await expect(upNextPane(page)).toContainText(HOOD.title)
    await expect(pane).toHaveCount(0)
    await expect(main(page).getByText(/sequence/i)).toHaveCount(0)
  })

  test('[P1] AC-7 while the sequences view loads, after it failed, or without that sequence, there is no pane and no word of it, and Home works', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()

    const homeWithoutPane = async (why: string) => {
      await expect(mainBookCard(page).getByRole('link', { name: ASYNC.title, exact: true }), why).toBeVisible()
      await expect(slice(page), why).toBeVisible()
      await twoFrames(page)
      await expect(pane, why).toHaveCount(0)
      await expect(page.getByRole('alert'), why).toHaveText('')
      await expect(main(page).getByText(/Couldn't load|sequence/i), why).toHaveCount(0)
    }
    // Still loading: it comes with the view.
    const release = await holdRoute(page, SEQUENCES_VIEW)
    const asked = page.waitForRequest(SEQUENCES_VIEW)
    await page.reload()
    await asked
    await homeWithoutPane('loading')
    release()
    await expect(pane).toBeVisible()
    await page.unrouteAll({ behavior: 'wait' })

    const refetched = async (why: string) => {
      const answered = page.waitForResponse(SEQUENCES_VIEW)
      await page.reload()
      await answered
      await homeWithoutPane(why)
    }
    await failView(page, SEQUENCES_VIEW)
    await refetched('failed')
    // The rest of Home: a page is saved and said.
    await savePage(page, 170)
    await expect(page.getByRole('status')).toHaveText('Page 170 of 400, 42%.')
    await page.unrouteAll({ behavior: 'wait' })

    // Removed between the two fetches: the home view still names it.
    await page.route(SEQUENCES_VIEW, async (route) => {
      const response = await route.fetch()
      const view = (await response.json()) as { sequences: { id: string }[] }
      await route.fulfill({ response, json: { ...view, sequences: view.sequences.filter((s) => s.id !== LEARN_RUST) } })
    })
    await refetched('without it')
  })
})

test.describe('Story 19.2 The finish in the pane (ATDD)', () => {
  test('[P0] AC-8 the segment waits at the earlier page while the Finish dialog is open, then fills with the spine over 600 ms, fades with it, and the pane stays', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(numbers(page, BEFORE)).toBeVisible()

    await savePage(page, 400)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    // Every number counts the saved page; only the segment waits, at p.372 of 400.
    await expect(numbers(page, SAVED)).toBeVisible()
    await expect(sequenceBar(pane)).toHaveAttribute('aria-valuenow', '1080')
    await twoFrames(page)
    expect(await asyncFill(page)()).toBeCloseTo(0.93, 1)
    expect(await segmentMotions(page)).toEqual([])

    await press(dialog, 'Done')
    await expect.poll(async () => (await segmentMotions(page)).length).toBe(1)
    const [fill] = await segmentMotions(page)
    expect(fill).toMatchObject({ segment: ASYNC_AT, easing: 'ease-out' })
    expect(fill.from).toBeCloseTo(0.93, 1)
    expect(fill.duration).toBe(600)
    const spine = await spineFills(page)
    expect(spine).toHaveLength(1)
    expect(Math.abs(fill.at - spine[0]), 'the segment and the spine start together').toBeLessThan(100)
    // Full while the ring holds, read often: from the ring's fade on it is faded (Story 20.1).
    await expect.poll(asyncFill(page), { intervals: [50] }).toBeGreaterThan(0.97)
    // Then it fades with the spine's ring and ends faded, with the read edge.
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)

    await expect(pane).toContainText(ASYNC_FINISHED)
    await expect(numbers(page, DONE)).toBeVisible()
    await expect(page.getByRole('status')).toHaveText(`${FINISHED} Learn Rust: 3 of 5 Books.`)
    // Up next is Leadership's, and the pane is still Learn Rust's.
    await expect(mainBookCard(page).getByRole('button', { name: `Resume ${HARD.title}`, exact: true })).toBeFocused()
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fill', 'fade'])
  })

  test("[P0] AC-9 after Cancel, Esc, or a dialog that can't open the segment is full at once in its unread outline; after a failed save it stays; nothing is said as finished", async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    for (const how of ['Cancel', 'Esc', "can't open", 'failed save'] as const) {
      const server = await seededServer(asyncAt(372))
      await page.goto(server.url)
      await expect(numbers(page, BEFORE), how).toBeVisible()

      const announced = await recordStatus(page)
      if (how === 'failed save') await routeCouldntSave(page, UPDATE_PAGE)
      if (how === "can't open") await failView(page, '**/api/views/book?*')
      await savePage(page, 400)
      const dialog = finishDialog(page, ASYNC.title)
      if (how === 'failed save') {
        await expect(mainBookCard(page).getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
        await expect(numbers(page, BEFORE)).toBeVisible()
        expect(await asyncFill(page)()).toBeCloseTo(0.93, 1)
      } else {
        if (how !== "can't open") {
          await expect(dialog).toBeVisible()
          expect(await asyncFill(page)(), how).toBeCloseTo(0.93, 1)
          if (how === 'Cancel') await press(dialog, 'Cancel')
          else await page.keyboard.press('Escape')
        }
        await expect(numbers(page, SAVED), how).toBeVisible()
        await expect.poll(asyncFill(page), how).toBeGreaterThan(0.97)
        // The outline and the fill line, not a finished segment's edge.
        await expect.poll(() => asyncPaint(page), how).toMatchObject({ start: 'outline', end: 'outline', line: 2 })
      }
      await expect(dialog).toHaveCount(0)
      await expect(sequencePane(page).getByText('Book 3 of 5', { exact: true }), how).toBeVisible()
      expect(await segmentMotions(page), how).toEqual([])
      expect((await announced()).filter((line) => line.includes('Finished'))).toEqual([])
      await page.unrouteAll({ behavior: 'wait' })
    }
  })

  test('[P1] AC-10 from Mark finished the fill starts at the saved page; from the last page saved earlier nothing fills: the edge changes and it fades with the ring', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(numbers(page, '2 of 5 Books · 840 of 1,900 pages · 44%')).toBeVisible()
    await press(await markFinished(page), 'Done')
    await expect.poll(async () => (await segmentMotions(page)).length).toBe(1)
    const [fill] = await segmentMotions(page)
    expect(fill.segment).toBe(ASYNC_AT)
    expect(fill.from).toBeCloseTo(0.4, 1)
    await expect(numbers(page, DONE)).toBeVisible()

    // p.400 was saved before, and Update is pressed again.
    const last = await seededServer(asyncAt(400))
    await page.goto(last.url)
    await expect(numbers(page, SAVED)).toBeVisible()
    expect(await asyncPaint(page)).toMatchObject({ start: 'outline', end: 'outline', line: 2, empty: 0 })
    await savePage(page, 400)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    expect(await asyncFill(page)()).toBeGreaterThan(0.97)
    await press(dialog, 'Done')
    await expect(numbers(page, DONE)).toBeVisible()
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    // Already full, so no fill; the full segment fades with the spine's ring (Story 20.1).
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fade'])
  })

  test("[P1] AC-11 under reduced motion the segment lands faded at once; a finished re-read fills the spine's and the segment's re-inks from 93% with the ring, then fades, and the count stays", async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    const server = await seededServer(asyncAt(372))
    await page.goto(server.url)
    await expect(numbers(page, BEFORE)).toBeVisible()
    await savePage(page, 400)
    await press(finishDialog(page, ASYNC.title), 'Done')
    await expect(sequencePane(page)).toContainText(ASYNC_FINISHED)
    // Story 20.1: faded at once, with the read edge, and nothing moved.
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    expect((await segmentMotions(page)).filter(({ duration }) => duration > 0)).toEqual([])

    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    const reread = [...finished(400), { startDate: '2026-10-01', currentPage: 372 }]
    const again = await seededServer(rustShelf({ [ASYNC.id]: { readings: reread } }))
    await page.goto(again.url)
    await expect(numbers(page, DONE)).toBeVisible()
    await savePage(page, 400)
    await press(finishDialog(page, ASYNC.title), 'Done')
    const spine = sliceSpine(page, ASYNC.title)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect(numbers(page, DONE)).toBeVisible()
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${ASYNC.title} again. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
    // Story 20.1: the spine's re-ink and the segment's fill from p.372 (93%) together, then fade with the ring.
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, RUST_HEX[ASYNC_AT], 'light'))
    await twoFrames(page)
    const motions = await segmentMotions(page)
    expect(motions.map(segmentKind)).toEqual(['fill', 'fade'])
    expect(motions[0].from).toBeCloseTo(0.93, 1)
    const fills = await spineFills(page)
    expect(fills).toHaveLength(1)
    expect(Math.abs(motions[0].at - fills[0]), 'the segment and the spine fill together').toBeLessThan(100)
  })

  test('[P0] AC-12 after Done focus waits only for the home view; the spine and the segment start together once the sequences view is in, and the spine alone if it failed', async ({
    page,
    seededServer,
  }) => {
    // From Book detail: on Home, Done itself waits for every view on screen to refetch.
    const spine = sliceSpine(page, ASYNC.title)
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(numbers(page, '2 of 5 Books · 840 of 1,900 pages · 44%')).toBeVisible()
    const dialog = await markFinished(page)
    const release = await holdRoute(page, SEQUENCES_VIEW)
    const asked = page.waitForRequest(SEQUENCES_VIEW)
    await press(dialog, 'Done')
    await asked
    const resume = mainBookCard(page).getByRole('button', { name: `Resume ${HARD.title}`, exact: true })
    await expect(resume).toBeFocused()
    await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
    await twoFrames(page)
    // Both wait at p.160: the spine is an outline filled to its start (Story 20.1), and nothing has been said.
    expect(await asyncFill(page)()).toBeCloseTo(0.4, 1)
    const start = measureFill(await spineColumn(page, spine), tupleOf(RUST_COLORS[ASYNC_AT]))
    expect(Math.abs(start.fillPx - 0.4 * start.areaPx)).toBeLessThanOrEqual(2)
    expect(near(start.above, tupleOf(SPINE_UNREAD_FILL), 8), `above the fill: ${start.above}`).toBe(true)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    await expect(page.getByRole('status')).toHaveText('')

    release()
    await expect.poll(async () => (await segmentMotions(page)).length).toBe(1)
    const [[fill], [started]] = [await segmentMotions(page), await spineFills(page)]
    expect(Math.abs(fill.at - started)).toBeLessThan(100)
    await expect(page.getByRole('status')).toHaveText(`${FINISHED} Learn Rust: 3 of 5 Books.`)
    await expect(resume).toBeFocused()
    await page.unrouteAll({ behavior: 'wait' })

    const failing = await seededServer(asyncAt(160))
    await page.goto(failing.url)
    await expect(sequencePane(page)).toBeVisible()
    const other = await markFinished(page)
    await failView(page, SEQUENCES_VIEW)
    await press(other, 'Done')
    await expect.poll(() => spineFills(page)).toHaveLength(1)
    // It plays alone, and ends in the finished fade (Story 20.1).
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, RUST_HEX[ASYNC_AT], 'light'))
    await expect(page.getByRole('status')).toHaveText(FINISHED)
    expect(await segmentMotions(page)).toEqual([])
  })

  test('[P0] AC-13 leaving Home, a reload and a started Book each end the visit: the pane follows currentSequenceId and nothing replays', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    for (const [how, place] of [
      ['leave', 'Up next: Book 2 of 4'],
      ['reload', 'Up next: Book 2 of 4'],
      ['start', 'Book 2 of 4'],
    ] as const) {
      const server = await seededServer(asyncAt(372))
      await page.goto(server.url)
      const pane = sequencePane(page)
      await expect(numbers(page, BEFORE), how).toBeVisible()
      await savePage(page, 400)
      await press(finishDialog(page, ASYNC.title), 'Done')
      await expect(pane, how).toContainText(ASYNC_FINISHED)
      await expect.poll(async () => (await segmentMotions(page)).length, how).toBe(1)

      if (how === 'leave') {
        await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
        await expect(main(page).getByRole('heading', { level: 1, name: 'Catalog', exact: true })).toBeAttached()
        await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
      } else if (how === 'reload') await page.reload()
      else {
        await mainBookCard(page)
          .getByRole('button', { name: `Resume ${HARD.title}`, exact: true })
          .click()
        await startDialog(page, `Resume ${HARD.title}?`).getByRole('button', { name: 'Resume', exact: true }).click()
      }
      await expect(pane.getByText(place, { exact: true }), how).toBeVisible()
      await expect(pane.getByRole('link'), how).toHaveText(['Leadership'])
      await expect(pane, how).not.toContainText('finished')
      await twoFrames(page)
      // A reload is a new document with a new record: nothing moves in it, no fill and no fade.
      // Otherwise the fills only: the fade may or may not have run by then (Story 20.1).
      if (how === 'reload') expect(await segmentMotions(page), how).toEqual([])
      else expect(await segmentMotions(page, 'fill'), how).toHaveLength(1)
    }
  })

  test('[P1] AC-14 a paused Book or a Side read finished from its page while another Book is Main plays nothing, and the pane follows the Main book', async ({
    page,
    seededServer,
  }) => {
    const paused = [{ startDate: '2026-09-01', currentPage: 100, pausedAt: '2026-10-05' }]
    for (const [book, seed, line] of [
      // Learn Rust's own fourth Book, paused: the numbers have moved on, with no fill.
      [HOOD, rustShelf({ [HOOD.id]: { readings: paused } }), '3 of 5 Books · 1,060 of 1,900 pages · 55%'],
      // Leadership's, on the side.
      [
        HARD,
        rustShelf({}, { upNextBookId: null, sideReadBookIds: [HARD.id] }),
        '2 of 5 Books · 840 of 1,900 pages · 44%',
      ],
    ] as const) {
      const server = await seededServer(seed)
      await page.goto(`${server.url}/book/${book.id}`)
      await detailButton(page, 'Mark finished').click()
      await press(finishDialog(page, book.title), 'Done')
      await expect(page.getByRole('status')).toHaveText(`Finished ${book.title}.`)
      await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
      await expect(sequencePane(page).getByText('Book 3 of 5', { exact: true }), book.title).toBeVisible()

      await expect(numbers(page, line)).toBeVisible()
      await expect(sequencePane(page).getByRole('link')).toHaveText(['Learn Rust'])
      await twoFrames(page)
      expect(await segmentMotions(page)).toEqual([])
      // Finished, so faded across (Story 20.1).
      if (book.id === HOOD.id) expect(await fadedPaintAt(page, 3)).toEqual(FADED_ACROSS)
    }
  })

  test("[P0] AC-16 after the sequence's last Book only the visit keeps the pane, at 5 of 5 Books; then it goes, or is Up next's", async ({
    page,
    seededServer,
  }) => {
    const changes = {
      [ASYNC.id]: { readings: finished(400) },
      [HOOD.id]: { readings: finished(220) },
      [SERVICES.id]: { readings: [{ startDate: '2026-10-01', currentPage: 590 }] },
    }
    // Up next is set by hand both times, to a Book in no sequence and to one in Leadership.
    for (const upNext of [PROGRAMMING, HARD]) {
      const server = await seededServer(rustShelf(changes, { mainBookId: SERVICES.id, upNextBookId: upNext.id }))
      await page.goto(server.url)
      const pane = sequencePane(page)
      await expect(numbers(page, '4 of 5 Books · 1,890 of 1,900 pages · 99%')).toBeVisible()
      await savePage(page, 600)
      await press(finishDialog(page, SERVICES.title), 'Done')
      await expect(pane).toContainText(`${SERVICES.title} finished`)
      await expect(numbers(page, '5 of 5 Books · 1,900 of 1,900 pages · 100%')).toBeVisible()

      await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
      await expect(main(page).getByRole('heading', { level: 1, name: 'Catalog', exact: true })).toBeAttached()
      await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
      // With no Main book its card offers the Up next Book.
      await expect(mainBookCard(page).getByRole('button', { name: upNext.title })).toBeVisible()
      if (upNext === PROGRAMMING) {
        await twoFrames(page)
        await expect(pane).toHaveCount(0)
      } else {
        await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
        await expect(pane.getByRole('link')).toHaveText(['Leadership'])
      }
    }
  })
})
