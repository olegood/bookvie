"""How far through a sequence its Books are, and where each Book stands in one (AD-23, AR89).

The only place that counts a sequence. Pure functions of the stored values:
nothing here is stored, so an edit of a Book's Pages or a re-read shows by itself.
"""

from dataclasses import dataclass

from .model import Book, Library, Sequence
from .progress import current_reading, percent


def is_finished(book: Book) -> bool:
    """Whether any Reading of ``book`` is finished; a re-read doesn't change it."""
    return any(reading.finished for reading in book.readings)


def pages_read(book: Book) -> int:
    """All its pages (as they are now) when finished, else its current Reading's page, else 0."""
    if is_finished(book):
        return book.pages
    reading = current_reading(book)
    return 0 if reading is None else reading.current_page


@dataclass(frozen=True)
class SequenceProgress:
    books_finished: int
    pages: int
    pages_read: int
    percent: int | None
    """Rounded down; ``None`` with no Books."""
    pages_left: int
    """Pages minus pages read. Not ``domain/progress`` ``pages_left``, which counts a re-read."""
    next_book_id: str | None
    """The first unfinished Book from the top (:func:`first_unfinished`)."""


def sequence_books(library: Library, sequence: Sequence) -> list[Book]:
    """The sequence's Books, in reading order."""
    by_id = {book.id: book for book in library.books}
    return [by_id[book_id] for book_id in sequence.book_ids if book_id in by_id]


def first_unfinished(books: list[Book], *, finishing: str | None = None) -> Book | None:
    """The next Book: the first one from the top that isn't finished, or ``None``.

    A later one read early changes nothing. The Book with the id ``finishing``
    counts as finished: the one a finish is about to settle.
    """
    return next((book for book in books if book.id != finishing and not is_finished(book)), None)


def sequence_progress(books: list[Book]) -> SequenceProgress:
    """The progress of a sequence holding ``books`` in this order (:func:`sequence_books`)."""
    pages = sum(book.pages for book in books)
    read = sum(pages_read(book) for book in books)
    following = first_unfinished(books)
    return SequenceProgress(
        books_finished=sum(1 for book in books if is_finished(book)),
        pages=pages,
        pages_read=read,
        percent=percent(read, pages) if books else None,
        pages_left=pages - read,
        next_book_id=None if following is None else following.id,
    )


@dataclass(frozen=True)
class SequencePlace:
    """Where a Book stands: its sequence and its place there, counted from 1."""

    sequence: Sequence
    place: int


def sequence_places(library: Library) -> dict[str, SequencePlace]:
    """Every Book that is in a sequence, by id, with its place."""
    return {
        book_id: SequencePlace(sequence=sequence, place=place)
        for sequence in library.sequences
        for place, book_id in enumerate(sequence.book_ids, start=1)
    }
