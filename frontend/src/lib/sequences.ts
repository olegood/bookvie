// The words and the order arithmetic of sequences (EXPERIENCE.md → Sequences),
// from what the server sends (AD-23): it counts the pages and the finished
// Books and picks the next Book; nothing here adds up or decides those again.

import type { MovedFrom, SequenceBook, SequenceView, ShelfBook } from '../api/index.ts'
import { authorPart, matchesTitle, sortBooks } from './catalog.ts'
import { gaugePageLine } from './gauge.ts'
import { popoverStart, type StartAction } from './startReading.ts'
import { formatCount } from './stats.ts'

const books = (count: number) => `${formatCount(count)} ${count === 1 ? 'Book' : 'Books'}`
const pages = (count: number) => `${formatCount(count)} ${count === 1 ? 'page' : 'pages'}`

type Progress = Pick<SequenceView, 'books' | 'booksFinished' | 'pages' | 'pagesRead' | 'percent'>

const finishedOf = (sequence: Pick<Progress, 'books' | 'booksFinished'>) =>
  `${formatCount(sequence.booksFinished)} of ${books(sequence.books.length)}`
const readOf = (sequence: Pick<Progress, 'pages' | 'pagesRead'>) =>
  `${formatCount(sequence.pagesRead)} of ${pages(sequence.pages)}`

/** A card's numbers line, "2 of 5 Books · 840 of 1,900 pages · 44%"; `null` for an empty sequence. */
export function numbersLine(sequence: Progress): string | null {
  if (sequence.percent === null) return null
  return `${finishedOf(sequence)} · ${readOf(sequence)} · ${sequence.percent}%`
}

/** The progress card's line beside the percentage: "2 of 5 Books finished · 840 of 1,900 pages". */
export function progressLine(sequence: Progress): string {
  return `${finishedOf(sequence)} finished · ${readOf(sequence)}`
}

// The bar.

/** The bar's value for a screen reader, "2 of 5 Books, 840 of 1,900 pages, 44%"; `null` for an empty sequence. */
export function barValueText(sequence: Progress): string | null {
  if (sequence.percent === null) return null
  return `${finishedOf(sequence)}, ${readOf(sequence)}, ${sequence.percent}%`
}

/** How far a segment is filled, in percent of its width, at `page` of `total`. */
export function segmentFill(page: number, total: number): number {
  return total <= 0 ? 0 : Math.min(100, Math.max(0, (page / total) * 100))
}

/** SequenceBar.module.css's segment width and gap (DESIGN.md → `components.sequence-bar`), in px. */
const SEGMENT_MIN_WIDTH = 16
const SEGMENT_GAP = 4

/** Whether every segment of a bar `width` px wide is at least the minimum width, so their numbers show. */
export function numbersFit(width: number, count: number): boolean {
  return width >= count * SEGMENT_MIN_WIDTH + (count - 1) * SEGMENT_GAP
}

/** A card's last line: a Book, with the text before and after its title link and its button; or plain text. */
export type CardLine =
  | { kind: 'book'; before: string; book: SequenceBook; after: string; action: StartAction | null }
  | { kind: 'finished'; text: string }
  | { kind: 'empty'; text: string }

const STAYS = 'It stays here until you remove it.'

/**
 * What to read, the first that matches: the Main book in the sequence, the
 * server's next Book (paused, or not started), every Book finished, no Books.
 */
export function cardLine(sequence: Pick<SequenceView, 'books' | 'nextBookId'>): CardLine {
  const reading = sequence.books.find((book) => book.role === 'main')
  if (reading !== undefined) {
    const after = gaugePageLine(reading.currentPage ?? 0, reading.pages)
    return { kind: 'book', before: 'Reading now', book: reading, after, action: null }
  }
  const next = sequence.books.find((book) => book.id === sequence.nextBookId)
  if (next !== undefined) {
    const after =
      next.currentPage === null ? pages(next.pages) : `paused at ${gaugePageLine(next.currentPage, next.pages)}`
    return { kind: 'book', before: 'Next', book: next, after, action: popoverStart(next) }
  }
  const count = sequence.books.length
  if (count === 0) return { kind: 'empty', text: 'No Books yet.' }
  return { kind: 'finished', text: `${count === 1 ? 'Its Book is' : `All ${books(count)}`} finished. ${STAYS}` }
}

/** A row's start button: on the server's next Book only, and never when it is the Main book. */
export function rowStart(book: SequenceBook, nextBookId: string | null): StartAction | null {
  return book.id === nextBookId ? popoverStart(book) : null
}

type StatusBook = Pick<SequenceBook, 'role' | 'currentPage' | 'pages' | 'finished' | 'sideRead'>

/** A Book's status in the list: what is true of it now, in words (EXPERIENCE.md → The Books in order). */
export function bookStatus(book: StatusBook): string {
  const at = book.currentPage === null ? null : gaugePageLine(book.currentPage, book.pages)
  let now: string | null = null
  if (book.role === 'main') now = book.finished ? `Main book, ${at}` : `Main book · ${at}`
  else if (book.role === 'upNext') {
    if (at === null) now = 'Up next'
    else now = book.finished ? `Up next, paused at ${at}` : `Up next · paused at ${at}`
  } else if (at !== null) now = book.finished ? `paused at ${at}` : `Paused at ${at}`
  const status = book.finished ? (now === null ? 'Finished' : `Finished · ${now}`) : (now ?? 'Not started')
  return book.sideRead ? `${status}, on the side` : status
}

/** "Lena Brandt · 380 pages"; only the pages for a Book with no author. */
export function bookMeta(book: Pick<SequenceBook, 'firstAuthor' | 'authorCount' | 'pages'>): string {
  const author = authorPart(book.firstAuthor, book.authorCount)
  return author === '' ? pages(book.pages) : `${author} · ${pages(book.pages)}`
}

