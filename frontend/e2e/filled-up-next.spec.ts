// Epic 19 retro item 126: a filled Book that left its sequence gives way, as
// Oleg sees it (E2E, ATDD). The stored mark, the writers and the fill's table
// are read at API level (backend/tests/test_filled_up_next.py: AC-1 to AC-4 and
// AC-8; UpNextPlan in backend/tests/test_up_next_fill.py: AC-7); here are the
// Finish dialog's line (AC-5) and Book detail's Set as Up next (AC-6).
//
// The shelf is sequence-bar.ts's: Async Rust in Practice, from Learn Rust, is
// the Main book, and Rust Under the Hood is the next one. Systems Programming
// Basics is in no sequence.

import type { Page } from '@playwright/test'
import type { components } from '../src/api/generated/schema.d.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, rowLinks, storedLibrary, waitingPane } from './home.ts'
import { FINISH_READING, REMOVE_FROM_SEQUENCE, sendIntent, START_READING } from './intents.ts'
import { detailButton, statusSeen, watchStatus } from './library.ts'
import { asyncAt, finishDialog, rustShelf, savePage } from './sequence-bar.ts'
import { ASYNC, HARD, HOOD, LEARN_RUST, PROGRAMMING, STRATEGY } from './sequences.ts'

const KEEPS = 'Keeps it Up next when you finish a Book of a sequence.'
/** Up next as a finish left it, for a Book that is in no sequence any more. */
const FILLED = { upNextBookId: PROGRAMMING.id, upNextChosenByHand: false, upNextFilledByFinish: true }

const setUpNext = (page: Page) => detailButton(page, 'Set as Up next')
const finish = (book: { id: string }) => ({
  bookId: book.id,
  finishedOn: '2026-10-20',
  purposeFulfilled: null,
  rating: null,
})

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
})

test.describe('Epic 19 retro item 126 A filled Book that left its sequence gives way (ATDD)', () => {
  test('[P0] AC-5 the Finish dialog names the filled Book it pushes out and where it goes, and Done does what the view said', async ({
    page,
    seededServer,
  }) => {
    const main = { [ASYNC.id]: { readings: [{ startDate: '2026-10-01', currentPage: 372 }] } }
    const paused = [{ startDate: '2026-09-10', currentPage: 100, pausedAt: '2026-09-20' }]
    for (const [outcome, changes, seed] of [
      ['returns to the catalog.', {}, {}],
      ['stays on the side.', {}, { sideReadBookIds: [PROGRAMMING.id] }],
      ['moves to Waiting for you.', { [PROGRAMMING.id]: { readings: paused } }, {}],
    ] as const) {
      const server = await seededServer(rustShelf({ ...main, ...changes }, { ...FILLED, ...seed }))
      await page.goto(server.url)
      await savePage(page, ASYNC.pages)
      const dialog = finishDialog(page, ASYNC.title)
      await expect(dialog).toBeVisible()

      const line = `${HOOD.title} becomes Up next. ${PROGRAMMING.title} ${outcome}`
      await expect(dialog.getByText(line, { exact: true })).toBeVisible()

      const answer = await page.request.get(`${server.url}/api/views/book?id=${ASYNC.id}`)
      const { upNextAfterFinish: said } = (await answer.json()) as components['schemas']['BookDetailView']
      expect([said?.bookId, said?.displaced?.bookId]).toEqual([HOOD.id, PROGRAMMING.id])
      await dialog.getByRole('button', { name: 'Done', exact: true }).click()
      await expect(
        mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
      ).toBeFocused()
      expect(storedLibrary(server)).toMatchObject({
        mainBookId: null,
        upNextBookId: HOOD.id,
        upNextChosenByHand: false,
        upNextFilledByFinish: true,
      })
      const waits = outcome === 'moves to Waiting for you.' ? [PROGRAMMING.title] : []
      await expect(rowLinks(waitingPane(page)).filter({ hasText: PROGRAMMING.title })).toHaveText(waits)
    }
  })

  test('[P0] AC-6 a Book that a finish put in Up next keeps Set as Up next once it is in no sequence, and pressing it holds it there', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, { upNextBookId: null }))
    await sendIntent(page.request, server, FINISH_READING, finish(ASYNC))
    await sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId: HOOD.id })
    await page.goto(`${server.url}/book/${HOOD.id}`)
    const start = detailButton(page, 'Start reading')
    await expect(start).toBeVisible()

    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)

    await expect(page.getByText(KEEPS, { exact: true })).toBeVisible()
    await watchStatus(page)
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HOOD.title} is Up next.`)
    await expect(start).toBeFocused()
    await expect(setUpNext(page)).toHaveCount(0)
    await expect(page.getByText(KEEPS, { exact: true })).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([{ text: `${HOOD.title} is Up next.`, focused: 'Start reading' }])
    const chosen = { upNextBookId: HOOD.id, upNextChosenByHand: true, upNextFilledByFinish: false }
    expect(storedLibrary(server)).toMatchObject(chosen)
    // Chosen now: the finish that would have replaced it leaves it there.
    await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
    await sendIntent(page.request, server, FINISH_READING, finish(HARD))
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, ...chosen })

    // Parked by a start, then taken out of its sequence: no finish would replace it.
    const parked = await seededServer(asyncAt(372, { upNextBookId: null }))
    await sendIntent(page.request, parked, START_READING, { bookId: STRATEGY.id, purpose: null })
    await sendIntent(page.request, parked, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId: ASYNC.id })
    await page.goto(`${parked.url}/book/${ASYNC.id}`)
    await expect(detailButton(page, 'Resume')).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)
  })
})
