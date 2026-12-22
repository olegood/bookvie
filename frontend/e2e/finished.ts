// Shared by the Epic 20 specs (Story 20.1 on): the finished fade as DESIGN.md's
// `components.finished` gives it, in the two forms a leaf can compare.
//
// - `fadedFill`: the computed style of a probe element styled with the same
//   `color-mix(in srgb, …)` the app must use. Chromium reports a `color-mix()`
//   background as `color(srgb r g b)`, never `rgb()` (Epic 20 gate), so a
//   faded fill is never written as an `rgb()` string.
// - `fadedRgb` and `fadedCss`: the mix worked out by hand, rounded to whole
//   channels, for reading pixels (`measureFill`, `paintOf`), where the browser
//   has already rounded it.
//
// The share comes from DESIGN.md (`spine-fade`, the share of the wall) and the
// wall from its `shelf-wall` colors, so a changed token moves every leaf.
// Nothing here is an `rgb()` constant, so `library-colors.spec.ts`'s map of
// `library.ts`'s colors doesn't need it.

import type { Locator, Page } from '@playwright/test'
import type { Column } from './bookcase.ts'
import { twoFrames } from './finish-moment.ts'
import { LEFT_HAND } from './home.ts'
import { designColor, designComponentValue, rgbOf } from './library.ts'
import { near, type Rect, type Rgb, rgbOf as tupleOf } from './tile-marks.ts'
import { pixelsAt } from './typeset-covers.ts'

export type Scheme = 'light' | 'dark'

/** A `components.finished` percentage as a share: `50%` is 0.5. */
function finishedShare(key: string): number {
  const value = designComponentValue('finished', key)
  const match = /^(\d+(?:\.\d+)?)%$/.exec(value)
  if (!match) throw new Error(`components.finished.${key} is not a percentage: ${value}`)
  return Number(match[1]) / 100
}

/** DESIGN.md's `components.finished.spine-fade`, the wall's share of a faded fill: `50%` is 0.5. */
export function wallShare(): number {
  return finishedShare('spine-fade')
}

/** The theme's `shelf-wall`, the fade's target, as DESIGN.md writes it. */
export function shelfWall(scheme: Scheme): string {
  return designColor(scheme === 'dark' ? 'shelf-wall-dark' : 'shelf-wall')
}

