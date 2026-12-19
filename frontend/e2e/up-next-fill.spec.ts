// Story 19.3 Up next follows the sequence: what the app says and shows (E2E,
// ATDD). The criteria are numbered in the order of epics.md, Story 19.3; the
// flag, the fill's table and the views are read at API level
// (backend/tests/test_up_next_fill.py: AC-1 to AC-9, AC-11 and AC-14).
//
// The shelf is sequence-bar.ts's: Async Rust in Practice, the third Book of
// Learn Rust, is the Main book, and Rust Under the Hood is the next one. The
// builder counts a seeded Up next as chosen by hand, so each seed the fill may
// replace says `upNextChosenByHand: false`.

import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { popover, spine } from './bookcase.ts'
import { mainNav } from './dev-mode.ts'
import { expect, test } from './fixtures.ts'
import {
  fontFamily,
  mainBookCard,
  rowLinks,
  sliceTitles,
  startDialog,
  storedLibrary,
  upNextPane,
  waitingPane,
} from './home.ts'
import { FINISH_READING, sendIntent, UPDATE_PAGE } from './intents.ts'
import { AXE_TAGS, bottomOf, detailButton, statusSeen, topOf, watchStatus } from './library.ts'
import { asyncAt, finishDialog, rustShelf, savePage, sequencePane } from './sequence-bar.ts'
import {
  ASYNC,
  FLOW_18,
  HARD,
  HOOD,
  LEADERSHIP_SEQUENCE,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  mainButton,
  PROGRAMMING,
  sequenceUrl,
  STRATEGY,
} from './sequences.ts'

const KEEPS = 'Keeps it Up next when you finish a Book of a sequence.'
const BECOMES = `${HOOD.title} becomes Up next.`
const PARKED = { upNextChosenByHand: false }

const setUpNext = (page: Page) => detailButton(page, 'Set as Up next')
const suggestion = (page: Page, name: string) => mainBookCard(page).getByRole('button', { name, exact: true })
const pressDone = (dialog: Locator) => dialog.getByRole('button', { name: 'Done', exact: true }).click()

/** Book detail of the Main book, then **Mark finished**: the dialog, described by nothing but the new line. */
async function finishFromDetail(page: Page, url: string): Promise<Locator> {
  await page.goto(`${url}/book/${ASYNC.id}`)
  await detailButton(page, 'Mark finished').click()
  const dialog = finishDialog(page, ASYNC.title)
  await expect(dialog).toBeVisible()
  return dialog
}

async function violationsOf(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  return violations.map(({ id, nodes }) => `${id} (${nodes.length})`)
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
})

