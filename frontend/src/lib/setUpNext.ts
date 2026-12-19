// Set as Up next's copy and where it is offered (EXPERIENCE.md → Book
// detail actions, Spine popover, Book states). Only the server decides what
// `set-up-next` stores, and whether the Book there was chosen by hand or put
// there by a finish; the client offers it from what the views say of the Book.

import type { BookDetailView, ShelfBook } from '../api/index.ts'

/** The hint under Set as Up next, on Book detail and in the popover, while another Book is Up next. */
export const REPLACES_UP_NEXT = 'Replaces the current Up next.'

/** The hint on Book detail for an Up next Book that a later finish could push out (UX-DR145). */
export const KEEPS_UP_NEXT = 'Keeps it Up next when you finish a Book of a sequence.'

/** The button's `aria-disabled` reason while `set-up-next` is out. */
export const SETTING_UP_NEXT = 'Setting the book as Up next.'

/** The `status` line once the Book is Up next: "Dune is Up next.". */
export function upNextStatus(title: string): string {
  return `${title} is Up next.`
}

/**
 * Book detail offers Set as Up next for any Book that is neither Main nor
 * Up next, and for an Up next one that the next finish of a sequence's Book
 * could push out: it wasn't chosen by hand, and it is in a sequence or a
 * finish put it there. Choosing it keeps it there. A Book in no sequence that
 * a start or a pause put there stays anyway, so it has no button.
 */
export function detailOffersSetUpNext(
  book: Pick<BookDetailView, 'role' | 'sequence' | 'upNextChosenByHand' | 'upNextFilledByFinish'>,
): boolean {
  if (book.role === 'upNext') return !book.upNextChosenByHand && (book.sequence !== null || book.upNextFilledByFinish)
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
