// Shared by the Epic 3 specs (Home, the Start dialog, and later the page field
// and the finish): the seeded Books, a library with a Main book, the Main book
// card, and servers started with `--fake-today` (TC-2, AD-20).

import { readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import type { Locator, Page } from '@playwright/test'
import { expect, type Server, startSeededServer, test } from './fixtures.ts'
import { bookId } from './library.ts'
import { stored } from './sort-direction.ts'

export const FAKE_TODAY = '2026-10-28' // a Wednesday
export const FAKE_NOW = new Date('2026-10-28T10:00:00+01:00') // CET: DST ended on 25 October
/** What the server's fake clock calls "now": local noon on the fake today (`FakeClock`). */
export const SERVER_NOW = new Date('2026-10-28T12:00:00+01:00')

export const LEFT_HAND_ID = '3b8f2c1a-5d4e-4f6a-9b7c-1e2d3c4b5a69'
export const DUNE_ID = '6f1c1d2e-9a4b-4c3d-8e5f-0a1b2c3d4e5f'
export const LEFT_HAND = {
  id: LEFT_HAND_ID,
  title: 'The Left Hand of Darkness',
  authors: ['Ursula K. Le Guin'],
  pages: 330,
}
export const DUNE = { id: DUNE_ID, title: 'Dune', authors: ['Frank Herbert'], pages: 412 }

/** A library whose Main book is The Left Hand of Darkness at `page`, plus `others`. */
export function mainAt(page: number, { others = [] as object[], book = {}, reading = {} } = {}) {
  return {
    mainBookId: LEFT_HAND_ID,
    books: [{ ...LEFT_HAND, ...book, readings: [{ currentPage: page, ...reading }] }, ...others],
  }
}

/** The Main book card, with or without a Main book. */
export function mainBookCard(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Main book', exact: true })
}

/** The Start dialog, by its heading: "Start *X*?" or "Resume *X*?". */
export function startDialog(page: Page, heading: string): Locator {
  return page.getByRole('dialog', { name: heading, exact: true })
}

/** Home's Up next pane in the side column: a `region` named by its section label. */
export function upNextPane(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Up next', exact: true })
}

/** Home's Waiting for you pane in the side column: a `region` named by its heading "Waiting for you (N)". */
export function waitingPane(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: /^Waiting for you \(\d+\)$/ })
}

/** The pane's heading with its count, exactly. */
export function waitingHeading(page: Page, count: number): Locator {
  return page.getByRole('main').getByRole('heading', { name: `Waiting for you (${count})`, exact: true })
}

/**
 * The rows' title links in the pane, in order: each row's one link. Assert with
 * `await expect(rowLinks(pane)).toHaveText([...])`, which retries until Home has
 * rendered the rows (Epic 5 retro item 51: a one-shot read could run first and get []).
 */
export function rowLinks(pane: Locator): Locator {
  return pane.getByRole('link')
}

/** The computed `font-family`, to tell the serif book-title face (`ui-serif…`) apart. */
export function fontFamily(locator: Locator): Promise<string> {
  return locator.evaluate((element) => getComputedStyle(element).fontFamily)
}

/** The rendered size of an element, rounded to whole pixels. */
export async function sizeOf(locator: Locator): Promise<{ width: number; height: number }> {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('not rendered')
  return { width: Math.round(box.width), height: Math.round(box.height) }
}

/**
 * The re-entry line's facts, in order (Story 3.4): the children of the element
 * holding "Last updated …". The dots between them are drawn by CSS, not text.
 */
export function reentryFacts(page: Page): Locator {
  return mainBookCard(page)
    .getByText(/^Last updated /)
    .locator('xpath=..')
    .locator(':scope > *')
}

/**
 * The same facts, reached through the "Last export" fact, which is always in
 * the line: for a Reading without `lastProgressUpdate`.
 */
export function reentryFactsByExport(page: Page): Locator {
  return mainBookCard(page)
    .getByText(/^(Last export: .+|No export yet)$/)
    .locator('xpath=..')
    .locator(':scope > *')
}

/** Starts a seeded server with `--fake-today` and fixes the browser clock to the same day. */
export async function serverAtFakeToday(
  page: Page,
  name: string,
  partial: Record<string, unknown>,
  files: Record<string, string | Buffer> = {},
): Promise<Server> {
  await page.clock.setFixedTime(FAKE_NOW)
  return startSeededServer(test.info(), name, partial, files, { fakeToday: FAKE_TODAY })
}

export async function stopAndRemove(server: Server): Promise<void> {
  expect(await server.stop()).toBe('')
  rmSync(server.dataDir, { recursive: true, force: true })
}

type StoredReading = Record<string, unknown> & { id: string }
type StoredBook = Record<string, unknown> & { id: string; readings: StoredReading[] }
export type StoredLibrary = Record<string, unknown> & { mainBookId: string | null; books: StoredBook[] }

/** `library.json` as the server last committed it. */
export function storedLibrary(server: Server): StoredLibrary {
  return JSON.parse(readFileSync(path.join(server.dataDir, 'library.json'), 'utf8')) as StoredLibrary
}

/** One Book of `library.json`, by id. */
export function storedBook(server: Server, id: string): StoredBook {
  const book = storedLibrary(server).books.find((candidate) => candidate.id === id)
  if (book === undefined) throw new Error(`no Book ${id} in ${server.dataDir}/library.json`)
  return book
}

