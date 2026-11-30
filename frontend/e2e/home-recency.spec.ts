// Story 18.1 Home puts the recently used Books first (ATDD). Home's bookcase
// slice stops being rows cut from Catalog's order: it is a run of Books, the
// Main book, then Up next, then every other Book by its last touch, newest
// first, packed into rows as the bookcase does, and the first 3 rows are kept
// (AR81, UX-DR115). This spec reads what the browser shows: the run in its
// rows at 1280 and 900px, Catalog's sort left alone, the client's merge of
// `lastTouched`, the live reorder after Set as Up next and after an agent's
// change, focus when a Book leaves the slice, the slice's keyboard, the
// finish moment in the new order, Flow 17 and axe. The server's order and
// `lastTouched` (AC-1 to AC-6) are proven at API level in
// backend/tests/test_home_recency.py.
//
// Recency follows AR84: every touch that matters is seeded with its own time
// (a Book's `createdAt`, a Reading's `lastProgressUpdate`, `pausedAt` or
// `finishDate`, a Card note's `createdAt`); an agent's change in this spec is
// stamped with the server's now, which is later than every seeded time.
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the slice is the `list` "Bookcase slice, N rows" in Home's `main`, one
//   spine `button` per Book, named as on Catalog; a row is the spines on one
//   plank (`sliceRows`, home.ts);
// - `packRun` (home.ts) is the oracle: the run cut into rows of the measured
//   capacity, the first 3 kept.

import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { bookcase, popover } from './bookcase.ts'
import { expect, test } from './fixtures.ts'
import {
  DUNE,
  LEFT_HAND,
  LEFT_HAND_ID,
  packRun,
  rowCapacity,
  serverAtFakeToday,
  slice,
  sliceRows,
  sliceSpine,
  sliceSpines,
  stopAndRemove,
} from './home.ts'
import { DELETE_BOOK } from './intents.ts'
import { bookId, callTool } from './library.ts'
import {
  BELOVED,
  BY_AUTHOR,
  BY_PAGES,
  DUNE_FINISHED,
  DUNE_UNREAD,
  EMMA,
  KINDRED,
  REVERSED,
  REVERSED_KEY,
  SORT_KEY,
  SORT_SHELF,
  spineOrder,
  storeOnce,
  TITLE_Z_A,
} from './sort-direction.ts'
import { AXE_TAGS } from './stats.ts'
import { focusWindow } from './update-notice.ts'

/** SORT_SHELF by last touch: Beloved (added 15 Apr), Dune id 4 (finished 20 Mar), Emma (1 Mar), Dune id 3 (1 Feb), Kindred (10 Jan). */
const SORT_SHELF_BY_TOUCH = [BELOVED, DUNE_FINISHED, EMMA, DUNE_UNREAD, KINDRED]

/**
 * `count` Books, "Book 001" … by one author, each added a minute after the
 * one before (from 2 January 2026, 09:01 UTC) and touched in no other way, so
 * with no head the run is Book `count` down to Book 001: the reverse of
 * Catalog's order.
 */
function recentShelf(count: number) {
  return Array.from({ length: count }, (_, n) => ({
    id: bookId(n + 1),
    title: `Book ${String(n + 1).padStart(3, '0')}`,
    authors: ['Author'],
    pages: 300,
    createdAt: new Date(Date.UTC(2026, 0, 2, 9, n + 1)).toISOString(),
  }))
}

/** recentShelf's titles in run order after `head`. */
function runAfter(count: number, head: string[]): string[] {
  const titles = recentShelf(count)
    .map((book) => book.title)
    .reverse()
  return [...head, ...titles.filter((title) => !head.includes(title))]
}

/** The slice's spine titles in display order. */
async function sliceTitles(page: Page): Promise<string[]> {
  return (await sliceRows(page)).flat()
}

