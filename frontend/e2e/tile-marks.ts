// Shared by the Story 8.2 specs (catalog-tile-marks.spec.ts and its
// automate leaves): DESIGN.md's colors for the reading bar, the Tiles
// locators, and `lookOf`, which samples a tile's pixels where the marks
// belong from a screenshot at device scale 2. A finished Book's mark is the
// FINISHED stamp on a gray cover (Story 20.2): `lookOf` finds the stamp by
// its word and counts its navy, and samples the visible cover clear of it.

import type { Locator, Page } from '@playwright/test'
import {
  ACCENT,
  ACCENT_DARK,
  ACCENT_SOFT,
  ACCENT_SOFT_DARK,
  designComponentValue,
  rgbOf as hexToCss,
  SPINE_LABEL_STRIP as SPINE_LABEL_STRIP_CSS,
  SURFACE_INSET,
} from './library.ts'
import type { Rect } from './tiles.ts'

export { bookId, coversLoaded, type Rect, storeTiles, tileItem, tiles } from './tiles.ts'

export type Rgb = [number, number, number]

/** An `rgb(r, g, b)` CSS color as a tuple; throws on any other form. */
export function rgbOf(css: string): Rgb {
  const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(css)
  if (!match) throw new Error(`not an rgb(r, g, b) color: ${css}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

// DESIGN.md colors (the accent ones from library.ts).
export const LIGHT = {
  accent: rgbOf(ACCENT),
  accentSoft: rgbOf(ACCENT_SOFT),
  surfaceInset: rgbOf(SURFACE_INSET),
  spineEdge: [94, 88, 77] as Rgb, // #5E584D
}
export const DARK = {
  accent: rgbOf(ACCENT_DARK),
  accentSoft: rgbOf(ACCENT_SOFT_DARK),
  spineEdge: [133, 138, 127] as Rgb, // #858A7F
}
// Light in both themes, like a spine's label strip.
export const SPINE_LABEL_STRIP = rgbOf(SPINE_LABEL_STRIP_CSS) // library.ts's SPINE_LABEL_STRIP

// Spine colors set by the user, so no cover decides them, each far from the covers below.
export const RED = { hex: '#B03A2E', rgb: [176, 58, 46] as Rgb }
export const BLUE = { hex: '#2E5A88', rgb: [46, 90, 136] as Rgb }
export const OLIVE = { hex: '#6B8E23', rgb: [107, 142, 35] as Rgb }
export const PURPLE = { hex: '#7A4E8C', rgb: [122, 78, 140] as Rgb }

// DESIGN.md → Catalog tile.
export const BAR = { gap: 6, height: 5 }

/** A `width`×`height` PNG of one flat color, drawn in the browser. */
export async function solidPng(page: Page, width: number, height: number, [r, g, b]: Rgb): Promise<Buffer> {
  const base64 = await page.evaluate(
    ({ width, height, color }) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')!
      context.fillStyle = color
      context.fillRect(0, 0, width, height)
      return canvas.toDataURL('image/png').split(',')[1]!
    },
    { width, height, color: `rgb(${r}, ${g}, ${b})` },
  )
  return Buffer.from(base64, 'base64')
}

/** What a tile's pixels show where the marks belong. Coordinates are CSS pixels relative to the tile. */
export type TileLook = {
  /** The 2:3 cover box. */
  box: Rect
  /** The visible cover: the loaded `img`'s rectangle, else the box (typeset cover). */
  cover: Rect
  /** The FINISHED stamp whose center lies over the tile (an `svg` whose text is the word), or null. */
  stamp: Rect | null
  /** How many device pixels inside the stamp's rectangle are its navy ink (0 without a stamp). */
  stampInk: number
  /** Near the visible cover's four corners, 12% in and 10% or 90% down: clear of a stamp centered on it. */
  coverCorners: Rgb[]
  /** On the visible cover's center line, 3px above its top: where a focus or highlight ring runs over a typeset cover. */
  ringAbove: Rgb
  /** On the visible cover's center line, 1px above its top: the page between a ring and the cover. */
  aboveCover: Rgb
  /** The bar's middle row, every half pixel from 3px left of the box to 3px right of it. */
  barRow: Rgb[]
  /** The bar's top-left and top-right device pixels inside the box's width. */
  barCorners: [Rgb, Rgb]
  /** 3px below the box (between box and bar) and 2px below the slot, at the box's middle. */
  aboveBar: Rgb
  belowSlot: Rgb
  /** The page's background color. */
  page: Rgb
  /**
   * How many device pixels of the cover box are within 24 of `find` (lookOf's second argument), else 0.
   * Only the box, where a stamp is drawn: on Linux, Chromium antialiases text with color fringes, and
   * those on the title and author below the box come within 24 of the stamp's navy (CI run 50999531431).
   */
  found: number
}

/**
 * How far around the tile `lookOf` screenshots, so the samples 3px outside
 * the box are real page pixels (an element screenshot stops at the tile).
 */
export const MARGIN = 8

/** The stamp's navy (DESIGN.md `components.finished-stamp.ink`) as a pixel. */
const STAMP_INK = rgbOf(hexToCss(designComponentValue('finished-stamp', 'ink')))

/** Screenshots the tile (plus MARGIN around it) and samples its pixels where DESIGN.md puts the stamp, the gray and the bar. */
export async function lookOf(item: Locator, find: Rgb | null = null): Promise<TileLook> {
  await item.scrollIntoViewIfNeeded()
  const bounds = (await item.boundingBox())!
  // On whole CSS pixels: a fractional clip is rounded, which would shift every sample.
  const x = Math.floor(bounds.x) - MARGIN
  const y = Math.floor(bounds.y) - MARGIN
  const clip = {
    x,
    y,
    width: Math.ceil(bounds.x + bounds.width) + MARGIN - x,
    height: Math.ceil(bounds.y + bounds.height) + MARGIN - y,
  }
  const png = (await item.page().screenshot({ clip, animations: 'disabled' })).toString('base64')
  return item.evaluate(
    async (li, { png, bar, clip, find, ink }) => {
      const origin = li.getBoundingClientRect()
      const relative = (r: DOMRect) => ({ x: r.x - origin.x, y: r.y - origin.y, width: r.width, height: r.height })
      const boxNode = Array.from(li.querySelectorAll('*')).find((node) => {
        const r = node.getBoundingClientRect()
        return Math.abs(r.width - origin.width) <= 1 && Math.abs(r.height - r.width * 1.5) <= 1.5
      })
      if (!boxNode) throw new Error('no 2:3 cover box as wide as the column')
      const box = relative(boxNode.getBoundingClientRect())
      const img = li.querySelector('img')
      const shown = img && img.complete && img.naturalWidth > 0 && getComputedStyle(img).visibility !== 'hidden'
      const cover = shown ? relative(img.getBoundingClientRect()) : box
      const stampNode = Array.from(li.querySelectorAll('svg')).find(
        (svg) => (svg.textContent ?? '').replace(/\s+/g, '') === 'FINISHED',
      )
      const stamp = stampNode ? relative(stampNode.getBoundingClientRect()) : null

      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const scale = image.width / clip.width
      // Tile coordinates to the screenshot's. The tile can sit on a half pixel
      // (y 282.5 at 1280px), and Chromium paints it on the whole pixel it rounds to.
      const dx = Math.round(origin.x) - clip.x
      const dy = Math.round(origin.y) - clip.y
      const at = (x: number, y: number): [number, number, number] => {
        const px = Math.min(image.width - 1, Math.max(0, Math.floor((x + dx) * scale)))
        const py = Math.min(image.height - 1, Math.max(0, Math.floor((y + dy) * scale)))
        const [r, g, b] = context.getImageData(px, py, 1, 1).data
        return [r!, g!, b!]
      }
      /** Device pixels within `tolerance` of `color` in the tile-relative rectangle `r`. */
      const countIn = (
        r: { x: number; y: number; width: number; height: number },
        color: number[],
        tolerance: number,
      ) => {
        // Clamped to the screenshot on every side, keeping the rectangle's real right and bottom edges.
        const left = Math.max(0, Math.floor((r.x + dx) * scale))
        const top = Math.max(0, Math.floor((r.y + dy) * scale))
        const width = Math.min(image.width, Math.round((r.x + r.width + dx) * scale)) - left
        const height = Math.min(image.height, Math.round((r.y + r.height + dy) * scale)) - top
        if (width <= 0 || height <= 0) return 0
        const { data } = context.getImageData(left, top, width, height)
        let found = 0
        for (let n = 0; n < data.length; n += 4) {
          if (Math.hypot(data[n]! - color[0]!, data[n + 1]! - color[1]!, data[n + 2]! - color[2]!) <= tolerance)
            found += 1
        }
        return found
      }

      const center = cover.x + cover.width / 2
      const coverCorners = [
        at(cover.x + cover.width * 0.12, cover.y + cover.height * 0.1),
        at(cover.x + cover.width * 0.88, cover.y + cover.height * 0.1),
        at(cover.x + cover.width * 0.12, cover.y + cover.height * 0.9),
        at(cover.x + cover.width * 0.88, cover.y + cover.height * 0.9),
      ]
      const barTop = box.y + box.height + bar.gap
      const barMiddle = barTop + bar.height / 2
      const barRow = Array.from({ length: Math.round((box.width + 6) * 2) + 1 }, (_, n) =>
        at(box.x - 3 + n / 2, barMiddle),
      )
      const device = 1 / scale
      const found = find ? countIn(box, find, 24) : 0
      const pageColor = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.map(Number)
      return {
        box,
        cover,
        stamp,
        stampInk: stamp ? countIn(stamp, ink, 12) : 0,
        coverCorners,
        ringAbove: at(center, cover.y - 3),
        aboveCover: at(center, cover.y - 1),
        barRow,
        barCorners: [at(box.x + device / 2, barTop + device / 2), at(box.x + box.width - device, barTop + device / 2)],
        aboveBar: at(box.x + box.width / 2, box.y + box.height + 3),
        belowSlot: at(box.x + box.width / 2, barTop + bar.height + 2),
        page: [pageColor[0]!, pageColor[1]!, pageColor[2]!],
        found,
      } as TileLook
    },
    { png, bar: BAR, clip, find, ink: STAMP_INK },
  )
}

function distance(a: Rgb, b: Rgb): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

export function near(a: Rgb, b: Rgb, tolerance = 20): boolean {
  return distance(a, b) <= tolerance
}

/** The bar's fill as a percentage of the box's width (accent pixels on the bar's middle row), or null without a bar. */
export function barPercent(look: TileLook, palette: { accent: Rgb; accentSoft: Rgb }): number | null {
  const fill = look.barRow.filter((pixel) => near(pixel, palette.accent)).length / 2
  const track = look.barRow.filter((pixel) => near(pixel, palette.accentSoft)).length / 2
  if (fill === 0 && track === 0) return null
  return (fill / look.box.width) * 100
}

/**
 * Whether the tile shows the FINISHED stamp (its `svg`, with its navy drawn)
 * and the bar. The stamp's colors are the same on every Book, so no spine
 * color is needed.
 */
export function marksOf(look: TileLook, palette: { accent: Rgb; accentSoft: Rgb }) {
  return { stamp: look.stamp !== null && look.stampInk > 50, bar: barPercent(look, palette) !== null }
}
