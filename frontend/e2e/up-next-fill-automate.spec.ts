// Story 19.3 Up next follows the sequence: what the ATDD leaves, the build's
// follow-ups and the review left open (E2E, automate). The Finish dialog's
// line when the dialog is opened again, beside a refused date, for a Book that
// isn't Main, and with a title that has no break; and Set as Up next on a Book
// the app itself parked: by a Pause on this page, by a fill, by joining a
// sequence, and when another tab's start overtakes the press. And, for Epic 19
// retro item 126, on a filled Book that leaves its sequence while its page is open.
// Last, spec-set-as-up-next-drops-its-line-when-overtaken: the overtaken press of
// a Book that wasn't Up next, and a later change that makes it so; a press whose
// view renders a tick late, overtaken or not; one on a parked Book that another
// tab parks again; one whose refetch fails; and one whose refetched view has no
// button, so focus can't stay on it. Then what the person does while the press is
// out, and a later fetch of the Book that fails before the press resolves.
//
// The shelf is sequence-bar.ts's, as in up-next-fill.spec.ts.

import type { Locator, Page } from '@playwright/test'
import { twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, storedLibrary } from './home.ts'
import {
  FINISH_READING,
  PAUSE,
  REMOVE_FROM_SEQUENCE,
  sendIntent,
  SET_FAVOURITE,
  SET_UP_NEXT,
  START_READING,
} from './intents.ts'
import { detailButton, failView, holdRoute, refocusWindow, statusSeen, watchStatus } from './library.ts'
import { asyncAt, finishDialog, HOME_VIEW, rustShelf, savePage } from './sequence-bar.ts'
import { ASYNC, HARD, HOOD, LEARN_RUST, PROGRAMMING, sequenceDialog, SERVICES, STRATEGY } from './sequences.ts'

const KEEPS = 'Keeps it Up next when you finish a Book of a sequence.'
const REPLACES = 'Replaces the current Up next.'
const LINE = `${HOOD.title} becomes Up next. ${HARD.title} moves to Waiting for you.`
/** Async Rust is Main at p.372, and Hard Conversations only landed in Up next. */
const PARKED = asyncAt(372, { upNextChosenByHand: false })

const setUpNext = (page: Page) => detailButton(page, 'Set as Up next')
const dialogButton = (dialog: Locator, name: 'Done' | 'Cancel') => dialog.getByRole('button', { name, exact: true })

/**
 * The query client tells the page of a new view in a timer of 0 ms. Later timers of 0 ms make that
 * tick a long one, so a press always resolves before the page has rendered its refetched view.
 */
async function renderViewsLate(page: Page): Promise<void> {
  await page.evaluate(() => {
    const setTimer = window.setTimeout.bind(window)
    const later = (handler: TimerHandler, delay = 0, ...args: unknown[]) =>
      setTimer(handler, delay === 0 ? 100 : delay, ...args)
    window.setTimeout = later as typeof window.setTimeout
  })
}

/** **Mark finished** on the Book detail that is open: its Finish dialog. */
async function markFinished(page: Page, title: string): Promise<Locator> {
  await detailButton(page, 'Mark finished').click()
  const dialog = finishDialog(page, title)
  await expect(dialog).toBeVisible()
  return dialog
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
})