/** The slice spine that has focus, by its title ('' when focus is elsewhere). */
function focusedSliceTitle(page: Page): Promise<string> {
  return slice(page)
    .getByRole('button')
    .evaluateAll((buttons) => {
      const focused = buttons.find((button) => button === document.activeElement)
      return (focused?.getAttribute('aria-label') ?? '').split(' by ')[0]
    })
}

function homeBookcase(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Bookcase', exact: true })
}

type StorageRead = string

/**
 * Runs in the page before any script (an init script): records every key the
 * page reads with `localStorage.getItem` into `window.storageReads`.
 */
function recordStorageReads(): void {
  const store = window as unknown as { storageReads: StorageRead[] }
  store.storageReads = []
  const original = Storage.prototype.getItem
  Storage.prototype.getItem = function (this: Storage, key: string) {
    if (this === window.localStorage) store.storageReads.push(key)
    return original.call(this, key)
  }
}

function storageReads(page: Page): Promise<StorageRead[]> {
  return page.evaluate(() => (window as unknown as { storageReads: StorageRead[] }).storageReads)
}

function resetStorageReads(page: Page): Promise<void> {
  return page.evaluate(() => {
    ;(window as unknown as { storageReads: StorageRead[] }).storageReads = []
  })
}

function navLink(page: Page, name: string): Locator {
  return page.getByRole('navigation').getByRole('link', { name, exact: true })
}

