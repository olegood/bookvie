// Story 5.1 Add a card note while reading. The Card note panel from the
// Main book card (its heading, fields, prefilled Page and opening focus),
// the outcome of Save note on Home (the `status` line, focus back on Add card
// note, still on Home), and Book detail's "Card notes (N)" block. Also the
// panel from Book detail (empty and paused prefills), a 422 under its field,
// a couldn't-save inside the panel, Esc, and the Tab cycle. How
// `add-card-note` parses the Page and what it refuses (CRD-API-001, TR8) is
// proven at API level in backend/tests/test_add_card_note.py.
// The last block ("Add card note waits for the current page") is about a view
// the app read earlier: its old page never fills Page, here as in the open box
// (open-box.spec.ts).

import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { noMainHeading, twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import {
  DUNE,
  DUNE_ID,
  LEFT_HAND,
  LEFT_HAND_ID,
  libraryBytes,
  mainAt,
  mainBookCard,
  sizeOf,
  storedBook,
} from './home.ts'
import {
  ADD_CARD_NOTE,
  DELETE_BOOK,
  intentOf,
  PAUSE,
  requestsTo,
  sendIntent,
  START_READING,
  UPDATE_PAGE,
} from './intents.ts'
import {
  AXE_TAGS,
  bottomOf,
  COULDNT_SAVE,
  COULDNT_SAVE_BODY,
  detailButton,
  failView,
  holdRoute,
  INK_TERTIARY,
  settled,
  statusSeen,
  topOf,
  watchStatus,
} from './library.ts'
import { BOOK_VIEW, cacheOldPage, readAgain } from './open-box-current-page.ts'
import { HOME_VIEW } from './sequence-bar.ts'

const SAVED = 'Card note saved.'
const BOOK_GONE = "This book isn't in your catalog anymore."
/** The Card note panel: a modal `dialog` named by its heading. */
function cardNotePanel(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Card note', exact: true })
}

/** The Main book card's **Add card note**. */
function addCardNote(page: Page): Locator {
  return mainBookCard(page).getByRole('button', { name: 'Add card note', exact: true })
}

/** Dune with four Card notes, seeded out of page order. */
const DUNE_WITH_NOTES = {
  ...DUNE,
  cardNotes: [
    { text: 'The mystery of life isn’t a problem to solve.', pageStart: 300 },
    { text: 'Fear is the mind-killer.', pageStart: 12 },
    { text: 'The spice must flow.', pageStart: 96 },
    { text: 'A beginning is the time for taking the most delicate care.', pageStart: 42, pageEnd: 45 },
  ],
}
const NEUROMANCER_ID = '1b6e2c4a-3d5f-4e7a-9b8c-0d1e2f3a4b5c'
const NEUROMANCER = { id: NEUROMANCER_ID, title: 'Neuromancer', authors: ['William Gibson'], pages: 271 }

test.describe('Story 5.1 Add a card note while reading', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P0] AC-1 Add card note on the Main book card opens the "Card note" index card, Page prefilled, focus in Note', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    await page.goto(`${server.url}/`)

    // The criterion's opener, on the Main book card.
    await expect(addCardNote(page)).toBeVisible()
    await addCardNote(page).click()

    const panel = cardNotePanel(page)
    await expect(panel).toBeVisible()

    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    await expect(note).toBeFocused()
    // Multi-line: a textarea, so Enter makes a new line instead of saving.
    expect(await note.evaluate((element) => element.tagName)).toBe('TEXTAREA')
    await expect(panel.getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('212')
    await expect(panel.getByRole('button', { name: 'Save note', exact: true })).toBeVisible()
    await expect(panel.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
    // Delete is edit mode's (Story 5.2): an added note has nothing to delete yet.
    await expect(panel.getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0)
    // The index card is 360px wide (DESIGN.md → Card note panel).
    expect((await sizeOf(panel)).width).toBe(360)

    // Cancel saves nothing and hands focus back to the opener.
    await note.fill('Not kept.')
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(panel).toBeHidden()
    await expect(addCardNote(page)).toBeFocused()
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toEqual([])
  })

  test('[P0] AC-4 Save note on Home stays on Home, returns focus to Add card note, then says "Card note saved."', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    const sent = requestsTo(page, ADD_CARD_NOTE)
    await page.goto(`${server.url}/`)
    await watchStatus(page)

    // The criterion's opener, on the Main book card.
    await expect(addCardNote(page)).toBeVisible()
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await panel.getByRole('textbox', { name: 'Page', exact: true }).fill('212–213')

    await panel.getByRole('button', { name: 'Save note', exact: true }).click()

    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(panel).toBeHidden()
    await expect(addCardNote(page)).toBeFocused()
    expect(new URL(page.url()).pathname).toBe('/')
    expect(await statusSeen(page)).toEqual([{ text: SAVED, focused: 'Add card note' }])
    // The client sends Page as typed; the server parses it.
    expect(sent).toHaveLength(1)
    expect(intentOf(sent[0])).toEqual({
      bookId: LEFT_HAND_ID,
      text: 'Light is the left hand of darkness.',
      page: '212–213',
    })
    const notes = storedBook(server, LEFT_HAND_ID).cardNotes as Record<string, unknown>[]
    expect(notes.map(({ text, pageStart, pageEnd }) => ({ text, pageStart, pageEnd }))).toEqual([
      { text: 'Light is the left hand of darkness.', pageStart: 212, pageEnd: 213 },
    ])
  })

  test('[P1] AC-5 Book detail shows "Card notes (N)" with the first three notes in page order, or "No card notes yet."', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [DUNE_WITH_NOTES, NEUROMANCER] })
    await page.goto(`${server.url}/book/${DUNE_ID}`)

    const block = page.getByRole('main').getByRole('region', { name: 'Card notes (4)', exact: true })
    await expect(block).toBeVisible()

    // The first three in page order: p.12, pp.42–45, p.96; p.300 isn't shown.
    const notes = block.getByRole('listitem')
    await expect(notes).toHaveCount(3)
    const expected = [
      ['Fear is the mind-killer.', 'p.12'],
      ['A beginning is the time for taking the most delicate care.', 'pp.42–45'],
      ['The spice must flow.', 'p.96'],
    ]
    for (const [index, [text, ref]] of expected.entries()) {
      const item = notes.nth(index)
      const body = item.getByText(text, { exact: true })
      const pageRef = item.getByText(ref, { exact: true })
      await expect(body).toBeVisible()
      await expect(pageRef).toBeVisible()
      // The page ref sits below the text, in meta / ink-tertiary.
      expect(await topOf(pageRef)).toBeGreaterThanOrEqual(await bottomOf(body))
      await expect(pageRef).toHaveCSS('color', INK_TERTIARY)
    }
    await expect(block.getByText('The mystery of life isn’t a problem to solve.')).toHaveCount(0)

    // A Book with no notes.
    await page.goto(`${server.url}/book/${NEUROMANCER_ID}`)
    await expect(page.getByRole('main').getByText('No card notes yet.', { exact: true })).toBeVisible()
  })

  test('[P1] AC-1 from Book detail: Page is empty with no Reading, and a save returns focus to that Add card note', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [NEUROMANCER] })
    await page.goto(`${server.url}/book/${NEUROMANCER_ID}`)
    await watchStatus(page)

    const main = page.getByRole('main')
    const opener = main.getByRole('button', { name: 'Add card note', exact: true })
    // In the action stack, directly before Edit. Polled: a one-shot read can run
    // before Book detail renders and get no buttons (Epic 6 retro item 53).
    await expect
      .poll(async () => {
        const stack = await main.getByRole('button').allTextContents()
        const at = stack.indexOf('Add card note')
        return at < 0 ? [] : stack.slice(at, at + 2)
      })
      .toEqual(['Add card note', 'Edit'])
    await expect(main.getByRole('region', { name: 'Card notes', exact: true })).toContainText('No card notes yet.')

    await opener.click()
    const panel = cardNotePanel(page)
    await expect(panel.getByRole('textbox', { name: 'Note', exact: true })).toBeFocused()
    await expect(panel.getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('')
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('The sky above the port.')
    await panel.getByRole('textbox', { name: 'Page', exact: true }).fill('p.3')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()

    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(panel).toBeHidden()
    await expect(opener).toBeFocused()
    expect(await statusSeen(page)).toEqual([{ text: SAVED, focused: 'Add card note' }])
    // The block now has the note.
    const block = main.getByRole('region', { name: 'Card notes (1)', exact: true })
    await expect(block.getByRole('listitem')).toHaveCount(1)
    await expect(block.getByText('p.3', { exact: true })).toBeVisible()
  })

  test('[P1] AC-3 a refused Page shows under the field with aria-invalid, alert reads the summary, the panel keeps both values', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    await page.goto(`${server.url}/`)
    const before = libraryBytes(server)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await note.fill('Ice.')
    await pageField.fill('400')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()

    await expect(page.getByRole('alert')).toHaveText('Not saved. 1 field needs attention: Page.')
    await expect(pageField).toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toHaveAccessibleDescription('Page must be between 1 and 330.')
    await expect(pageField).toBeFocused()
    await expect(note).not.toHaveAttribute('aria-invalid', 'true')
    await expect(panel).toBeVisible()
    await expect(note).toHaveValue('Ice.')
    await expect(pageField).toHaveValue('400')
    expect(libraryBytes(server)).toBe(before)

    // An empty Note: the message is on Note, which takes focus.
    await note.fill('  ')
    await pageField.fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(note).toHaveAccessibleDescription('Note is required.')
    await expect(note).toHaveAttribute('aria-invalid', 'true')
    await expect(note).toBeFocused()
    await expect(pageField).not.toHaveAttribute('aria-invalid', 'true')
    expect(libraryBytes(server)).toBe(before)

    // Both refused: both fields are invalid, the summary names both, and focus goes to Note first.
    await note.fill('  ')
    await pageField.fill('400')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText('Not saved. 2 fields need attention: Note, Page.')
    await expect(note).toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toHaveAccessibleDescription('Page must be between 1 and 330.')
    await expect(note).toBeFocused()
    expect(libraryBytes(server)).toBe(before)
  })

  test("[P1] AC-6 a routed 503 shows Couldn't save inside the panel above the buttons, with both values kept", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(`**${ADD_CARD_NOTE}`, async (route) => {
      await held
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: COULDNT_SAVE_BODY,
      })
    })
    await page.goto(`${server.url}/`)
    const before = libraryBytes(server)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const save = panel.getByRole('button', { name: 'Save note', exact: true })
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Kept.')
    await panel.getByRole('textbox', { name: 'Page', exact: true }).fill('212–213')
    const sent = page.waitForRequest((request) => new URL(request.url()).pathname === ADD_CARD_NOTE)
    await save.click()
    await sent
    await expect(save).toHaveAttribute('aria-disabled', 'true')
    // Esc and Cancel are ignored while the save is out: the panel and both values stay.
    await page.keyboard.press('Escape')
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('textbox', { name: 'Note', exact: true })).toHaveValue('Kept.')
    release()

    await expect(page.getByRole('alert')).toHaveText(COULDNT_SAVE)
    const line = panel.getByText(COULDNT_SAVE, { exact: true })
    await expect(line).toBeVisible()
    await expect(line).toHaveCSS('position', 'static')
    expect(await bottomOf(line)).toBeLessThanOrEqual(await topOf(save))
    await expect(panel).toBeVisible()
    await expect(save).not.toHaveAttribute('aria-disabled', 'true')
    await expect(panel.getByRole('textbox', { name: 'Note', exact: true })).toHaveValue('Kept.')
    await expect(panel.getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('212–213')
    await expect(page.getByRole('status')).toHaveText('')
    expect(libraryBytes(server)).toBe(before)
  })

  test('[P2] Esc closes the panel like Cancel, sends nothing, and returns focus to Add card note', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(0))
    const sent = requestsTo(page, ADD_CARD_NOTE)
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    // A current Reading at p.0 prefills 1.
    await expect(panel.getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('1')
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Not kept.')
    await page.keyboard.press('Escape')

    await expect(panel).toBeHidden()
    await expect(addCardNote(page)).toBeFocused()
    expect(sent).toHaveLength(0)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toEqual([])
  })

  test('[P1] AC-1 from Book detail of a paused Book: Page is prefilled with its paused page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [{ ...NEUROMANCER, readings: [{ currentPage: 88 }] }] })
    await page.goto(`${server.url}/book/${NEUROMANCER_ID}`)

    await page.getByRole('main').getByRole('button', { name: 'Add card note', exact: true }).click()

    await expect(cardNotePanel(page).getByRole('textbox', { name: 'Page', exact: true })).toHaveValue('88')
  })

  test('[P2] Tab and Shift+Tab cycle inside the panel, the Note textarea included', async ({ page, seededServer }) => {
    const server = await seededServer(mainAt(212))
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    await expect(note).toBeFocused()
    for (const [key, focused] of [
      ['Shift+Tab', panel.getByRole('button', { name: 'Cancel', exact: true })],
      ['Tab', note],
    ] as const) {
      await page.keyboard.press(key)
      await expect(focused).toBeFocused()
    }
  })

  test('[P1] A note added on Home shows on that Book\'s detail in "Card notes (1)" with its page ref', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(panel).toBeHidden()

    // On to the Book's detail from the Main book card's title.
    await mainBookCard(page).getByRole('link', { name: 'The Left Hand of Darkness', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/book/${LEFT_HAND_ID}$`))
    const block = page.getByRole('main').getByRole('region', { name: 'Card notes (1)', exact: true })
    await expect(block).toBeVisible()
    const note = block.getByRole('listitem')
    await expect(note).toHaveCount(1)
    await expect(note.getByText('Light is the left hand of darkness.', { exact: true })).toBeVisible()
    await expect(note.getByText('p.212', { exact: true })).toBeVisible()
  })

  test('[P1] Adding on Book detail updates "Card notes (N)", and a lower page moves into the first three', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [DUNE_WITH_NOTES] })
    await page.goto(`${server.url}/book/${DUNE_ID}`)
    const main = page.getByRole('main')
    await expect(main.getByRole('region', { name: 'Card notes (4)', exact: true })).toBeVisible()

    await main.getByRole('button', { name: 'Add card note', exact: true }).click()
    const panel = cardNotePanel(page)
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('A world without spice.')
    await panel.getByRole('textbox', { name: 'Page', exact: true }).fill('5')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)

    // The refetched view: five notes, and p.5 leads the three shown; p.96 drops out.
    const block = main.getByRole('region', { name: 'Card notes (5)', exact: true })
    await expect(block).toBeVisible()
    const notes = block.getByRole('listitem')
    await expect(notes).toHaveCount(3)
    for (const [index, [text, ref]] of [
      ['A world without spice.', 'p.5'],
      ['Fear is the mind-killer.', 'p.12'],
      ['A beginning is the time for taking the most delicate care.', 'pp.42–45'],
    ].entries()) {
      await expect(notes.nth(index).getByText(text, { exact: true })).toBeVisible()
      await expect(notes.nth(index).getByText(ref, { exact: true })).toBeVisible()
    }
    await expect(block.getByText('The spice must flow.')).toHaveCount(0)
    expect(storedBook(server, DUNE_ID).cardNotes).toHaveLength(5)
  })

  test('[P2] Fixing a refused field and saving again clears its aria-invalid, and the next save goes through', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212))
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    const save = panel.getByRole('button', { name: 'Save note', exact: true })
    await pageField.fill('400')
    await save.click()
    await expect(page.getByRole('alert')).toHaveText('Not saved. 2 fields need attention: Note, Page.')
    await expect(note).toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toHaveAttribute('aria-invalid', 'true')

    // Note fixed: only Page is still refused.
    await note.fill('Ice.')
    await save.click()
    await expect(page.getByRole('alert')).toHaveText('Not saved. 1 field needs attention: Page.')
    await expect(note).not.toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toHaveAttribute('aria-invalid', 'true')
    await expect(pageField).toBeFocused()
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toEqual([])

    // Page fixed: the save goes through.
    await pageField.fill('212')
    await save.click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(panel).toBeHidden()
    await expect(addCardNote(page)).toBeFocused()
    const notes = storedBook(server, LEFT_HAND_ID).cardNotes as Record<string, unknown>[]
    expect(notes.map(({ text, pageStart }) => ({ text, pageStart }))).toEqual([{ text: 'Ice.', pageStart: 212 }])
  })

  test('[P2] A second Save note press while the save is out sends nothing', async ({ page, seededServer }) => {
    const server = await seededServer(mainAt(212))
    const sent = requestsTo(page, ADD_CARD_NOTE)
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(`**${ADD_CARD_NOTE}`, async (route) => {
      await held
      await route.continue()
    })
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const save = panel.getByRole('button', { name: 'Save note', exact: true })
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Once.')
    const first = page.waitForRequest((request) => new URL(request.url()).pathname === ADD_CARD_NOTE)
    await save.click()
    await first
    await expect(save).toHaveAttribute('aria-disabled', 'true')
    // Playwright waits on aria-disabled; force the press a user can still make.
    await save.click({ force: true })
    release()

    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(panel).toBeHidden()
    expect(sent).toHaveLength(1)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toHaveLength(1)
  })

  test('[P2] Stale tab: Save on Home after the Main book was deleted elsewhere shows the 409 inside the panel, values kept', async ({
    page,
    seededServer,
  }) => {
    // A second Book keeps the library non-empty, so Home keeps its Main book card (now empty).
    const server = await seededServer(mainAt(212, { others: [NEUROMANCER] }))
    await page.goto(`${server.url}/`)

    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await note.fill('Kept.')
    await pageField.fill('212–213')

    // Another tab deletes the Main book while the panel is open.
    const deleted = await page.request.post(`${server.url}${DELETE_BOOK}`, {
      multipart: { intent: JSON.stringify({ bookId: LEFT_HAND_ID }) },
    })
    expect(deleted.status()).toBe(200)
    const before = libraryBytes(server)

    const answered = page.waitForResponse((response) => new URL(response.url()).pathname === ADD_CARD_NOTE)
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    expect((await answered).status()).toBe(409)

    // The refetched Home empties the card behind the panel; the panel keeps its line and both values.
    await expect(page.getByRole('alert')).toHaveText(BOOK_GONE)
    await expect(panel.getByText(BOOK_GONE, { exact: true })).toBeVisible()
    await expect(panel).toBeVisible()
    await expect(note).toHaveValue('Kept.')
    await expect(pageField).toHaveValue('212–213')
    await expect(mainBookCard(page).getByRole('heading', { name: 'No Main book.', exact: true })).toBeAttached()
    await expect(page.getByRole('status')).toHaveText('')
    expect(libraryBytes(server)).toBe(before)

    // Cancel: the opener is gone, so focus parks on main.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(panel).toBeHidden()
    await expect(page.getByRole('main')).toBeFocused()
  })

  test("[P2] The open Card note panel and Book detail's Card notes block pass axe in both themes", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212, { others: [DUNE_WITH_NOTES] }))
    const axe = async (where: string): Promise<string[]> => {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      return violations.map(({ id, nodes }) => `${where}: ${id} (${nodes.length})`)
    }

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      await page.goto(`${server.url}/`)
      await addCardNote(page).click()
      const panel = cardNotePanel(page)
      await expect(panel.getByRole('textbox', { name: 'Note', exact: true })).toBeFocused()
      await settled(panel)
      expect(await axe(`${colorScheme} panel`)).toEqual([])

      await page.goto(`${server.url}/book/${DUNE_ID}`)
      await expect(page.getByRole('main').getByRole('region', { name: 'Card notes (4)', exact: true })).toBeVisible()
      expect(await axe(`${colorScheme} block`)).toEqual([])
    }
  })
})

// Both pages show the view they have while it is read again. Its page may be old by then, so the panel waits for the
// latest read to answer: Page stays empty while that read is out or after it failed, and only the page of the Book the
// panel was opened for fills it.
test.describe('Add card note waits for the current page on Book detail and Home (ATDD)', () => {
  /** The card's title, which opens Book detail. */
  const openFromHome = (page: Page) =>
    mainBookCard(page).getByRole('link', { name: 'The Left Hand of Darkness', exact: true }).click()

  /** The window becomes visible, which reads `view` again; resolves once the request is out. */
  const startReadingAgain = async (page: Page, view: string) => {
    const again = page.waitForRequest(view)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await again
  }

  test("[P1] AC-1 on Book detail with an older view at hand, Page stays empty until the Book's current page has arrived, then fills, and the note saves at that page", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await cacheOldPage(page, server.url)
    const release = await holdRoute(page, BOOK_VIEW)
    await openFromHome(page)
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')
    await expect(note).toBeFocused()
    await page.keyboard.type('Light is the left hand')

    release()
    await expect(pageField).toHaveValue('150')
    await expect(note).toBeFocused()
    await page.keyboard.type(' of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 150 },
    ])
  })

  test('[P1] AC-2 on Home back in the window after the Book moved on in another tab, Page stays empty until Home has been read again, then fills, and the note saves at that page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const note = panel.getByRole('textbox', { name: 'Note', exact: true })
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')
    await expect(note).toBeFocused()
    await page.keyboard.type('Light is the left hand')

    release()
    await expect(pageField).toHaveValue('150')
    await expect(note).toBeFocused()
    await page.keyboard.type(' of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([
      { text: 'Light is the left hand of darkness.', pageStart: 150 },
    ])
  })

  test("[P2] AC-3 on Book detail with an older view at hand, a current page that can't be read leaves Page empty, and the note saves at the page typed", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await cacheOldPage(page, server.url)
    await failView(page, BOOK_VIEW)
    const failed = page.waitForResponse(BOOK_VIEW)
    await openFromHome(page)
    await failed
    await twoFrames(page)
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await pageField.fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([{ pageStart: 42 }])
  })

  test('[P2] AC-4 on Home, a read that fails after the Book moved on leaves Page empty, and the note saves at the page typed', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    await failView(page, HOME_VIEW)
    const failed = page.waitForResponse(HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await failed
    await twoFrames(page)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await pageField.fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([{ pageStart: 42 }])
  })

  test('[P1] AC-5 on Home, when the read answers with another Main book, its page never fills Page, and the note stays with the Book it was opened for', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120, { others: [{ ...DUNE, readings: [{ currentPage: 77 }] }] }))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, START_READING, { bookId: DUNE_ID, purpose: null })
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    release()
    // Under the open panel the card now shows the new Main book, so the answer has rendered.
    await expect(mainBookCard(page).getByRole('link', { name: 'Dune', exact: true })).toBeVisible()
    await twoFrames(page)
    await expect(pageField).toHaveValue('')
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await pageField.fill('42')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([{ pageStart: 42 }])
    expect(storedBook(server, DUNE_ID).cardNotes).toEqual([])
  })

  test('[P2] on Home, a page typed before the current page arrives stays as typed', async ({ page, seededServer }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const pageField = cardNotePanel(page).getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')
    await pageField.fill('42')

    release()
    // Under the open panel the card now shows p.150, so the answer has rendered.
    await expect(mainBookCard(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '150')
    await twoFrames(page)
    await expect(pageField).toHaveValue('42')
  })

  test('[P2] on Home, after a read that failed, a later read that answers fills Page in the open panel', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    await failView(page, HOME_VIEW)
    const failed = page.waitForResponse(HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await failed
    await twoFrames(page)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    await page.unroute(HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await expect(pageField).toHaveValue('150')
    await expect(panel.getByRole('textbox', { name: 'Note', exact: true })).toBeFocused()
  })

  test('[P2] on Home, when the read answers with no Main book, Page stays empty until the Book it was opened for is Main again, then fills, and the note saves at that page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    await sendIntent(page.request, server, PAUSE, { bookId: LEFT_HAND_ID })
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    release()
    await expect(noMainHeading(page)).toBeVisible()
    await twoFrames(page)
    await expect(pageField).toHaveValue('')

    // "No Main book" wasn't the one fill: the Book's own page still fills Page.
    await sendIntent(page.request, server, START_READING, { bookId: LEFT_HAND_ID, purpose: null })
    await startReadingAgain(page, HOME_VIEW)
    await expect(pageField).toHaveValue('120')
    await panel.getByRole('textbox', { name: 'Note', exact: true }).fill('Light is the left hand of darkness.')
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([{ pageStart: 120 }])
  })

  test('[P2] on Book detail, a Book with no Reading leaves Page empty, also when it is started elsewhere and the view is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [LEFT_HAND] })
    await page.goto(`${server.url}/book/${LEFT_HAND_ID}`)
    await detailButton(page, 'Add card note').click()
    const panel = cardNotePanel(page)
    const pageField = panel.getByRole('textbox', { name: 'Page', exact: true })
    await expect(pageField).toHaveValue('')

    await sendIntent(page.request, server, START_READING, { bookId: LEFT_HAND_ID, purpose: null })
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 30 })
    await readAgain(page)
    await expect(pageField).toHaveValue('')

    // The view has the new Reading: the next opening has its page.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await detailButton(page, 'Add card note').click()
    await expect(pageField).toHaveValue('30')
  })
})
