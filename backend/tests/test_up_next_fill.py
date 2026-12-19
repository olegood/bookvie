"""Story 19.3 Up next follows the sequence: the flag, the fill and what the views say (API, ATDD).

The criteria the server decides (AR94, AR97 to AR99; numbered in the order of
epics.md, Story 19.3). The Finish dialog's line, Book detail's **Set as Up
next**, Home after the fill and Flow 18, AC-10, AC-12, AC-13 and AC-15 to
AC-17, are read in the browser (``frontend/e2e/up-next-fill.spec.ts``).

- AC-1: version 6 adds ``upNextChosenByHand``: true exactly when there is an Up next.
- AC-2: each writer of Up next sets the flag as AR97 says.
- AC-3: ``set-up-next`` on a parked Book commits the choice once, then is a no-op.
- AC-4: every row of the fill's table, in the finish's own commit.
- AC-5: a Main book in no sequence, or its sequence's last one, leaves Up next alone.
- AC-6: where the displaced Book goes; only the finished Book is touched.
- AC-7: no other finish, and no pause, edit or delete, fills anything.
- AC-8: a finish that couldn't be saved left both undone.
- AC-9: random starts, pauses, choices, finishes, deletes and sequence changes, against
  a model of AR97 and AR98 that shares no code with the app (:class:`UpNextPlan`). It also
  checks the mark that a finish put the Book there, for AC-7 of Epic 19 retro item 126.
- AC-11: the ``book`` view's ``upNextAfterFinish`` and ``upNextChosenByHand``.
- AC-14: three tools' descriptions.

The shelf: *Learn Rust* holds GROUND (finished), ASYNC (the Main book), HOOD
and SERVICES; *Leadership* holds TEAMS (finished), HARD and STRATEGY; ALONE
and OTHER are in no sequence. :func:`_slot` reads Up next and its flag from
``library.json`` together.
"""

import json
import tempfile
from collections.abc import Callable
from datetime import date, timedelta
from pathlib import Path
from typing import Any

import pytest
from hypothesis import HealthCheck, settings
from hypothesis import strategies as st
from hypothesis.stateful import (
    RuleBasedStateMachine,
    initialize,
    invariant,
    precondition,
    rule,
    run_state_machine_as_test,
)

from bookvie.domain import FakeClock, check_invariants
from bookvie.domain.model import SCHEMA_VERSION
from bookvie.intents.delete_book import delete_book, parse_delete_book_intent
from bookvie.intents.finish_reading import finish_reading, parse_finish_reading_intent
from bookvie.intents.pause import parse_pause_intent, pause
from bookvie.intents.sequences import (
    add_to_sequence,
    create_sequence,
    parse_add_to_sequence_intent,
    parse_create_sequence_intent,
    parse_remove_from_sequence_intent,
    parse_remove_sequence_intent,
    parse_reorder_sequence_intent,
    remove_from_sequence,
    remove_sequence,
    reorder_sequence,
)
from bookvie.intents.set_up_next import parse_set_up_next_intent, set_up_next
from bookvie.intents.start_reading import parse_start_reading_intent, start_reading
from bookvie.store import StartupError, Store, migrations
from tests.agent_client import DESCRIPTIONS, McpClient, story_descriptions, structured_of
from tests.builder import LibraryBuilder, as_v4, as_v5
from tests.helpers import (
    COULDNT_SAVE_BODY,
    DELETE_BOOK,
    FINISH_READING,
    PAUSE,
    SET_UP_NEXT,
    START_READING,
    TODAY,
    UPDATE_PAGE,
    FaultyFs,
    RecordingFs,
    api_client,
    assert_invariants,
    library_bytes,
    post_edit_book,
    post_restore,
    schema_block,
    stored_book,
    zip_archive,
)
from tests.test_cover import _post as post_intent

GROUND = "e1930000-0000-4000-8000-000000000001"  # finished, 300 pages
ASYNC = "e1930000-0000-4000-8000-000000000002"  # the Main book, at p.372 of 400
HOOD = "e1930000-0000-4000-8000-000000000003"  # never started, 220 pages
SERVICES = "e1930000-0000-4000-8000-000000000004"  # never started, 600 pages
TEAMS = "e1930000-0000-4000-8000-000000000005"  # finished, 240 pages
HARD = "e1930000-0000-4000-8000-000000000006"  # paused at p.90 of 310
STRATEGY = "e1930000-0000-4000-8000-000000000007"  # never started, 350 pages
ALONE = "e1930000-0000-4000-8000-000000000008"  # in no sequence, 310 pages
OTHER = "e1930000-0000-4000-8000-000000000009"  # in no sequence, 280 pages
LEARN = "5e930000-0000-4000-8000-000000000001"
LEADERSHIP = "5e930000-0000-4000-8000-000000000002"

