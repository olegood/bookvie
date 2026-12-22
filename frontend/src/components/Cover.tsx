import { useCallback, useState } from 'react'
import { coverSrc } from '../lib/bookDetail.ts'
import { finishedLook } from '../lib/finishedLook.ts'
import styles from './Cover.module.css'
import FinishedCover, { GRAYED_PICTURE } from './FinishedCover.tsx'

const SIZES = {
  main: { width: 200, height: 300 },
  thumb: { width: 44, height: 64 },
} as const

type CoverState = 'loading' | 'loaded' | 'failed'

type CoverProps = {
  coverFile: string | null
  title: string
  size?: keyof typeof SIZES
  /** The view's `finished`, as is: with `percent`, what `lib/finishedLook` draws, at both sizes. */
  finished?: boolean
  /** The view's `percent`: a finished Book's re-ink level. */
  percent?: number | null
}

/**
 * A Book's cover (DESIGN.md → Book detail, Main book card): an `img` "Cover
 * of *Title*", or the no-cover placeholder (`role="img"` "No cover"), which
 * is not interactive since the title is beside it. `main` is 200×300;
 * `thumb` is the 44×64 thumbnail of the Up next pane and the empty Main book
 * card's suggestion.
 *
 * The `img` sits in a frame exactly its rectangle and keeps its name and size
 * while it loads; a file that fails to load becomes the placeholder. A
 * finished Book's cover is drawn by `components/FinishedCover` (DESIGN.md →
 * Finished covers and the stamp): a picture grayed, washed and stamped once
 * it has loaded, re-inked on a re-read; the placeholder stamped. The stamp is
 * the full one at `main` and the mini one at `thumb`.
 */
export default function Cover({ coverFile, title, size = 'main', finished = false, percent = null }: CoverProps) {
  const thumb = size === 'thumb'
  // The load state of the file it was set for, so a new cover starts loading again.
  const [load, setLoad] = useState<{ file: string | null; state: CoverState }>({ file: coverFile, state: 'loading' })
  const state = load.file === coverFile ? load.state : 'loading'
  // A cached cover can finish before React listens for `load`.
  const imageRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (img && img.complete && img.naturalWidth > 0) setLoad({ file: coverFile, state: 'loaded' })
    },
    [coverFile],
  )
  const look = finishedLook(finished, percent)
  const stamp = thumb ? 'mini' : 'full'
  if (coverFile !== null && state !== 'failed') {
    const { width, height } = SIZES[size]
    const loaded = state === 'loaded'
    const src = coverSrc(coverFile)
    const image = [styles.cover, thumb && styles.thumb].filter(Boolean).join(' ')
    // Keyed by the file, so a new cover starts with a fresh img, never the old picture ungrayed while it loads.
    return (
      <span key={coverFile} className={[styles.frame, thumb && styles.frameThumb].filter(Boolean).join(' ')}>
        <img
          ref={imageRef}
          className={look !== null && loaded ? `${image} ${GRAYED_PICTURE}` : image}
          src={src}
          alt={`Cover of ${title}`}
          width={width}
          height={height}
          onLoad={() => setLoad({ file: coverFile, state: 'loaded' })}
          onError={() => setLoad({ file: coverFile, state: 'failed' })}
        />
        {look !== null && (
          <FinishedCover kind="picture" look={look} loaded={loaded} src={src} imageClassName={image} stamp={stamp} />
        )}
      </span>
    )
  }
  return (
    <div
      className={[styles.noCover, thumb && styles.thumb, thumb && styles.noCoverThumb].filter(Boolean).join(' ')}
      role="img"
      aria-label="No cover"
    >
      <span className={styles.titleBar} />
      <span className={`${styles.titleBar} ${styles.titleBarShort}`} />
      {look !== null && <FinishedCover kind="placeholder" look={look} stamp={stamp} />}
    </div>
  )
}
