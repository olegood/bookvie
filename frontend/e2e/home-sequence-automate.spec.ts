// Story 19.2 See the sequence's progress: what test automation added to
// home-sequence.spec.ts's leaves and home-sequence-follow-ups.spec.ts. A Done
// that couldn't be saved; a finish from p.0; a second Update after Cancel; a
// `sequences` refetch that fails during the visit, and a sequence another tab
// changes meanwhile; a Book finished in another tab, or one whose finish finds
// another Main book; an ordinary page save; and the open sequence's pace field
// with no Measured pace.
//
// As there, Up next is Leadership's, chosen by hand, unless a test says why not.
//
// `paintAt` reads a screenshot, which ends a running fill: a test that counts
// fills waits for the recorded one first, and a test that expects none asks
// before it reads the paint.

import type { Page } from '@playwright/test'
import { finished } from './bookcase.ts'
import { recordStatus } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { recordFillScrollY, twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard } from './home.ts'
import { FINISH_READING, PAUSE, REMOVE_FROM_SEQUENCE, REMOVE_SEQUENCE, sendIntent, START_READING } from './intents.ts'
import {
  COULDNT_SAVE,
  detailButton,
  failView,
  paceCalculator,
  paceField,
  paceOutput,
  routeCouldntSave,
} from './library.ts'
import {
  ASYNC_AT,
  ASYNC_SPINE,
  asyncAt,
  FADED_ACROSS,
  fadedPaintAt,
  fillAt,
  finishDialog,
  paintAt,
  recordSegmentMotion,
  refocus,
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
  GROUND,
  HARD,
  HOOD,
  LEARN_RUST,
  OWNERSHIP,
  SEQUENCES_VIEW,
  sequenceUrl,
  SERVICES,
  THREE_SEQUENCES,
} from './sequences.ts'

/** Async Rust's finish as another tab or an agent sends it. */
const FINISH_ASYNC = { bookId: ASYNC.id, finishedOn: '2026-10-20', purposeFulfilled: null, rating: null }
const SAVED = '2 of 5 Books · 1,080 of 1,900 pages · 56%' // Async Rust at p.400, not finished
const DONE = '3 of 5 Books · 1,080 of 1,900 pages · 56%'
const FULL = { start: 'edge', end: 'edge', empty: 0 }

const numbers = (page: Page, line: string) => sequencePane(page).getByText(line, { exact: true })
const pressDone = (page: Page, title: string) =>
  finishDialog(page, title).getByRole('button', { name: 'Done', exact: true }).click()
const finishesSaid = async (said: () => Promise<string[]>) => (await said()).filter((line) => line.includes('Finished'))

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.addInitScript(recordSegmentMotion)
  await page.addInitScript(recordFillScrollY, ASYNC_SPINE)
})

