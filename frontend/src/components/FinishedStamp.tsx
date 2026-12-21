import styles from './FinishedStamp.module.css'

type Props = {
  /** `full`, on covers 140px wide and up (Catalog tiles, the Main book card, Book detail). */
  size: 'full'
}

/**
 * The FINISHED stamp (DESIGN.md → Finished covers and the stamp, AR105): an
 * inline SVG, so it scales only as a whole and the browser's minimum font
 * size can't enlarge its word. Its geometry is fixed here, outside in: the
 * paper (118×31) with its 3px padding, the 2px outer rule inside the paper's
 * edge, the 1px inner rule around the word, and the word FINISHED with
 * 5px 11px 4px padding, its width fixed as `textLength` (measured in
 * Chromium at the token font). The halo, the colors, the font and the turn
 * come from the `--finished-stamp-*` tokens (FinishedStamp.module.css).
 * Centered on its positioned parent, the visible cover, at the same size
 * whatever the cover's, so it may overhang a short, wide one. `aria-hidden`:
 * the names already say "finished". The same markup in every host.
 */
export default function FinishedStamp({ size }: Props) {
  return (
    <svg className={styles[size]} width="118" height="31" viewBox="0 0 118 31" aria-hidden="true" focusable="false">
      <rect className={styles.paper} width="118" height="31" />
      <rect className={styles.rule} x="1" y="1" width="116" height="29" strokeWidth="2" />
      <rect className={styles.rule} x="3.5" y="3.5" width="111" height="24" strokeWidth="1" />
      <text className={styles.word} x="15" y="21" textLength="88" lengthAdjust="spacing">
        FINISHED
      </text>
    </svg>
  )
}