TITLES = {
    GROUND: "Rust from the Ground Up",
    ASYNC: "Async Rust in Practice",
    HOOD: "Rust Under the Hood",
    SERVICES: "Building Services in Rust",
    TEAMS: "Leading Small Teams",
    HARD: "Hard Conversations",
    STRATEGY: "Strategy in Plain Words",
    ALONE: "Systems Programming Basics",
    OTHER: "Query Plans Explained",
}
PAGES = {
    GROUND: 300,
    ASYNC: 400,
    HOOD: 220,
    SERVICES: 600,
    TEAMS: 240,
    HARD: 310,
    STRATEGY: 350,
    ALONE: 310,
    OTHER: 280,
}
LEARN_BOOKS = [GROUND, ASYNC, HOOD, SERVICES]
LEADERSHIP_BOOKS = [TEAMS, HARD, STRATEGY]

Slot = tuple[str | None, Any]
"""Up next and whether it was chosen by hand, as stored."""


def _shelf(
    up_next: str | None = None,
    chosen: bool | None = None,
    *,
    main: str | None = ASYNC,
    finished: tuple[str, ...] = (GROUND, TEAMS),
    paused: tuple[str, ...] = (HARD,),
    side: tuple[str, ...] = (),
) -> LibraryBuilder:
    """The Books above with both sequences; ``chosen`` as in :meth:`LibraryBuilder.up_next`."""
    builder = LibraryBuilder()
    for book, title in TITLES.items():
        builder.book(id=book, title=title, pages=PAGES[book])
    for book in finished:
        pages = PAGES[book]
        builder.reading(book, current_page=pages, finish_date="2026-03-20", finished_pages=pages)
    for book in paused:
        builder.reading(book, current_page=90, paused_at="2026-10-05")
    if main is not None:
        builder.reading(main, start_date="2026-10-01", current_page=PAGES[main] - 28)
        builder.main(main)
    for book in side:
        builder.side_read(book)
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.sequence("Leadership", LEADERSHIP_BOOKS, id=LEADERSHIP)
    return builder.up_next(up_next, chosen_by_hand=chosen)


def _doc(folder: Path) -> dict[str, Any]:
    return json.loads(library_bytes(folder))


def _slot(folder: Path) -> Slot:
    doc = _doc(folder)
    return doc["upNextBookId"], doc["upNextChosenByHand"]


def _finish(book: str) -> dict[str, Any]:
    """``finish-reading`` as the Finish dialog sends it with both questions skipped."""
    return {
        "bookId": book,
        "finishedOn": TODAY.isoformat(),
        "purposeFulfilled": None,
        "rating": None,
    }


def _start(book: str) -> dict[str, Any]:
    return {"bookId": book, "purpose": None}


def _send(folder: Path, path: str, intent: dict[str, Any], fs: Any = None, today: date = TODAY):
    """One intent through a new app over ``folder`` (``fs`` and ``today`` as in :func:`api_client`)."""
    return post_intent(api_client(folder, fs=fs, today=today), path, intent, None)


def _view(folder: Path, name: str, **params: str) -> dict[str, Any]:
    client = api_client(folder, raise_server_exceptions=True)
    return client.get(f"/api/views/{name}", params=params).json()


def _stamps(folder: Path) -> dict[str, str]:
    """``recentEdits``: when each Book was last touched by an intent; ``{}`` before any."""
    path = folder / "local-state.json"
    return json.loads(path.read_bytes()).get("recentEdits", {}) if path.exists() else {}


def _others(folder: Path, *changed: str) -> dict[str, Any]:
    """The library without the two pointers, the flag, the mark and the Books ``changed``."""
    apart = ("mainBookId", "upNextBookId", "upNextChosenByHand", "upNextFilledByFinish")
    doc = {key: value for key, value in _doc(folder).items() if key not in apart}
    return {**doc, "books": [book for book in doc["books"] if book["id"] not in changed]}


# --- AC-1: version 6 and its migration -------------------------------------------------


