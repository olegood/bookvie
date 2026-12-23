// View queries: GET /api/views/<noun>, keyed ['view', <noun>]. A page sees
// one of three states. A failed first load is `failed` with a retry; a failed
// background refetch keeps the last data, still `ready`; only a hook with a
// flag for it says so (`useHomeView`'s `upToDate`, `fetchFailed` in
// `useBookView` and `useSequencesView`). The hooks that promise a fresh view
// (`useOptionalBookView`, `useFreshBookView`, `useFreshHomeView`) don't give
// that data after a failed read.

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { components } from './generated/schema.d.ts'

type Schemas = components['schemas']
export type HomeView = Schemas['HomeView']
export type HomeMainBook = Schemas['HomeMainBook']
export type HomeUpNext = Schemas['HomeUpNext']
export type HomeWaiting = Schemas['HomeWaiting']
export type HomeSideRead = Schemas['HomeSideRead']
export type CurrentReading = Schemas['CurrentReading']
export type CatalogView = Schemas['CatalogView']
export type ShelfBook = Schemas['ShelfBook']
export type LibraryMeter = Schemas['LibraryMeter']
export type BookDetailView = Schemas['BookDetailView']
export type BookReading = Schemas['BookReading']
export type BookCardNote = Schemas['BookCardNote']
export type BackupView = Schemas['BackupView']
export type DropboxBackupView = Schemas['DropboxBackupView']
export type CardNotesView = Schemas['CardNotesView']
export type CardNotesGroup = Schemas['CardNotesGroup']
export type CardNotesScope = Schemas['CardNotesScope']
export type StatsView = Schemas['StatsView']
export type StatsBucket = Schemas['StatsBucket']
export type StatsFinish = Schemas['StatsFinish']
export type AppInfoView = Schemas['AppInfoView']
export type SequencesView = Schemas['SequencesView']
export type SequenceView = Schemas['SequenceView']
export type SequenceBook = Schemas['SequenceBook']
/** The sequence a Book is in and its place there, as the catalog, home and book views carry it. */
export type BookSequence = Schemas['BookSequence']

export interface Views {
  home: HomeView
  catalog: CatalogView
  sequences: SequencesView
  backup: BackupView
  'app-info': AppInfoView
}
export type ViewName = keyof Views

export const VIEW_ROOT = 'view'
export const VIEWS_BASE = '/api/views'

export function viewKey<N extends ViewName>(name: N): readonly ['view', N] {
  return [VIEW_ROOT, name] as const
}

export class ViewLoadError extends Error {}

export async function fetchView<N extends ViewName>(name: N): Promise<Views[N]> {
  const response = await fetch(`${VIEWS_BASE}/${name}`)
  if (!response.ok) throw new ViewLoadError(`GET ${VIEWS_BASE}/${name}: ${response.status}`)
  return (await response.json()) as Views[N]
}

export type ViewState<T> =
  | { status: 'loading' }
  | { status: 'failed'; retry: () => void }
  | { status: 'ready'; data: T }

export interface ViewQuery<T> {
  data: T | undefined
  status: 'pending' | 'error' | 'success'
  refetch: () => unknown
}

export function toViewState<T>(query: ViewQuery<T>): ViewState<T> {
  if (query.data !== undefined) return { status: 'ready', data: query.data }
  if (query.status === 'error') {
    return {
      status: 'failed',
      retry: () => {
        void query.refetch()
      },
    }
  }
  return { status: 'loading' }
}

function useView<N extends ViewName>(name: N): ViewState<Views[N]> {
  const query = useQuery({ queryKey: viewKey(name), queryFn: () => fetchView(name) })
  return toViewState<Views[N]>(query)
}

/**
 * The home view, plus `upToDate`: its data is what the latest read answered.
 * `false` while any read is out, a background one included, and after a failed
 * one; a `ready` view then shows an earlier copy, which may predate a change
 * made elsewhere.
 */
export function useHomeView(): ViewState<HomeView> & { upToDate: boolean } {
  const query = useQuery({ queryKey: viewKey('home'), queryFn: () => fetchView('home') })
  return { ...toViewState<HomeView>(query), upToDate: !query.isFetching && query.status === 'success' }
}

/**
 * Whether the home view the cache holds was fetched after the caller
 * mounted and that fetch succeeded: `false` while a cached copy from an
 * earlier visit shows (it may predate a Book added since), and after a
 * failed refetch. Fetches like `useHomeView`, into the same cache. Call it
 * where the home view is first read, so its first fetch counts.
 */
