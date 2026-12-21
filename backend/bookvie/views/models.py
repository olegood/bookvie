"""Response models of the read-only views (camelCase on the wire)."""

from datetime import date
from typing import Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

Role = Literal["main", "upNext", "waiting"] | None
"""A Book's place in the reading plan, as the Confirm dialog names it (``BookDetailView.role``)."""


class _View(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel, populate_by_name=True, use_attribute_docstrings=True
    )


class LibraryMeter(_View):
    """The "X of Y finished" meter: Books with a finished Reading, of all Books."""

    finished: int
    total: int


class BookSequence(_View):
    """The sequence a Book is in, and its place there (Epic 19)."""

    id: str
    name: str
    place: int
    """Counted from 1."""
    book_count: int
    """How many Books the sequence holds."""


class ShelfBook(_View):
    id: str
    title: str
    subtitle: str | None
    first_author: str
    author_count: int
    authors: list[str]
    pages: int
    edition: int
    """The Book's edition as stored; tells twin spines apart in their names."""
    year: int | None
    created_at: AwareDatetime
    spine_color: str
    """The resolved color: user, else from cover, else curated (AD-11)."""
    spine_color_user: str | None
    spine_color_from_cover: str | None
    has_cover: bool
    """Whether the Book has a cover (the Spine popover's "From cover" swatch)."""
    cover_file: str | None
    """``covers/<name>``, served at ``/media/<coverFile>``; ``None`` without a cover (Catalog's Tiles)."""
    finished: bool
    role: Role
    """The Book's place in the reading plan, as ``BookDetailView.role`` defines it."""
    current_page: int | None
    """The current (unfinished) Reading's page; ``None`` without one."""
    percent: int | None
    """``floor(currentPage × 100 ÷ pages)`` of the current Reading; ``None`` without one (AD-6)."""
    waiting_page: int | None
    """The paused Reading's current page; set only when ``role`` is ``waiting``."""
    side_read: bool
    """Whether the Book is a Side read (``sideReadBookIds``): ", on the side" in its spine name."""
    type: Literal["paperback", "hardcover", "ebook"]
    """The Book's type as stored; read by Catalog's Type filter chips."""
    language: str
    """The Book's language as stored; read by Catalog's Language filter."""
    tags: list[str]
    """The Book's tags as stored; read by Catalog's Tag filter."""
    publisher: str
    """The Book's publisher as stored (trimmed by the book fields); read by Catalog's Publisher filter."""
    favourite: bool
    """Whether the Book is starred, as stored (FR-31): the star, the spine mark and ", favourite"."""
    sequence: BookSequence | None
    """The sequence the Book is in, or ``None``: what Add a Book offers for it."""


class HomeMainBook(_View):
    """The Main book as Home's Main book card shows it."""

    id: str
    title: str
    authors: list[str]
    edition: int
    cover_file: str | None
    """``covers/<name>``, served at ``/media/<coverFile>``; ``None`` without a cover."""
    has_cover: bool
    pages: int
    current_page: int
    percent: int
    """``floor(currentPage × 100 ÷ pages)``, computed only here (AD-6)."""
    days_left: int | None
    """``ceil(pages left ÷ Measured pace)``, at least 1; ``None`` without Measured pace,
    at pace 0, or with no pages left (AD-6)."""
    last_progress_update: AwareDatetime | None
    """The current Reading's ``lastProgressUpdate``, as stored ("Last updated …")."""
    card_note_count: int
    """How many Card notes the Main book has ("See card notes · N")."""
    finished: bool
    """Whether the Book has a finished Reading, as ``ShelfBook`` says: a finished Book
    re-read as the Main book is faded and re-inked to ``percent``."""


class HomeUpNext(_View):
    """The Up next Book as Home's Up next pane, the empty Main book card and the Start dialog show it."""

    id: str
    title: str
    authors: list[str]
    cover_file: str | None
    """``covers/<name>``, served at ``/media/<coverFile>``; ``None`` without a cover."""
    has_cover: bool
    paused: bool
    """Whether the Book has a current (unfinished) Reading: **Resume** and "moves to
    Waiting for you." when true, **Start reading** and a line from ``side_read`` when
    false (a finished Book with no Reading in progress counts as never started)."""
    side_read: bool
    """Whether the Book is a Side read: "stays on the side." instead of "returns to the
    catalog." when a not-paused Up next is displaced."""
    finished: bool
    """Whether the Book has a finished Reading, as ``ShelfBook`` says."""
    percent: int | None
    """The current (unfinished) Reading's percent, as ``ShelfBook`` says; ``None`` without one."""


