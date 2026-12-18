import { useId } from 'react'
import { Link } from 'react-router'
import type { SequenceView } from '../api/index.ts'
import { numbersLine, panePlace } from '../lib/sequences.ts'
import SequenceBar, { type SegmentMoment } from './SequenceBar.tsx'
import styles from './SequencePane.module.css'

type Props = {
  sequence: SequenceView
  /** The Book this visit to Home finished (or is finishing), which the place then names. */
  finishedTitle: string | null
  /** That Book's segment while it waits at its earlier page, then fills. */
  moment: SegmentMoment | null
}

/**
 * Home's Sequence pane (DESIGN.md → Sequence pane; EXPERIENCE.md → Home's
 * Sequence pane): a `region` named by its section label, under the Main book
 * card, with the sequence's name as a link to the open sequence, the Book's
 * place, the numbers line at the right end (under the name when the line is
 * too narrow) and the bar. Home decides which sequence shows; everything here
 * is the `sequences` view's (AR95).
 */
export default function SequencePane({ sequence, finishedTitle, moment }: Props) {
  const headingId = useId()
  const place = panePlace(sequence, finishedTitle)
  const numbers = numbersLine(sequence)
  return (
    <section className={styles.pane} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        Sequence
      </h2>
      <div className={styles.line}>
        <div className={styles.about}>
          <Link to={`/sequences/${sequence.id}`} className={styles.name}>
            {sequence.name}
          </Link>
          {place !== null && <p className={styles.place}>{place}</p>}
        </div>
        {numbers !== null && <p className={styles.numbers}>{numbers}</p>}
      </div>
      <SequenceBar sequence={sequence} moment={moment} />
    </section>
  )
}
