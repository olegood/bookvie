import { useCallback, useState, type CSSProperties } from 'react'
import { coverSrc } from '../lib/bookDetail.ts'
import { finishedLook } from '../lib/finishedLook.ts'
import styles from './CoverThumb.module.css'
import FinishedCover, { GRAYED_PICTURE } from './FinishedCover.tsx'
import fade from './finished.module.css'
import typeset from './typesetCover.module.css'

/** The visible picture inside the `img`: its contain rectangle at the bottom center, in CSS px from the box's edge. */
type Picture = { left: number; top: number; width: number; height: number }

type Load = { state: 'loading' } | { state: 'loaded'; picture: Picture } | { state: 'failed' }

type Props = {
  coverFile: string | null
  spineColor: string
  /** The view's `finished`, as is: with `percent`, what `lib/finishedLook` draws, and the typeset cover's variant (read = finished). */
  finished: boolean
  /** The view's `percent`, as is: a finished Book's re-ink level. */
  percent: number | null
}

/**
 * Where a loaded `img`'s picture shows: `object-fit: contain` at the bottom
 * of its content box (inside the hairline), from the file's own size.
 */
function visiblePicture(img: HTMLImageElement): Picture {
  const scale = Math.min(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight)
  const width = img.naturalWidth * scale
  const height = img.naturalHeight * scale
  return {
    left: img.clientLeft + (img.clientWidth - width) / 2,
    top: img.clientTop + img.clientHeight - height,
    width,
    height,
  }
}

/** The re-ink's level as the custom property `.reink` reads. */
function reinkLevel(percent: number): CSSProperties & Record<'--reink-level', string> {
  return { '--reink-level': `${percent}%` }
}

/**
 * A list row's 44 × 64 thumbnail: the stored cover, contained at the bottom
 * with a hairline, or, without a cover or when it fails to load, the typeset
 * cover with no text: read (finished) with its plate, unread as a Catalog
 * tile's. Decorative: the row says what it is. Key it by `coverFile`, so a
 * new cover starts loading again.
 *
 * A finished Book's thumbnail steps back (DESIGN.md → Finished covers and the
 * stamp), from `lib/finishedLook` only:
 * - a picture is grayed once it has loaded, and `components/FinishedCover`
 *   draws its wash, its re-ink (a full-color copy below the level, under the
 *   line) and the mini stamp in a frame over the visible picture, not the
 *   empty part of the box. Nothing is drawn while it loads: the gray, the
 *   frame and the stamp arrive in the render that shows the picture.
 * - a typeset cover is the Book's color faded as a finished spine's
 *   (`components/finished.module.css`), re-inked in full color from the
 *   bottom to a re-read's level, with its plate first and on top at full
 *   strength; the layer adds the mini stamp.
 *
 * The `img`, or the typeset box, stays the outermost 44 × 64 filled element,
 * and the plate its first child.
 */
export default function CoverThumb({ coverFile, spineColor, finished, percent }: Props) {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  // A cached cover can finish before React listens for `load`.
  const imageRef = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth > 0) setLoad({ state: 'loaded', picture: visiblePicture(img) })
  }, [])
  const look = finishedLook(finished, percent)
  if (coverFile === null || load.state === 'failed') {
    if (look === null) {
      return (
        <span className={styles.thumb} aria-hidden="true">
          <span className={`${typeset.typeset} ${typeset.unread}`} />
        </span>
      )
    }
    const style: CSSProperties & Record<'--spine-color', string> = { '--spine-color': spineColor }
    return (
      <span className={styles.thumb} aria-hidden="true">
        <span className={`${typeset.typeset} ${typeset.readFaded} ${fade.faded} ${styles.typesetRead}`} style={style}>
          <span className={styles.plate} />
          {look.reink !== null && (
            <span className={`${styles.reink} ${fade.reinkTypeset}`} style={reinkLevel(look.reink)} />
          )}
        </span>
        <FinishedCover kind="typeset" look={look} stamp="mini" />
      </span>
    )
  }
  const src = coverSrc(coverFile)
  const loaded = load.state === 'loaded'
  const image = loaded ? `${styles.cover} ${styles.coverLoaded}` : styles.cover
  return (
    <span className={loaded ? styles.thumb : `${styles.thumb} ${styles.loading}`} aria-hidden="true">
      <img
        ref={imageRef}
        className={look !== null && loaded ? `${image} ${GRAYED_PICTURE}` : image}
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={(event) => setLoad({ state: 'loaded', picture: visiblePicture(event.currentTarget) })}
        onError={() => setLoad({ state: 'failed' })}
      />
      {look !== null && load.state === 'loaded' && (
        <span className={styles.frame} style={load.picture}>
          <FinishedCover
            kind="picture"
            look={look}
            loaded
            src={src}
            imageClassName={styles.reinkPicture}
            stamp="mini"
          />
        </span>
      )}
    </span>
  )
}