test.describe('Story 18.1 Home puts the recently used Books first (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P0] AC-7 the slice packs the run into rows and keeps the first 3, Main first, at 1280 and 900px, and filters never apply', async ({
    page,
    seededServer,
  }) => {
    // Main: Book 170; Up next: Book 090; the rest by when each was added, newest first.
    const books = recentShelf(180)
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), upNextBookId: bookId(90), books })
    const run = runAfter(180, ['Book 170', 'Book 090'])
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)

    // The criterion: the run in rows of k, the first 3 kept.
    await expect.poll(() => sliceRows(page)).toEqual(packRun(run, k))

    expect(k).toBeGreaterThanOrEqual(10)
    expect((await sliceRows(page))[0].slice(0, 3)).toEqual(['Book 170', 'Book 090', 'Book 180'])
    // A resize repacks the same run.
    await page.setViewportSize({ width: 900, height: 900 })
    await expect.poll(() => rowCapacity(page)).toBeLessThan(k)
    const narrow = await rowCapacity(page)
    await expect.poll(() => sliceRows(page)).toEqual(packRun(run, narrow))
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect.poll(() => sliceRows(page)).toEqual(packRun(run, k))
    // The other widths the bookcase tests use (bookcase-details.spec.ts) repack the same run.
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expect
        .poll(async () => {
          const rows = await sliceRows(page)
          return JSON.stringify(rows) === JSON.stringify(packRun(run, await rowCapacity(page)))
        })
        .toBe(true)
      expect(await sliceRows(page)).toEqual(packRun(run, await rowCapacity(page)))
    }
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect.poll(() => sliceRows(page)).toEqual(packRun(run, k))
    // Catalog's search never reaches the slice.
    await page.goto(`${server.url}/catalog`)
    await page.getByRole('searchbox', { name: 'Search titles', exact: true }).fill('Book 01')
    await navLink(page, 'Home').click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    await expect.poll(() => sliceRows(page)).toEqual(packRun(run, k))
    // No label about the order; the legend stays.
    await expect(homeBookcase(page).getByText(/recent/i)).toHaveCount(0)
    await expect(homeBookcase(page).getByText('Main book, filled to its %', { exact: true })).toBeVisible()
  })

  test('[P0] AC-8 with Catalog sorted Title reversed, then Pages, then Author, Catalog keeps its order and Home’s slice is the same recency order, never reading the sort keys', async ({
    page,
    seededServer,
  }) => {
    await page.context().addInitScript(recordStorageReads)
    await storeOnce(page, { [SORT_KEY]: 'title', [REVERSED_KEY]: REVERSED })
    const server = await seededServer({ books: SORT_SHELF })
    await page.goto(`${server.url}/catalog`)
    await expect.poll(() => spineOrder(bookcase(page))).toEqual(TITLE_Z_A)
    await resetStorageReads(page)
    await navLink(page, 'Home').click()

    // The criterion: Home's slice is by last touch, not by Title reversed.
    await expect.poll(() => spineOrder(slice(page))).toEqual(SORT_SHELF_BY_TOUCH)

    expect(await storageReads(page)).not.toContain(SORT_KEY)
    expect(await storageReads(page)).not.toContain(REVERSED_KEY)
    for (const [values, catalogOrder] of [
      [{ [SORT_KEY]: 'pages' }, BY_PAGES],
      [{ [SORT_KEY]: 'author' }, BY_AUTHOR],
    ] as const) {
      await page.evaluate(
        ({ entries, reversedKey }) => {
          window.localStorage.removeItem(reversedKey)
          for (const [key, value] of Object.entries(entries)) window.localStorage.setItem(key, value)
        },
        { entries: values, reversedKey: REVERSED_KEY },
      )
      await navLink(page, 'Catalog').click()
      await expect.poll(() => spineOrder(bookcase(page))).toEqual(catalogOrder)
      await resetStorageReads(page)
      await navLink(page, 'Home').click()
      await expect.poll(() => spineOrder(slice(page))).toEqual(SORT_SHELF_BY_TOUCH)
      expect(await storageReads(page)).not.toContain(SORT_KEY)
      expect(await storageReads(page)).not.toContain(REVERSED_KEY)
    }
  })

  test('[P1] AC-9 the client keeps the head and orders the rest by instant, not by string, keeping the server’s order for equal times and ignoring unknown ids', async ({
    page,
    seededServer,
  }) => {
    // Today's client sorts by author; these authors put the expected order last-first.
    const ids = { main: bookId(1), a: bookId(2), b: bookId(3), c: bookId(4), d: bookId(5) }
    const server = await seededServer({
      mainBookId: ids.main,
      books: [
        { id: ids.main, title: 'Main Book', authors: ['Zed Author'], readings: [{ currentPage: 10 }] },
        { id: ids.a, title: 'Alpha', authors: ['Cara Author'] },
        { id: ids.b, title: 'Bravo', authors: ['Dana Author'] },
        { id: ids.c, title: 'Charlie', authors: ['Bea Author'] },
        { id: ids.d, title: 'Delta', authors: ['Abe Author'] },
      ],
    })
    // The server's half, edited in flight: its order A, B, C, D, an unknown id,
    // and times whose strings sort differently from their instants.
    await page.route('**/api/views/home', async (route) => {
      const response = await route.fetch()
      const body = (await response.json()) as Record<string, unknown>
      body.slicePriority = [ids.main, ids.a, ids.b, ids.c, ids.d, bookId(99)]
      body.lastTouched = {
        [ids.a]: '2026-10-28T10:00:00+01:00', // 09:00 UTC
        [ids.b]: '2026-10-28T09:30:00+00:00', // 09:30 UTC: newest, though its string sorts before A's
        [ids.c]: '2026-10-28T08:00:00-01:00', // 09:00 UTC: equal to A, so after it (server order)
        [ids.d]: '2026-10-27T23:00:00+01:00',
        [bookId(99)]: '2026-10-29T00:00:00+01:00', // not in the view: ignored
      }
      await route.fulfill({ response, json: body })
    })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the head, then by instant, newest first, equal times in the server's order.
    await expect.poll(() => sliceTitles(page)).toEqual(['Main Book', 'Bravo', 'Alpha', 'Charlie', 'Delta'])

    await expect(sliceSpines(page)).toHaveCount(5)
  })

  test('[P1] AC-10 Set as Up next on a never-read Book behind Up next puts it second once the refetch renders, the old Up next goes back by its touch, and focus follows the spine', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({
      mainBookId: bookId(1),
      upNextBookId: bookId(2),
      books: [
        {
          id: bookId(1),
          title: 'Main Book',
          authors: ['Ann'],
          readings: [{ startDate: '2026-10-01', currentPage: 20, lastProgressUpdate: '2026-10-20T10:00:00+02:00' }],
        },
        { id: bookId(2), title: 'Old Up Next', authors: ['Ben'], createdAt: '2026-05-01T10:00:00+02:00' },
        {
          id: bookId(3),
          title: 'Paged',
          authors: ['Cal'],
          readings: [
            {
              startDate: '2026-09-01',
              currentPage: 50,
              pausedAt: '2026-10-25',
              lastProgressUpdate: '2026-10-25T10:00:00+02:00',
            },
          ],
        },
        {
          id: bookId(4),
          title: 'Noted',
          authors: ['Dee'],
          cardNotes: [{ text: 'A thought', pageStart: 3, createdAt: '2026-10-15T10:00:00+02:00' }],
        },
        { id: bookId(5), title: 'New Idea', authors: ['Eve'], createdAt: '2026-02-01T10:00:00+01:00' },
        { id: bookId(6), title: 'Oldest', authors: ['Fay'], createdAt: '2026-01-02T10:00:00+01:00' },
      ],
    })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    const before = ['Main Book', 'Old Up Next', 'Paged', 'Noted', 'New Idea', 'Oldest']
    await expect.poll(() => sliceTitles(page)).toEqual(before)
    // Hold the refetch the save triggers, so the slice can be read before it lands.
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/api/views/home', async (route) => {
      await held
      await route.continue()
    })
    const refetch = page.waitForRequest((request) => new URL(request.url()).pathname === '/api/views/home')
    await sliceSpine(page, 'New Idea').click()
    await popover(page, 'New Idea').getByRole('button', { name: 'Set as Up next', exact: true }).click()
    await refetch
    // Nothing moved before the refetch renders.
    expect(await sliceTitles(page)).toEqual(before)
    release()

    // The criterion: New Idea second; Old Up Next back where its May add puts it.
    await expect
      .poll(() => sliceTitles(page))
      .toEqual(['Main Book', 'New Idea', 'Paged', 'Noted', 'Old Up Next', 'Oldest'])

    await expect(sliceSpine(page, 'New Idea')).toBeFocused()
    await expect(sliceSpine(page, 'New Idea')).toHaveAccessibleName(/, Up next$/)
  })

  test('[P1] AC-11 when an agent adds a Card note to a Book whose popover is open, the refetch on focus moves the popover with its spine and focus stays inside it', async ({
    page,
    seededServer,
  }) => {
    const books = recentShelf(8) // run: Book 008 … Book 001
    const server = await seededServer({ books })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    const spine = sliceSpine(page, 'Book 001')
    await spine.click()
    const dialog = popover(page, 'Book 001')
    const control = dialog.getByRole('button', { name: 'Set as Up next', exact: true })
    await expect(control).toBeFocused()
    const before = (await dialog.boundingBox())!

    await callTool(page.request, server, 'add_card_note', { bookId: bookId(1), text: 'Noted by an agent', page: '12' })
    await focusWindow(page)

    // The criterion: Book 001 now stands first, its popover still open.
    await expect.poll(() => sliceTitles(page)).toEqual(runAfter(8, ['Book 001']))

    await expect(dialog).toBeVisible()
    await expect(control).toBeFocused()
    // The popover moved with its spine, to where a fresh placement puts it.
    const placed = (await dialog.boundingBox())!
    expect(Math.abs(placed.x - before.x)).toBeGreaterThan(20)
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))))
    expect(await dialog.boundingBox()).toEqual(placed)
  })

  test('[P1] AC-12 when an agent’s new Books push a focused spine past row 3, focus goes to the spine now in its old place; with its popover open, the popover closes and focus goes the same way', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(180) })
    const run = runAfter(180, [])
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const shown = packRun(run, await rowCapacity(page)).flat()
    const last = shown.at(-1)!
    const beforeLast = shown.at(-2)!

    // The criterion: the slice ends with the run's last Book, which an add pushes out.
    await expect(sliceSpines(page).last()).toHaveAccessibleName(new RegExp(`^${last} by `))

    await sliceSpine(page, last).focus()
    await callTool(page.request, server, 'add_book', {
      title: 'The Dispossessed',
      pages: '387',
      authors: 'Ursula K. Le Guin',
      language: 'English',
      publisher: 'Harper',
      type: 'paperback',
    })
    await focusWindow(page)
    await expect(sliceSpine(page, 'The Dispossessed')).toBeVisible()
    await expect(sliceSpine(page, last)).toHaveCount(0)
    await expect(sliceSpine(page, beforeLast)).toBeFocused()

    // With its popover open: the popover closes, and focus goes the same way.
    const thirdLast = shown.at(-3)!
    await sliceSpine(page, beforeLast).click()
    await expect(popover(page, beforeLast)).toBeVisible()
    await callTool(page.request, server, 'add_book', {
      title: 'The Lathe of Heaven',
      pages: '184',
      authors: 'Ursula K. Le Guin',
      language: 'English',
      publisher: 'Scribner',
      type: 'paperback',
    })
    await focusWindow(page)
    await expect(sliceSpine(page, 'The Lathe of Heaven')).toBeVisible()
    await expect(popover(page, beforeLast)).toHaveCount(0)
    await expect(sliceSpine(page, thirdLast)).toBeFocused()

    // A spine that isn't the last, pushed out by two adds: focus goes to the
    // spine now at its old index, not to the slice's last.
    const addTwo = async (titles: [string, string]) => {
      for (const title of titles) {
        await callTool(page.request, server, 'add_book', {
          title,
          pages: '200',
          authors: 'Ursula K. Le Guin',
          language: 'English',
          publisher: 'Harper',
          type: 'paperback',
        })
      }
      await focusWindow(page)
      await expect(sliceSpine(page, titles[1])).toBeVisible()
    }
    let current = await sliceTitles(page)
    await sliceSpine(page, current.at(-2)!).focus()
    await addTwo(['The Word for World Is Forest', 'Always Coming Home'])
    await expect(sliceSpine(page, current.at(-2)!)).toHaveCount(0)
    await expect(sliceSpine(page, current.at(-4)!)).toBeFocused()
    expect((await sliceTitles(page)).at(-1)).toBe(current.at(-3))

    // The same with that spine's popover open: it closes, and focus goes to the old index.
    current = await sliceTitles(page)
    await sliceSpine(page, current.at(-2)!).click()
    await expect(popover(page, current.at(-2)!)).toBeVisible()
    await addTwo(['Four Ways to Forgiveness', 'The Telling'])
    await expect(popover(page, current.at(-2)!)).toHaveCount(0)
    await expect(sliceSpine(page, current.at(-4)!)).toBeFocused()
    expect((await sliceTitles(page)).at(-1)).toBe(current.at(-3))
  })

  test('[P1] AC-12 when the slice shrinks under a focused last spine, or the last spine with its popover open, focus goes to the slice’s new last spine', async ({
    page,
    seededServer,
  }) => {
    // One row, Book 005 down to Book 001: deleting the last spine's Book leaves
    // its old index past the slice's new end.
    const server = await seededServer({ books: recentShelf(5) })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    await expect.poll(() => sliceTitles(page)).toEqual(runAfter(5, []))
    const deleteElsewhere = async (n: number) => {
      const response = await page.request.post(`${server.url}${DELETE_BOOK}`, {
        multipart: { intent: JSON.stringify({ bookId: bookId(n) }) },
      })
      expect(response.status()).toBe(200)
      await focusWindow(page)
    }

    // The criterion: the focused last spine goes, and the new last spine takes focus.
    await sliceSpine(page, 'Book 001').focus()
    await deleteElsewhere(1)
    await expect(sliceSpine(page, 'Book 001')).toHaveCount(0)
    await expect(sliceSpine(page, 'Book 002')).toBeFocused()

    // With the last spine's popover open: it closes, and focus goes the same way.
    await sliceSpine(page, 'Book 002').click()
    await expect(popover(page, 'Book 002')).toBeVisible()
    await deleteElsewhere(2)
    await expect(popover(page, 'Book 002')).toHaveCount(0)
    await expect(sliceSpine(page, 'Book 002')).toHaveCount(0)
    await expect(sliceSpine(page, 'Book 003')).toBeFocused()
  })

  test('[P1] AC-13 Left, Right, Home and End follow the slice’s own order, not Catalog’s sort, and Up and Down keep the nearest-center rule', async ({
    page,
    seededServer,
  }) => {
    const books = recentShelf(180)
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), books })
    const run = runAfter(180, ['Book 170'])
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const rows = packRun(run, await rowCapacity(page))
    await sliceSpines(page).first().focus()

    // The criterion: End reaches the run's last shown Book.
    await page.keyboard.press('End')
    await expect.poll(() => focusedSliceTitle(page)).toBe(rows[2].at(-1))

    await page.keyboard.press('Home')
    await expect(sliceSpine(page, 'Book 170')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(sliceSpine(page, run[1])).toBeFocused()
    await sliceSpine(page, rows[0].at(-1)!).focus()
    await page.keyboard.press('ArrowRight')
    await expect(sliceSpine(page, rows[1][0])).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(sliceSpine(page, rows[0].at(-1)!)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => focusedSliceTitle(page)).toMatch(new RegExp(`^(${rows[1].join('|')})$`))
    await page.keyboard.press('ArrowUp')
    await expect.poll(() => focusedSliceTitle(page)).toMatch(new RegExp(`^(${rows[0].join('|')})$`))
  })

  test('[P1] AC-14 after Done from the page field, the slice is redrawn with the finished Book right after Up next, scrolled into view, with the header line and status as before', async ({
    page,
  }) => {
    const title = LEFT_HAND.title
    const server = await serverAtFakeToday(page, 'recency-finish', {
      mainBookId: LEFT_HAND_ID,
      upNextBookId: DUNE.id,
      books: [
        {
          ...LEFT_HAND,
          readings: [{ startDate: '2026-10-01', currentPage: 329, lastProgressUpdate: '2026-10-25T21:00:00+01:00' }],
        },
        { ...DUNE, createdAt: '2026-01-02T10:00:00+01:00' },
        // Touched after the Main book's last page, before the server's noon.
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
      // A window short enough that the slice itself is below the fold (probed: see the checklist).
      await page.setViewportSize({ width: 1280, height: SHORT_WINDOW })
      await page.goto(server.url)
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      await expect(slice(page)).not.toBeInViewport()
      const card = page.getByRole('main').getByRole('region', { name: 'Main book', exact: true })
      await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill('330')
      await card.getByRole('button', { name: 'Update', exact: true }).click()
      await page
        .getByRole('dialog', { name: `Finished ${title}`, exact: true })
        .getByRole('button', { name: 'Done', exact: true })
        .click()

      // The criterion: the finished Book stands right after Up next.
      await expect.poll(() => sliceTitles(page)).toEqual(['Dune', title, 'Noted Today', 'Noted Monday'])

      const finished = slice(page).getByRole('button', { name: `${title} by Ursula K. Le Guin, finished`, exact: true })
      await expect(finished).toBeInViewport()
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
      await expect(homeBookcase(page).getByText(`Finished ${title}.`, { exact: true })).toBeVisible()
      await expect(page.getByRole('status')).toHaveText(`Finished ${title}. 1 of 4 finished.`)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-15 Flow 17 without the Monday view: the slice starts Atomic Habits, DDIA, A Philosophy of Software Design, Thinking in Systems on row 1, Refactoring where its pause puts it, and Catalog stays by Author', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ ...FLOW_17 })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the run on the first row, in touch order.
    await expect.poll(() => sliceRows(page)).toEqual([FLOW_17_RUN])

    await navLink(page, 'Catalog').click()
    await expect
      .poll(async () => (await spineOrder(bookcase(page))).map((name) => (name ?? '').split(' by ')[0]))
      .toEqual(FLOW_17_BY_AUTHOR)
  })

  test('[P2] AC-16 the changed Home has no axe violation', async ({ page, seededServer }) => {
    const server = await seededServer({ ...FLOW_17 })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the slice axe checks is the recency run.
    await expect.poll(() => sliceTitles(page)).toEqual(FLOW_17_RUN)

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations.map((violation) => violation.id)).toEqual([])
    }
  })
})

