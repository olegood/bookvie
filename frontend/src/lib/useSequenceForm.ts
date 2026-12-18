// What the two sequence dialogs with a Name field share (EXPERIENCE.md →
// Naming and renaming): one save at a time, with Esc and Cancel ignored while
// it is out; a message on Name, which takes focus, or any other failure as a
// line above the buttons. The server trims and checks the name.

import { useRef, useState, type RefObject } from 'react'
import type { IntentResult } from '../api/index.ts'
import { announce, clearAnnouncements } from './announce.ts'
import { useAlertDialog } from './useAlertDialog.ts'

const NAME = 'name'

type Options = {
  nameField: RefObject<HTMLInputElement | null>
  /** Takes focus on open. */
  initialFocus: RefObject<HTMLInputElement | null>
  onCancel: () => void
}

export function useSequenceForm({ nameField, initialFocus, onCancel }: Options) {
  const [nameError, setNameError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showAlert, setShowAlert] = useState(false)
  // A press while one is in flight is ignored even before `busy` renders.
  const inFlight = useRef(false)

  const dismiss = () => {
    if (inFlight.current) {
      // Esc is ignored in flight; a native close that slipped past `cancel` is undone.
      const element = dialog.current
      if (element && !element.open) element.showModal()
      return
    }
    // A couldn't-save line must not outlive the dialog.
    clearAnnouncements()
    onCancel()
  }
  const { dialog, regionSlot, dialogProps } = useAlertDialog({ onDismiss: dismiss, initialFocus, role: 'dialog' })

  /** Empties the last outcome, before a new one. */
  const clear = () => {
    clearAnnouncements()
    setShowAlert(false)
    setNameError(null)
  }

  /** Sends the save unless one is out; `onSaved` gets its answer, with the views refetched. */
  const submit = async (
    send: () => Promise<IntentResult>,
    onSaved: (result: IntentResult & { kind: 'ok' }) => void,
  ): Promise<void> => {
    if (inFlight.current) return
    inFlight.current = true
    clear()
    setBusy(true)
    const result = await send()
    if (result.kind === 'ok') {
      onSaved(result)
      return
    }
    inFlight.current = false
    setBusy(false)
    const onName = result.kind === 'refusal' ? result.fields.find((error) => error.field === NAME) : undefined
    if (onName !== undefined && nameField.current !== null) {
      setNameError(onName.message)
      nameField.current.focus()
      announce('alert', onName.message)
      return
    }
    setShowAlert(true)
    announce('alert', result.message)
  }

  return { dialog, dialogProps, regionSlot, showAlert, nameError, busy, clear, submit, dismiss }
}