def test_ac1_p0_version_6_counts_an_earlier_up_next_as_chosen_by_hand_and_refuses_a_flag_with_none(
    tmp_path: Path,
) -> None:
    # [P0] AC-1
    for up_next, expected in ((HARD, True), (None, False)):
        started = tmp_path / f"started-{expected}"
        _shelf(up_next).write(started)
        original = as_v5(library_bytes(started))
        (started / "library.json").write_bytes(original)

        Store.open(started)

        assert _doc(started)["upNextChosenByHand"] is expected

        added = ("upNextChosenByHand", "upNextFilledByFinish")
        upgraded = {key: value for key, value in _doc(started).items() if key not in added}
        assert upgraded["schemaVersion"] == migrations.CURRENT_VERSION
        assert {**upgraded, "schemaVersion": 5} == json.loads(original)
        # The step from 5 to 6 adds the flag and nothing else.
        stepped = migrations.STEPS[5](json.loads(original))
        assert (stepped["schemaVersion"], stepped.pop("upNextChosenByHand")) == (6, expected)
        assert {**stepped, "schemaVersion": 5} == json.loads(original)
        assert (started / "library.v5.bak.json").read_bytes() == original

        # A backup of a version 5 library restores the same way, over an Up next of either kind.
        target = tmp_path / f"target-{expected}"
        _shelf(STRATEGY, not expected).write(target)
        backup = zip_archive({"library.json": original, "covers/": None})
        assert post_restore(api_client(target), backup).status_code == 200
        assert library_bytes(target) == library_bytes(started)
    assert SCHEMA_VERSION == migrations.CURRENT_VERSION

    # A backup from before Epic 19: no sequences, and its Up next counts as chosen by hand.
    older = tmp_path / "older"
    builder = LibraryBuilder()
    emma = builder.book(title="Emma")
    builder.up_next(emma).write(older)
    backup = zip_archive({"library.json": as_v4(library_bytes(older)), "covers/": None})
    assert post_restore(api_client(older), backup).status_code == 200
    assert (_slot(older), _doc(older)["sequences"]) == ((emma, True), [])

    # An Up next that wasn't chosen survives an export's file as it is (FR-22, FR-23).
    parked = tmp_path / "parked"
    _shelf(HARD, False).write(parked)
    before = library_bytes(parked)
    target = tmp_path / "target-True"
    archive = zip_archive({"library.json": before, "covers/": None})
    assert post_restore(api_client(target), archive).status_code == 200
    assert _slot(target) == (HARD, False)

    # True with no Up next Book: refused at startup and on restore, and nothing is changed.
    broken = json.dumps({**_doc(parked), "upNextBookId": None, "upNextChosenByHand": True}).encode()
    (parked / "library.json").write_bytes(broken)
    with pytest.raises(StartupError) as refused:
        Store.open(parked)
    assert "breaks a library rule" in refused.value.reason
    assert library_bytes(parked) == broken
    kept = library_bytes(target)
    answer = post_restore(
        api_client(target), zip_archive({"library.json": broken, "covers/": None})
    )
    assert (answer.status_code, answer.json()["error"]["code"]) == (422, "restore_invalid")
    assert library_bytes(target) == kept


# --- AC-2: each writer of Up next ------------------------------------------------------

# Each case: the shelf, the intents sent one after another, then Up next and its flag.
Writer = tuple[LibraryBuilder, list[tuple[str, dict[str, Any]]], Slot]
WRITERS: dict[str, Callable[[], Writer]] = {
    "set-up-next": lambda: (_shelf(), [(SET_UP_NEXT, {"bookId": HARD})], (HARD, True)),
    "set-up-next-over-a-parked-book": lambda: (
        _shelf(HARD, False),
        [(SET_UP_NEXT, {"bookId": STRATEGY})],
        (STRATEGY, True),
    ),
    "pause": lambda: (_shelf(), [(PAUSE, {"bookId": ASYNC})], (ASYNC, False)),
    "pause-over-a-chosen-book": lambda: (
        _shelf(HARD, True),
        [(PAUSE, {"bookId": ASYNC})],
        (ASYNC, False),
    ),
    "start-parks-the-main-book": lambda: (
        _shelf(HARD, True),
        [(START_READING, _start(STRATEGY))],
        (ASYNC, False),
    ),
    "fill": lambda: (_shelf(), [(FINISH_READING, _finish(ASYNC))], (HOOD, False)),
    "fill-after-a-choice-was-displaced": lambda: (
        _shelf(STRATEGY, True),
        [(START_READING, _start(HARD)), (FINISH_READING, _finish(HARD))],
        (STRATEGY, False),
    ),
    "start-with-no-main-keeps-a-chosen-book": lambda: (
        _shelf(STRATEGY, True, main=None),
        [(START_READING, _start(HOOD))],
        (STRATEGY, True),
    ),
    "start-with-no-main-keeps-a-parked-book": lambda: (
        _shelf(STRATEGY, False, main=None),
        [(START_READING, _start(HOOD))],
        (STRATEGY, False),
    ),
    "start-the-chosen-book-itself": lambda: (
        _shelf(STRATEGY, True, main=None),
        [(START_READING, _start(STRATEGY))],
        (None, False),
    ),
    "delete-the-chosen-book": lambda: (
        _shelf(HARD, True),
        [(DELETE_BOOK, {"bookId": HARD})],
        (None, False),
    ),
    "finish-the-chosen-book": lambda: (
        _shelf(HARD, True),
        [(FINISH_READING, _finish(HARD))],
        (None, False),
    ),
}