test.describe("Story 19.3 The Finish dialog's Up next line (automate)", () => {
  test('[P1] AC-10 cancelled and opened again, the dialog says what the finish would do now', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    const first = await markFinished(page, ASYNC.title)
    await expect(first).toHaveAccessibleDescription(LINE)
    await dialogButton(first, 'Cancel').click()
    await expect(first).toHaveCount(0)
    expect(storedLibrary(server)).toMatchObject({ mainBookId: ASYNC.id, upNextBookId: HARD.id })

    // Chosen in another tab, with no refetch here in between.
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: HARD.id })
    const again = await markFinished(page, ASYNC.title)

    await expect(again).toHaveAccessibleDescription('')
    await expect(again).not.toContainText('Up next')
    await dialogButton(again, 'Done').click()
    await expect(mainBookCard(page).getByRole('button', { name: `Resume ${HARD.title}`, exact: true })).toBeFocused()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HARD.id, upNextChosenByHand: true })
  })

  test('[P1] AC-10 a refused date leaves the line and fills nothing; corrected, Done fills', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    const dialog = await markFinished(page, ASYNC.title)
    const date = dialog.getByLabel('Finished on', { exact: true })
    await date.fill('2999-01-01')
    await dialogButton(dialog, 'Done').click()

    await expect(dialog.getByText("Finished on can't be in the future.", { exact: true })).toBeVisible()
    await expect(date).toBeFocused()
    await expect(dialog.getByText(LINE, { exact: true })).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(LINE)
    expect(storedLibrary(server)).toMatchObject({ mainBookId: ASYNC.id, upNextBookId: HARD.id })

    await date.fill('2026-10-20')
    await dialogButton(dialog, 'Done').click()
    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
  })

  test('[P2] AC-10 finishing a Book that is not Main says nothing of Up next and leaves it; the Main book then names the one after', async ({
    page,
    seededServer,
  }) => {
    const paused = { readings: [{ startDate: '2026-09-10', currentPage: 100, pausedAt: '2026-09-20' }] }
    const main = { readings: [{ startDate: '2026-10-01', currentPage: 372 }] }
    const server = await seededServer(rustShelf({ [ASYNC.id]: main, [HOOD.id]: paused }, { upNextChosenByHand: false }))
    await page.goto(`${server.url}/book/${HOOD.id}`)
    const dialog = await markFinished(page, HOOD.title)

    await expect(dialog).toHaveAccessibleDescription('')
    await expect(dialog).not.toContainText('Up next')

    await dialogButton(dialog, 'Done').click()
    await expect(dialog).toHaveCount(0)
    await expect(page).toHaveURL(`${server.url}/book/${HOOD.id}`)
    expect(storedLibrary(server)).toMatchObject({
      mainBookId: ASYNC.id,
      upNextBookId: HARD.id,
      upNextChosenByHand: false,
    })

    // Read early, so the Main book's finish goes past it.
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    await expect(await markFinished(page, ASYNC.title)).toHaveAccessibleDescription(
      `${SERVICES.title} becomes Up next. ${HARD.title} moves to Waiting for you.`,
    )
  })

  test('[P3] AC-10 titles with nowhere to break wrap inside the dialog', async ({ page, seededServer }) => {
    const long = 'Unbroken'.repeat(20)
    const main = { readings: [{ startDate: '2026-10-01', currentPage: 372 }] }
    const server = await seededServer(
      rustShelf({ [ASYNC.id]: main, [HOOD.id]: { title: long } }, { upNextChosenByHand: false }),
    )
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    const dialog = await markFinished(page, ASYNC.title)
    const line = dialog.getByText(`${long} becomes Up next. ${HARD.title} moves to Waiting for you.`, { exact: true })
    await expect(line).toBeVisible()

    expect(await line.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
    expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
  })
})

