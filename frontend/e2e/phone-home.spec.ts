// Story 21.1's Home on the phone (UX-DR175, Flow 19): the pane order and the
// card, logging a page with nothing scrolled, Home without a Main book, Back
// (emulated by Esc) for "⋯" and the Spine popover, and one finish moment.
// The `phone` project runs these (412 × 760, touch).

import type { Locator, Page } from '@playwright/test'
import { popover } from './bookcase.ts'
import {
  finishedSpine,
  finishFromPageField,
  finishLine,
  isFill,
  MAIN_AT_300,
  motions,
  recordMotion,
  resetMotion,
  ringed,
  twoFrames,
} from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { LEFT_HAND_ID, mainBookCard, sizeOf, sliceSpine, storedBook, upNextPane } from './home.ts'
import { bottomOf, topOf } from './library.ts'
import {
  closers,
  DDIA,
  fitOf,
  historyPlace,
  mainBar,
  misfits,
  moreButton,
  moreSheet,
  nightly,
  onDesktop,
  openMore,
  pageMargins,
  sidewaysOverflow,
  UPRIGHT,
  watchClosers,
} from './phone.ts'

const PANES = ['Main book', 'Up next', 'Waiting for you (2)', 'Sequence', 'On the side', 'Bookcase']

const scrolled = (page: Page) => () => page.evaluate(() => [window.scrollX, window.scrollY])
const pageField = (page: Page) => mainBookCard(page).getByRole('spinbutton', { name: 'Page', exact: true })
const update = (page: Page) => mainBookCard(page).getByRole('button', { name: 'Update', exact: true })
/** The Main book card's button to its card notes, a link or a button. */
const notesButton = (page: Page, name: string) =>
  mainBookCard(page)
    .getByRole('link', { name, exact: true })
    .or(mainBookCard(page).getByRole('button', { name, exact: true }))
const boxOf = async (part: Locator) => (await part.boundingBox())!