export function useHomeViewFetchedAfterMount(): boolean {
  // 'always': refetch on mount even if a later default makes cached data count as fresh.
  const query = useQuery({ queryKey: viewKey('home'), queryFn: () => fetchView('home'), refetchOnMount: 'always' })
  return query.isFetchedAfterMount && query.status === 'success'
}

export function useCatalogView(): ViewState<CatalogView> {
  return useView('catalog')
}

/**
 * The `sequences` view as shown, and what a page needs to know about where it
 * came from (AD-7, AR92).
 */
export type SequencesViewState = ViewState<SequencesView> & {
  /**
   * The data comes from a fetch that succeeded after the caller mounted: only
   * then does a missing sequence mean it is gone. A later failed refetch keeps it.
   */
  fresh: boolean
  /**
   * Any fetch is in flight, a background one included: a one-shot read on
   * arrival waits until the view is ready and this is `false` (AD-7).
   */
  fetching: boolean
  /**
   * The last fetch has settled and failed, so a `ready` view is a copy kept
   * after it. `false` while the next one runs: an earlier failure says nothing
   * about that one.
   */
  fetchFailed: boolean
  /** When the data shown was fetched, to compare with `useSequencesFetchState`; 0 without data. */
  updatedAt: number
  /** Fetches again: for a page that can't use the copy it has. */
  refetch: () => void
}

export function useSequencesView(): SequencesViewState {
  const client = useQueryClient()
  const [updatedAtMount] = useState(() => client.getQueryState(viewKey('sequences'))?.dataUpdatedAt ?? 0)
  // 'always': refetch on mount even if a later default makes cached data count as fresh.
  const query = useQuery({
    queryKey: viewKey('sequences'),
    queryFn: () => fetchView('sequences'),
    refetchOnMount: 'always',
  })
  return {
    ...toViewState<SequencesView>(query),
    fresh: query.dataUpdatedAt > updatedAtMount,
    fetching: query.isFetching,
    fetchFailed: query.status === 'error' && !query.isFetching,
    updatedAt: query.dataUpdatedAt,
    refetch: () => void query.refetch(),
  }
}

/** The `sequences` view as the cache holds it, which a component may render a tick later. */
export interface SequencesFetchState {
  data: SequencesView | undefined
  /** The last fetch failed: `data` is the copy from before it. */
  failed: boolean
  updatedAt: number
}

/** Reads the `sequences` view's cache right now: once an intent has resolved, how its refetch went. */
export function useSequencesFetchState(): () => SequencesFetchState {
  const client = useQueryClient()
  return () => {
    const state = client.getQueryState<SequencesView>(viewKey('sequences'))
    return { data: state?.data, failed: state?.status === 'error', updatedAt: state?.dataUpdatedAt ?? 0 }
  }
}

export function useBackupView(): ViewState<BackupView> {
  return useView('backup')
}

/**
 * Which bookvie answers (version, mode, data folder, commit): the last loaded
 * copy, or `undefined` while it is pending or has never loaded. A failed
 * refetch keeps the last copy, so the dev frame never flickers away; the
 * caller treats `undefined` as production and says nothing about a failure.
 */
export function useAppInfo(): AppInfoView | undefined {
  return useQuery({ queryKey: viewKey('app-info'), queryFn: () => fetchView('app-info') }).data
}

/** The `book` view's key: under 'view', so every intent refetches it. */
export function bookViewKey(id: string): readonly ['view', 'book', string] {
  return [VIEW_ROOT, 'book', id] as const
}

/** GET /api/views/book?id=…; `null` when there is no such Book (404). */
export async function fetchBookView(id: string): Promise<BookDetailView | null> {
  const url = `${VIEWS_BASE}/book?${new URLSearchParams({ id })}`
  const response = await fetch(url)
  if (response.status === 404) return null
  if (!response.ok) throw new ViewLoadError(`GET ${url}: ${response.status}`)
  return (await response.json()) as BookDetailView
}

/** A view state, plus `missing` when the Book doesn't exist. */
export type BookViewState = ViewState<BookDetailView> | { status: 'missing' }

export function toBookViewState(query: ViewQuery<BookDetailView | null>): BookViewState {
  if (query.data === null) return { status: 'missing' }
  return toViewState<BookDetailView>({ ...query, data: query.data })
}

