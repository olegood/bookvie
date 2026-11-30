// Story 18.2 Edits count as use (ATDD). The server stamps the Book every
// successful intent acts on, so a star, an edit or a finish from Book detail
// moves that Book forward on Home's slice. This spec reads what the browser
// shows: a star pressed in a Spine popover on Home (AC-12), a Main book
// finished from Book detail (AC-13), and the Epic 18 gate's other UI edits (a
// details edit, a Spine color change, a Card-note delete; code review). The stamps themselves, their writer and
// their reader (AC-1 to AC-11, AC-14) are proven at API level in
// backend/tests/test_recent_edits.py.
//
// Recency follows AR84: every touch that matters is seeded with its own time;
// a stamp carries the server's now, which `seededServer` reads from the system
// clock (later than every seeded time) and `serverAtFakeToday` pins to noon
// on 28 October 2026.

import { popover } from './bookcase.ts'
import { cardNotesBlock, editOf, editPanel as cardNoteEditPanel, noteItem } from './card-note-keys.ts'
import { favouriteStar } from './favourite.ts'
import { expect, test } from './fixtures.ts'
import {
  DUNE,
  FAKE_TODAY,
  forgetViews,
  LEFT_HAND,
  LEFT_HAND_ID,
  packRun,
  recentShelf,
  rowCapacity,
  runAfter,
  serverAtFakeToday,
  slice,
  sliceSpine,
  sliceTitles,
  stopAndRemove,
  storedViews,
} from './home.ts'
import { bookId, openEdit } from './library.ts'

// The Epic 18 gate's UI edits: five Books, no head, Book 005 … Book 001 by when each
// was added; Book 001, the oldest, carries one Card note from a few seconds after it.
const NOTE_TEXT = 'An early note'
const GATE_SHELF = recentShelf(5).map((book, index) =>
  index === 0 ? { ...book, cardNotes: [{ text: NOTE_TEXT, pageStart: 12, createdAt: '2026-01-02T09:01:30Z' }] } : book,
)
const GATE_RUN = ['Book 005', 'Book 004', 'Book 003', 'Book 002', 'Book 001']

/** GATE_RUN with `title` moved to the front. */
function toFront(title: string): string[] {
  return [title, ...GATE_RUN.filter((other) => other !== title)]
}

test.describe('Story 18.2 Edits count as use (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P1] AC-12 starring a row-2 Book in its Spine popover moves it right after the head once the refetch renders, the popover moves with it and focus stays on the star; starring the Main book moves nothing', async ({
    page,
    seededServer,
  }) => {
    // Main: Book 001; the rest by when each was added, newest first (Book 180 … Book 002).
    const books = recentShelf(180)
    Object.assign(books[0], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(1), books })
    const run = runAfter(180, ['Book 001'])
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)
    const target = run[k] // the first spine of row 2
    const moved = ['Book 001', target, ...run.filter((title) => title !== 'Book 001' && title !== target)]

    await sliceSpine(page, target).click()
    const dialog = popover(page, target)
    await expect(dialog.getByRole('button', { name: 'Set as Up next', exact: true })).toBeFocused()
    const before = (await dialog.boundingBox())!
    const star = favouriteStar(dialog)
    await star.click()

    // The criterion: once the refetch renders, the starred Book stands right after the Main book.
    await expect.poll(() => sliceTitles(page)).toEqual(packRun(moved, k).flat())

    await expect(dialog).toBeVisible()
    await expect(star).toBeFocused()
    await expect(star).toHaveAttribute('aria-pressed', 'true')
    // The popover moved with its spine, from row 2 to row 1.
    const placed = (await dialog.boundingBox())!
    expect(Math.hypot(placed.x - before.x, placed.y - before.y)).toBeGreaterThan(20)

    // Starring the Main book moves nothing.
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await sliceSpine(page, 'Book 001').click()
    const mainStar = favouriteStar(popover(page, 'Book 001'))
    await mainStar.click()
    await expect(slice(page).getByRole('button', { name: /^Book 001 by Author, .*favourite$/ })).toBeVisible()
    expect(await sliceTitles(page)).toEqual(packRun(moved, k).flat())
  })

  test('[P1] AC-13 a Main book finished from Book detail stands right after Up next on Home, ahead of a Book touched earlier that day', async ({
    page,
  }) => {
    const title = LEFT_HAND.title
    const server = await serverAtFakeToday(page, 'edits-finish-detail', {
      mainBookId: LEFT_HAND_ID,
      upNextBookId: DUNE.id,
      books: [
        {
          ...LEFT_HAND,
          readings: [{ startDate: '2026-10-01', currentPage: 300, lastProgressUpdate: '2026-10-25T21:00:00+01:00' }],
        },
        { ...DUNE, createdAt: '2026-01-02T10:00:00+01:00' },
        // Touched this morning, before the server's noon, after the Main book's last page.
        {
          title: 'Noted Today',
          authors: ['Ann'],
          cardNotes: [{ text: 'Morning', pageStart: 2, createdAt: '2026-10-28T09:00:00+01:00' }],
        },
        {
          title: 'Noted Monday',
          authors: ['Ben'],
          cardNotes: [{ text: 'Monday', pageStart: 2, createdAt: '2026-10-26T09:00:00+01:00' }],
        },
      ],
    })
    try {
      // The visit records a view (Story 18.3) at 08:00, before Noted Today's 09:00 note, so only
      // the finish's stamp at the server's noon can put the Main book ahead (Epic 18 retro item 119).
      await page.clock.setFixedTime(new Date(`${FAKE_TODAY}T08:00:00+01:00`))
      await page.goto(`${server.url}/book/${LEFT_HAND_ID}`)
      await page.getByRole('main').getByRole('button', { name: 'Mark finished', exact: true }).click()
      await page
        .getByRole('dialog', { name: `Finished ${title}`, exact: true })
        .getByRole('button', { name: 'Done', exact: true })
        .click()
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

      // The criterion: the finished Book stands right after Up next, ahead of Noted Today.
      await expect.poll(() => sliceTitles(page)).toEqual(['Dune', title, 'Noted Today', 'Noted Monday'])

      await expect(page.getByRole('status')).toHaveText(`Finished ${title}. 1 of 4 finished.`)
    } finally {
      await stopAndRemove(server)
    }
  })
  test('[P0] gate: a details edit saved in the Edit book panel moves the Book to the front of Home', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: GATE_SHELF })
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(GATE_RUN)

    await page.goto(`${server.url}/book/${bookId(1)}`)
    const panel = await openEdit(page)
    await panel.getByLabel('Subtitle', { exact: true }).fill('Revised')
    await panel.getByRole('button', { name: 'Save changes', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText('Saved Book 001.')
    // The visit recorded a view (Story 18.3); forget it, so only the edit's stamp can move the Book.
    await forgetViews(page)

    // The criterion: the edited Book stands first on Home.
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(toFront('Book 001'))
  })

  test('[P0] gate: a Spine color picked in the Spine popover on Home moves the Book to the front once the refetch renders', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: GATE_SHELF })
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(GATE_RUN)

    await sliceSpine(page, 'Book 002').click()
    await popover(page, 'Book 002').getByRole('button', { name: 'Teal', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText('Color set to Teal.')

    // The criterion: the recolored Book stands first.
    await expect.poll(() => sliceTitles(page)).toEqual(toFront('Book 002'))
  })

  test('[P0] gate: a Card note deleted from Book detail moves its Book to the front of Home', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: GATE_SHELF })
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(GATE_RUN)

    await page.goto(`${server.url}/book/${bookId(1)}`)
    await editOf(noteItem(cardNotesBlock(page, 1), NOTE_TEXT)).click()
    const panel = cardNoteEditPanel(page)
    await panel.getByRole('button', { name: 'Delete', exact: true }).click()
    await page
      .getByRole('alertdialog', { name: 'Delete this card note?', exact: true })
      .getByRole('button', { name: 'Delete card note', exact: true })
      .click()
    await expect(panel).toBeHidden()
    await expect(page.getByRole('main').getByText(NOTE_TEXT, { exact: true })).toHaveCount(0)
    // The visit recorded a view (Story 18.3); forget it, so only the delete's stamp can move the Book.
    await forgetViews(page)

    // The criterion: the Book whose note was deleted stands first on Home.
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(toFront('Book 001'))
  })
})

