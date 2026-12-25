import { useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { useAlertDialog } from '../lib/useAlertDialog.ts'
import styles from './BottomSheet.module.css'

type Props = {
  /** The heading, which is also the dialog's accessible name. */
  title: string
  /** After the heading, outside the dialog's name. */
  afterTitle?: ReactNode
  /** "×", a tap outside, Back and Esc: the owner unmounts the sheet and returns focus to its opener. */
  onClose: () => void
  children: ReactNode
}

/** Whether a press on the dialog itself landed on its backdrop, not on its own padding. */
function outside(event: MouseEvent<HTMLDialogElement>): boolean {
  if (event.target !== event.currentTarget) return false
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
}

/**
 * The phone's bottom sheet (DESIGN.md / EXPERIENCE.md → Phone layout → Sheets):
 * a modal `dialog` over the page with the scrim, resting on the bottom bar, as
 * tall as its content; what doesn't fit scrolls under its heading. It is open
 * for as long as it is mounted, and holds the shell's live regions meanwhile.
 * A tap outside closes it on the `click`, so the tap reaches nothing underneath.
 */
export default function BottomSheet({ title, afterTitle, onClose, children }: Props) {
  const headingId = useId()
  // `useAlertDialog`'s Tab cycle knows buttons and fields, not links. "×" is always the first stop; a
  // sheet's last control must be a button or a field too, so the links between them are reached natively.
  const { dialog, regionSlot, dialogProps } = useAlertDialog({ onDismiss: onClose, role: 'dialog' })
  // A drag that starts inside and ends on the scrim is no tap outside.
  const pressedOutside = useRef(false)

  return (
    <dialog
      ref={dialog}
      {...dialogProps}
      className={styles.sheet}
      aria-labelledby={headingId}
      onPointerDown={(event: PointerEvent<HTMLDialogElement>) => {
        pressedOutside.current = outside(event)
      }}
      onClick={(event) => {
        if (pressedOutside.current && outside(event)) onClose()
        pressedOutside.current = false
      }}
    >
      <div className={styles.header}>
        <h2 id={headingId} className={styles.heading}>
          {title}
        </h2>
        {afterTitle}
        <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className={styles.body}>{children}</div>
      <div ref={regionSlot} />
    </dialog>
  )
}