/** A sequence's size in the Add to sequence dialog: "5 Books". */
export function sequenceSize(count: number): string {
  return books(count)
}

const bookPlace = (place: number, count: number) => `Book ${formatCount(place)} of ${formatCount(count)}`

/** The place line on a Book's page: "Book 3 of 5 in Learn Rust". */
export function placeLine(place: { name: string; place: number; bookCount: number }): string {
  return `${bookPlace(place.place, place.bookCount)} in ${place.name}`
}

/**
 * The place in Home's Sequence pane: "*X* finished" for the Book this visit
 * finished; else "Book 3 of 5" for the Main book, or "Up next: Book 4 of 5"
 * for the Up next Book. `null` when the sequence holds neither.
 */
export function panePlace(
  sequence: { books: readonly Pick<SequenceBook, 'role'>[] },
  finishedTitle: string | null,
): string | null {
  if (finishedTitle !== null) return `${finishedTitle} finished`
  const count = sequence.books.length
  const main = sequence.books.findIndex((book) => book.role === 'main')
  if (main !== -1) return bookPlace(main + 1, count)
  const upNext = sequence.books.findIndex((book) => book.role === 'upNext')
  return upNext === -1 ? null : `Up next: ${bookPlace(upNext + 1, count)}`
}

/** Under the open sequence's pace calculator: "1,060 pages left". */
export function pagesLeftLine(count: number): string {
  return `${pages(count)} left`
}

/** The line under "Remove *X*?": what stays. */
export function removeSequenceLine(count: number): string {
  if (count === 0) return 'It has no Books.'
  if (count === 1) return 'Its Book and its readings stay in your library.'
  return `Its ${books(count)} and their readings stay in your library.`
}

// Adding Books.

/** How many results Add a Book shows. */
export const RESULT_LIMIT = 8

/** Add a Book's results: the first 8 matches in title order, and how many match in all; none for blank text. */
export function titleResults(
  catalog: readonly ShelfBook[],
  query: string,
): { shown: readonly ShelfBook[]; total: number } {
  if (query.trim() === '') return { shown: [], total: 0 }
  const matches = catalog.filter((book) => matchesTitle(book.title, query))
  return { shown: sortBooks(matches, 'title').slice(0, RESULT_LIMIT), total: matches.length }
}

/** "and 12 more. Type more of the title."; `null` when every match shows. */
export function moreResults(total: number): string | null {
  return total <= RESULT_LIMIT ? null : `and ${formatCount(total - RESULT_LIMIT)} more. Type more of the title.`
}

// The order.

/** `ids` with the Book `by` places down (up when negative). */
export function movedBy(ids: readonly string[], id: string, by: 1 | -1): string[] {
  const from = ids.indexOf(id)
  const order = ids.filter((other) => other !== id)
  order.splice(from + by, 0, id)
  return order
}

/**
 * `ids` with the Book dropped in `gap`, which counts the gaps between the rows
 * from 0 (above the first) to the Book count. `null` when nothing changes: its
 * own place, or a Book no longer in the list.
 */
export function droppedAt(ids: readonly string[], id: string, gap: number): string[] | null {
  const from = ids.indexOf(id)
  if (from === -1 || gap === from || gap === from + 1) return null
  const order = ids.filter((other) => other !== id)
  order.splice(gap > from ? gap - 1 : gap, 0, id)
  return order
}

/**
 * Whose control takes focus after a row or card has gone: the next one that is
 * still there, else the previous one, else `null`.
 */
export function afterRemoval(before: readonly string[], removed: string, now: readonly string[]): string | null {
  const from = before.indexOf(removed)
  const left = (id: string) => id !== removed && now.includes(id)
  return before.slice(from + 1).find(left) ?? before.slice(0, Math.max(from, 0)).findLast(left) ?? null
}

// What `status` says.

/** After a finish in a sequence, behind the finish's own line: "*Learn Rust*: 3 of 5 Books." */
export function sequenceFinishStatus(sequence: Pick<SequenceView, 'name' | 'books' | 'booksFinished'>): string {
  return `${sequence.name}: ${finishedOf(sequence)}.`
}

export function createdStatus(name: string): string {
  return `Created ${name}.`
}

export function renamedStatus(name: string): string {
  return `Renamed to ${name}.`
}

export function removedStatus(name: string): string {
  return `Removed ${name}.`
}

/** After a Move up, a Move down or a drop: "*X* is now Book 1 of 5."; `null` when the list no longer has it. */
export function movedStatus(title: string, sequence: SequenceView, bookId: string): string | null {
  const place = sequence.books.findIndex((book) => book.id === bookId) + 1
  return place === 0 ? null : `${title} is now Book ${formatCount(place)} of ${formatCount(sequence.books.length)}.`
}

export function takenOutStatus(title: string, name: string): string {
  return `${title} is out of ${name}.`
}

/**
 * After a Book joined a sequence: "*X* is Book 6 of 6 in *Learn Rust*.", with
 * "Moved from *Leadership*." when the save's answer says it left one. The place
 * is the refetched view's; `null` when that no longer has the Book.
 */
export function addedStatus(
  title: string,
  sequence: SequenceView | undefined,
  bookId: string,
  movedFrom: readonly MovedFrom[] = [],
): string | null {
  const place = (sequence?.books.findIndex((book) => book.id === bookId) ?? -1) + 1
  if (sequence === undefined || place === 0) return null
  const from = movedFrom.find((moved) => moved.bookId === bookId)
  const joined = `${title} is ${placeLine({ name: sequence.name, place, bookCount: sequence.books.length })}.`
  return from === undefined ? joined : `${joined} Moved from ${from.name}.`
}
