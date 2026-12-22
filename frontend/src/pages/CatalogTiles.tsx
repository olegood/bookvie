import { useCallback, useMemo, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router'
import type { ShelfBook } from '../api/index.ts'
import FavouriteStar from '../components/FavouriteStar.tsx'
import FinishedCover, { GRAYED_PICTURE } from '../components/FinishedCover.tsx'
import fade from '../components/finished.module.css'
import typeset from '../components/typesetCover.module.css'
import { coverSrc } from '../lib/bookDetail.ts'
import { spineNames, tilesName } from '../lib/catalog.ts'
import { finishedLook, type FinishedLook } from '../lib/finishedLook.ts'
import type { FavouriteFlow } from '../lib/useFavourite.ts'
import styles from './CatalogTiles.module.css'

type Props = {
  /** Already in display order. */
  books: readonly ShelfBook[]
  /** The ids of the Books that pass Search titles and the filters; the rest are hidden. */
  shown: ReadonlySet<string>
  /** What shows in place of the grid when no Book is shown. */
  noMatch: ReactNode
  /** The Book whose cover box carries the highlight ring, if any. */
  highlightId: string | null
  /** What gets focus after an add, by Book id: here, the tile links. */
  focusTargets: RefObject<Map<string, HTMLElement>>
  /** The favourite star's flow, the Catalog's (shared with List and the Bookcase). */
  favourite: FavouriteFlow
}

type CoverState = 'loading' | 'loaded' | 'failed'

/** The re-ink's level as the custom property `.typesetReink` reads. */
function reinkLevel(percent: number): CSSProperties & Record<'--reink-level', string> {
  return { '--reink-level': `${percent}%` }
}

type TypesetCoverProps = {
  title: string
  /** The first author; an empty one leaves its line out. */
  author: string
  /** The Book's finished look (`lib/finishedLook`): read when there is one, else unread. */
  look: FinishedLook | null
  color: string
}

/**
 * The typeset cover (DESIGN.md → Catalog tile → Typeset cover), for a Book
 * without a cover or whose cover fails to load. Read: the Book's spine color
 * faded as a finished spine's (`components/finished.module.css`), re-inked in
 * full color up to a re-read's level, a `spine-edge` hairline, and a
 * `spine-label-strip` plate at full strength over the fill and the re-ink,
 * holding the title and the first author, so no text sits straight on the
 * color. Unread: an unread spine seen from the front, the same text in
 * `spine-unread-text` with no plate. Inside the tile's `aria-hidden` box, so
 * the link's name doesn't change.
 */
function TypesetCover({ title, author, look, color }: TypesetCoverProps) {
  const style: CSSProperties & Record<'--spine-color', string> = { '--spine-color': color }
  return (
    <div
      className={
        look !== null ? `${typeset.typeset} ${typeset.readFaded} ${fade.faded}` : `${typeset.typeset} ${typeset.unread}`
      }
      style={look !== null ? style : undefined}
    >
      {look !== null && look.reink !== null && (
        <span className={`${styles.typesetReink} ${fade.reinkTypeset}`} style={reinkLevel(look.reink)} />
      )}
      <div className={look !== null ? `${styles.plate} ${styles.plateRead}` : styles.plate}>
        <span className={styles.typesetTitle}>{title}</span>
        {author !== '' && <span className={styles.typesetAuthor}>{author}</span>}
      </div>
    </div>
  )
}

type TileCoverProps = {
  coverFile: string | null
  title: string
  firstAuthor: string
  /** The catalog view's `finished` and `percent`, as is: what `lib/finishedLook` draws, and the typeset cover's variant. */
  finished: boolean
  percent: number | null
  spineColor: string
}

/**
 * The cover inside a tile's box: the stored cover, shown whole at the bottom
 * of the box once it loads (flat `surface-inset` with a hairline until then),
 * or the typeset cover without a cover or when the file isn't an image.
 * Keyed by `coverFile`, so a new cover starts loading again.
 *
 * A finished Book's cover is drawn by `components/FinishedCover` over the
 * visible cover: the frame that hugs the loaded `img`, grayed, washed and
 * stamped, or the box over the faded typeset cover, stamped. Nothing while
 * the cover is loading, since there's no visible cover yet: the gray and the
 * stamp arrive with it.
 */
function TileCover({ coverFile, title, firstAuthor, finished, percent, spineColor }: TileCoverProps) {
  const [state, setState] = useState<CoverState>('loading')
  // A cached cover can finish before React listens for `load`.
  const imageRef = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth > 0) setState('loaded')
  }, [])
  const look = finishedLook(finished, percent)
  if (coverFile === null || state === 'failed') {
    return (
      <div className={styles.box} aria-hidden="true">
        <TypesetCover title={title} author={firstAuthor} look={look} color={spineColor} />
        {look !== null && <FinishedCover kind="typeset" look={look} stamp="full" />}
      </div>
    )
  }
  const loaded = state === 'loaded'
  const src = coverSrc(coverFile)
  const image = loaded ? `${styles.cover} ${styles.coverLoaded}` : styles.cover
  return (
    <div className={loaded ? styles.box : `${styles.box} ${styles.loading}`} aria-hidden="true">
      {/* Exactly the img's rectangle, so the finished look lies over the visible cover. */}
      <span className={styles.frame}>
        <img
          ref={imageRef}
          className={look !== null && loaded ? `${image} ${GRAYED_PICTURE}` : image}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('failed')}
        />
        {look !== null && (
          <FinishedCover kind="picture" look={look} loaded={loaded} src={src} imageClassName={image} stamp="full" />
        )}
      </span>
    </div>
  )
}

