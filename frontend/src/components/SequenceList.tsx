import { Fragment, useRef, useState, type DragEvent, type ReactNode, type RefCallback } from 'react'
import { Link } from 'react-router'
import type { SequenceBook, SequenceView } from '../api/index.ts'
import { bookMeta, bookStatus, droppedAt, movedBy, rowStart } from '../lib/sequences.ts'
import Button from './Button.tsx'
import CoverThumb from './CoverThumb.tsx'
import styles from './SequenceList.module.css'

type Props = {
  sequence: SequenceView
  /** A new whole order, from **Move up** or **Move down** (`move`) or from the handle (`drop`). */
  onReorder: (book: SequenceBook, bookIds: string[], by: 'move' | 'drop') => void
  onRemove: (book: SequenceBook) => void
  removeRef: (bookId: string) => RefCallback<HTMLButtonElement>
  /** **Start reading** or **Resume**, with the pressed button. */
  onStart: (bookId: string, opener: HTMLElement) => void
  /** The Book whose row shows `alert` under it: its last save failed. */
  failedId: string | null
  alert: ReactNode
}

/** The row being dragged, and where it would land: the gap between rows, with the line's distance from the top. */
type Drag = { id: string; landing: { gap: number; top: number } | null }

const LINE = 2

/** A picture of nothing, so the browser draws no copy of the handle under the pointer ("no lift"). */
function noImage(): HTMLImageElement {
  const image = new Image()
  image.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
  return image
}

/** The gap a pointer at `y` is nearest to, 0 above the first row, and where its line goes in the list. */
function landingAt(list: HTMLElement, y: number): { gap: number; top: number } {
  const rows = Array.from(list.children).filter((row) => row instanceof HTMLElement)
  const below = rows.findIndex((row) => {
    const box = row.getBoundingClientRect()
    return y < box.top + box.height / 2
  })
  const gap = below === -1 ? rows.length : below
  const boundary = below === -1 ? list.offsetTop + list.offsetHeight : rows[below].offsetTop
  const lowest = list.offsetTop + list.offsetHeight - LINE
  return { gap, top: Math.min(Math.max(boundary - LINE / 2, list.offsetTop), lowest) }
}

function ArrowUp() {
  return (
    <svg className={styles.glyph} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 13V3M4 7l4-4 4 4" />
    </svg>
  )
}

function ArrowDown() {
  return (
    <svg className={styles.glyph} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 3v10M4 9l4 4 4-4" />
    </svg>
  )
}

function Cross() {
  return (
    <svg className={styles.glyph} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  )
}

function Dots() {
  return (
    <svg className={styles.dots} viewBox="0 0 10 16" aria-hidden="true" focusable="false">
      {[2, 8].map((x) => (
        <Fragment key={x}>
          {[2, 8, 14].map((y) => (
            <circle key={y} cx={x} cy={y} r="1.4" />
          ))}
        </Fragment>
      ))}
    </svg>
  )
}

/**
 * The Books of the open sequence in order (DESIGN.md → Sequence list;
 * EXPERIENCE.md → The Books in order): an `ol` "Books in *Learn Rust*". Each
 * row has its drag handle, number, cover, title link, "author · N pages",
 * status and buttons; only the next Book's row has **Start reading** or
 * **Resume**, unless it is the Main book.
 *
 * This is the app's one drag and drop (UX-DR130), on the browser's own, so Esc
 * cancels and the page scrolls near its edges with no code here. The row stays
 * in place, faded, and a line shows where it would land. A drop builds the
 * order from the list as shown then; its own place, a drop outside the list
 * and a Book that has left it meanwhile send nothing. The browser says nothing
 * when a dragged element is removed, so the drag also ends when its Book is no
 * longer in the list. The handle is `aria-hidden` and no Tab stop: **Move up**
 * and **Move down** do the same from the keyboard.
 */