class HomeWaiting(_View):
    """One row of Home's Waiting for you pane: a paused Reading's Book.

    Never carries ``pausedAt``: the date orders the list and is never shown
    (UX-DR38, NFR6).
    """

    id: str
    title: str
    pages: int
    current_page: int
    """The paused Reading's page."""
    percent: int
    """``floor(currentPage × 100 ÷ pages)``, computed only on the server (AD-6)."""


class HomeSideRead(_View):
    """One row of Home's On the side pane: a Side read."""

    id: str
    title: str
    authors: list[str]


class HomeView(_View):
    meter: LibraryMeter
    books: list[ShelfBook]
    main_book: HomeMainBook | None
    """The Main book and its current Reading; ``None`` when there is no Main book."""
    up_next: HomeUpNext | None
    """The Up next Book; ``None`` when there is none (or it names the Main book)."""
    waiting: list[HomeWaiting]
    """Waiting for you: every paused Reading except the Up next Book's, with no cap (FR-7, AD-6).

    A Book is listed when its shelf role is ``waiting`` (a Side read and a
    finished Book's paused re-read included). Ordered by ``pausedAt``, oldest
    first (a Reading without one first of all), then by the title key, then
    by Book id; the client renders it in this order. Empty when nothing is
    waiting. ``pausedAt`` itself is never sent.
    """
    side_reads: list[HomeSideRead]
    """On the side: every Side read, in ``sideReadBookIds`` order (FR-8, UX-DR38).

    A Side read that is also Up next or Waiting for you is listed here too.
    Empty when there are none.
    """
    last_export_at: AwareDatetime | None
    """When the last complete export finished (``local-state.json``); ``None`` before the first."""
    slice_priority: list[str]
    """Every Book id once, for Home's bookcase slice, in priority order (AD-6, AR80).

    The head (the Main book, then Up next when it isn't the Main book; a role
    naming a missing Book is skipped), then every other Book by its last
    touch, newest first; ties by the title key, then the Books' stored order.
    A Book's last touch is the latest of every Reading's ``lastProgressUpdate``,
    ``startDate``, ``pausedAt`` and ``finishDate``, every Card note's
    ``createdAt`` and the Book's ``createdAt``; a date counts as 00:00 that
    day in the server's zone. ``slicePriority`` is the head followed by exactly
    ``lastTouched``'s keys.
    """
    last_touched: dict[str, AwareDatetime]
    """The last touch of every Book after the head, by Book id (AR80, AR81).

    The client sorts the run by these instants, newest first, keeping the
    server's order on a tie; head ids are never listed.
    """
    current_sequence_id: str | None
    """The sequence Home's Sequence pane shows: the Main book's, or with no Main book the
    Up next Book's, else ``None``. A Main book in no sequence gives ``None`` even when Up
    next is in one (AR95). Only which one: the ``sequences`` view has everything in it."""


class CatalogView(_View):
    meter: LibraryMeter
    books: list[ShelfBook]
    tags: list[str]
    """Every tag in the library once, ignoring case (the Tags suggestions)."""
    pages_left: int
    """Library-scope pages left (FR-15): the sum of every Book's Book-scope pages left.
    Never-started Books count all their pages, every active or paused Reading (re-reads
    and the Up next Book's included) counts ``pages − currentPage`` (never below 0), and
    Books with only finished Readings count 0. Side read marks change nothing. Catalog's
    "How long until…?" calculator counts it down."""
    measured_pace: float | None
    """The library's Measured pace in pages a day (AD-6), not rounded, the same value as
    the book view's. ``None`` when there is none."""


class BookReading(_View):
    id: str
    start_date: date | None
    finish_date: date | None
    rating: int | None
    """1 to 5 stars; ``null`` when unrated or not finished."""
    purpose_fulfilled: Literal["yes", "partly", "notYet"] | None
    """The Finish dialog's answer; ``null`` when skipped or not finished."""
    purpose: str | None
    """The Reading's stored Purpose; ``null`` when it has none."""