test.describe('Story 19.2 The finish in the pane (automate)', () => {
  test("[P1] AC-8 a Done that couldn't be saved leaves the segment waiting, and the retry fills it once from the same page", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await routeCouldntSave(page, FINISH_READING)
    await pressDone(page, ASYNC.title)
    await expect(dialog.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await expect(numbers(page, SAVED)).toBeVisible()
    await twoFrames(page)
    expect(await fillAt(page, ASYNC_AT)()).toBeCloseTo(0.4, 1)
    expect(await segmentMotions(page)).toEqual([])

    await page.unrouteAll({ behavior: 'wait' })
    await pressDone(page, ASYNC.title)
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    // It ends faded, with the spine's ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    await expect(numbers(page, DONE)).toBeVisible()
    const fills = await segmentMotions(page, 'fill')
    expect(fills).toHaveLength(1)
    expect(fills[0].from).toBeCloseTo(0.4, 1)
  })

  test('[P2] AC-8 a Book finished from p.0 waits empty, with no fill and no line, and fills from the very start', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(0))
    await page.goto(server.url)
    await expect(numbers(page, '2 of 5 Books · 680 of 1,900 pages · 35%')).toBeVisible()
    expect(await paintAt(page, ASYNC_AT)).toMatchObject({ start: 'outline', end: 'outline', color: 0, line: 0 })
    await savePage(page, ASYNC.pages)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
    await expect(numbers(page, SAVED)).toBeVisible()
    expect(await fillAt(page, ASYNC_AT)()).toBeLessThan(0.02)

    await pressDone(page, ASYNC.title)
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    // It ends faded, with the spine's ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    const fills = await segmentMotions(page, 'fill')
    expect(fills).toHaveLength(1)
    expect(fills[0]).toMatchObject({ segment: ASYNC_AT, duration: 600 })
    expect(fills[0].from).toBeLessThan(0.02)
  })

  test('[P2] AC-10 after Cancel, Update and then Done change only the edge, then fade it: the segment has been full since', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect.poll(fillAt(page, ASYNC_AT)).toBeGreaterThan(0.97)

    await savePage(page, ASYNC.pages)
    await expect(dialog).toBeVisible()
    await twoFrames(page)
    expect(await fillAt(page, ASYNC_AT)()).toBeGreaterThan(0.97)
    await pressDone(page, ASYNC.title)
    await expect(numbers(page, DONE)).toBeVisible()
    await expect(page.getByRole('status')).toHaveText(/ Learn Rust: 3 of 5 Books\.$/)
    // No fill; the full segment fades with the spine's ring, and ends faded (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fade'])
  })

  test("[P1] AC-16 a sequences refetch that fails during the visit leaves the last Book's pane as it is, with no message, and a later one replays nothing", async ({
    page,
    seededServer,
  }) => {
    const changes = {
      [ASYNC.id]: { readings: finished(ASYNC.pages) },
      [HOOD.id]: { readings: finished(HOOD.pages) },
      [SERVICES.id]: { readings: [{ startDate: '2026-10-01', currentPage: 590 }] },
    }
    const server = await seededServer(rustShelf(changes, { mainBookId: SERVICES.id }))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, SERVICES.pages)
    await pressDone(page, SERVICES.title)
    const all = numbers(page, '5 of 5 Books · 1,900 of 1,900 pages · 100%')
    await expect(all).toBeVisible()
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    // It ends faded, with the spine's ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, 4)).toEqual(FADED_ACROSS)

    await failView(page, SEQUENCES_VIEW)
    for (const why of ['failed', 'answered again']) {
      await refocus(page)
      await twoFrames(page)
      await expect(pane.getByRole('link'), why).toHaveText(['Learn Rust'])
      await expect(pane.getByText(`${SERVICES.title} finished`, { exact: true }), why).toBeVisible()
      await expect(all, why).toBeVisible()
      expect(await fadedPaintAt(page, 4), why).toEqual(FADED_ACROSS)
      await expect(page.getByRole('alert'), why).toHaveText('')
      await page.unrouteAll({ behavior: 'wait' })
    }
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fill', 'fade'])
  })

  test('[P2] AC-13 during the visit the pane follows what another tab does to its sequence: the Book taken out, emptied, removed', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    await pressDone(page, ASYNC.title)
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await expect.poll(() => paintAt(page, ASYNC_AT)).toMatchObject(FULL)

    const takeOut = (bookId: string) =>
      sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId })
    // Taken out: the pane doesn't name a Book the sequence no longer has.
    await takeOut(ASYNC.id)
    await refocus(page)
    await expect(numbers(page, '2 of 4 Books · 680 of 1,500 pages · 45%')).toBeVisible()
    await expect(pane.getByRole('paragraph')).toHaveCount(1)
    // Emptied: its name alone, with no numbers, no bar and no blank line.
    for (const { id } of [GROUND, OWNERSHIP, HOOD, SERVICES]) await takeOut(id)
    await refocus(page)
    await expect(pane.getByRole('paragraph')).toHaveCount(0)
    await expect(sequenceBar(pane)).toHaveCount(0)
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    // Removed: no pane, though Up next is Leadership's. Only the visit hides that one.
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
    await refocus(page)
    await expect(pane).toHaveCount(0)
    await expect(page.getByRole('alert')).toHaveText('')
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
  })

  test("[P1] AC-14 a Main book finished in another tab plays nothing here: its segment is full at once, and the place is Up next's", async ({
    page,
    seededServer,
  }) => {
    // Up next is in Learn Rust too, so the finished segment stays on screen.
    const server = await seededServer(asyncAt(160, { upNextBookId: HOOD.id }))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    const said = await recordStatus(page)
    await sendIntent(page.request, server, FINISH_READING, FINISH_ASYNC)
    await refocus(page)

    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await expect(numbers(page, DONE)).toBeVisible()
    await twoFrames(page)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    expect(await paintAt(page, ASYNC_AT)).toMatchObject(FULL)
    expect(await finishesSaid(said)).toEqual([])
  })

  test('[P2] AC-9 a Book finished in another tab while its Finish dialog is open: Done is refused, and Cancel lets the pane go to Up next', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    const said = await recordStatus(page)
    await sendIntent(page.request, server, FINISH_READING, FINISH_ASYNC)
    await pressDone(page, ASYNC.title)
    await expect(page.getByRole('alert')).not.toHaveText('')
    await expect(dialog).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])

    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    await twoFrames(page)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    expect(await finishesSaid(said)).toEqual([])
  })

  test("[P1] AC-14 a finish that finds another Main book on Home starts no visit: the pane is the new Main book's and nothing plays", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    await mainBookCard(page).getByRole('link', { name: ASYNC.title, exact: true }).click()
    await detailButton(page, 'Mark finished').click()
    const said = await recordStatus(page)
    // The finish lands; before its answer reaches the page, another tab starts Leadership's Book.
    await page.route(`**${FINISH_READING}`, async (route) => {
      const response = await route.fetch()
      await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
      await route.fulfill({ response })
    })
    await pressDone(page, ASYNC.title)

    await expect(mainBookCard(page).getByRole('link', { name: HARD.title, exact: true })).toBeVisible()
    await expect(pane.getByText('Book 2 of 4', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    await expect(pane).not.toContainText('finished')
    // Nor later, on the same history entry, once there is no Main book.
    await sendIntent(page.request, server, PAUSE, { bookId: HARD.id })
    await refocus(page)
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
    await twoFrames(page)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    expect(await finishesSaid(said)).toEqual([])
  })

  test('[P2] AC-6 an ordinary page save moves the numbers and the segment at once, with no motion', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    await savePage(page, 200)
    await expect(numbers(page, '2 of 5 Books · 880 of 1,900 pages · 46%')).toBeVisible()
    await expect(sequenceBar(sequencePane(page))).toHaveAttribute('aria-valuenow', '880')
    expect(await fillAt(page, ASYNC_AT)()).toBeCloseTo(0.5, 1)
    expect(await paintAt(page, ASYNC_AT)).toMatchObject({ start: 'outline', end: 'outline', line: 2 })
    expect(await segmentMotions(page)).toEqual([])
  })
})

test.describe('Story 19.2 How long the rest takes (automate)', () => {
  test('[P2] AC-4 with no Measured pace the field is empty and there is no result, but the pages left show; a typed pace gives one', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const left = paceCalculator(page).getByText('1,060 pages left', { exact: true })
    await expect(left).toBeVisible()
    await expect(paceField(page)).toHaveValue('')
    await expect(paceOutput(page)).toHaveText('')
    await paceField(page).fill('20')
    await expect(paceOutput(page)).toHaveText(/^About 53 days · /)
    await expect(left).toBeVisible()
  })
})
