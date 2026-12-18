import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { SequenceBook, SequenceView } from '../api/index.ts'
import { barValueText, numbersFit, segmentFill } from '../lib/sequences.ts'
import styles from './SequenceBar.module.css'

/**
 * One Book's segment around its finish on Home: drawn unfinished at
 * `fromPage`, whatever the view already says (held), or filling from there to
 * full (`filling`).
 */
export type SegmentMoment = { bookId: string; fromPage: number; filling: boolean }

type Props = {
  sequence: SequenceView
  /** On the open sequence: taller, with each Book's number under its segment. */
  open?: boolean
  moment?: SegmentMoment | null
}

type Vars = CSSProperties & Record<'--books' | '--percent' | '--spine-color', string | number | undefined>

function Segment({ book, moment }: { book: SequenceBook; moment: SegmentMoment | null }) {
  const vars = (percent?: number) =>
    ({ '--spine-color': book.spineColor, '--percent': percent === undefined ? undefined : `${percent}%` }) as Vars
  if (book.finished && moment === null)
    return <span className={`${styles.segment} ${styles.finished}`} style={vars()} />
  const from = moment?.fromPage ?? book.pagesRead
  const fill = [styles.fill]
  if (moment?.filling) fill.push(styles.filling)
  else if (from <= 0) fill.push(styles.none)
  return (
    <span className={`${styles.segment} ${styles.unread}`}>
      <span className={fill.join(' ')} style={vars(moment?.filling ? 100 : segmentFill(from, book.pages))} />
    </span>
  )
}

/**
 * A sequence's bar (DESIGN.md / EXPERIENCE.md → Sequence bar): one segment per
 * Book in order, as wide as its pages, drawn like a spine lying on its side.
 * A finished Book is full with the read edge, also while it is re-read; any
 * other keeps the unread outline and is filled to its page, ending in the 2px
 * line, with nothing at 0 pages. The widths and fills are the client's, every
 * number the server's (AD-23).
 *
 * For a screen reader it is one progressbar in pages, named by the sequence;
 * the segments and the numbers are hidden from it. Read-only: no Tab stop, no
 * hover, no popover. An empty sequence has none.
 *
 * With `open`, the numbers match the list below. They are left out when the
 * Books don't all fit at the minimum width. Only `moment`'s fill moves (the
 * finish fill, 600 ms); any other change is instant.
 */
export default function SequenceBar({ sequence, open = false, moment = null }: Props) {
  const bar = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState<number | null>(null)
  const { books } = sequence
  const valueText = barValueText(sequence)

  const shown = valueText !== null
  useLayoutEffect(() => {
    const element = bar.current
    if (!open || !shown || element === null) return
    const measure = () => setWidth(element.getBoundingClientRect().width)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [open, shown])

  if (valueText === null) return null
  return (
    <div className={open ? `${styles.root} ${styles.open}` : styles.root} style={{ '--books': books.length } as Vars}>
      <div
        ref={bar}
        className={styles.row}
        role="progressbar"
        aria-label={sequence.name}
        aria-valuemin={0}
        aria-valuemax={sequence.pages}
        aria-valuenow={sequence.pagesRead}
        aria-valuetext={valueText}
      >
        {books.map((book) => (
          <span key={book.id} aria-hidden="true" className={styles.slot} style={{ flexGrow: book.pages }}>
            <Segment book={book} moment={moment?.bookId === book.id ? moment : null} />
          </span>
        ))}
      </div>
      {open && width !== null && numbersFit(width, books.length) && (
        <div aria-hidden="true" className={`${styles.row} ${styles.numbers}`}>
          {books.map((book, index) => (
            <span
              key={book.id}
              className={book.role === 'main' ? `${styles.slot} ${styles.current}` : styles.slot}
              style={{ flexGrow: book.pages }}
            >
              {index + 1}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
