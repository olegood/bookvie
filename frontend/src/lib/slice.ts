// Home's bookcase slice (EXPERIENCE.md → Bookcase → Home slice, UX-DR115):
// a run of Books, the head (Main, then Up next) then every other Book by its
// last touch, newest first (AR81), packed into rows at the current width,
// the first 3 rows kept. Pure functions, so they can be unit-tested; the e2e
// spec's `packRun` is the same rule.

/** The most rows the slice shows. */
export const SLICE_ROWS = 3

/** Spines per row: `max(1, floor((W + gap) / (spine + gap)))` for content width `W`. */
export function rowCapacity(width: number, spine: number, gap: number): number {
  return Math.max(1, Math.floor((width + gap) / (spine + gap)))
}

/** An ISO 8601 time's instant in milliseconds; one `Date.parse` can't read sorts last. */
function instant(value: string | undefined): number {
  const ms = value === undefined ? NaN : Date.parse(value)
  return Number.isNaN(ms) ? -Infinity : ms
}

/**
 * Home's run (AR81): the server's `priority` merged with the recently viewed
 * times. The head (the priority ids not in `lastTouched`) keeps its places,
 * first; every other id is placed by the later of its `lastTouched` and
 * `viewed` times, compared as instants, newest first, with a stable sort, so
 * equal times keep the server's order. Ids `inView` rejects are ignored, and
 * no touch is derived here. `viewed` is this browser's recently viewed times
 * (lib/recentlyViewed, Story 18.3).
 */
export function homeRun(
  priority: readonly string[],
  lastTouched: Readonly<Record<string, string>>,
  viewed: Readonly<Record<string, string>>,
  inView: (id: string) => boolean,
): string[] {
  const touched = (id: string) => Object.hasOwn(lastTouched, id)
  const shown = priority.filter(inView)
  const head = shown.filter((id) => !touched(id))
  const rest = shown
    .filter(touched)
    .map((id) => ({ id, at: Math.max(instant(lastTouched[id]), instant(viewed[id])) }))
    .sort((a, b) => (a.at === b.at ? 0 : b.at > a.at ? 1 : -1))
  return [...head, ...rest.map((item) => item.id)]
}

/**
 * The slice's rows as displayed: `run` packed into rows of `k` (a capacity
 * under 1 counts as 1), the first `SLICE_ROWS` kept. A run that fills fewer
 * rows shows fewer.
 */
export function sliceRows(run: readonly string[], k: number): string[][] {
  const size = Math.max(1, Math.floor(k))
  const rows: string[][] = []
  for (let start = 0; start < run.length && rows.length < SLICE_ROWS; start += size) {
    rows.push(run.slice(start, start + size))
  }
  return rows
}