class CurrentReading(_View):
    """The Main book's, the Up next Book's or a paused Book's unfinished Reading
    (Book detail's Current reading)."""

    status: Literal["main", "upNext", "waiting"]
    start_date: date | None
    current_page: int
    percent: int
    """``floor(currentPage × 100 ÷ pages)`` (AD-6)."""
    purpose: str | None


class BookCardNote(_View):
    """One Card note as Book detail's "Card notes (N)" block shows it (AD-18)."""

    id: str
    text: str
    page_start: int
    page_end: int | None
    """``None`` for one page."""
    created_at: AwareDatetime


class CardNotesScope(_View):
    """The Book a scoped Card notes view is limited to (the "In *X*" chip)."""

    book_id: str
    title: str
    spine_color: str
    """The resolved color: user, else from cover, else curated (AD-11); as stored, never
    re-resolved here."""


class CardNotesGroup(_View):
    """One Book's Card notes on the Card notes page, under its title."""

    book_id: str
    title: str
    spine_color: str
    """The resolved color: user, else from cover, else curated (AD-11); as stored, never
    re-resolved here."""
    notes: list[BookCardNote]
    """In page order: ``pageStart``, then ``createdAt``."""


class CardNotesView(_View):
    """The Card notes page: every note grouped by Book, or one Book's (FR-19)."""

    scope: CardNotesScope | None
    """The Book the view is scoped to (``?book=<id>``); ``None`` unscoped."""
    groups: list[CardNotesGroup]
    """One group per Book with notes, by title key, then Book id (AD-6). Scoped:
    only that Book's group, or none when it has no notes."""


class BookEditForm(_View):
    """The Edit book panel's 13 fields as it prefills them, every one a string, in form order.

    What ``edit-book`` takes back with the ``bookId``: authors joined by "; ", tags by
    ", ", numbers as decimal strings, Finished on the latest finish date, and Spine
    color the user's own color (never the curated or cover one); ``""`` for a field
    with no value. Mirrors the client's ``toPanelFields``.
    """

    title: str
    subtitle: str
    pages: str
    authors: str
    edition: str
    language: str
    publisher: str
    type: str
    isbn: str
    year: str
    finished_on: str
    tags: str
    spine_color: str


class UpNextDisplaced(_View):
    """The Book a finish would push out of Up next, with what says where it goes (FR-7)."""

    book_id: str
    title: str
    paused: bool
    """As ``HomeUpNext`` says: it has a current Reading, so it "moves to Waiting for you."."""
    side_read: bool
    """As ``HomeUpNext`` says: "stays on the side." instead of "returns to the catalog."
    when a not-paused Book is displaced."""


class UpNextAfterFinish(_View):
    """What finishing the Main book would put in Up next (AR98)."""

    book_id: str
    title: str
    """The next Book of the Main book's sequence."""
    displaced: UpNextDisplaced | None
    """The Book it would push out, named by the Finish dialog; ``None`` when Up next is empty."""