test.describe('Story 18.2 Edits count as use (automate)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P2] AC-12 the star pressed with Space in a Spine popover keeps focus on it while the refetch moves the Book to the front', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: GATE_SHELF })
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(GATE_RUN)

    await sliceSpine(page, 'Book 003').click()
    const dialog = popover(page, 'Book 003')
    await expect(dialog.getByRole('button', { name: 'Set as Up next', exact: true })).toBeFocused()
    const star = favouriteStar(dialog)
    await star.focus()
    await page.keyboard.press('Space')

    // The criterion: once the refetch renders, the starred Book stands first and the star keeps focus.
    await expect.poll(() => sliceTitles(page)).toEqual(toFront('Book 003'))
    await expect(star).toBeFocused()

    await expect(star).toHaveAttribute('aria-pressed', 'true')
    // The popover stays open (its move with the spine is AC-12's leaf above: row 2 to row 1).
    await expect(dialog).toBeVisible()
  })

  // The premise of the two gate leaves above that call forgetViews (Epic 18 retro item 119): Book detail records
  // its view once per page key, so the refetch after an edit on that page records no second view, which could
  // land after forgetViews and move the Book without the stamp.
  test('[P2] gate: a details edit saved and a Card note deleted on Book detail record no second view: the visit’s view keeps its time', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: GATE_SHELF })
    const visited = new Date(`${FAKE_TODAY}T13:00:00+01:00`)
    await page.clock.setFixedTime(visited)
    await page.goto(`${server.url}/book/${bookId(1)}`)
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(1)]: visited.toISOString() })

    // Later, on the same page: a recorded view would now carry 13:05.
    await page.clock.setFixedTime(new Date(`${FAKE_TODAY}T13:05:00+01:00`))
    const panel = await openEdit(page)
    await panel.getByLabel('Subtitle', { exact: true }).fill('Revised')
    await panel.getByRole('button', { name: 'Save changes', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText('Saved Book 001.')
    // The subtitle renders from the refetch: the intent only invalidates the views.
    await expect(page.getByRole('main').getByText('Revised', { exact: true })).toBeVisible()
    expect(await storedViews(page)).toEqual({ [bookId(1)]: visited.toISOString() })

    await editOf(noteItem(cardNotesBlock(page, 1), NOTE_TEXT)).click()
    const notePanel = cardNoteEditPanel(page)
    await notePanel.getByRole('button', { name: 'Delete', exact: true }).click()
    await page
      .getByRole('alertdialog', { name: 'Delete this card note?', exact: true })
      .getByRole('button', { name: 'Delete card note', exact: true })
      .click()
    await expect(notePanel).toBeHidden()
    await expect(page.getByRole('main').getByText(NOTE_TEXT, { exact: true })).toHaveCount(0)

    // The criterion: both refetches have rendered, and the stored view still carries the visit's 13:00.
    expect(await storedViews(page)).toEqual({ [bookId(1)]: visited.toISOString() })
  })
})
