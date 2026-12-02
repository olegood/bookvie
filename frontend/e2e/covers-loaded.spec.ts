// A guard on an e2e helper, not on the app: `coversShown` (and so
// `coversLoaded`, which polls it) in tiles.ts must not pass on a grid with no
// cover `img`, on a cover whose request is still held, or on a loaded cover
// that isn't shown yet (opacity below 1). Every caller seeds a cover that
// eventually loads, so dropping the `images.length > 0` or the opacity clause
// would bring back E8-R2's early pass with no leaf failing (deferred from
// Epic 8 retro item 65).

import type { Page } from '@playwright/test'
import { expect, startSeededServer, test } from './fixtures.ts'
import { stopAndRemove } from './home.ts'
import { COVER_PNG } from './intents.ts'
import { bookId, coversLoaded, coversShown, DUNE_COVER, openTiles, tile, tiles } from './tiles.ts'

const DUNE = { id: bookId(1), title: 'Dune', authors: ['Frank Herbert'], pages: 412, type: 'hardcover' }

/** Holds every request to `glob` until the returned function is called. */
async function holdCover(page: Page, glob: string): Promise<() => void> {
  let release: () => void = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(glob, async (route) => {
    await held
    await route.continue()
  })
  return () => release()
}

test.describe('e2e helper: coversShown', () => {
  test('[P3] is false on a grid with no cover img', async ({ page, seededServer }) => {
    const server = await seededServer({ books: [DUNE] })
    await openTiles(page, server.url)
    await expect(tile(page, 'Dune by Frank Herbert, not read yet')).toBeVisible()
    await expect(tiles(page).locator('img')).toHaveCount(0)
    expect(await coversShown(page)).toBe(false)
  })

  test('[P3] is false while the cover is held or loaded but transparent, and true once it shows', async ({ page }) => {
    const release = await holdCover(page, '**/media/covers/dune.png')
    const server = await startSeededServer(
      test.info(),
      'covers-loaded',
      { books: [{ ...DUNE, coverFile: DUNE_COVER }] },
      { [DUNE_COVER]: COVER_PNG },
    )
    try {
      await openTiles(page, server.url)
      const image = tiles(page).locator('img')
      await expect(image).toHaveAttribute('src', '/media/covers/dune.png')
      expect(await coversShown(page)).toBe(false)

      release()
      await coversLoaded(page)

      // Loaded and decoded, but not shown yet: the moment before the app's
      // `load` handler flips the cover to opacity 1.
      await image.evaluate((img: HTMLImageElement) => img.style.setProperty('opacity', '0.5'))
      expect(await image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
      expect(await coversShown(page)).toBe(false)
    } finally {
      await stopAndRemove(server)
    }
  })
})