test.describe('Story 19.3 Keeping a parked Book (automate)', () => {
  test('[P1] AC-12 a Pause on Book detail parks the Book there, and the same page offers to keep it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, { upNextBookId: null }))
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    await expect(detailButton(page, 'Pause')).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)
    await watchStatus(page)
    await detailButton(page, 'Pause').click()

    await expect(detailButton(page, 'Resume')).toBeFocused()
    const pausedLine = `Paused ${ASYNC.title} at p.372. It's Up next.`
    await expect(page.getByRole('status')).toHaveText(pausedLine)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: ASYNC.id, upNextChosenByHand: false })

    await setUpNext(page).click()
    const keptLine = `${ASYNC.title} is Up next.`
    await expect(page.getByRole('status')).toHaveText(keptLine)
    await expect(setUpNext(page)).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([
      { text: pausedLine, focused: 'Resume' },
      { text: keptLine, focused: 'Resume' },
    ])
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: ASYNC.id, upNextChosenByHand: true })
  })

  test("[P1] AC-12 the Book a finish put in Up next can be kept too: another sequence's finish then leaves it", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(server.url)
    await savePage(page, ASYNC.pages)
    await dialogButton(finishDialog(page, ASYNC.title), 'Done').click()
    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()

    await page.goto(`${server.url}/book/${HOOD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HOOD.title} is Up next.`)
    await expect(detailButton(page, 'Start reading')).toBeFocused()

    await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
    await page.goto(`${server.url}/book/${HARD.id}`)
    const dialog = await markFinished(page, HARD.title)
    await expect(dialog).toHaveAccessibleDescription('')
    await dialogButton(dialog, 'Done').click()
    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: true })
  })

  test('[P2] AC-12 a parked Book in no sequence gets the button once it joins one, on the same page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, { upNextBookId: PROGRAMMING.id, upNextChosenByHand: false }))
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    await expect(setUpNext(page)).toHaveCount(0)
    const dialog = sequenceDialog(page, `Add ${PROGRAMMING.title} to a sequence`)
    await dialog.getByRole('radio', { name: 'Leadership, 4 Books', exact: true }).check()
    await dialog.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(dialog).toHaveCount(0)

    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: PROGRAMMING.id, upNextChosenByHand: false })
  })

  test('[P1] item 126 AC-6 a filled Book that leaves its sequence while its page is open keeps Set as Up next, its hint and the focus on it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, { upNextBookId: null }))
    const finish = { bookId: ASYNC.id, finishedOn: '2026-10-20', purposeFulfilled: null, rating: null }
    await sendIntent(page.request, server, FINISH_READING, finish)
    await page.goto(`${server.url}/book/${HOOD.id}`)
    await expect(detailButton(page, 'Move to another sequence')).toBeVisible()
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await setUpNext(page).focus()
    await watchStatus(page)

    // Another tab takes it out of Learn Rust, then this one regains focus and refetches.
    await sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId: HOOD.id })
    await refocusWindow(page, 'visibilitychange')

    await expect(detailButton(page, 'Add to sequence')).toBeVisible()
    await expect(setUpNext(page)).toBeFocused()
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    expect(await statusSeen(page)).toEqual([])

    await page.keyboard.press('Enter')
    const line = `${HOOD.title} is Up next.`
    await expect(page.getByRole('status')).toHaveText(line)
    await expect(setUpNext(page)).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([{ text: line, focused: 'Start reading' }])
    expect(storedLibrary(server)).toMatchObject({
      upNextBookId: HOOD.id,
      upNextChosenByHand: true,
      upNextFilledByFinish: false,
    })
  })

  test("[P2] AC-12 a press that another tab's start overtakes says nothing, and the button is there for the Book as it is now", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${HARD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await watchStatus(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    // Before this page has seen its choice, a start parks Async Rust over it.
    await sendIntent(page.request, server, START_READING, { bookId: STRATEGY.id, purpose: null })
    expect(storedLibrary(server)).toMatchObject({ mainBookId: STRATEGY.id, upNextBookId: ASYNC.id })
    release()

    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await expect(setUpNext(page)).not.toHaveAttribute('aria-disabled', 'true')
    // A line is said 100ms after focus moves for it, so focus that stayed is what shows none is on its way.
    await twoFrames(page)
    await expect(setUpNext(page)).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
    await expect(page.getByRole('alert')).toHaveText('')

    // Pressed again, with nothing in the way: said once.
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    expect(await statusSeen(page)).toEqual([{ text: `${HARD.title} is Up next.`, focused: 'Resume' }])
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: HARD.id, upNextChosenByHand: true })
  })
})

