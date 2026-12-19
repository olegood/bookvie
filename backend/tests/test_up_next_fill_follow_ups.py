"""Story 19.3 Up next follows the sequence: the fill over time (API, automate).

``test_up_next_fill.py`` finishes the Main book of a shelf seeded as it needs
it. Here the app's own intents and files lead up to the finish, on that
module's shelf:

- AC-1: the flag and the sequences through a real ``GET /api/export`` and
  restore, and what a finish then does (FR-22, FR-23).
- AC-4: a sequence read to its end, and a filled Book pushed out by another
  sequence's finish.
- AC-4, AC-5, AC-11: sequences changed before the finish. It goes by the
  sequences as they are then, and the ``book`` view says the same.
"""

from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

from tests.builder import LibraryBuilder
from tests.helpers import (
    ADD_TO_SEQUENCE,
    CREATE_SEQUENCE,
    DELETE_BOOK,
    FINISH_READING,
    REMOVE_FROM_SEQUENCE,
    REMOVE_SEQUENCE,
    REORDER_SEQUENCE,
    START_READING,
    api_client,
    assert_invariants,
    library_bytes,
    post_restore,
)
from tests.test_full_data_round_trip import _export
from tests.test_up_next_fill import (
    ALONE,
    ASYNC,
    GROUND,
    HARD,
    HOOD,
    LEADERSHIP,
    LEARN,
    OTHER,
    SERVICES,
    STRATEGY,
    TITLES,
    Slot,
    _doc,
    _finish,
    _send,
    _shelf,
    _slot,
    _start,
    _view,
)


@pytest.mark.parametrize("chosen", [True, False], ids=["chosen", "parked"])
def test_ac1_p1_an_export_brings_back_the_sequences_and_who_chose_up_next_for_a_later_finish(
    tmp_path: Path, chosen: bool
) -> None:
    # [P1] AC-1
    source, target = tmp_path / "source", tmp_path / "target"
    _shelf(HARD, chosen).write(source)
    # The other computer's library: no sequence, and the other kind of Up next.
    other = LibraryBuilder()
    other.book(id=HARD, title=TITLES[HARD])
    other.up_next(HARD, chosen_by_hand=not chosen).write(target)

    restored = post_restore(api_client(target), _export(source))

    assert restored.status_code == 200, restored.text[:300]
    assert library_bytes(target) == library_bytes(source)
    assert [(s["id"], s["name"]) for s in _doc(target)["sequences"]] == [
        (LEARN, "Learn Rust"),
        (LEADERSHIP, "Leadership"),
    ]
    assert _slot(target) == (HARD, chosen)
    # What both are for: the chosen Book stays, and the parked one makes way.
    assert _send(target, FINISH_READING, _finish(ASYNC)).status_code == 200
    assert _slot(target) == ((HARD, True) if chosen else (HOOD, False))


def test_ac4_p1_a_sequence_read_to_its_end_offers_each_next_book_and_then_leaves_up_next_empty(
    tmp_path: Path,
) -> None:
    # [P1] AC-4, AC-5
    _shelf().write(tmp_path)
    for book, following in ((ASYNC, HOOD), (HOOD, SERVICES), (SERVICES, None)):
        assert _send(tmp_path, FINISH_READING, _finish(book)).status_code == 200
        assert _slot(tmp_path) == (following, False), TITLES[book]
        assert _doc(tmp_path)["mainBookId"] is None
        if following is not None:
            # Started from Up next, which it leaves empty.
            assert _send(tmp_path, START_READING, _start(following)).status_code == 200
            assert _slot(tmp_path) == (None, False), TITLES[following]
        assert_invariants(tmp_path)

    learn = _view(tmp_path, "sequences")["sequences"][0]
    assert (learn["id"], learn["booksFinished"], learn["nextBookId"]) == (LEARN, 4, None)


