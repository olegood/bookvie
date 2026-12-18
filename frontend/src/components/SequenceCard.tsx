import type { RefCallback } from 'react'
import { Link } from 'react-router'
import type { SequenceView } from '../api/index.ts'
import { cardLine, numbersLine } from '../lib/sequences.ts'
import Button from './Button.tsx'
import MoreActionsMenu from './MoreActionsMenu.tsx'
import SequenceBar from './SequenceBar.tsx'
import styles from './SequenceCard.module.css'

type Props = {
  sequence: SequenceView
  linkRef: RefCallback<HTMLAnchorElement>
  moreRef: RefCallback<HTMLButtonElement>
  onRename: () => void
  /** **Remove sequence**: from the menu, or the finished card's own button. */
  onRemove: (from: 'menu' | 'button') => void
  removeRef: RefCallback<HTMLButtonElement>
  /** **Start reading** or **Resume**, with the pressed button. */
  onStart: (bookId: string, opener: HTMLElement) => void
}

/**
 * A card on the Sequences page (DESIGN.md → Sequence card; EXPERIENCE.md → The
 * Sequences page): the name as an `h2` link to the open sequence, its "⋯" with
 * **Rename** and **Remove sequence**, the numbers line, the bar, and one line
 * about what to read with its button.
 */
export default function SequenceCard({ sequence, linkRef, moreRef, onRename, onRemove, removeRef, onStart }: Props) {
  const numbers = numbersLine(sequence)
  const line = cardLine(sequence)
  return (
    <li className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.name}>
          <Link ref={linkRef} to={`/sequences/${sequence.id}`}>
            {sequence.name}
          </Link>
        </h2>
        <MoreActionsMenu
          name={`More actions for ${sequence.name}`}
          buttonRef={moreRef}
          items={[
            { label: 'Rename', onSelect: onRename },
            { label: 'Remove sequence', onSelect: () => onRemove('menu') },
          ]}
        />
      </div>
      {numbers !== null && <p className={styles.numbers}>{numbers}</p>}
      <SequenceBar sequence={sequence} />
      <div className={styles.line}>
        {line.kind === 'book' ? (
          <p className={styles.text}>
            {line.before}{' '}
            <Link to={`/book/${line.book.id}`} className={styles.title}>
              {line.book.title}
            </Link>{' '}
            · {line.after}
          </p>
        ) : (
          <p className={styles.text}>{line.text}</p>
        )}
        {line.kind === 'book' && line.action !== null && (
          <Button
            className={styles.action}
            aria-label={`${line.action} ${line.book.title}`}
            onClick={(event) => onStart(line.book.id, event.currentTarget)}
          >
            {line.action}
          </Button>
        )}
        {line.kind === 'finished' && (
          <Button
            ref={removeRef}
            className={styles.action}
            aria-label={`Remove sequence ${sequence.name}`}
            onClick={() => onRemove('button')}
          >
            Remove sequence
          </Button>
        )}
      </div>
    </li>
  )
}
