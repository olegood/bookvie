import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  useAddToSequence,
  useCreateSequence,
  useSequencesFetchState,
  useSequencesView,
  type SequenceView,
} from '../api/index.ts'
import { announce } from '../lib/announce.ts'
import { addedStatus, sequenceSize } from '../lib/sequences.ts'
import { useSequenceForm } from '../lib/useSequenceForm.ts'
import Button from './Button.tsx'
import TextField from './TextField.tsx'
import styles from './SequenceDialogs.module.css'

const CHOOSE = 'Choose a sequence.'
/** The New sequence option's value: never a sequence's id. */
const NEW = 'new'

type Props = {
  bookId: string
  title: string
  /** Cancel, Esc, or the sequences can't be fetched: the owner unmounts the dialog and returns focus. */
  onCancel: () => void
  /** The Book is in its new sequence and the views have refetched: what `status` says, if that is known. */
  onSaved: (line: string | null) => void
}

type OpenProps = Props & {
  /** The sequences as they are now, in the Sequences page's order. */
  sequences: readonly SequenceView[]
}

function OpenDialog({ bookId, title, sequences: latest, onCancel, onSaved }: OpenProps) {
  const headingId = useId()
  const groupLabelId = useId()
  const messageId = useId()
  const radioName = useId()
  const add = useAddToSequence()
  const create = useCreateSequence()
  const fetchState = useSequencesFetchState()
  const [name, setName] = useState('')
  const [choiceError, setChoiceError] = useState(false)
  // While a save is out the dialog stays as it was pressed: its own refetch already has the Book in its new sequence.
  const [held, setHeld] = useState<readonly SequenceView[] | null>(null)
  const sequences = held ?? latest
  const current = sequences.find((sequence) => sequence.books.some((book) => book.id === bookId))
  const options = sequences.filter((sequence) => sequence !== current)
  // With no sequence to choose there are no radios: only a new one can be meant.
  const choosing = options.length > 0
  // Opened like that it stays on New sequence, so a sequence that appears later never takes the field away.
  const [choice, setChoice] = useState<string | null>(choosing ? null : NEW)
  const creating = !choosing || choice === NEW
  const chosen = options.find((sequence) => sequence.id === choice)

  const firstOption = useRef<HTMLInputElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const { dialog, dialogProps, regionSlot, showAlert, nameError, busy, clear, submit, dismiss } = useSequenceForm({
    nameField,
    initialFocus: choosing ? firstOption : nameField,
    onCancel,
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    if (!creating && chosen === undefined) {
      clear()
      setChoiceError(true)
      firstOption.current?.focus()
      announce('alert', CHOOSE)
      return
    }
    setChoiceError(false)
    setHeld(latest)
    void submit(
      async () => {
        const result = await (creating || chosen === undefined ? create(name, [bookId]) : add(chosen.id, bookId))
        if (result.kind !== 'ok') setHeld(null)
        return result
      },
      (result) => {
        // Only the refetched view knows the Book's place; nothing is claimed when that fetch failed.
        const { data, failed } = fetchState()
        const id = result.ids.sequenceId ?? chosen?.id
        const joined = failed ? undefined : data?.sequences.find((sequence) => sequence.id === id)
        onSaved(addedStatus(title, joined, bookId, result.movedFrom))
      },
    )
  }

  const choose = (value: string) => {
    setChoice(value)
    setChoiceError(false)
  }

  const reason = busy ? 'Saving the sequence.' : undefined
  const bookTitle = <span className={styles.bookTitle}>{title}</span>
  return (
    <dialog ref={dialog} {...dialogProps} className={styles.dialog} aria-labelledby={headingId}>
      <form onSubmit={onSubmit} noValidate>
        <h2 id={headingId} className={styles.heading}>
          {current === undefined ? <>Add {bookTitle} to a sequence</> : <>Move {bookTitle} to another sequence</>}
        </h2>
        {choosing && (
          <>
            <p id={groupLabelId} className={styles.label}>
              Sequence
            </p>
            <div
              role="radiogroup"
              aria-labelledby={groupLabelId}
              aria-describedby={choiceError ? messageId : undefined}
              aria-invalid={choiceError ? 'true' : undefined}
              className={styles.options}
            >
              {options.map((sequence, index) => (
                <label key={sequence.id} className={styles.option}>
                  <input
                    ref={index === 0 ? firstOption : undefined}
                    type="radio"
                    className={styles.radio}
                    name={radioName}
                    value={sequence.id}
                    checked={choice === sequence.id}
                    onChange={() => choose(sequence.id)}
                  />
                  <span>
                    {sequence.name}
                    <span className={styles.size}>, {sequenceSize(sequence.books.length)}</span>
                  </span>
                </label>
              ))}
              <label className={styles.option}>
                <input
                  type="radio"
                  className={styles.radio}
                  name={radioName}
                  value={NEW}
                  checked={choice === NEW}
                  onChange={() => choose(NEW)}
                />
                New sequence
              </label>
            </div>
            {choiceError && (
              <p id={messageId} className={styles.message}>
                {CHOOSE}
              </p>
            )}
          </>
        )}
        {creating && (
          <TextField
            ref={nameField}
            className={choosing ? styles.name : undefined}
            label="Name"
            required
            value={name}
            autoComplete="off"
            error={nameError ?? undefined}
            onChange={(event) => setName(event.target.value)}
          />
        )}
        <div ref={regionSlot} className={styles.regions} data-show-alert={showAlert ? 'true' : undefined} />
        <div className={styles.actions}>
          <Button type="submit" variant="primary" disabledReason={reason}>
            {current === undefined ? 'Add' : 'Move'}
          </Button>
          <Button disabledReason={reason} onClick={dismiss}>
            Cancel
          </Button>
        </div>
      </form>
    </dialog>
  )
}

/**
 * The Add to sequence dialog (DESIGN.md → Components; EXPERIENCE.md → Adding
 * from Book detail): a modal `dialog` "Add *X* to a sequence", or "Move *X* to
 * another sequence" when it is in one. A radio group **Sequence** with one
 * option per other sequence ("Learn Rust, 5 Books") and **New sequence**, none
 * of them chosen, the first focused; **New sequence** shows a **Name** field.
 * With no sequence to choose there is only the field. One save adds the Book
 * at the end, or creates the sequence with it. A failure keeps the dialog, the
 * choice and the name, and the options follow what is there now.
 *
 * It shows once a `sequences` view fetched after it opened is in; that fetch
 * failing cancels it silently, as the Start dialog's does.
 */
export default function AddToSequenceDialog(props: Props) {
  const view = useSequencesView()
  const { onCancel } = props
  const unavailable = !view.fresh && view.fetchFailed

  useEffect(() => {
    if (unavailable) onCancel()
  }, [unavailable, onCancel])

  if (view.status !== 'ready' || !view.fresh) return null
  return <OpenDialog {...props} sequences={view.data.sequences} />
}
