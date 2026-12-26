import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useAddCardNote, useDeleteCardNote, useEditCardNote } from '../api/index.ts'
import { announce, clearAnnouncements } from '../lib/announce.ts'
import { readAddAnother, writeAddAnother } from '../lib/cardNoteAddAnother.ts'
import {
  CARD_NOTE_SAVED,
  DELETE_CARD_NOTE,
  DELETE_CARD_NOTE_HEADING,
  DELETING_CARD_NOTE,
  pageField as pageFieldValue,
  SAVING_CARD_NOTE,
} from '../lib/cardNotes.ts'
import { usePhoneLayout } from '../lib/phoneLayout.ts'
import { useAlertDialog } from '../lib/useAlertDialog.ts'
import { bringIntoView } from '../lib/usableWindow.ts'
import Button from './Button.tsx'
import ConfirmDialog from './ConfirmDialog.tsx'
import FullScreenHeader from './FullScreenHeader.tsx'
import TextField from './TextField.tsx'
import fieldStyles from './TextField.module.css'
import styles from './CardNotePanel.module.css'

/** The note an Edit opened the panel for (edit mode). */
export type EditedNote = { id: string; text: string; pageStart: number; pageEnd: number | null }

type Props = {
  /** The Book the note is for. */
  bookId: string
  /**
   * Add mode: the Page field's prefill, as `lib/cardNotes.notePrefill` gives it, or `undefined` while the
   * opener doesn't know the Book's current page: its view is being read, or the last read failed. Page shows
   * it as it is until the user changes the field, so the opener must not change it once known
   * (`useCardNoteFlow` keeps the first known value). Ignored in edit mode.
   */
  initialPage?: string
  /** Edit mode: the note to change, which prefills Note and Page. */
  note?: EditedNote
  /** Cancel or Esc: the opener unmounts the panel and takes focus back. */
  onCancel: () => void
  /**
   * The note is stored and the views have refetched: the opener closes, focuses, then announces.
   * Not called on an add save with Add another on, where the panel stays open (Story 9.2).
   */
  onSaved: () => void
  /** Edit mode: the note is deleted and the views have refetched; the opener closes the panel and the dialog. */
  onDeleted?: () => void
}

type FieldKey = 'text' | 'page'
type FieldErrors = Partial<Record<FieldKey, string>>

/**
 * The Card note panel (DESIGN.md / EXPERIENCE.md → Card note panel): a modal
 * `dialog` "Card note" styled as a 360px index card, with Note (a required
 * `textarea`, focused on open) and Page (prefilled by the opener), then
 * **Save note** and **Cancel**. Opened while the Book's current page isn't
 * known, Page is empty, with no message; a prefill the opener learns after
 * that still fills it, unless the user has changed it. While Page has focus,
 * or when a refusal moves focus there, that prefill is selected, so typing
 * replaces it.
 *
 * Nothing is checked here: Save note sends `add-card-note` with both values
 * as typed, and only the server parses Page. A 422 shows each field's
 * message under it with `aria-invalid` and `aria-describedby`, the summary
 * goes in `alert`, and focus moves to the first invalid field (Note, then
 * Page). Any other failure shows its `alert` line inside the panel, above
 * the buttons, with both values kept. **Save note** is `aria-disabled` while
 * the request is out, and Esc is ignored then. Cancel and Esc send nothing.
 * In add and edit mode, Cmd+Enter or Ctrl+Enter in Note or Page (Story 9.1) submits the form
 * through `requestSubmit()`, so it takes exactly Save note's path, in-flight
 * guard included; Save note names both keys in `aria-keyshortcuts`. A held
 * key's repeats (`event.repeat`) send nothing, so one press saves one note.
 *
 * Add mode only (Story 9.2): an **Add another** native checkbox under Page,
 * read from `lib/cardNoteAddAnother` when the panel opens and written there
 * on every change. With it on, a successful save keeps the panel open as the
 * modal: Note empties, Page keeps what was typed, errors and the
 * couldn't-save line clear, focus returns to Note, then `status` announces
 * "Card note saved." again, and a plain-text count ("1 note saved") shows on
 * the checkbox's row. Failures leave the count as it was. Cancel and Esc
 * close the panel as ever; the saved notes stay. With it off, a save calls
 * `onSaved` as before.
 *
 * Edit mode (`note`, Story 5.2): headed "Edit card note", Note and Page
 * prefilled from the note ("96" or "42–45"), Save note sends
 * `edit-card-note`, and **Delete** sits at the left of the buttons. Delete
 * stacks the "Delete this card note?" Confirm dialog over the panel, which
 * stays open beneath it. The dialog is the panel's sibling, not its child,
 * so its Tab cycle and Esc stay its own. Cancel or Esc close only the
 * dialog, and focus returns to **Delete** once it has unmounted; **Delete
 * card note** sends `delete-card-note`, and a failure (`card_note_not_found`
 * included) shows its line inside the dialog.
 *
 * In the phone layout (Story 21.2; EXPERIENCE.md → Phone layout) it is the
 * same dialog and form, filling the window, with the page behind held still
 * (`data-holds-page`, base.css). **Cancel** and **Save note** move up into
 * `FullScreenHeader`, beside the heading; Note fills the height left, and Page
 * shares a line with Add another, or with Delete. The couldn't-save line shows
 * under the header: its slot keeps its place in the DOM and moves with CSS
 * `order`, so a change of layout remounts neither it nor the fields. A refused
 * field's message is scrolled into view.
 */
