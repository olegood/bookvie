// The open sequence's saves: a move, a drop, Remove, Add and Move here (AR92).
// One at a time, and nothing optimistic: from a press until its answer is in
// and the refetched list is on screen, every other one is ignored. When a save
// succeeded but its refetch failed they stay off until a later fetch succeeds.
//
// What follows a save (focus, then `status`) is worded and placed from that
// refetched list. A failed save changed nothing, so it never keeps the others
// off, whatever its refetch did. A failure shows its `alert` line where it happened: under
// the Book's row or result, or at the top of the list or pane when the refetch
// has taken that away.

import { useEffect, useRef, useState, type RefCallback } from 'react'
import {
  useAddToSequence,
  useRemoveFromSequence,
  useReorderSequence,
  useSequencesFetchState,
  type IntentResult,
  type SequenceView,
} from '../api/index.ts'
import { announce } from './announce.ts'
import { addedStatus, afterRemoval, movedStatus, takenOutStatus } from './sequences.ts'
import { useAlertSlot, useIntentRequest } from './useIntentRequest.ts'

type SavedBook = { id: string; title: string }
export type SequenceSave =
  | { kind: 'move' | 'drop'; book: SavedBook; bookIds: readonly string[] }
  | { kind: 'remove'; book: SavedBook }
  | { kind: 'add'; book: SavedBook }

/** Where the failure line shows: the list's side of the page, or Add a Book's. */
export type FailedSave = { in: 'list' | 'pane'; bookId: string }

type Options = {
  sequence: SequenceView
  /** When the `sequences` data on screen was fetched. */
  updatedAt: number
  /** A press was taken: a search count still waiting must not speak over its outcome. */
  onSend: () => void
  /** The Remove button of a Book's row. */
  removeButton: (bookId: string) => HTMLElement | null | undefined
  searchField: () => HTMLElement | null
}

type SequenceSaves = {
  /** Sends the save; `false` when it is ignored: another one is still out, or its result isn't on screen yet. */
  save: (next: SequenceSave) => boolean
  /** The Book whose Add or Move here is out: its result keeps its button until then. */
  adding: string | null
  failed: FailedSave | null
  /** The slot for the live regions, rendered once, where `failed` says. */
  alertSlot: RefCallback<HTMLDivElement>
}

type Answer = {
  save: SequenceSave
  result: IntentResult
  /** The Book ids in the list the press was made on. */
  before: readonly string[]
}

/** Focus fell with the control that held it; a person who has moved on keeps theirs. */
function focusFell(): boolean {
  return document.activeElement === null || document.activeElement === document.body
}

export function useSequenceSaves({ sequence, updatedAt, onSend, removeButton, searchField }: Options): SequenceSaves {
  const reorder = useReorderSequence()
  const removeBook = useRemoveFromSequence()
  const addBook = useAddToSequence()
  const fetchState = useSequencesFetchState()
  const { isInFlight, run } = useIntentRequest()
  // The fetch time the list on screen must reach before another save can go out.
  const awaited = useRef<number | null>(null)
  const answered = useRef<Answer | null>(null)
  const [answers, setAnswers] = useState(0)
  const [adding, setAdding] = useState<string | null>(null)
  const [failed, setFailed] = useState<FailedSave | null>(null)
  const alertSlot = useAlertSlot(failed !== null)

  useEffect(() => {
    const shown = awaited.current === null || updatedAt >= awaited.current
    if (shown) awaited.current = null
    const answer = answered.current
    if (answer === null) return
    // Waits for the refetched list, which says where the Book is now.
    if (!shown) return
    answered.current = null
    setAdding(null)
    const { save, result, before } = answer
    const { id, title } = save.book
    const ids = sequence.books.map((book) => book.id)
    const focusAfterRemoval = () => {
      if (!focusFell()) return
      const next = afterRemoval(before, id, ids)
      ;((next === null ? null : removeButton(next)) ?? searchField())?.focus()
    }
    if (result.kind === 'ok') {
      let line: string | null
      if (save.kind === 'remove') {
        focusAfterRemoval()
        line = takenOutStatus(title, sequence.name)
      } else if (save.kind === 'add') line = addedStatus(title, sequence, id, result.movedFrom)
      else line = movedStatus(title, sequence, id)
      if (line !== null) announce('status', line)
      return
    }
    setFailed({ in: save.kind === 'add' ? 'pane' : 'list', bookId: id })
    if (save.kind === 'remove') focusAfterRemoval()
    else if (save.kind === 'add' && focusFell()) searchField()?.focus()
    // Its Book has gone, and the pressed button with it.
    else if (save.kind === 'move' && focusFell()) document.querySelector<HTMLElement>('main h1')?.focus()
    announce('alert', result.message)
    // The deps are the triggers only: an answer, and a newer list on screen.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, updatedAt])

  // The refetch may take the sequence, and this page with it, before the answer above is handled.
  useEffect(
    () => () => {
      const result = answered.current?.result
      if (result !== undefined && result.kind !== 'ok') announce('alert', result.message)
    },
    [],
  )

  const send = async (next: SequenceSave): Promise<void> => {
    const result = await run(
      () => {
        onSend()
        setFailed(null)
        setAdding(next.kind === 'add' ? next.book.id : null)
      },
      () => {
        if (next.kind === 'add') return addBook(sequence.id, next.book.id)
        if (next.kind === 'remove') return removeBook(sequence.id, next.book.id)
        return reorder(sequence.id, next.bookIds)
      },
    )
    // The page has moved on, or the sequence is gone: `run` has said a failure.
    if (result === null) return
    const refetch = fetchState()
    awaited.current = refetch.failed && result.kind === 'ok' ? refetch.updatedAt + 1 : refetch.updatedAt
    const before = sequence.books.map((book) => book.id)
    answered.current = { save: next, result, before }
    setAnswers((count) => count + 1)
  }

  const save = (next: SequenceSave) => {
    if (isInFlight() || awaited.current !== null) return false
    void send(next)
    return true
  }

  return { save, adding, failed, alertSlot }
}
