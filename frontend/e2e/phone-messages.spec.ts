// Story 21.1's messages on the phone (automate): a failed or refused save's
// line is scrolled clear of the bottom bar and of a dialog's stuck buttons
// when it is next to what was pressed, and only then. A far-away line and the
// desktop scroll nothing. Also logging a page where the window is short, and
// "⋯" open while the layout changes.
// The `phone` project runs these (412 × 760, touch).

import type { Locator, Page } from '@playwright/test'
import { bookRows, popover, shelfOf } from './bookcase.ts'
import { addCardNote, cardNotePanel } from './card-note-keys.ts'
import { twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sliceSpine, storedBook } from './home.ts'
import { EDIT_PURPOSE, SET_FAVOURITE, SET_UP_NEXT, UPDATE_PAGE } from './intents.ts'
import { bottomOf, COULDNT_SAVE, detailButton, routeCouldntSave, settled, topOf } from './library.ts'
import {
  closers,
  DDIA,
  LONG_LIBRARY,
  mainBar,
  nightly,
  onDesktop,
  SIDEWAYS,
  TOO_WIDE,
  UPRIGHT,
  watchClosers,
} from './phone.ts'
import { storeOnce } from './sort-direction.ts'

/** As short as the page is above the phone's keyboard. */
const OVER_KEYBOARD = { width: UPRIGHT.width, height: 420 }

const scrollY = (page: Page) => page.evaluate(() => window.scrollY)
const pageField = (page: Page) => mainBookCard(page).getByRole('spinbutton', { name: 'Page', exact: true })
const update = (page: Page) => mainBookCard(page).getByRole('button', { name: 'Update', exact: true })
/** Waits until `part` ends above the bottom bar, and checks that it starts inside the window. */
const expectAboveBar = async (part: Locator, label: string) => {
  const bar = mainBar(part.page())
  await expect.poll(async () => (await bottomOf(part)) - (await topOf(bar)), label).toBeLessThanOrEqual(0)
  expect(await topOf(part), label).toBeGreaterThanOrEqual(0)
}

