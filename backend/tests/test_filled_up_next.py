"""Epic 19 retro item 126: a filled Book that left its sequence gives way (API, ATDD).

A finish that fills Up next marks it: ``upNextFilledByFinish``, beside
``upNextChosenByHand``. The next fill may then replace that Book even when it
is in no sequence any more (AR97, AR98 and AD-19 as amended on 2026-12-19). The
criteria are the spec's (``spec-epic-19-retro-item-126-…``):

- AC-1: version 7 adds the mark, false for every earlier library and backup.
- AC-2: what each writer of Up next says of it, and what the ``book`` view says.
- AC-3: the Book that left its sequence gives way, and goes where FR-7 says.
- AC-4: every other Book in no sequence still keeps the slot.
- AC-7: random intents, with the mark in ``UpNextPlan``'s model.
- AC-8: the descriptions of ``finish_reading`` and ``get_book``.

AC-5 and AC-6 are read in the browser (``frontend/e2e/filled-up-next.spec.ts``).

The shelf is ``test_up_next_fill.py``'s. The states are reached through the
app's own intents wherever they can be, so the mark is the app's own.
"""

import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from hypothesis import HealthCheck, settings
from hypothesis.stateful import run_state_machine_as_test

from bookvie.store import StartupError, Store, migrations
from tests.agent_client import McpClient, story_descriptions, structured_of
from tests.builder import LibraryBuilder, as_v5, as_v6
from tests.helpers import (
    ADD_TO_SEQUENCE,
    DELETE_BOOK,
    FINISH_READING,
    PAUSE,
    REMOVE_FROM_SEQUENCE,
    REMOVE_SEQUENCE,
    SET_UP_NEXT,
    START_READING,
    api_client,
    assert_invariants,
    library_bytes,
    post_restore,
    schema_block,
    stored_book,
    zip_archive,
)
from tests.test_up_next_fill import (
    ALONE,
    ASYNC,
    GROUND,
    HARD,
    HOOD,
    LEADERSHIP,
    LEARN,
    STRATEGY,
    TEAMS,
    UpNextPlan,
    _doc,
    _finish,
    _send,
    _shelf,
    _start,
    _view,
)

Marked = tuple[str | None, bool, bool | None]
"""Up next, whether it was chosen by hand, and whether a finish put it there, as stored."""

Step = tuple[str, dict[str, Any]]
"""One intent: its route and its body."""

FINISH_ASYNC: Step = (FINISH_READING, _finish(ASYNC))
"""Fills Up next with Rust Under the Hood, unless the shelf says otherwise."""
HOOD_OUT: Step = (REMOVE_FROM_SEQUENCE, {"sequenceId": LEARN, "bookId": HOOD})
START_HARD: Step = (START_READING, _start(HARD))
FINISH_HARD: Step = (FINISH_READING, _finish(HARD))
"""From Leadership, whose next Book is then Strategy in Plain Words."""


def _marked(folder: Path) -> Marked:
    doc = _doc(folder)
    return doc["upNextBookId"], doc["upNextChosenByHand"], doc.get("upNextFilledByFinish")


def _run(folder: Path, *steps: Step) -> None:
    for path, intent in steps:
        answer = _send(folder, path, intent)
        assert answer.status_code == 200, (path, answer.text[:300])


# --- AC-1: version 7 and its migration -------------------------------------------------


