// Story 18.3 Viewing a Book counts as use, in this browser (ATDD). Opening a
// Book's page records the browser's now under the Book's id in
// localStorage `bookvie.recentlyViewed` (AR83), and Home's merge places every
// Book after the head by the later of the server's `lastTouched` and that
// view (AR81). This spec reads what the browser shows and stores: a view from
// Catalog moving its Book on Home after Back (AC-1); which page visits record
// one (AC-2); a view compared with a server edit as instants (AC-3); an
// agent's `get_book` moving nothing (AC-4); bad or stale stored values (AC-5);
// no request, no export and no second browser seeing a view (AC-6); Flow 17
// with Monday's view (AC-7); and the storage-key leaves' before-and-after
// reads around Home (AC-8). Story 18.3 has no server change.
//
// Recency follows AR84: every seeded touch has its own time (`recentShelf`'s
// Books were added in January 2026), and a leaf that compares a view with a
// server touch fixes `page.clock` to an explicit instant on the fake day.
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the key is `bookvie.recentlyViewed`, a JSON object `{"<bookId>": "<ISO-8601>"}`
//   whose value is `new Date().toISOString()` when Book detail showed the Book;
// - a Book's page is reached from Catalog through its Spine popover's
//   "Open book →" link, and shows the Book's title as its `h1`.

import type { Page } from '@playwright/test'
import { bookcase, popover } from './bookcase.ts'
import { zipEntries } from './card-note-add-another.ts'
import { storageKeys } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { expect, test } from './fixtures.ts'
import {
  FLOW_17,
  FLOW_17_BY_AUTHOR,
  recentShelf,
  runAfter,
  serverAtFakeToday,
  slice,
  sliceRows,
  sliceSpine,
  sliceSpines,
  sliceTitles,
  stopAndRemove,
  VIEWED_KEY,
} from './home.ts'
import { DELETE_BOOK, editBook } from './intents.ts'
import { bookId, callTool } from './library.ts'
import { exportOf } from './restore.ts'
import { spineOrder, storeOnce, stored } from './sort-direction.ts'
import { focusWindow } from './update-notice.ts'

/** An instant on the fake day (28 October 2026, CET), at `time` local. */
function at(time: string): Date {
  return new Date(`2026-10-28T${time}+01:00`)
}

/** `recentShelf(4)` with no head: the server's run, newest add first. */
const SERVER_RUN_4 = ['Book 004', 'Book 003', 'Book 002', 'Book 001']

/** What `bookvie.recentlyViewed` holds, parsed; `null` when the key is absent. */
async function storedViews(page: Page): Promise<Record<string, string> | null> {
  const raw = await stored(page, VIEWED_KEY)
  return raw === null ? null : (JSON.parse(raw) as Record<string, string>)
}

/** The Book page's `h1`, its title. */
function bookHeading(page: Page, title: string) {
  return page.getByRole('heading', { level: 1, name: title, exact: true })
}

/**
 * From the Catalog page: opens `title`'s Spine popover and follows its
 * "Open book →" link, then waits for the Book's page to show it.
 */
async function openFromCatalog(page: Page, title: string): Promise<void> {
  await bookcase(page)
    .getByRole('button', { name: new RegExp(`^${title} by `) })
    .click()
  await popover(page, title).getByRole('link', { name: 'Open book →', exact: true }).click()
  await expect(bookHeading(page, title)).toBeVisible()
}

function navLink(page: Page, name: 'Home' | 'Catalog') {
  return mainNav(page).getByRole('link', { name, exact: true })
}

