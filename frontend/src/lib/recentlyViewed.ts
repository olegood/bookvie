// Recently viewed Books, in this browser only (AR83): when Book detail shows
// a Book, its id and the browser's now go under localStorage
// `bookvie.recentlyViewed` as `{"<bookId>": "<ISO-8601>"}`, and Home's merge
// counts that time as a touch. Never sent to the server, never exported.
// Every read and write sits inside try/catch (lib/catalogView's style):
// storage that throws or holds junk means no views.

const STORAGE_KEY = 'bookvie.recentlyViewed'

/** The stored value parsed, when it is a JSON object (not an array or `null`); else `null`. */
function readStored(): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

function write(views: Record<string, unknown>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(views))
  } catch {
    // Storage unavailable: the view just doesn't count on Home.
  }
}

/**
 * The stored views, id to ISO time. An entry whose value isn't a string
 * `Date.parse` reads as a finite time is left out on its own; a missing key,
 * a value that isn't an object, or storage that throws gives `{}`.
 */
export function readRecentlyViewed(): Record<string, string> {
  const stored = readStored()
  if (stored === null) return {}
  return Object.fromEntries(
    Object.entries(stored).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && Number.isFinite(Date.parse(entry[1])),
    ),
  )
}

/** Records a view of `bookId` now, keeping every other stored entry as it is. */
export function recordView(bookId: string): void {
  write({ ...readStored(), [bookId]: new Date().toISOString() })
}

/**
 * Drops the ids `keep` doesn't hold (Books no longer in the library), and
 * writes only when one was dropped. Other entries stay as stored, a bad
 * value under a known id included; a missing key or a value that isn't an
 * object is never written.
 */
export function pruneRecentlyViewed(keep: ReadonlySet<string>): void {
  const stored = readStored()
  if (stored === null) return
  const kept = Object.entries(stored).filter(([id]) => keep.has(id))
  if (kept.length === Object.keys(stored).length) return
  write(Object.fromEntries(kept))
}