@pytest.mark.skip(reason="RED: item 126 not built: schemaVersion 7 doesn't exist (AD-13)")
def test_ac1_p0_version_7_marks_no_earlier_up_next_and_refuses_a_mark_that_cant_be_true(
    tmp_path: Path,
) -> None:
    # [P0] AC-1
    for n, (up_next, chosen) in enumerate([(HARD, False), (HARD, True), (None, False)]):
        started = tmp_path / f"started-{n}"
        _shelf(up_next, chosen).write(started)
        original = as_v6(library_bytes(started))
        (started / "library.json").write_bytes(original)

        Store.open(started)

        # A pause or a finish may have put an unchosen one there: v6 doesn't say which.
        assert _marked(started) == (up_next, chosen, False)

        # The step alone: nothing else changed, and the mark follows the flag in the file.
        stepped = migrations.STEPS[6](json.loads(original))
        keys = list(stepped)
        assert keys[keys.index("upNextChosenByHand") + 1] == "upNextFilledByFinish"
        assert (stepped["schemaVersion"], stepped.pop("upNextFilledByFinish")) == (7, False)
        assert {**stepped, "schemaVersion": 6} == json.loads(original)
        assert (started / "library.v6.bak.json").read_bytes() == original

        # A backup of a version 6 library restores the same way, over a marked Up next.
        target = tmp_path / f"target-{n}"
        _shelf().up_next(STRATEGY, chosen_by_hand=False, filled_by_finish=True).write(target)
        backup = zip_archive({"library.json": original, "covers/": None})
        assert post_restore(api_client(target), backup).status_code == 200
        assert library_bytes(target) == library_bytes(started)

    # An older one runs the whole chain.
    older = tmp_path / "older"
    _shelf(HARD, True).write(older)
    (older / "library.json").write_bytes(as_v5(library_bytes(older)))
    Store.open(older)
    assert _marked(older) == (HARD, True, False)

    # A mark the app made survives a backup's file as it is (FR-22, FR-23).
    filled = tmp_path / "filled"
    _shelf().write(filled)
    _run(filled, FINISH_ASYNC)
    target = tmp_path / "target-0"
    archive = zip_archive({"library.json": library_bytes(filled), "covers/": None})
    assert post_restore(api_client(target), archive).status_code == 200
    assert _marked(target) == (HOOD, False, True)

    # True with no Up next Book, or with one chosen by hand: refused at startup and on restore.
    kept = library_bytes(target)
    for up_next, chosen in ((None, False), (HOOD, True)):
        pointers = {"upNextBookId": up_next, "upNextChosenByHand": chosen}
        broken = json.dumps({**_doc(filled), **pointers, "upNextFilledByFinish": True}).encode()
        (older / "library.json").write_bytes(broken)
        with pytest.raises(StartupError) as refused:
            Store.open(older)
        assert "breaks a library rule" in refused.value.reason
        assert library_bytes(older) == broken
        archive = zip_archive({"library.json": broken, "covers/": None})
        answer = post_restore(api_client(target), archive)
        assert (answer.status_code, answer.json()["error"]["code"]) == (422, "restore_invalid")
        assert library_bytes(target) == kept


# --- AC-2: each writer of Up next ------------------------------------------------------

# Each case: the shelf, the intents sent one after another, then Up next, its flag and its mark.
WRITERS: dict[str, tuple[Callable[[], LibraryBuilder], list[Step], Marked]] = {
    "fill": (_shelf, [FINISH_ASYNC], (HOOD, False, True)),
    "fill-over-a-parked-book": (
        lambda: _shelf(HARD, False),
        [FINISH_ASYNC],
        (HOOD, False, True),
    ),
    # Only a fill marks: a finish that leaves Up next as it is doesn't.
    "finish-with-the-next-book-parked-there": (
        lambda: _shelf(HOOD, False),
        [FINISH_ASYNC],
        (HOOD, False, False),
    ),
    "finish-with-the-next-book-filled-there": (
        lambda: _shelf().up_next(HOOD, chosen_by_hand=False, filled_by_finish=True),
        [FINISH_ASYNC],
        (HOOD, False, True),
    ),
    "start-that-leaves-a-filled-book": (
        _shelf,
        [FINISH_ASYNC, START_HARD],
        (HOOD, False, True),
    ),
    "start-that-parks-over-a-filled-book": (
        _shelf,
        [FINISH_ASYNC, START_HARD, (START_READING, _start(STRATEGY))],
        (HARD, False, False),
    ),
    "pause-over-a-filled-book": (
        _shelf,
        [FINISH_ASYNC, START_HARD, (PAUSE, {"bookId": HARD})],
        (HARD, False, False),
    ),
    "set-up-next-on-a-filled-book": (
        _shelf,
        [FINISH_ASYNC, (SET_UP_NEXT, {"bookId": HOOD})],
        (HOOD, True, False),
    ),
    "set-up-next-over-a-filled-book": (
        _shelf,
        [FINISH_ASYNC, (SET_UP_NEXT, {"bookId": STRATEGY})],
        (STRATEGY, True, False),
    ),
    "start-the-filled-book-itself": (
        _shelf,
        [FINISH_ASYNC, (START_READING, _start(HOOD))],
        (None, False, False),
    ),
    "delete-the-filled-book": (
        _shelf,
        [FINISH_ASYNC, (DELETE_BOOK, {"bookId": HOOD})],
        (None, False, False),
    ),
    "finish-the-filled-book": (
        _shelf,
        [FINISH_ASYNC, (FINISH_READING, _finish(HOOD))],
        (None, False, False),
    ),
    # No change of a sequence touches Up next (AR87).
    "take-the-filled-book-out": (_shelf, [FINISH_ASYNC, HOOD_OUT], (HOOD, False, True)),
    "remove-its-sequence": (
        _shelf,
        [FINISH_ASYNC, (REMOVE_SEQUENCE, {"sequenceId": LEARN})],
        (HOOD, False, True),
    ),
}


