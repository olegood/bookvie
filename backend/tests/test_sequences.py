"""Story 19.1 Put Books in a sequence: the stored sequences, their intents and their view (API, ATDD).

The criteria the server decides (AR86 to AR91, AR94, AR99; numbered in the
order of epics.md, Story 19.1). The pages, the dialogs and the drag, AC-11 to
AC-27, AC-30 and AC-31, are read in the browser (``frontend/e2e/sequences.spec.ts``,
``open-sequence.spec.ts`` and ``add-to-sequence.spec.ts``).

- AC-1: version 5 adds ``sequences: []``; an export and a restore keep them.
- AC-2: a file that breaks a sequence rule is refused at startup and on restore.
- AC-3: the six intents change ``sequences`` and nothing else, and touch nothing.
- AC-4: a move is one commit, and ``movedFrom`` names the sequence it left.
- AC-5: the refusals and the no-ops, checked in AR88's order.
- AC-6: ``reorder-sequence`` needs exactly the sequence's Books now.
- AC-7: ``delete-book`` takes the Book out of its sequence in the same commit.
- AC-8, AC-9: counting (AR89) and the ``sequences`` view (AR90).
- AC-10: every ``ShelfBook`` and the ``book`` view carry ``sequence``.
- AC-28: a restore through an agent names the sequences it would lose (AR91).
- AC-29: ``preview_restore``'s new description (AR99); Story 19.3 replaced ``get_book``'s.

Sequences are seeded through :meth:`tests.builder.LibraryBuilder.sequence`.
Until ``Library`` has the field the builder leaves them out, so each leaf
reaches its first assertion and fails there, not in its seed. The readers
below return an empty value for what isn't there yet, for the same reason.
"""

import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import httpx2
import pytest

from bookvie.agent.restore_gate import confirmation_text as question_for
from bookvie.domain.model import SCHEMA_VERSION
from bookvie.intents import LibraryCounts, RestorePreview
from bookvie.store import StartupError, Store, migrations
from tests.agent_client import (
    DESCRIPTIONS,
    FORM_ELICITATION,
    MODERN_PROTOCOL_VERSION,
    PREVIEW_RESTORE,
    RESTORE_BACKUP,
    McpClient,
    story_descriptions,
    structured_of,
)
from tests.builder import LibraryBuilder, as_v4
from tests.helpers import (
    ADD_TO_SEQUENCE,
    COULDNT_SAVE_BODY,
    CREATE_SEQUENCE,
    DELETE_BOOK,
    DUNE,
    DUNE_ID,
    NEUROMANCER,
    NEUROMANCER_FORM,
    REMOVE_FROM_SEQUENCE,
    REMOVE_SEQUENCE,
    RENAME_SEQUENCE,
    REORDER_SEQUENCE,
    START_READING,
    FaultyFs,
    RecordingFs,
    SetClock,
    api_client,
    assert_invariants,
    backup_zip,
    confirmation_text,
    library_bytes,
    post_edit_book,
    post_restore,
    schema_block,
    zip_archive,
)
from tests.restore_scene import BACKUP_AT, DAILY, NOW, structured
from tests.test_cover import _post as post_intent
from tests.test_restore import EXPORT, EXPORT_HEADERS

REPO_ROOT = Path(__file__).resolve().parents[2]

# Flow 18's library, with the Books of AC-3: a Main book, an Up next Book, a
# paused Book, a Side read and finished Books, all of them in a sequence.
GROUND = "e1900000-0000-4000-8000-000000000001"  # finished, 300 pages
OWNERSHIP = "e1900000-0000-4000-8000-000000000002"  # finished, 380 pages
ASYNC = "e1900000-0000-4000-8000-000000000003"  # the Main book, at p.160 of 400
HOOD = "e1900000-0000-4000-8000-000000000004"  # Up next, never started, 220 pages
SERVICES = "e1900000-0000-4000-8000-000000000005"  # in no sequence, 600 pages
TEAMS = "e1900000-0000-4000-8000-000000000006"  # finished, with a Card note
HARD = "e1900000-0000-4000-8000-000000000007"  # paused at p.90 of 310
STRATEGY = "e1900000-0000-4000-8000-000000000008"  # a Side read
NOTE = "c1900000-0000-4000-8000-000000000001"  # one id, so a backup of these Books has it too
LEARN = "5e900000-0000-4000-8000-000000000001"
LEADERSHIP = "5e900000-0000-4000-8000-000000000002"
GONE = "00000000-0000-4000-8000-000000000000"  # neither a Book nor a sequence has this id

LEARN_BOOKS = [GROUND, OWNERSHIP, ASYNC, HOOD]
LEADERSHIP_BOOKS = [TEAMS, HARD, STRATEGY]
SEEDED = [("Learn Rust", LEARN_BOOKS), ("Leadership", LEADERSHIP_BOOKS)]

