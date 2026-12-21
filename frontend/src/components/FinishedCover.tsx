import type { CSSProperties } from 'react'
import type { FinishedLook } from '../lib/finishedLook.ts'
import styles from './FinishedCover.module.css'
import fade from './finished.module.css'
import FinishedStamp from './FinishedStamp.tsx'

/**
 * The class a host puts on a finished picture's own `img` once it has loaded:
 * the gray (`--finished-cover-filter`), under this layer's wash.
 */
export const GRAYED_PICTURE = styles.grayed

type Props =
  | {
      /** A picture cover: the host grays its `img` (`--finished-cover-filter`); this layer washes it. */
      kind: 'picture'
      look: FinishedLook
      /** The host's load state: nothing is drawn over a picture until it has loaded. */
      loaded: boolean
      /** The picture's address, for the re-ink's full-color copy. */
      src: string
      /** The host's class for its loaded `img`, so the copy lies exactly over it. */
      imageClassName: string
    }
  | {
      /** A typeset cover (the host fades and re-inks its own fill) or the no-cover placeholder: the stamp only. */
      kind: 'typeset' | 'placeholder'
      look: FinishedLook
    }

/**
 * A finished big cover's layer (DESIGN.md → Finished covers and the stamp,
 * AR104): drawn by `components/Cover` and the Catalog's tiles from
 * `lib/finishedLook`, inside the host's frame that hugs the visible cover,
 * and `aria-hidden`, so each cover keeps its one named image. A picture gets
 * the wall's wash over it and, on a re-read, a full-color copy of itself
 * below the re-ink level (0% at the visible cover's bottom edge) under the
 * `reink-line`. Every kind gets the full FINISHED stamp, centered on top.
 * Drawn at once, with no motion, and only once a picture has loaded, so the
 * stamp and the gray arrive with it and never move.
 */
export default function FinishedCover(props: Props) {
  if (props.kind === 'picture' && !props.loaded) return null
  const { reink } = props.look
  const level: (CSSProperties & Record<'--reink-level', string>) | undefined =
    reink === null ? undefined : { '--reink-level': `${reink}%` }
  return (
    <span className={styles.layer} aria-hidden="true" style={level}>
      {props.kind === 'picture' && (
        <>
          <span className={`${styles.fill} ${fade.wash}`} />
          {reink !== null && (
            <>
              <img className={`${props.imageClassName} ${styles.reinkCopy}`} src={props.src} alt="" decoding="sync" />
              <span className={`${styles.level} ${fade.reinkLine}`} />
            </>
          )}
        </>
      )}
      <FinishedStamp size="full" />
    </span>
  )
}