/** The faded fill of `hex` in a theme, as CSS: the color keeps `100% - spine-fade`, the wall the rest. */
export function fadedMix(hex: string, scheme: Scheme): string {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - wallShare()) * 100)}%, ${shelfWall(scheme)})`
}

/**
 * The faded fill of `hex` as the page's computed style reports it: a probe
 * `div` styled with `fadedMix`, read and removed. It sets
 * `forced-color-adjust: none`, as a read spine does, so it also answers under
 * forced colors. A one-shot read of a value, not of the app: call it on any
 * loaded page.
 */
export function fadedFill(page: Page, hex: string, scheme: Scheme): Promise<string> {
  return page.evaluate(
    (background) => {
      const probe = document.createElement('div')
      probe.style.forcedColorAdjust = 'none'
      probe.style.background = background
      document.body.append(probe)
      const fill = getComputedStyle(probe).backgroundColor
      probe.remove()
      return fill
    },
    fadedMix(hex, scheme),
  )
}

/** The faded fill of `hex` as painted pixels: each channel mixed toward the wall and rounded. */
export function fadedRgb(hex: string, scheme: Scheme): Rgb {
  const share = wallShare()
  const color = tupleOf(rgbOf(hex))
  const wall = tupleOf(rgbOf(shelfWall(scheme)))
  return color.map((channel, i) => Math.round(channel * (1 - share) + wall[i] * share)) as Rgb
}

/** `fadedRgb` as an `rgb(r, g, b)` string, for measures that take CSS colors (`paintOf`). */
export function fadedCss(hex: string, scheme: Scheme): string {
  const [r, g, b] = fadedRgb(hex, scheme)
  return `rgb(${r}, ${g}, ${b})`
}

/** A Spine color far from the wall and the edge: the re-read Main book's. */
export const MAIN_HEX = '#4F7096'

/** *The Left Hand of Darkness*, finished in spring and re-read as the Main book at p.40 of 330: 12%. */
export const LEFT_HAND_REREAD = {
  ...LEFT_HAND,
  spineColorUser: MAIN_HEX,
  readings: [
    { startDate: '2026-03-01', finishDate: '2026-04-01', finishedPages: 330, currentPage: 330 },
    { startDate: '2026-10-11', currentPage: 40 },
  ],
}
export const LEFT_HAND_NAME = `${LEFT_HAND.title} by ${LEFT_HAND.authors[0]}, finished, re-reading, 12%`

// Story 20.2: finished big covers. A picture is grayed and washed toward the
// wall, and the FINISHED stamp, an inline SVG whose text is the word, sits
// over the visible cover. Both are read here without assuming how the build
// layers them: the look from pixels, the stamp by its word and its rectangle.

/** DESIGN.md's `components.finished.cover-wash`, the wall's share over a finished picture: `20%` is 0.2. */
export function washShare(): number {
  return finishedShare('cover-wash')
}

/**
 * The pixel a finished picture shows where the picture itself is `rgb`:
 * `cover-filter` (`grayscale(1)`, which weights the channels 0.2126, 0.7152
 * and 0.0722), then the `cover-wash` share of the theme's `shelf-wall` over
 * it, rounded to whole channels.
 */
export function washedGrayRgb([r, g, b]: Rgb, scheme: Scheme): Rgb {
  const share = washShare()
  const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const wall = tupleOf(rgbOf(shelfWall(scheme)))
  return wall.map((channel) => Math.round(gray * (1 - share) + channel * share)) as Rgb
}

/** A theme's `spine-edge`, the reink-line's color, as DESIGN.md writes it. */
export function spineEdge(name: 'spine-edge' | 'spine-edge-dark'): Rgb {
  return tupleOf(rgbOf(designColor(name)))
}

/** The stamp's navy (`components.finished-stamp.ink`), the same in both themes, as a pixel. */
export function stampInk(): Rgb {
  return tupleOf(rgbOf(designComponentValue('finished-stamp', 'ink')))
}

/** What the DOM says about one FINISHED stamp. Rectangles are CSS pixels relative to the target it was found over. */
export type Stamp = {
  /** The `svg`'s rectangle (its bounding box, so a turned stamp's is larger than the stamp). */
  rect: Rect
  /** The turn in degrees: every CSS `rotate` and `transform` from the `svg` up to `body`, plus its first child's `transform`. */
  rotation: number
  /** Inside an `aria-hidden="true"` subtree (the `svg` itself or an ancestor). */
  hidden: boolean
  viewBox: string | null
  /** The `textLength` of the element holding the word. */
  textLength: string | null
  /** The `svg`'s markup, to compare two stamps. */
  markup: string
  /** The word's computed style. */
  word: { fill: string; fontFamily: string; fontWeight: string }
  /** The word's computed size and spacing (Story 20.3: the mini stamp's `mini-*` tokens). */
  wordSize: { fontSize: string; letterSpacing: string }
  /** Whether the word's own box (`getBBox`, in the `svg`'s user units) lies inside the `viewBox`: nothing enlarged it past the paper. */
  wordInside: boolean
  /** The `svg`'s own size before its turn, from its computed `width` and `height`. */
  size: { width: number; height: number }
  /** The `svg`'s computed `box-shadow`: the paper halo, or `none`. */
  halo: string
  /** The `svg`'s computed `forced-color-adjust`. */
  forcedColorAdjust: string
  /** The rectangle of every ancestor of the `svg` up to `body`, nearest first: where a frame hugging the cover shows. */
  ancestors: Rect[]
}

/**
 * Every FINISHED stamp whose center lies over `target` (a tile's list item,
 * a cover `img`, the "No cover" placeholder): each inline `svg` in the page
 * whose text is the word. One read, no wait: call it after a web-first wait
 * on what the target shows.
 */
export function stampsOver(target: Locator): Promise<Stamp[]> {
  return target.evaluate((element) => {
    const origin = element.getBoundingClientRect()
    const relative = (r: DOMRect) => ({ x: r.x - origin.x, y: r.y - origin.y, width: r.width, height: r.height })
    const turnOf = (transform: string): number => {
      const match = /^matrix\(([^,]+), ([^,]+),/.exec(transform)
      return match ? (Math.atan2(Number(match[2]), Number(match[1])) * 180) / Math.PI : 0
    }
    return Array.from(document.querySelectorAll('svg'))
      .filter((svg) => (svg.textContent ?? '').replace(/\s+/g, '') === 'FINISHED')
      .filter((svg) => {
        const r = svg.getBoundingClientRect()
        const x = r.x + r.width / 2
        const y = r.y + r.height / 2
        return x >= origin.left && x <= origin.right && y >= origin.top && y <= origin.bottom
      })
      .map((svg) => {
        let rotation = 0
        const ancestors = []
        for (let node: Element | null = svg; node && node !== document.body; node = node.parentElement) {
          const style = getComputedStyle(node)
          rotation += turnOf(style.transform)
          const rotate = /^(-?\d+(?:\.\d+)?)deg$/.exec(style.rotate)
          if (rotate) rotation += Number(rotate[1])
          if (node !== svg) ancestors.push(relative(node.getBoundingClientRect()))
        }
        const first = svg.firstElementChild
        if (first instanceof SVGGraphicsElement) {
          const matrix = first.transform.baseVal.consolidate()?.matrix
          if (matrix) rotation += (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI
        }
        const word = svg.querySelector('text, tspan') ?? svg
        const wordStyle = getComputedStyle(word)
        const svgStyle = getComputedStyle(svg)
        const view = (svg.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number)
        const text = svg.querySelector('text')
        const box = text?.getBBox()
        const wordInside =
          box !== undefined &&
          view.length === 4 &&
          box.x >= view[0]! - 0.01 &&
          box.y >= view[1]! - 0.01 &&
          box.x + box.width <= view[0]! + view[2]! + 0.01 &&
          box.y + box.height <= view[1]! + view[3]! + 0.01
        return {
          rect: relative(svg.getBoundingClientRect()),
          rotation,
          hidden: svg.closest('[aria-hidden="true"]') !== null,
          viewBox: svg.getAttribute('viewBox'),
          textLength: svg.querySelector('[textLength]')?.getAttribute('textLength') ?? null,
          markup: svg.outerHTML,
          word: { fill: wordStyle.fill, fontFamily: wordStyle.fontFamily, fontWeight: wordStyle.fontWeight },
          wordSize: { fontSize: wordStyle.fontSize, letterSpacing: wordStyle.letterSpacing },
          wordInside,
          size: { width: Number.parseFloat(svgStyle.width), height: Number.parseFloat(svgStyle.height) },
          halo: svgStyle.boxShadow,
          forcedColorAdjust: svgStyle.forcedColorAdjust,
          ancestors,
        }
      })
  })
}

/**
 * A stamp's paper size before its turn, built from the outside in as
 * DESIGN.md → Finished covers and the stamp gives it: the paper padding (the
 * outer rule is drawn over it), the inner rule, the word padding, and the word
 * (`textLength` wide, `font-size` × `line-height` tall). The full stamp's
 * tokens give 118×31 for a `textLength` of 88; `mini` reads the `mini-*` ones.
 */
export function stampPaper(size: 'full' | 'mini', textLength: number): { width: number; height: number } {
  const token = (key: string) => designComponentValue('finished-stamp', size === 'mini' ? `mini-${key}` : key)
  const px = (value: string) => Number.parseFloat(value)
  // The CSS shorthand: one value for all sides, two for top/bottom and left/right, three for top, sides, bottom.
  const pad = token('word-padding').split(/\s+/).map(px)
  const top = pad[0]!
  const right = pad[1] ?? top
  const bottom = pad[2] ?? top
  const left = pad[3] ?? right
  const frame = 2 * (px(token('paper-padding')) + px(token('inner-rule')))
  const line = px(token('font-size')) * Number(designComponentValue('finished-stamp', 'line-height'))
  return { width: textLength + left + right + frame, height: line + top + bottom + frame }
}

/**
 * Whether a stamp's rectangle is centered on the visible cover's, to 1.5px
 * (DESIGN.md → Finished covers and the stamp): both relative to one origin.
 */
export function centeredOn(stamp: Rect, cover: Rect): boolean {
  return (
    Math.abs(stamp.x + stamp.width / 2 - (cover.x + cover.width / 2)) <= 1.5 &&
    Math.abs(stamp.y + stamp.height / 2 - (cover.y + cover.height / 2)) <= 1.5
  )
}

/** The pixels of `rect` (relative to `target`), every CSS pixel across and down: to count the colors a stamp paints. */
export function pixelsIn(target: Locator, rect: Rect): Promise<Rgb[]> {
  const points: [number, number][] = []
  for (let y = Math.ceil(rect.y); y < rect.y + rect.height; y++) {
    for (let x = Math.ceil(rect.x); x < rect.x + rect.width; x++) points.push([x + 0.25, y + 0.25])
  }
  return pixelsAt(target, points)
}

/**
 * A column of device pixels down `rect` (relative to `target`), at
 * `xShare` of its width, from `inset` CSS pixels below its top to `inset`
 * above its bottom, so a hairline or a border isn't read. Shaped as
 * `bookcase.ts`'s `Column` with nothing above the open area, so
 * `measureFill` counts a re-ink from the cover's bottom edge, in device
 * pixels: divide by `devicePixelRatio` for CSS pixels.
 */
export async function coverColumn(target: Locator, rect: Rect, xShare: number, inset = 1.5): Promise<Column> {
  const ratio = await target.page().evaluate(() => window.devicePixelRatio)
  const x = rect.x + rect.width * xShare
  const top = rect.y + inset
  const length = Math.floor((rect.height - 2 * inset) * ratio)
  const points = Array.from({ length }, (_, n): [number, number] => [x, top + (n + 0.5) / ratio])
  return { pixels: await pixelsAt(target, points), stripBottom: 0, stripTop: 0 }
}

/**
 * How many CSS pixels of the stamp over `item` are within `tolerance` of `ink`
 * while its word shows and no longer once the word alone is hidden: the
 * word's own ink, apart from the rules, which stay. Shows the word again
 * before it returns.
 */
export async function wordInk(item: Locator, ink: Rgb, tolerance: number): Promise<number> {
  const page = item.page()
  const [stamp] = (await stampsOver(item)) as [Stamp]
  const word = item.locator('svg', { hasText: 'FINISHED' }).locator('text')
  const shown = await pixelsIn(item, stamp.rect)
  await word.evaluate((text) => ((text as SVGTextElement).style.visibility = 'hidden'))
  await twoFrames(page)
  const hidden = await pixelsIn(item, stamp.rect)
  await word.evaluate((text) => ((text as SVGTextElement).style.visibility = ''))
  await twoFrames(page)
  return shown.filter((pixel, n) => near(pixel, ink, tolerance) && !near(hidden[n]!, ink, tolerance)).length
}
