// spec-keep-an-unchanged-future-finish-date (deferred from Story 12.4): test
// automation after the spec was done. The parser exemption, every I/O matrix
// row and the agent's editForm round trip are proven at API level
// (backend/tests/test_edit_book_finished_on.py, test_agent_edit_form.py). These
// leaves drive AC-1 and AC-2 through the Edit book panel itself, the surface
// AC-1 names: the panel prefills the stored latest finish, which lies after
// today, and sends it back.
//
// Dates: `serverAtFakeToday` starts `bookvie --fake-today 2026-10-28` with the
// browser clock at 10:00 that day; Dune's only Reading finished on 2026-11-05,
// after that today (the clock went back, or a backup was restored).

import { expect, test } from './fixtures.ts'
import { DUNE_ID, libraryBytes, serverAtFakeToday, stopAndRemove, storedBook } from './home.ts'
import { openEdit } from './library.ts'

const KEPT = '2026-11-05'
const FUTURE_FINISHED_DUNE = {
  books: [
    {
      id: DUNE_ID,
      title: 'Dune',
      authors: ['Frank Herbert'],
      pages: 412,
      readings: [{ startDate: '2026-10-01', currentPage: 412, finishDate: KEPT, finishedPages: 412 }],
    },
  ],
}

test.describe('Edit book keeps an unchanged finish date that lies after today (automate)', () => {
  test('[P1] AC-1 the panel saves another field and keeps the prefilled finish date that lies after today', async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'future-finish-kept', FUTURE_FINISHED_DUNE)
    try {
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const panel = await openEdit(page)
      const finishedOn = panel.getByLabel('Finished on', { exact: true })
      await expect(finishedOn).toHaveValue(KEPT)

      await panel.getByLabel('Subtitle', { exact: true }).fill('Revised')
      await panel.getByRole('button', { name: 'Save changes', exact: true }).click()

      // The criterion: the save succeeds, and the finish date stays as stored.
      await expect(page.getByRole('status')).toHaveText('Saved Dune.')
      await expect(panel).toBeHidden()
      const dune = storedBook(server, DUNE_ID)
      expect(dune.subtitle).toBe('Revised')
      expect(dune.readings.map((reading) => reading.finishDate)).toEqual([KEPT])
      await expect(page.getByRole('region', { name: 'Readings', exact: true }).getByRole('listitem')).toHaveText([
        'Started 1 Oct 2026 · Finished 5 Nov 2026',
      ])
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-2 the panel refuses moving that finish date to another day after today and saves nothing', async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'future-finish-moved', FUTURE_FINISHED_DUNE)
    try {
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const panel = await openEdit(page)
      const finishedOn = panel.getByLabel('Finished on', { exact: true })
      await expect(finishedOn).toHaveValue(KEPT)
      const before = libraryBytes(server)

      await panel.getByLabel('Subtitle', { exact: true }).fill('Revised')
      await finishedOn.fill('2026-11-06')
      await panel.getByRole('button', { name: 'Save changes', exact: true }).click()

      // The criterion: refused on Finished on with the future message, and nothing is saved.
      await expect(finishedOn).toHaveAttribute('aria-invalid', 'true')
      await expect(finishedOn).toHaveAccessibleDescription("Finished on can't be in the future.")
      await expect(page.getByRole('alert')).toHaveText('Not saved. 1 field needs attention: Finished on.')
      await expect(panel).toBeVisible()
      expect(libraryBytes(server)).toBe(before)
    } finally {
      await stopAndRemove(server)
    }
  })
})
