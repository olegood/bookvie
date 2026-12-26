// The lifecycle every dialog shares (the Duplicate dialog, the Confirm
// dialog, the Start dialog): a native `<dialog>`, opened with `showModal()`
// unless `modal` is false, for as long as it is mounted, so the page or panel
// behind a modal one is inert; the
// shell's live regions adopted into the dialog's region slot while it is
// open, and emptied on open; the default focus; Tab and Shift+Tab cycling
// between its buttons and fields; Esc and any native close routed to
// `onDismiss`. An `alertdialog` by default; the Start dialog, which holds a
// field, is a plain `dialog`. The Card notes pile keeps its own `status`, so
// it opts out of adopting the shell's regions. On the phone the pile also opens
// with `show()`: the page isn't made inert here, and Tab goes on to the bar.

import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject, type SyntheticEvent } from 'react'
import { adoptRegions, clearAnnouncements, releaseRegions } from './announce.ts'

type Options = {
  /** Esc, or a native close that skipped `cancel`: the owner decides what closing means. */
  onDismiss: () => void
  /** The element that takes focus on open; by default the dialog's first button. */
  initialFocus?: RefObject<HTMLElement | null>
  /** `alertdialog` (the default) or, for a dialog that holds a form field, `dialog`. */
  role?: 'alertdialog' | 'dialog'
  /** Move the shell's live regions into `regionSlot` and empty them on open (the default). */
  adoptRegions?: boolean
  /**
   * Open with `showModal()` and keep Tab inside (the default), or with `show()` and leave Tab alone. With
   * `false` the owner makes what is behind `inert` and sets `closedby="closerequest"`: without it, Esc and
   * Back don't close the dialog.
   */
  modal?: boolean
}

type AlertDialog = {
  dialog: RefObject<HTMLDialogElement | null>
  regionSlot: RefObject<HTMLDivElement | null>
  /** Spread onto the `<dialog>`. */
  dialogProps: {
    role: 'alertdialog' | 'dialog'
    onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
    onClose: (event: SyntheticEvent<HTMLDialogElement>) => void
  }
}

const isRadio = (element: Element | null): element is HTMLInputElement =>
  element instanceof HTMLInputElement && element.type === 'radio'

// A radio group is one Tab stop: its checked radio, or the first while none is checked. Every other
// control is its own.
function tabStop(element: HTMLElement, controls: readonly HTMLElement[]): HTMLElement {
  if (!isRadio(element)) return element
  const group = controls.filter(isRadio).filter((radio) => radio.name === element.name)
  return group.find((radio) => radio.checked) ?? group[0] ?? element
}

// Tab and Shift+Tab cycle between the dialog's buttons and fields.
function keepFocusInside(event: KeyboardEvent<HTMLDialogElement>): void {
  if (event.key !== 'Tab') return
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, input, textarea'))
  const stops = controls.filter((control) => tabStop(control, controls) === control)
  const first = stops[0]
  const last = stops.at(-1)
  if (!first || !last) return
  // Whichever radio holds focus, it counts as its group.
  const focused = document.activeElement
  const active = focused instanceof HTMLElement ? tabStop(focused, controls) : null
  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

export function useAlertDialog({
  onDismiss,
  initialFocus,
  role = 'alertdialog',
  adoptRegions: adopt = true,
  modal = true,
}: Options): AlertDialog {
  const dialog = useRef<HTMLDialogElement>(null)
  const regionSlot = useRef<HTMLDivElement>(null)
  // Read at open only: the default focus never moves while the dialog is up.
  const focusTarget = useRef(initialFocus)
  const adopting = useRef(adopt)
  const asModal = useRef(modal)

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return
    if (!element.open) {
      if (asModal.current) element.showModal()
      else element.show()
    }
    const slot = adopting.current ? regionSlot.current : null
    if (slot) adoptRegions(slot)
    if (adopting.current) clearAnnouncements()
    const target = focusTarget.current?.current ?? element.querySelector<HTMLButtonElement>('button')
    target?.focus()
    return () => {
      if (slot) releaseRegions(slot)
      if (element.open) element.close()
    }
  }, [])

  return {
    dialog,
    regionSlot,
    dialogProps: {
      role,
      onKeyDown: (event) => {
        if (asModal.current) keepFocusInside(event)
      },
      onCancel: (event) => {
        // Esc goes to the owner; whatever is behind (a panel) stays open.
        event.preventDefault()
        event.stopPropagation()
        onDismiss()
      },
      // A native close that skips `cancel` still reaches the owner; a queued
      // close that lands after a StrictMode reopen is stale and ignored.
      onClose: (event) => {
        event.stopPropagation()
        if (!event.currentTarget.open) onDismiss()
      },
    },
  }
}
