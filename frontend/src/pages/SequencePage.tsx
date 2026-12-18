import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useCatalogView, useSequencesView, type SequenceView, type ShelfBook } from '../api/index.ts'
import Button from '../components/Button.tsx'
import CouldntLoad from '../components/CouldntLoad.tsx'
import PaceCalculator from '../components/PaceCalculator.tsx'
import PageHeading from '../components/PageHeading.tsx'
import SequenceBar from '../components/SequenceBar.tsx'
import SequenceList from '../components/SequenceList.tsx'
import SequenceNameDialog from '../components/SequenceNameDialog.tsx'
import { announce } from '../lib/announce.ts'
import { matchCountCopy } from '../lib/catalog.ts'
import { usePageTitle } from '../lib/page.ts'
import { clearSequenceHandOff, wasCreated, type RemovedState } from '../lib/sequenceHandOff.ts'
import { createdStatus, progressLine, renamedStatus, titleResults } from '../lib/sequences.ts'
import { useRemoveSequence } from '../lib/useRemoveSequence.tsx'
import { useSearchCount } from '../lib/useSearchCount.ts'
import { useSequenceSaves } from '../lib/useSequenceSaves.ts'
import { useStartFromList } from '../lib/useStartFromList.tsx'
import AddBookPane from './AddBookPane.tsx'
import NotFoundPage from './NotFoundPage.tsx'
import styles from './SequencePage.module.css'

const NOTHING_PRESSED: ReadonlySet<string> = new Set()

const heading = () => document.querySelector<HTMLElement>('main h1')

function FailedSequence({ retry }: { retry: () => void }) {
  usePageTitle('Sequence')
  return (
    <div className={styles.page}>
      <PageHeading className={styles.pageTitle}>Sequence</PageHeading>
      <CouldntLoad retry={retry} />
    </div>
  )
}

type OpenSequenceProps = {
  sequence: SequenceView
  /** The library's, from the same view; `null` without one. */
  measuredPace: number | null
  updatedAt: number
  /** The view is ready and not fetching: what is said once on arrival waits for it (AD-7). */
  settled: boolean
  /** Arriving from **Create sequence**: focus goes to Search titles, and `status` says it was created. */
  created: boolean
  /** **Rename** and **Remove sequence**, whose dialogs the page hosts. */
  actions: ReactNode
  onStart: (bookId: string, opener: HTMLElement) => void
}

function OpenSequence({ sequence, measuredPace, updatedAt, settled, created, actions, onStart }: OpenSequenceProps) {
  usePageTitle(sequence.name)
  const paceId = useId()
  const view = useCatalogView()
  const catalog = view.status === 'ready' ? view.data.books : null
  const [query, setQuery] = useState('')
  const [pressed, setPressed] = useState(NOTHING_PRESSED)
  // The result whose save is out, as it was pressed.
  const [pressedBook, setPressedBook] = useState<ShelfBook | null>(null)
  const searchField = useRef<HTMLInputElement>(null)
  const [removeButtons] = useState(() => new Map<string, HTMLButtonElement>())
  const count = useSearchCount((text) => (catalog === null ? null : matchCountCopy(titleResults(catalog, text).total)))

  const { save, adding, failed, alertSlot } = useSequenceSaves({
    sequence,
    updatedAt,
    onSend: count.cancel,
    removeButton: (id) => removeButtons.get(id),
    searchField: () => searchField.current,
  })

  // Runs after PageHeading's own focus effect (a child's), so it wins over the `h1`.
  const arrived = useRef(false)
  useEffect(() => {
    if (!created || arrived.current) return
    arrived.current = true
    clearSequenceHandOff()
    searchField.current?.focus()
  }, [created])
  const greeted = useRef(false)
  useEffect(() => {
    if (!created || !settled || greeted.current) return
    greeted.current = true
    announce('status', createdStatus(sequence.name))
  }, [created, settled, sequence.name])

  const search = (value: string) => {
    setQuery(value)
    setPressed(NOTHING_PRESSED)
    count.typed(value)
  }
  const add = (book: ShelfBook) => {
    const taken = save({ kind: 'add', book: { id: book.id, title: book.title } })
    if (!taken) return
    setPressedBook(book)
    setPressed((before) => new Set(before).add(book.id))
  }

  const { books, percent } = sequence
  const alert = <div ref={alertSlot} className={styles.alert} />
  const failedInList = failed?.in === 'list' ? failed.bookId : null
  return (
    <div className={styles.page}>
      <p className={styles.back}>
        <Link to="/sequences">
          <span aria-hidden="true">← </span>All sequences
        </Link>
      </p>
      <div className={styles.header}>
        <PageHeading className={styles.name}>{sequence.name}</PageHeading>
        <div className={styles.actions}>{actions}</div>
      </div>
      {percent !== null && (
        <div className={styles.progress}>
          <p className={styles.figure}>
            {percent}
            <span className={styles.unit}>%</span>
          </p>
          <p className={styles.numbers}>{progressLine(sequence)}</p>
          <div className={styles.bar}>
            <SequenceBar sequence={sequence} open />
          </div>
        </div>
      )}
      <div className={styles.columns}>
        <div className={styles.main}>
          {/* The Book has left the list: its line goes above it. */}
          {failedInList !== null && !books.some((book) => book.id === failedInList) && alert}
          {books.length === 0 ? (
            <p className={styles.empty}>No Books in this sequence yet. Find one by its title under Add a Book.</p>
          ) : (
            <SequenceList
              sequence={sequence}
              onReorder={(book, bookIds, by) => save({ kind: by, book, bookIds })}
              onRemove={(book) => save({ kind: 'remove', book })}
              removeRef={(id) => (element) => {
                if (element) removeButtons.set(id, element)
                else removeButtons.delete(id)
              }}
              onStart={onStart}
              failedId={failedInList}
              alert={alert}
            />
          )}
        </div>
        <div className={styles.side}>
          {books.length > 0 && (
            <section className={styles.pane} aria-labelledby={paceId}>
              <h2 id={paceId} className={styles.paneHeading}>
                How long until…?
              </h2>
              <PaceCalculator pagesLeft={sequence.pagesLeft} measuredPace={measuredPace} stacked />
            </section>
          )}
          <AddBookPane
            sequenceId={sequence.id}
            catalog={catalog}
            retry={view.status === 'failed' ? view.retry : null}
            query={query}
            onSearch={search}
            searchRef={searchField}
            pressed={pressed}
            adding={adding === null ? null : pressedBook}
            onAdd={add}
            failedId={failed?.in === 'pane' ? failed.bookId : null}
            alert={alert}
          />
        </div>
      </div>
    </div>
  )
}