SEQUENCE_GONE = "This sequence isn't there anymore."
BOOK_GONE = "This book isn't in your catalog anymore."
NAME_REQUIRED = "Name is required."
NAME_TAKEN = "There is already a sequence named Leadership."


def _finished(builder: LibraryBuilder, book: str, pages: int) -> None:
    builder.reading(book, current_page=pages, finish_date="2026-03-20", finished_pages=pages)


def _library() -> LibraryBuilder:
    """The Books above, with no sequence yet."""
    builder = LibraryBuilder()
    for book, title, author, pages in (
        (GROUND, "Rust from the Ground Up", "M. Okafor", 300),
        (OWNERSHIP, "Ownership by Example", "Lena Brandt", 380),
        (ASYNC, "Async Rust in Practice", "T. Varga", 400),
        (HOOD, "Rust Under the Hood", "M. Okafor", 220),
        (SERVICES, "Building Services in Rust", "Ines Carvalho", 600),
        (TEAMS, "Leading Small Teams", "R. Haas", 240),
        (HARD, "Hard Conversations", "P. Lindqvist", 310),
        (STRATEGY, "Strategy in Plain Words", "J. Moreau", 350),
    ):
        builder.book(id=book, title=title, authors=[author], pages=pages)
    for book, pages in ((GROUND, 300), (OWNERSHIP, 380), (TEAMS, 240)):
        _finished(builder, book, pages)
    builder.reading(ASYNC, current_page=160, purpose="Understand executors")
    builder.reading(HARD, current_page=90, paused_at="2026-10-05")
    builder.card_note(TEAMS, id=NOTE, text="Ask before you tell.", page_start=12)
    return builder.main(ASYNC).up_next(HOOD).side_read(STRATEGY)


def _seed(folder: Path) -> None:
    """:func:`_library` with *Learn Rust* and *Leadership* (:data:`SEEDED`)."""
    builder = _library()
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.sequence("Leadership", LEADERSHIP_BOOKS, id=LEADERSHIP)
    builder.write(folder)


def _doc(folder: Path) -> dict[str, Any]:
    return json.loads(library_bytes(folder))


def _layout(folder: Path) -> list[tuple[str, list[str]]]:
    """Each stored sequence's name and Books, in stored order; ``[]`` before version 5."""
    return [(s["name"], s["bookIds"]) for s in _doc(folder).get("sequences", [])]


def _apart_from_sequences(folder: Path) -> dict[str, Any]:
    return {key: value for key, value in _doc(folder).items() if key != "sequences"}


def _body(response: httpx2.Response) -> dict[str, Any]:
    """The answer's JSON object; ``{}`` when it has none (a route that isn't there)."""
    try:
        body = response.json()
    except ValueError:
        return {}
    return body if isinstance(body, dict) else {}


def _error(response: httpx2.Response) -> tuple[int, str | None, str | None, dict[str, str]]:
    """The status, code, message and field messages of a refusal."""
    error = _body(response).get("error", {})
    fields = {f["field"]: f["message"] for f in error.get("fields", [])}
    return response.status_code, error.get("code"), error.get("message"), fields


def _send(folder: Path, path: str, intent: dict[str, Any], fs: Any = None) -> httpx2.Response:
    """One intent through a new app over ``folder`` (``fs`` as in :func:`api_client`)."""
    return post_intent(api_client(folder, fs=fs), path, intent, None)


def _sequences(client: Any) -> list[dict[str, Any]]:
    """The ``sequences`` view's sequences; ``[]`` while there is no such view."""
    response = client.get("/api/views/sequences")
    return _body(response).get("sequences", []) if response.status_code == 200 else []


def _commits(log: list[str]) -> int:
    return log.count("replace library.json")


# --- AC-1: version 5 and its migration, the export and the restore -------------------


def test_ac1_p0_a_version_4_library_becomes_version_5_with_no_sequences_and_they_survive_a_restore(
    tmp_path: Path,
) -> None:
    # [P0] AC-1
    started = tmp_path / "started"
    _library().write(started)
    original = as_v4(library_bytes(started))
    (started / "library.json").write_bytes(original)

    Store.open(started)

    upgraded = _doc(started)
    assert upgraded["schemaVersion"] == migrations.CURRENT_VERSION

    assert upgraded["sequences"] == []
    added = ("sequences", "upNextChosenByHand", "upNextFilledByFinish")
    unchanged = {key: value for key, value in upgraded.items() if key not in added}
    assert {**unchanged, "schemaVersion": 4} == json.loads(original)
    # The step from 4 to 5 adds the sequences and nothing else.
    stepped = migrations.STEPS[4](json.loads(original))
    assert (stepped["schemaVersion"], stepped.pop("sequences")) == (5, [])
    assert {**stepped, "schemaVersion": 4} == json.loads(original)
    assert (started / "library.v4.bak.json").read_bytes() == original
    assert SCHEMA_VERSION == migrations.CURRENT_VERSION

    # A backup of a version 4 library restores the same way, over a library with sequences.
    target = tmp_path / "target"
    _seed(target)
    assert _layout(target) == SEEDED
    restored = post_restore(
        api_client(target), zip_archive({"library.json": original, "covers/": None})
    )
    assert restored.status_code == 200, restored.text[:300]
    assert library_bytes(target) == library_bytes(started)

    # FR-22, FR-23: names, order and Books come back from an export.
    source = tmp_path / "source"
    _seed(source)
    archive = api_client(source).get(EXPORT, headers=EXPORT_HEADERS).content
    assert post_restore(api_client(target), archive).status_code == 200
    assert _layout(target) == SEEDED
    assert library_bytes(target) == library_bytes(source)