/** `library.json`'s bytes, to prove that nothing changed. */
export function libraryBytes(server: Server): string {
  return readFileSync(path.join(server.dataDir, 'library.json'), 'utf8')
}

/** Home's bookcase slice list, "Bookcase slice, N rows". */
export function slice(page: Page): Locator {
  return page.getByRole('main').getByRole('list', { name: /^Bookcase slice, \d+ rows?$/ })
}

export function sliceSpines(page: Page): Locator {
  return slice(page).getByRole('button')
}

export function sliceSpine(page: Page, title: string): Locator {
  return slice(page).getByRole('button', { name: new RegExp(`^${title} by `) })
}

/** The slice's spine titles grouped into rows as displayed (same bottom edge = one plank). */
export async function sliceRows(page: Page): Promise<string[][]> {
  const spines = await sliceSpines(page).evaluateAll((elements) =>
    elements.map((element) => ({
      title: (element.getAttribute('aria-label') ?? '').split(' by ')[0],
      bottom: Math.round(element.getBoundingClientRect().bottom),
    })),
  )
  const rows: string[][] = []
  spines.forEach((spine, index) => {
    if (index === 0 || spine.bottom !== spines[index - 1].bottom) rows.push([])
    rows.at(-1)!.push(spine.title)
  })
  return rows
}

/** How many spines fit on one plank of the slice at the current width. */
export async function rowCapacity(page: Page): Promise<number> {
  return slice(page).evaluate((list) => {
    const style = getComputedStyle(list)
    const width = list.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const [first, second] = Array.from(list.querySelectorAll('button')).map((b) => b.getBoundingClientRect())
    const gap = second.left - first.right
    return Math.floor((width + gap) / (first.width + gap))
  })
}

/**
 * Story 18.1's oracle (AR81, UX-DR115): pack the run (the head, then every
 * other Book newest touch first) into rows of `k` and keep the first 3.
 */
export function packRun(run: string[], k: number): string[][] {
  const rows: string[][] = []
  for (let start = 0; start < run.length && rows.length < 3; start += k) rows.push(run.slice(start, start + k))
  return rows
}

// Story 18.1's recency seed and reading, shared with Story 18.2 (moved from home-recency.spec.ts).

/**
 * `count` Books, "Book 001" … by one author, each added a minute after the
 * one before (from 2 January 2026, 09:01 UTC) and touched in no other way, so
 * with no head the run is Book `count` down to Book 001: the reverse of
 * Catalog's order.
 */
export function recentShelf(count: number) {
  return Array.from({ length: count }, (_, n) => ({
    id: bookId(n + 1),
    title: `Book ${String(n + 1).padStart(3, '0')}`,
    authors: ['Author'],
    pages: 300,
    createdAt: new Date(Date.UTC(2026, 0, 2, 9, n + 1)).toISOString(),
  }))
}

/** recentShelf's titles in run order after `head`. */
export function runAfter(count: number, head: string[]): string[] {
  const titles = recentShelf(count)
    .map((book) => book.title)
    .reverse()
  return [...head, ...titles.filter((title) => !head.includes(title))]
}

/** The slice's spine titles in display order. */
export async function sliceTitles(page: Page): Promise<string[]> {
  return (await sliceRows(page)).flat()
}

// Story 18.3's stored views, shared with Story 18.2's Book-detail leaves (moved from home-views.spec.ts).

/** lib/recentlyViewed's localStorage key (AR83). */
export const VIEWED_KEY = 'bookvie.recentlyViewed'

/** What `bookvie.recentlyViewed` holds, parsed; `null` when the key is absent. */
export async function storedViews(page: Page): Promise<Record<string, string> | null> {
  const raw = await stored(page, VIEWED_KEY)
  return raw === null ? null : (JSON.parse(raw) as Record<string, string>)
}

/**
 * Waits until Book detail has recorded its view, then removes every stored
 * view, so Home places the Book by its server touch alone (Epic 18 retro item 119).
 */
export async function forgetViews(page: Page): Promise<void> {
  await expect.poll(() => stored(page, VIEWED_KEY), 'a recorded view').not.toBeNull()
  await page.evaluate((key) => window.localStorage.removeItem(key), VIEWED_KEY)
}

// Flow 17, shared by Stories 18.1 and 18.3 (moved from home-recency.spec.ts).

/**
 * Flow 17 (EXPERIENCE.md → Key Flows), seeded without Monday's view of
 * Refactoring (that's Story 18.3), on 28 October 2026: Atomic Habits is Main,
 * DDIA Up next; an agent's Card note on Thinking in Systems (finished in
 * September) on the 27th at 21:00, then A Philosophy of Software Design added
 * at 21:30; Refactoring paused on 15 September; three more Books touched in
 * between, so Refactoring isn't on the run's edge.
 */
export const FLOW_17 = {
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
export const FLOW_17_RUN = [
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
export const FLOW_17_BY_AUTHOR = [
  'The Pragmatic Programmer', // Andrew Hunt
  'Thinking in Systems', // Donella H. Meadows
  'Atomic Habits', // James Clear
  'A Philosophy of Software Design', // John Ousterhout
  'Refactoring', // Martin Fowler
  'Designing Data-Intensive Applications', // Martin Kleppmann
  'Clean Code', // Robert C. Martin
  'Sapiens', // Yuval Noah Harari
]
