// Stories 2.2 and 2.3, the browser halves deferred from Epic 2 (deferred-work.md),
// beside the ATDD leaves in restore.spec.ts and restore-refusals.spec.ts:
//
// - BKP-E2E-001's full form (Story 2.2 AC-4/AC-6): an export downloaded by the
//   browser and restored through the file chooser into a fresh data folder
//   gives the same shelf. The byte-identical round trip itself is pinned at API
//   level (test_restore.py, test_ac6_p0_…).
// - Story 2.2 AC-10: a cleanup that fails after the commit still shows
//   "Restored.", and the next start sweeps what it left. The server runs with
//   the `failRemove` seam (backend/tests/seamed_server.py).
// - Story 2.3: the 422 restore_unsafe body cap answers before the upload is
//   read; a real Chromium must still show the refusal line, not "Couldn't save"
//   (as cover.spec.ts proves for the 413 cover cap). The server runs with the
//   restore upload limit lowered to 1 MiB, so the upload can pass it.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { expect, freePort, type Server, startSeededServer, startServer, test } from './fixtures.ts'
import { runDir } from './guard.ts'
import { stopAndRemove } from './home.ts'
import { COVER_PNG } from './intents.ts'
import { REPLACES_UP_NEXT } from '../src/lib/setUpNext.ts'
import { catalogTitles, DUNE_ID } from './library.ts'
import {
  RESTORE_INTENT,
  RESTORE_INVALID,
  exportOf,
  restoreButton,
  restoreCard,
  restoreFrom,
  storedZip,
  zipFile,
} from './restore.ts'

const RESTORED = 'Restored.'
const MIB = 1024 * 1024
/** BodySizeCap's framing slack over the upload limit (AD-9, `FRAMING_SLACK`). */
const FRAMING_SLACK = 64 * 1024

const DUNE_COVER = 'covers/dune.png'
const OLD_COVER = 'covers/left-hand.png'
const NEUROMANCER_ID = '1b6e2c4a-3d5f-4e7a-9b8c-0d1e2f3a4b5c'
const PIRANESI_ID = '9e4f0a2b-5c7d-4e9f-b1a2-3c4d5e6f7a8b'
// Main, Up next (paused), finished and unread, a cover and Card notes: the shelf to carry over.
const RICH_LIBRARY = {
  mainBookId: DUNE_ID,
  upNextBookId: NEUROMANCER_ID,
  books: [
    {
      id: DUNE_ID,
      title: 'Dune',
      authors: ['Frank Herbert'],
      pages: 412,
      coverFile: DUNE_COVER,
      tags: ['sf', 'classics'],
      readings: [{ currentPage: 150, purpose: 'Reread before the film' }],
      cardNotes: [
        { text: 'Fear is the mind-killer.', pageStart: 19 },
        { text: 'The spice must flow.', pageStart: 200, pageEnd: 204 },
      ],
    },
    {
      id: NEUROMANCER_ID,
      title: 'Neuromancer',
      authors: ['William Gibson'],
      pages: 271,
      readings: [{ currentPage: 80, pausedAt: '2026-10-20' }],
    },
    {
      id: PIRANESI_ID,
      title: 'Piranesi',
      authors: ['Susanna Clarke'],
      pages: 272,
      readings: [
        {
          startDate: null,
          currentPage: 272,
          lastProgressUpdate: null,
          finishDate: '2025-03-14',
          finishedPages: 272,
          rating: 5,
        },
      ],
    },
    { title: 'Cien años de soledad', authors: ['Gabriel García Márquez'], pages: 471, tags: ['clásicos'] },
  ],
}
// The library a restore replaces: its cover is unreferenced once the restore commits.
const LEFT_HAND = {
  title: 'The Left Hand of Darkness',
  authors: ['Ursula K. Le Guin'],
  pages: 304,
  coverFile: OLD_COVER,
}

function runFolder(name: string): string {
  const runId = process.env.BOOKVIE_E2E_RUN_ID
  if (!runId) throw new Error('BOOKVIE_E2E_RUN_ID is not set; run through playwright.config.ts')
  return path.join(runDir(runId), name)
}