// spec-set-as-up-next-drops-its-line-when-overtaken: the press settles on the first view its refetch brings.
test.describe('Set as Up next drops its line when another tab overtakes it (ATDD)', () => {
  test("[P1] AC-1 a press that another tab's start overtakes says nothing, nor does a later change that makes the Book Up next", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await watchStatus(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    // Before this page has seen its choice, a start parks Async Rust over it: the Book is back where it was.
    await sendIntent(page.request, server, START_READING, { bookId: PROGRAMMING.id, purpose: null })
    expect(storedLibrary(server)).toMatchObject({ mainBookId: PROGRAMMING.id, upNextBookId: ASYNC.id })
    await expect(setUpNext(page)).toHaveAttribute('aria-disabled', 'true')
    release()

    await expect(setUpNext(page)).not.toHaveAttribute('aria-disabled', 'true')
    // A line is said 100ms after focus moves for it, so focus that stayed is what shows none is on its way.
    await twoFrames(page)
    await expect(setUpNext(page)).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
    await expect(page.getByRole('alert')).toHaveText('')

    // Later another tab makes it Up next, and this one regains focus and refetches. Nothing was pressed here.
    const edit = detailButton(page, 'Edit')
    await edit.focus()
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: STRATEGY.id })
    await refocusWindow(page, 'visibilitychange')
    await expect(setUpNext(page)).toHaveCount(0)
    await twoFrames(page)
    await expect(edit).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: STRATEGY.id, upNextChosenByHand: true })
  })

  test('[P1] AC-2 a press whose refetched view renders a tick late still moves focus to the primary, then says the line', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await watchStatus(page)
    await renderViewsLate(page)
    await setUpNext(page).click()

    const line = `${STRATEGY.title} is Up next.`
    await expect(page.getByRole('status')).toHaveText(line)
    await expect(setUpNext(page)).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([{ text: line, focused: 'Start reading' }])
  })

  test('[P1] AC-1 a press on a parked Book that another tab starts and pauses again says nothing, and focus stays on the button', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${HARD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await watchStatus(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    // Before this page has seen its choice, the Book is started and parked again: Up next, but not chosen.
    await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
    await sendIntent(page.request, server, PAUSE, { bookId: HARD.id })
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: HARD.id, upNextChosenByHand: false })
    await expect(setUpNext(page)).toHaveAttribute('aria-disabled', 'true')
    release()

    await expect(setUpNext(page)).not.toHaveAttribute('aria-disabled', 'true')
    // A line is said 100ms after focus moves for it, so focus that stayed is what shows none is on its way.
    await twoFrames(page)
    await expect(setUpNext(page)).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
  })

  test('[P2] a press on a parked Book whose refetch fails says nothing, nor does the later refetch that shows the choice', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${HARD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await watchStatus(page)
    const views = '**/api/views/book?*'
    await failView(page, views)
    const failed = page.waitForResponse(views)
    await setUpNext(page).click()
    expect((await failed).status()).toBe(500)
    await expect(setUpNext(page)).not.toHaveAttribute('aria-disabled', 'true')
    await twoFrames(page)
    await expect(setUpNext(page)).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: HARD.id, upNextChosenByHand: true })

    await page.unroute(views)
    const edit = detailButton(page, 'Edit')
    await edit.focus()
    await refocusWindow(page, 'visibilitychange')
    await expect(setUpNext(page)).toHaveCount(0)
    await twoFrames(page)
    await expect(edit).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
  })

  test('[P1] AC-1 an overtaken press whose view renders a tick late is settled by it too: a later change says nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    const star = detailButton(page, 'Favourite')
    await expect(star).toHaveAttribute('aria-pressed', 'false')
    await watchStatus(page)
    await renderViewsLate(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    await sendIntent(page.request, server, START_READING, { bookId: PROGRAMMING.id, purpose: null })
    // The Book is back where it was, so its star is what shows that the overtaken view has rendered.
    await sendIntent(page.request, server, SET_FAVOURITE, { bookId: STRATEGY.id, favourite: true })
    release()
    await expect(star).toHaveAttribute('aria-pressed', 'true')
    await twoFrames(page)
    await expect(setUpNext(page)).toBeFocused()

    const edit = detailButton(page, 'Edit')
    await edit.focus()
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: STRATEGY.id })
    await refocusWindow(page, 'visibilitychange')
    await expect(setUpNext(page)).toHaveCount(0)
    await twoFrames(page)
    await expect(edit).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
  })

  for (const { overtaken, pauses, focused } of [
    { overtaken: 'starts', pauses: false, focused: 'the heading' },
    { overtaken: 'starts and pauses', pauses: true, focused: 'Resume' },
  ]) {
    test(`[P1] a press on a Book in no sequence that another tab ${overtaken} says nothing, and focus goes from the button that left to ${focused}`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(PARKED)
      await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
      await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
      await watchStatus(page)
      const release = await holdRoute(page, '**/api/views/book?*')
      const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
      await setUpNext(page).click()
      expect((await saved).status()).toBe(200)
      await sendIntent(page.request, server, START_READING, { bookId: PROGRAMMING.id, purpose: null })
      if (pauses) await sendIntent(page.request, server, PAUSE, { bookId: PROGRAMMING.id })
      release()

      await expect(setUpNext(page)).toHaveCount(0)
      const heading = page.getByRole('main').getByRole('heading', { level: 1, name: PROGRAMMING.title, exact: true })
      await expect(pauses ? detailButton(page, 'Resume') : heading).toBeFocused()
      expect(await statusSeen(page)).toEqual([])
      await expect(page.getByRole('alert')).toHaveText('')
    })
  }
})