export default function SequenceList({ sequence, onReorder, onRemove, removeRef, onStart, failedId, alert }: Props) {
  const { books } = sequence
  const ids = books.map((book) => book.id)
  const list = useRef<HTMLOListElement>(null)
  const [image] = useState(noImage)
  const [drag, setDrag] = useState<Drag | null>(null)
  if (drag !== null && !ids.includes(drag.id)) setDrag(null)

  const startDrag = (event: DragEvent<HTMLElement>, id: string) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', '')
    event.dataTransfer.setDragImage(image, 0, 0)
    setDrag({ id, landing: null })
  }

  const dragOver = (event: DragEvent<HTMLElement>) => {
    if (drag === null || list.current === null) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    const landing = landingAt(list.current, event.clientY)
    if (drag.landing?.gap !== landing.gap || drag.landing.top !== landing.top) setDrag({ ...drag, landing })
  }

  const dragLeave = (event: DragEvent<HTMLElement>) => {
    // Moving on to something else inside the list isn't leaving it.
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
    if (drag !== null) setDrag({ ...drag, landing: null })
  }

  const drop = (event: DragEvent<HTMLElement>) => {
    if (drag === null || list.current === null) return
    event.preventDefault()
    setDrag(null)
    const book = books.find(({ id }) => id === drag.id)
    const order = droppedAt(ids, drag.id, landingAt(list.current, event.clientY).gap)
    if (book !== undefined && order !== null) onReorder(book, order, 'drop')
  }

  return (
    <div className={styles.card} onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop}>
      <ol ref={list} className={styles.list} aria-label={`Books in ${sequence.name}`}>
        {books.map((book, index) => {
          const start = rowStart(book, sequence.nextBookId)
          const classes = [styles.row, book.role === 'main' && styles.main, drag?.id === book.id && styles.dragged]
          return (
            <li key={book.id} className={classes.filter(Boolean).join(' ')}>
              <div className={styles.line}>
                <span
                  className={styles.handle}
                  aria-hidden="true"
                  draggable
                  onDragStart={(event) => startDrag(event, book.id)}
                  onDragEnd={() => setDrag(null)}
                >
                  <Dots />
                </span>
                <span className={styles.number}>{index + 1}</span>
                {/* Keyed by the cover, so a new cover starts loading again. */}
                <span className={styles.cover}>
                  <CoverThumb
                    key={book.coverFile ?? ''}
                    coverFile={book.coverFile}
                    spineColor={book.spineColor}
                    finished={book.finished}
                    percent={book.percent}
                  />
                </span>
                <div className={styles.text}>
                  <Link to={`/book/${book.id}`} className={styles.title}>
                    {book.title}
                  </Link>
                  <p className={styles.meta}>{bookMeta(book)}</p>
                </div>
                <p className={styles.status}>{bookStatus(book)}</p>
                <div className={styles.buttons}>
                  {start !== null && (
                    <Button
                      className={styles.compact}
                      aria-label={`${start} ${book.title}`}
                      onClick={(event) => onStart(book.id, event.currentTarget)}
                    >
                      {start}
                    </Button>
                  )}
                  <Button
                    className={styles.icon}
                    aria-label={`Move up ${book.title}`}
                    disabledReason={index === 0 ? 'Already first.' : undefined}
                    onClick={() => onReorder(book, movedBy(ids, book.id, -1), 'move')}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    className={styles.icon}
                    aria-label={`Move down ${book.title}`}
                    disabledReason={index === books.length - 1 ? 'Already last.' : undefined}
                    onClick={() => onReorder(book, movedBy(ids, book.id, 1), 'move')}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    ref={removeRef(book.id)}
                    className={styles.icon}
                    aria-label={`Remove ${book.title} from the sequence`}
                    onClick={() => onRemove(book)}
                  >
                    <Cross />
                  </Button>
                </div>
              </div>
              {failedId === book.id && alert}
            </li>
          )
        })}
      </ol>
      {drag?.landing && <div className={styles.dropLine} style={{ top: `${drag.landing.top}px` }} />}
    </div>
  )
}
