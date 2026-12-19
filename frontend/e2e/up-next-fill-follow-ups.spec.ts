// Story 19.3 Up next follows the sequence: the branches the ATDD leaves left
// to the build (the checklist's Green-phase follow-ups), beside
// up-next-fill.spec.ts. A couldn't-save line and the Up next line in one
// Finish dialog; another tab's choice while that dialog is open; a press of
// Set as Up next on a parked Book that fails, one held in flight, and one from a
// stale tab; its hint against any other Book's, and none when Up next was empty
// at the press; and the fill after a finish
// from Book detail.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { libraryBytes, mainBookCard, sliceTitles, storedLibrary, upNextPane } from './home.ts'
import { FINISH_READING, sendIntent, SET_UP_NEXT, START_READING } from './intents.ts'
import { bottomOf, COULDNT_SAVE, detailButton, holdRoute, routeCouldntSave, topOf } from './library.ts'
import { asyncAt, finishDialog, refocus, savePage } from './sequence-bar.ts'
import { ASYNC, HARD, HOOD, PROGRAMMING, STRATEGY } from './sequences.ts'

const KEEPS = 'Keeps it Up next when you finish a Book of a sequence.'
const REPLACES = 'Replaces the current Up next.'
const MAIN_CANT = "Your Main book can't be Up next."
const LINE = `${HOOD.title} becomes Up next. ${HARD.title} moves to Waiting for you.`
/** Async Rust is Main at p.372, and Hard Conversations only landed in Up next. */
const PARKED = asyncAt(372, { upNextChosenByHand: false })

const setUpNext = (page: Page) => detailButton(page, 'Set as Up next')
const doneButton = (dialog: Locator) => dialog.getByRole('button', { name: 'Done', exact: true })

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
})

