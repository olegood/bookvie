// Shared by the specs that drive or inspect intents: the intent paths, the
// requests a page sends, the JSON `intent` part of a multipart request, two
// edit-book setups (a cover attached, and a Book's fields changed), a
// set-favourite setup (a Book starred or unstarred), and any intent sent the
// way another tab would.

import type { APIRequestContext, Page, Request } from '@playwright/test'
import type { components } from '../src/api/generated/schema.d.ts'
import { expect, type Server } from './fixtures.ts'

export const ADD_BOOK = '/api/intents/add-book'
export const EDIT_BOOK = '/api/intents/edit-book'
export const DELETE_BOOK = '/api/intents/delete-book'
export const SET_SPINE_COLOR = '/api/intents/set-spine-color'
export const START_READING = '/api/intents/start-reading'
export const EDIT_PURPOSE = '/api/intents/edit-purpose'
export const UPDATE_PAGE = '/api/intents/update-page'
export const FINISH_READING = '/api/intents/finish-reading'
export const PAUSE = '/api/intents/pause'
export const SET_UP_NEXT = '/api/intents/set-up-next'
export const MARK_SIDE_READ = '/api/intents/mark-side-read'
export const UNMARK_SIDE_READ = '/api/intents/unmark-side-read'
export const ADD_CARD_NOTE = '/api/intents/add-card-note'
export const EDIT_CARD_NOTE = '/api/intents/edit-card-note'
export const DELETE_CARD_NOTE = '/api/intents/delete-card-note'
export const SET_FAVOURITE = '/api/intents/set-favourite'
export const CREATE_SEQUENCE = '/api/intents/create-sequence'
export const RENAME_SEQUENCE = '/api/intents/rename-sequence'
export const ADD_TO_SEQUENCE = '/api/intents/add-to-sequence'
export const REMOVE_FROM_SEQUENCE = '/api/intents/remove-from-sequence'
export const REORDER_SEQUENCE = '/api/intents/reorder-sequence'
export const REMOVE_SEQUENCE = '/api/intents/remove-sequence'

// A 40×60 solid red-orange PNG (rgb 200, 60, 40): a colored cover.
export const COVER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAACgAAAA8CAIAAACb22+3AAAAO0lEQVR42u3NMQ0AMAgAMJgaROA/yJoHHp7WQHO64sKLI2KxWCwWi8VisVgsFovFYrFYLBaLxWKxeOMD/k0BpCMi0m0AAAAASUVORK5CYII=',
  'base64',
)

/** Every POST to `path` the page sends from now on, in order. */
export function requestsTo(page: Page, path: string): Request[] {
  const sent: Request[] = []
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === path) sent.push(request)
  })
  return sent
}

/** The multipart body as text, binary parts included byte for byte (latin1). */
export function bodyOf(request: Request): string {
  return (request.postDataBuffer() ?? Buffer.alloc(0)).toString('latin1')
}

/**
 * The JSON `intent` part of a multipart intent request. Only that part is
 * read, so a `cover` file part beside it (which may hold `{` or `}` bytes)
 * never changes the result. Throws when there is no `intent` part, so a
 * check that a key is absent can't pass on a request it couldn't read.
 */
export function intentOf(request: Request): Record<string, unknown> {
  const json = /name="intent"[^]*?\r\n\r\n(\{[^]*?\})\r\n--/.exec(bodyOf(request))?.[1]
  if (json === undefined) throw new Error(`no intent part in the ${request.url()} request`)
  // The body was read as latin1 (byte for byte); the JSON part is UTF-8 ("212–213").
  return JSON.parse(Buffer.from(json, 'latin1').toString('utf8')) as Record<string, unknown>
}

/** Setup: gives a Book a cover through edit-book, as the Edit book panel would. */
export async function attachCover(
  page: Page,
  server: Server,
  form: Record<string, unknown>,
  cover: Buffer = COVER_PNG,
): Promise<void> {
  const response = await page.request.post(`${server.url}${EDIT_BOOK}`, {
    multipart: {
      intent: JSON.stringify(form),
      cover: { name: 'cover.png', mimeType: 'image/png', buffer: cover },
    },
  })
  expect(response.status()).toBe(200)
}

/**
 * Setup: edits Book `bookId` through edit-book the way another tab or the agent
 * would, changing only `changes`. edit-book is a whole edit, so the rest of the
 * form is the Book's own `editForm` from its detail view.
 */
export async function editBook(
  api: APIRequestContext,
  server: Server,
  bookId: string,
  changes: Record<string, string>,
): Promise<void> {
  const view = await api.get(`${server.url}/api/views/book?id=${encodeURIComponent(bookId)}`)
  expect(view.status()).toBe(200)
  const { editForm } = (await view.json()) as components['schemas']['BookDetailView']
  const response = await api.post(`${server.url}${EDIT_BOOK}`, {
    multipart: { intent: JSON.stringify({ bookId, ...editForm, ...changes }) },
  })
  expect(response.status()).toBe(200)
}

/**
 * Setup: stars (or with `favourite: false` unstars) Book `bookId` through
 * set-favourite, as another tab would. Its answer is not read: Story 16.1's
 * red-phase leaves call it before the intent exists (a 404), so the leaf's
 * own first assertion is the one that fails.
 */
export async function starBook(
  api: APIRequestContext,
  server: Server,
  bookId: string,
  favourite = true,
): Promise<void> {
  await api.post(`${server.url}${SET_FAVOURITE}`, { multipart: { intent: JSON.stringify({ bookId, favourite }) } })
}

/**
 * Setup: sends `intent` to `path` as another tab or an agent would. Its
 * answer is not read, for the reason `starBook`'s isn't: a red-phase leaf
 * calls it before the route exists.
 */
export async function sendIntent(
  api: APIRequestContext,
  server: Server,
  path: string,
  intent: Record<string, unknown>,
): Promise<void> {
  await api.post(`${server.url}${path}`, { multipart: { intent: JSON.stringify(intent) } })
}