/**
 * The `book` view, plus `fetching` (the query's `isFetching`) so a one-shot
 * read on arrival can wait for a settled view (AD-7), and `fetchFailed`: the
 * last fetch failed, so a `ready` view is a cached copy kept after it.
 * `updatedAt` is when the data shown was fetched, to compare with
 * `useBookFetchedAt`: it moves on every successful refetch, even one that
 * answers the same data and so keeps the same object. 0 without data.
 */
export function useBookView(
  id: string,
): BookViewState & { fetching: boolean; fetchFailed: boolean; updatedAt: number } {
  const query = useQuery({ queryKey: bookViewKey(id), queryFn: () => fetchBookView(id) })
  // The optimistic result already reports fetching on a mount (or key change) that will refetch.
  return {
    ...toBookViewState(query),
    fetching: query.isFetching,
    fetchFailed: query.status === 'error',
    updatedAt: query.dataUpdatedAt,
  }
}

/**
 * Reads when the `book` view the cache holds right now was fetched: once an
 * intent has resolved, the time of its refetch, whose data a component may
 * render a tick later. A failed fetch doesn't move it. 0 without data.
 */
export function useBookFetchedAt(): (id: string) => number {
  const client = useQueryClient()
  return (id) => client.getQueryState<BookDetailView | null>(bookViewKey(id))?.dataUpdatedAt ?? 0
}

/**
 * The `card-notes` view's key: under 'view', so every intent refetches it.
 * Unscoped is `['view', 'card-notes']`, scoped adds the Book id.
 */
export function cardNotesViewKey(bookId?: string): readonly string[] {
  return bookId === undefined ? [VIEW_ROOT, 'card-notes'] : [VIEW_ROOT, 'card-notes', bookId]
}

/** GET /api/views/card-notes[?book=…]; `null` when the scoped Book doesn't exist (404). */
export async function fetchCardNotesView(bookId?: string): Promise<CardNotesView | null> {
  const query = bookId === undefined ? '' : `?${new URLSearchParams({ book: bookId })}`
  const url = `${VIEWS_BASE}/card-notes${query}`
  const response = await fetch(url)
  if (response.status === 404) return null
  if (!response.ok) throw new ViewLoadError(`GET ${url}: ${response.status}`)
  return (await response.json()) as CardNotesView
}

/**
 * A view state, plus `missing` when the scoped Book doesn't exist, and
 * `fetching` while any fetch is in flight, a background one included (a
 * window-focus refetch or one after an intent). Cached data still reads `ready`
 * while it refetches (no loading flash on Back); a view that is ready and not
 * fetching is settled, the notes as they are now. A failed refetch ends
 * fetching and keeps the cached copy, which then counts as settled.
 */
export type CardNotesViewState = (ViewState<CardNotesView> | { status: 'missing' }) & { fetching: boolean }

export function useCardNotesView(bookId?: string): CardNotesViewState {
  const query = useQuery({ queryKey: cardNotesViewKey(bookId), queryFn: () => fetchCardNotesView(bookId) })
  // The optimistic result already reports fetching on a mount (or key change) that will refetch.
  const fetching = query.isFetching
  if (query.data === null) return { status: 'missing', fetching }
  return { ...toViewState<CardNotesView>({ ...query, data: query.data }), fetching }
}

/**
 * Reads the `card-notes` view as the cache holds it right now (see
 * `useCachedBookView`). `undefined` when it isn't cached, `null` when the
 * scoped Book is gone.
 */
export function useCachedCardNotesView(): (bookId?: string) => CardNotesView | null | undefined {
  const client = useQueryClient()
  return (bookId) => client.getQueryData<CardNotesView | null>(cardNotesViewKey(bookId))
}

/**
 * What the latest read of the `book` view of `id` answered; nothing is
 * fetched without an `id`. `undefined` while any read is out, a background one
 * included, and after a failed one, even when an earlier copy is cached (it
 * may predate a change made elsewhere); `null` when the Book is gone.
 */
export function useOptionalBookView(id: string | undefined): BookDetailView | null | undefined {
  const query = useQuery({
    queryKey: bookViewKey(id ?? ''),
    queryFn: () => fetchBookView(id ?? ''),
    enabled: id !== undefined,
  })
  if (id === undefined || query.isFetching || query.isError) return undefined
  return query.data
}

/**
 * Reads the `book` view as the cache holds it right now: once an intent has
 * resolved this is the refetched copy, which a component may render a tick
 * later. `undefined` when it isn't cached, `null` when the Book is gone.
 */
export function useCachedBookView(): (id: string) => BookDetailView | null | undefined {
  const client = useQueryClient()
  return (id) => client.getQueryData<BookDetailView | null>(bookViewKey(id))
}