test.describe('Story 19.3 Up next follows the sequence (follow-ups)', () => {
  test("[P1] AC-10 a couldn't-save line shows between the Up next line and the buttons, and the retry fills Up next", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(server.url)
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    const line = dialog.getByText(LINE, { exact: true })
    await expect(line).toBeVisible()
    const before = libraryBytes(server)
    await routeCouldntSave(page, FINISH_READING)
    await doneButton(dialog).click()

    const alert = dialog.getByText(COULDNT_SAVE, { exact: true })
    await expect(alert).toBeVisible()
    await expect(page.getByRole('alert')).toHaveText(COULDNT_SAVE)
    await expect(line).toBeVisible()
    expect(await topOf(alert)).toBeGreaterThanOrEqual(await bottomOf(line))
    expect(await topOf(doneButton(dialog))).toBeGreaterThanOrEqual(await bottomOf(alert))
    // Still described by the saved page, then the Up next line.
    await expect(dialog).toHaveAccessibleDescription(`Page 400 of 400, 100%. ${LINE}`)
    expect(libraryBytes(server)).toBe(before)

    await page.unroute(`**${FINISH_READING}`)
    await doneButton(dialog).click()
    await expect(mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}` })).toBeFocused()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
  })

  test('[P1] AC-10 the line is fixed when the dialog opens: a choice made in another tab leaves it, and the finish keeps that choice', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(server.url)
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog.getByText(LINE, { exact: true })).toBeVisible()

    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: STRATEGY.id })
    const book = page.waitForResponse('**/api/views/book?*')
    await refocus(page)
    // The view it was opened from would show no line now.
    expect(await (await book).json()).toMatchObject({ id: ASYNC.id, upNextAfterFinish: null })
    await expect(upNextPane(page)).toContainText(STRATEGY.title)
    await expect(dialog.getByText(LINE, { exact: true })).toBeVisible()

    await doneButton(dialog).click()
    await expect(mainBookCard(page).getByRole('button', { name: `Start reading ${STRATEGY.title}` })).toBeFocused()
    expect(storedLibrary(server)).toMatchObject({ upNextBookId: STRATEGY.id, upNextChosenByHand: true })
  })

  test("[P1] AC-12 a couldn't-save on a parked Book shows its line below the hint and keeps the button, the hint and focus", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await routeCouldntSave(page, SET_UP_NEXT)
    await page.goto(`${server.url}/book/${HARD.id}`)
    const before = libraryBytes(server)
    await setUpNext(page).click()

    await expect(page.getByRole('alert')).toHaveText(COULDNT_SAVE)
    const line = page.getByRole('main').getByText(COULDNT_SAVE, { exact: true })
    await expect(line).toBeVisible()
    await expect(setUpNext(page)).toBeFocused()
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    expect(await topOf(line)).toBeGreaterThanOrEqual(await bottomOf(page.getByText(KEEPS, { exact: true })))
    await expect(page.getByRole('status')).toHaveText('')
    expect(libraryBytes(server)).toBe(before)

    // The retry chooses it, and says so.
    await page.unroute(`**${SET_UP_NEXT}`)
    await setUpNext(page).click()
    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    await expect(detailButton(page, 'Resume')).toBeFocused()
    await expect(line).toHaveCount(0)
    await expect(setUpNext(page)).toHaveCount(0)
  })

  test('[P2] AC-12 while the press is out the parked Book keeps its button and hint', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    const release = await holdRoute(page, `**${SET_UP_NEXT}`)
    await page.goto(`${server.url}/book/${HARD.id}`)
    await setUpNext(page).click()

    await expect(setUpNext(page)).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByText(KEEPS, { exact: true })).toBeVisible()
    await expect(page.getByRole('status')).toHaveText('')

    release()
    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    await expect(setUpNext(page)).toHaveCount(0)
  })

  test('[P2] AC-12 with nothing in Up next, the hint stays away when Home learns of the choice before the Book does', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(372, { upNextBookId: null }))
    await page.goto(`${server.url}/book/${STRATEGY.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription('')
    // Any moment the page shows the hint from now on, however short.
    await page.evaluate((hint) => {
      const main = document.querySelector('main')
      if (main === null) throw new Error('no main')
      const seen = window as unknown as { hintSeen: boolean }
      seen.hintSeen = false
      new MutationObserver(() => {
        if (main.textContent?.includes(hint)) seen.hintSeen = true
      }).observe(main, { childList: true, characterData: true, subtree: true })
    }, REPLACES)

    const release = await holdRoute(page, '**/api/views/book?*')
    const home = page.waitForResponse(async (response) => {
      return response.url().endsWith('/api/views/home') && (await response.json()).upNext?.id === STRATEGY.id
    })
    await setUpNext(page).click()
    await home
    // Home has the Book in Up next; the Book's own view is still on its way.
    await expect(setUpNext(page)).toHaveAttribute('aria-disabled', 'true')
    await expect(setUpNext(page)).toHaveAccessibleDescription('Setting the book as Up next.')

    release()
    await expect(page.getByRole('status')).toHaveText(`${STRATEGY.title} is Up next.`)
    await expect(setUpNext(page)).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { hintSeen: boolean }).hintSeen)).toBe(false)
  })

  test("[P1] AC-12 a stale tab's press on a parked Book says it is Up next when another tab chose it, and is refused when another tab made it Main", async ({
    page,
    seededServer,
  }) => {
    // Chosen in another tab: the press changes nothing, and is said like any success.
    const chosen = await seededServer(PARKED)
    await page.goto(`${chosen.url}/book/${HARD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await sendIntent(page.request, chosen, SET_UP_NEXT, { bookId: HARD.id })
    expect(storedLibrary(chosen)).toMatchObject({ upNextBookId: HARD.id, upNextChosenByHand: true })
    const afterChoice = libraryBytes(chosen)
    await setUpNext(page).click()

    await expect(page.getByRole('status')).toHaveText(`${HARD.title} is Up next.`)
    await expect(setUpNext(page)).toHaveCount(0)
    await expect(detailButton(page, 'Resume')).toBeFocused()
    await expect(page.getByRole('alert')).toHaveText('')
    expect(libraryBytes(chosen)).toBe(afterChoice)

    // Made the Main book in another tab: the refusal, where the button was, and no primary to focus.
    const started = await seededServer(PARKED)
    await page.goto(`${started.url}/book/${HARD.id}`)
    await expect(setUpNext(page)).toHaveAccessibleDescription(KEEPS)
    await sendIntent(page.request, started, START_READING, { bookId: HARD.id, purpose: null })
    expect(storedLibrary(started)).toMatchObject({ mainBookId: HARD.id, upNextBookId: ASYNC.id })
    const afterStart = libraryBytes(started)
    await setUpNext(page).click()

    await expect(page.getByRole('alert')).toHaveText(MAIN_CANT)
    await expect(page.getByRole('main').getByText(MAIN_CANT, { exact: true })).toBeVisible()
    await expect(setUpNext(page)).toHaveCount(0)
    await expect(page.locator('main h1')).toBeFocused()
    await expect(page.getByRole('status')).toHaveText('')
    expect(libraryBytes(started)).toBe(afterStart)
  })

  test('[P1] AC-12 only the parked Book says it is kept; any other Book, in a sequence or not, says what it replaces', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    for (const [book, hint] of [
      [HARD, KEEPS],
      [STRATEGY, REPLACES],
      [PROGRAMMING, REPLACES],
    ] as const) {
      await page.goto(`${server.url}/book/${book.id}`)
      await expect(setUpNext(page), book.title).toHaveAccessibleDescription(hint)
    }

    // With nothing in Up next there is nothing to replace or keep.
    const empty = await seededServer(asyncAt(372, { upNextBookId: null }))
    await page.goto(`${empty.url}/book/${HARD.id}`)
    await expect(detailButton(page, 'Resume')).toBeVisible()
    await expect(setUpNext(page)).toHaveAccessibleDescription('')
  })

  test('[P1] AC-13 a finish from Book detail fills Up next, and Home suggests that Book, focused', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PARKED)
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    await detailButton(page, 'Mark finished').click()
    await doneButton(finishDialog(page, ASYNC.title)).click()

    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()
    expect((await sliceTitles(page)).slice(0, 2)).toEqual([HOOD.title, ASYNC.title])
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
  })
})
