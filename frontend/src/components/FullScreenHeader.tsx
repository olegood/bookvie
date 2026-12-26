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
 *
 * What the panel has to do (CardNotePanel does): lay out this header's parent,
 * the form, as a flex column, since the header puts itself first with `order`;
 * scroll on the `dialog` itself, with a `scroll-padding-top` of the header's
 * height and base.css's `scroll-padding-bottom` for stuck buttons reset; and
 * set `data-holds-page` on the `dialog`, so the page behind stays still.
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
