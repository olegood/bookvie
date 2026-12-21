"""The ``home``, ``catalog`` and ``book`` views: pure functions of the committed library.

:func:`cover_path` is the lookup behind ``/media/covers/<name>``.
"""

from collections.abc import Mapping
from datetime import date, datetime, time
from pathlib import Path

from bookvie.domain import (
    MAX_SIDE_READS,
    Book,
    Library,
    Reading,
    SequencePlace,
    current_reading,
    days_left,
    fill_after_finish,
    is_finished,
    measured_pace,
    pages_left,
    percent,
    reading_status,
    sequence_places,
    title_key,
)
from bookvie.domain.book_fields import merge_tags
from bookvie.intents.contract import book_not_found
from bookvie.store import COVERS_DIR, Store, read_last_export, read_recent_edits, referenced_covers

from .models import (
    BookCardNote,
    BookDetailView,
    BookEditForm,
    BookReading,
    BookSequence,
    CatalogView,
    CurrentReading,
    HomeMainBook,
    HomeSideRead,
    HomeUpNext,
    HomeView,
    HomeWaiting,
    LibraryMeter,
    Role,
    ShelfBook,
    UpNextAfterFinish,
    UpNextDisplaced,
)


def _has_cover(book: Book) -> bool:
    return book.cover_file is not None


def _book_sequence(place: SequencePlace | None) -> BookSequence | None:
    """The ``sequence`` of a Book standing at ``place``, or ``None`` for one in no sequence."""
    if place is None:
        return None
    sequence = place.sequence
    return BookSequence(
        id=sequence.id,
        name=sequence.name,
        place=place.place,
        book_count=len(sequence.book_ids),
    )


def pace_of(library: Library) -> float | None:
    """The library's Measured pace as the views send it (AD-6)."""
    pace = measured_pace(library)
    return None if pace is None else float(pace)


def _shelf_book(library: Library, book: Book, place: SequencePlace | None) -> ShelfBook:
    role, waiting_page = _role(library, book)
    reading = current_reading(book)
    return ShelfBook(
        id=book.id,
        title=book.title,
        subtitle=book.subtitle,
        first_author=book.authors[0] if book.authors else "",
        author_count=len(book.authors),
        authors=list(book.authors),
        pages=book.pages,
        edition=book.edition,
        year=book.year,
        created_at=book.created_at,
        spine_color=book.spine_color,
        spine_color_user=book.spine_color_user,
        spine_color_from_cover=book.spine_color_from_cover,
        has_cover=_has_cover(book),
        cover_file=book.cover_file,
        finished=is_finished(book),
        role=role,
        current_page=reading.current_page if reading else None,
        percent=percent(reading.current_page, book.pages) if reading else None,
        waiting_page=waiting_page,
        side_read=book.id in library.side_read_book_ids,
        type=book.type,
        language=book.language,
        tags=list(book.tags),
        publisher=book.publisher,
        favourite=book.favourite,
        sequence=_book_sequence(place),
    )


def _meter(library: Library) -> LibraryMeter:
    return LibraryMeter(
        finished=sum(1 for book in library.books if is_finished(book)),
        total=len(library.books),
    )


def catalog(library: Library) -> CatalogView:
    """Every Book, in library order (the client sorts), the meter and the tags.

    Tags merge ignoring case; the first spelling in library order wins.
    Library-scope pages left is the sum of every Book's Book-scope pages left
    (FR-15), so the two scopes can't disagree.
    """
    places = sequence_places(library)
    return CatalogView(
        meter=_meter(library),
        books=[_shelf_book(library, b, places.get(b.id)) for b in library.books],
        tags=merge_tags(tag for b in library.books for tag in b.tags),
        pages_left=sum(pages_left(b) for b in library.books),
        measured_pace=pace_of(library),
    )


