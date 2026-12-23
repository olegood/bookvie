import { useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  useBookView,
  useCachedBookView,
  useCatalogView,
  useDeleteBook,
  type BookCardNote,
  type BookDetailView,
} from '../api/index.ts'
import AddToSequenceDialog from '../components/AddToSequenceDialog.tsx'
import Button from '../components/Button.tsx'
import ChangeColor from '../components/ChangeColor.tsx'
import Cover from '../components/Cover.tsx'
import EditPurpose from '../components/EditPurpose.tsx'
import FailureMessage from '../components/FailureMessage.tsx'
import FavouriteStar from '../components/FavouriteStar.tsx'
import FinishDialog from '../components/FinishDialog.tsx'
import Gauge from '../components/Gauge.tsx'
import PaceCalculator from '../components/PaceCalculator.tsx'
import PageHeading from '../components/PageHeading.tsx'
import RatingStars from '../components/RatingStars.tsx'
import { announce, clearAnnouncements } from '../lib/announce.ts'
import {
  currentReadingStatus,
  metadata,
  panelCover,
  readingLines,
  toPanelFields,
  type DeletedState,
} from '../lib/bookDetail.ts'
import { blockNotes, notePrefill, notesMatchCopy } from '../lib/cardNotes.ts'
import { COULDNT_LOAD } from '../lib/copy.ts'
import { detailOffersFinish, finishedStatus } from '../lib/markFinished.ts'
import { useNavigatedHere, usePageTitle } from '../lib/page.ts'
import { recordView } from '../lib/recentlyViewed.ts'
import { placeLine } from '../lib/sequences.ts'
import { SETTING_UP_NEXT } from '../lib/setUpNext.ts'
import { sideReadLabel } from '../lib/sideRead.ts'
import { detailPrimary } from '../lib/startReading.ts'
import { useCardNoteEditFlow, useCardNoteFlow } from '../lib/useCardNoteFlow.tsx'
import { useDeleteFlow, type DeleteBook } from '../lib/useDeleteFlow.tsx'
import { useDetailPause } from '../lib/useDetailPause.ts'
import { useDetailSetUpNext } from '../lib/useDetailSetUpNext.ts'
import { useDetailSideRead } from '../lib/useDetailSideRead.ts'
import { useFavourite } from '../lib/useFavourite.ts'
import { usePileFlow } from '../lib/usePileFlow.tsx'
import { PAUSING } from '../lib/usePauseFlow.tsx'
import { useSearchCount } from '../lib/useSearchCount.ts'
import { useStartFlow } from '../lib/useStartFlow.tsx'
import CardNotesBlock from './CardNotesBlock.tsx'
import NewBookPanel from './NewBookPanel.tsx'
import NotFoundPage from './NotFoundPage.tsx'
import styles from './BookDetailPage.module.css'

const NO_TAGS: readonly string[] = []

function FailedBook({ retry }: { retry: () => void }) {
  usePageTitle('Book')
  useEffect(() => {
    announce('alert', COULDNT_LOAD)
    return clearAnnouncements
  }, [])
  // Retrying shows the loading state, which unmounts this button; park
  // focus on `main` first so it doesn't fall to `body`.
  const tryAgain = () => {
    document.getElementById('main')?.focus()
    retry()
  }
  return (
    <div className={styles.page}>
      <PageHeading className={styles.pageTitle}>Book</PageHeading>
      <div className={styles.failure}>
        <FailureMessage>{COULDNT_LOAD}</FailureMessage>
        <Button onClick={tryAgain}>Try again</Button>
      </div>
    </div>
  )
}

type BookDetailProps = {
  book: BookDetailView
  /** `book` is what the latest read of the view answered, not an earlier copy. */
  upToDate: boolean
  /** When `book` was fetched. */
  updatedAt: number
  onDelete: DeleteBook
  /** Opens the Finish dialog, which the page hosts so a refetch to not-found keeps it. */
  onFinish: () => void
  finishButton: RefObject<HTMLButtonElement | null>
  /** Opens the Add to sequence dialog, hosted by the page too. */
  onAddToSequence: () => void
  sequenceButton: RefObject<HTMLButtonElement | null>
}

