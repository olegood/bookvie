// Shared by the Epic 19 specs (Story 19.1): Flow 18's Books and sequences, the
// Sequences page's cards, the open sequence's list and its Add a Book pane,
// the sequence dialogs, what `library.json` holds, and three measures: a row's
// drag handle, the drop line as painted, and the frame around an element.
//
// Sequences are seeded with `sequences: [{ id, name, bookIds }]`. Until the
// backend's `Library` has the field, `tests.builder` leaves them out.

import type { Locator, Page } from '@playwright/test'
import { finished } from './bookcase.ts'
import { main } from './catalog-filter.ts'
import type { Server } from './fixtures.ts'
import { storedLibrary } from './home.ts'
import { bookId } from './library.ts'

/** A stable v4-shaped id for the n-th seeded sequence. */
export function sequenceId(n: number): string {
  return `5e900000-0000-4000-8000-${String(n).padStart(12, '0')}`
}

export const LEARN_RUST = sequenceId(1)
export const LEADERSHIP = sequenceId(2)
export const SQL_REFRESHER = sequenceId(3)

/** The `sequences` view, as a route to hold, fail or rewrite. */
export const SEQUENCES_VIEW = '**/api/views/sequences'

const MAIN_READING = { startDate: '2026-10-01', currentPage: 160 }
const PAUSED_READING = { startDate: '2026-09-01', currentPage: 90, pausedAt: '2026-10-05' }

// Learn Rust: 1,900 pages, 680 of them finished.
export const GROUND = {
  id: bookId(1),
  title: 'Rust from the Ground Up',
  authors: ['M. Okafor'],
  pages: 300,
  readings: finished(300),
}
export const OWNERSHIP = {
  id: bookId(2),
  title: 'Ownership by Example',
  authors: ['Lena Brandt'],
  pages: 380,
  readings: finished(380),
}
/** Never started here; `ASYNC_MAIN` is the same Book at p.160. */
export const ASYNC = { id: bookId(3), title: 'Async Rust in Practice', authors: ['T. Varga'], pages: 400 }
export const ASYNC_MAIN = { ...ASYNC, readings: [MAIN_READING] }
export const HOOD = { id: bookId(4), title: 'Rust Under the Hood', authors: ['M. Okafor'], pages: 220 }
export const SERVICES = { id: bookId(5), title: 'Building Services in Rust', authors: ['Ines Carvalho'], pages: 600 }
// Leadership: 1,200 pages, 330 of them read while Hard Conversations is at p.90.
export const TEAMS = {
  id: bookId(6),
  title: 'Leading Small Teams',
  authors: ['R. Haas'],
  pages: 240,
  readings: finished(240),
}
/** Paused at p.90 here; `HARD_MAIN` is the same Book as the Main book. */
export const HARD = {
  id: bookId(7),
  title: 'Hard Conversations',
  authors: ['P. Lindqvist'],
  pages: 310,
  readings: [PAUSED_READING],
}
export const HARD_MAIN = { ...HARD, readings: [{ startDate: '2026-09-01', currentPage: 90 }] }
export const STRATEGY = { id: bookId(8), title: 'Strategy in Plain Words', authors: ['J. Moreau'], pages: 350 }
export const MANAGERS = { id: bookId(9), title: 'Systems for Managers', authors: ['A. Winter'], pages: 300 }
// SQL refresher: three finished Books, 860 pages.
const SQL_BOOKS = [
  { id: bookId(10), title: 'SQL by Example', authors: ['D. Reyes'], pages: 320, readings: finished(320) },
  { id: bookId(11), title: 'Query Plans Explained', authors: ['K. Sato'], pages: 290, readings: finished(290) },
  { id: bookId(12), title: 'Data Modeling Basics', authors: ['L. Novak'], pages: 250, readings: finished(250) },
]
/** In no sequence. */
export const PROGRAMMING = {
  id: bookId(13),
  title: 'Systems Programming Basics',
  authors: ['N. Petrov'],
  pages: 310,
}

type Sequence = { id: string; name: string; bookIds: string[] }

export function sequence(id: string, name: string, books: { id: string }[]): Sequence {
  return { id, name, bookIds: books.map((book) => book.id) }
}

/** Learn Rust's five Books in order, and their titles. */
const RUST_BOOKS = [GROUND, OWNERSHIP, ASYNC_MAIN, HOOD, SERVICES]
export const RUST_TITLES = RUST_BOOKS.map((book) => book.title)

