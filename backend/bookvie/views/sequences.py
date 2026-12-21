"""The ``sequences`` view: every sequence, its Books in order and its progress (AR90).

The one source of progress and rows for every surface that shows a sequence.
``domain/sequences`` counts; nothing is added up here. No other view carries
more than a Book's own place (``ShelfBook.sequence``).
"""

from bookvie.domain import (
    Book,
    Library,
    Sequence,
    current_reading,
    is_finished,
    pages_read,
    percent,
    sequence_books,
    sequence_progress,
)

from .models import SequenceBook, SequencesView, SequenceView
from .shelf import pace_of, role_of


def _row(library: Library, book: Book) -> SequenceBook:
    reading = current_reading(book)
    return SequenceBook(
        id=book.id,
        title=book.title,
        first_author=book.authors[0] if book.authors else "",
        author_count=len(book.authors),
        pages=book.pages,
        pages_read=pages_read(book),
        cover_file=book.cover_file,
        spine_color=book.spine_color,
        finished=is_finished(book),
        role=role_of(library, book),
        current_page=reading.current_page if reading else None,
        percent=percent(reading.current_page, book.pages) if reading else None,
        side_read=book.id in library.side_read_book_ids,
    )


def _sequence(library: Library, sequence: Sequence) -> SequenceView:
    books = sequence_books(library, sequence)
    progress = sequence_progress(books)
    return SequenceView(
        id=sequence.id,
        name=sequence.name,
        books=[_row(library, book) for book in books],
        books_finished=progress.books_finished,
        pages=progress.pages,
        pages_read=progress.pages_read,
        percent=progress.percent,
        pages_left=progress.pages_left,
        next_book_id=progress.next_book_id,
    )


def sequences(library: Library) -> SequencesView:
    """Every sequence in stored order, and the library's Measured pace."""
    return SequencesView(
        sequences=[_sequence(library, sequence) for sequence in library.sequences],
        measured_pace=pace_of(library),
    )