export default function CardNotePanel({ bookId, initialPage, note, onCancel, onSaved, onDeleted }: Props) {
  const headingId = useId()
  const noteId = useId()
  const noteMessageId = `${noteId}-message`
  const addNote = useAddCardNote()
  const editNote = useEditCardNote()
  const sendDelete = useDeleteCardNote()
  const [text, setText] = useState(note?.text ?? '')
  // Add mode: `null` until the user changes Page (emptying it counts), so a prefill that comes late still shows.
  const [typedPage, setTypedPage] = useState(note ? pageFieldValue(note.pageStart, note.pageEnd) : null)
  const page = typedPage ?? initialPage ?? ''
  // Whether the user has changed Page, for `save` once its answer is in: its own `typedPage` is from the press.
  const pageChanged = useRef(note !== undefined)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [showAlert, setShowAlert] = useState(false)
  // A press while one is in flight is ignored even before `busy` renders.
  const inFlight = useRef(false)
  const noteField = useRef<HTMLTextAreaElement>(null)
  const pageField = useRef<HTMLInputElement>(null)
  // Add another (add mode only): the remembered choice, and the notes saved in this opening.
  const [addAnother, setAddAnother] = useState(() => !note && readAddAnother())
  const [savedCount, setSavedCount] = useState(0)

  // A prefill that comes while Page has focus is selected, as tabbing into a filled field does, so typing
  // replaces it. Focus isn't moved, and a Page the user has changed is left alone.
  useLayoutEffect(() => {
    const field = pageField.current
    if (typedPage === null && initialPage !== undefined && field && document.activeElement === field) field.select()
  }, [initialPage, typedPage])

  const dismiss = () => {
    if (inFlight.current) {
      // Esc is ignored in flight; a native close that slipped past `cancel` is undone.
      const element = dialog.current
      if (element && !element.open) {
        element.showModal()
        noteField.current?.focus()
      }
      return
    }
    // A couldn't-save line must not outlive the panel.
    clearAnnouncements()
    onCancel()
  }
  const { dialog, regionSlot, dialogProps } = useAlertDialog({
    onDismiss: dismiss,
    initialFocus: noteField,
    role: 'dialog',
  })

  const phone = usePhoneLayout()
  // A change of layout moves the buttons, so one that had focus is gone: Note takes it.
  useLayoutEffect(() => {
    if (document.activeElement === document.body) noteField.current?.focus()
  }, [phone])

  // On the phone, a refused field's message can start below the window's end, and focusing the field can open
  // the keyboard, which shortens the window afterwards. It is brought into view while its field has focus and
  // still holds the refused text: once the user types there, only the line with the cursor matters.
  useEffect(() => {
    const refused = [errors.text !== undefined && noteField.current, errors.page !== undefined && pageField.current]
      .filter((field) => field instanceof HTMLElement)
      .map((field) => ({ field, value: field.value }))
    if (refused.length === 0) return
    const show = () => {
      const current = refused.find(({ field }) => field === document.activeElement)
      if (!current || current.field.value !== current.value) return
      bringIntoView(document.getElementById(current.field.getAttribute('aria-describedby') ?? ''))
    }
    show()
    window.addEventListener('resize', show)
    for (const { field } of refused) field.addEventListener('focus', show)
    return () => {
      window.removeEventListener('resize', show)
      for (const { field } of refused) field.removeEventListener('focus', show)
    }
  }, [errors])

  const save = async () => {
    if (inFlight.current) return
    clearAnnouncements()
    setShowAlert(false)
    inFlight.current = true
    setBusy(true)
    const result = note ? await editNote(bookId, note.id, text, page) : await addNote(bookId, text, page)
    inFlight.current = false
    if (result.kind === 'ok') {
      if (note || !addAnother) {
        onSaved()
        return
      }
      // Add another: the panel stays open for the next note, with Page kept.
      setText('')
      setErrors({})
      setShowAlert(false)
      setBusy(false)
      setSavedCount((count) => count + 1)
      noteField.current?.focus()
      announce('status', CARD_NOTE_SAVED)
      return
    }
    setBusy(false)
    const fieldErrors: FieldErrors = {}
    if (result.kind === 'refusal') {
      for (const { field, message } of result.fields) {
        if ((field === 'text' || field === 'page') && fieldErrors[field] === undefined) fieldErrors[field] = message
      }
    }
    setErrors(fieldErrors)
    if (fieldErrors.text !== undefined) noteField.current?.focus()
    else if (fieldErrors.page !== undefined) {
      pageField.current?.focus()
      // The prefill may have come while the save was out, before Page had focus.
      if (!pageChanged.current) pageField.current?.select()
    }
    // Couldn't save, a gone Book, or anything else: the line shows in the slot.
    else setShowAlert(true)
    announce('alert', result.message)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void save()
  }

  // Cmd+Enter or Ctrl+Enter in Note or Page: the same submit as Save note.
  const saveFromKeys = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.nativeEvent.isComposing) return
    if (event.target !== noteField.current && event.target !== pageField.current) return
    event.preventDefault()
    // A held key saves one note: its repeats send nothing.
    if (event.repeat) return
    event.currentTarget.requestSubmit()
  }

  // The Delete card note Confirm dialog, stacked over the panel (edit mode).
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showConfirmAlert, setShowConfirmAlert] = useState(false)
  const deleteInFlight = useRef(false)
  const deleteButton = useRef<HTMLButtonElement>(null)
  // Bumped when the dialog closes, so focus returns to Delete once it has unmounted.
  const [refocusDelete, setRefocusDelete] = useState(0)

  useEffect(() => {
    if (refocusDelete > 0) deleteButton.current?.focus()
  }, [refocusDelete])

  const openConfirm = () => {
    if (inFlight.current) return
    setShowAlert(false)
    setShowConfirmAlert(false)
    setConfirming(true)
  }

  const cancelConfirm = () => {
    if (deleteInFlight.current) return
    // A couldn't-save line must not outlive the dialog.
    clearAnnouncements()
    setConfirming(false)
    setRefocusDelete((count) => count + 1)
  }

  const confirmDelete = async () => {
    if (deleteInFlight.current || !note) return
    deleteInFlight.current = true
    clearAnnouncements()
    setShowConfirmAlert(false)
    setDeleting(true)
    const result = await sendDelete(bookId, note.id)
    deleteInFlight.current = false
    if (result.kind === 'ok') {
      onDeleted?.()
      return
    }
    setDeleting(false)
    // Couldn't save, or the note or Book is gone: the line shows inside the dialog.
    setShowConfirmAlert(true)
    announce('alert', result.message)
  }

  const reason = busy ? SAVING_CARD_NOTE : undefined
  const heading = note ? 'Edit card note' : 'Card note'
  const saveButton = (
    <Button type="submit" variant="primary" disabledReason={reason} aria-keyshortcuts="Meta+Enter Control+Enter">
      Save note
    </Button>
  )
  const deleteNote = note && (
    <Button ref={deleteButton} className={styles.delete} disabledReason={reason} onClick={openConfirm}>
      Delete
    </Button>
  )

  return (
    <>
      <dialog
        ref={dialog}
        {...dialogProps}
        className={styles.panel}
        aria-labelledby={headingId}
        data-holds-page={phone ? '' : undefined}
      >
        <form className={styles.form} onSubmit={submit} onKeyDown={saveFromKeys} noValidate>
          {phone ? (
            <FullScreenHeader heading={heading} headingId={headingId} onCancel={dismiss}>
              {saveButton}
            </FullScreenHeader>
          ) : (
            <h2 id={headingId} className={styles.heading}>
              {heading}
            </h2>
          )}
          <div className={`${fieldStyles.field} ${styles.field} ${styles.noteField}`}>
            <div className={fieldStyles.labelRow}>
              <label htmlFor={noteId} className={fieldStyles.label}>
                Note
              </label>
              <span className={fieldStyles.required}>(required)</span>
            </div>
            <textarea
              ref={noteField}
              id={noteId}
              required
              rows={5}
              className={`${fieldStyles.input} ${styles.note}`}
              value={text}
              aria-invalid={errors.text ? 'true' : undefined}
              aria-describedby={errors.text ? noteMessageId : undefined}
              onChange={(event) => setText(event.target.value)}
            />
            {errors.text && (
              <p id={noteMessageId} className={fieldStyles.message}>
                {errors.text}
              </p>
            )}
          </div>
          <div className={styles.line}>
            <TextField
              ref={pageField}
              className={`${styles.field} ${styles.pageField}`}
              label="Page"
              required
              value={page}
              autoComplete="off"
              error={errors.page}
              onChange={(event) => {
                pageChanged.current = true
                setTypedPage(event.target.value)
              }}
            />
            {!note && (
              <div className={styles.addAnotherRow}>
                <label className={styles.addAnother}>
                  <input
                    type="checkbox"
                    className={styles.addAnotherBox}
                    checked={addAnother}
                    onChange={(event) => {
                      setAddAnother(event.target.checked)
                      writeAddAnother(event.target.checked)
                    }}
                  />
                  <span>Add another</span>
                </label>
                {savedCount > 0 && (
                  <span className={styles.savedCount}>
                    {savedCount} {savedCount === 1 ? 'note' : 'notes'} saved
                  </span>
                )}
              </div>
            )}
            {phone && deleteNote}
          </div>
          <div ref={regionSlot} className={styles.regions} data-show-alert={showAlert ? 'true' : undefined} />
          {!phone && (
            <div className={styles.actions}>
              {deleteNote}
              {saveButton}
              <Button onClick={dismiss}>Cancel</Button>
            </div>
          )}
        </form>
      </dialog>
      {confirming && (
        <ConfirmDialog
          heading={DELETE_CARD_NOTE_HEADING}
          lines={[]}
          confirmLabel={DELETE_CARD_NOTE}
          busy={deleting}
          busyReason={DELETING_CARD_NOTE}
          showAlert={showConfirmAlert}
          onConfirm={() => void confirmDelete()}
          onCancel={cancelConfirm}
        />
      )}
    </>
  )
}
