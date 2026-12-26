// Where the Card notes pile renders (AR118): one element the shell always
// keeps, after `main` and before the bottom bar, in both layouts. The shell
// registers it, as it does the live regions (`lib/announce`). The open pile
// registers how to leave it, for the bar, which stays usable beside it.

let host: HTMLElement | null = null
let leave: (() => void) | null = null

/** Called by the shell with the host, and with `null` on unmount. */
export function registerPileHost(element: HTMLElement | null): void {
  host = element
}

/** The host, there as long as the shell is. */
export function pileHost(): HTMLElement | null {
  return host
}

/** What the shell shows before the host, so behind the pile: its header and `main`. */
export function behindPile(): HTMLElement[] {
  const siblings = Array.from(host?.parentElement?.children ?? [])
  return siblings
    .slice(
      0,
      siblings.findIndex((element) => element === host),
    )
    .filter((element) => element instanceof HTMLElement)
}

/** Called by the open pile with how to leave it, and with `null` once it is closed. */
export function registerPileLeave(how: (() => void) | null): void {
  leave = how
}

/** Closes the pile at once, if one is open, moving neither focus nor the page. */
export function leavePile(): void {
  leave?.()
}