def test_ac4_p1_a_book_the_fill_put_there_is_pushed_out_by_another_sequences_finish(
    tmp_path: Path,
) -> None:
    # [P1] AC-4, AC-11
    _shelf().write(tmp_path)
    assert _send(tmp_path, FINISH_READING, _finish(ASYNC)).status_code == 200
    assert _send(tmp_path, START_READING, _start(HARD)).status_code == 200
    assert _slot(tmp_path) == (HOOD, False)

    assert _view(tmp_path, "book", id=HARD)["upNextAfterFinish"] == {
        "bookId": STRATEGY,
        "title": TITLES[STRATEGY],
        "displaced": {"bookId": HOOD, "title": TITLES[HOOD], "paused": False, "sideRead": False},
    }
    assert _send(tmp_path, FINISH_READING, _finish(HARD)).status_code == 200

    assert _slot(tmp_path) == (STRATEGY, False)
    # Learn Rust still has it as its next Book.
    assert _view(tmp_path, "sequences")["sequences"][0]["nextBookId"] == HOOD
    assert_invariants(tmp_path)


# Each case: the shelf, the Main book, what changes the sequences before its finish, then Up
# next and its flag after it.
Change = tuple[Callable[[], LibraryBuilder], str, str, dict[str, Any], Slot]
CHANGES: dict[str, Change] = {
    "the-parked-book-taken-out-of-its-sequence": (
        lambda: _shelf(HARD, False),
        ASYNC,
        REMOVE_FROM_SEQUENCE,
        {"sequenceId": LEADERSHIP, "bookId": HARD},
        (HARD, False),
    ),
    "the-parked-books-sequence-removed": (
        lambda: _shelf(HARD, False),
        ASYNC,
        REMOVE_SEQUENCE,
        {"sequenceId": LEADERSHIP},
        (HARD, False),
    ),
    "a-parked-book-of-no-sequence-put-in-one": (
        lambda: _shelf(ALONE, False),
        ASYNC,
        ADD_TO_SEQUENCE,
        {"sequenceId": LEADERSHIP, "bookId": ALONE},
        (HOOD, False),
    ),
    "a-chosen-book-of-no-sequence-put-in-one": (
        lambda: _shelf(ALONE, True),
        ASYNC,
        ADD_TO_SEQUENCE,
        {"sequenceId": LEADERSHIP, "bookId": ALONE},
        (ALONE, True),
    ),
    "the-main-books-sequence-removed": (
        lambda: _shelf(HARD, False),
        ASYNC,
        REMOVE_SEQUENCE,
        {"sequenceId": LEARN},
        (HARD, False),
    ),
    "the-main-book-moved-to-another-sequence": (
        lambda: _shelf(),
        ASYNC,
        ADD_TO_SEQUENCE,
        {"sequenceId": LEADERSHIP, "bookId": ASYNC},
        (HARD, False),
    ),
    "the-main-book-put-in-a-new-sequence": (
        lambda: _shelf(main=ALONE),
        ALONE,
        CREATE_SEQUENCE,
        {"name": "Basics", "bookIds": [ALONE, OTHER]},
        (OTHER, False),
    ),
    "the-next-book-deleted": (
        lambda: _shelf(),
        ASYNC,
        DELETE_BOOK,
        {"bookId": HOOD},
        (SERVICES, False),
    ),
    "the-next-book-taken-out": (
        lambda: _shelf(),
        ASYNC,
        REMOVE_FROM_SEQUENCE,
        {"sequenceId": LEARN, "bookId": HOOD},
        (SERVICES, False),
    ),
    "another-book-moved-above-the-next-one": (
        lambda: _shelf(),
        ASYNC,
        REORDER_SEQUENCE,
        {"sequenceId": LEARN, "bookIds": [GROUND, SERVICES, ASYNC, HOOD]},
        (SERVICES, False),
    ),
}


@pytest.mark.parametrize("case", list(CHANGES))
def test_ac4_p1_a_finish_goes_by_the_sequences_as_they_are_then_and_the_view_says_the_same(
    tmp_path: Path, case: str
) -> None:
    # [P1] AC-4, AC-5, AC-11
    seed, main, path, change, expected = CHANGES[case]
    seed().write(tmp_path)
    before = _slot(tmp_path)

    assert _send(tmp_path, path, change).status_code == 200
    # Changing a sequence is never a change of Up next, or of who chose it.
    assert _slot(tmp_path) == before
    promised = _view(tmp_path, "book", id=main)["upNextAfterFinish"]
    assert (None if promised is None else promised["bookId"]) == (
        None if expected == before else expected[0]
    )

    assert _send(tmp_path, FINISH_READING, _finish(main)).status_code == 200

    assert _slot(tmp_path) == expected
    assert_invariants(tmp_path)