class BookDetailView(_View):
    """One Book as Book detail and the Edit book panel show it."""

    id: str
    title: str
    subtitle: str | None
    authors: list[str]
    pages: int
    edition: int
    language: str
    publisher: str
    type: Literal["paperback", "hardcover", "ebook"]
    isbn: str | None
    year: int | None
    tags: list[str]
    spine_color: str
    """The resolved color: user, else from cover, else curated (AD-11)."""
    spine_color_user: str | None
    cover_file: str | None
    """``covers/<name>``, served at ``/media/<coverFile>``; ``None`` without a cover."""
    spine_color_from_cover: str | None
    """The color the cover gave (the "From cover" swatch); ``None`` without one."""
    has_cover: bool
    """Whether a cover is recorded, as ``ShelfBook`` says: the domain flag Change color
    reads. ``cover_file`` is only the path the page renders the image from."""
    finished: bool
    """Whether any Reading is finished, as ``ShelfBook`` says (the "shown once read" note)."""
    favourite: bool
    """Whether the Book is starred, as stored (FR-31): Book detail's star."""
    latest_finish_date: date | None
    """The most recent finish date: what the Edit book panel prefills in Finished on."""
    edit_form: BookEditForm
    """The Edit book panel's prefill: what ``edit_book`` takes back to commit the Book unchanged."""
    readings: list[BookReading]
    """In stored order; the client lists them newest first."""
    role: Role
    """The Book's place in the reading plan, as the Confirm dialog names it.

    ``main`` (Main book), else ``upNext`` (Up next wins over a paused Reading),
    else ``waiting`` (the current, unfinished Reading of a Book that isn't
    Main is paused, AD-19; a Side read's included), else ``None`` (no
    unfinished Reading).
    """
    waiting_page: int | None
    """The paused Reading's current page; set only when ``role`` is ``waiting``."""
    current_reading: CurrentReading | None
    """Set when ``role`` is ``main`` or ``waiting``, or ``upNext`` with a paused Reading:
    the Reading the role is about."""
    side_read: bool
    """Whether the Book is a Side read: **Remove from side** instead of **Mark as Side read**."""
    side_reads_full: bool
    """Whether there are 3 Side reads and this Book isn't one of them: **Mark as Side read**
    is disabled with "Up to 3 side reads."."""
    sequence: BookSequence | None
    """The sequence the Book is in, or ``None``: the place line "Book 3 of 5 in Learn Rust"."""
    up_next_chosen_by_hand: bool
    """Whether the Book is Up next and was chosen by hand: with **Set as Up next**, by an
    agent's ``set_up_next``, or by being there when the library came from version 5 or
    older. ``False`` for any other Book. An Up next Book that wasn't chosen still offers
    **Set as Up next** when it is in a sequence or a finish put it there."""
    up_next_filled_by_finish: bool
    """Whether the Book is Up next because finishing the Main book put it there. The next
    such finish can replace it even once it is in no sequence. ``False`` for any other
    Book, and once it is chosen by hand."""
    up_next_after_finish: UpNextAfterFinish | None
    """What finishing the Main book would put in Up next, by the rule ``finish-reading``
    applies; ``None`` when Up next would stay, and for any Book that isn't Main."""
    card_notes: list[BookCardNote]
    """The Book's Card notes in page order: ``pageStart``, then ``createdAt``."""
    pages_left: int
    """Book-scope pages left (FR-15): ``pages − currentPage`` of the current (active or
    paused) Reading, never below 0; all its pages when it has never been started; 0
    when every Reading is finished. The "How long until…?" calculator counts it down."""
    measured_pace: float | None
    """The library's Measured pace in pages a day (AD-6), not rounded: the client rounds
    the calculator's prefill to one decimal. ``None`` when there is none."""
    percent: int | None
    """The current (unfinished) Reading's percent, as ``ShelfBook`` says: always
    ``currentReading.percent`` when that is set; ``None`` without a current Reading."""


DropboxCause = Literal[
    "dropbox_signin", "upload_incomplete", "dropbox_full", "backup_write", "other"
]
"""Why the last Dropbox backup run failed: the views copy of ``intents.CAUSES`` (AD-22).

``views`` may not import ``intents``, so it keeps its own copy, and
``tests/test_dropbox_backup_line.py`` keeps the two equal."""


class DropboxBackupView(_View):
    """How the last Dropbox backup went: the Backup page's Dropbox backup line (AD-22).

    The server decides ``state``, first match wins: ``dev`` on a ``--dev``
    server; ``none`` when ``local-state.json``'s upload state is missing or
    unreadable; otherwise the last report's outcome. For ``dev`` and ``none``
    every other field is ``None``.
    """

    state: Literal["dev", "none", "uploaded", "skipped", "failed"]
    report_at: AwareDatetime | None
    """When the last run reported (``lastReport.at``)."""
    last_upload_at: AwareDatetime | None
    """The last uploaded backup's own time (``lastUpload.backupAt``); ``None`` when none was uploaded."""
    copies: int | None
    """How many copies Dropbox kept after the last upload; ``None`` when none was uploaded."""
    cause: DropboxCause | None
    """Why the run failed; set only when ``state`` is ``failed``."""


class BackupView(_View):
    """What the Backup page shows."""

    last_export_at: AwareDatetime | None
    """When the last complete export download finished; ``None`` before the first."""
    dropbox_backup: DropboxBackupView
    """How the last Dropbox backup went."""


