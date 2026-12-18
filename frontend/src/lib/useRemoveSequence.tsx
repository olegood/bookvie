// Remove sequence, from a card or from the open sequence (EXPERIENCE.md →
// Removing a sequence): the Confirm dialog, then `remove-sequence`. Cancel or
// Esc changes nothing; a failure says its line in the dialog, which stays. The
// owner moves focus and speaks once the dialog has closed.

import { useRef, useState, type ReactNode } from 'react'
import { useRemoveSequence as useSendRemoveSequence, type SequenceView } from '../api/index.ts'
import ConfirmDialog from '../components/ConfirmDialog.tsx'
import { announce, clearAnnouncements } from './announce.ts'
import { removeSequenceLine } from './sequences.ts'

type Options = {
  /** The sequences as they are now: another tab may change one while the dialog is open. */
  sequences: readonly SequenceView[]
  onCancelled: (sequence: SequenceView) => void
  /** The sequence, as the dialog named it, is gone and the views have refetched; the dialog has closed unless `staysOpen`. */
  onRemoved: (sequence: SequenceView) => void
  /** The owner navigates away on success, so the dialog goes with the page. */
  staysOpen?: boolean
}

type RemoveSequence = {
  open: (sequence: SequenceView) => void
  /** The request is out, or has succeeded and the owner is leaving. */
  removing: boolean
  dialog: ReactNode
}

export function useRemoveSequence({ sequences, onCancelled, onRemoved, staysOpen = false }: Options): RemoveSequence {
  const send = useSendRemoveSequence()
  const [opened, setOpened] = useState<SequenceView | null>(null)
  const [busy, setBusy] = useState(false)
  const [showAlert, setShowAlert] = useState(false)
  // A press while one is in flight is ignored even before `busy` renders.
  const inFlight = useRef(false)

  const shown = opened === null ? null : (sequences.find((sequence) => sequence.id === opened.id) ?? opened)

  const open = (sequence: SequenceView) => {
    setShowAlert(false)
    setOpened(sequence)
  }

  const cancel = () => {
    if (inFlight.current || opened === null) return
    // A couldn't-save line must not outlive the dialog.
    clearAnnouncements()
    setOpened(null)
    onCancelled(opened)
  }

  const confirm = async () => {
    if (inFlight.current || shown === null) return
    inFlight.current = true
    clearAnnouncements()
    setShowAlert(false)
    setBusy(true)
    const result = await send(shown.id)
    if (result.kind === 'ok' && staysOpen) {
      onRemoved(shown)
      return
    }
    inFlight.current = false
    setBusy(false)
    if (result.kind === 'ok') {
      setOpened(null)
      onRemoved(shown)
      return
    }
    setShowAlert(true)
    announce('alert', result.message)
  }

  const dialog = shown && (
    <ConfirmDialog
      heading={`Remove ${shown.name}?`}
      lines={[removeSequenceLine(shown.books.length)]}
      confirmLabel="Remove sequence"
      busy={busy}
      busyReason="Removing the sequence."
      showAlert={showAlert}
      onConfirm={() => void confirm()}
      onCancel={cancel}
    />
  )

  return { open, removing: busy, dialog }
}