test.describe('Story 18.3 Viewing a Book counts as use, in this browser (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P0] AC-1 opening a Book from Catalog and going Back puts it right after the head on Home, and bookvie.recentlyViewed holds its id with the browser’s instant', async ({
    page,
  }) => {
    // Main: Book 001; the rest by when each was added, newest first (Book 008 … Book 002).
    const books = recentShelf(8)
    Object.assign(books[0], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await serverAtFakeToday(page, 'home-views-ac1', { mainBookId: bookId(1), books })
    try {
      const viewedAt = at('13:00:00') // after the server's noon (AR84)
      await page.clock.setFixedTime(viewedAt)
      await page.goto(server.url)
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
      const before = runAfter(8, ['Book 001'])
      await expect.poll(() => sliceTitles(page)).toEqual(before) // Book 002 is last

      await navLink(page, 'Catalog').click()
      await openFromCatalog(page, 'Book 002')
      await page.goBack()
      await expect(bookcase(page)).toBeVisible()
      await page.goBack()
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

      // The criterion: the viewed Book stands right after the head.
      await expect
        .poll(() => sliceTitles(page))
        .toEqual(['Book 001', 'Book 002', ...before.filter((title) => title !== 'Book 001' && title !== 'Book 002')])

      expect(await storedViews(page)).toEqual({ [bookId(2)]: viewedAt.toISOString() })
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-2 a navigation to Book detail, Back then Forward onto it, and a reload each record a view; a window-focus refetch, a deleted Book and a failed view record nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(3) })
    const navigated = at('13:00:00')
    const forward = at('13:05:00')
    const reloaded = at('13:10:00')
    await page.clock.setFixedTime(navigated)
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 3 books')
    await openFromCatalog(page, 'Book 002')

    // The criterion: the navigation recorded the view with the browser's now.
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(2)]: navigated.toISOString() })

    // Back, then Forward onto it.
    await page.clock.setFixedTime(forward)
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()
    await page.goForward()
    await expect(bookHeading(page, 'Book 002')).toBeVisible()
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(2)]: forward.toISOString() })

    // A reload.
    await page.clock.setFixedTime(reloaded)
    await page.reload()
    await expect(bookHeading(page, 'Book 002')).toBeVisible()
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(2)]: reloaded.toISOString() })

    // A window-focus refetch on the same page: the renamed title proves the refetch rendered.
    await page.clock.setFixedTime(at('13:15:00'))
    await editBook(page.request, server, bookId(2), { title: 'Book 002, revised' })
    await focusWindow(page)
    await expect(bookHeading(page, 'Book 002, revised')).toBeVisible()
    expect(await storedViews(page)).toEqual({ [bookId(2)]: reloaded.toISOString() })

    // A deleted Book's page.
    const deleted = await page.request.post(`${server.url}${DELETE_BOOK}`, {
      multipart: { intent: JSON.stringify({ bookId: bookId(3) }) },
    })
    expect(deleted.status()).toBe(200)
    await page.goto(`${server.url}/book/${bookId(3)}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found', exact: true })).toBeVisible()
    expect(await storedViews(page)).toEqual({ [bookId(2)]: reloaded.toISOString() })

    // A failed view.
    const bookOneView = (url: URL) => url.pathname === '/api/views/book' && url.searchParams.get('id') === bookId(1)
    await page.route(bookOneView, (route) => route.fulfill({ status: 500, body: '' }))
    await page.goto(`${server.url}/book/${bookId(1)}`)
    const tryAgain = page.getByRole('main').getByRole('button', { name: 'Try again', exact: true })
    await expect(tryAgain).toBeVisible()
    expect(await storedViews(page)).toEqual({ [bookId(2)]: reloaded.toISOString() })

    // Try again after the failed load: the same page key, so still nothing recorded.
    await page.unroute(bookOneView)
    await tryAgain.click()
    await expect(bookHeading(page, 'Book 001')).toBeVisible()
    expect(await storedViews(page)).toEqual({ [bookId(2)]: reloaded.toISOString() })
  })

  test('[P1] AC-2 Forward onto a Book deleted elsewhere records nothing: the cached copy shows while its refetch says the Book is gone', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(3) })
    const viewed = at('13:00:00')
    await page.clock.setFixedTime(viewed)
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 3 books')
    await openFromCatalog(page, 'Book 002')
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(2)]: viewed.toISOString() })
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()

    // Deleted elsewhere, then Forward onto its page: the cached copy may show first.
    const deleted = await page.request.post(`${server.url}${DELETE_BOOK}`, {
      multipart: { intent: JSON.stringify({ bookId: bookId(2) }) },
    })
    expect(deleted.status()).toBe(200)
    await page.clock.setFixedTime(at('13:05:00'))
    await page.goForward()
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found', exact: true })).toBeVisible()

    // The criterion: the view of the gone Book was neither added nor refreshed.
    expect(await storedViews(page)).toEqual({ [bookId(2)]: viewed.toISOString() })
  })

  test('[P1] AC-2 Forward onto a cached Book whose refetch fails records nothing: the cached copy shows, but the Book couldn’t load', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(3) })
    const viewed = at('13:00:00')
    await page.clock.setFixedTime(viewed)
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 3 books')
    await openFromCatalog(page, 'Book 002')
    await expect.poll(() => storedViews(page)).toEqual({ [bookId(2)]: viewed.toISOString() })
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()

    // Its view now fails; Forward shows the cached copy while the refetch fails.
    const bookTwoView = (url: URL) => url.pathname === '/api/views/book' && url.searchParams.get('id') === bookId(2)
    await page.route(bookTwoView, (route) => route.fulfill({ status: 500, body: '' }))
    const failed = page.waitForResponse((response) => bookTwoView(new URL(response.url())))
    await page.clock.setFixedTime(at('13:05:00'))
    await page.goForward()
    await expect(bookHeading(page, 'Book 002')).toBeVisible()
    expect((await failed).status()).toBe(500)

    // Then a Book that loads: its recorded view is the settle point for Book 002's decision.
    const later = at('13:10:00')
    await page.clock.setFixedTime(later)
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()
    await openFromCatalog(page, 'Book 001')
    await expect.poll(async () => (await storedViews(page))?.[bookId(1)]).toBe(later.toISOString())

    // The criterion: the failed load neither added nor refreshed Book 002's view.
    expect(await storedViews(page)).toEqual({ [bookId(2)]: viewed.toISOString(), [bookId(1)]: later.toISOString() })
  })

  test('[P1] AC-3 a 10:00 view stands behind another Book’s noon edit and a 13:00 view ahead of it: the merge compares instants', async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'home-views-ac3', { books: recentShelf(4) })
    try {
      await page.clock.setFixedTime(at('10:00:00'))
      await page.goto(`${server.url}/book/${bookId(1)}`)
      await expect(bookHeading(page, 'Book 001')).toBeVisible()
      await navLink(page, 'Home').click()
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

      // The criterion, after the 10:00 view: Book 001 first.
      await expect.poll(() => sliceTitles(page)).toEqual(['Book 001', 'Book 004', 'Book 003', 'Book 002'])

      // Book 002 edited at the server's noon: it stands ahead of the 10:00 view.
      await editBook(page.request, server, bookId(2), { publisher: 'Noon Press' })
      await focusWindow(page)
      await expect.poll(() => sliceTitles(page)).toEqual(['Book 002', 'Book 001', 'Book 004', 'Book 003'])

      // A 13:00 view of Book 001: ahead of the noon edit.
      await page.clock.setFixedTime(at('13:00:00'))
      await page.goto(`${server.url}/book/${bookId(1)}`)
      await expect(bookHeading(page, 'Book 001')).toBeVisible()
      await navLink(page, 'Home').click()
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
      await expect.poll(() => sliceTitles(page)).toEqual(['Book 001', 'Book 002', 'Book 004', 'Book 003'])
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-4 an agent’s get_book moves nothing on Home, while a view in the browser does', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    await page.goto(`${server.url}/book/${bookId(1)}`)
    await expect(bookHeading(page, 'Book 001')).toBeVisible()
    const read = await callTool(page.request, server, 'get_book', { bookId: bookId(2) })
    await navLink(page, 'Home').click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: Book 002, read by the agent, stays where the server puts it.
    await expect.poll(() => sliceTitles(page)).toEqual(['Book 001', 'Book 004', 'Book 003', 'Book 002'])

    expect(read.isError ?? false).toBe(false)
    expect(Object.keys((await storedViews(page)) ?? {})).toEqual([bookId(1)])
  })

  test('[P1] AC-5 one bad entry is ignored alone and an unknown id is pruned; a value that isn’t an object, storage that throws, and an empty or missing key give the server’s order with no error and no alert; a missing key or one with nothing to drop is never written; a Book added a moment ago keeps its view', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const viewedAt = '2026-10-28T12:00:00.000Z'
    await storeOnce(page, {
      [VIEWED_KEY]: JSON.stringify({ [bookId(1)]: viewedAt, [bookId(2)]: 'not a time', [bookId(99)]: viewedAt }),
    })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the good entry counts, the bad one alone is ignored (Book 002 keeps its place).
    await expect.poll(() => sliceTitles(page)).toEqual(['Book 001', 'Book 004', 'Book 003', 'Book 002'])

    // The unknown id is pruned from the key; the good entry stays.
    await expect.poll(async () => Object.keys((await storedViews(page)) ?? {})).not.toContain(bookId(99))
    expect(await storedViews(page)).toHaveProperty([bookId(1)], viewedAt)

    // A value that isn't an object: the server's order.
    const reloadWith = async (raw: string | null) => {
      await page.evaluate(
        ([key, value]) => {
          if (value === null) window.localStorage.removeItem(key)
          else window.localStorage.setItem(key, value)
        },
        [VIEWED_KEY, raw] as const,
      )
      await page.reload()
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    }
    for (const junk of ['not json', '"text"', '42', 'null', '[]']) {
      await reloadWith(junk)
      await expect.poll(() => sliceTitles(page), `stored ${junk}`).toEqual(SERVER_RUN_4)
    }

    // An empty key, and one with nothing to drop (spaced so a rewrite would show): never written.
    await reloadWith('{}')
    await expect.poll(() => sliceTitles(page)).toEqual(SERVER_RUN_4)
    expect(await stored(page, VIEWED_KEY)).toBe('{}')
    const nothingToDrop = `{ "${bookId(3)}" : "${viewedAt}" }`
    await reloadWith(nothingToDrop)
    await expect.poll(() => sliceTitles(page)).toEqual(['Book 003', 'Book 004', 'Book 002', 'Book 001'])
    expect(await stored(page, VIEWED_KEY)).toBe(nothingToDrop)

    // A missing key: never written.
    await reloadWith(null)
    await expect.poll(() => sliceTitles(page)).toEqual(SERVER_RUN_4)
    expect(await stored(page, VIEWED_KEY)).toBeNull()

    // Storage that throws on the key: a Book page and Home still work, with no error and no alert.
    const throwing = await page.context().newPage()
    const throwingErrors: string[] = []
    throwing.on('pageerror', (error) => throwingErrors.push(error.message))
    await throwing.addInitScript((key) => {
      const { getItem, setItem } = Storage.prototype
      Storage.prototype.getItem = function (this: Storage, name: string) {
        if (name === key) throw new DOMException('denied', 'SecurityError')
        return getItem.call(this, name)
      }
      Storage.prototype.setItem = function (this: Storage, name: string, value: string) {
        if (name === key) throw new DOMException('denied', 'SecurityError')
        return setItem.call(this, name, value)
      }
    }, VIEWED_KEY)
    await throwing.goto(`${server.url}/book/${bookId(1)}`)
    await expect(bookHeading(throwing, 'Book 001')).toBeVisible()
    await navLink(throwing, 'Home').click()
    await expect(slice(throwing)).toHaveAccessibleName('Bookcase slice, 1 row')
    await expect.poll(() => sliceTitles(throwing)).toEqual(SERVER_RUN_4)
    await expect(throwing.getByRole('alert')).toHaveText('')
    expect(throwingErrors).toEqual([])
    await throwing.close()

    // A Book added a moment ago, viewed, then Home's cached view (without it) shows first: its view stays.
    const added = await callTool(page.request, server, 'add_book', {
      title: 'Freshly Added',
      pages: '200',
      authors: 'New Author',
      language: 'English',
      publisher: 'Harper',
      type: 'paperback',
    })
    expect(added.isError ?? false).toBe(false)
    await navLink(page, 'Catalog').click()
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 5 books')
    // Held from here: Book detail reads the home view too (Set as Up next), which would refresh the cache.
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/api/views/home', async (route) => {
      await held
      await route.continue()
    })
    await openFromCatalog(page, 'Freshly Added')
    const freshId = new URL(page.url()).pathname.split('/').at(-1)!
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()
    await page.goBack()
    await expect(sliceSpines(page)).toHaveCount(4) // the cached view, fetched before the add
    expect(Object.keys((await storedViews(page)) ?? {})).toEqual([freshId])
    release()
    await expect(sliceSpines(page)).toHaveCount(5)
    await expect.poll(() => sliceTitles(page)).toEqual(['Freshly Added', ...SERVER_RUN_4])
    expect(Object.keys((await storedViews(page)) ?? {})).toEqual([freshId])
    await expect(page.getByRole('alert')).toHaveText('')
    expect(errors).toEqual([])
  })

  test('[P1] AC-6 recording a view sends no request, an export holds no view, and a second browser context sees none and orders the slice by the other touches alone', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    const viewedAt = new Date('2026-10-28T13:07:11.123Z')
    await page.clock.setFixedTime(viewedAt)
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 4 books')
    const sent: string[] = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      const viewRead = request.method() === 'GET' && url.pathname.startsWith('/api/views/')
      if (url.pathname.startsWith('/api/') && !viewRead) sent.push(`${request.method()} ${url.pathname}`)
    })
    await openFromCatalog(page, 'Book 001')

    // The criterion: the view is recorded, and nothing but view reads went to the server.
    await expect
      .poll(async () => ({ viewed: await storedViews(page), sent: [...sent] }))
      .toEqual({ viewed: { [bookId(1)]: viewedAt.toISOString() }, sent: [] })

    // An export holds no view.
    const archive = await exportOf(page, server)
    const texts = [...zipEntries(archive.buffer)].map(([name, data]) => `${name}\n${data.toString('utf8')}`)
    expect(texts.length).toBeGreaterThan(0)
    expect(texts.filter((text) => /recentlyViewed|13:07:11/i.test(text))).toEqual([])

    // This browser puts Book 001 first; a second context sees no view.
    await navLink(page, 'Home').click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    await expect.poll(() => sliceTitles(page)).toEqual(['Book 001', 'Book 004', 'Book 003', 'Book 002'])
    const other = await browser.newContext()
    try {
      const second = await other.newPage()
      await second.goto(server.url)
      await expect(slice(second)).toHaveAccessibleName('Bookcase slice, 1 row')
      await expect.poll(() => sliceTitles(second)).toEqual(SERVER_RUN_4)
      expect(await stored(second, VIEWED_KEY)).toBeNull()
    } finally {
      await other.close()
    }
  })

  test('[P1] AC-7 Flow 17 with Monday’s view of Refactoring: Atomic Habits, DDIA, A Philosophy of Software Design, Thinking in Systems, Refactoring on row 1; Set as Up next on Philosophy puts it second with focus on its spine, Catalog stays by Author, and a fresh context moves only Refactoring', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer({ ...FLOW_17 })
    const mondayEvening = new Date('2026-10-26T20:00:00+01:00')
    await storeOnce(page, { [VIEWED_KEY]: JSON.stringify({ [bookId(3)]: mondayEvening.toISOString() }) })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: Refactoring, viewed Monday evening, after Tuesday's agent touches, on row 1.
    await expect.poll(() => sliceRows(page)).toEqual([FLOW_17_VIEWED_RUN])

    const philosophy = 'A Philosophy of Software Design'
    await sliceSpine(page, philosophy).click()
    await popover(page, philosophy).getByRole('button', { name: 'Set as Up next', exact: true }).click()
    await expect.poll(() => sliceTitles(page)).toEqual(FLOW_17_UP_NEXT_RUN)
    await expect(sliceSpine(page, philosophy)).toBeFocused()

    await navLink(page, 'Catalog').click()
    await expect
      .poll(async () => (await spineOrder(bookcase(page))).map((name) => (name ?? '').split(' by ')[0]))
      .toEqual(FLOW_17_BY_AUTHOR)

    const other = await browser.newContext()
    try {
      const fresh = await other.newPage()
      await fresh.setViewportSize({ width: 1280, height: 900 })
      await fresh.goto(server.url)
      await expect(slice(fresh)).toHaveAccessibleName('Bookcase slice, 1 row')
      await expect.poll(() => sliceTitles(fresh)).toEqual(FLOW_17_UP_NEXT_ELSEWHERE)
    } finally {
      await other.close()
    }
  })

  test('[P2] AC-8 Home counts a stored view without writing the key, so the storage-key leaves’ before-and-after reads hold', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    // Spaced, so any rewrite (even of the same entries) would change the bytes.
    const raw = `{ "${bookId(2)}" : "2026-10-28T12:00:00.000Z" }`
    await storeOnce(page, { [VIEWED_KEY]: raw })
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 4 books')
    const before = await storageKeys(page)
    await navLink(page, 'Home').click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the view counts on Home, and the stored keys and the key's bytes are as before.
    await expect
      .poll(async () => ({
        run: await sliceTitles(page),
        keys: await storageKeys(page),
        raw: await stored(page, VIEWED_KEY),
      }))
      .toEqual({ run: ['Book 002', 'Book 004', 'Book 003', 'Book 001'], keys: before, raw })
  })
})

test.describe('Story 18.3 Viewing a Book counts as use, in this browser (automate)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P1] AC-5 a failed home refetch prunes nothing: a Book added and viewed a moment ago keeps its view while Home shows the cached view without it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(SERVER_RUN_4)
    const added = await callTool(page.request, server, 'add_book', {
      title: 'Freshly Added',
      pages: '200',
      authors: 'New Author',
      language: 'English',
      publisher: 'Harper',
      type: 'paperback',
    })
    expect(added.isError ?? false).toBe(false)

    // From here the home view fails (Book detail reads it too), so Home keeps the copy from before the add.
    await page.route('**/api/views/home', (route) => route.fulfill({ status: 503, body: '' }))
    await navLink(page, 'Catalog').click()
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 5 books')
    await openFromCatalog(page, 'Freshly Added')
    const freshId = new URL(page.url()).pathname.split('/').at(-1)!
    await expect.poll(async () => Object.keys((await storedViews(page)) ?? {})).toEqual([freshId])
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()
    const homeFailed = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/views/home')
    await page.goBack()
    expect((await homeFailed).status()).toBe(503)
    await expect(sliceSpines(page)).toHaveCount(4) // the cached view, without the new Book

    // Then a refetch that succeeds: a prune on the failed one would have dropped the id already.
    await page.unroute('**/api/views/home')
    await focusWindow(page)
    await expect(sliceSpines(page)).toHaveCount(5)
    await expect.poll(() => sliceTitles(page)).toEqual(['Freshly Added', ...SERVER_RUN_4])

    // The criterion: the new Book's view survived the failed refetch.
    expect(Object.keys((await storedViews(page)) ?? {})).toEqual([freshId])
  })

  test('[P2] AC-1 a view of the Main book, then of Up next, moves nothing: the head keeps its places, though both views are stored', async ({
    page,
    seededServer,
  }) => {
    const books = recentShelf(5)
    Object.assign(books[0], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(1), upNextBookId: bookId(2), books })
    const run = runAfter(5, ['Book 001', 'Book 002'])
    await page.goto(server.url)
    await expect.poll(() => sliceTitles(page)).toEqual(run)

    // Main viewed first, Up next later: a merge that reached the head would put Up next first.
    await page.clock.setFixedTime(at('13:00:00'))
    await navLink(page, 'Catalog').click()
    await openFromCatalog(page, 'Book 001')
    await page.goBack()
    await expect(bookcase(page)).toBeVisible()
    await page.clock.setFixedTime(at('13:05:00'))
    await openFromCatalog(page, 'Book 002')
    await expect
      .poll(() => storedViews(page))
      .toEqual({ [bookId(1)]: at('13:00:00').toISOString(), [bookId(2)]: at('13:05:00').toISOString() })
    await navLink(page, 'Home').click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')

    // The criterion: the run is the server's, the head in its places.
    await expect.poll(() => sliceTitles(page)).toEqual(run)
  })

  test('[P2] AC-5 Home never writes a missing key, an empty one or one with nothing to drop: no setItem on the key at all', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: recentShelf(4) })
    await page.addInitScript((key) => {
      const writes: string[] = []
      ;(window as unknown as { viewedWrites: string[] }).viewedWrites = writes
      const { setItem, removeItem } = Storage.prototype
      Storage.prototype.setItem = function (this: Storage, name: string, value: string) {
        if (name === key) writes.push(`set ${value}`)
        return setItem.call(this, name, value)
      }
      Storage.prototype.removeItem = function (this: Storage, name: string) {
        if (name === key) writes.push('remove')
        return removeItem.call(this, name)
      }
    }, VIEWED_KEY)
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 4 books')

    const cases: [string | null, string[]][] = [
      [null, SERVER_RUN_4],
      ['{}', SERVER_RUN_4],
      [`{ "${bookId(3)}" : "2026-10-28T12:00:00.000Z" }`, ['Book 003', 'Book 004', 'Book 002', 'Book 001']],
    ]
    for (const [raw, run] of cases) {
      await page.evaluate(
        ([key, value]) => {
          if (value === null) window.localStorage.removeItem(key)
          else window.localStorage.setItem(key, value)
        },
        [VIEWED_KEY, raw] as const,
      )
      // A fresh document (its write log empty), then Home from its first fetch.
      await page.reload()
      await expect(bookcase(page)).toBeVisible()
      await navLink(page, 'Home').click()
      await expect.poll(() => sliceTitles(page), `stored ${raw}`).toEqual(run)
      // A click flushes the render's passive effects (the prune) before React handles it.
      await navLink(page, 'Catalog').click()
      await expect(bookcase(page)).toBeVisible()

      // The criterion: no write to the key, and its bytes as stored.
      expect(await page.evaluate(() => (window as unknown as { viewedWrites: string[] }).viewedWrites)).toEqual([])
      expect(await stored(page, VIEWED_KEY)).toBe(raw)
    }
  })

  test('[P2] AC-6 Catalog’s order is unchanged by a view recorded in this browser', async ({ page, seededServer }) => {
    const server = await seededServer({ books: recentShelf(4) })
    await page.goto(`${server.url}/catalog`)
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 4 books')
    const before = await spineOrder(bookcase(page))
    const last = (before.at(-1) ?? '').split(' by ')[0]

    await openFromCatalog(page, last)
    await expect.poll(async () => Object.keys((await storedViews(page)) ?? {})).toHaveLength(1)
    await page.goBack()
    await expect(bookcase(page)).toHaveAccessibleName('Bookcase, 4 books')

    // The criterion: the viewed Book stays where Catalog's sort puts it.
    expect(await spineOrder(bookcase(page))).toEqual(before)
  })
})

/**
 * Flow 17's slice on Tuesday with Monday evening's view of Refactoring
 * (UX-DR121): the head, Tuesday's agent touches (Philosophy added at 21:30,
 * the Card note at 21:00), then Refactoring, then the rest as in FLOW_17_RUN.
 */
const FLOW_17_VIEWED_RUN = [
  'Atomic Habits',
  'Designing Data-Intensive Applications',
  'A Philosophy of Software Design',
  'Thinking in Systems',
  'Refactoring', // viewed Monday 26 Oct, 20:00
  'The Pragmatic Programmer',
  'Clean Code',
  'Sapiens',
]

/** After Set as Up next on Philosophy: DDIA goes back by its January add, last. */
const FLOW_17_UP_NEXT_RUN = [
  'Atomic Habits',
  'A Philosophy of Software Design',
  'Thinking in Systems',
  'Refactoring',
  'The Pragmatic Programmer',
  'Clean Code',
  'Sapiens',
  'Designing Data-Intensive Applications',
]

/** The same in a fresh browser context: only Refactoring moves, back to its 15 September pause. */
const FLOW_17_UP_NEXT_ELSEWHERE = [
  'Atomic Habits',
  'A Philosophy of Software Design',
  'Thinking in Systems',
  'The Pragmatic Programmer',
  'Clean Code',
  'Refactoring',
  'Sapiens',
  'Designing Data-Intensive Applications',
]

// Epic 18 retro item 119 (E18-V2): HomeSlice reads `bookvie.recentlyViewed` on
// every render, so a view recorded in another tab counts on Home's next render
// without a reload. Every other view leaf navigates in one tab, so a HomeSlice
// that read the key once per mount would pass them all.
test.describe('Epic 18 retro item 119 Another tab’s view counts on a mounted Home (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  // This pins behavior Story 18.3 already ships; it fails with HomeSlice reading
  // the key once per mount (probe recorded in
  // spec-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md, AC-3).
  test('[P1] AC-1 a view recorded in another tab of the same browser moves its Book right after the head on a Home that stays mounted, once that Home’s window gets focus', async ({
    page,
  }) => {
    // Main: Book 001; the rest by when each was added, newest first (Book 005 … Book 002).
    const books = recentShelf(5)
    Object.assign(books[0], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await serverAtFakeToday(page, 'home-views-other-tab', { mainBookId: bookId(1), books })
    try {
      await page.clock.setFixedTime(at('13:00:00')) // after the server's noon (AR84)
      await page.goto(server.url)
      await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
      const before = runAfter(5, ['Book 001'])
      await expect.poll(() => sliceTitles(page)).toEqual(before) // Book 002 is last
      const homeUrl = page.url()
      let navigations = 0
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations += 1
      })

      // Another tab of the same browser opens Book 002.
      const other = await page.context().newPage()
      try {
        // page.clock is the browser context's, so page A moves to 13:05 too: still the fake day, after every touch.
        await other.clock.setFixedTime(at('13:05:00'))
        await other.goto(`${server.url}/book/${bookId(2)}`)
        await expect(bookHeading(other, 'Book 002')).toBeVisible()
        await expect.poll(() => storedViews(other)).toEqual({ [bookId(2)]: at('13:05:00').toISOString() })
      } finally {
        await other.close()
      }

      // Back in the first tab, which was never reloaded: its window gets focus.
      await focusWindow(page)

      // The criterion: the Book viewed in the other tab stands right after the head.
      await expect
        .poll(() => sliceTitles(page))
        .toEqual(['Book 001', 'Book 002', ...before.filter((title) => title !== 'Book 001' && title !== 'Book 002')])

      expect(page.url()).toBe(homeUrl)
      expect(navigations).toBe(0)
    } finally {
      await stopAndRemove(server)
    }
  })
})
