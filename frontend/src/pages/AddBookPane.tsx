import { useId, type ReactNode, type Ref } from 'react'
import type { ShelfBook } from '../api/index.ts'
import Button from '../components/Button.tsx'
import CouldntLoad from '../components/CouldntLoad.tsx'
import { noMatchCopy } from '../lib/catalog.ts'
import { bookMeta, moreResults, titleResults } from '../lib/sequences.ts'
import SearchTitles from './SearchTitles.tsx'
import styles from './AddBookPane.module.css'

type Props = {
  /** The open sequence, where an added Book goes. */
  sequenceId: string
  /** The catalog view's Books: each says which sequence it is in. `null` until they are loaded. */
  catalog: readonly ShelfBook[] | null
  /** Fetches the catalog view again, when it couldn't be loaded. */
  retry: (() => void) | null
  query: string
  onSearch: (value: string) => void
  searchRef: Ref<HTMLInputElement>
  /** The Books pressed since the text last changed: their button stays, as **Added**. */
  pressed: ReadonlySet<string>
  /** The Book whose save is out: its row stays as it was pressed until the list shows it. */
  adding: ShelfBook | null
  onAdd: (book: ShelfBook) => void
  /** The Book whose result shows `alert` under it: its last save failed. */
  failedId: string | null
  alert: ReactNode
}

/**
 * "Add a Book" on the open sequence (DESIGN.md → Sequences → Add a Book;
 * EXPERIENCE.md → Adding Books): a section pane with **Search titles** and,
 * while it holds text, the first 8 Books whose title matches. **Add** puts a
 * Book at the end, **Move here** takes it out of the sequence it is in, and a
 * Book already here has no button. A pressed button reads **Added** and keeps
 * focus until the text changes, or turns back when the Book is taken out. With
 * no catalog nothing is said about matches, and a failed load shows the
 * Couldn't load line with **Try again**.
 */
export default function AddBookPane({
  sequenceId,
  catalog,
  retry,
  query,
  onSearch,
  searchRef,
  pressed,
  adding,
  onAdd,
  failedId,
  alert,
}: Props) {
  const headingId = useId()
  const { shown, total } = titleResults(catalog ?? [], query)
  const more = moreResults(total)
  const failedShown = shown.some((book) => book.id === failedId)
  return (
    <section className={styles.pane} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        Add a Book
      </h2>
      <SearchTitles value={query} onChange={onSearch} inputRef={searchRef} stacked />
      {/* The Book has left the results (deleted elsewhere): its line goes here. */}
      {failedId !== null && !failedShown && alert}
      {retry !== null && <CouldntLoad retry={retry} />}
      {catalog !== null && query.trim() !== '' && total === 0 && <p className={styles.note}>{noMatchCopy(query)}</p>}
      {shown.length > 0 && (
        <ul className={styles.results}>
          {shown.map((book) => {
            const { sequence } = adding?.id === book.id ? adding : book
            const here = sequence?.id === sequenceId
            const added = here && pressed.has(book.id)
            const label = added ? 'Added' : sequence === null ? 'Add' : 'Move here'
            return (
              <li key={book.id} className={styles.result}>
                <div className={styles.row}>
                  <div className={styles.text}>
                    <p className={styles.title}>{book.title}</p>
                    <p className={styles.meta}>
                      {here ? 'In this sequence' : sequence === null ? bookMeta(book) : `In ${sequence.name}`}
                    </p>
                  </div>
                  {(!here || added) && (
                    <Button
                      className={styles.compact}
                      aria-label={`${label} ${book.title}`}
                      disabledReason={added ? 'In this sequence.' : undefined}
                      onClick={() => onAdd(book)}
                    >
                      {label}
                    </Button>
                  )}
                </div>
                {failedId === book.id && alert}
              </li>
            )
          })}
        </ul>
      )}
      {more !== null && <p className={styles.note}>{more}</p>}
    </section>
  )
}
