import { useEffect, useRef, useState, type RefCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useSequencesFetchState, useSequencesView, type SequenceView } from '../api/index.ts'
import Button from '../components/Button.tsx'
import CouldntLoad from '../components/CouldntLoad.tsx'
import PageHeading from '../components/PageHeading.tsx'
import SequenceCard from '../components/SequenceCard.tsx'
import SequenceNameDialog from '../components/SequenceNameDialog.tsx'
import { announce } from '../lib/announce.ts'
import { usePageTitle } from '../lib/page.ts'
import { clearSequenceHandOff, removedName, type CreatedState } from '../lib/sequenceHandOff.ts'
import { afterRemoval, removedStatus, renamedStatus } from '../lib/sequences.ts'
import { useRemoveSequence } from '../lib/useRemoveSequence.tsx'
import { useStartFromList } from '../lib/useStartFromList.tsx'
import styles from './SequencesPage.module.css'

const NONE: readonly SequenceView[] = []

/** The elements of every card, by sequence id, kept across renders. */
function useElements<E extends HTMLElement>() {
  const [elements] = useState(() => new Map<string, E>())
  const refFor =
    (id: string): RefCallback<E> =>
    (element) => {
      if (element) elements.set(id, element)
      else elements.delete(id)
    }
  return { get: (id: string) => elements.get(id), refFor }
}

/** Where focus goes once a dialog has closed, and what `status` then says. */
type Closed = {
  target: () => HTMLElement | null | undefined
  line?: string
  /** Wait for data this new: the cards on screen still have the one just removed. */
  shownAt?: number
}

/**
 * Sequences at `/sequences` (EXPERIENCE.md → The Sequences page): the `h1`
 * with **New sequence** beside it, then one card per sequence in the order
 * they were created; with none, the empty line over the only **New sequence**.
 *
 * It hosts every dialog a card opens. **New sequence** goes to the created
 * sequence's page, which takes focus and speaks. A rename keeps the card and
 * returns focus to its "⋯". After a removal focus goes to the next card's
 * name, else the previous card's, else **New sequence**. A sequence removed on
 * its own page lands here on the `h1`, with "Removed *X*." in `status`.
 */
export default function SequencesPage() {
  usePageTitle('Sequences')
  const view = useSequencesView()
  const fetchState = useSequencesFetchState()
  const location = useLocation()
  const navigate = useNavigate()
  const sequences = view.status === 'ready' ? view.data.sequences : NONE
  const ready = view.status === 'ready'

  const newButton = useRef<HTMLButtonElement>(null)
  const links = useElements<HTMLAnchorElement>()
  const moreButtons = useElements<HTMLButtonElement>()
  const removeButtons = useElements<HTMLButtonElement>()
  const heading = () => document.querySelector<HTMLElement>('main h1')

  // The open name dialog: a new sequence, or the one being renamed.
  const [naming, setNaming] = useState<'new' | { id: string; name: string } | null>(null)
  const closed = useRef<Closed | null>(null)
  const [closes, setCloses] = useState(0)
  const close = (next: Closed) => {
    closed.current = next
    setCloses((count) => count + 1)
  }

  const updatedAt = view.updatedAt
  useEffect(() => {
    const next = closed.current
    if (next === null || (next.shownAt !== undefined && updatedAt < next.shownAt)) return
    closed.current = null
    ;(next.target() ?? heading())?.focus()
    if (next.line !== undefined) announce('status', next.line)
  }, [closes, updatedAt])

  // The removal's opener: its card's "⋯", or a finished card's own button.
  const removeFrom = useRef<'menu' | 'button'>('menu')
  const removal = useRemoveSequence({
    sequences,
    onCancelled: ({ id }) => {
      const opener = removeFrom.current === 'button' ? removeButtons : moreButtons
      close({ target: () => opener.get(id) ?? moreButtons.get(id) })
    },
    onRemoved: ({ id, name }) => {
      const before = sequences.map((sequence) => sequence.id)
      const refetch = fetchState()
      close({
        target: () => {
          const now = fetchState().data?.sequences.map((sequence) => sequence.id) ?? []
          const next = afterRemoval(before, id, now)
          return (next === null ? null : links.get(next)) ?? newButton.current
        },
        line: removedStatus(name),
        shownAt: refetch.failed ? undefined : refetch.updatedAt,
      })
    },
  })
  const start = useStartFromList()

  // Arriving from a sequence removed on its own page: the `h1` already has the focus. Said once, on a
  // settled view (AD-7): a copy kept after a failed refetch counts, though it may still show the card.
  const settled = ready && !view.fetching
  const removed = removedName(location.state)
  const handled = useRef<string | null>(null)
  useEffect(() => {
    if (removed === null || !settled || handled.current === location.key) return
    handled.current = location.key
    clearSequenceHandOff()
    announce('status', removedStatus(removed))
  }, [removed, settled, location.key])

  if (view.status === 'loading') return null

  const newSequence = (
    <Button ref={newButton} variant="primary" onClick={() => setNaming('new')}>
      New sequence
    </Button>
  )
  const empty = ready && sequences.length === 0
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <PageHeading className={styles.title}>Sequences</PageHeading>
        {ready && !empty && newSequence}
      </div>
      {view.status === 'failed' && <CouldntLoad retry={view.retry} />}
      {empty && (
        <div className={styles.empty}>
          <p>No sequences yet. Line up Books to read one after another.</p>
          {newSequence}
        </div>
      )}
      {sequences.length > 0 && (
        <ul className={styles.cards}>
          {sequences.map((sequence) => (
            <SequenceCard
              key={sequence.id}
              sequence={sequence}
              linkRef={links.refFor(sequence.id)}
              moreRef={moreButtons.refFor(sequence.id)}
              removeRef={removeButtons.refFor(sequence.id)}
              onRename={() => setNaming({ id: sequence.id, name: sequence.name })}
              onRemove={(from) => {
                removeFrom.current = from
                removal.open(sequence)
              }}
              onStart={start.open}
            />
          ))}
        </ul>
      )}
      {naming !== null && (
        <SequenceNameDialog
          renaming={naming === 'new' ? undefined : naming}
          onCancel={() => {
            setNaming(null)
            close({ target: () => (naming === 'new' ? newButton.current : moreButtons.get(naming.id)) })
          }}
          onSaved={({ id, name }) => {
            if (naming === 'new') {
              const state: CreatedState = { sequenceCreated: true }
              void navigate(`/sequences/${id}`, { state })
              return
            }
            setNaming(null)
            close({ target: () => moreButtons.get(id), line: renamedStatus(name) })
          }}
        />
      )}
      {removal.dialog}
      {start.dialog}
    </div>
  )
}