@pytest.mark.skip(reason="RED: item 126 not built: library.json has no upNextFilledByFinish (AR97)")
@pytest.mark.parametrize("case", list(WRITERS))
def test_ac2_p0_each_writer_of_up_next_says_whether_a_finish_put_it_there(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-2
    seed, steps, expected = WRITERS[case]
    seed().write(tmp_path)
    _run(tmp_path, *steps)

    assert _marked(tmp_path) == expected

    assert_invariants(tmp_path)
    # The book view says it of the Up next Book, and of no other.
    up_next, _, mark = expected
    views = {b["id"]: _view(tmp_path, "book", id=b["id"]) for b in _doc(tmp_path)["books"]}
    assert {book: view["upNextFilledByFinish"] for book, view in views.items()} == {
        book: book == up_next and mark for book in views
    }
    # The generated client type carries it, required (api:gen).
    assert "upNextFilledByFinish: boolean" in schema_block("BookDetailView")


# --- AC-3: the Book that left its sequence gives way -----------------------------------------

# Each case: the shelf, how Rust Under the Hood leaves Learn Rust, then whether it waits and
# whether it is on the side once it is pushed out.
GIVES_WAY: dict[str, tuple[dict[str, Any], Step, tuple[bool, bool]]] = {
    "taken-out": ({}, HOOD_OUT, (False, False)),
    "sequence-removed": ({}, (REMOVE_SEQUENCE, {"sequenceId": LEARN}), (False, False)),
    "taken-out-and-paused": ({"paused": (HARD, HOOD)}, HOOD_OUT, (True, False)),
    "taken-out-and-on-the-side": ({"side": (HOOD,)}, HOOD_OUT, (False, True)),
}


@pytest.mark.skip(reason="RED: item 126 not built: a filled Book in no sequence is kept (AR98)")
@pytest.mark.parametrize("case", list(GIVES_WAY))
def test_ac3_p0_a_filled_book_in_no_sequence_gives_way_to_the_next_sequences_book(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-3
    seed, leave, shown = GIVES_WAY[case]
    _shelf(**seed).write(tmp_path)
    _run(tmp_path, FINISH_ASYNC, leave, START_HARD)
    before = stored_book(tmp_path, HOOD)

    _run(tmp_path, FINISH_HARD)

    assert _doc(tmp_path)["upNextBookId"] == STRATEGY

    assert _marked(tmp_path) == (STRATEGY, False, True)
    # It goes where FR-7 sends a displaced Book, its Readings untouched, and nothing starts.
    home = _view(tmp_path, "home")
    waiting = HOOD in [row["id"] for row in home["waiting"]]
    assert (waiting, HOOD in [row["id"] for row in home["sideReads"]]) == shown
    assert stored_book(tmp_path, HOOD) == before
    assert _doc(tmp_path)["mainBookId"] is None
    assert_invariants(tmp_path)


# --- AC-4: every other Book in no sequence keeps the slot --------------------------------------

# Each case: the shelf, the intents before the last finish, the Book it finishes, then Up next.
STAYS: dict[str, tuple[Callable[[], LibraryBuilder], list[Step], str, Marked]] = {
    "parked-by-a-start": (
        lambda: _shelf(main=ALONE),
        [(START_READING, _start(ASYNC))],
        ASYNC,
        (ALONE, False, False),
    ),
    "parked-by-a-pause": (
        lambda: _shelf(main=ALONE),
        [(PAUSE, {"bookId": ALONE}), (START_READING, _start(ASYNC))],
        ASYNC,
        (ALONE, False, False),
    ),
    "parked-from-a-sequence-it-left": (
        _shelf,
        [
            (START_READING, _start(HARD)),
            (REMOVE_FROM_SEQUENCE, {"sequenceId": LEARN, "bookId": ASYNC}),
        ],
        HARD,
        (ASYNC, False, False),
    ),
    "filled-then-chosen": (
        _shelf,
        [FINISH_ASYNC, (SET_UP_NEXT, {"bookId": HOOD}), HOOD_OUT, START_HARD],
        HARD,
        (HOOD, True, False),
    ),
    "filled-then-read-and-paused": (
        _shelf,
        [
            FINISH_ASYNC,
            (START_READING, _start(HOOD)),
            (PAUSE, {"bookId": HOOD}),
            HOOD_OUT,
            START_HARD,
        ],
        HARD,
        (HOOD, False, False),
    ),
    # Nothing to fill with: the filled Book stays, and so does its mark.
    "filled-and-the-finished-book-is-in-no-sequence": (
        _shelf,
        [FINISH_ASYNC, HOOD_OUT, (START_READING, _start(ALONE))],
        ALONE,
        (HOOD, False, True),
    ),
    "filled-and-the-finished-book-isnt-the-main-one": (
        _shelf,
        [FINISH_ASYNC, HOOD_OUT, (START_READING, _start(ALONE))],
        HARD,
        (HOOD, False, True),
    ),
    # In the other sequence it is that one's next Book, so it is already there.
    "filled-then-moved-to-be-the-next-book": (
        lambda: _shelf(finished=(GROUND, TEAMS, STRATEGY)),
        [
            FINISH_ASYNC,
            (ADD_TO_SEQUENCE, {"sequenceId": LEADERSHIP, "bookId": HOOD}),
            START_HARD,
        ],
        HARD,
        (HOOD, False, True),
    ),
}


@pytest.mark.skip(reason="RED: item 126 not built: library.json has no upNextFilledByFinish (AR97)")
@pytest.mark.parametrize("case", list(STAYS))
def test_ac4_p0_a_book_no_finish_put_there_or_nothing_can_replace_keeps_up_next(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-4
    seed, steps, finished, expected = STAYS[case]
    seed().write(tmp_path)
    _run(tmp_path, *steps)

    _run(tmp_path, (FINISH_READING, _finish(finished)))

    assert _marked(tmp_path) == expected

    assert_invariants(tmp_path)


# --- AC-7: random intents ------------------------------------------------------------------------


class _MarkedPlan(UpNextPlan):
    """:class:`UpNextPlan` with the mark in its model and the amended rule."""

    marks = True


@pytest.mark.skip(reason="RED: item 126 not built: there is no upNextFilledByFinish (AR97, AR98)")
def test_ac7_p0_random_intents_keep_up_next_its_flag_and_its_mark_where_the_model_puts_them() -> (
    None
):
    # [P0] AC-7
    run_state_machine_as_test(
        _MarkedPlan,
        settings=settings(
            max_examples=60,
            stateful_step_count=25,
            deadline=None,
            suppress_health_check=[HealthCheck.too_slow],
        ),
    )


# --- AC-8: the two descriptions ------------------------------------------------------------------

# The words this item adds, from the spec: epics.md and the code get them in the same commit, so
# comparing the two can't show that they are there.
FINISH_READING_ENDS = (
    "Finishing the Main book puts the next unfinished Book of its sequence in Up next, unless the "
    "Book there was chosen by hand, or is in no sequence and was put there by a start or a pause."
)
GET_BOOK_SAYS = "whether it was chosen by hand as Up next, whether a finish put it there, "


@pytest.mark.skip(reason="RED: item 126 not built: the tools keep Story 19.3's descriptions")
def test_ac8_p1_finish_reading_and_get_book_say_what_they_do_now(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-8
    folder = tmp_path / "seeded"
    _shelf().write(folder)
    _run(folder, FINISH_ASYNC)
    client = connect_mcp(data_dir=folder)
    tools = {tool["name"]: tool["description"] for tool in client.list_tools()}

    assert tools["finish_reading"].endswith(FINISH_READING_ENDS)

    assert GET_BOOK_SAYS in tools["get_book"]
    quoted = story_descriptions("19.3")
    assert {name: tools[name] for name in quoted} == quoted
    # get_book answers what its description promises.
    book = structured_of(client.call_tool("get_book", {"bookId": HOOD}))
    assert (book["upNextChosenByHand"], book["upNextFilledByFinish"]) == (False, True)