def _main_book(library: Library) -> HomeMainBook | None:
    """The Main book for Home's card; ``None`` when there is none.

    The Main book always has an unfinished Reading (an invariant); without
    one it reads as page 0. Days left uses the library's Measured pace.
    """
    if library.main_book_id is None:
        return None
    book = library.book(library.main_book_id)
    if book is None:
        return None
    reading = current_reading(book)
    page = reading.current_page if reading else 0
    return HomeMainBook(
        id=book.id,
        title=book.title,
        authors=list(book.authors),
        edition=book.edition,
        cover_file=book.cover_file,
        has_cover=_has_cover(book),
        pages=book.pages,
        current_page=page,
        percent=percent(page, book.pages),
        days_left=days_left(pages_left(book), measured_pace(library)),
        last_progress_update=reading.last_progress_update if reading else None,
        card_note_count=len(book.card_notes),
        finished=is_finished(book),
    )


def _up_next(library: Library) -> HomeUpNext | None:
    """The Up next Book for Home; ``None`` without one, when missing, or when it is Main."""
    up_next_id = library.up_next_book_id
    if up_next_id is None or up_next_id == library.main_book_id:
        return None
    book = library.book(up_next_id)
    if book is None:
        return None
    reading = current_reading(book)
    return HomeUpNext(
        id=book.id,
        title=book.title,
        authors=list(book.authors),
        cover_file=book.cover_file,
        has_cover=_has_cover(book),
        paused=reading is not None,
        side_read=book.id in library.side_read_book_ids,
        finished=is_finished(book),
        percent=percent(reading.current_page, book.pages) if reading else None,
    )


def _midnight(day: date) -> datetime:
    """00:00 on ``day`` in the server's local zone, with that moment's own offset."""
    return datetime.combine(day, time()).astimezone()


def _last_touch(book: Book) -> datetime:
    """The Book's derived last touch (AR80): the latest of its recorded times.

    Every Reading's ``lastProgressUpdate``, ``startDate``, ``pausedAt`` and
    ``finishDate``, every Card note's ``createdAt``, and the Book's
    ``createdAt``. A date counts as 00:00 that day in the server's zone.
    """
    touches: list[datetime] = [book.created_at]
    for reading in book.readings:
        if reading.last_progress_update is not None:
            touches.append(reading.last_progress_update)
        for day in (reading.start_date, reading.paused_at, reading.finish_date):
            if day is not None:
                touches.append(_midnight(day))
    touches.extend(note.created_at for note in book.card_notes)
    return max(touches)


def _touch(derived: datetime, stamp: datetime | None) -> datetime:
    """The later of a Book's derived touch and its edit stamp, compared as instants."""
    return derived if stamp is None or stamp <= derived else stamp


def _slice_priority(
    library: Library, recent_edits: Mapping[str, datetime] | None = None
) -> tuple[list[str], dict[str, datetime]]:
    """Home's slice priority and its run's last touches (AD-6, AR80, AR82).

    The head is the Main book, then Up next, each once; a role naming a
    missing Book is skipped. Every other Book follows by its touch, newest
    first: the later of :func:`_last_touch` and its ``recent_edits`` stamp
    (an id not in the library is ignored); ties by :func:`title_key`, then
    stored order in ``books``. The map holds exactly the run's ids, in run
    order.
    """
    stamps = recent_edits or {}
    head: list[str] = []
    for role_id in (library.main_book_id, library.up_next_book_id):
        if role_id is not None and role_id not in head and library.book(role_id):
            head.append(role_id)
    run = [
        (_touch(_last_touch(book), stamps.get(book.id)), book)
        for book in library.books
        if book.id not in head
    ]
    # Newest first, then title key, then stored order: sort stably by the
    # title key (stored order kept), then stably by the instant descending.
    run.sort(key=lambda item: title_key(item[1].title))
    run.sort(key=lambda item: item[0], reverse=True)
    last_touched = {book.id: touched for touched, book in run}
    return head + list(last_touched), last_touched


def _waiting(library: Library) -> list[HomeWaiting]:
    """Waiting for you: every Book whose role is ``waiting`` (Up next wins), in order (AD-6).

    By ``pausedAt``, oldest first, a Reading without one (only from a
    hand-edited or restored file) first of all; then :func:`title_key`, then
    Book id. No cap.
    """
    paused: list[tuple[Book, Reading]] = []
    for book in library.books:
        role, reading = _role_reading(library, book)
        if role == "waiting" and reading is not None:
            paused.append((book, reading))
    paused.sort(
        key=lambda item: (
            item[1].paused_at is not None,
            item[1].paused_at or date.min,
            title_key(item[0].title),
            item[0].id,
        )
    )
    return [
        HomeWaiting(
            id=book.id,
            title=book.title,
            pages=book.pages,
            current_page=reading.current_page,
            percent=percent(reading.current_page, book.pages),
        )
        for book, reading in paused
    ]