export const LEARN_RUST_SEQUENCE = sequence(LEARN_RUST, 'Learn Rust', RUST_BOOKS)
export const LEADERSHIP_SEQUENCE = sequence(LEADERSHIP, 'Leadership', [TEAMS, HARD, STRATEGY, MANAGERS])
export const SQL_SEQUENCE = sequence(SQL_REFRESHER, 'SQL refresher', SQL_BOOKS)

/** Every Book above: Async Rust is the Main book at p.160, Hard Conversations waits at p.90. */
export const SHELF = {
  mainBookId: ASYNC.id,
  books: [...RUST_BOOKS, TEAMS, HARD, STRATEGY, MANAGERS, ...SQL_BOOKS, PROGRAMMING],
}

/** SHELF with Learn Rust, Leadership and SQL refresher, created in that order. */
export const THREE_SEQUENCES = { ...SHELF, sequences: [LEARN_RUST_SEQUENCE, LEADERSHIP_SEQUENCE, SQL_SEQUENCE] }

/** Flow 18's precondition: Hard Conversations is Main, nothing is Up next, only Leadership exists. */
export const FLOW_18 = {
  mainBookId: HARD.id,
  books: [GROUND, OWNERSHIP, ASYNC, HOOD, SERVICES, TEAMS, HARD_MAIN, STRATEGY, MANAGERS, PROGRAMMING],
  sequences: [LEADERSHIP_SEQUENCE],
}

/** The stored sequences as `[name, Book ids]`, in stored order; `[]` while the file has none. */
export function storedSequences(server: Server): [string, string[]][] {
  const { sequences = [] } = storedLibrary(server) as { sequences?: Sequence[] }
  return sequences.map(({ name, bookIds }) => [name, bookIds])
}

export function sequenceUrl(server: Server, id: string): string {
  return `${server.url}/sequences/${id}`
}

/** A button in `main` by its exact accessible name. */
export function mainButton(page: Page, name: string): Locator {
  return main(page).getByRole('button', { name, exact: true })
}

/** The card's name link on the Sequences page: the `h2`'s. */
export function cardLink(page: Page, name: string): Locator {
  return main(page).getByRole('heading', { level: 2, name, exact: true }).getByRole('link')
}

/**
 * A sequence's whole card: the outermost element inside `main` that holds the
 * card's `h2` and no other. With one card on the page it can take in the
 * `h1`'s line too.
 */
export function sequenceCard(page: Page, name: string): Locator {
  return main(page)
    .getByRole('heading', { level: 2, name, exact: true })
    .locator('xpath=ancestor::*[ancestor::main][count(.//h2)=1][last()]')
}

/** Opens a card's "⋯" and presses one of its items. */
export async function chooseCardAction(page: Page, name: string, item: 'Rename' | 'Remove sequence'): Promise<void> {
  await mainButton(page, `More actions for ${name}`).click()
  await page.getByRole('menuitem', { name: item, exact: true }).click()
}

/** The open sequence's Books: the `ol` "Books in *name*". */
export function bookList(page: Page, name = 'Learn Rust'): Locator {
  return main(page).getByRole('list', { name: `Books in ${name}`, exact: true })
}

/** The list's title links, in order; assert with `toHaveText([...])`, which retries. */
export function listTitles(page: Page, name?: string): Locator {
  return bookList(page, name).getByRole('link')
}

/** One Book's row in the open sequence's list. */
export function bookRow(page: Page, title: string, name?: string): Locator {
  return bookList(page, name)
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: title, exact: true }) })
}

/** The "Add a Book" section pane. */
export function addPane(page: Page): Locator {
  return main(page).getByRole('region', { name: 'Add a Book', exact: true })
}

/** A sequence dialog by its exact name: "New sequence", "Rename sequence", "Add *X* to a sequence" …. */
export function sequenceDialog(page: Page, name: string): Locator {
  return page.getByRole('dialog', { name, exact: true })
}

export function nameField(dialog: Locator): Locator {
  return dialog.getByRole('textbox', { name: 'Name', exact: true })
}

/** The Confirm dialog for removing a sequence. */
export function removeDialog(page: Page, name: string): Locator {
  return page.getByRole('alertdialog', { name: `Remove ${name}?`, exact: true })
}

export type Handle = { x: number; y: number; width: number; hidden: boolean; tabStop: boolean }

/**
 * A row's drag handle: the outermost element in it with the grab cursor. Its
 * center in viewport pixels, its width, whether it is `aria-hidden` (itself or
 * through an ancestor) and whether it or anything in it is a Tab stop. Throws
 * when the row has no such element.
 */