/** AC-14's window height: the slice's top is below it before and after the finish (probed). */
const SHORT_WINDOW = 360

/**
 * Flow 17 (EXPERIENCE.md → Key Flows), seeded without Monday's view of
 * Refactoring (that's Story 18.3), on 28 October 2026: Atomic Habits is Main,
 * DDIA Up next; an agent's Card note on Thinking in Systems (finished in
 * September) on the 27th at 21:00, then A Philosophy of Software Design added
 * at 21:30; Refactoring paused on 15 September; three more Books touched in
 * between, so Refactoring isn't on the run's edge.
 */
const FLOW_17 = {
  mainBookId: bookId(1),
  upNextBookId: bookId(2),
  books: [
    {
      id: bookId(1),
      title: 'Atomic Habits',
      authors: ['James Clear'],
      createdAt: '2026-01-02T10:00:00+01:00',
      readings: [{ startDate: '2026-10-01', currentPage: 120, lastProgressUpdate: '2026-10-27T08:00:00+01:00' }],
    },
    {
      id: bookId(2),
      title: 'Designing Data-Intensive Applications',
      authors: ['Martin Kleppmann'],
      createdAt: '2026-01-03T10:00:00+01:00',
    },
    {
      id: bookId(3),
      title: 'Refactoring',
      authors: ['Martin Fowler'],
      createdAt: '2026-01-04T10:00:00+01:00',
      readings: [
        {
          startDate: '2026-08-01',
          currentPage: 140,
          pausedAt: '2026-09-15',
          lastProgressUpdate: '2026-09-14T21:00:00+02:00',
        },
      ],
    },
    {
      id: bookId(4),
      title: 'Thinking in Systems',
      authors: ['Donella H. Meadows'],
      createdAt: '2026-01-05T10:00:00+01:00',
      readings: [
        {
          startDate: '2026-08-20',
          finishDate: '2026-09-20',
          finishedPages: 240,
          currentPage: 240,
          lastProgressUpdate: '2026-09-20T20:00:00+02:00',
        },
      ],
      cardNotes: [{ text: 'Stocks and flows', pageStart: 17, createdAt: '2026-10-27T21:00:00+01:00' }],
    },
    {
      id: bookId(5),
      title: 'A Philosophy of Software Design',
      authors: ['John Ousterhout'],
      createdAt: '2026-10-27T21:30:00+01:00',
    },
    {
      id: bookId(6),
      title: 'The Pragmatic Programmer',
      authors: ['Andrew Hunt', 'David Thomas'],
      createdAt: '2026-01-06T10:00:00+01:00',
      readings: [
        {
          startDate: '2026-09-01',
          finishDate: '2026-10-10',
          finishedPages: 352,
          currentPage: 352,
          lastProgressUpdate: '2026-10-10T19:00:00+02:00',
        },
      ],
    },
    {
      id: bookId(7),
      title: 'Clean Code',
      authors: ['Robert C. Martin'],
      createdAt: '2026-01-07T10:00:00+01:00',
      cardNotes: [{ text: 'Names', pageStart: 17, createdAt: '2026-10-05T19:00:00+02:00' }],
    },
    {
      id: bookId(8),
      title: 'Sapiens',
      authors: ['Yuval Noah Harari'],
      createdAt: '2026-06-01T10:00:00+02:00',
    },
  ],
}