@pytest.mark.parametrize("case", list(WRITERS))
def test_ac2_p0_each_writer_of_up_next_says_whether_it_was_chosen_by_hand(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-2
    builder, intents, expected = WRITERS[case]()
    builder.write(tmp_path)

    answers = [_send(tmp_path, path, intent) for path, intent in intents]

    assert _slot(tmp_path) == expected

    assert [answer.status_code for answer in answers] == [200] * len(intents)
    assert_invariants(tmp_path)

    if case == "set-up-next":
        # An agent's set_up_next is the same choice.
        folder = tmp_path / "agent"
        _shelf().write(folder)
        client = McpClient(api_client(folder))
        with client.http:
            structured_of(client.call_tool("set_up_next", {"bookId": HARD}))
        assert _slot(folder) == expected


# --- AC-3: Set as Up next on a parked Book -----------------------------------------------


def test_ac3_p0_set_up_next_on_a_parked_book_commits_the_choice_once_and_is_then_a_no_op(
    tmp_path: Path,
) -> None:
    # [P0] AC-3
    for how, path, intent in (
        ("pause", PAUSE, {"bookId": ASYNC}),
        ("start", START_READING, _start(HOOD)),
    ):
        folder = tmp_path / how
        _shelf().write(folder)
        assert _send(folder, path, intent).status_code == 200
        before = _doc(folder)

        # Pressed the day after, so its stamp isn't the pause's or the start's.
        log: list[str] = []
        pressed = TODAY + timedelta(days=1)
        choice = {"bookId": ASYNC}
        first = _send(folder, SET_UP_NEXT, choice, RecordingFs(folder, log), pressed)

        assert log.count("replace library.json") == 1, how

        assert (first.status_code, first.json()) == (200, {"ok": True})
        assert _doc(folder) == {**before, "upNextChosenByHand": True}
        assert _slot(folder) == (ASYNC, True)
        stamps = _stamps(folder)
        assert stamps[ASYNC].startswith(pressed.isoformat())

        # Again: nothing is written, not even a stamp.
        log.clear()
        chosen = library_bytes(folder)
        later = pressed + timedelta(days=1)
        again = _send(folder, SET_UP_NEXT, choice, RecordingFs(folder, log), later)
        assert (again.status_code, log) == (200, [])
        assert library_bytes(folder) == chosen
        assert _stamps(folder) == stamps


# --- AC-4: the fill ------------------------------------------------------------------------

REREAD = {"finished": (GROUND, TEAMS, ASYNC)}
# Each case: the shelf, then Up next and its flag after Async Rust is finished.
FILLS: dict[str, tuple[Callable[[], LibraryBuilder], Slot]] = {
    "empty": (lambda: _shelf(), (HOOD, False)),
    "parked-from-another-sequence": (lambda: _shelf(HARD, False), (HOOD, False)),
    "parked-from-the-same-sequence": (lambda: _shelf(SERVICES, False), (HOOD, False)),
    "chosen-in-a-sequence": (lambda: _shelf(HARD, True), (HARD, True)),
    "chosen-in-the-same-sequence": (lambda: _shelf(SERVICES, True), (SERVICES, True)),
    "chosen-in-no-sequence": (lambda: _shelf(ALONE, True), (ALONE, True)),
    "parked-in-no-sequence": (lambda: _shelf(ALONE, False), (ALONE, False)),
    "the-next-book-already-parked": (lambda: _shelf(HOOD, False), (HOOD, False)),
    "the-next-book-already-chosen": (lambda: _shelf(HOOD, True), (HOOD, True)),
    # The first unfinished one from the top, wherever the Main book stands.
    "a-later-one-read-early": (lambda: _shelf(finished=(GROUND, TEAMS, HOOD)), (SERVICES, False)),
    "an-earlier-one-unfinished": (lambda: _shelf(finished=(TEAMS,)), (GROUND, False)),
    "the-next-one-paused": (lambda: _shelf(paused=(HARD, HOOD)), (HOOD, False)),
    # The fill leaves it on the side.
    "the-next-one-on-the-side": (lambda: _shelf(side=(HOOD,)), (HOOD, False)),
    "a-re-read": (lambda: _shelf(HARD, False, **REREAD), (HOOD, False)),
}


@pytest.mark.parametrize("case", list(FILLS))
def test_ac4_p0_finishing_the_main_book_fills_up_next_from_its_sequence_unless_the_slot_is_kept(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-4
    seed, expected = FILLS[case]
    seed().write(tmp_path)
    before = _others(tmp_path, ASYNC)
    log: list[str] = []

    answer = _send(tmp_path, FINISH_READING, _finish(ASYNC), RecordingFs(tmp_path, log))

    assert _slot(tmp_path) == expected

    assert (answer.status_code, answer.json()) == (200, {"ok": True})
    assert log.count("replace library.json") == 1, log
    # Main is clear and nothing started: every other Book keeps its Readings, paused ones too.
    assert _doc(tmp_path)["mainBookId"] is None
    assert _others(tmp_path, ASYNC) == before
    up_next = _view(tmp_path, "home")["upNext"]
    assert (up_next["id"], up_next["title"]) == (expected[0], TITLES[str(expected[0])])
    assert up_next["paused"] is (expected[0] == HARD or case == "the-next-one-paused")
    assert_invariants(tmp_path)


# --- AC-5: nothing to fill with --------------------------------------------------------------


@pytest.mark.parametrize(
    "slot", [(None, False), (HARD, False), (HARD, True), (OTHER, False)], ids=str
)
def test_ac5_p0_a_main_book_in_no_sequence_or_the_last_of_its_own_leaves_up_next_as_it_was(
    tmp_path: Path, slot: Slot
) -> None:
    # [P0] AC-5
    shelves = {
        "in no sequence": (ALONE, _shelf(*slot, main=ALONE)),
        "the last unfinished one": (
            ASYNC,
            _shelf(*slot, finished=(GROUND, TEAMS, HOOD, SERVICES)),
        ),
    }
    for why, (main, builder) in shelves.items():
        folder = tmp_path / why
        builder.write(folder)

        answer = _send(folder, FINISH_READING, _finish(main))

        assert _slot(folder) == slot, why

        assert answer.status_code == 200, why
        assert _doc(folder)["mainBookId"] is None, why
        assert_invariants(folder)


# --- AC-6: the displaced Book ------------------------------------------------------------------

# Each case: the Book the fill replaces, how it is seeded, then its role, whether it is in
# Waiting for you, and whether it is on the side.
DISPLACED: dict[str, tuple[str, dict[str, Any], tuple[str | None, bool, bool]]] = {
    "paused": (HARD, {}, ("waiting", True, False)),
    "paused-and-on-the-side": (HARD, {"side": (HARD,)}, ("waiting", True, True)),
    "on-the-side": (STRATEGY, {"side": (STRATEGY,)}, (None, False, True)),
    "neither": (STRATEGY, {}, (None, False, False)),
}


@pytest.mark.parametrize("case", list(DISPLACED))
def test_ac6_p0_the_book_the_fill_replaces_goes_where_its_state_says_and_is_not_touched(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-6
    book, seed, expected = DISPLACED[case]
    _shelf(book, False, **seed).write(tmp_path)
    before = stored_book(tmp_path, book)

    answer = _send(tmp_path, FINISH_READING, _finish(ASYNC))

    home = _view(tmp_path, "home")
    assert home["upNext"]["id"] == HOOD

    assert answer.status_code == 200
    (shown,) = [shelf for shelf in home["books"] if shelf["id"] == book]
    waiting = book in [row["id"] for row in home["waiting"]]
    on_the_side = book in [row["id"] for row in home["sideReads"]]
    assert (shown["role"], waiting, on_the_side) == expected
    # Its Readings and its place in its own sequence stay.
    assert stored_book(tmp_path, book) == before
    place = LEADERSHIP_BOOKS.index(book) + 1
    assert shown["sequence"] == {
        "id": LEADERSHIP,
        "name": "Leadership",
        "place": place,
        "bookCount": 3,
    }
    # One touch, the finished Book's: the two Books that moved don't climb Home's slice.
    assert set(_stamps(tmp_path)) == {ASYNC}
    assert home["slicePriority"][:2] == [HOOD, ASYNC]


# --- AC-7: nothing else fills ----------------------------------------------------------------


def _edit_main(folder: Path):
    """Async Rust edited down to the page it is at, so all its pages are read."""
    client = api_client(folder)
    form = _view(folder, "book", id=ASYNC)["editForm"]
    return post_edit_book(client, ASYNC, form, pages="372")


# Each case: the shelf, what is done, then Up next and its flag.
NO_FILL: dict[str, tuple[Callable[[], LibraryBuilder], Callable[[Path], Any], Slot]] = {
    "finish-another-book-beside-the-main-one": (
        lambda: _shelf(paused=(HARD, HOOD)),
        lambda f: _send(f, FINISH_READING, _finish(HOOD)),
        (None, False),
    ),
    "finish-another-book-with-no-main": (
        lambda: _shelf(STRATEGY, False, main=None, paused=(HARD, HOOD)),
        lambda f: _send(f, FINISH_READING, _finish(HOOD)),
        (STRATEGY, False),
    ),
    "finish-the-up-next-book": (
        lambda: _shelf(HARD, False),
        lambda f: _send(f, FINISH_READING, _finish(HARD)),
        (None, False),
    ),
    "pause-the-main-book": (
        lambda: _shelf(HARD, False),
        lambda f: _send(f, PAUSE, {"bookId": ASYNC}),
        (ASYNC, False),
    ),
    "save-the-main-books-last-page": (
        lambda: _shelf(HARD, False),
        lambda f: _send(f, UPDATE_PAGE, {"bookId": ASYNC, "page": 400}),
        (HARD, False),
    ),
    "edit-the-main-book": (lambda: _shelf(HARD, False), _edit_main, (HARD, False)),
    "delete-the-main-book": (
        lambda: _shelf(HARD, False),
        lambda f: _send(f, DELETE_BOOK, {"bookId": ASYNC}),
        (HARD, False),
    ),
    "delete-the-main-book-with-an-empty-slot": (
        lambda: _shelf(),
        lambda f: _send(f, DELETE_BOOK, {"bookId": ASYNC}),
        (None, False),
    ),
}


@pytest.mark.parametrize("case", list(NO_FILL))
def test_ac7_p0_no_other_finish_and_no_pause_edit_or_delete_fills_up_next(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-7
    seed, act, expected = NO_FILL[case]
    seed().write(tmp_path)

    answer = act(tmp_path)

    assert _slot(tmp_path) == expected

    assert answer.status_code == 200, answer.text[:300]
    assert_invariants(tmp_path)


# --- AC-8: a finish that couldn't be saved ------------------------------------------------------


def test_ac8_p0_after_a_finish_that_couldnt_be_saved_neither_the_finish_nor_the_fill_happened(
    tmp_path: Path,
) -> None:
    # [P0] AC-8
    _shelf(HARD, False).write(tmp_path)
    before, home = library_bytes(tmp_path), _view(tmp_path, "home")

    failed = _send(tmp_path, FINISH_READING, _finish(ASYNC), FaultyFs("replace"))

    # The fill is still to come: Async Rust is the Main book, and Up next isn't the next Book.
    assert _view(tmp_path, "book", id=ASYNC)["upNextAfterFinish"]["bookId"] == HOOD

    assert (failed.status_code, failed.json()) == (503, COULDNT_SAVE_BODY)
    assert library_bytes(tmp_path) == before
    assert _view(tmp_path, "home") == home
    assert (home["mainBook"]["id"], home["upNext"]["id"]) == (ASYNC, HARD)
    assert _stamps(tmp_path) == {}

    # The retry does both at once.
    assert _send(tmp_path, FINISH_READING, _finish(ASYNC)).status_code == 200
    assert (_doc(tmp_path)["mainBookId"], _slot(tmp_path)) == (None, (HOOD, False))


# --- AC-9, and AC-7 of Epic 19 retro item 126: random intents against a model with sequences,
# the flag and the mark --------------------------------------------------------------------------


class UpNextPlan(RuleBasedStateMachine):
    """Up next, its flag, its mark and the sequences under random intents, predicted by a model
    that shares no code with the app. AR97 and AR98 say what is in Up next; the model keeps its
    own order of each sequence, through every change of one, its own set of finished Books, and
    its own record of whether a finish put the Up next Book there."""

    @initialize(
        parked=st.sampled_from([HARD, ALONE]),
        left=st.sampled_from([None, "taken out", "sequence removed"]),
        planned=st.booleans(),
        n=st.integers(0, 8),
    )
    def seed(self, parked: str, left: str | None, planned: bool, n: int) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.data_dir = Path(self._tmp.name)
        _shelf(parked, False).write(self.data_dir)
        self.store = Store.open(self.data_dir)
        self.clock = FakeClock(TODAY)
        self.main: str | None = ASYNC
        self.up_next: str | None = parked
        self.chosen = False
        self.filled = False
        """A finish put the Up next Book there, and it is there because of that."""
        self.finished = {GROUND, TEAMS}
        self.reading = {ASYNC, HARD}
        """The Books with an unfinished Reading, active or paused."""
        self.orders = {LEARN: list(LEARN_BOOKS), LEADERSHIP: list(LEADERSHIP_BOOKS)}
        self.gone: set[str] = set()
        self.created = 0
        if planned:
            # Random steps seldom finish a Main book of a created sequence. Building Services
            # comes next in this one, not Learn Rust's next Book.
            self._create([ASYNC, SERVICES, HOOD])
            self.up_next_its_flag_and_its_mark_are_the_models()
        if left is not None:
            self._finish_twice_around_a_leaving_up_next(n, left == "taken out")

    def _finish_twice_around_a_leaving_up_next(self, n: int, alone: bool) -> None:
        # E19-R1: random steps almost never make these four in a row, so some examples begin
        # with them. The finish fills Up next, that Book leaves its sequence (``alone``, or
        # because the sequence goes), and a Book whose sequence has more to read is finished.
        # Hypothesis checks the invariant only after ``seed``, so each step is compared here.
        self._finish(self.main)
        self.up_next_its_flag_and_its_mark_are_the_models()
        book = self.up_next
        if not self._order_of(book):
            return
        if alone:
            self._take_out(book)
        else:
            self._remove(self._sequence_of(book))
        self.up_next_its_flag_and_its_mark_are_the_models()
        orders = [[b for b in order if b not in self.finished] for order in self.orders.values()]
        self._begin(self._pick(n, [b for order in orders if len(order) > 1 for b in order]))
        self.up_next_its_flag_and_its_mark_are_the_models()
        self._finish(self.main)

    def teardown(self) -> None:
        tmp = getattr(self, "_tmp", None)
        if tmp is not None:
            tmp.cleanup()

    def _pick(self, n: int, books: list[str]) -> str | None:
        return books[n % len(books)] if books else None

    def _books(self) -> list[str]:
        return [book for book in TITLES if book not in self.gone]

    def _order_of(self, book: str | None) -> list[str]:
        return next((order for order in self.orders.values() if book in order), [])

    def _sequence_of(self, book: str) -> str:
        return next(key for key, order in self.orders.items() if book in order)

    def _leave(self, book: str) -> None:
        for order in self.orders.values():
            if book in order:
                order.remove(book)

    @rule(n=st.integers(0, 8))
    def start(self, n: int) -> None:
        self._begin(self._pick(n, [book for book in self._books() if book != self.main]))

    def _begin(self, book: str | None) -> None:
        if book is None:
            return
        start_reading(self.store, self.clock, parse_start_reading_intent(json.dumps(_start(book))))
        if self.main is not None:
            self.up_next, self.chosen, self.filled = self.main, False, False
        elif self.up_next == book:
            self.up_next, self.chosen, self.filled = None, False, False
        self.main = book
        self.reading.add(book)

    @precondition(lambda self: self.main is not None)
    @rule()
    def pause_main(self) -> None:
        pause(self.store, self.clock, parse_pause_intent(json.dumps({"bookId": self.main})))
        self.main, self.up_next, self.chosen, self.filled = None, self.main, False, False

    @rule(n=st.integers(0, 8))
    def choose(self, n: int) -> None:
        book = self._pick(n, [book for book in self._books() if book != self.main])
        if book is None:
            return
        before = library_bytes(self.data_dir)
        no_op = book == self.up_next and self.chosen
        set_up_next(self.store, self.clock, parse_set_up_next_intent(json.dumps({"bookId": book})))
        # AD-9: only a Book already chosen is a no-op; a parked one takes the choice.
        assert (library_bytes(self.data_dir) == before) is no_op
        self.up_next, self.chosen, self.filled = book, True, False

    @rule(n=st.integers(0, 8))
    def finish(self, n: int) -> None:
        self._finish(
            self._pick(n, [b for b in self._books() if b in self.reading or b not in self.finished])
        )

    @precondition(lambda self: self.main is not None)
    @rule()
    def finish_main(self) -> None:
        self._finish(self.main)

    def _finish(self, book: str | None) -> None:
        if book is None:
            return
        intent = parse_finish_reading_intent(json.dumps(_finish(book)))
        finish_reading(self.store, self.clock, intent)
        self.finished.add(book)
        self.reading.discard(book)
        if self.up_next == book:
            self.up_next, self.chosen, self.filled = None, False, False
        if self.main != book:
            return
        self.main = None
        left = [other for other in self._order_of(book) if other not in self.finished]
        # AR98: in no sequence it keeps the slot, unless an earlier finish put it there.
        alone = not self._order_of(self.up_next) and not self.filled
        kept = self.up_next is not None and (self.chosen or alone)
        if left and not kept and self.up_next != left[0]:
            self.up_next, self.chosen, self.filled = left[0], False, True

    @rule(n=st.integers(0, 8))
    def delete(self, n: int) -> None:
        book = self._pick(n, self._books())
        if book is None or len(self.gone) == 3:
            return
        delete_book(self.store, parse_delete_book_intent(json.dumps({"bookId": book})))
        self.gone.add(book)
        self.finished.discard(book)
        self.reading.discard(book)
        self._leave(book)
        if self.main == book:
            self.main = None
        if self.up_next == book:
            self.up_next, self.chosen, self.filled = None, False, False

    @rule(s=st.integers(0, 4), n=st.integers(0, 8))
    def add(self, s: int, n: int) -> None:
        sequence, book = self._pick(s, list(self.orders)), self._pick(n, self._books())
        if sequence is None or book is None:
            return
        before = library_bytes(self.data_dir)
        no_op = book in self.orders[sequence]
        intent = {"sequenceId": sequence, "bookId": book}
        add_to_sequence(self.store, parse_add_to_sequence_intent(json.dumps(intent)))
        # AD-9: a Book already in it keeps its place, and nothing is written.
        assert (library_bytes(self.data_dir) == before) is no_op
        if not no_op:
            self._leave(book)
            self.orders[sequence].append(book)

    @rule(n=st.integers(0, 8))
    def take_out(self, n: int) -> None:
        self._take_out(self._pick(n, [b for order in self.orders.values() for b in order]))

    def _take_out(self, book: str | None) -> None:
        if book is None:
            return
        intent = {"sequenceId": self._sequence_of(book), "bookId": book}
        remove_from_sequence(self.store, parse_remove_from_sequence_intent(json.dumps(intent)))
        self._leave(book)

    @rule(picks=st.lists(st.integers(0, 8), max_size=3))
    def create(self, picks: list[int]) -> None:
        if len(self.orders) == 5:
            return
        # A Book only once: the intent refuses a repeated one.
        self._create(list(dict.fromkeys(b for n in picks if (b := self._pick(n, self._books())))))

    def _create(self, books: list[str]) -> None:
        self.created += 1
        intent = {"name": f"Plan {self.created}", "bookIds": books}
        parsed = parse_create_sequence_intent(json.dumps(intent))
        sequence, _ = create_sequence(self.store, parsed)
        for book in books:
            self._leave(book)
        self.orders[sequence] = books

    @rule(s=st.integers(0, 4))
    def remove(self, s: int) -> None:
        self._remove(self._pick(s, list(self.orders)))

    def _remove(self, sequence: str | None) -> None:
        if sequence is None:
            return
        intent = {"sequenceId": sequence}
        remove_sequence(self.store, parse_remove_sequence_intent(json.dumps(intent)))
        del self.orders[sequence]

    @rule(s=st.integers(0, 4), by=st.integers(1, 3))
    def rotate(self, s: int, by: int) -> None:
        sequence = self._pick(s, list(self.orders))
        if sequence is None:
            return
        order = self.orders[sequence]
        moved = order[by:] + order[:by]
        intent = {"sequenceId": sequence, "bookIds": moved}
        reorder_sequence(self.store, parse_reorder_sequence_intent(json.dumps(intent)))
        self.orders[sequence] = moved

    @invariant()
    def up_next_its_flag_and_its_mark_are_the_models(self) -> None:
        library = self.store.library
        flag, mark = library.up_next_chosen_by_hand, library.up_next_filled_by_finish
        assert (library.up_next_book_id, flag) == (self.up_next, self.chosen)
        assert mark is self.filled
        assert library.main_book_id == self.main
        assert {s.id: s.book_ids for s in library.sequences} == self.orders
        check_invariants(library)


def test_ac9_p0_random_intents_keep_up_next_and_its_flag_where_the_model_puts_them() -> None:
    # [P0] AC-9, and AC-7 of Epic 19 retro item 126: the mark too.
    run_state_machine_as_test(
        UpNextPlan,
        settings=settings(
            max_examples=60,
            stateful_step_count=25,
            deadline=None,
            suppress_health_check=[HealthCheck.too_slow],
        ),
    )


# --- AC-11: what the book view says --------------------------------------------------------------


def _displaced(book: str, *, paused: bool, side_read: bool) -> dict[str, Any]:
    return {"bookId": book, "title": TITLES[book], "paused": paused, "sideRead": side_read}


# Each case: the shelf, then what the Main book's view says its finish would put in Up next:
# the Book it would push out or None, or KEPT when Up next would stay.
KEPT = "kept"
AFTER_FINISH: dict[str, tuple[Callable[[], LibraryBuilder], Any]] = {
    "empty": (lambda: _shelf(), None),
    "paused": (lambda: _shelf(HARD, False), _displaced(HARD, paused=True, side_read=False)),
    "paused-and-on-the-side": (
        lambda: _shelf(HARD, False, side=(HARD,)),
        _displaced(HARD, paused=True, side_read=True),
    ),
    "on-the-side": (
        lambda: _shelf(STRATEGY, False, side=(STRATEGY,)),
        _displaced(STRATEGY, paused=False, side_read=True),
    ),
    "neither": (
        lambda: _shelf(SERVICES, False),
        _displaced(SERVICES, paused=False, side_read=False),
    ),
    "chosen": (lambda: _shelf(HARD, True), KEPT),
    "in-no-sequence": (lambda: _shelf(ALONE, False), KEPT),
    "already-the-next-book": (lambda: _shelf(HOOD, False), KEPT),
    "the-last-unfinished-one": (
        lambda: _shelf(HARD, False, finished=(GROUND, TEAMS, HOOD, SERVICES)),
        KEPT,
    ),
    "a-main-book-in-no-sequence": (lambda: _shelf(HARD, False, main=ALONE), KEPT),
}


@pytest.mark.parametrize("case", list(AFTER_FINISH))
def test_ac11_p0_the_book_view_says_what_the_finish_then_does_and_who_chose_up_next(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-11
    seed, displaced = AFTER_FINISH[case]
    builder = seed()
    builder.write(tmp_path)
    main, before = _doc(tmp_path)["mainBookId"], _slot(tmp_path)
    views = {book: _view(tmp_path, "book", id=book) for book in TITLES}

    expected = (
        None
        if displaced == KEPT
        else {"bookId": HOOD, "title": TITLES[HOOD], "displaced": displaced}
    )
    assert views[main]["upNextAfterFinish"] == expected

    # Only the Main book's view says it, and only a chosen Up next Book's says it was chosen.
    assert {b: v["upNextAfterFinish"] for b, v in views.items() if b != main} == {
        book: None for book in TITLES if book != main
    }
    chosen = [book for book, view in views.items() if view["upNextChosenByHand"]]
    assert chosen == ([HARD] if case == "chosen" else [])
    # The same rule decides the finish.
    assert _send(tmp_path, FINISH_READING, _finish(main)).status_code == 200
    assert _slot(tmp_path) == (before if expected is None else (HOOD, False))
    # The generated client type carries both, required (api:gen).
    generated = schema_block("BookDetailView")
    assert "upNextAfterFinish: " in generated
    assert "upNextChosenByHand: boolean" in generated


# --- AC-14: the three descriptions ------------------------------------------------------------------


def test_ac14_p1_get_book_finish_reading_and_set_up_next_say_what_they_do_now(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-14
    folder = tmp_path / "seeded"
    _shelf(HARD, False).write(folder)
    client = connect_mcp(data_dir=folder)
    quoted = story_descriptions("19.3")
    tools = {tool["name"]: tool["description"] for tool in client.list_tools()}

    assert {name: tools[name] for name in ("get_book", "finish_reading", "set_up_next")} == quoted

    # And the suite's own list reads them here, in place of Stories 19.1's and 12.3's.
    assert {name: DESCRIPTIONS[name] for name in quoted} == quoted
    # get_book answers what its description promises: the view the app reads.
    book = structured_of(client.call_tool("get_book", {"bookId": ASYNC}))
    assert book["upNextAfterFinish"]["bookId"] == HOOD
    assert book["upNextAfterFinish"]["displaced"]["title"] == TITLES[HARD]
    assert book["upNextChosenByHand"] is False