class StatsBucket(_View):
    """One month or year of the Stats bars: the finishes inside the range in that period."""

    period: str
    """``YYYY-MM`` for a month bucket, ``YYYY`` for a year bucket."""
    books: int
    pages: int


class StatsFinish(_View):
    """One finished Reading in the range: one row of the Stats finished list (AD-6, AR74).

    Read as stored. ``readingId`` is the row key, since one Book can finish twice on
    one day."""

    reading_id: str
    book_id: str
    title: str
    first_author: str
    """The Book's first author; ``""`` when it has none."""
    author_count: int
    cover_file: str | None
    """``None`` when the Book has no cover."""
    spine_color: str
    finish_date: date
    finished_pages: int
    """The stored ``finishedPages``; a stored ``None`` is sent as 0 (AD-11)."""
    rating: int | None
    """``None`` when the Reading is unrated."""
    percent: int | None
    """The Book's current (unfinished) Reading's percent, not this finish's: how far a
    re-read has got; ``None`` when the Book isn't being read again (AR101)."""


class StatsView(_View):
    """What the Stats page shows for a range (FR-16, AD-6)."""

    books: int
    """How many finished Readings have their ``finishDate`` in the range (re-reads count again)."""
    pages: int
    """The sum of those Readings' stored ``finishedPages`` (``None`` counts as 0, AD-11)."""
    bucket: Literal["month", "year"]
    """``year`` when the range spans more than 24 calendar months, else ``month``. All
    time spans the earliest finish to the latest; with no finishes it is ``month``."""
    buckets: list[StatsBucket]
    """The bars' buckets, oldest first: one for every calendar month (or year) from the
    range's start to its end, empty ones included as 0 books and 0 pages. All time runs
    from the earliest finish's period to the latest's, and is ``[]`` with no finishes."""
    finishes: list[StatsFinish]
    """One entry per finished Reading counted in ``books``, newest ``finishDate`` first,
    then the server title key, then Book id, then the Readings' stored order. No
    paging: All time sends every finish; ``[]`` with none."""


class SequenceBook(_View):
    """One Book of a sequence: a row of the open sequence's list.

    The values mean what ``ShelfBook``'s do.
    """

    id: str
    title: str
    first_author: str
    author_count: int
    pages: int
    pages_read: int
    """What the Book adds to the sequence's progress: all its pages when finished, even
    while it is re-read, else its current Reading's page, else 0 (AR89)."""
    cover_file: str | None
    """``covers/<name>``, served at ``/media/<coverFile>``; ``None`` without a cover."""
    spine_color: str
    finished: bool
    role: Role
    current_page: int | None
    """The current (unfinished) Reading's page; ``None`` without one."""
    percent: int | None
    """The current (unfinished) Reading's percent; ``None`` without one."""
    side_read: bool


class SequenceView(_View):
    """One sequence with its Books in reading order and its progress (AR89, AR90)."""

    id: str
    name: str
    books: list[SequenceBook]
    books_finished: int
    """How many of its Books have a finished Reading."""
    pages: int
    pages_read: int
    percent: int | None
    """``floor(pagesRead × 100 ÷ pages)``; ``None`` with no Books."""
    pages_left: int
    """``pages − pagesRead``."""
    next_book_id: str | None
    """The first Book from the top that isn't finished; ``None`` when every one is, or
    with no Books."""


class SequencesView(_View):
    """Every sequence, in creation order: the one source of their progress and rows."""

    sequences: list[SequenceView]
    measured_pace: float | None
    """The library's Measured pace in pages a day (AD-6), as ``CatalogView`` sends it."""


class BookCandidate(_View):
    """One Book ``find_book`` found: enough to tell editions and types apart."""

    id: str
    title: str
    subtitle: str | None
    authors: list[str]
    edition: int
    type: Literal["paperback", "hardcover", "ebook"]
    role: Role
    """The Book's place in the reading plan, as ``BookDetailView.role`` defines it."""


class FindBookView(_View):
    """Every Book a ``find_book`` query matches, best match first; empty when none does.

    An object, not a bare list, because MCP structured content is a JSON object.
    """

    books: list[BookCandidate]
