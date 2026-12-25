// The phone layout (FR-34, AD-25; EXPERIENCE.md → Phone layout): its one
// condition and the one hook that reads it. CSS repeats the condition as a
// literal in `@media`; `scripts/phone-layout.test.mjs` fails on any other
// width or pointer condition under `src/`, and on other code asking
// `matchMedia` about either.

import { useSyncExternalStore } from 'react'

/** A narrow window whose main pointer is a finger. A narrowed or zoomed desktop window doesn't match. */
export const PHONE_LAYOUT = '(width < 1024px) and (pointer: coarse)'

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(PHONE_LAYOUT)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const matches = () => window.matchMedia(PHONE_LAYOUT).matches

/**
 * Whether the phone layout applies, live as the window changes. Only for a
 * content order, a role, a name, a default or a behavior that differs; a size,
 * a color or a position is CSS's.
 */
export function usePhoneLayout(): boolean {
  return useSyncExternalStore(subscribe, matches)
}