test.describe('Story 21.1 messages and short windows on the phone', () => {
  test('[P1] a page is logged held sideways and over the keyboard, with Update or Enter, the field and Update clear of the bar', async ({
    page,
    seededServer,
  }) => {
    for (const [size, by] of [
      [SIDEWAYS, 'Update'],
      [OVER_KEYBOARD, 'Update'],
      [OVER_KEYBOARD, 'Enter'],
    ] as const) {
      const at = `${size.width} × ${size.height}, ${by}`
      const server = await seededServer(nightly())
      await page.setViewportSize(size)
      await page.goto(server.url)
      // The least scroll that shows the field, as the browser does on focus.
      await pageField(page).evaluate((field) => {
        field.focus({ preventScroll: true })
        field.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      })
      await expectAboveBar(pageField(page), at)
      await expectAboveBar(update(page), at)
      const before = await scrollY(page)
      await pageField(page).fill('271')
      if (by === 'Update') await update(page).tap()
      else await pageField(page).press('Enter')
      await expect(mainBookCard(page).getByText('p.271 of 616', { exact: true }), at).toBeAttached()
      await expect(pageField(page), at).toHaveValue('271')
      expect(storedBook(server, DDIA.id).readings[0].currentPage, at).toBe(271)
      expect(await scrollY(page), at).toBe(before)
    }
  })

  test("[P1] a refused Page in a short Card note dialog shows its message above the buttons and keeps what's typed", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    for (const size of [SIDEWAYS, { width: UPRIGHT.width, height: 380 }]) {
      const at = `${size.width} × ${size.height}`
      await page.setViewportSize(size)
      await page.goto(server.url)
      await addCardNote(page).tap()
      const panel = cardNotePanel(page)
      await settled(panel)
      const note = panel.getByLabel('Note', { exact: true })
      const field = panel.getByLabel('Page', { exact: true })
      await note.fill('An idea')
      await field.fill('9999')
      const save = panel.getByRole('button', { name: 'Save note', exact: true })
      await panel.evaluate((dialog) => dialog.scrollTo({ top: 0, behavior: 'instant' }))
      // The message's place is out of view, and a touch at a point scrolls nothing by itself, as `tap()` can.
      expect(await bottomOf(field), at).toBeGreaterThan((await topOf(save)) - 8)
      const { x, y, width, height } = (await save.boundingBox())!
      await page.touchscreen.tap(x + width / 2, y + height / 2)
      await expect(field, at).toBeFocused()
      const message = panel.getByText('Page must be between 1 and 616.', { exact: true }).and(panel.locator('p'))
      await expect(message, at).toBeInViewport({ ratio: 1 })
      // The row's own top is 8px above its buttons.
      expect(await bottomOf(message), at).toBeLessThanOrEqual((await topOf(save)) - 8)
      await expect(note, at).toHaveValue('An idea')
      await expect(field, at).toHaveValue('9999')
    }
  })

  test("[P1] a star that couldn't save, far down Catalog's List, leaves the page where it is", async ({
    page,
    seededServer,
  }) => {
    await storeOnce(page, { 'bookvie.catalogView': 'list' })
    const server = await seededServer({ books: shelfOf(60) })
    await routeCouldntSave(page, SET_FAVOURITE)
    await page.goto(`${server.url}/catalog`)
    const star = bookRows(page)
      .nth(45)
      .getByRole('button', { name: /favourite/i })
    await star.scrollIntoViewIfNeeded()
    expect(await scrollY(page)).toBeGreaterThan(UPRIGHT.height)
    const before = await topOf(star)
    await star.tap()
    // Its line is under the filter row, at the top of the page.
    const line = page.getByRole('alert')
    await expect(line).toHaveText(COULDNT_SAVE)
    await twoFrames(page)
    expect(await bottomOf(line)).toBeLessThan(0)
    // Where the star is on the screen: the browser itself makes up for the line's height above.
    expect(Math.abs((await topOf(star)) - before)).toBeLessThanOrEqual(1)
  })

  test("[P2] a couldn't-save line of Edit Purpose and of the Spine popover is brought into view", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await routeCouldntSave(page, EDIT_PURPOSE)
    await page.goto(`${server.url}/book/${DDIA.id}`)
    await detailButton(page, 'Edit Purpose').tap()
    const purpose = page.getByRole('main').getByRole('textbox', { name: 'Purpose', exact: true })
    await purpose.fill('To pass the exam')
    const save = page.getByRole('main').getByRole('button', { name: 'Save', exact: true })
    // A window that ends just under Save's row, with the bar over what follows.
    await page.setViewportSize(OVER_KEYBOARD)
    await save.evaluate((button) => button.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
    expect((await topOf(mainBar(page))) - (await bottomOf(save))).toBeLessThan(20)
    await save.tap()
    const line = page.getByRole('main').getByRole('alert')
    await expect(line).toHaveText(COULDNT_SAVE)
    await expectAboveBar(line, 'Edit Purpose')
    await expect(purpose).toHaveValue('To pass the exam')

    // Held sideways, the popover's content scrolls: Set as Up next at its end, the line under it.
    const long = await seededServer(LONG_LIBRARY)
    await routeCouldntSave(page, SET_UP_NEXT)
    await page.setViewportSize(SIDEWAYS)
    await page.goto(long.url)
    const { title } = LONG_LIBRARY.books[4]
    await sliceSpine(page, title).tap()
    const card = popover(page, title)
    await settled(card)
    const set = card.getByRole('button', { name: 'Set as Up next', exact: true })
    await set.evaluate((button) => button.scrollIntoView({ block: 'end', behavior: 'instant' }))
    const before = await scrollY(page)
    await set.tap()
    const popoverLine = card.getByRole('alert')
    await expect(popoverLine).toHaveText(COULDNT_SAVE)
    // All of it but a rounded part of a pixel.
    await expect(popoverLine).toBeInViewport({ ratio: 0.95 })
    expect(await scrollY(page)).toBe(before)
  })

  test("[P2] on the desktop, a refused and a couldn't-save page scroll nothing", async ({ browser, seededServer }) => {
    const server = await seededServer(nightly())
    await onDesktop(browser, { width: 1280, height: 420 }, async (desktop) => {
      await routeCouldntSave(desktop, UPDATE_PAGE)
      await desktop.goto(server.url)
      const card = mainBookCard(desktop)
      for (const [typed, message] of [
        ['2711', 'Page must be between 0 and 616.'],
        ['271', COULDNT_SAVE],
      ]) {
        await pageField(desktop).fill(typed)
        // The field ends 10px above the window's end, so its message starts below the window.
        const y = await pageField(desktop).evaluate((field) => {
          window.scrollBy({ top: field.getBoundingClientRect().bottom + 10 - innerHeight, behavior: 'instant' })
          return window.scrollY
        })
        await pageField(desktop).press('Enter')
        const line = card.getByText(message, { exact: true })
        await expect(line).toBeVisible()
        await twoFrames(desktop)
        expect(await bottomOf(line), message).toBeGreaterThan(420)
        expect(await scrollY(desktop), message).toBe(y)
      }
    })
  })

  test('[P2] "⋯" open while the layout grows and shrinks stays open, and one Esc closes it in either layout', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await watchClosers(page)
    await page.goto(server.url)
    const dots = mainBookCard(page).getByRole('button', { name: 'More actions', exact: true })
    const menu = page.getByRole('menu', { name: 'More actions', exact: true })
    for (const [sizes, expected] of [
      // Grown: the desktop's own Esc, with no watcher.
      [[TOO_WIDE], { made: 1, closed: 0 }],
      // Grown and shrunk: a new watcher takes the close request.
      [[TOO_WIDE, UPRIGHT], { made: 3, closed: 1 }],
    ] as const) {
      await page.setViewportSize(UPRIGHT)
      await expect(mainBar(page).getByRole('link')).toHaveCount(3)
      await dots.tap()
      await expect(menu).toBeVisible()
      for (const size of sizes) {
        await page.setViewportSize(size)
        await expect(mainBar(page).getByRole('link')).toHaveCount(size === TOO_WIDE ? 6 : 3)
        await expect(menu).toBeVisible()
      }
      await page.keyboard.press('Escape')
      await expect(menu).toHaveCount(0)
      await expect(dots).toBeFocused()
      expect(await closers(page)).toEqual(expected)
    }
  })
})