/** Every file under `<dataDir>/<folder>`, by relative path, with its bytes (none when it's missing). */
function filesIn(server: Server, folder: string): Record<string, Buffer> {
  const root = path.join(server.dataDir, folder)
  if (!existsSync(root)) return {}
  const entries = readdirSync(root, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
  return Object.fromEntries(
    entries
      .map((entry) => path.join(entry.parentPath, entry.name))
      .sort()
      .map((file) => [path.relative(root, file).split(path.sep).join('/'), readFileSync(file)]),
  )
}

/** Home's line about this machine's last export (AD-15): a restore never carries it over. */
const LAST_EXPORT_LINE = /^(Last export: .*|No export yet)$/

/**
 * What `main` says on `route` of `server`, without the last-export line, once
 * it shows every text in `ready` (text from the page's views, so the data has
 * loaded). A page that reads two views needs a text from each: Book detail
 * shows its Set as Up next hint only once the home view has answered too.
 */
async function mainText(page: Page, server: Server, route: string, ready: readonly string[]): Promise<string> {
  await page.goto(`${server.url}${route}`)
  for (const text of ready) await expect(page.getByRole('main')).toContainText(text)
  const text = await page.getByRole('main').innerText()
  return text
    .split('\n')
    .filter((line) => !LAST_EXPORT_LINE.test(line))
    .join('\n')
}

test.describe('Stories 2.2 and 2.3 restore in a real browser (automate, deferred from Epic 2)', () => {
  test('[P1] BKP-E2E-001 an export downloaded in the browser and restored into a fresh folder gives the same shelf', async ({
    page,
  }, testInfo) => {
    const source = await startSeededServer(testInfo, 'round-trip-source', RICH_LIBRARY, { [DUNE_COVER]: COVER_PNG })
    // A data folder that has never held a library: the server creates it.
    const freshDir = runFolder(`round-trip-fresh-${testInfo.testId}`)
    rmSync(freshDir, { recursive: true, force: true })
    mkdirSync(freshDir, { recursive: true })
    const target = await startServer(freshDir, { port: await freePort() })
    try {
      await page.goto(`${source.url}/backup`)
      const download = page.waitForEvent('download')
      await page.getByRole('main').getByRole('button', { name: 'Export all data', exact: true }).click()
      const archive = readFileSync(await (await download).path())

      await page.goto(`${target.url}/backup`)
      await expect(restoreButton(page)).toBeEnabled()
      await restoreFrom(page, zipFile(archive))
      await expect(page.getByRole('status')).toHaveText(RESTORED)
      await expect(page).toHaveURL(`${target.url}/`)

      // The same bytes on disk (AC-6), and the same shelf in the browser.
      expect(readFileSync(path.join(target.dataDir, 'library.json'))).toEqual(
        readFileSync(path.join(source.dataDir, 'library.json')),
      )
      expect(filesIn(target, 'covers')).toEqual(filesIn(source, 'covers'))
      expect(Object.keys(filesIn(target, 'covers'))).toEqual(['dune.png'])
      expect(await catalogTitles(page, target)).toEqual(await catalogTitles(page, source))
      // Piranesi's Set as Up next carries the hint while Neuromancer is Up next, from the home view
      // (`useDetailSetUpNext`), which can answer after the book view: wait for it, or the two reads can differ.
      for (const [route, ready] of [
        ['/', ['Neuromancer']],
        ['/catalog', ['Cien años de soledad']],
        [`/book/${DUNE_ID}`, ['Frank Herbert']],
        [`/book/${PIRANESI_ID}`, ['Susanna Clarke', REPLACES_UP_NEXT]],
      ] as const) {
        expect(await mainText(page, target, route, ready), route).toBe(await mainText(page, source, route, ready))
      }
      // The source's export was recorded there; the fresh folder has none of its own.
      await page.goto(`${target.url}/`)
      await expect(page.getByRole('main').getByText('No export yet', { exact: true })).toBeVisible()
      // Dune's detail shows its cover from the restored folder.
      await page.goto(`${target.url}/book/${DUNE_ID}`)
      const cover = page.getByRole('main').locator(`img[src="/media/${DUNE_COVER}"]`)
      await expect(cover).toBeVisible()
      expect(await cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    } finally {
      await stopAndRemove(source)
      await stopAndRemove(target)
    }
  })

  test('[P1] AC-10 a cleanup that fails after the commit still shows "Restored.", and the next start sweeps the leftovers', async ({
    page,
    seededServer,
  }, testInfo) => {
    const source = await seededServer({ books: [{ title: 'Dune', authors: ['Frank Herbert'], pages: 412 }] })
    const archive = await exportOf(page, source)
    const target = await startSeededServer(
      testInfo,
      'restore-cleanup-fault',
      { books: [LEFT_HAND] },
      { [OLD_COVER]: COVER_PNG },
      { seams: { failRemove: true } },
    )
    let restarted: Server | undefined
    try {
      await page.goto(`${target.url}/backup`)
      await expect(restoreButton(page)).toBeEnabled()
      const answered = page.waitForResponse((r) => new URL(r.url()).pathname === RESTORE_INTENT)
      await restoreFrom(page, archive)
      expect((await answered).status()).toBe(200)

      await expect(page.getByRole('status')).toHaveText(RESTORED)
      await expect(page).toHaveURL(`${target.url}/`)
      await expect(page.getByRole('heading', { level: 1, name: 'Home', exact: true })).toBeFocused()
      await expect(page.getByRole('alert')).toHaveText('')
      expect(await catalogTitles(page, target)).toEqual(['Dune'])
      // The cleanup did fail: the old cover and the staged copy are still there.
      expect(Object.keys(filesIn(target, 'covers'))).toEqual(['left-hand.png'])
      expect(Object.keys(filesIn(target, '.staging'))).toEqual(['library.json'])

      // A plain restart on the same folder sweeps both.
      const dataDir = target.dataDir
      expect(await target.stop()).toBe('')
      restarted = await startServer(dataDir, { port: await freePort() })
      expect(filesIn(restarted, 'covers')).toEqual({})
      expect(filesIn(restarted, '.staging')).toEqual({})
      expect(await catalogTitles(page, restarted)).toEqual(['Dune'])
    } finally {
      if (restarted) await stopAndRemove(restarted)
      else await stopAndRemove(target)
    }
  })

  test("[P1] a restore past the upload limit shows the refusal line in a real browser, not Couldn't save", async ({
    page,
  }, testInfo) => {
    const target = await startSeededServer(
      testInfo,
      'restore-body-cap',
      // No cover, so the server's own library.json makes an archive valid in every other way.
      { books: [{ ...LEFT_HAND, coverFile: undefined }] },
      {},
      { seams: { maxUploadBytes: MIB } },
    )
    try {
      const library = readFileSync(path.join(target.dataDir, 'library.json'))
      await page.goto(`${target.url}/backup`)
      // One size per branch of the cap: far past limit + slack, the Content-Length
      // header alone is refused (the body is never read); just past the limit the
      // body is spooled and the archive's size is refused.
      for (const padding of [32 * MIB, MIB]) {
        const upload = storedZip([
          ['library.json', library],
          ['covers/', ''],
          ['covers/padding.bin', Buffer.alloc(padding)],
        ])
        expect(upload.length > MIB + FRAMING_SLACK, `${upload.length} bytes`).toBe(padding > MIB)
        const answered = page.waitForResponse((r) => new URL(r.url()).pathname === RESTORE_INTENT)
        await restoreFrom(page, zipFile(upload))
        // 422, not 200: the archive is otherwise valid, so only the size refuses it.
        expect((await answered).status(), `${upload.length} bytes`).toBe(422)

        await expect(restoreCard(page).getByText(RESTORE_INVALID, { exact: true })).toBeVisible()
        await expect(page.getByRole('alert')).toHaveText(RESTORE_INVALID)
        await expect(restoreButton(page)).toBeFocused()
        await expect(page).toHaveURL(`${target.url}/backup`)
      }
      expect(await catalogTitles(page, target)).toEqual(['The Left Hand of Darkness'])
      expect(readFileSync(path.join(target.dataDir, 'library.json'))).toEqual(library)
    } finally {
      await stopAndRemove(target)
    }
  })
})
