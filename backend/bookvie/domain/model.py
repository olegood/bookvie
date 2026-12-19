"""The canonical library document (AD-18, AD-19).

These models are the persisted shape of ``library.json`` and the schema the
store validates against. Field order is the key order in the file (AD-2).
Keys are camelCase on the wire and snake_case in Python. Unknown keys are
refused (AD-13), and types are strict: a string never becomes a number.

Only types and the bounds named in AD-18/AD-19 live here; field validation
(trimming, ISBN, year, …) belongs to the intents (Story 1.7), and the
cross-entity rules live in :mod:`bookvie.domain.invariants`.
"""

from datetime import date
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

SCHEMA_VERSION = 7

BookType = Literal["paperback", "hardcover", "ebook"]
PurposeFulfilled = Literal["yes", "partly", "notYet"]
Rating = Annotated[int, Field(ge=1, le=5)]


class _Model(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
        strict=True,
    )


class ReadingSegment(_Model):
    """A closed stretch of a Reading: read from ``startPage`` up to ``endPage``, then resumed elsewhere."""

    start_page: Annotated[int, Field(ge=0)]
    end_page: Annotated[int, Field(ge=0)]


class Reading(_Model):
    """One read of a Book. ``startPage`` is where its current segment starts (AD-19).

    A resume at another page closes the segment into ``earlierSegments`` and
    starts a new one at that page, so Measured pace counts only the pages read.
    """

    id: str
    start_date: date | None
    start_page: Annotated[int, Field(ge=0)]
    earlier_segments: list[ReadingSegment]
    current_page: int
    purpose: str | None
    last_progress_update: AwareDatetime | None
    paused_at: date | None
    finish_date: date | None
    finished_pages: int | None
    purpose_fulfilled: PurposeFulfilled | None
    rating: Rating | None

    @property
    def finished(self) -> bool:
        return self.finish_date is not None


class CardNote(_Model):
    id: str
    text: str
    page_start: int
    page_end: int | None
    created_at: AwareDatetime


class Book(_Model):
    id: str
    created_at: AwareDatetime
    ownership: Literal["owned"]
    title: str
    subtitle: str | None
    authors: list[str]
    pages: Annotated[int, Field(ge=1)]
    edition: Annotated[int, Field(ge=1)]
    language: str
    publisher: str
    type: BookType
    isbn: str | None
    year: int | None
    tags: list[str]
    cover_file: str | None
    spine_color_user: str | None
    spine_color_from_cover: str | None
    spine_color_curated: str
    spine_color: str
    favourite: bool
    readings: list[Reading]
    card_notes: list[CardNote]

    def latest_finished(self) -> Reading | None:
        """The finished Reading with the greatest ``finishDate``; the later in list order on a tie."""
        latest: Reading | None = None
        for reading in self.readings:
            if reading.finish_date is None:
                continue
            if latest is None or reading.finish_date >= latest.finish_date:  # type: ignore[operator]
                latest = reading
        return latest


class Sequence(_Model):
    """Books to read one after another (FR-32, AD-23): a name and an order, nothing computed."""

    id: str
    name: str
    book_ids: list[str]


class Library(_Model):
    schema_version: int
    main_book_id: str | None
    up_next_book_id: str | None
    up_next_chosen_by_hand: bool
    """Whether the Up next Book was chosen by hand; false when Up next is empty. Changed with
    the pointer, by :mod:`bookvie.domain.up_next` alone."""
    up_next_filled_by_finish: bool
    """Whether a finish put the Up next Book there (AR98), so that a later one can replace it
    even in no sequence. False when Up next is empty, when the Book was chosen by hand, and when
    a start or a pause put it there, even if a finish would have picked it. Changed with the
    pointer, as the flag is."""
    side_read_book_ids: list[str]
    sequences: list[Sequence]
    """In creation order, which is the order shown."""
    books: list[Book]

    @classmethod
    def empty(cls) -> Library:
        return cls(
            schema_version=SCHEMA_VERSION,
            main_book_id=None,
            up_next_book_id=None,
            up_next_chosen_by_hand=False,
            up_next_filled_by_finish=False,
            side_read_book_ids=[],
            sequences=[],
            books=[],
        )

    def book_index(self, book_id: str) -> int | None:
        """The position of the Book with ``book_id`` in ``books``, or ``None``."""
        return next((i for i, b in enumerate(self.books) if b.id == book_id), None)

    def book(self, book_id: str) -> Book | None:
        index = self.book_index(book_id)
        return None if index is None else self.books[index]

    def sequence(self, sequence_id: str) -> Sequence | None:
        return next((s for s in self.sequences if s.id == sequence_id), None)

    def sequence_of(self, book_id: str) -> Sequence | None:
        """The one sequence holding the Book, or ``None``."""
        return next((s for s in self.sequences if book_id in s.book_ids), None)

    def replace_book(self, book: Book) -> None:
        """Put ``book`` in place of the stored Book with its id, keeping its position.

        Raises ``KeyError`` when no Book has that id: callers look the Book
        up first and refuse a missing one.
        """
        index = self.book_index(book.id)
        if index is None:
            raise KeyError(book.id)
        self.books[index] = book
