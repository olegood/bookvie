// Set as Up next on Book detail (EXPERIENCE.md → Book detail actions, Keeping
// a parked Book): any Book that is neither Main nor Up next, and an Up next
// Book that wasn't chosen by hand and is in a sequence or was put there by a
// finish, through the one-click flow (`useOneClickFlow`) sending
// `set-up-next`. The button carries the hint "Replaces the current Up next."
// while another Book is Up next, and "Keeps it Up next when you finish a Book
// of a sequence." for the Up next one. If the refetched view shows the Book as
// Up next, chosen by hand, focus goes to the owner's `fallback` (the primary,
// else the `h1`), then `status` says so. If it doesn't (another tab overtook
// the press), nothing is said, then or later, and focus stays on the button; if
// that view has no button, focus goes to the `fallback`.

import { useEffect, useId, useRef, useState, type RefCallback, type RefObject } from 'react'
import { useBookFetchedAt, useHomeView, useSetUpNext, type BookDetailView } from '../api/index.ts'
import { announce } from './announce.ts'
import { detailOffersSetUpNext, detailSetUpNextHint, upNextStatus } from './setUpNext.ts'
import { useOneClickFlow } from './useOneClickFlow.ts'

type Options = {
  /** The Book on the page. */
  book: BookDetailView
  /** When `book` was fetched (`useBookView`'s `updatedAt`). */
  updatedAt: number
  /** The primary, else the `h1`: focus goes there on success, and when a refusal or an overtaken press removed the button. */
  fallback: () => HTMLElement | null
}

type DetailSetUpNext = {
  /** The Book offers Set as Up next. */
  offered: boolean
  /** The button: a failure keeps focus there. */
  button: RefObject<HTMLButtonElement | null>
  /** The button's press: notes the hint, then requests. */
  press: () => void
  /** A request is out. */
  busy: boolean
  /** The last request failed: the slot holds the `alert` line. */
  failed: boolean
  /** The slot for the live regions, rendered directly below the button. */
  regionSlot: RefCallback<HTMLDivElement>
  /** The hint under the button, its description; `null` for none. */
  hint: string | null
  /** The hint's id. */
  hintId: string
}

export function useDetailSetUpNext({ book, updatedAt, fallback: primaryOrHeading }: Options): DetailSetUpNext {
  const offersSetUpNext = detailOffersSetUpNext(book)
  const setUpNextButton = useRef<HTMLButtonElement>(null)
  // The line to say, and when the view cached as the press resolved was fetched.
  const setUpNextLine = useRef<{ line: string; refetchedAt: number } | null>(null)
  const [setUpNexts, setSetUpNexts] = useState(0)
  const { id, role, upNextChosenByHand: chosen } = book
  const bookFetchedAt = useBookFetchedAt()
  const onSet = (title: string) => {
    setUpNextLine.current = { line: upNextStatus(title), refetchedAt: bookFetchedAt(id) }
    setSetUpNexts((count) => count + 1)
  }
  const sendSetUpNext = useSetUpNext()
  const {
    request: requestSetUpNext,
    busy: settingUpNext,
    failed: setUpNextFailed,
    regionSlot: setUpNextSlot,
  } = useOneClickFlow({ opener: setUpNextButton, fallback: primaryOrHeading, onDone: onSet, send: sendSetUpNext })
  // The hint, kept as it was while the request is out: the refetch makes this Book the Up next before it resolves.
  const home = useHomeView()
  const hasUpNext = home.status === 'ready' && home.data.upNext !== null
  const hintNow = detailSetUpNextHint(role, hasUpNext)
  const [hintAtPress, setHintAtPress] = useState<string | null>(null)
  const setUpNextHint = !offersSetUpNext ? null : settingUpNext ? hintAtPress : hintNow
  const setUpNextHintId = useId()

  // `sendIntent` resolves after the refetch, but the view may render it a
  // tick later: while the view shown is older than that refetch, wait. The
  // refetched view settles the line, said only if it shows the Book as Up
  // next, chosen by hand: another tab can start a Book and park it again, which
  // makes it Up next but not chosen. The view's time tells it apart: an
  // overtaken press can bring back the same data, and so the same object. If the
  // refetch failed, the view the page still has settles the line. That is
  // usually the one from before the press, which doesn't show the choice, so
  // the line is dropped, and a later view says nothing.
  useEffect(() => {
    const pending = setUpNextLine.current
    if (pending === null || updatedAt < pending.refetchedAt) return
    setUpNextLine.current = null
    if (role !== 'upNext' || !chosen) {
      // The view may have removed the button, and focus fell with it.
      const active = document.activeElement
      const focusFell = active === null || active === document.body
      if (!setUpNextButton.current && focusFell) primaryOrHeading()?.focus()
      return
    }
    primaryOrHeading()?.focus()
    announce('status', pending.line)
    // The deps are the settle's triggers only; the focus target is read as it settles.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [setUpNexts, updatedAt])

  const press = () => {
    if (!settingUpNext) setHintAtPress(hintNow)
    requestSetUpNext({ id: book.id, title: book.title })
  }

  return {
    offered: offersSetUpNext,
    button: setUpNextButton,
    press,
    busy: settingUpNext,
    failed: setUpNextFailed,
    regionSlot: setUpNextSlot,
    hint: setUpNextHint,
    hintId: setUpNextHintId,
  }
}