/** Flow 17's run: the head, then newest touch first. */
const FLOW_17_RUN = [
  'Atomic Habits',
  'Designing Data-Intensive Applications',
  'A Philosophy of Software Design', // added 27 Oct, 21:30
  'Thinking in Systems', // Card note 27 Oct, 21:00
  'The Pragmatic Programmer', // last page logged 10 Oct, 19:00
  'Clean Code', // Card note 5 Oct
  'Refactoring', // paused 15 Sep
  'Sapiens', // added 1 Jun
]

/** Flow 17's Catalog titles, by first author A–Z. */
const FLOW_17_BY_AUTHOR = [
  'The Pragmatic Programmer', // Andrew Hunt
  'Thinking in Systems', // Donella H. Meadows
  'Atomic Habits', // James Clear
  'A Philosophy of Software Design', // John Ousterhout
  'Refactoring', // Martin Fowler
  'Designing Data-Intensive Applications', // Martin Kleppmann
  'Clean Code', // Robert C. Martin
  'Sapiens', // Yuval Noah Harari
]

test.describe('Story 18.1 Home puts the recently used Books first (automate)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P1] AC-13 the roving Tab stop follows its Book when a refetch reorders the slice', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(5) })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    await expect.poll(() => sliceTitles(page)).toEqual(runAfter(5, []))
    const seeAll = homeBookcase(page).getByRole('link', { name: 'See all in Catalog', exact: true })

    // Book 002 (fourth) takes the Tab stop, then focus leaves the slice.
    await sliceSpine(page, 'Book 002').focus()
    await seeAll.focus()
    await expect(sliceSpine(page, 'Book 002')).toHaveAttribute('tabindex', '0')

    // An agent's Card note moves Book 002 first; Book 003 now stands where it was.
    await callTool(page.request, server, 'add_card_note', { bookId: bookId(2), text: 'Noted by an agent', page: '4' })
    await focusWindow(page)
    await expect.poll(() => sliceTitles(page)).toEqual(runAfter(5, ['Book 002']))

    // The criterion: the stop stayed with Book 002, so Tab into the slice lands on it.
    await expect(sliceSpine(page, 'Book 002')).toHaveAttribute('tabindex', '0')
    await expect(sliceSpine(page, 'Book 003')).toHaveAttribute('tabindex', '-1')
    await seeAll.focus()
    await page.keyboard.press('Tab')
    await expect(sliceSpine(page, 'Book 002')).toBeFocused()
  })

  test('[P2] AC-16 the changed Home has no axe violation under forced colors', async ({ page, seededServer }) => {
    const server = await seededServer({ ...FLOW_17 })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    await expect.poll(() => sliceTitles(page)).toEqual(FLOW_17_RUN)

    // axe's scope: Home's Bookcase, the one section holding the slice.
    const scope = 'main section:has([aria-label^="Bookcase slice"])'
    await expect(page.locator(scope)).toHaveCount(1)

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, forcedColors: 'active' })
      // The criterion: axe finds nothing in Home's Bookcase (the slice, its header
      // and legend) under forced colors. Scoped to the Bookcase: the shared primary
      // Button's dark forced-colors contrast is outside this story (deferred-work.md).
      const { violations } = await new AxeBuilder({ page }).include(scope).withTags(AXE_TAGS).analyze()
      expect(violations.map((violation) => violation.id)).toEqual([])
    }
  })
})
