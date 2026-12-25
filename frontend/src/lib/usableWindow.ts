// The usable window ends at the bottom bar on the phone (AR120).

/**
 * How many px at the window's bottom belong to the bottom bar: the root's
 * `scroll-padding-bottom`, which `styles/base.css` sets in the phone layout
 * only (the bar's height and room for a focus ring). 0 on the desktop (`auto`).
 */
export function bottomInset(): number {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0
}