test.describe('Story 19.3 Up next follows the sequence (ATDD)', () => {
  test.skip('[P0] AC-10 above its buttons the Finish dialog says which Book becomes Up next and where the one it pushes out goes; nothing when none is pushed out', async ({
    page,
    seededServer,
  }) => {
    const pushedOut = [
      [HARD, {}, 'moves to Waiting for you.'],
      [STRATEGY, { sideReadBookIds: [STRATEGY.id] }, 'stays on the side.'],
      [STRATEGY, {}, 'returns to the catalog.'],
    ] as const
    for (const [book, seed, outcome] of pushedOut) {
      const server = await seededServer(asyncAt(372, { upNextBookId: book.id, ...PARKED, ...seed }))
      const line = `${BECOMES} ${book.title} ${outcome}`
      await page.goto(server.url)
      await savePage(page, ASYNC.pages)
      const dialog = finishDialog(page, ASYNC.title)
      await expect(dialog).toBeVisible()

      await expect(dialog.getByText(line, { exact: true })).toBeVisible()

      const said = dialog.getByText(line, { exact: true })
      expect(await bottomOf(said)).toBeLessThanOrEqual(
        await topOf(dialog.getByRole('button', { name: 'Done', exact: true })),
      )
      for (const title of [HOOD.title, book.title]) {
        expect(await fontFamily(said.getByText(title, { exact: true })), title).toMatch(/^ui-serif/)
      }
      expect(await fontFamily(said)).not.toMatch(/^ui-serif/)
      // Beside the line that says the page was saved.
      await expect(dialog).toHaveAccessibleDescription(new RegExp(line.replaceAll('.', '\\.')))
      // From Book detail it is the whole description.
      await expect(await finishFromDetail(page, server.url)).toHaveAccessibleDescription(line)
    }

    for (const [why, seed] of Object.entries({
      empty: { upNextBookId: null },
      'chosen by hand': { upNextBookId: HARD.id },
      'in no sequence': { upNextBookId: PROGRAMMING.id, ...PARKED },
      'the next Book already': { upNextBookId: HOOD.id, ...PARKED },
    })) {
      const server = await seededServer(asyncAt(372, seed))
      const dialog = await finishFromDetail(page, server.url)
      await expect(dialog, why).toHaveAccessibleDescription('')
      await expect(dialog, why).not.toContainText('Up next')
    }
  })

  test.skip('[P0] AC-12 a Book of a sequence that is Up next but not chosen keeps Set as Up next, which then holds it there after a finish', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, PARKED))
    await page.goto(`${server.url}/book/${HARD.id}`)
    const resume = detailButton(page, 'Resume')
    await expect(resume).toBeVisible()

    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)

    await expect(page.getByText(KEEPS, { exact: true })).toBeVisible()
    await watchStatus(page)
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    await expect(resume).toBeFocused()
    await expect(setUpNext(page)).toHaveCount(0)
    await expect(page.getByText(KEEPS, { exact: true })).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([{ text: `${HARD.title} is Up next.`, focused: 'Resume' }])
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: HARD.id, upNextChosenByHand: true })
    // Chosen now: a later finish leaves it there, and a fresh page doesn't offer it.
    const finish = { bookId: ASYNC.id, finishedOn: '2026-10-20', purposeFulfilled: null, rating: null }
    await sendIntent(page.request, server, FINISH_READING, finish)
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HARD.id, upNextChosenByHand: true })
    await page.reload()
    await expect(resume).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)

    // Parked, but in no sequence: a finish never replaces it.
    const alone = await seededServer(asyncAt(372, { upNextBookId: PROGRAMMING.id, ...PARKED }))
    await page.goto(`${alone.url}/book/${PROGRAMMING.id}`)
    await expect(detailButton(page, 'Start reading')).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)

    // The Spine popover keeps its one action.
    const parked = await seededServer(asyncAt(372, { upNextBookId: STRATEGY.id, ...PARKED }))
    await page.goto(`${parked.url}/catalog`)
    await spine(page, `${STRATEGY.title} by ${STRATEGY.authors[0]}, not read yet, Up next`).click()
    const card = popover(page, STRATEGY.title)
    await expect(card.getByRole('button', { name: 'Start reading', exact: true })).toBeVisible()
    await expect(card.getByRole('button', { name: 'Set as Up next', exact: true })).toHaveCount(0)
  })

  test.skip('[P0] AC-13 after a finish that fills Up next the Main book card suggests that Book, focused, and the slice starts with it', async ({
    page,
    seededServer,
  }) => {
    const paused = [{ startDate: '2026-09-10', currentPage: 100, pausedAt: '2026-09-20' }]
    for (const [name, changes] of [
      [`Start reading ${HOOD.title}`, {}],
      [`Resume ${HOOD.title}`, { [HOOD.id]: { readings: paused } }],
    ] as const) {
      const reading = { readings: [{ startDate: '2026-10-01', currentPage: 372 }] }
      const server = await seededServer(rustShelf({ [ASYNC.id]: reading, ...changes }, PARKED))
      await page.goto(server.url)
      await savePage(page, ASYNC.pages)
      await pressDone(finishDialog(page, ASYNC.title))
      await expect(mainBookCard(page).getByText('No Main book.', { exact: true })).toBeVisible()

      await expect(suggestion(page, name)).toBeFocused()

      expect((await sliceTitles(page)).slice(0, 2)).toEqual([HOOD.title, ASYNC.title])
      // Nothing started by itself.
      expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id })
    }
  })

  test.skip("[P1] AC-15 once the finish visit ends, Home's Sequence pane is still Learn Rust's, at the Book the fill put in Up next", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, PARKED))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await savePage(page, ASYNC.pages)
    await pressDone(finishDialog(page, ASYNC.title))
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Catalog', exact: true })).toBeVisible()
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()

    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()

    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    await expect(pane.getByText('3 of 5 Books · 1,080 of 1,900 pages · 56%', { exact: true })).toBeVisible()
  })

  test.skip('[P1] AC-16 the Finish dialog with its line and Book detail with its hint have no axe violation, light and dark', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, PARKED))
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      const dialog = await finishFromDetail(page, server.url)

      await expect(
        dialog.getByText(`${BECOMES} ${HARD.title} moves to Waiting for you.`, { exact: true }),
      ).toBeVisible()

      expect(await violationsOf(page), `${colorScheme} Finish dialog`).toEqual([])
      await page.goto(`${server.url}/book/${HARD.id}`)
      await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
      expect(await violationsOf(page), `${colorScheme} Book detail`).toEqual([])
    }
  })

  test.skip('[P0] AC-17 Flow 18: starting Book 3 parks Hard Conversations, and the finish names the push-out and offers the next Book; chosen by hand, it stays', async ({
    page,
    seededServer,
  }) => {
    const shelf = { ...FLOW_18, sequences: [LEADERSHIP_SEQUENCE, LEARN_RUST_SEQUENCE] }
    /** Steps 4 and 5: Async Rust started from its row, then read to p.372. */
    const startBook3 = async () => {
      const server = await seededServer(shelf)
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await mainButton(page, `Start reading ${ASYNC.title}`).click()
      const dialog = startDialog(page, `Start ${ASYNC.title}?`)
      await expect(dialog).toContainText(`This pauses ${HARD.title} at p.90 (29%).`)
      await dialog.getByRole('button', { name: 'Start reading', exact: true }).click()
      await expect(mainBookCard(page).getByRole('link', { name: ASYNC.title, exact: true })).toBeVisible()
      await expect(upNextPane(page)).toContainText(HARD.title)
      await sendIntent(page.request, server, UPDATE_PAGE, { bookId: ASYNC.id, page: 372 })
      return server
    }
    const finishOnHome = async (url: string) => {
      await page.goto(url)
      await savePage(page, ASYNC.pages)
      const dialog = finishDialog(page, ASYNC.title)
      await expect(dialog).toBeVisible()
      return dialog
    }

    const server = await startBook3()
    const dialog = await finishOnHome(server.url)

    await expect(dialog.getByText(`${BECOMES} ${HARD.title} moves to Waiting for you.`, { exact: true })).toBeVisible()

    await pressDone(dialog)
    await expect(suggestion(page, `Start reading ${HOOD.title}`)).toBeFocused()
    await expect(sequencePane(page).getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id })
    await expect(rowLinks(waitingPane(page))).toHaveText([HARD.title])

    // Keeping the other book close: Set as Up next on it before the finish.
    const kept = await startBook3()
    await page.goto(`${kept.url}/book/${HARD.id}`)
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    const quiet = await finishOnHome(kept.url)
    await expect(quiet).not.toContainText('Up next')
    await pressDone(quiet)
    await expect(suggestion(page, `Resume ${HARD.title}`)).toBeFocused()
    await page.goto(sequenceUrl(kept, LEARN_RUST))
    await expect(mainButton(page, `Start reading ${HOOD.title}`)).toBeVisible()
  })
})