test.describe('Story 21.1 Home on the phone (ATDD)', () => {
  test.skip('[P0] AC-12 the page field and Update are on the first screen, the panes come in the phone order, and the card is laid out for a thumb', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const card = mainBookCard(page)
    await expect(card).toBeVisible()

    // The criterion: Update is wholly on the first screen, clear of the bar, with nothing scrolled.
    // (Not `toBeInViewport`: Chrome zooms a too-wide page out, so everything on it is "in view".)
    await expect.poll(async () => misfits(await fitOf(update(page)), 0)).toEqual([])
    expect(misfits(await fitOf(pageField(page)), 0)).toEqual([])
    expect(await bottomOf(update(page))).toBeLessThanOrEqual(await topOf(mainBar(page)))
    expect(await scrolled(page)()).toEqual([0, 0])

    // The panes in DOM order, which is the order on the screen.
    await expect(page.locator('main section')).toHaveCount(PANES.length)
    const panes = await page.locator('main section').evaluateAll((sections) =>
      sections.map((section) => ({
        name: document.getElementById(section.getAttribute('aria-labelledby') ?? '')?.textContent,
        top: section.getBoundingClientRect().top,
      })),
    )
    expect(panes.map(({ name }) => name)).toEqual(PANES)
    expect(panes.map(({ top }) => top)).toEqual(panes.map(({ top }) => top).sort((a, b) => a - b))

    // The card: the cover beside the eyebrow, title and author, "⋯" at its top right.
    const cover = card.getByRole('img', { name: 'No cover', exact: true })
    expect(await sizeOf(cover)).toEqual({ width: 88, height: 132 })
    const frame = await boxOf(card)
    const coverBox = await boxOf(cover)
    for (const text of ['Main book', DDIA.title, DDIA.authors[0]]) {
      const box = await boxOf(card.getByText(text, { exact: true }))
      expect(box.x, text).toBeGreaterThanOrEqual(coverBox.x + coverBox.width)
      expect(box.y, text).toBeLessThan(coverBox.y + coverBox.height)
    }
    const dots = await boxOf(card.getByRole('button', { name: 'More actions', exact: true }))
    expect(frame.x + frame.width - (dots.x + dots.width)).toBeLessThanOrEqual(17)
    expect(dots.y - frame.y).toBeLessThanOrEqual(17)

    // Then the figures, the gauge, the page row, the re-entry line and the two buttons, top to bottom.
    const add = card.getByRole('button', { name: 'Add card note', exact: true })
    const rows = [
      cover,
      card.getByText('p.246 of 616', { exact: true }),
      card.getByRole('progressbar', { name: `${DDIA.title} progress`, exact: true }),
      pageField(page),
      card.getByText(/^Last updated /),
      add,
    ]
    const tops = []
    for (const row of rows) tops.push(await topOf(row))
    expect(tops).toEqual([...tops].sort((a, b) => a - b))
    await expect(card.getByText(/^39\s*%$/)).toBeVisible()
    expect((await sizeOf(pageField(page))).width).toBe(88)

    // The two buttons share a line and a width; the second one's name is its text.
    const notes = notesButton(page, '4 card notes')
    await expect(notes).toHaveText('4 card notes')
    const [left, right] = [await boxOf(add), await boxOf(notes)]
    expect(right.y).toBe(left.y)
    expect(right.x).toBeGreaterThan(left.x + left.width)
    expect(Math.abs(right.width - left.width)).toBeLessThanOrEqual(1)
    for (const [count, text] of [
      [1, '1 card note'],
      [0, 'See card notes'],
    ] as const) {
      const other = await seededServer(nightly(count))
      await page.goto(other.url)
      await expect(notesButton(page, text)).toHaveText(text)
    }
  })

  test.skip('[P0] AC-13 Oleg taps the field, types 271 and taps Update: the gauge moves, p.271 of 616, nothing scrolled; 2711 is refused and kept', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const card = mainBookCard(page)
    const field = pageField(page)
    await expect(field).toHaveValue('246')

    // The criterion: one field and one button, both already on the screen.
    await expect.poll(async () => misfits(await fitOf(field), 0)).toEqual([])
    expect(misfits(await fitOf(update(page)), 0)).toEqual([])
    await expect(field).toHaveAttribute('inputmode', 'numeric')
    await field.tap()
    await expect(field).toBeFocused()
    await field.fill('271')
    await update(page).tap()
    await expect(card.getByText('p.271 of 616', { exact: true })).toBeVisible()
    // The story says 44%, but 271 of 616 is 43.99% and the app rounds down (AD-6): see the checklist's spec questions.
    await expect(card.getByText(/^43\s*%$/)).toBeVisible()
    const gauge = card.getByRole('progressbar', { name: `${DDIA.title} progress`, exact: true })
    await expect(gauge).toHaveAttribute('aria-valuenow', '271')
    expect(await scrolled(page)()).toEqual([0, 0])
    expect(storedBook(server, DDIA.id).readings[0].currentPage).toBe(271)

    // Flow 19's failure: a slip of the thumb.
    await field.fill('2711')
    await update(page).tap()
    const message = card.getByText('Page must be between 0 and 616.', { exact: true })
    await expect(message).toBeVisible()
    expect(await topOf(message)).toBeGreaterThanOrEqual(await bottomOf(field))
    await expect(field).toHaveValue('2711')
    await expect(card.getByText('p.271 of 616', { exact: true })).toBeVisible()
    expect(storedBook(server, DDIA.id).readings[0].currentPage).toBe(271)
  })

  test.skip('[P1] AC-14 Home with no Main book, and the empty library, each fit the one column', async ({
    page,
    seededServer,
  }) => {
    const { books, upNextBookId } = nightly()
    const server = await seededServer({ upNextBookId, books: books.slice(1) })
    await page.goto(server.url)
    const card = mainBookCard(page)
    await expect(card.getByRole('heading', { name: 'No Main book.', exact: true })).toBeVisible()

    // The criterion: one column, no wider than the window.
    await expect.poll(() => sidewaysOverflow(page)).toBe(0)
    const start = card.getByRole('button', { name: 'Start reading Release It!', exact: true })
    const lastExport = page.getByText(/^(Last export: .+|No export yet)$/)
    for (const part of [card, start, lastExport]) {
      const { x, width } = await boxOf(part)
      expect(x).toBeGreaterThanOrEqual(16)
      expect(x + width).toBeLessThanOrEqual(UPRIGHT.width - 16)
    }
    expect((await sizeOf(card)).width).toBe(UPRIGHT.width - 32)
    expect((await sizeOf(start)).height).toBe(48)
    await expect(upNextPane(page)).toHaveCount(0)

    const empty = await seededServer({})
    await page.goto(empty.url)
    const newBook = page.getByRole('main').getByRole('button', { name: 'New book', exact: true })
    await expect(newBook).toBeVisible()
    await expect.poll(() => sidewaysOverflow(page)).toBe(0)
    expect(Math.round((await pageMargins(page)).left)).toBe(16)
    expect((await sizeOf(newBook)).height).toBe(48)
    await newBook.tap()
    await expect(page.getByRole('dialog', { name: 'New book', exact: true })).toBeVisible()
  })

  test.skip('[P0] AC-15 Back closes "⋯" and the Spine popover through their CloseWatcher, with focus back and history untouched; the desktop makes none', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await watchClosers(page)
    await page.goto(server.url)
    const dots = (of: Page) => mainBookCard(of).getByRole('button', { name: 'More actions', exact: true })
    const menu = (of: Page) => of.getByRole('menu', { name: 'More actions', exact: true })
    await expect(dots(page)).toBeVisible()
    const place = await historyPlace(page)

    await dots(page).press('Enter')
    await expect(menu(page)).toBeVisible()
    // The criterion: the open menu holds one CloseWatcher.
    await expect.poll(() => closers(page)).toEqual({ made: 1, closed: 0 })

    // Its own Escape handler stays out of it: a key event alone, with no close request, does nothing.
    const escapeKey = (overlay: Locator) =>
      overlay.dispatchEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })
    await escapeKey(menu(page).getByRole('menuitem').first())
    await twoFrames(page)
    await expect(menu(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu(page)).toHaveCount(0)
    await expect(dots(page)).toBeFocused()
    expect(await closers(page)).toEqual({ made: 1, closed: 1 })
    expect(await historyPlace(page)).toEqual(place)

    // The Spine popover, the same way.
    const spine = sliceSpine(page, 'Dune')
    await spine.tap()
    const card = popover(page, 'Dune')
    await expect(card).toBeVisible()
    await expect.poll(async () => (await closers(page)).made).toBeGreaterThan(1)
    const opened = await closers(page)
    await escapeKey(card)
    await twoFrames(page)
    await expect(card).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(card).toHaveCount(0)
    await expect(spine).toBeFocused()
    expect((await closers(page)).closed).toBe(opened.closed + 1)
    expect(await historyPlace(page)).toEqual(place)

    // The desktop: no watcher, and Esc closes both as before.
    await onDesktop(browser, { width: 1280, height: 800 }, async (desktop) => {
      await watchClosers(desktop)
      await desktop.goto(server.url)
      await dots(desktop).click()
      await expect(menu(desktop)).toBeVisible()
      await desktop.keyboard.press('Escape')
      await expect(menu(desktop)).toHaveCount(0)
      await expect(dots(desktop)).toBeFocused()
      await sliceSpine(desktop, 'Dune').click()
      await expect(popover(desktop, 'Dune')).toBeVisible()
      await desktop.keyboard.press('Escape')
      await expect(popover(desktop, 'Dune')).toHaveCount(0)
      await expect(sliceSpine(desktop, 'Dune')).toBeFocused()
      expect(await closers(desktop)).toEqual({ made: 0, closed: 0 })
    })
  })

  test.skip('[P1] AC-16 a finish on Home plays its moment once on the phone, and opening and closing More never replays it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(MAIN_AT_300)
    await page.addInitScript(recordMotion)
    await page.goto(server.url)
    await expect(mainBookCard(page)).toBeVisible()
    // The criterion needs the phone's More; the finish itself ships.
    await expect(moreButton(page)).toBeVisible()

    await finishFromPageField(page)
    await expect(finishLine(page)).toBeVisible()
    await expect.poll(() => ringed(finishedSpine(page))).toBe(true)
    await expect.poll(() => ringed(finishedSpine(page))).toBe(false)
    // Saving the last page also grows the Main book's spine to 100%, before the finish: that fill isn't the moment's.
    const fills = (await motions(page)).filter((motion) => isFill(motion) && motion.spine?.endsWith(', finished'))
    expect(fills).toHaveLength(1)

    await resetMotion(page)
    const line = await finishLine(page).textContent()
    for (const close of ['Close', 'Escape']) {
      const sheet = await openMore(page)
      if (close === 'Close') await sheet.getByRole('button', { name: 'Close', exact: true }).tap()
      else await page.keyboard.press('Escape')
      await expect(moreSheet(page)).toHaveCount(0)
      await twoFrames(page)
      expect(await ringed(finishedSpine(page)), close).toBe(false)
    }
    expect((await motions(page)).filter((motion) => motion.spine !== null)).toEqual([])
    await expect(finishLine(page)).toHaveText(line!)
    expect(storedBook(server, LEFT_HAND_ID).readings[0].finishDate).not.toBeNull()
  })
})