/**
 * The reading bar (DESIGN.md → Catalog tile → Reading bar): an `accent-soft`
 * track the box's width, filled with `accent` from the left to the catalog
 * view's `percent`, as is (never recomputed from the pages).
 */
function ReadingBar({ percent }: { percent: number }) {
  return (
    <div className={styles.bar}>
      <div className={styles.barFill} style={{ width: `${percent}%` }} />
    </div>
  )
}

/**
 * The Tiles view (DESIGN.md → Catalog tile, Layout → Tiles): a grid of
 * covers in the Catalog's sort, each tile one link to its Book detail, named
 * like its spine. Tiles of Books that Search titles or the filter chips leave
 * out are `hidden`, and the grid closes up. A finished Book's cover is gray
 * (or faded, typeset) and stamped FINISHED, and a Book with a `percent`
 * carries a reading bar; both are `aria-hidden`, since the link's name
 * already says the status. A Book without a cover, or whose cover fails to
 * load, gets a typeset cover instead.
 *
 * Each tile's favourite star ("Favourite *Title*") is a sibling after its
 * link, placed at the cover box's top left: Tab goes link, star, next tile.
 * Starred, it always shows; unstarred, it is drawn only while the pointer is
 * over the tile or focus is inside it.
 */
export default function CatalogTiles({ books, shown, noMatch, highlightId, focusTargets, favourite }: Props) {
  // Named over every Book, shown or not, so a twin's name never changes with a search or a filter.
  const names = useMemo(() => spineNames(books), [books])
  const none = !books.some((book) => shown.has(book.id))
  return (
    <>
      {none && <p className={styles.noMatch}>{noMatch}</p>}
      <ul role="list" aria-label={tilesName(books.length)} className={styles.grid} hidden={none}>
        {books.map((book) => (
          <li key={book.id} className={styles.item} hidden={!shown.has(book.id)}>
            <Link
              to={`/book/${encodeURIComponent(book.id)}`}
              aria-label={names.get(book.id)}
              className={book.id === highlightId ? `${styles.link} ${styles.highlight}` : styles.link}
              ref={(link) => {
                const targets = focusTargets.current
                if (link) targets.set(book.id, link)
                return () => {
                  if (targets.get(book.id) === link) targets.delete(book.id)
                }
              }}
            >
              <TileCover
                key={book.coverFile ?? ''}
                coverFile={book.coverFile}
                title={book.title}
                firstAuthor={book.firstAuthor}
                finished={book.finished}
                percent={book.percent}
                spineColor={book.spineColor}
              />
              <div className={styles.slot} aria-hidden="true">
                {book.percent !== null && <ReadingBar percent={book.percent} />}
              </div>
              <div className={styles.caption}>
                <span className={styles.title}>{book.title}</span>
                <span className={styles.author}>{book.firstAuthor}</span>
              </div>
            </Link>
            <FavouriteStar
              favourite={book.favourite}
              label={`Favourite ${book.title}`}
              variant="tile"
              className={styles.star}
              onPress={() => favourite.press({ id: book.id, title: book.title }, !book.favourite)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
