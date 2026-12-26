import type { ReactNode } from 'react'
import styles from './FullScreenHeader.module.css'

type Props = {
  heading: string
  /** The heading's id, for the panel's `aria-labelledby`. */
  headingId: string
  onCancel: () => void
  /** The save button. It submits the panel's form, so this header goes inside that form. */
  children: ReactNode
}

/**
 * The header of a full-screen panel in the phone layout (DESIGN.md → Phone
 * layout → `full-screen-header`): **Cancel** as plain text, the heading, then
 * the save button. It stays at the top while the panel's fields scroll under
 * it, so the keyboard never covers its buttons.
 */
export default function FullScreenHeader({ heading, headingId, onCancel, children }: Props) {
  return (
    <div className={styles.header}>
      <button type="button" className={styles.cancel} onClick={onCancel}>
        Cancel
      </button>
      <h2 id={headingId} className={styles.heading}>
        {heading}
      </h2>
      <div className={styles.save}>{children}</div>
    </div>
  )
}