def _side_reads(library: Library) -> list[HomeSideRead]:
    """On the side: every Side read, in ``sideReadBookIds`` order; a missing Book is skipped."""
    rows: list[HomeSideRead] = []
    for book_id in library.side_read_book_ids:
        book = library.book(book_id)
        if book is not None:
            rows.append(HomeSideRead(id=book.id, title=book.title, authors=list(book.authors)))
    return rows


def _current_sequence_id(
    main_book: HomeMainBook | None, up_next: HomeUpNext | None, books: list[ShelfBook]
) -> str | None:
    """The sequence of the Book Home is about: the Main book, or without one Up next (AR95)."""
    current = main_book or up_next
    if current is None:
        return None
    sequence = next((book.sequence for book in books if book.id == current.id), None)
    return sequence.id if sequence is not None else None


def home(
    library: Library,
    last_export_at: datetime | None = None,
    recent_edits: Mapping[str, datetime] | None = None,
) -> HomeView:
    """Home's view of the committed library.

    The Main book, Up next, Waiting for you, On the side, "Last export", the Catalog's
    books and meter, the slice priority and its run's last touches (with the
    ``recentEdits`` stamps, Story 18.2), and which sequence Home shows. The client
    orders ``books`` into the slice's run and packs its first 3 rows.
    """
    view = catalog(library)
    slice_priority, last_touched = _slice_priority(library, recent_edits)
    main_book, up_next = _main_book(library), _up_next(library)
    return HomeView(
        meter=view.meter,
        books=view.books,
        main_book=main_book,
        up_next=up_next,
        waiting=_waiting(library),
        side_reads=_side_reads(library),
        last_export_at=last_export_at,
        slice_priority=slice_priority,
        last_touched=last_touched,
        current_sequence_id=_current_sequence_id(main_book, up_next, view.books),
    )


def home_for(store: Store) -> HomeView:
    """:func:`home` of the committed library, with "Last export" and the edit stamps
    from ``local-state.json``."""
    data_dir = store.data_dir
    return home(store.library, read_last_export(data_dir), read_recent_edits(data_dir))


def _role_reading(library: Library, book: Book) -> tuple[Role, Reading | None]:
    """The Book's role and the Reading it is about: for ``main`` and ``waiting``, and for
    ``upNext`` its paused (current) Reading, ``None`` when it has none."""
    if library.main_book_id == book.id:
        return "main", current_reading(book)
    if library.up_next_book_id == book.id:
        return "upNext", current_reading(book)
    reading = current_reading(book)
    if reading is not None and reading_status(library, book, reading) == "paused":
        return "waiting", reading
    return None, None


def _waiting_page(role: Role, reading: Reading | None) -> int | None:
    """For ``waiting``, the paused Reading's page."""
    return reading.current_page if role == "waiting" and reading is not None else None


def _role(library: Library, book: Book) -> tuple[Role, int | None]:
    """The Book's role and, for ``waiting``, the paused Reading's page."""
    role, reading = _role_reading(library, book)
    return role, _waiting_page(role, reading)


def _current_reading(book: Book, role: Role, reading: Reading | None) -> CurrentReading | None:
    """Book detail's Current reading block; ``None`` for a Book with no Reading in progress."""
    if reading is None or role is None:
        return None
    return CurrentReading(
        status=role,
        start_date=reading.start_date,
        current_page=reading.current_page,
        percent=percent(reading.current_page, book.pages),
        purpose=reading.purpose,
    )


def card_note_views(book: Book) -> list[BookCardNote]:
    """The Book's Card notes in page order: ``pageStart``, then ``createdAt``."""
    return [
        BookCardNote(
            id=n.id,
            text=n.text,
            page_start=n.page_start,
            page_end=n.page_end,
            created_at=n.created_at,
        )
        for n in sorted(book.card_notes, key=lambda n: (n.page_start, n.created_at))
    ]


