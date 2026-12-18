"""The six sequence intents (FR-32, AD-23): Books lined up to read one after another.

Each request carries its fields in a JSON part named ``intent``, parsed like
``set-up-next``'s. They change ``sequences`` and nothing else: no Book, no
Reading, no pointer. None passes :func:`~.commit.commit` a touch, so planning
never reorders Home's slice (AD-15). Only these six, ``delete-book`` and
``restore`` change ``sequences``.

A Book is in at most one sequence, so ``create-sequence`` and
``add-to-sequence`` take a Book out of the one it was in, in the same commit,
and answer which that was (:class:`~.contract.MovedFrom`).

Checked inside the commit, in order: 409 ``sequence_not_found``, 409
``book_not_found``, the no-ops (:data:`~bookvie.store.UNCHANGED`, 200 with no
write), then the fields: 422 ``invalid_fields`` for an empty ``name`` and for
a Book sent twice in ``bookIds``, together, then 409 ``sequence_name_taken``.
``reorder-sequence`` is the one with a precondition: 409 ``sequence_changed``
unless it holds exactly the sequence's Books now, a deleted Book included.
``remove-sequence`` has no refusal.
"""

import uuid
from collections import Counter
from collections.abc import Sequence as Ids

from bookvie.domain import Library, Sequence
from bookvie.store import UNCHANGED, Store, Unchanged

from .commit import commit
from .contract import (
    SEQUENCE_BOOKS_FIELD,
    SEQUENCE_LABELS,
    SEQUENCE_NAME_FIELD,
    FieldError,
    MovedFrom,
    book_not_found,
    invalid_fields,
    sequence_changed,
    sequence_name_taken,
    sequence_not_found,
)
from .intent_model import IntentModel, parse_form_intent

NAME_REQUIRED_MESSAGE = "Name is required."
BOOK_REPEATED_MESSAGE = "A book can be in a sequence only once."


class CreateSequenceIntent(IntentModel):
    """A new sequence's name as typed, and its Books in reading order (may be empty)."""

    name: str
    book_ids: list[str]


class RenameSequenceIntent(IntentModel):
    """The sequence and its new name as typed."""

    sequence_id: str
    name: str


class AddToSequenceIntent(IntentModel):
    """The sequence, and the Book to put at its end."""

    sequence_id: str
    book_id: str


class RemoveFromSequenceIntent(IntentModel):
    """The sequence, and the Book to take out of it."""

    sequence_id: str
    book_id: str


class ReorderSequenceIntent(IntentModel):
    """The sequence, and all its Books in their new order."""

    sequence_id: str
    book_ids: list[str]


class RemoveSequenceIntent(IntentModel):
    """The sequence to remove."""

    sequence_id: str


def parse_create_sequence_intent(raw: str | None) -> CreateSequenceIntent:
    """The ``intent`` form part as a :class:`CreateSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(CreateSequenceIntent, raw)


def parse_rename_sequence_intent(raw: str | None) -> RenameSequenceIntent:
    """The ``intent`` form part as a :class:`RenameSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(RenameSequenceIntent, raw)


def parse_add_to_sequence_intent(raw: str | None) -> AddToSequenceIntent:
    """The ``intent`` form part as an :class:`AddToSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(AddToSequenceIntent, raw)