test.describe('Set as Up next drops its line when another tab overtakes it (automate)', () => {
  test('[P2] focus the person moved while the press was out stays there when the overtaken view has no button', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await watchStatus(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    const edit = detailButton(page, 'Edit')
    await edit.focus()
    await sendIntent(page.request, server, START_READING, { bookId: PROGRAMMING.id, purpose: null })
    release()

    // Pause shows once the Book is Main here.
    await expect(detailButton(page, 'Pause')).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)
    await twoFrames(page)
    await expect(edit).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
  })

  test('[P2] an overtaken press whose button is still there moves no focus, even when nothing has it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await watchStatus(page)
    const release = await holdRoute(page, '**/api/views/book?*')
    const saved = page.waitForResponse(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    expect((await saved).status()).toBe(200)
    // As a click on the page's empty space does.
    await setUpNext(page).blur()
    await sendIntent(page.request, server, START_READING, { bookId: PROGRAMMING.id, purpose: null })
    release()

    await expect(setUpNext(page)).not.toHaveAttribute('aria-disabled', 'true')
    await twoFrames(page)
    await expect(page.locator('body')).toBeFocused()
    expect(await statusSeen(page)).toEqual([])
  })

  test("[P2] a press whose view is in says its line though a later fetch of the Book fails before Home's view is in", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(REPLACES)
    await watchStatus(page)
    // The press resolves only once every view on the page has refetched, Home's for the hint included.
    const release = await holdRoute(page, HOME_VIEW)
    await setUpNext(page).click()
    await expect(setUpNext(page)).toHaveCount(0)
    expect(await statusSeen(page)).toEqual([])

    const views = '**/api/views/book?*'
    await failView(page, views)
    const failed = page.waitForResponse(views)
    await refocusWindow(page, 'visibilitychange')
    expect((await failed).status()).toBe(500)
    await twoFrames(page)
    expect(await statusSeen(page)).toEqual([])
    release()

    const line = `${STRATEGY.title} is Up next.`
    await expect(page.getByRole('status')).toHaveText(line)
    expect(await statusSeen(page)).toEqual([{ text: line, focused: 'Start reading' }])
  })
})
