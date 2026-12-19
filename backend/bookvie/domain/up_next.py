"""What is in Up next, how it got there, and what a finish puts there (AD-19, FR-7, FR-14).

The only module that changes ``upNextBookId``, ``upNextChosenByHand`` and
``upNextFilledByFinish`` on a library, and it always sets all three.
``start-reading``, ``pause``, ``set-up-next``, ``finish-reading`` and
``delete-book`` go through :func:`put_up_next` and :func:`clear_up_next`. A
displaced Up next only loses the pointer: no function here changes a Book, a
Reading or a sequence.
"""

from dataclasses import dataclass

from .model import Book, Library
from .sequences import first_unfinished, sequence_books


def put_up_next(
    library: Library, book_id: str, *, chosen_by_hand: bool, filled_by_finish: bool
) -> None:
    """Make the Book Up next, displacing any other.

    Only ``set-up-next`` says it was chosen, and only the fill of ``finish-reading`` says a
    finish put it there; a start or a pause says neither.
    """
    library.up_next_book_id = book_id
    library.up_next_chosen_by_hand = chosen_by_hand
    library.up_next_filled_by_finish = filled_by_finish


def clear_up_next(library: Library, book_id: str) -> None:
    """Empty Up next when it holds the Book; any other Up next stays, with its flag and its mark."""
    if library.up_next_book_id == book_id:
        library.up_next_book_id = None
        library.up_next_chosen_by_hand = False
        library.up_next_filled_by_finish = False


@dataclass(frozen=True)
class UpNextFill:
    """What finishing the Main book does to Up next."""

    book: Book
    """The next Book of the sequence: it becomes Up next, put there by this finish."""
    displaced: Book | None
    """The Book it pushes out, or ``None`` when Up next is empty."""


def fill_after_finish(library: Library, book_id: str) -> UpNextFill | None:
    """What finishing the Book puts in Up next, or ``None``: Up next stays as it is (AR98).

    ``library`` is as it was before the finish, with the Book still Main; the
    Book counts as finished here, and nothing is written. Only the Main book
    fills, with the first unfinished Book of its sequence. Up next is kept when
    its Book was chosen by hand, is already that Book, or is in no sequence and
    wasn't put there by an earlier fill: a Book parked by a start or a pause.
    """
    sequence = library.sequence_of(book_id)
    if library.main_book_id != book_id or sequence is None:
        return None
    following = first_unfinished(sequence_books(library, sequence), finishing=book_id)
    if following is None:
        return None
    current = library.up_next_book_id
    if current is None:
        return UpNextFill(book=following, displaced=None)
    if (
        library.up_next_chosen_by_hand
        or current == following.id
        or (library.sequence_of(current) is None and not library.up_next_filled_by_finish)
    ):
        return None
    return UpNextFill(book=following, displaced=library.book(current))
