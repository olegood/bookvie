// Story 18.2 Edits count as use (ATDD). The server stamps the Book every
// successful intent acts on, so a star, an edit or a finish from Book detail
// moves that Book forward on Home's slice. This spec reads what the browser
// shows: a star pressed in a Spine popover on Home (AC-12) and a Main book
// finished from Book detail (AC-13). The stamps themselves, their writer and
// their reader (AC-1 to AC-11, AC-14) are proven at API level in
// backend/tests/test_recent_edits.py.
//
// Recency follows AR84: every touch that matters is seeded with its own time;
// a stamp carries the server's now, which `seededServer` reads from the system
// clock (later than every seeded time) and `serverAtFakeToday` pins to noon
// on 28 October 2026.

import { popover } from './bookcase.ts'
import { favouriteStar } from './favourite.ts'
import { expect, test } from './fixtures.ts'
import {
  DUNE,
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
} from './home.ts'
import { bookId } from './library.ts'

test.describe('Story 18.2 Edits count as use (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test.skip('[P1] AC-12 starring a row-2 Book in its Spine popover moves it right after the head once the refetch renders, the popover moves with it and focus stays on the star; starring the Main book moves nothing', async ({
    page,
    seededServer,
  }) => {
    // RED: Story 18.2 not built: set-favourite stamps nothing, so the starred Book keeps its place.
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

  test.skip('[P1] AC-13 a Main book finished from Book detail stands right after Up next on Home, ahead of a Book touched earlier that day', async ({
    page,
  }) => {
    // RED: Story 18.2 not built: a Book-detail finish counts from 00:00, behind this morning's Card note.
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
})
