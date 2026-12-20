// Story 14.3 See the open box in its Book's color. A Book's scoped Card notes
// page (the open box, `/card-notes?book=<id>`) gains the open box strip: an 8px
// band the full width of the window directly under the app shell, above the
// page's top padding, in the scope's `spineColor` exactly, with no edge, label
// or shadow, `aria-hidden`, the same in both themes and `CanvasText` under
// forced colors. It shows once the view has loaded, also for a Book with no
// notes, and never before the load or under "Couldn't load". Everything else
// on the open box is the scoped page as before Epic 14, with no view toggle.
// The strip is found by `openBoxStrip` (card-note-boxes.ts), without class
// names. These specs turn the "list" fixture off, so a box opens from Boxes.
// Epic 19 retro item 129 (E19-C1) adds its own block: in an open box with no
// notes, Add card note takes Page from the `book` view, which can arrive after
// the press.
// The block after it ("Add card note waits for the current page") is about a
// `book` view the app read earlier: its page doesn't fill Page while a newer
// read is out or after one that failed.

import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { backToTop, LAST_NOTE, LONG_NOTES, scrollToY } from './back-to-top.ts'
import { noteField, pageField, seeCardNotes } from './card-note-add-another.ts'
import {
  box,
  boxLinks,
  boxName,
  cardNotesPage,
  cardNotesViewToggle,
  groupHeadings,
  isCardNotesView,
  openBoxColor,
  openBoxStrip,
  PILE_SHELF,
  searchField,
} from './card-note-boxes.ts'
import { cardNotePanel, cardNotesBlock, editOf, editPanel, noteItem, SAVED } from './card-note-keys.ts'
import { mainNav, systemColor } from './dev-mode.ts'
import { twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { DUNE_ID, LEFT_HAND, LEFT_HAND_ID, mainAt, mainBookCard, storedBook } from './home.ts'
import { ADD_CARD_NOTE, FINISH_READING, sendIntent, START_READING, UPDATE_PAGE } from './intents.ts'
import { bookId, designComponentValue, detailButton, failView, holdRoute } from './library.ts'
import { DUNE_WITH_NOTES, FEAR, pile, pileOpener, position } from './pile.ts'
import { savePage } from './sequence-bar.ts'
import { afterAnnounceDelay, COULDNT_LOAD } from './stats.ts'

/** The `book` view, which an open box with no notes reads for Add card note's Page. */
const BOOK_VIEW = '**/api/views/book?*'
const CARD_NOTES_VIEW = '**/api/views/card-notes?*'

/** The window becomes visible, which reads the `book` view again; resolves once the answer has had time to render. */
const readAgain = async (page: Page) => {
  const again = page.waitForResponse(BOOK_VIEW)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
  await (await again).finished()
  await twoFrames(page)
}

const TOKENS_CSS = new URL('../src/styles/tokens.css', import.meta.url)

/** The shipped page's top padding, `--space-page-top` (tokens.css): the `h1` sits this far under the strip. */
const PAGE_TOP = 24

/** PILE_SHELF's Candide (5 notes, read, curated color) and Beloved (1 note). */
const CANDIDE_ID = bookId(3)
const BELOVED_ID = bookId(2)

test.describe("Story 14.3 See the open box in its Book's color (ATDD)", () => {
  test.use({ cardNotesView: null })

  test("[P1] AC-1 opening a box shows the scoped page under the open box strip, an 8px full-width band in the Book's spine color, shown only once the view has loaded, however the open box is reached", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PILE_SHELF)
    const candide = await openBoxColor(page, server.url, CANDIDE_ID)
    await page.goto(cardNotesPage(server))
    await box(page, boxName('Candide', 5)).click()

    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(candide)

    // The strip: directly under the app shell, the full width of the window, 8px, no edge, label or shadow, aria-hidden.
    await expect(page).toHaveURL(cardNotesPage(server, CANDIDE_ID))
    const strip = await openBoxStrip(page)
    expect(strip).toMatchObject({ left: 0, height: 8, borders: '0px 0px 0px 0px', boxShadow: 'none', text: '' })
    expect(strip?.hidden).toBe(true)
    expect(strip?.top).toBe(strip?.headerBottom)
    expect(strip?.width).toBe(strip?.windowWidth)
    // Above the page's top padding: the h1 starts PAGE_TOP under the strip.
    const h1 = page.getByRole('main').getByRole('heading', { level: 1, name: 'Card notes', exact: true })
    expect((await h1.boundingBox())?.y).toBe((strip?.top ?? 0) + 8 + PAGE_TOP)

    // The scoped page as before Epic 14: the chip, the search, the notes, the pile, and no view toggle.
    const main = page.getByRole('main')
    await expect(main.getByText('In Candide', { exact: true })).toBeVisible()
    await expect(searchField(page)).toBeVisible()
    await expect(groupHeadings(page)).toHaveText(['Candide'])
    await expect(main.getByRole('listitem')).toHaveCount(5)
    await expect(pileOpener(main)).toBeVisible()
    await expect(cardNotesViewToggle(page)).toHaveCount(0)
    await expect(boxLinks(page)).toHaveCount(0)

    // The same color in dark theme; CanvasText under forced colors, kept by forced-color-adjust: none.
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(candide)
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    const canvasText = await systemColor(page, 'CanvasText')
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(canvasText)
    expect((await openBoxStrip(page))?.forcedColorAdjust).toBe('none')
    await page.emulateMedia({ forcedColors: 'none' })

    // Enter on a box opens its open box too, in that Book's color.
    const beloved = await openBoxColor(page, server.url, BELOVED_ID)
    await page.goBack()
    await box(page, boxName('Beloved', 1)).press('Enter')
    await expect(page).toHaveURL(cardNotesPage(server, BELOVED_ID))
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(beloved)

    // Not while the view loads: the h1 shows, the strip doesn't, until the view arrives.
    let release: () => void = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(isCardNotesView, async (route) => {
      await held
      await route.continue()
    })
    await page.reload()
    await expect(h1).toBeVisible()
    expect(await openBoxStrip(page)).toBeNull()
    release()
    // The held view arrives (and the route is done with it) before the strip is read and the route removed.
    await expect(groupHeadings(page)).toHaveText(['Beloved'])
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(beloved)
    await page.unroute(isCardNotesView)

    // Not under "Couldn't load".
    await page.route(isCardNotesView, (route) => route.fulfill({ status: 500, body: '' }))
    await page.reload()
    await expect(main.getByText(COULDNT_LOAD, { exact: true })).toBeVisible()
    expect(await openBoxStrip(page)).toBeNull()
    await page.unroute(isCardNotesView)

    // A Book with no notes (the Main book card's bare "See card notes"): the strip shows, and Add card note works there.
    const bare = await seededServer(mainAt(120))
    const leftHand = await openBoxColor(page, bare.url, LEFT_HAND_ID)
    await page.goto(bare.url)
    await seeCardNotes(page, 0).click()
    await expect(page).toHaveURL(cardNotesPage(bare, LEFT_HAND_ID))
    await expect(main.getByText('No card notes yet.', { exact: true })).toBeVisible()
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(leftHand)
    await main.getByRole('button', { name: 'Add card note', exact: true }).click()
    const addPanel = cardNotePanel(page)
    await expect(addPanel.getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('120')
    await addPanel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await addPanel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(addPanel).toBeHidden()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(groupHeadings(page)).toHaveText(['The Left Hand of Darkness'])
    // The opener is gone: focus parks on main, as before Epic 14.
    await expect(main).toBeFocused()
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(leftHand)

    // "See card notes · N" on the Main book card and "See all card notes" on Book detail give the same open box.
    const seven = Array.from({ length: 7 }, (_, i) => ({ text: `Note ${i + 1}.`, pageStart: 10 * (i + 1) }))
    const full = await seededServer(mainAt(120, { book: { cardNotes: seven }, others: [DUNE_WITH_NOTES] }))
    const fullLeftHand = await openBoxColor(page, full.url, LEFT_HAND_ID)
    const dune = await openBoxColor(page, full.url, DUNE_ID)
    await page.goto(full.url)
    await seeCardNotes(page, 7).click()
    await expect(page).toHaveURL(cardNotesPage(full, LEFT_HAND_ID))
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(fullLeftHand)
    await expect(cardNotesViewToggle(page)).toHaveCount(0)
    await page.goto(`${full.url}/book/${DUNE_ID}`)
    await cardNotesBlock(page, 4).getByRole('link', { name: 'See all card notes', exact: true }).click()
    await expect(page).toHaveURL(cardNotesPage(full, DUNE_ID))
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(dune)
    await expect(cardNotesViewToggle(page)).toHaveCount(0)

    // Edit there: a save refocuses that note's Edit and says so.
    await editOf(noteItem(main, 'The spice must flow.')).click()
    const edit = editPanel(page)
    await edit.getByRole('textbox', { name: 'Note', exact: true }).fill('The spice must flow, always.')
    await edit.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(edit).toBeHidden()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(editOf(noteItem(main, 'The spice must flow, always.'))).toBeFocused()

    // The pile there: it opens at "1 of 4", and Esc returns focus to the last viewed note's Edit (p.12).
    await pileOpener(main).click()
    const dialog = pile(page, 'Dune')
    await expect(position(dialog)).toHaveText('1 of 4')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(editOf(noteItem(main, FEAR))).toBeFocused()
    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(dune)
  })

  test('[P1] AC-2 on the open box, Back to top shows past one window height and a press scrolls up and focuses Search card notes', async ({
    page,
    seededServer,
  }) => {
    const books = LONG_NOTES.books.map((book, n) => ({ ...book, id: bookId(n + 1) }))
    const server = await seededServer({ books })
    // Solaris (the third Book) alone: 50 notes, several windows tall.
    const solaris = await openBoxColor(page, server.url, bookId(3))
    await page.goto(cardNotesPage(server))
    await box(page, boxName('Solaris', 50)).click()

    await expect.poll(async () => (await openBoxStrip(page))?.background).toBe(solaris)

    await expect(page.getByText(LAST_NOTE, { exact: true })).toBeAttached()
    const windowHeight = await page.evaluate(() => window.innerHeight)
    await scrollToY(page, windowHeight * 1.5)
    await expect(backToTop(page)).toBeVisible()
    await scrollToY(page, windowHeight - 10)
    await expect(backToTop(page)).toHaveCount(0)
    await scrollToY(page, 'bottom')
    await backToTop(page).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(searchField(page)).toBeFocused()
  })

  test("[P2] AC-3 the open box strip's height is DESIGN.md's open-box-strip.height, and tokens.css copies any open-box-strip value character for character", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(PILE_SHELF)
    await page.goto(cardNotesPage(server, CANDIDE_ID))

    await expect
      .poll(async () => `${(await openBoxStrip(page))?.height}px`)
      .toBe(designComponentValue('open-box-strip', 'height'))

    // Every --open-box-strip-* custom property tokens.css defines equals DESIGN.md's value as written.
    const tokens = readFileSync(TOKENS_CSS, 'utf8')
    for (const [, key, value] of tokens.matchAll(/^\s*--open-box-strip-([\w-]+):\s*([^;]+);/gm)) {
      expect(value.trim(), `--open-box-strip-${key}`).toBe(designComponentValue('open-box-strip', key))
    }
  })
})