def parse_remove_from_sequence_intent(raw: str | None) -> RemoveFromSequenceIntent:
    """The ``intent`` form part as a :class:`RemoveFromSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(RemoveFromSequenceIntent, raw)


def parse_reorder_sequence_intent(raw: str | None) -> ReorderSequenceIntent:
    """The ``intent`` form part as a :class:`ReorderSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(ReorderSequenceIntent, raw)


def parse_remove_sequence_intent(raw: str | None) -> RemoveSequenceIntent:
    """The ``intent`` form part as a :class:`RemoveSequenceIntent`, or 422 on ``intent``."""
    return parse_form_intent(RemoveSequenceIntent, raw)


def _require_sequence(library: Library, sequence_id: str) -> Sequence:
    sequence = library.sequence(sequence_id)
    if sequence is None:
        raise sequence_not_found()
    return sequence


def _require_books(library: Library, book_ids: Ids[str]) -> None:
    known = {book.id for book in library.books}
    if any(book_id not in known for book_id in book_ids):
        raise book_not_found()


def _check_fields(
    library: Library, name: str, book_ids: Ids[str] = (), *, own_id: str | None = None
) -> None:
    """Refuse an empty ``name`` and a repeated Book together, then another sequence's name.

    ``name`` is already trimmed. ``own_id`` is the sequence being renamed, whose own name
    may change case.
    """
    errors: list[FieldError] = []
    if not name:
        errors.append(FieldError(field=SEQUENCE_NAME_FIELD, message=NAME_REQUIRED_MESSAGE))
    if len(set(book_ids)) != len(book_ids):
        errors.append(FieldError(field=SEQUENCE_BOOKS_FIELD, message=BOOK_REPEATED_MESSAGE))
    if errors:
        raise invalid_fields(errors, SEQUENCE_LABELS)
    key = name.casefold()
    for other in library.sequences:
        if other.id != own_id and other.name.casefold() == key:
            raise sequence_name_taken(other.name)


def _take_out(library: Library, book_ids: Ids[str]) -> list[MovedFrom]:
    """Take each Book out of the sequence it is in; which that was, in the order given."""
    moved: list[MovedFrom] = []
    for book_id in book_ids:
        left = library.sequence_of(book_id)
        if left is not None:
            left.book_ids.remove(book_id)
            moved.append(MovedFrom(book_id=book_id, sequence_id=left.id, name=left.name))
    return moved


def create_sequence(store: Store, intent: CreateSequenceIntent) -> tuple[str, list[MovedFrom]]:
    """Append a sequence with its Books in one commit; return its id and what moved into it."""
    sequence_id = str(uuid.uuid4())
    name = intent.name.strip()
    book_ids = list(intent.book_ids)
    moved: list[MovedFrom] = []

    def change(library: Library) -> None:
        _require_books(library, book_ids)
        _check_fields(library, name, book_ids)
        moved.extend(_take_out(library, book_ids))
        library.sequences.append(Sequence(id=sequence_id, name=name, book_ids=book_ids))

    commit(store, change, touch=None, clock=None)
    return sequence_id, moved


def rename_sequence(store: Store, intent: RenameSequenceIntent) -> None:
    """Rename the sequence in place, or commit nothing when it already has the name."""
    name = intent.name.strip()

    def change(library: Library) -> Unchanged | None:
        sequence = _require_sequence(library, intent.sequence_id)
        if sequence.name == name:
            return UNCHANGED
        _check_fields(library, name, own_id=sequence.id)
        sequence.name = name
        return None

    commit(store, change, touch=None, clock=None)


def add_to_sequence(store: Store, intent: AddToSequenceIntent) -> list[MovedFrom]:
    """Put the Book at the end in one commit, and return what it moved from.

    A Book already in the sequence keeps its place, and nothing is committed.
    """
    book_id = intent.book_id
    moved: list[MovedFrom] = []

    def change(library: Library) -> Unchanged | None:
        sequence = _require_sequence(library, intent.sequence_id)
        _require_books(library, [book_id])
        if book_id in sequence.book_ids:
            return UNCHANGED
        moved.extend(_take_out(library, [book_id]))
        sequence.book_ids.append(book_id)
        return None

    commit(store, change, touch=None, clock=None)
    return moved


def remove_from_sequence(store: Store, intent: RemoveFromSequenceIntent) -> None:
    """Take the Book out of this sequence only; nothing is committed when it isn't in it."""
    book_id = intent.book_id

    def change(library: Library) -> Unchanged | None:
        sequence = _require_sequence(library, intent.sequence_id)
        _require_books(library, [book_id])
        if book_id not in sequence.book_ids:
            return UNCHANGED
        sequence.book_ids.remove(book_id)
        return None

    commit(store, change, touch=None, clock=None)


def reorder_sequence(store: Store, intent: ReorderSequenceIntent) -> None:
    """Store the whole new order, or commit nothing when it is the current one."""
    book_ids = list(intent.book_ids)

    def change(library: Library) -> Unchanged | None:
        sequence = _require_sequence(library, intent.sequence_id)
        if Counter(book_ids) != Counter(sequence.book_ids):
            raise sequence_changed()
        if book_ids == sequence.book_ids:
            return UNCHANGED
        sequence.book_ids = book_ids
        return None

    commit(store, change, touch=None, clock=None)


def remove_sequence(store: Store, intent: RemoveSequenceIntent) -> None:
    """Remove the sequence and keep its Books; nothing is committed when it is already gone."""

    def change(library: Library) -> Unchanged | None:
        if library.sequence(intent.sequence_id) is None:
            return UNCHANGED
        library.sequences = [s for s in library.sequences if s.id != intent.sequence_id]
        return None

    commit(store, change, touch=None, clock=None)
