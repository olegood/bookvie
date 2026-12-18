import { useCallback, useState, type CSSProperties } from 'react'
import { coverSrc } from '../lib/bookDetail.ts'
import styles from './CoverThumb.module.css'
import typeset from './typesetCover.module.css'

type CoverState = 'loading' | 'loaded' | 'failed'

type Props = {
  coverFile: string | null
  spineColor: string
  /** Read or unread, for the typeset cover. */
  finished: boolean
}

/**
 * A list row's 44 × 64 thumbnail: the stored cover, contained at the bottom
 * with a hairline, or, without a cover or when it fails to load, the typeset
 * cover with no text: read in the Book's spine color with its plate, unread as
 * a Catalog tile's. Decorative: the row says what it is. Key it by
 * `coverFile`, so a new cover starts loading again.
 */
export default function CoverThumb({ coverFile, spineColor, finished }: Props) {
  const [state, setState] = useState<CoverState>('loading')
  // A cached cover can finish before React listens for `load`.
  const imageRef = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth > 0) setState('loaded')
  }, [])
  if (coverFile === null || state === 'failed') {
    const style: CSSProperties & Record<'--typeset-color', string> = { '--typeset-color': spineColor }
    return (
      <span className={styles.thumb} aria-hidden="true">
        <span className={`${typeset.typeset} ${finished ? typeset.read : typeset.unread}`} style={style}>
          {finished && <span className={styles.plate} />}
        </span>
      </span>
    )
  }
  return (
    <span className={state === 'loaded' ? styles.thumb : `${styles.thumb} ${styles.loading}`} aria-hidden="true">
      <img
        ref={imageRef}
        className={state === 'loaded' ? `${styles.cover} ${styles.coverLoaded}` : styles.cover}
        src={coverSrc(coverFile)}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setState('loaded')}
        onError={() => setState('failed')}
      />
    </span>
  )
}