test.describe('Epic 19 retro item 129 Add card note in an open box before the book view has loaded (ATDD)', () => {
  /** The open box's own **Add card note**, shown while the Book has no notes. */
  const opener = (page: Page) => page.getByRole('main').getByRole('button', { name: 'Add card note', exact: true })

  // The `book` view is held until the panel is open, so the press always comes first (the race CI hit).
  test("[P1] AC-1 Add card note pressed before the book view has loaded fills Page with the Book's current page once the view arrives, and keeps the note being typed", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type('Light is the left hand')
    // Held: the panel is open before the view has loaded.
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('120')

    // The typing goes on where it was, and the note is saved at that page.
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type(' of darkness.')
    await expect(noteField(panel)).toHaveValue('Light is the left hand of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 120 },
    ])
  })

  // Active: it passes before the fix too, and fails on a fill that ignores what was typed.
  test('[P1] AC-2 a Page typed, or typed and emptied, before the book view has loaded stays as it is when the view arrives', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    for (const left of ['42', '']) {
      const release = await holdRoute(page, BOOK_VIEW)
      await page.goto(cardNotesPage(server, LEFT_HAND_ID))
      await opener(page).click()
      const panel = cardNotePanel(page)
      await pageField(panel).fill('42')
      await pageField(panel).fill(left)

      const arrived = page.waitForResponse(BOOK_VIEW)
      release()
      await (await arrived).finished()
      await twoFrames(page)
      await expect(pageField(panel)).toHaveValue(left)

      // The view is in: the next opening has the Book's page.
      await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
      await opener(page).click()
      await expect(pageField(panel)).toHaveValue('120')
      await page.unroute(BOOK_VIEW)
    }
  })

  // Active: it passes before the fix too, and fails on a Page that follows the view while the panel is open.
  test('[P2] AC-3 a Page already filled stays as it is when the Book moves on in another tab and the view is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const loaded = page.waitForResponse(BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await (await loaded).finished()
    await twoFrames(page)
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('120')

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    const again = page.waitForResponse(BOOK_VIEW)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await (await again).finished()
    await twoFrames(page)
    await expect(pageField(panel)).toHaveValue('120')

    // The view has the new page: the next opening has it.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await opener(page).click()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] AC-3 a Page filled after the press stays as it is when the view is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    release()
    await expect(pageField(panel)).toHaveValue('120')
    // The fill announces nothing, also once an announcement's delay has passed.
    await afterAnnounceDelay(page)
    await expect(page.getByRole('status')).toBeEmpty()
    await expect(page.getByRole('alert')).toBeEmpty()

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('120')

    // The view has the new page: the next opening has it.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await opener(page).click()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test("[P2] when the book view can't be loaded, Page stays empty, can be typed in, and the note saves", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await failView(page, BOOK_VIEW)
    const failed = page.waitForResponse(BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await failed
    await twoFrames(page)
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    await afterAnnounceDelay(page)
    await expect(page.getByRole('status')).toBeEmpty()
    await expect(page.getByRole('alert')).toBeEmpty()

    await noteField(panel).fill('Light is the left hand of darkness.')
    await pageField(panel).fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 42 },
    ])
  })

  // Opening the panel empties the regions, so only a failure that comes after it can show a message.
  test('[P2] a book view that fails while the panel is open says nothing, and Page and the note being typed stay', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    let fail = () => {}
    const held = new Promise<void>((resolve) => (fail = resolve))
    await page.route(BOOK_VIEW, async (route) => {
      await held
      await route.fulfill({ status: 500, body: '' })
    })
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type('Light is the left hand')

    const failed = page.waitForResponse(BOOK_VIEW)
    fail()
    expect((await failed).status()).toBe(500)
    await twoFrames(page)
    await afterAnnounceDelay(page)
    await expect(page.getByRole('status')).toBeEmpty()
    await expect(page.getByRole('alert')).toBeEmpty()
    await expect(pageField(panel)).toHaveValue('')
    await expect(noteField(panel)).toBeFocused()
    await expect(noteField(panel)).toHaveValue('Light is the left hand')
  })

  test('[P2] a save sent with Page empty before the book view has loaded is refused, the view fills Page, and the next save stores the note', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await noteField(panel).fill('Light is the left hand of darkness.')
    const refused = page.waitForResponse(`**${ADD_CARD_NOTE}`)
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    expect((await refused).status()).toBe(422)
    await expect(pageField(panel)).toHaveValue('')

    // An intent's answer shows once the views have been read again, so the message needs the release too.
    release()
    await expect(pageField(panel)).toHaveValue('120')
    await expect(pageField(panel)).toHaveAccessibleDescription('Page is required.')
    await expect(noteField(panel)).toHaveValue('Light is the left hand of darkness.')
    expect(storedBook(server, LEFT_HAND_ID).cardNotes ?? []).toEqual([])

    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 120 },
    ])
  })

  test('[P2] a late fill selects the Page it fills when Page has focus, so typing replaces it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(pageField(panel)).toBeFocused()
    // Empty here: Tab would select a Page that was already filled.
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('120')
    await expect(pageField(panel)).toBeFocused()
    await page.keyboard.type('42')
    await expect(pageField(panel)).toHaveValue('42')
  })

  // The fill comes while focus is on Save note; the refusal then moves it to Page, once both views have answered.
  for (const last of ['book', 'card-notes']) {
    test(`[P2] a Page filled during a refused save is selected when the refusal moves focus there, the ${last} view answering last`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(mainAt(120))
      const releaseBook = await holdRoute(page, BOOK_VIEW)
      await page.goto(cardNotesPage(server, LEFT_HAND_ID))
      await opener(page).click()
      const panel = cardNotePanel(page)
      await noteField(panel).fill('Light is the left hand of darkness.')
      await expect(pageField(panel)).toHaveValue('')
      const releaseNotes = last === 'card-notes' ? await holdRoute(page, CARD_NOTES_VIEW) : () => {}
      const refused = page.waitForResponse(`**${ADD_CARD_NOTE}`)
      await panel.getByRole('button', { name: 'Save note', exact: true }).click()
      expect((await refused).status()).toBe(422)

      releaseBook()
      await expect(pageField(panel)).toHaveValue('120')
      releaseNotes()
      await expect(pageField(panel)).toHaveAccessibleDescription('Page is required.')
      await expect(pageField(panel)).toBeFocused()
      await page.keyboard.type('42')
      await expect(pageField(panel)).toHaveValue('42')
    })
  }

  test('[P2] a Page typed while a refused save is out keeps its caret when the refusal moves focus there', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await noteField(panel).fill('Light is the left hand of darkness.')
    const refused = page.waitForResponse(`**${ADD_CARD_NOTE}`)
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    expect((await refused).status()).toBe(422)
    await pageField(panel).focus()
    await page.keyboard.type('4')

    release()
    await expect(pageField(panel)).toHaveAccessibleDescription('Page is required.')
    await expect(pageField(panel)).toBeFocused()
    await page.keyboard.type('2')
    await expect(pageField(panel)).toHaveValue('42')
  })

  test('[P2] a half-typed Page keeps its caret when the book view arrives, so the typing goes on', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await pageField(panel).focus()
    await page.keyboard.type('4')

    const arrived = page.waitForResponse(BOOK_VIEW)
    release()
    await (await arrived).finished()
    await twoFrames(page)
    await page.keyboard.type('2')
    await expect(pageField(panel)).toHaveValue('42')
  })

  test('[P2] a view that arrives after the press with no Reading is the one fill: Page stays empty when the Book is started elsewhere', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [LEFT_HAND] })
    const release = await holdRoute(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    const arrived = page.waitForResponse(BOOK_VIEW)
    release()
    await (await arrived).finished()
    await twoFrames(page)
    await expect(pageField(panel)).toHaveValue('')

    await sendIntent(page.request, server, START_READING, { bookId: LEFT_HAND_ID, purpose: null })
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 30 })
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('')

    // The view has the new Reading: the next opening has its page.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await opener(page).click()
    await expect(pageField(panel)).toHaveValue('30')
  })

  test('[P2] a Book with no Reading leaves Page empty, also when it is started elsewhere and the view is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [LEFT_HAND] })
    const loaded = page.waitForResponse(BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await (await loaded).finished()
    await twoFrames(page)
    await opener(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')

    await sendIntent(page.request, server, START_READING, { bookId: LEFT_HAND_ID, purpose: null })
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 30 })
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('')

    // The view has the new Reading: the next opening has its page.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await opener(page).click()
    await expect(pageField(panel)).toHaveValue('30')
  })

  test('[P2] a book view that loads after a failed read fills Page, and "Page is required." stays', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await failView(page, BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await opener(page).click()
    const panel = cardNotePanel(page)
    await noteField(panel).fill('Light is the left hand of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(pageField(panel)).toHaveAccessibleDescription('Page is required.')
    await expect(pageField(panel)).toHaveValue('')

    await page.unroute(BOOK_VIEW)
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('120')
    await expect(pageField(panel)).toHaveAccessibleDescription('Page is required.')
  })
})

