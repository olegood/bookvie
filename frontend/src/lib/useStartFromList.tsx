// Start reading and Resume in a list of Books (the Sequences page, the open
// sequence): each opens the Start dialog, and Cancel or Esc returns focus to
// the button that was pressed, else to the page's `h1` when a refetch has
// taken the button away.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import StartDialog from '../components/StartDialog.tsx'

type StartFromList = {
  open: (bookId: string, opener: HTMLElement) => void
  dialog: ReactNode
}

export function useStartFromList(): StartFromList {
  const [starting, setStarting] = useState<string | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  // Bumped when the dialog is cancelled, so focus returns once it has unmounted.
  const [cancels, setCancels] = useState(0)

  useEffect(() => {
    if (cancels === 0) return
    const target = opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>('main h1')
    target?.focus()
  }, [cancels])

  const cancel = useCallback(() => {
    setStarting(null)
    setCancels((count) => count + 1)
  }, [])

  const open = (bookId: string, from: HTMLElement) => {
    opener.current = from
    setStarting(bookId)
  }

  return { open, dialog: starting !== null && <StartDialog bookId={starting} onCancel={cancel} /> }
}
