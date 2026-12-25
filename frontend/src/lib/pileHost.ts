// Where the Card notes pile renders (AR118): one element the shell always
// keeps, after `main` and before the bottom bar, in both layouts. The shell
// registers it, as it does the live regions (`lib/announce`).

let host: HTMLElement | null = null

/** Called by the shell with the host, and with `null` on unmount. */
export function registerPileHost(element: HTMLElement | null): void {
  host = element
}

/** The host, there as long as the shell is. */
export function pileHost(): HTMLElement | null {
  return host
}
