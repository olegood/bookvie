import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { useCreateSequence, useRenameSequence } from '../api/index.ts'
import { useSequenceForm } from '../lib/useSequenceForm.ts'
import Button from './Button.tsx'
import TextField from './TextField.tsx'
import styles from './SequenceDialogs.module.css'

type Props = {
  /** The sequence to rename; a new one without it. */
  renaming?: { id: string; name: string }
  /** Cancel, Esc, or an unchanged name: nothing was sent. The owner unmounts the dialog and returns focus. */
  onCancel: () => void
  /** Saved, with the views refetched: the sequence's id and its name as stored. */
  onSaved: (sequence: { id: string; name: string }) => void
}

/**
 * The Sequence name dialog (DESIGN.md → Components; EXPERIENCE.md → Naming and
 * renaming): a modal `dialog` "New sequence" or "Rename sequence" with one
 * **Name** field, focused on open, and filled in and selected for a rename,
 * with the name on one line as its card shows it. Enter saves. A name that is
 * missing or taken shows its message under the field and in `alert`, the text
 * kept; any other failure shows above the buttons. Saving an unchanged name
 * closes it and sends nothing.
 */
export default function SequenceNameDialog({ renaming, onCancel, onSaved }: Props) {
  const headingId = useId()
  const create = useCreateSequence()
  const rename = useRenameSequence()
  // The name the field opened with: what "unchanged" is measured against. An agent can store line breaks, which a
  // text input drops; each run of the white space that HTML collapses is one space here, as on the card.
  const [before] = useState(renaming?.name.replace(/[ \t\n\r]+/g, ' '))
  const [name, setName] = useState(before ?? '')
  const field = useRef<HTMLInputElement>(null)
  const { dialog, dialogProps, regionSlot, showAlert, nameError, busy, submit, dismiss } = useSequenceForm({
    nameField: field,
    initialFocus: field,
    onCancel,
  })
  useLayoutEffect(() => field.current?.select(), [])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (renaming === undefined) {
      void submit(
        () => create(name, []),
        (result) => onSaved({ id: result.ids.sequenceId, name: name.trim() }),
      )
      return
    }
    if (name.trim() === before) {
      dismiss()
      return
    }
    void submit(
      () => rename(renaming.id, name),
      () => onSaved({ id: renaming.id, name: name.trim() }),
    )
  }

  const reason = busy ? 'Saving the sequence.' : undefined
  return (
    <dialog ref={dialog} {...dialogProps} className={styles.dialog} aria-labelledby={headingId}>
      <form onSubmit={onSubmit} noValidate>
        <h2 id={headingId} className={styles.heading}>
          {renaming === undefined ? 'New sequence' : 'Rename sequence'}
        </h2>
        <TextField
          ref={field}
          label="Name"
          required
          value={name}
          autoComplete="off"
          error={nameError ?? undefined}
          onChange={(event) => setName(event.target.value)}
        />
        <div ref={regionSlot} className={styles.regions} data-show-alert={showAlert ? 'true' : undefined} />
        <div className={styles.actions}>
          <Button type="submit" variant="primary" disabledReason={reason}>
            {renaming === undefined ? 'Create sequence' : 'Save'}
          </Button>
          <Button disabledReason={reason} onClick={dismiss}>
            Cancel
          </Button>
        </div>
      </form>
    </dialog>
  )
}
