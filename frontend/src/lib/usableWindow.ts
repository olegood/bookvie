// The usable window ends at the bottom bar on the phone (AR120).

/**
 * How many px at the window's bottom belong to the bottom bar: the root's
 * `scroll-padding-bottom`, which `styles/base.css` sets in the phone layout
 * only (the bar's height and room for a focus ring). 0 on the desktop (`auto`).
 */
export function bottomInset(): number {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0
}

/**
 * On the phone, scrolls `element` the least it takes to be clear of the bottom
 * bar, or of a dialog's stuck buttons (the scroll paddings in `styles/base.css`).
 * Does nothing on the desktop, or when it is already in view.
 */
export function bringIntoView(element: Element | null): void {
  if (bottomInset() > 0) element?.scrollIntoView({ block: 'nearest' })
}