# --- AC-2: the sequence rules, at startup and on restore ------------------------------

BROKEN: dict[str, list[dict[str, Any]]] = {
    "repeated-id": [
        {"id": LEARN, "name": "Learn Rust", "bookIds": []},
        {"id": LEARN, "name": "Leadership", "bookIds": []},
    ],
    "blank-name": [{"id": LEARN, "name": "  ", "bookIds": []}],
    "empty-name": [{"id": LEARN, "name": "", "bookIds": []}],
    "untrimmed-name": [{"id": LEARN, "name": "Learn Rust ", "bookIds": []}],
    "same-name-ignoring-case": [
        {"id": LEARN, "name": "Straße", "bookIds": []},
        {"id": LEADERSHIP, "name": "STRASSE", "bookIds": []},
    ],
    "missing-book": [{"id": LEARN, "name": "Learn Rust", "bookIds": [GROUND, GONE]}],
    "book-twice-in-one": [{"id": LEARN, "name": "Learn Rust", "bookIds": [GROUND, GROUND]}],
    "book-in-two": [
        {"id": LEARN, "name": "Learn Rust", "bookIds": [GROUND]},
        {"id": LEADERSHIP, "name": "Leadership", "bookIds": [HARD, GROUND]},
    ],
}


@pytest.mark.parametrize("case", list(BROKEN))
def test_ac2_p0_a_file_that_breaks_a_sequence_rule_is_refused_at_startup_and_on_restore(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-2
    folder, target = tmp_path / "broken", tmp_path / "target"
    _library().write(folder)
    broken = json.dumps(
        {**_doc(folder), "schemaVersion": migrations.CURRENT_VERSION, "sequences": BROKEN[case]}
    ).encode()
    (folder / "library.json").write_bytes(broken)
    with pytest.raises(StartupError) as refused:
        Store.open(folder)

    # Today it is refused as a newer file, not for its sequences.
    assert "breaks a library rule" in refused.value.reason

    assert library_bytes(folder) == broken
    _seed(target)
    before = library_bytes(target)
    restored = post_restore(
        api_client(target), zip_archive({"library.json": broken, "covers/": None})
    )
    assert _error(restored)[:2] == (422, "restore_invalid")
    assert library_bytes(target) == before


# --- AC-3: the six intents change nothing but the sequences ----------------------------


def test_ac3_p0_the_six_intents_change_only_the_sequences_and_touch_no_book(
    tmp_path: Path,
) -> None:
    # [P0] AC-3
    _seed(tmp_path)
    client = api_client(tmp_path)
    before = _apart_from_sequences(tmp_path)
    home = client.get("/api/views/home").json()
    reversed_books = [HOOD, STRATEGY, HARD, TEAMS]
    steps = [
        (CREATE_SEQUENCE, {"name": "Now", "bookIds": [SERVICES, ASYNC]}),
        (ADD_TO_SEQUENCE, {"sequenceId": LEADERSHIP, "bookId": HOOD}),
        (REORDER_SEQUENCE, {"sequenceId": LEADERSHIP, "bookIds": reversed_books}),
        (RENAME_SEQUENCE, {"sequenceId": LEARN, "name": "Learn Rust well"}),
        (REMOVE_FROM_SEQUENCE, {"sequenceId": LEADERSHIP, "bookId": HARD}),
        (REMOVE_SEQUENCE, {"sequenceId": LEARN}),
    ]

    layouts, rests, answers = [], [], []
    for path, intent in steps:
        answers.append(post_intent(client, path, intent, None))
        layouts.append(_layout(tmp_path))
        rests.append(_apart_from_sequences(tmp_path))

    now = ("Now", [SERVICES, ASYNC])
    rust = [GROUND, OWNERSHIP]
    assert layouts == [
        [("Learn Rust", [*rust, HOOD]), ("Leadership", LEADERSHIP_BOOKS), now],
        [("Learn Rust", rust), ("Leadership", [*LEADERSHIP_BOOKS, HOOD]), now],
        [("Learn Rust", rust), ("Leadership", reversed_books), now],
        [("Learn Rust well", rust), ("Leadership", reversed_books), now],
        [("Learn Rust well", rust), ("Leadership", [HOOD, STRATEGY, TEAMS]), now],
        [("Leadership", [HOOD, STRATEGY, TEAMS]), now],
    ]

    assert [answer.status_code for answer in answers] == [200] * len(steps)
    (created,) = [s["id"] for s in _doc(tmp_path)["sequences"] if s["name"] == "Now"]
    assert _body(answers[0])["ids"] == {"sequenceId": created}
    # Every Book, Reading and Card note, the Main book, Up next and the Side reads.
    assert rests == [before] * len(steps)
    # No touch: Home's slice keeps its order, and no edit stamp is written.
    after = client.get("/api/views/home").json()
    for key in ("slicePriority", "lastTouched", "mainBook", "upNext", "waiting", "sideReads"):
        assert after[key] == home[key], key
    assert not (tmp_path / "local-state.json").exists()
    assert_invariants(tmp_path)


# --- AC-4: a move is one commit ---------------------------------------------------------


def test_ac4_p0_moving_a_book_is_one_commit_and_the_answer_names_the_sequence_it_left(
    tmp_path: Path,
) -> None:
    # [P0] AC-4
    log: list[str] = []
    added = tmp_path / "added"
    _seed(added)
    moved = _send(
        added, ADD_TO_SEQUENCE, {"sequenceId": LEARN, "bookId": HARD}, RecordingFs(added, log)
    )

    left = {"sequenceId": LEADERSHIP, "name": "Leadership"}
    assert _body(moved).get("movedFrom") == [{"bookId": HARD, **left}]

    assert moved.status_code == 200
    assert _commits(log) == 1, log
    assert _layout(added) == [
        ("Learn Rust", [*LEARN_BOOKS, HARD]),
        ("Leadership", [TEAMS, STRATEGY]),
    ]

    # create-sequence names every Book that moved, in the order sent; SERVICES had no sequence.
    log.clear()
    created = tmp_path / "created"
    _seed(created)
    made = _send(
        created,
        CREATE_SEQUENCE,
        {"name": "Mixed", "bookIds": [STRATEGY, SERVICES, GROUND]},
        RecordingFs(created, log),
    )
    assert _body(made).get("movedFrom") == [
        {"bookId": STRATEGY, **left},
        {"bookId": GROUND, "sequenceId": LEARN, "name": "Learn Rust"},
    ]
    assert _commits(log) == 1, log
    assert _layout(created) == [
        ("Learn Rust", [OWNERSHIP, ASYNC, HOOD]),
        ("Leadership", [TEAMS, HARD]),
        ("Mixed", [STRATEGY, SERVICES, GROUND]),
    ]

    # Nothing moved: no movedFrom.
    fresh = tmp_path / "fresh"
    _seed(fresh)
    plain = _send(fresh, ADD_TO_SEQUENCE, {"sequenceId": LEADERSHIP, "bookId": SERVICES})
    assert _body(plain) == {"ok": True}
    empty = _send(fresh, CREATE_SEQUENCE, {"name": "Empty", "bookIds": []})
    assert set(_body(empty)) == {"ok", "ids"}

    # A failed write leaves the Book where it was.
    before = library_bytes(fresh)
    for path, intent in (
        (ADD_TO_SEQUENCE, {"sequenceId": LEARN, "bookId": HARD}),
        (CREATE_SEQUENCE, {"name": "Failed", "bookIds": [HARD]}),
    ):
        failed = _send(fresh, path, intent, FaultyFs("replace"))
        assert (failed.status_code, _body(failed)) == (503, COULDNT_SAVE_BODY), path
        assert library_bytes(fresh) == before, path


# --- AC-5: the refusals and the no-ops ----------------------------------------------------

# Each refusal: the route, the intent, then the status, the code and the field messages. A
# ``None`` message says only that the field is named. Rows with two faults pin the order.
Refusal = tuple[str, dict[str, Any], int, str, dict[str, str | None]]
REFUSALS: dict[str, Refusal] = {
    "rename-gone": (
        RENAME_SEQUENCE,
        {"sequenceId": GONE, "name": ""},
        409,
        "sequence_not_found",
        {},
    ),
    "add-gone-before-the-book": (
        ADD_TO_SEQUENCE,
        {"sequenceId": GONE, "bookId": GONE},
        409,
        "sequence_not_found",
        {},
    ),
    "take-out-of-gone": (
        REMOVE_FROM_SEQUENCE,
        {"sequenceId": GONE, "bookId": GROUND},
        409,
        "sequence_not_found",
        {},
    ),
    "take-out-deleted-book": (
        REMOVE_FROM_SEQUENCE,
        {"sequenceId": LEARN, "bookId": GONE},
        409,
        "book_not_found",
        {},
    ),
    "reorder-gone": (
        REORDER_SEQUENCE,
        {"sequenceId": GONE, "bookIds": []},
        409,
        "sequence_not_found",
        {},
    ),
    "add-deleted-book": (
        ADD_TO_SEQUENCE,
        {"sequenceId": LEARN, "bookId": GONE},
        409,
        "book_not_found",
        {},
    ),
    "create-deleted-book-before-the-name": (
        CREATE_SEQUENCE,
        {"name": "", "bookIds": [GONE]},
        409,
        "book_not_found",
        {},
    ),
    "create-empty-name-and-repeated-book": (
        CREATE_SEQUENCE,
        {"name": "  ", "bookIds": [SERVICES, SERVICES]},
        422,
        "invalid_fields",
        {"name": NAME_REQUIRED, "bookIds": None},
    ),
    "rename-empty": (
        RENAME_SEQUENCE,
        {"sequenceId": LEARN, "name": " "},
        422,
        "invalid_fields",
        {"name": NAME_REQUIRED},
    ),
    "create-taken": (
        CREATE_SEQUENCE,
        {"name": " leadership ", "bookIds": []},
        409,
        "sequence_name_taken",
        {"name": NAME_TAKEN},
    ),
    "rename-taken": (
        RENAME_SEQUENCE,
        {"sequenceId": LEARN, "name": "LEADERSHIP"},
        409,
        "sequence_name_taken",
        {"name": NAME_TAKEN},
    ),
}
MESSAGES = {"sequence_not_found": SEQUENCE_GONE, "book_not_found": BOOK_GONE}
NO_OPS: dict[str, tuple[str, dict[str, Any]]] = {
    "add-already-there": (ADD_TO_SEQUENCE, {"sequenceId": LEARN, "bookId": GROUND}),
    "take-out-not-in-it": (REMOVE_FROM_SEQUENCE, {"sequenceId": LEARN, "bookId": HARD}),
    "current-order": (REORDER_SEQUENCE, {"sequenceId": LEARN, "bookIds": LEARN_BOOKS}),
    "current-name": (RENAME_SEQUENCE, {"sequenceId": LEARN, "name": " Learn Rust "}),
    "remove-already-gone": (REMOVE_SEQUENCE, {"sequenceId": GONE}),
}


@pytest.mark.parametrize("case", [*REFUSALS, *NO_OPS, "own-name-in-another-case"])
def test_ac5_p1_each_refusal_names_its_code_and_fields_and_each_no_op_commits_nothing(
    tmp_path: Path, case: str
) -> None:
    # [P1] AC-5
    _seed(tmp_path)
    before = library_bytes(tmp_path)
    log: list[str] = []
    fs = RecordingFs(tmp_path, log)

    if case in REFUSALS:
        path, intent, status, code, fields = REFUSALS[case]
        got = _error(_send(tmp_path, path, intent, fs))
        assert got[:2] == (status, code)
        assert set(got[3]) == set(fields), got
        for field, message in fields.items():
            assert message is None or got[3][field] == message, got
        if code in MESSAGES:
            assert got[2] == MESSAGES[code]
    elif case in NO_OPS:
        path, intent = NO_OPS[case]
        answer = _send(tmp_path, path, intent, fs)
        assert (answer.status_code, _body(answer)) == (200, {"ok": True})
    else:
        intent = {"sequenceId": LEARN, "name": "LEARN rust"}
        assert _send(tmp_path, RENAME_SEQUENCE, intent, fs).status_code == 200
        assert _layout(tmp_path) == [("LEARN rust", LEARN_BOOKS), SEEDED[1]]
        assert _commits(log) == 1, log
        return
    assert log == []
    assert library_bytes(tmp_path) == before


def test_ac5_p2_a_taken_name_is_compared_with_casefold_not_lower(tmp_path: Path) -> None:
    # [P2] AC-5
    builder = _library()
    builder.sequence("Straße", [], id=LEADERSHIP)
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.write(tmp_path)
    before = library_bytes(tmp_path)
    taken = {"name": "There is already a sequence named Straße."}

    created = _error(_send(tmp_path, CREATE_SEQUENCE, {"name": "STRASSE", "bookIds": []}))
    renamed = _error(_send(tmp_path, RENAME_SEQUENCE, {"sequenceId": LEARN, "name": "strasse"}))

    for got in (created, renamed):
        assert (got[0], got[1], got[3]) == (409, "sequence_name_taken", taken)
    assert library_bytes(tmp_path) == before


# --- AC-6: reorder-sequence's precondition ---------------------------------------------


def test_ac6_p0_a_reorder_with_other_books_than_the_sequence_holds_now_is_refused(
    tmp_path: Path,
) -> None:
    # [P0] AC-6
    _seed(tmp_path)
    client = api_client(tmp_path)
    before = library_bytes(tmp_path)
    backwards = LEARN_BOOKS[::-1]
    stale = {
        "missing": backwards[1:],
        "added": [*backwards, SERVICES],
        "swapped for another sequence's": [*backwards[1:], HARD],
        "repeated": [*backwards, GROUND],
        "repeated in place of one": [*backwards[:-1], HOOD],
    }

    codes = {
        why: _error(
            post_intent(client, REORDER_SEQUENCE, {"sequenceId": LEARN, "bookIds": ids}, None)
        )[:2]
        for why, ids in stale.items()
    }

    assert codes == dict.fromkeys(stale, (409, "sequence_changed"))

    assert library_bytes(tmp_path) == before
    saved = post_intent(client, REORDER_SEQUENCE, {"sequenceId": LEARN, "bookIds": backwards}, None)
    assert saved.status_code == 200
    assert _layout(tmp_path) == [("Learn Rust", backwards), SEEDED[1]]


# --- AC-7: deleting a Book ---------------------------------------------------------------


def test_ac7_p0_deleting_a_book_takes_it_out_of_its_sequence_in_the_same_commit(
    tmp_path: Path,
) -> None:
    # [P0] AC-7
    builder = _library()
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.sequence("Just one", [SERVICES])
    builder.write(tmp_path)
    log: list[str] = []
    client = api_client(tmp_path, fs=RecordingFs(tmp_path, log))

    deleted = [
        post_intent(client, DELETE_BOOK, {"bookId": book}, None) for book in (OWNERSHIP, SERVICES)
    ]

    # The Books after it move up, and the sequence it leaves empty stays.
    assert _layout(tmp_path) == [("Learn Rust", [GROUND, ASYNC, HOOD]), ("Just one", [])]

    assert [answer.status_code for answer in deleted] == [200, 200]
    assert _commits(log) == 2, log
    places = [
        (book["id"], book["sequence"]["place"])
        for book in client.get("/api/views/catalog").json()["books"]
        if book["sequence"] is not None
    ]
    assert places == [(GROUND, 1), (ASYNC, 2), (HOOD, 3)]
    assert_invariants(tmp_path)


# --- AC-8 and AC-9: counting, and the sequences view ----------------------------------------

REREAD = "e1900000-0000-4000-8000-000000000011"  # Piranesi: finished, 272 pages
PROGRESS = "e1900000-0000-4000-8000-000000000012"  # the Main book, at p.90 of 330
NEVER = "e1900000-0000-4000-8000-000000000013"  # Neuromancer: never started, 271 pages
TOTALS = ("booksFinished", "pages", "pagesRead", "percent", "pagesLeft", "nextBookId")


def _totals(sequence: dict[str, Any]) -> tuple[Any, ...]:
    return tuple(sequence.get(key) for key in TOTALS)


def test_ac8_p0_a_sequence_counts_a_finished_book_whole_even_while_it_is_re_read(
    tmp_path: Path,
) -> None:
    # [P0] AC-8
    builder = LibraryBuilder()
    builder.book(id=REREAD, title="Piranesi", authors=["Susanna Clarke", "A. Reader"], pages=272)
    _finished(builder, REREAD, 272)
    cover = f"covers/{DUNE_ID}.png"
    builder.book(id=DUNE_ID, cover_file=cover, **DUNE)
    builder.reading(DUNE_ID, current_page=412, paused_at="2026-10-05")
    builder.book(id=PROGRESS, title="The Left Hand of Darkness", pages=330)
    builder.reading(PROGRESS, current_page=90)
    builder.book(id=NEVER, **NEUROMANCER)
    early = builder.book(title="Read early", pages=150)
    _finished(builder, early, 150)
    waiting = builder.book(title="Not yet", pages=100)
    builder.main(PROGRESS).side_read(NEVER)
    builder.sequence("Counted", [REREAD, DUNE_ID, PROGRESS, NEVER], id=LEARN)
    builder.sequence("A later one read early", [waiting, early], id=LEADERSHIP)
    builder.write(tmp_path)
    client = api_client(tmp_path)
    before = _sequences(client)
    # The re-read starts at page 0; the Main book it parks keeps its page.
    started = post_intent(client, START_READING, {"bookId": REREAD, "purpose": None}, None)

    after = _sequences(client)
    assert [row["pagesRead"] for s in after[:1] for row in s["books"]] == [272, 412, 90, 0]

    assert started.status_code == 200
    counted, read_early = after
    assert [row["finished"] for row in counted["books"]] == [True, False, False, False]
    # 774 of 1,285 pages is 60.2%, and Dune, on its last page, is still the next Book.
    assert _totals(counted) == (1, 1285, 774, 60, 511, DUNE_ID)
    assert _totals(before[0]) == _totals(counted)
    assert _totals(read_early) == (1, 250, 150, 60, 100, waiting)
    assert (counted["id"], counted["name"]) == (LEARN, "Counted")
    assert counted["books"][0] == {
        "id": REREAD,
        "title": "Piranesi",
        "firstAuthor": "Susanna Clarke",
        "authorCount": 2,
        "pages": 272,
        "pagesRead": 272,
        "coverFile": None,
        "spineColor": "#749076",
        "finished": True,
        "role": "main",
        "currentPage": 0,
        "percent": 0,  # the re-read has just started (Story 20.1)
        "sideRead": False,
    }
    assert [row["coverFile"] for row in counted["books"]] == [None, cover, None, None]
    assert [(row["role"], row["currentPage"], row["sideRead"]) for row in counted["books"]] == [
        ("main", 0, False),
        ("waiting", 412, False),
        ("upNext", 90, False),  # the start parked it there
        (None, None, True),
    ]
    view = client.get("/api/views/sequences").json()
    assert set(view) == {"sequences", "measuredPace"}
    assert view["measuredPace"] == client.get("/api/views/catalog").json()["measuredPace"]

    # Editing a Book's Pages changes the totals at the next fetch.
    edited = post_edit_book(client, NEVER, NEUROMANCER_FORM, pages="300")
    assert edited.status_code == 200, edited.text
    assert _totals(_sequences(client)[0]) == (1, 1314, 774, 58, 540, DUNE_ID)


def test_ac9_p1_the_view_of_no_sequences_an_empty_one_and_a_finished_one(tmp_path: Path) -> None:
    # [P1] AC-9
    none = tmp_path / "none"
    _library().write(none)
    answer = api_client(none).get("/api/views/sequences")
    assert (answer.status_code, _body(answer).get("sequences")) == (200, [])

    some = tmp_path / "some"
    builder = _library()
    builder.sequence("Empty")
    builder.sequence("All read", [GROUND, OWNERSHIP])
    builder.write(some)
    empty, finished = _sequences(api_client(some))
    assert (empty["name"], empty["books"]) == ("Empty", [])
    assert _totals(empty) == (0, 0, 0, None, 0, None)
    assert finished["name"] == "All read"
    assert _totals(finished) == (2, 680, 680, 100, 0, None)


def test_ac8_p2_a_book_on_its_last_page_is_100_percent_and_still_next_and_one_page_short_is_99(
    tmp_path: Path,
) -> None:
    # [P2] AC-8
    builder = LibraryBuilder()
    for book, page in ((GROUND, 300), (OWNERSHIP, 299)):
        builder.book(id=book, pages=300)
        builder.reading(book, current_page=page, paused_at="2026-10-05")
    builder.sequence("Last page", [GROUND])
    builder.sequence("One page short", [OWNERSHIP])
    builder.write(tmp_path)

    last_page, short = _sequences(api_client(tmp_path))

    assert _totals(last_page) == (0, 300, 300, 100, 0, GROUND)
    # 299 of 300 pages is 99.7%: rounded down, so only every page reads 100%.
    assert _totals(short) == (0, 300, 299, 99, 1, OWNERSHIP)


# --- AC-10: a Book's place in its sequence, on every view ------------------------------------


def test_ac10_p1_every_view_of_a_book_carries_its_sequence_and_place_or_null(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-10
    folder = tmp_path / "library"
    _seed(folder)
    agent = connect_mcp(data_dir=folder)
    client = agent.http

    def shown(path: str) -> dict[str, Any]:
        books = client.get(f"/api/views/{path}").json()["books"]
        return {book["id"]: book.get("sequence", "missing") for book in books}

    expected = {
        **{
            book: {"id": LEARN, "name": "Learn Rust", "place": place, "bookCount": 4}
            for place, book in enumerate(LEARN_BOOKS, start=1)
        },
        **{
            book: {"id": LEADERSHIP, "name": "Leadership", "place": place, "bookCount": 3}
            for place, book in enumerate(LEADERSHIP_BOOKS, start=1)
        },
        SERVICES: None,
    }
    assert shown("catalog") == expected

    assert shown("home") == expected
    for book in (ASYNC, SERVICES):
        detail = client.get("/api/views/book", params={"id": book}).json()
        assert detail.get("sequence", "missing") == expected[book], book
        told = structured_of(agent.call_tool("get_book", {"bookId": book}))
        assert told.get("sequence", "missing") == expected[book], book
    # The generated client types carry it, required and nullable (api:gen).
    for name in ("ShelfBook", "BookDetailView"):
        assert "sequence: " in schema_block(name), name


# --- AC-28 and AC-29: a restore through an agent, and its description ------------------------

SQL = "5e900000-0000-4000-8000-000000000003"
NOTHING_ADDED = "No books, card notes or sequences were added since"


def _preview(titles: list[str], notes: int, sequences: list[str]) -> RestorePreview:
    counts = LibraryCounts(books=1, card_notes=1, covers=0)
    return RestorePreview(
        backup_time=BACKUP_AT,
        backup=counts,
        current=counts,
        books_added_since=titles,
        card_notes_added_since=notes,
        sequences_added_since=sequences,
    )


def _question(client: McpClient, path: str) -> str:
    """bookvie's own question for a restore of ``path``; ``""`` when it doesn't ask."""
    modern = client.speaking(MODERN_PROTOCOL_VERSION, FORM_ELICITATION)
    requests = modern.answer(RESTORE_BACKUP, {"path": path}).get("inputRequests") or {}
    return next(iter(requests.values()), {}).get("params", {}).get("message", "")


def test_ac28_p0_a_restore_through_an_agent_names_every_sequence_it_would_lose(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-28: SQL refresher came after the backup; Learn Rust was renamed and grew since.
    then, folder, backups = tmp_path / "then", tmp_path / "library", tmp_path / "backups"
    builder = _library()
    builder.sequence("Learn Rust", [GROUND], id=LEARN)
    builder.write(then)
    builder = _library()
    builder.sequence("Learn Rust well", [GROUND, OWNERSHIP], id=LEARN)
    builder.sequence("SQL refresher", [SERVICES], id=SQL)
    builder.write(folder)
    backups.mkdir()
    path = backups / DAILY
    path.write_bytes(backup_zip(then, BACKUP_AT))
    client = connect_mcp(data_dir=folder, backups_dir=backups, clock=SetClock(NOW))

    preview = structured(client.answer(PREVIEW_RESTORE, {"path": str(path)}))
    assert preview.get("sequencesAddedSince") == ["SQL refresher"]

    assert (preview["booksAddedSince"], preview["cardNotesAddedSince"]) == ([], 0)
    assert _question(client, str(path)) == confirmation_text(
        BACKUP_AT, [], 0, NOW.date(), ["SQL refresher"]
    )

    # A backup from before Epic 19 names them all, in the Sequences page's order.
    older = backups / "bookvie-backup-2026-11-18.zip"
    (then / "library.json").write_bytes(as_v4(_library().write(then).read_bytes()))
    older.write_bytes(
        zip_archive({"library.json": (then / "library.json").read_bytes(), "covers/": None})
    )
    preview = structured(client.answer(PREVIEW_RESTORE, {"path": str(older)}))
    assert preview["sequencesAddedSince"] == ["Learn Rust well", "SQL refresher"]

    # Every mix, in UX-DR146's words, with more than five names cut to "and N more".
    many = [f"S{n}" for n in range(1, 8)]
    for titles, notes, sequences in (
        (["Dune"], 0, ["SQL refresher"]),
        ([], 1, ["SQL refresher"]),
        (["A", "B", "C"], 18, ["SQL refresher"]),
        ([], 0, many),
        (["A"], 2, many),
    ):
        asked = question_for(_preview(titles, notes, sequences), NOW.date())
        assert asked == confirmation_text(BACKUP_AT, titles, notes, NOW.date(), sequences)
    assert "18 card notes, 1 sequence (SQL refresher), and every other change since then." in (
        question_for(_preview(["A", "B", "C"], 18, ["SQL refresher"]), NOW.date())
    )
    assert "You'd lose 7 sequences added since (S1, S2, S3, S4, S5, and 2 more), and every" in (
        question_for(_preview([], 0, many), NOW.date())
    )

    # The skill, its guide and the Backup page's dialog say so too.
    skill = (REPO_ROOT / ".claude/skills/bookvie-restore/SKILL.md").read_text(encoding="utf-8")
    assert "`sequencesAddedSince`" in skill and NOTHING_ADDED in skill
    assert "1 sequence: SQL refresher" in skill
    guide = (REPO_ROOT / "docs/dropbox-backup.md").read_text(encoding="utf-8")
    assert "sequences" in guide and "1 sequence (" in guide
    page = (REPO_ROOT / "frontend/src/pages/BackupPage.tsx").read_text(encoding="utf-8")
    assert "Your current books, readings, card notes and sequences will be replaced." in page


def test_ac29_p1_preview_restore_says_what_it_answers_now(
    mcp_client: McpClient,
) -> None:
    # [P1] AC-29
    quoted = story_descriptions("19.1")
    # Story 19.3 replaces this story's get_book line; test_up_next_fill.py's AC-14 reads that one.
    assert set(quoted) == {"get_book", PREVIEW_RESTORE}
    tools = {tool["name"]: tool["description"] for tool in mcp_client.list_tools()}

    assert tools[PREVIEW_RESTORE] == quoted[PREVIEW_RESTORE]

    # And the suite's own list reads it here, in place of Story 13.1's.
    assert DESCRIPTIONS[PREVIEW_RESTORE] == quoted[PREVIEW_RESTORE]