// The app already holds a `book` view with an earlier page at the press; only the latest read's answer fills Page.
test.describe('Add card note waits for the current page in an open box (ATDD)', () => {
  /**
   * Book detail at p.120, then p.150 saved on Home: the app still holds the `book` view with p.120,
   * which only a page that shows it reads again.
   */
  const cacheOldPage = async (page: Page, url: string) => {
    await page.goto(`${url}/book/${LEFT_HAND_ID}`)
    await expect(detailButton(page, 'Add card note')).toBeVisible()
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
    await savePage(page, 150)
    await expect(mainBookCard(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '150')
  }

  test("[P1] AC-1 with an older book view at hand, Page stays empty until the Book's current page has arrived, then fills, and the note saves at that page", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await cacheOldPage(page, server.url)
    const release = await holdRoute(page, BOOK_VIEW)
    await seeCardNotes(page, 0).click()
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type('Light is the left hand')

    release()
    await expect(pageField(panel)).toHaveValue('150')
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type(' of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 150 },
    ])
  })

  test('[P1] AC-2 back in the window after the Book moved on in another tab, Page stays empty until the view has been read again, then fills', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const loaded = page.waitForResponse(BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await (await loaded).finished()
    await twoFrames(page)

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    const release = await holdRoute(page, BOOK_VIEW)
    const again = page.waitForRequest(BOOK_VIEW)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await again
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test("[P2] AC-3 with an older book view at hand, a current page that can't be read leaves Page empty, and the note saves at the page typed", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await cacheOldPage(page, server.url)
    await failView(page, BOOK_VIEW)
    const failed = page.waitForResponse(BOOK_VIEW)
    await seeCardNotes(page, 0).click()
    await failed
    await twoFrames(page)
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')

    await noteField(panel).fill('Light is the left hand of darkness.')
    await pageField(panel).fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 42 },
    ])
  })

  test('[P2] a later read that fails leaves Page empty at the press, and the next read that answers fills it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    const loaded = page.waitForResponse(BOOK_VIEW)
    await page.goto(cardNotesPage(server, LEFT_HAND_ID))
    await (await loaded).finished()
    await twoFrames(page)

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    await failView(page, BOOK_VIEW)
    // Not `readAgain`: a faked answer never reports that it has finished.
    const failed = page.waitForResponse(BOOK_VIEW)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    expect((await failed).status()).toBe(500)
    await twoFrames(page)
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    await afterAnnounceDelay(page)
    await expect(page.getByRole('status')).toBeEmpty()
    await expect(page.getByRole('alert')).toBeEmpty()

    await page.unroute(BOOK_VIEW)
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] with an older book view at hand, a new read with no current Reading is the one fill: Page stays empty when the Book is started elsewhere', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await cacheOldPage(page, server.url)
    // Finished in another tab: the app still holds the view with a current Reading.
    await sendIntent(page.request, server, FINISH_READING, {
      bookId: LEFT_HAND_ID,
      finishedOn: '2026-10-20',
      purposeFulfilled: null,
      rating: null,
    })
    const release = await holdRoute(page, BOOK_VIEW)
    await seeCardNotes(page, 0).click()
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    const arrived = page.waitForResponse(BOOK_VIEW)
    release()
    await (await arrived).finished()
    await twoFrames(page)
    await expect(pageField(panel)).toHaveValue('')

    await sendIntent(page.request, server, START_READING, { bookId: LEFT_HAND_ID, purpose: null })
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 30 })
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('')

    // The view has the new Reading: the next opening has its page.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await detailButton(page, 'Add card note').click()
    await expect(pageField(panel)).toHaveValue('30')
  })
})
