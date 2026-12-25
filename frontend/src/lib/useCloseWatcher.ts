// Android's Back on the phone (AR117): a non-modal overlay (the "⋯" menu, the
// Spine popover) holds one `CloseWatcher` while it is open, so Back, like Esc,
// is a close request to it and never a step in history. The desktop makes none.

import { useEffect, useRef, type RefObject } from 'react'
import { usePhoneLayout } from './phoneLayout.ts'

/**
 * While `open` on the phone, a close request (Back, Esc) calls `onClose`, the
 * function the overlay's own Esc runs. One watcher per opening, whatever
 * re-renders meanwhile. The returned ref is true while the watcher is live:
 * the overlay's Escape handler must then return without `preventDefault()`, or
 * Chrome drops the close request.
 */
export function useCloseWatcher(open: boolean, onClose: () => void): RefObject<boolean> {
  const phone = usePhoneLayout()
  const live = useRef(false)
  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  })

  useEffect(() => {
    if (!open || !phone || typeof CloseWatcher === 'undefined') return
    const watcher = new CloseWatcher()
    live.current = true
    watcher.addEventListener('close', () => {
      live.current = false
      latest.current()
    })
    return () => {
      live.current = false
      watcher.destroy()
    }
  }, [open, phone])

  return live
}