function BookDetail({
  book,
  upToDate,
  updatedAt,
  onDelete,
  onFinish,
  finishButton,
  onAddToSequence,
  sequenceButton,
}: BookDetailProps) {
  usePageTitle(book.title)
  const catalog = useCatalogView()
  const tags = catalog.status === 'ready' ? catalog.data.tags : NO_TAGS
  const [editing, setEditing] = useState(false)
  const readings = readingLines(book.readings)
  const readingsId = useId()
  const paceId = useId()
  const colorId = useId()
  const currentId = useId()
  const current = book.currentReading
  const { button: deleteButton, open: openConfirm, dialog: deleteDialog } = useDeleteFlow({ book, onDelete })

  const primary = detailPrimary(book)
  const {
    button: cardNoteButton,
    open: openCardNote,
    panel: cardNotePanel,
  } = useCardNoteFlow({
    bookId: book.id,
    initialPage: upToDate ? notePrefill(current?.currentPage ?? null) : undefined,
  })
  // Search card notes, in the block: the shown notes and the count once typing pauses.
  const [noteQuery, setNoteQuery] = useState('')
  const shownNotes = blockNotes(book.cardNotes, noteQuery)
  const shownNoteIds = shownNotes.map((note) => note.id)
  const noteCount = useSearchCount((query) => notesMatchCopy(blockNotes(book.cardNotes, query).length))
  const searchNotes = (value: string) => {
    setNoteQuery(value)
    noteCount.typed(value)
  }
  const cardNotesHeadingRef = useRef<HTMLHeadingElement>(null)
  const cachedBookView = useCachedBookView()
  const {
    editButton: noteEditButton,
    open: openNoteEditFor,
    find: findNoteEdit,
    panel: noteEditPanel,
  } = useCardNoteEditFlow({
    shownIds: () => shownNoteIds,
    // The view's own array, so focus waits for the refetch to render.
    source: book.cardNotes,
    cached: () => cachedBookView(book.id)?.cardNotes,
    fallback: () => cardNotesHeadingRef.current,
  })
  const openNoteEdit = (note: BookCardNote) => {
    // A count still waiting would empty the panel's regions.
    noteCount.cancel()
    openNoteEditFor(note, book.id)
  }
  // The pile holds every note of the Book, whatever the block shows.
  const pileOpener = useRef<HTMLButtonElement>(null)
  const { open: openPileFor, pile } = usePileFlow({
    editButton: findNoteEdit,
    fallback: () => pileOpener.current,
  })
  const openPile = (noteId?: string) => {
    // A count still waiting would speak over the pile.
    noteCount.cancel()
    openPileFor({ bookId: book.id, title: book.title, notes: book.cardNotes }, noteId)
  }
  const { button: startButton, open: openStart, dialog: startDialog } = useStartFlow({ bookId: book.id })

  const primaryOrHeading = () => startButton.current ?? document.querySelector<HTMLElement>('main h1')
  const {
    offered: offersSetUpNext,
    button: setUpNextButton,
    press: pressSetUpNext,
    busy: settingUpNext,
    failed: setUpNextFailed,
    regionSlot: setUpNextSlot,
    hint: setUpNextHint,
    hintId: setUpNextHintId,
  } = useDetailSetUpNext({ book, updatedAt, fallback: primaryOrHeading })
  const {
    offered: offersSideRead,
    button: sideReadButton,
    press: pressSideRead,
    busy: togglingSideRead,
    failed: sideReadFailed,
    regionSlot: sideReadSlot,
    reason: sideReadReason,
  } = useDetailSideRead({ book, fallback: primaryOrHeading })

  // Mark finished: the Main book, a Reading in progress, or a Book never finished (Story 4.5).
  const canFinish = detailOffersFinish(book)
  const {
    offered: canPause,
    button: pauseButton,
    request: requestPause,
    busy: pausing,
    failed: pauseFailed,
    regionSlot: pauseSlot,
    dialog: pauseDialog,
  } = useDetailPause({ book, primary, resume: startButton })

  // The star after the title: no optimistic change, the refetch sets it (Story 16.1).
  const { press: pressFavourite, inlineSlot: favouriteSlot, inlineFailed: favouriteFailed } = useFavourite()

  const onSaved = (_id: string, title: string) => {
    // SidePanel returns focus to Edit as it unmounts.
    setEditing(false)
    announce('status', `Saved ${title}.`)
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.side}>
          <Cover coverFile={book.coverFile} title={book.title} finished={book.finished} percent={book.percent} />
          <div className={styles.actions}>
            {primary !== null && (
              <Button ref={startButton} variant="primary" onClick={openStart}>
                {primary}
              </Button>
            )}
            {offersSetUpNext && (
              <Button
                ref={setUpNextButton}
                aria-describedby={setUpNextHint !== null ? setUpNextHintId : undefined}
                disabledReason={settingUpNext ? SETTING_UP_NEXT : undefined}
                onClick={pressSetUpNext}
              >
                Set as Up next
              </Button>
            )}
            {setUpNextHint !== null && (
              <p id={setUpNextHintId} className={styles.hint}>
                {setUpNextHint}
              </p>
            )}
            {/* Below Set as Up next, or where it was once a stale tab's refusal has removed it. */}
            <div
              ref={setUpNextSlot}
              className={styles.regions}
              data-show-alert={setUpNextFailed ? 'true' : undefined}
            />
            {canPause && (
              <Button ref={pauseButton} disabledReason={pausing ? PAUSING : undefined} onClick={requestPause}>
                Pause
              </Button>
            )}
            {/* Below Pause, or below Resume once a stale tab's refusal has made the Book Up next. */}
            <div ref={pauseSlot} className={styles.regions} data-show-alert={pauseFailed ? 'true' : undefined} />
            {canFinish && (
              <Button ref={finishButton} onClick={onFinish}>
                Mark finished
              </Button>
            )}
            {offersSideRead && (
              <Button
                ref={sideReadButton}
                disabledReason={sideReadReason}
                reasonClassName={!togglingSideRead && book.sideReadsFull ? styles.hint : undefined}
                onClick={pressSideRead}
              >
                {sideReadLabel(book.sideRead)}
              </Button>
            )}
            {/* Below Mark as Side read / Remove from side, or where it was once a refetch has removed it. */}
            <div ref={sideReadSlot} className={styles.regions} data-show-alert={sideReadFailed ? 'true' : undefined} />
            <Button ref={sequenceButton} onClick={onAddToSequence}>
              {book.sequence === null ? 'Add to sequence' : 'Move to another sequence'}
            </Button>
            <Button ref={cardNoteButton} onClick={openCardNote}>
              Add card note
            </Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button ref={deleteButton} onClick={openConfirm}>
              Delete
            </Button>
          </div>
        </div>
        <div className={styles.info}>
          <div className={styles.titleRow}>
            <PageHeading className={styles.title}>{book.title}</PageHeading>
            <FavouriteStar
              favourite={book.favourite}
              label="Favourite"
              variant="detail"
              className={styles.favourite}
              onPress={() => pressFavourite({ id: book.id, title: book.title }, !book.favourite)}
            />
          </div>
          {/* Under the title row: the star's couldn't-save line. */}
          <div ref={favouriteSlot} className={styles.regions} data-show-alert={favouriteFailed ? 'true' : undefined} />
          {book.subtitle && <p className={styles.subtitle}>{book.subtitle}</p>}
          <p className={styles.authors}>{book.authors.join('; ')}</p>
          <dl className={styles.metadata}>
            {metadata(book).map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {book.tags.length > 0 && (
            <ul className={styles.tags} aria-label="Tags">
              {book.tags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          )}
          {book.sequence !== null && (
            <p className={styles.place}>
              <Link to={`/sequences/${book.sequence.id}`}>{placeLine(book.sequence)}</Link>
            </p>
          )}
          {current !== null && (
            <section className={styles.block} aria-labelledby={currentId}>
              <h2 id={currentId} className={styles.blockLabel}>
                Current reading
              </h2>
              <p className={styles.status}>{currentReadingStatus(current)}</p>
              <Gauge title={book.title} page={current.currentPage} pages={book.pages} percent={current.percent} />
              <EditPurpose key={book.id} bookId={book.id} purpose={current.purpose} />
            </section>
          )}
          <CardNotesBlock
            bookId={book.id}
            notes={book.cardNotes}
            shown={shownNotes}
            query={noteQuery}
            onSearch={searchNotes}
            heading={cardNotesHeadingRef}
            editButton={noteEditButton}
            onEdit={openNoteEdit}
            pileOpener={pileOpener}
            onOpenPile={openPile}
          />
          <section className={styles.block} aria-labelledby={readingsId}>
            <h2 id={readingsId} className={styles.blockLabel}>
              Readings
            </h2>
            {readings.length === 0 ? (
              <p className={styles.none}>Not read yet.</p>
            ) : (
              <ul className={styles.readings}>
                {readings.map((reading) => (
                  <li key={reading.id} className={styles.reading}>
                    <span>{reading.text}</span>
                    {reading.rating !== null && <RatingStars rating={reading.rating} />}
                    {reading.purposeFulfilled !== null && <span>{reading.purposeFulfilled}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className={styles.block} aria-labelledby={paceId}>
            <h2 id={paceId} className={styles.blockLabel}>
              How long until…?
            </h2>
            <PaceCalculator key={book.id} pagesLeft={book.pagesLeft} measuredPace={book.measuredPace} />
          </section>
          <section className={styles.block} aria-labelledby={colorId}>
            <ChangeColor book={book} level={2} headingId={colorId} />
          </section>
        </div>
      </div>
      {editing && (
        <NewBookPanel
          tags={tags}
          book={{ id: book.id, fields: toPanelFields(book), cover: panelCover(book) }}
          onClose={() => setEditing(false)}
          onSaved={onSaved}
        />
      )}
      {startDialog}
      {cardNotePanel}
      {noteEditPanel}
      {pile}
      {pauseDialog}
      {deleteDialog}
    </div>
  )
}

/**
 * Book detail (EXPERIENCE.md → Book detail) at `/book/:bookId`: one surface
 * card; on the left the cover (an `img` "Cover of *Title*") or the no-cover
 * placeholder (`role="img"` "No cover"), 200×300, then the action stack
 * (the state-aware primary — **Start reading** or **Resume**, none for the
 * Main book — then **Set as Up next** unless the Book is Main, or is Up next
 * and either was chosen by hand or is in no sequence and wasn't put there by
 * a finish, then **Pause** for the Main book,
 * then **Mark finished** for the Main book, a Book with a Reading in
 * progress or a Book never finished
 * (`lib/markFinished.ts`), then **Mark as Side read** or **Remove from
 * side** unless the Book is Main, then **Add to sequence**, or **Move to
 * another sequence** when the Book is in one, and **Add card note** (both always), then
 * **Edit**, then **Delete**); the Book on the right. An unknown id shows
 * the not-found page. The title is set by the child that renders, never
 * here: child effects run first, so a title set here would overwrite the
 * not-found page's.
 *
 * The Current reading block (the Main book or a paused Book) shows the
 * status, the gauge and the Purpose with **Edit Purpose**; the server
 * supplies every number. The primary opens the Start dialog
 * (`lib/useStartFlow.tsx`) and **Mark finished** the Finish dialog; Cancel
 * or Esc returns focus to the opener.
 * Done for the Main book goes Home (Story 3.6). Done for any other Book
 * (Story 4.5) keeps the page at `/book/:id`: once the dialog has unmounted,
 * focus goes to the `h1`, then `status` reads "Finished *X*."; the refetched
 * view already lists the finished Reading.
 * The "Card notes (N)" block, between Current reading and Readings, shows
 * the first three notes in page order with their page refs, or "No card
 * notes yet." (heading "Card notes"). With notes, its Search card notes
 * field (Story 5.3) shows every matching note while it holds text, matches
 * in `<mark>`, and "N notes match." in `status` once typing pauses; "See
 * all card notes" opens the Card notes page scoped to the Book. "Go through
 * as a pile" and each note's page-ref chip open the Card notes pile
 * (`lib/usePileFlow.tsx`; Story 5.4) over every note of the Book; Close or
 * Esc returns focus to the last viewed note's Edit if shown, else "Go
 * through as a pile". **Add card note**
 * (`lib/useCardNoteFlow.tsx`) opens the Card note panel with Page prefilled
 * from Current reading (at least 1), empty without one. While the view is
 * being read again, or after a read that failed, the page still shows the
 * copy it has, but the panel opens with Page empty, and the next read that
 * succeeds fills it if the user hasn't changed it. Cancel, Esc and a save
 * return focus to **Add card note**, and after a save `status` reads "Card
 * note saved.". Each shown note's **Edit** ("Edit p.96";
 * `useCardNoteEditFlow`) opens the same panel as "Edit card note", with
 * **Delete** at the left stacking the "Delete this card note?" Confirm
 * dialog over it (Story 5.2). After a save focus goes to that note's Edit
 * (the block heading if the edit moved it out of the notes shown), then
 * `status` reads "Card note saved."; Cancel or Esc return to it. After a
 * delete focus goes to the Edit of the note now shown in its place (the
 * next note), else the heading; nothing is announced.
 * The Readings block lists each Reading newest first: "Started … · Finished
 * …", its stars when rated, and "Purpose fulfilled: …" when answered.
 * The "How long until…?" block, between Readings and Change color, holds the
 * pace calculator (`components/PaceCalculator.tsx`, Story 6.1): a "pages/day"
 * field prefilled with Measured pace and the result for the Book's pages
 * left, or "Nothing left to read." when none are left.
 *
 * **Pause** (`lib/useDetailPause.ts`, on `lib/usePauseFlow.tsx`) sends
 * `pause` at once with no Up next, else opens the Confirm dialog naming where the Up next goes; Cancel or Esc
 * returns focus to **Pause**. A failure without the dialog shows its line
 * directly below **Pause**, focus kept there; when it is a stale tab's
 * refusal and the refetch makes the Book Up next, focus and the line move to
 * its **Resume**. Once the refetched view shows
 * the Book as a paused Up next, focus goes to its **Resume** and then
 * `status` reads "Paused *X* at p.N. It's Up next."
 *
 * **Set as Up next** (`lib/useDetailSetUpNext.ts`, on `lib/useOneClickFlow.ts`)
 * sends `set-up-next` at once, with no dialog, `aria-disabled` while it is
 * out, with the hint "Replaces the current Up next." under it while another
 * Book is Up next. For an Up next Book that wasn't chosen by hand and is in a
 * sequence or was put there by a finish, the button still shows, with the
 * hint "Keeps it Up next when you finish a Book of a sequence." (Story 19.3,
 * Epic 19 retro item 126). Once the refetched view shows the Book as Up next,
 * chosen by hand, the button is gone and focus goes to the primary (the `h1`
 * if none), then `status` reads "*X* is Up next.". A refetched view that
 * doesn't show it as Up next, chosen by hand (another tab overtook the
 * press), says nothing, nor does a later change; focus stays on the button,
 * or goes to the primary (else the `h1`) if that view has no button. A failure
 * shows its line directly below the button, focus kept there; when a stale
 * tab's refusal has removed the button, focus goes to the primary (else the
 * `h1`) and the line stays where the button was.
 *
 * **Mark as Side read** / **Remove from side** (Story 4.7) work the same
 * way (`lib/useDetailSideRead.ts`, on `lib/useOneClickFlow.ts`), sending
 * `mark-side-read` or `unmark-side-read`: once the refetched view shows the flip, focus goes to
 * the primary (the `h1` if none), then `status` reads "*X* is on the side."
 * or "*X* is off the side.". At 3 Side reads (`sideReadsFull`) **Mark as
 * Side read** stays focusable with `aria-disabled="true"` and the visible
 * hint "Up to 3 side reads." as its description; a press does nothing.
 *
 * **Add to sequence** / **Move to another sequence** opens the Add to
 * sequence dialog (`components/AddToSequenceDialog.tsx`), hosted by the page
 * as the Finish dialog is. Any close returns focus to the button; after a save
 * `status` says the Book's place, which the link under the tags ("Book 3 of 5
 * in Learn Rust") shows too.
 *
 * Delete (`lib/useDeleteFlow.tsx`): once `delete-book` is sent, the refetched view may already say the
 * Book is gone before the request resolves. Until the outcome is known the
 * page renders nothing rather than the not-found page; on success it
 * replaces this history entry with Catalog, handing over the title. On a
 * refusal (the Book was already gone) the not-found page shows as usual.
 */
export default function BookDetailPage() {
  const { bookId = '' } = useParams()
  const view = useBookView(bookId)
  const sendDelete = useDeleteBook()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)
  // The Book the Finish dialog is open for. Hosted here, not in BookDetail:
  // a 409 `book_not_found` refetches the view to `missing`, and the dialog
  // must keep its alert line and answers over the not-found page.
  const [finishingId, setFinishingId] = useState<string | null>(null)
  const finishButton = useRef<HTMLButtonElement>(null)
  // Set when the Finish dialog is cancelled, so focus returns to Mark finished once it has unmounted.
  const [finishRefocus, setFinishRefocus] = useState(0)

  useEffect(() => {
    if (finishRefocus === 0) return
    // The opener is gone when a refetch says the Book is finished (no Reading in progress) or gone: park focus on `main`.
    const target = finishButton.current ?? document.getElementById('main')
    target?.focus()
  }, [finishRefocus])

  // The Book the Add to sequence dialog is open for, by the title it had then; hosted here for the same reason.
  const [sequencing, setSequencing] = useState<{ id: string; title: string } | null>(null)
  const sequenceButton = useRef<HTMLButtonElement>(null)
  const sequencedLine = useRef<string | null>(null)
  const [sequencingClosed, setSequencingClosed] = useState(0)

  // Once the dialog has unmounted: focus, then what it saved. The button is gone when the Book is.
  useEffect(() => {
    if (sequencingClosed === 0) return
    const target = sequenceButton.current ?? document.querySelector<HTMLElement>('main h1')
    target?.focus()
    const line = sequencedLine.current
    sequencedLine.current = null
    if (line !== null) announce('status', line)
  }, [sequencingClosed])

  const closeSequencing = useCallback((line: string | null) => {
    sequencedLine.current = line
    setSequencing(null)
    setSequencingClosed((count) => count + 1)
  }, [])
  const cancelSequencing = useCallback(() => closeSequencing(null), [closeSequencing])

  // A view counts as use on Home, in this browser (AR83): recorded once per
  // page key and Book, decided on the first settled view of the visit (AD-7):
  // not while loading or fetching, since a cached copy reads `ready` while
  // its refetch may still turn it `missing`. A navigation, Back, Forward, a
  // first load and a reload each bring a page key; a refetch on the same key
  // (window focus, after an edit, Try again after a failed load) doesn't
  // record, and `missing` or `failed` never does. Nor does a cached copy whose
  // refetch failed: the Book couldn't load (AD-7, AD-15).
  const { key: pageKey } = useNavigatedHere()
  const settledOn = useRef<string | null>(null)
  useEffect(() => {
    if (view.status === 'loading' || view.fetching) return
    const visit = `${pageKey}\n${bookId}`
    if (settledOn.current === visit) return
    settledOn.current = visit
    if (view.status === 'ready' && !view.fetchFailed) recordView(bookId)
  }, [view.status, view.fetching, view.fetchFailed, pageKey, bookId])

  // The Book was deleted in another tab while this page showed it: focus fell
  // with the page. After a client-side navigation the `h1` has already taken it.
  const status = view.status
  const shownBook = useRef(false)
  useEffect(() => {
    if (status === 'ready') shownBook.current = true
    if (status !== 'missing' || !shownBook.current) return
    if (document.activeElement === null || document.activeElement === document.body) {
      document.querySelector<HTMLElement>('main h1')?.focus()
    }
  }, [status])

  const cancelFinish = useCallback(() => {
    setFinishingId(null)
    setFinishRefocus((count) => count + 1)
  }, [])

  // A non-Main finish stays here: once the dialog has unmounted, focus goes
  // to the `h1`, then `status` says what was finished.
  const finishedLine = useRef<string | null>(null)
  const [finishedHere, setFinishedHere] = useState(0)

  useEffect(() => {
    const line = finishedLine.current
    if (finishedHere === 0 || line === null) return
    finishedLine.current = null
    document.querySelector<HTMLElement>('main h1')?.focus()
    announce('status', line)
  }, [finishedHere])

  const onFinishedHere = useCallback((title: string) => {
    finishedLine.current = finishedStatus(title)
    setFinishingId(null)
    setFinishedHere((count) => count + 1)
  }, [])

  const onDelete: DeleteBook = async (id, title) => {
    setDeleting(true)
    const result = await sendDelete(id)
    if (result.kind === 'ok') {
      const state: DeletedState = { deleted: { title } }
      void navigate('/catalog', { replace: true, state })
      return { ok: true }
    }
    setDeleting(false)
    return { ok: false, message: result.message }
  }

  const finishDialog = finishingId === bookId && (
    <FinishDialog bookId={bookId} onCancel={cancelFinish} onFinishedHere={onFinishedHere} />
  )
  const sequenceDialog = sequencing?.id === bookId && (
    <AddToSequenceDialog
      bookId={sequencing.id}
      title={sequencing.title}
      onCancel={cancelSequencing}
      onSaved={closeSequencing}
    />
  )
  let content
  // While the delete is out, any non-ready view (missing, or a failed refetch) renders nothing.
  if (view.status === 'loading' || (deleting && view.status !== 'ready')) content = null
  else if (view.status === 'missing') content = <NotFoundPage />
  else if (view.status === 'failed') content = <FailedBook retry={view.retry} />
  else {
    const { id, title } = view.data
    content = (
      <BookDetail
        key={id}
        book={view.data}
        upToDate={!view.fetching && !view.fetchFailed}
        updatedAt={view.updatedAt}
        onDelete={onDelete}
        onFinish={() => setFinishingId(bookId)}
        finishButton={finishButton}
        onAddToSequence={() => setSequencing({ id, title })}
        sequenceButton={sequenceButton}
      />
    )
  }
  return (
    <>
      {content}
      {finishDialog}
      {sequenceDialog}
    </>
  )
}