function Sequence({ sequenceId }: { sequenceId: string }) {
  const view = useSequencesView()
  const location = useLocation()
  const navigate = useNavigate()
  const data = view.status === 'ready' ? view.data : null
  const sequence = data?.sequences.find(({ id }) => id === sequenceId)

  const renameButton = useRef<HTMLButtonElement>(null)
  const removeButton = useRef<HTMLButtonElement>(null)
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  // Where focus goes once a dialog has closed, and what `status` then says.
  const closed = useRef<{ opener: HTMLElement | null; line?: string } | null>(null)
  const [closes, setCloses] = useState(0)
  const close = (opener: HTMLElement | null, line?: string) => {
    closed.current = { opener, line }
    setCloses((count) => count + 1)
  }
  useEffect(() => {
    const next = closed.current
    if (next === null) return
    closed.current = null
    ;(next.opener?.isConnected ? next.opener : heading())?.focus()
    if (next.line !== undefined) announce('status', next.line)
  }, [closes])

  const removal = useRemoveSequence({
    sequences: data?.sequences ?? [],
    staysOpen: true,
    onCancelled: () => close(removeButton.current),
    onRemoved: ({ name }) => {
      const state: RemovedState = { sequenceRemoved: name }
      void navigate('/sequences', { replace: true, state })
    },
  })
  const start = useStartFromList()

  // Only a fetch that succeeded after the page mounted says the sequence is gone (AR92), and not while the
  // page's own removal is out.
  const gone = view.status === 'ready' && sequence === undefined && view.fresh && !removal.removing

  // It went away while this page showed it: focus fell with the page. After a
  // client-side navigation the `h1` has already taken it.
  const shown = useRef(false)
  useEffect(() => {
    if (sequence !== undefined) shown.current = true
    if (!gone || !shown.current) return
    if (document.activeElement === null || document.activeElement === document.body) heading()?.focus()
  }, [gone, sequence])

  let content: ReactNode = null
  if (sequence !== undefined)
    content = (
      <OpenSequence
        sequence={sequence}
        measuredPace={data?.measuredPace ?? null}
        updatedAt={view.updatedAt}
        settled={!view.fetching}
        created={wasCreated(location.state)}
        onStart={start.open}
        actions={
          <>
            <Button ref={renameButton} onClick={() => setRenaming({ id: sequence.id, name: sequence.name })}>
              Rename
            </Button>
            <Button ref={removeButton} onClick={() => removal.open(sequence)}>
              Remove sequence
            </Button>
          </>
        }
      />
    )
  else if (gone) content = <NotFoundPage />
  else if (view.status === 'failed') content = <FailedSequence retry={view.retry} />
  else if (view.status === 'ready' && view.fetchFailed && !removal.removing)
    // A cached copy without it, and no newer one: it may have been created since.
    content = <FailedSequence retry={view.refetch} />

  return (
    <>
      {content}
      {renaming !== null && (
        <SequenceNameDialog
          renaming={renaming}
          onCancel={() => {
            setRenaming(null)
            close(renameButton.current)
          }}
          onSaved={({ name }) => {
            setRenaming(null)
            close(renameButton.current, renamedStatus(name))
          }}
        />
      )}
      {removal.dialog}
      {start.dialog}
    </>
  )
}

/**
 * An open sequence at `/sequences/:sequenceId` (EXPERIENCE.md → The open
 * sequence): the link back, the name as `h1` and title with **Rename** and
 * **Remove sequence**, the progress card with the bar, the Books in order
 * (`SequenceList`), and beside them "How long until…?" for the sequence's pages
 * left (`PaceCalculator`) above Add a Book (`AddBookPane`). With no Books a line
 * stands in for the list, and there is no progress card and no calculator.
 * Every number is the server's.
 *
 * Moves, drops, **Remove**, **Add** and **Move here** go through
 * `lib/useSequenceSaves.ts`, one at a time. **Rename**, **Remove sequence**
 * and the Start dialog are hosted outside the content, so they keep their line
 * and text when a refetch replaces it. A sequence that is gone shows the
 * not-found page, only on a fetch that succeeded after the page opened; while
 * the page's own removal is out it shows nothing, then goes to Sequences,
 * which says "Removed *X*.". The title is set by the child that renders.
 */
export default function SequencePage() {
  const { sequenceId = '' } = useParams()
  // A new id is a new page: the route doesn't remount it.
  return <Sequence key={sequenceId} sequenceId={sequenceId} />
}
