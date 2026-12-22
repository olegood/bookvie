import styles from './FinishedStamp.module.css'

type Size = 'full' | 'mini'

type Props = {
  /**
   * `full`, on covers 140px wide and up (Catalog tiles, the Main book card,
   * Book detail); `mini`, on the 44×64 thumbnails (Up next, the empty Main
   * book card's suggestion, the Stats finished list, sequence rows).
   */
  size: Size
}

/**
 * Each size's geometry, in user units that are CSS px (`viewBox` = `width` ×
 * `height`): the paper, the outer rule's stroke, the inner rule's stroke, and
 * the word's start, baseline and `textLength`.
 */
const GEOMETRY: Record<
  Size,
  {
    width: number
    height: number
    outer: { at: number; stroke: number }
    inner: { at: number; stroke: number }
    word: { x: number; y: number; length: number }
  }
> = {
  full: {
    width: 118,
    height: 31,
    outer: { at: 1, stroke: 2 },
    inner: { at: 3.5, stroke: 1 },
    word: { x: 15, y: 21, length: 88 },
  },
  mini: {
    width: 39.5,
    height: 12.5,
    outer: { at: 0.5, stroke: 1 },
    inner: { at: 1.5, stroke: 1 },
    word: { x: 4, y: 8, length: 31.5 },
  },
}

/**
 * The FINISHED stamp (DESIGN.md → Finished covers and the stamp, AR105): an
 * inline SVG, so it scales only as a whole and the browser's minimum font
 * size can't enlarge its word. Its geometry is fixed here, outside in, one
 * record per size:
 * - `full` (118×31): the paper with its 3px padding, the 2px outer rule
 *   inside the paper's edge, the 1px inner rule around the word, and the
 *   word with 5px 11px 4px padding.
 * - `mini` (39.5×12.5): the paper with its 1px padding, the 1px outer rule
 *   drawn over that padding (so the two rules touch), the 1px inner rule, and
 *   the word with 2px 2px 1px padding, at line height 1.
 *
 * The word's width is fixed as `textLength`, measured in Chromium at the
 * size's token font (88 at 14px, 31.5 at 5.5px), and its baseline is where
 * Chromium sets it in a line-height-1 box. The halo (full only), the colors,
 * the font and the turn come from the `--finished-stamp-*` tokens
 * (FinishedStamp.module.css). Centered on its positioned parent, the visible
 * cover, at the same size whatever the cover's, so it may overhang a short,
 * wide one. `aria-hidden`: the names already say "finished". The same markup
 * in every host.
 */
export default function FinishedStamp({ size }: Props) {
  const { width, height, outer, inner, word } = GEOMETRY[size]
  return (
    <svg
      className={styles[size]}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect className={styles.paper} width={width} height={height} />
      <rect
        className={styles.rule}
        x={outer.at}
        y={outer.at}
        width={width - 2 * outer.at}
        height={height - 2 * outer.at}
        strokeWidth={outer.stroke}
      />
      <rect
        className={styles.rule}
        x={inner.at}
        y={inner.at}
        width={width - 2 * inner.at}
        height={height - 2 * inner.at}
        strokeWidth={inner.stroke}
      />
      <text className={styles.word} x={word.x} y={word.y} textLength={word.length} lengthAdjust="spacing">
        FINISHED
      </text>
    </svg>
  )
}
