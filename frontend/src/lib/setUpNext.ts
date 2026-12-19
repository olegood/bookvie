// Set as Up next's copy and where it is offered (EXPERIENCE.md → Book
// detail actions, Spine popover, Book states). Only the server decides what
// `set-up-next` stores, and whether the Book there was chosen by hand; the
// client offers it from what the views say of the Book.

import type { BookDetailView, ShelfBook } from '../api/index.ts'

/** The hint under Set as Up next, on Book detail and in the popover, while another Book is Up next. */
export const REPLACES_UP_NEXT = 'Replaces the current Up next.'

/** The hint on Book detail for a parked Book: Up next, in a sequence, but not chosen by hand (UX-DR145). */
export const KEEPS_UP_NEXT = 'Keeps it Up next when you finish a Book of a sequence.'

/** The button's `aria-disabled` reason while `set-up-next` is out. */
export const SETTING_UP_NEXT = 'Setting the book as Up next.'

/** The `status` line once the Book is Up next: "Dune is Up next.". */
export function upNextStatus(title: string): string {
  return `${title} is Up next.`
}

/**
 * Book detail offers Set as Up next for any Book that is neither Main nor
 * Up next, and for a parked one: a Book of a sequence that is Up next but
 * wasn't chosen by hand, which the next finish of a sequence's Book would
 * push out. Choosing it keeps it there.
 */
export function detailOffersSetUpNext(book: Pick<BookDetailView, 'role' | 'sequence' | 'upNextChosenByHand'>): boolean {
  if (book.role === 'upNext') return book.sequence !== null && !book.upNextChosenByHand
  return book.role !== 'main'
}

/** The hint under Book detail's button while it is offered; `null` for none. */
export function detailSetUpNextHint(role: BookDetailView['role'], hasUpNext: boolean): string | null {
  if (role === 'upNext') return KEEPS_UP_NEXT
  return hasUpNext ? REPLACES_UP_NEXT : null
}

/**
 * The spine popover offers it, as its primary action, only for a Book never
 * read and with no Reading ("Never read, no Reading" in Book states). A
 * finished Book sets it from Book detail; a paused Book's popover keeps
 * **Resume**.
 */
export function popoverOffersSetUpNext(book: Pick<ShelfBook, 'role' | 'finished'>): boolean {
  return book.role === null && !book.finished
}