def _edit_form(book: Book, latest_finish_date: date | None) -> BookEditForm:
    """The Edit book panel's prefill, as the client's ``toPanelFields`` builds it."""
    return BookEditForm(
        title=book.title,
        subtitle=book.subtitle or "",
        pages=str(book.pages),
        authors="; ".join(book.authors),
        edition=str(book.edition),
        language=book.language,
        publisher=book.publisher,
        type=book.type,
        isbn=book.isbn or "",
        year="" if book.year is None else str(book.year),
        finished_on="" if latest_finish_date is None else latest_finish_date.isoformat(),
        tags=", ".join(book.tags),
        spine_color=book.spine_color_user or "",
    )


def _up_next_after_finish(library: Library, book: Book) -> UpNextAfterFinish | None:
    """What finishing ``book`` would put in Up next, as ``finish-reading`` decides it (AR98)."""
    fill = fill_after_finish(library, book.id)
    if fill is None:
        return None
    out = fill.displaced
    return UpNextAfterFinish(
        book_id=fill.book.id,
        title=fill.book.title,
        displaced=None
        if out is None
        else UpNextDisplaced(
            book_id=out.id,
            title=out.title,
            paused=current_reading(out) is not None,
            side_read=out.id in library.side_read_book_ids,
        ),
    )


def book_detail(library: Library, book_id: str) -> BookDetailView | None:
    """One Book for Book detail, or ``None`` when there is no such Book."""
    book = library.book(book_id)
    if book is None:
        return None
    latest = book.latest_finished()
    current = current_reading(book)
    role, reading = _role_reading(library, book)
    side_read = book.id in library.side_read_book_ids
    return BookDetailView(
        id=book.id,
        title=book.title,
        subtitle=book.subtitle,
        authors=list(book.authors),
        pages=book.pages,
        edition=book.edition,
        language=book.language,
        publisher=book.publisher,
        type=book.type,
        isbn=book.isbn,
        year=book.year,
        tags=list(book.tags),
        spine_color=book.spine_color,
        spine_color_user=book.spine_color_user,
        cover_file=book.cover_file,
        spine_color_from_cover=book.spine_color_from_cover,
        has_cover=_has_cover(book),
        finished=is_finished(book),
        favourite=book.favourite,
        latest_finish_date=latest.finish_date if latest else None,
        edit_form=_edit_form(book, latest.finish_date if latest else None),
        readings=[
            BookReading(
                id=r.id,
                start_date=r.start_date,
                finish_date=r.finish_date,
                rating=r.rating,
                purpose_fulfilled=r.purpose_fulfilled,
                purpose=r.purpose,
            )
            for r in book.readings
        ],
        role=role,
        waiting_page=_waiting_page(role, reading),
        current_reading=_current_reading(book, role, reading),
        side_read=side_read,
        side_reads_full=not side_read and len(library.side_read_book_ids) >= MAX_SIDE_READS,
        sequence=_book_sequence(sequence_places(library).get(book.id)),
        up_next_chosen_by_hand=role == "upNext" and library.up_next_chosen_by_hand,
        up_next_filled_by_finish=role == "upNext" and library.up_next_filled_by_finish,
        up_next_after_finish=_up_next_after_finish(library, book),
        card_notes=card_note_views(book),
        pages_left=pages_left(book),
        measured_pace=pace_of(library),
        percent=percent(current.current_page, book.pages) if current else None,
    )


def require_book_detail(library: Library, book_id: str) -> BookDetailView:
    """:func:`book_detail`, refusing a missing Book with 404 ``book_not_found`` (AD-9)."""
    view = book_detail(library, book_id)
    if view is None:
        raise book_not_found(404)
    return view


def role_of(library: Library, book: Book) -> Role:
    """The Book's role in the reading plan, as ``BookDetailView.role`` defines it."""
    return _role_reading(library, book)[0]


def cover_path(store: Store, name: str) -> Path | None:
    """The file of cover ``name`` when a Book's ``coverFile`` names it and it exists."""
    if name not in referenced_covers(store.library):
        return None
    path = store.data_dir / COVERS_DIR / name
    return path if path.is_file() else None
