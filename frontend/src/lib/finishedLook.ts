// The finished look (AR102, EXPERIENCE.md → Finished fade): the one place a
// view's two facts, `finished` and `percent`, turn into what a finished Book's
// spine, cover, glyph or segment draws. Every surface calls it; none reads the
// Book's role, page or Readings to decide the look. Only the finish moment
// overrides it, on Home's slice and pane (AR107), and before it Home's hold
// of a re-read's re-ink: the slice passes the held percent for the view's.

/** What a finished Book draws: faded, stamped (covers only) and the re-ink level, or `null` for none. */
export type FinishedLook = {
  /** The fill fades toward the theme's `shelf-wall` (`components/finished.module.css`). */
  faded: true
  /** A cover carries the FINISHED stamp; spines, glyphs and segments never do. */
  stamped: true
  /** The current re-read's percent, drawn in full color from the plank (or the left) with the
   *  `reink-line`; `null` with no re-ink and no line (0%, queued in Up next, no current Reading). */
  reink: number | null
}

/** The look of a Book from its view's `finished` and `percent`; `null` when it was never finished. */
export function finishedLook(finished: boolean, percent: number | null): FinishedLook | null {
  if (!finished) return null
  return { faded: true, stamped: true, reink: percent !== null && percent > 0 ? percent : null }
}