/**
 * The `book` view as fetched after the caller mounted: `loading` until then,
 * even when an older copy is cached (inactive views don't refetch after an
 * intent, so that copy may predate another tab's or a restore's change). For
 * a dialog that fixes its answers when it opens.
 */
export function useFreshBookView(id: string): BookViewState {
  // 'always': refetch on mount even if a later default makes cached data count as fresh.
  const query = useQuery({ queryKey: bookViewKey(id), queryFn: () => fetchBookView(id), refetchOnMount: 'always' })
  if (!query.isFetchedAfterMount) return { status: 'loading' }
  // A failed fetch keeps the cached copy as `data`; that copy is what this hook avoids.
  if (query.status === 'error') return toBookViewState({ ...query, data: undefined })
  return toBookViewState(query)
}

/**
 * The home view as fetched after the caller mounted: `loading` until then,
 * even when an older copy is cached (it may predate another tab's change of
 * the Main book or Up next), `failed` when that fetch fails. Later refetches
 * still come through. For a dialog that names the Main book and Up next from
 * its first render (`useFreshBookView`'s pattern).
 */
export function useFreshHomeView(): ViewState<HomeView> {
  // 'always': refetch on mount even if a later default makes cached data count as fresh.
  const query = useQuery({ queryKey: viewKey('home'), queryFn: () => fetchView('home'), refetchOnMount: 'always' })
  if (!query.isFetchedAfterMount) return { status: 'loading' }
  // A failed fetch keeps the cached copy as `data`; that copy is what this hook avoids.
  if (query.status === 'error') return toViewState<HomeView>({ ...query, data: undefined })
  return toViewState<HomeView>(query)
}

/**
 * Fetches the home view now into the shared home cache (so Home shows it
 * too) and resolves it, or `null` when the fetch fails. For a press that
 * decides from the Main book and Up next as the server has them.
 */
export function useFetchFreshHomeView(): () => Promise<HomeView | null> {
  const client = useQueryClient()
  return async () => {
    try {
      return await client.fetchQuery({ queryKey: viewKey('home'), queryFn: () => fetchView('home'), staleTime: 0 })
    } catch {
      return null
    }
  }
}

/** A stats range: both ends inclusive, as local `YYYY-MM-DD` dates. */
export interface DateRange {
  from: string
  to: string
}

/** A range to ask the stats view for: dates, or All time (no query). */
export type StatsRange = DateRange | 'all'

/**
 * The `stats` view's key: under 'view', so every intent refetches it. All
 * time is `['view', 'stats']`; a date range adds `from` and `to`.
 */
export function statsViewKey(range: StatsRange): readonly string[] {
  return range === 'all' ? [VIEW_ROOT, 'stats'] : [VIEW_ROOT, 'stats', range.from, range.to]
}

/** GET /api/views/stats[?from=…&to=…], both inclusive local dates; no query for All time. */
export async function fetchStatsView(range: StatsRange): Promise<StatsView> {
  const query = range === 'all' ? '' : `?${new URLSearchParams({ from: range.from, to: range.to })}`
  const url = `${VIEWS_BASE}/stats${query}`
  const response = await fetch(url)
  if (!response.ok) throw new ViewLoadError(`GET ${url}: ${response.status}`)
  return (await response.json()) as StatsView
}

/** The stats view as shown, and the range it belongs to. */
export interface ShownStats {
  range: StatsRange
  view: StatsView
}

/**
 * The stats view of `range`, or nothing fetched for `null`. While a new range
 * loads (or `range` is `null`), the previous range's result stays, with
 * `current` false; `current` is true once the data is `range`'s own.
 * `fetching` is true while any fetch of it runs, a background refetch
 * included; a failed refetch's kept copy is settled (`fetching` false).
 */
export type StatsViewState = ViewState<ShownStats> & { current: boolean; fetching: boolean }

export function useStatsView(range: StatsRange | null): StatsViewState {
  const query = useQuery({
    queryKey: range === null ? [VIEW_ROOT, 'stats', 'none'] : statsViewKey(range),
    queryFn: async (): Promise<ShownStats> => {
      if (range === null) throw new ViewLoadError('No range')
      return { range, view: await fetchStatsView(range) }
    },
    enabled: range !== null,
    placeholderData: keepPreviousData,
  })
  const current = range !== null && query.data !== undefined && !query.isPlaceholderData
  return { ...toViewState<ShownStats>(query), current, fetching: query.isFetching }
}
