// Parses an intent response into one of three outcomes. Anything that is not
// a well-formed envelope (a proxy error page, a truncated body, a status that
// contradicts the body) counts as couldnt_save.

import type { components } from './generated/schema.d.ts'

type Schemas = components['schemas']
export type ErrorCode = Schemas['ErrorCode']
export type ErrorKind = Schemas['ErrorKind']
export type FieldError = Schemas['FieldError']
export type DuplicateMatch = Schemas['DuplicateMatch']
export type ErrorBody = Schemas['ErrorBody']
export type OkResponse = Schemas['OkResponse']
export type MovedFrom = Schemas['MovedFrom']

// The only copy the client owns: used when no server message arrived at all.
export const COULDNT_SAVE_MESSAGE = "Couldn't save. Your data wasn't changed."

export type IntentResult =
  | {
      kind: 'ok'
      ids: Record<string, string>
      reachedLastPage: boolean
      /** The Books the save took out of another sequence, and which; left out when there are none. */
      movedFrom?: MovedFrom[]
    }
  | {
      kind: 'refusal'
      status: number
      code: ErrorCode
      message: string
      fields: FieldError[]
      /** `duplicate_book` only: the matching Books, in catalog order; else empty. */
      duplicates: DuplicateMatch[]
    }
  | { kind: 'couldnt_save'; message: string }

export function couldntSave(message: string = COULDNT_SAVE_MESSAGE): IntentResult {
  return { kind: 'couldnt_save', message }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// The ids an intent minted, by name ({ bookId: '…' }); anything else is none.
function readIds(value: unknown): Record<string, string> {
  if (!isObject(value)) return {}
  const entries = Object.entries(value)
  return entries.every(([, id]) => typeof id === 'string')
    ? (Object.fromEntries(entries) as Record<string, string>)
    : {}
}

function isFieldError(value: unknown): value is FieldError {
  return isObject(value) && typeof value.field === 'string' && typeof value.message === 'string'
}

function isDuplicateMatch(value: unknown): value is DuplicateMatch {
  return (
    isObject(value) &&
    typeof value.title === 'string' &&
    Array.isArray(value.authors) &&
    value.authors.every((name) => typeof name === 'string') &&
    (value.isbn === null || typeof value.isbn === 'string')
  )
}

function isMovedFrom(value: unknown): value is MovedFrom {
  return (
    isObject(value) &&
    typeof value.bookId === 'string' &&
    typeof value.sequenceId === 'string' &&
    typeof value.name === 'string'
  )
}

/** The outcome of a parsed body with an HTTP status; pure, for tests. */
export function toIntentResult(status: number, body: unknown): IntentResult {
  if (!isObject(body)) return couldntSave()
  const success = status >= 200 && status < 300
  if (success) {
    if (body.ok !== true) return couldntSave()
    const movedFrom = Array.isArray(body.movedFrom) ? body.movedFrom.filter(isMovedFrom) : []
    return {
      kind: 'ok',
      ids: readIds(body.ids),
      reachedLastPage: body.reachedLastPage === true,
      ...(movedFrom.length > 0 ? { movedFrom } : {}),
    }
  }
  const error = body.error
  if (!isObject(error) || typeof error.code !== 'string' || typeof error.message !== 'string') {
    return couldntSave()
  }
  if (error.kind === 'couldnt_save') return couldntSave(error.message)
  if (error.kind !== 'refusal') return couldntSave()
  const fields = error.fields ?? []
  if (!Array.isArray(fields) || !fields.every(isFieldError)) return couldntSave()
  const duplicates = error.duplicates ?? []
  if (!Array.isArray(duplicates) || !duplicates.every(isDuplicateMatch)) return couldntSave()
  return {
    kind: 'refusal',
    status,
    code: error.code as ErrorCode,
    message: error.message,
    fields,
    duplicates,
  }
}

/** Reads and parses an intent response; never throws. */
export async function parseIntentResponse(response: Response): Promise<IntentResult> {
  let body: unknown
  try {
    body = JSON.parse(await response.text())
  } catch {
    return couldntSave()
  }
  return toIntentResult(response.status, body)
}
