import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { SequenceBook, SequenceView } from '../api/index.ts'
import { finishedLook } from '../lib/finishedLook.ts'
import { barValueText, numbersFit, segmentFill } from '../lib/sequences.ts'
import { momentLook, type FinishStage } from '../lib/useFinishMoment.ts'
import fade from './finished.module.css'
import styles from './SequenceBar.module.css'

/**
 * One Book's segment around its finish on Home (AR96, AR107): drawn at the
 * finish moment's stage, whatever the view already says. A first finish fills
 * its unread outline from `fromPage`; a re-read fills its re-ink from
 * `fromReinkPercent`. Held before the moment starts, it stands at `from`.
 */
export type SegmentMoment = {
  bookId: string
  stage: FinishStage
  reread: boolean
  fromPage: number
  fromReinkPercent: number
}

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
  const look =
    moment === null
      ? null
      : momentLook(moment.stage, {
          reread: moment.reread,
          fromLevel: moment.reread ? moment.fromReinkPercent : segmentFill(moment.fromPage, book.pages),
        })
  if (look !== null) {
    // The moment's fill: full color from its start to the end, then faded with the spine's ring.
    const level = look.level === 'top' ? 100 : look.level
    const fill = [styles.fill]
    if (look.faded) fill.push(styles.line, styles.fading, fade.faded)
    else if (look.base === 'outline') fill.push(styles.line, styles.inked)
    else if (level > 0) fill.push(fade.reinkRight)
    if (look.motion === 'fill') fill.push(styles.filling)
    if (level <= 0 && look.motion === null && look.base === 'outline') fill.push(styles.none)
    const base = look.base === 'outline' ? styles.unread : `${styles.finished} ${fade.faded}`
    return (
      <span className={`${styles.segment} ${base}`} style={look.base === 'faded' ? vars() : undefined}>
        <span className={fill.join(' ')} style={vars(level)} />
      </span>
    )
  }
  // Drawn from the view's two facts (AR102): finished is faded, re-inked from the left to its re-read's percentage.
  const finished = finishedLook(book.finished, book.percent)
  if (finished !== null)
    return (
      <span className={`${styles.segment} ${styles.finished} ${fade.faded}`} style={vars()}>
        {finished.reink !== null && (
          <span className={`${styles.fill} ${fade.reinkRight}`} style={vars(finished.reink)} />
        )}
      </span>
    )
  const fill = [styles.fill, styles.line, styles.inked]
  if (book.pagesRead <= 0) fill.push(styles.none)
  return (
    <span className={`${styles.segment} ${styles.unread}`}>
      <span className={fill.join(' ')} style={vars(segmentFill(book.pagesRead, book.pages))} />
    </span>
  )
}

/**
 * A sequence's bar (DESIGN.md / EXPERIENCE.md → Sequence bar): one segment per
 * Book in order, as wide as its pages, drawn like a spine lying on its side.
 * A finished Book is full with the read edge, its color faded toward the
 * wall, also while it is re-read, when its full color comes back from the
 * left to the re-read's percentage, ending in the re-ink line; any other
 * keeps the unread outline and is filled to its page, ending in the 2px line,
 * with nothing at 0 pages. The widths and fills are the client's, every
 * number the server's (AD-23).
 *
 * For a screen reader it is one progressbar in pages, named by the sequence;
 * the segments and the numbers are hidden from it. Read-only: no Tab stop, no
 * hover, no popover. An empty sequence has none.
 *
 * With `open`, the numbers match the list below. They are left out when the
 * Books don't all fit at the minimum width. Only `moment`'s fill moves (the
 * finish fill, 600 ms, then its fade with the spine's ring, 600 ms); any other
 * change is instant.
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