export function dragHandle(row: Locator): Promise<Handle> {
  return row.evaluate((element) => {
    const grabs = (node: Element) => getComputedStyle(node).cursor === 'grab'
    const handle = Array.from(element.querySelectorAll('*')).find(grabs)
    if (handle === undefined) throw new Error('dragHandle: nothing in the row has the grab cursor')
    const box = handle.getBoundingClientRect()
    const inside = [handle, ...Array.from(handle.querySelectorAll('*'))] as HTMLElement[]
    return {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      width: box.width,
      hidden: handle.closest('[aria-hidden="true"]') !== null,
      tabStop: inside.some((node) => node.tabIndex >= 0),
    }
  })
}

/**
 * Presses the row's handle and moves the mouse to `y`, in steps, without
 * letting go: `page.mouse.up()` drops and Escape cancels. `x` is the handle's
 * unless given.
 */
export async function dragTo(page: Page, row: Locator, y: number, x?: number): Promise<void> {
  const handle = await dragHandle(row)
  await page.mouse.move(handle.x, handle.y)
  await page.mouse.down()
  await page.mouse.move(handle.x, handle.y + (y > handle.y ? 8 : -8), { steps: 2 })
  await page.mouse.move(x ?? handle.x, y, { steps: 8 })
}

/** A y just inside the top edge of `row`: a drop there lands before it. */
export async function beforeRow(row: Locator): Promise<number> {
  const box = await row.boundingBox()
  if (box === null) throw new Error('beforeRow: the row is not rendered')
  return box.y + 4
}

export type PaintedLine = { top: number; height: number; left: number; right: number }

/**
 * Every horizontal line painted in `rgb` across `list`, read from a screenshot
 * so it holds however the line is drawn: each run of pixel rows whose pixels
 * are `rgb` over the list's width less 16px at each end (its rounded corners).
 * `top` is measured from the list's top edge, `left` and `right` are how far
 * the color stops short of the list's sides; all in CSS pixels.
 */
export async function linesAcross(list: Locator, rgb: string): Promise<PaintedLine[]> {
  const bounds = await list.boundingBox()
  if (bounds === null) throw new Error('linesAcross: the list is not rendered')
  const x = Math.floor(bounds.x)
  const y = Math.floor(bounds.y) - 4
  const clip = { x, y, width: Math.ceil(bounds.x + bounds.width) - x, height: Math.ceil(bounds.height) + 8 }
  const png = (await list.page().screenshot({ clip, scale: 'css' })).toString('base64')
  return list.evaluate(
    async (_, { png, rgb }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const { data } = context.getImageData(0, 0, image.width, image.height)
      const [r, g, b] = rgb.match(/\d+/g)!.map(Number)
      const painted = (px: number, py: number) => {
        const at = (py * image.width + px) * 4
        return Math.abs(data[at] - r) <= 2 && Math.abs(data[at + 1] - g) <= 2 && Math.abs(data[at + 2] - b) <= 2
      }
      const lines: { top: number; height: number; left: number; right: number }[] = []
      for (let py = 0; py < image.height; py += 1) {
        let across = true
        for (let px = 16; px < image.width - 16 && across; px += 1) across = painted(px, py)
        if (!across) continue
        const last = lines.at(-1)
        if (last !== undefined && last.top + last.height === py - 4) {
          last.height += 1
          continue
        }
        let left = 16
        while (left > 0 && painted(left - 1, py)) left -= 1
        let right = 16
        while (right > 0 && painted(image.width - right, py)) right -= 1
        lines.push({ top: py - 4, height: 1, left, right })
      }
      return lines
    },
    { png, rgb },
  )
}

export type Frame = {
  background: string
  borderColor: string
  radius: string
  padding: string
  x: number
  y: number
  width: number
  height: number
}

/** The nearest ancestor of `element` with a border on all sides and rounded corners: the card it is in. */
export function frameOf(element: Locator): Promise<Frame> {
  return element.evaluate((node) => {
    for (let at = node.parentElement; at !== null; at = at.parentElement) {
      const style = getComputedStyle(at)
      const bordered = [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth]
      if (bordered.every((width) => parseFloat(width) > 0) && parseFloat(style.borderTopLeftRadius) > 0) {
        const { x, y, width, height } = at.getBoundingClientRect()
        return {
          background: style.backgroundColor,
          borderColor: style.borderTopColor,
          radius: style.borderTopLeftRadius,
          padding: style.padding,
          x,
          y,
          width,
          height,
        }
      }
    }
    throw new Error('frameOf: no bordered, rounded ancestor')
  })
}
