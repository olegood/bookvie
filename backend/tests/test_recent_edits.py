"""Story 18.2 Edits count as use: the server's edit stamps (API, ATDD).

The criteria the server decides (AR82, AR84, AR85; numbered in the order of
epics.md, Story 18.2):

- AC-1: every intent that succeeds on a Book, through its route or its agent
  tool, stamps that Book in ``local-state.json``'s ``recentEdits`` with the
  Clock's now (ISO 8601 with an offset), and Home's next view puts it right
  after the head.
- AC-2: a start that pauses the previous Main book stamps only the started
  Book; ``delete_book`` stamps nothing, and the deleted Book's stamp is dropped
  on the next write.
- AC-3: an edit that changes nothing writes no ``library.json`` and stamps
  nothing; a refusal and a ``couldnt_save`` stamp nothing.
- AC-4: the stamp is written before the intent answers.
- AC-5: a fault in the ``local-state.json`` write, or in the stamp itself, is
  logged once and the intent answers as it would have.
- AC-6: a stored stamp later than the Clock's now is kept.
- AC-7: a malformed, then an unreadable ``local-state.json`` is left as it is,
  and the skipped stamp is logged.
- AC-8: an upload report, a stamp, an export and an upload keep all three
  groups (AD-15).
- AC-9: a restore and an export never write ``recentEdits``; after a restore,
  stamps for Books the restored library lacks are ignored by the view.
- AC-10: a missing file, a missing or damaged group, a malformed time and an
  unknown id give the derived order with no error.
- AC-11: intents that took no Clock stamp with ``--fake-today``'s noon.
- AC-14: ``intents/commit`` takes ``touch`` and ``clock`` as keyword-only
  arguments (AR82), the signature the gate's ``test_contract.py:83`` adopts.

Recency follows AR84: every derived touch is seeded with its own time, older
than the fake noon (:data:`NOON`) except Recently Noted's 11:00 Card note,
which stands in front of every Book whose stamp is missing. AC-12 and AC-13
(the star in a Spine popover, a finish from Book detail) are read in the
browser (``frontend/e2e/home-edits.spec.ts``).
"""

import inspect
import json
from collections.abc import Callable
from datetime import date, datetime, time
from pathlib import Path
from typing import Any

import pytest

from bookvie.intents.commit import commit
from tests.agent_client import McpClient, structured_of
from tests.builder import LibraryBuilder
from tests.helpers import (
    ADD_BOOK,
    DELETE_BOOK,
    DELETE_CARD_NOTE,
    DUNE,
    DUNE_FORM,
    EDIT_BOOK,
    EDIT_CARD_NOTE,
    EDIT_PURPOSE,
    FINISH_READING,
    MARK_SIDE_READ,
    PAUSE,
    SET_UP_NEXT,
    START_READING,
    TODAY,
    UNMARK_SIDE_READ,
    UPDATE_PAGE,
    VALID,
    FaultyFs,
    RecordingFs,
    SetClock,
    backup_zip,
    image_bytes,
    post_restore,
    post_set_favourite,
    post_set_spine_color,
    stored_book,
    stored_books,
    temp_files,
)
from tests.test_agent_backup import EXPORT_HEADERS, LOCAL_STATE
from tests.test_agent_backup_upload import STEP, TODAY_BACKUP, _connect, _state, _uploaded
from tests.test_agent_write import UPDATE, running_bookvie
from tests.test_cover import _post as post_intent
from tests.test_home_recency import MADRID, OLD, _instants

# The fake noon every stamp in these leaves carries (FakeClock(TODAY).now()).
NOON = datetime.combine(TODAY, time(12), tzinfo=MADRID)
# Recently Noted's Card note: this morning, before NOON, after every other derived touch.
RECENT_TOUCH = "2026-10-30T11:00:00+01:00"

# The seeded Books, by role. Fixed ids, so a case names its Book.
MAIN = "e1800000-0000-4000-8000-000000000001"  # the Main book, at page 120 of 616
UPNEXT = "e1800000-0000-4000-8000-000000000002"  # Up next, never started
RECENT = "e1800000-0000-4000-8000-000000000003"  # a Card note at 11:00 today
PAUSED = "e1800000-0000-4000-8000-000000000004"  # waiting since 20 Sep, Purpose "Old purpose"
TARGET = "e1800000-0000-4000-8000-000000000005"  # Dune: no Readings, one Card note
SIDE = "e1800000-0000-4000-8000-000000000006"  # a Side read, its own Spine color
DOOMED = "e1800000-0000-4000-8000-000000000007"  # a plain Book a leaf deletes
NOTE = "c1800000-0000-4000-8000-000000000001"  # Dune's Card note
GONE = "00000000-0000-4000-8000-000000000000"  # no Book has this id

OLD_PURPOSE = "Old purpose"
NOTE_TEXT = "Kept note"
SIDE_COLOR = "#749076"


def _seed(folder: Path) -> None:
    """The library the leaves start from (see the ids above); every time is OLD but one."""
    builder = LibraryBuilder()
    builder.book(id=MAIN, title="Designing Data-Intensive Applications", pages=616, created_at=OLD)
    builder.reading(MAIN, start_date="2026-09-01", current_page=120, last_progress_update=OLD)
    builder.book(id=UPNEXT, title="Designing Interfaces", pages=599, created_at=OLD)
    builder.book(id=RECENT, title="Recently Noted", created_at=OLD)
    builder.card_note(RECENT, created_at=RECENT_TOUCH)
    builder.book(id=PAUSED, title="Refactoring", pages=448, created_at=OLD)
    builder.reading(
        PAUSED,
        start_date="2026-09-01",
        current_page=200,
        paused_at="2026-09-20",
        purpose=OLD_PURPOSE,
        last_progress_update=OLD,
    )
    builder.book(id=TARGET, **DUNE, created_at=OLD)
    builder.card_note(TARGET, id=NOTE, text=NOTE_TEXT, page_start=12, created_at=OLD)
    builder.book(id=SIDE, title="Sapiens", pages=443, spine_color_user=SIDE_COLOR, created_at=OLD)
    builder.book(id=DOOMED, title="Neuromancer", pages=271, created_at=OLD)
    builder.main(MAIN)
    builder.up_next(UPNEXT)
    builder.side_read(SIDE)
    builder.write(folder)


def _seeded(connect_mcp: Callable[..., McpClient], tmp_path: Path, **connect: Any) -> McpClient:
    folder = tmp_path / "library"
    _seed(folder)
    return connect_mcp(data_dir=folder, **connect)


def _folder(client: McpClient) -> Path:
    return client.http.app.state.store.data_dir


def _write_state(folder: Path, doc: dict[str, Any]) -> None:
    (folder / LOCAL_STATE).write_text(json.dumps(doc))


def _stamps(folder: Path) -> dict[str, datetime]:
    """``recentEdits`` read as instants (each must carry an offset); ``{}`` when absent."""
    group = _state(folder).get("recentEdits", {})
    assert isinstance(group, dict), group
    return _instants(group)


def _home(client: McpClient) -> dict[str, Any]:
    response = client.http.get("/api/views/home")
    assert response.status_code == 200, response.text
    return response.json()


def _head(body: dict[str, Any]) -> list[str]:
    """The ids before the run: those in ``slicePriority`` but not in ``lastTouched``."""
    return [book for book in body["slicePriority"] if book not in body["lastTouched"]]


def _bookvie_lines(err: str) -> list[str]:
    return [line for line in err.splitlines() if line.startswith("bookvie: ")]


def _ok(answer: Any) -> None:
    """A route's 200 or a tool's result without ``isError``."""
    if isinstance(answer, dict):
        assert answer.get("isError") is not True, answer
    else:
        assert answer.status_code == 200, answer.text


# --- AC-1: every intent stamps its Book, through its route and its tool ------

# Each action: what it does on the seeded library, and the Book it acts on
# (``None`` for add, whose new id is read from the library afterwards).
Action = Callable[[McpClient], Any]
ACTIONS: dict[str, tuple[Action, str | None]] = {
    # Routes (the UI).
    "route-add": (lambda c: post_intent(c.http, ADD_BOOK, VALID, None), None),
    "route-edit": (
        lambda c: post_intent(
            c.http, EDIT_BOOK, {**DUNE_FORM, "bookId": TARGET, "subtitle": "Book One"}, None
        ),
        TARGET,
    ),
    "route-cover": (
        lambda c: post_intent(
            c.http,
            EDIT_BOOK,
            {**DUNE_FORM, "bookId": TARGET},
            ("cover.png", image_bytes(), "image/png"),
        ),
        TARGET,
    ),
    "route-spine-color": (lambda c: post_set_spine_color(c.http, TARGET, "#5B7590"), TARGET),
    "route-star": (lambda c: post_set_favourite(c.http, TARGET, True), TARGET),
    "route-update-page": (
        lambda c: post_intent(c.http, UPDATE_PAGE, {"bookId": MAIN, "page": 150}, None),
        MAIN,
    ),
    "route-start": (
        lambda c: post_intent(c.http, START_READING, {"bookId": TARGET, "purpose": None}, None),
        TARGET,
    ),
    "route-pause": (lambda c: post_intent(c.http, PAUSE, {"bookId": MAIN}, None), MAIN),
    "route-finish": (
        lambda c: post_intent(
            c.http,
            FINISH_READING,
            {
                "bookId": TARGET,
                "finishedOn": TODAY.isoformat(),
                "purposeFulfilled": None,
                "rating": None,
            },
            None,
        ),
        TARGET,
    ),
    "route-set-up-next": (
        lambda c: post_intent(c.http, SET_UP_NEXT, {"bookId": TARGET}, None),
        TARGET,
    ),
    "route-mark-side-read": (
        lambda c: post_intent(c.http, MARK_SIDE_READ, {"bookId": TARGET}, None),
        TARGET,
    ),
    "route-unmark-side-read": (
        lambda c: post_intent(c.http, UNMARK_SIDE_READ, {"bookId": SIDE}, None),
        SIDE,
    ),
    "route-edit-purpose": (
        lambda c: post_intent(
            c.http, EDIT_PURPOSE, {"bookId": PAUSED, "purpose": "Refactor"}, None
        ),
        PAUSED,
    ),
    "route-add-card-note": (
        lambda c: post_intent(
            c.http,
            "/api/intents/add-card-note",
            {"bookId": TARGET, "text": "New", "page": "3"},
            None,
        ),
        TARGET,
    ),
    "route-edit-card-note": (
        lambda c: post_intent(
            c.http,
            EDIT_CARD_NOTE,
            {"bookId": TARGET, "cardNoteId": NOTE, "text": "Changed", "page": "12"},
            None,
        ),
        TARGET,
    ),
    "route-delete-card-note": (
        lambda c: post_intent(
            c.http, DELETE_CARD_NOTE, {"bookId": TARGET, "cardNoteId": NOTE}, None
        ),
        TARGET,
    ),
    # Agent tools (AR85: starring, Spine color and deleting a Card note have none).
    "tool-add_book": (
        lambda c: c.call_tool("add_book", dict(VALID)),
        None,
    ),
    "tool-edit_book": (
        lambda c: c.call_tool("edit_book", {**DUNE_FORM, "bookId": TARGET, "subtitle": "Book One"}),
        TARGET,
    ),
    "tool-update_page": (lambda c: c.call_tool("update_page", {"bookId": MAIN, "page": 150}), MAIN),
    "tool-start_reading": (
        lambda c: c.call_tool("start_reading", {"bookId": TARGET, "purpose": None}),
        TARGET,
    ),
    "tool-pause": (lambda c: c.call_tool("pause", {"bookId": MAIN}), MAIN),
    "tool-finish_reading": (
        lambda c: c.call_tool(
            "finish_reading",
            {
                "bookId": TARGET,
                "finishedOn": TODAY.isoformat(),
                "purposeFulfilled": None,
                "rating": None,
            },
        ),
        TARGET,
    ),
    "tool-set_up_next": (lambda c: c.call_tool("set_up_next", {"bookId": TARGET}), TARGET),
    "tool-mark_side_read": (lambda c: c.call_tool("mark_side_read", {"bookId": TARGET}), TARGET),
    "tool-unmark_side_read": (lambda c: c.call_tool("unmark_side_read", {"bookId": SIDE}), SIDE),
    "tool-edit_purpose": (
        lambda c: c.call_tool("edit_purpose", {"bookId": PAUSED, "purpose": "Refactor"}),
        PAUSED,
    ),
    "tool-add_card_note": (
        lambda c: c.call_tool("add_card_note", {"bookId": TARGET, "text": "New", "page": "3"}),
        TARGET,
    ),
    "tool-edit_card_note": (
        lambda c: c.call_tool(
            "edit_card_note",
            {"bookId": TARGET, "cardNoteId": NOTE, "text": "Changed", "page": "12"},
        ),
        TARGET,
    ),
}


# The actions that leave their Book in the head (Main or Up next), so it has no
# place in the run: its stamp still counts once it leaves the head.
IN_THE_HEAD = {
    "route-update-page",
    "route-start",
    "route-pause",
    "route-set-up-next",
    "tool-update_page",
    "tool-start_reading",
    "tool-pause",
    "tool-set_up_next",
}


@pytest.mark.parametrize("case", list(ACTIONS))
def test_ac1_every_intent_stamps_its_book_with_the_clocks_now_and_home_puts_it_right_after_the_head(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, case: str
) -> None:
    # [P0] AC-1. 16 routes and 12 agent tools, each on a fresh library.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    action, book = ACTIONS[case]
    before = {stored["id"] for stored in stored_books(folder)}
    answer = action(client)
    if book is None:
        (book,) = {stored["id"] for stored in stored_books(folder)} - before

    # The criterion: the acted-on Book is stamped with the Clock's now.
    assert _stamps(folder).get(book) == NOON, (case, _state(folder))

    _ok(answer)
    assert list(_stamps(folder)) == [book], case
    body = _home(client)
    head = _head(body)
    assert (book in head) == (case in IN_THE_HEAD), (case, head)
    if book not in head:
        assert body["slicePriority"][len(head)] == book, (case, body["slicePriority"])
        assert _instants(body["lastTouched"])[book] == NOON, case


# --- AC-2: a start stamps only the started Book; a delete stamps nothing ------


def test_ac2_a_start_stamps_only_the_started_book_and_a_delete_stamps_nothing_then_drops_its_stamp(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-2. DOOMED carries an earlier stamp; Dune's start pauses the Main book.
    folder = tmp_path / "library"
    _seed(folder)
    earlier = "2026-10-29T08:00:00+01:00"
    _write_state(folder, {"recentEdits": {DOOMED: earlier}})
    client = connect_mcp(data_dir=folder)
    started = post_intent(client.http, START_READING, {"bookId": TARGET, "purpose": None}, None)

    # The criterion: only the started Book is stamped, not the paused Main book.
    assert _stamps(folder) == {DOOMED: datetime.fromisoformat(earlier), TARGET: NOON}

    _ok(started)
    assert stored_book(folder, MAIN)["readings"][-1]["pausedAt"] == TODAY.isoformat()
    # A delete stamps nothing, and leaves the group as it is until the next write.
    kept = _state(folder)["recentEdits"]
    _ok(post_intent(client.http, DELETE_BOOK, {"bookId": DOOMED}, None))
    assert _state(folder)["recentEdits"] == kept
    # The next write drops the deleted Book's stamp.
    _ok(post_intent(client.http, UNMARK_SIDE_READ, {"bookId": SIDE}, None))
    assert _stamps(folder) == {TARGET: NOON, SIDE: NOON}


# --- AC-3: an edit that changes nothing writes and stamps nothing ------------

# Each no-op, as the route or tool sends it.
NO_OPS: dict[str, Action] = {
    "route-edit-same-details": lambda c: post_intent(
        c.http, EDIT_BOOK, {**DUNE_FORM, "bookId": TARGET}, None
    ),
    "route-edit-same-purpose": lambda c: post_intent(
        c.http, EDIT_PURPOSE, {"bookId": PAUSED, "purpose": OLD_PURPOSE}, None
    ),
    "route-edit-same-card-note": lambda c: post_intent(
        c.http,
        EDIT_CARD_NOTE,
        {"bookId": TARGET, "cardNoteId": NOTE, "text": NOTE_TEXT, "page": "12"},
        None,
    ),
    "route-same-spine-color": lambda c: post_set_spine_color(c.http, SIDE, SIDE_COLOR),
    "route-same-star": lambda c: post_set_favourite(c.http, TARGET, False),
    "route-up-next-again": lambda c: post_intent(c.http, SET_UP_NEXT, {"bookId": UPNEXT}, None),
    "tool-edit_book-same-details": lambda c: c.call_tool(
        "edit_book", {**DUNE_FORM, "bookId": TARGET}
    ),
    "tool-edit_purpose-same": lambda c: c.call_tool(
        "edit_purpose", {"bookId": PAUSED, "purpose": OLD_PURPOSE}
    ),
    "tool-edit_card_note-same": lambda c: c.call_tool(
        "edit_card_note",
        {"bookId": TARGET, "cardNoteId": NOTE, "text": NOTE_TEXT, "page": "12"},
    ),
    "tool-set_up_next-again": lambda c: c.call_tool("set_up_next", {"bookId": UPNEXT}),
}


def test_ac3_an_edit_that_changes_nothing_writes_no_library_and_stamps_nothing_nor_does_a_refusal(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-3. Every no-op on one library, each rename through the filesystem seam logged.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    store = client.http.app.state.store
    renames: dict[str, list[str]] = {}
    answers: dict[str, Any] = {}
    for label, action in NO_OPS.items():
        log: list[str] = []
        store.fs = RecordingFs(folder, log)
        answers[label] = action(client)
        renames[label] = [line for line in log if line.startswith("replace ")]

    # The criterion: no no-op renames anything into place.
    assert {label: done for label, done in renames.items() if done} == {}

    for answer in answers.values():
        _ok(answer)
    assert temp_files(folder) == []
    assert not (folder / LOCAL_STATE).exists()
    # A refusal and a couldn't-save stamp nothing either.
    refused = [
        post_intent(client.http, EDIT_PURPOSE, {"bookId": 42, "purpose": "x"}, None),
        post_set_favourite(client.http, GONE, True),
        post_intent(client.http, MARK_SIDE_READ, {"bookId": MAIN}, None),
    ]
    assert [response.status_code >= 400 for response in refused] == [True] * 3, refused
    store.fs = FaultyFs("replace")
    failed = post_set_favourite(client.http, TARGET, True)
    assert failed.status_code == 503, failed.text
    assert not (folder / LOCAL_STATE).exists()


# --- AC-4: the stamp is written before the intent answers ---------------------


def test_ac4_the_home_view_fetched_right_after_an_answer_already_reflects_its_stamp(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-4. A Purpose edit through the route, then one through the tool, each
    # followed at once by the view.
    client = _seeded(connect_mcp, tmp_path)
    _ok(post_intent(client.http, EDIT_PURPOSE, {"bookId": PAUSED, "purpose": "Refactor"}, None))
    body = _home(client)

    # The criterion: Refactoring already stands right after the head.
    assert body["slicePriority"][len(_head(body))] == PAUSED, body["slicePriority"]

    changed = {"bookId": TARGET, "cardNoteId": NOTE, "text": "Changed", "page": "12"}
    _ok(client.call_tool("edit_card_note", changed))
    from_tool = structured_of(client.call_tool("get_home"))
    assert from_tool["slicePriority"][len(_head(from_tool))] == TARGET


# --- AC-5: a fault in the stamp is logged once; the intent answers as usual ---


class _BreakingClock(SetClock):
    """The fake noon until :attr:`broken` is set; then ``now`` and ``today`` raise."""

    broken = False

    def now(self) -> datetime:
        if self.broken:
            raise RuntimeError("injected clock fault")
        return super().now()

    def today(self) -> date:
        if self.broken:
            raise RuntimeError("injected clock fault")
        return super().today()


@pytest.mark.parametrize("fault", ["local-state write", "stamp itself"])
def test_ac5_a_fault_in_the_stamp_is_logged_once_and_the_intent_answers_and_commits_as_usual(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fault: str,
) -> None:
    # [P1] AC-5. The star on Dune, with local-state.json's rename failing, or the
    # Clock failing once the app is up (only the stamp reads it for a star).
    clock = _BreakingClock(NOON)
    client = _seeded(connect_mcp, tmp_path, clock=clock)
    folder = _folder(client)
    if fault == "local-state write":
        client.http.app.state.store.fs = FaultyFs("replace", only=LOCAL_STATE)
    else:
        clock.broken = True
    capsys.readouterr()
    answer = post_set_favourite(client.http, TARGET, True)
    err = capsys.readouterr().err

    # The criterion: the skipped stamp is logged, once.
    assert len(_bookvie_lines(err)) == 1, err

    assert answer.status_code == 200, answer.text
    assert answer.json() == {"ok": True}
    assert stored_book(folder, TARGET)["favourite"] is True
    assert not (folder / LOCAL_STATE).exists()
    assert sorted(folder.glob("local-state.json.tmp*")) == []
    clock.broken = False
    # Dune keeps its derived touch (its createdAt and its Card note, both OLD).
    assert _instants(_home(client)["lastTouched"])[TARGET] == datetime.fromisoformat(OLD)


# --- AC-6: a stamp never goes backwards ---------------------------------------


def test_ac6_a_stored_stamp_later_than_the_clocks_now_is_kept(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-6. Dune was stamped on 15 Nov, after the fake noon of 30 Oct.
    folder = tmp_path / "library"
    _seed(folder)
    later = "2026-11-15T08:00:00+01:00"
    _write_state(folder, {"recentEdits": {TARGET: later}})
    client = connect_mcp(data_dir=folder)
    _ok(post_set_favourite(client.http, TARGET, True))
    _ok(post_intent(client.http, EDIT_PURPOSE, {"bookId": PAUSED, "purpose": "Refactor"}, None))

    # The criterion: Dune keeps 15 Nov; Refactoring gets the Clock's now.
    assert _stamps(folder) == {TARGET: datetime.fromisoformat(later), PAUSED: NOON}

    _ok(client.call_tool("edit_book", {**DUNE_FORM, "bookId": TARGET, "subtitle": "Book One"}))
    assert _stamps(folder)[TARGET] == datetime.fromisoformat(later)


# --- AC-7: a malformed or unreadable local-state.json is left alone -----------


def test_ac7_a_malformed_then_an_unreadable_local_state_is_left_as_it_is_and_the_skip_is_logged(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    # [P1] AC-7. "{not json", then a folder where the file should be.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    malformed = b"{not json"
    (folder / LOCAL_STATE).write_bytes(malformed)
    capsys.readouterr()
    starred = post_set_favourite(client.http, TARGET, True)
    err = capsys.readouterr().err

    # The criterion: the stamp was skipped and logged.
    assert len(_bookvie_lines(err)) == 1, err

    assert (folder / LOCAL_STATE).read_bytes() == malformed
    _ok(starred)
    assert stored_book(folder, TARGET)["favourite"] is True
    # Unreadable: reading it raises an OSError other than not-found.
    (folder / LOCAL_STATE).unlink()
    (folder / LOCAL_STATE).mkdir()
    capsys.readouterr()
    unstarred = post_set_favourite(client.http, TARGET, False)
    assert len(_bookvie_lines(capsys.readouterr().err)) == 1
    _ok(unstarred)
    assert (folder / LOCAL_STATE).is_dir()
    assert stored_book(folder, TARGET)["favourite"] is False
    # An export still replaces a malformed file, as AD-15 says.
    (folder / LOCAL_STATE).rmdir()
    (folder / LOCAL_STATE).write_bytes(malformed)
    exported = client.http.get("/api/export", headers=EXPORT_HEADERS)
    assert exported.status_code == 200
    assert sorted(_state(folder)) == ["lastExportAt"]


# --- AC-8: an upload report, a stamp, an export and an upload keep all three groups


def test_ac8_an_upload_report_a_stamp_an_export_and_an_upload_keep_all_three_groups(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-8 (AD-15). test_agent_backup_upload.py's library and clock; an export
    # first, as there, so the upload has a file to name.
    client, folder, backups, clock = _connect(connect_mcp, tmp_path)
    client.call_tool("export_backup")
    written = backups / TODAY_BACKUP
    keys_after: list[list[str]] = []
    clock.advance(STEP)
    client.answer("record_backup_upload", _uploaded(written))
    keys_after.append(sorted(_state(folder)))
    clock.advance(STEP)
    stamped_at = clock.now()
    _ok(client.call_tool("update_page", UPDATE))
    keys_after.append(sorted(_state(folder)))
    clock.advance(STEP)
    client.call_tool("export_backup")
    keys_after.append(sorted(_state(folder)))
    clock.advance(STEP)
    client.answer("record_backup_upload", _uploaded(written))
    keys_after.append(sorted(_state(folder)))

    # The criterion: every write keeps the other two groups.
    groups = ["autoBackup", "lastExportAt", "recentEdits"]
    assert keys_after == [["autoBackup", "lastExportAt"], groups, groups, groups], keys_after

    assert _stamps(folder) == {UPDATE["bookId"]: stamped_at}


# --- AC-9: a restore and an export never write recentEdits --------------------

KEPT = "e1800000-0000-4000-8000-000000000101"  # in both libraries, stamped
OTHER = "e1800000-0000-4000-8000-000000000102"  # in the restored library only
OTHER_TOUCH = "2026-10-20T10:00:00+02:00"
KEPT_STAMP = "2026-10-29T20:00:00+01:00"


def test_ac9_a_restore_and_an_export_never_write_recent_edits_and_the_view_ignores_unknown_stamps(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-9. The data folder holds Kept and Gone, both stamped; the archive
    # holds Kept and Other.
    elsewhere = tmp_path / "elsewhere"
    restored = LibraryBuilder()
    restored.book(id=KEPT, title="Kept", created_at=OLD)
    restored.book(id=OTHER, title="Other", created_at=OTHER_TOUCH)
    restored.write(elsewhere)
    archive = backup_zip(elsewhere, NOON)
    folder = tmp_path / "library"
    current = LibraryBuilder()
    current.book(id=KEPT, title="Kept", created_at=OLD)
    current.book(id=DOOMED, title="Gone", created_at=OLD)
    current.write(folder)
    _write_state(
        folder,
        {
            "lastExportAt": "2026-10-01T09:30:00+02:00",
            "recentEdits": {KEPT: KEPT_STAMP, DOOMED: "2026-10-29T21:00:00+01:00"},
        },
    )
    client = connect_mcp(data_dir=folder)
    stored = (folder / LOCAL_STATE).read_bytes()
    answer = post_restore(client.http, archive)

    # The criterion: Kept's stamp counts and Gone's is ignored by the restored view.
    assert _instants(_home(client)["lastTouched"]) == {
        KEPT: datetime.fromisoformat(KEPT_STAMP),
        OTHER: datetime.fromisoformat(OTHER_TOUCH),
    }

    assert answer.status_code == 200, answer.text
    assert (folder / LOCAL_STATE).read_bytes() == stored
    group = _state(folder)["recentEdits"]
    exported = client.http.get("/api/export", headers=EXPORT_HEADERS)
    assert exported.status_code == 200
    assert _state(folder)["recentEdits"] == group
    assert datetime.fromisoformat(_state(folder)["lastExportAt"]) == NOON


# --- AC-10: missing or damaged stamps give the derived order ------------------

GOOD = "e1800000-0000-4000-8000-000000000201"
BAD = "e1800000-0000-4000-8000-000000000202"
PLAIN = "e1800000-0000-4000-8000-000000000203"
GOOD_STAMP = "2026-10-29T20:00:00+01:00"
DERIVED = {
    GOOD: "2026-10-01T10:00:00+02:00",
    BAD: "2026-10-02T10:00:00+02:00",
    PLAIN: "2026-10-03T10:00:00+02:00",
}


def test_ac10_no_file_no_group_a_damaged_group_a_bad_time_and_an_unknown_id_give_the_derived_order(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    # [P1] AC-10. Three Books touched only by being added, no head.
    folder = tmp_path / "library"
    builder = LibraryBuilder()
    for book, added in DERIVED.items():
        builder.book(id=book, created_at=added)
    builder.write(folder)
    client = connect_mcp(data_dir=folder)
    derived = {book: datetime.fromisoformat(added) for book, added in DERIVED.items()}
    _write_state(
        folder,
        {"recentEdits": {GOOD: GOOD_STAMP, BAD: "yesterday", GONE: "2026-10-29T21:00:00+01:00"}},
    )
    body = _home(client)

    # The criterion: the good stamp still counts beside a bad time and an unknown id.
    assert _instants(body["lastTouched"]) == {**derived, GOOD: datetime.fromisoformat(GOOD_STAMP)}

    assert body["slicePriority"] == [GOOD, PLAIN, BAD]
    derived_order = [PLAIN, BAD, GOOD]
    # No file, and a file with no recentEdits: the derived order, nothing logged.
    for state in (None, {"lastExportAt": "2026-10-01T09:30:00+02:00"}):
        (folder / LOCAL_STATE).unlink(missing_ok=True)
        if state is not None:
            _write_state(folder, state)
        capsys.readouterr()
        body = _home(client)
        assert body["slicePriority"] == derived_order, state
        assert _instants(body["lastTouched"]) == derived, state
        assert _bookvie_lines(capsys.readouterr().err) == [], state
    # A damaged group reads as empty.
    for damaged in ([1, 2], "x", {GOOD: 42}, {GOOD: "2026-10-29T20:00:00"}):
        _write_state(folder, {"recentEdits": damaged})
        assert _home(client)["slicePriority"] == derived_order, damaged


def test_ac10_a_stamp_older_than_the_derived_touch_loses_to_it(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-10 (review follow-up). Plain, first by its derived touch, carries a stamp
    # older than it: the later of the two, the derived touch, still places it.
    folder = tmp_path / "library"
    builder = LibraryBuilder()
    for book, added in DERIVED.items():
        builder.book(id=book, created_at=added)
    builder.write(folder)
    _write_state(folder, {"recentEdits": {PLAIN: "2026-09-15T10:00:00+02:00"}})
    client = connect_mcp(data_dir=folder)
    body = _home(client)

    # The criterion: the older stamp changes nothing.
    assert _instants(body["lastTouched"]) == {
        book: datetime.fromisoformat(added) for book, added in DERIVED.items()
    }

    assert body["slicePriority"] == [PLAIN, BAD, GOOD]


def test_ac6_a_stored_stamp_without_an_offset_loses_to_the_clocks_now(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-6 (review follow-up). Dune's stored stamp has no offset, so it can't be
    # compared as an instant: the writer replaces it with the Clock's now.
    folder = tmp_path / "library"
    _seed(folder)
    _write_state(folder, {"recentEdits": {TARGET: "2026-11-15T08:00:00"}})
    client = connect_mcp(data_dir=folder)
    _ok(post_set_favourite(client.http, TARGET, True))

    # The criterion: the stamp is the Clock's now.
    assert _stamps(folder) == {TARGET: NOON}


def test_ac6_a_stored_stamp_earlier_than_the_clocks_now_is_replaced_by_it(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-1, AC-6 (code review). Dune was stamped on 15 Oct, Sapiens on 20 Oct: a
    # repeat edit of Dune takes the Clock's now, so Dune passes Sapiens again.
    folder = tmp_path / "library"
    _seed(folder)
    earlier, sapiens = "2026-10-15T08:00:00+02:00", "2026-10-20T08:00:00+02:00"
    _write_state(folder, {"recentEdits": {TARGET: earlier, SIDE: sapiens}})
    client = connect_mcp(data_dir=folder)
    assert _home(client)["slicePriority"][2:5] == [RECENT, SIDE, TARGET]
    _ok(post_set_favourite(client.http, TARGET, True))

    # The criterion: Dune's earlier stamp is replaced by the Clock's now; Sapiens keeps its own.
    assert _stamps(folder) == {TARGET: NOON, SIDE: datetime.fromisoformat(sapiens)}

    assert _home(client)["slicePriority"][:3] == [MAIN, UPNEXT, TARGET]


# --- AC-11: intents that took no Clock stamp with --fake-today's noon ---------

FAKE_TODAY = "2026-11-03"
FAKE_NOON = datetime(2026, 11, 3, 12, tzinfo=MADRID)
# One Book per call, so each call's stamp is read on its own.
FAKE_DAY_BOOKS = [f"e1800000-0000-4000-8000-0000000003{n:02d}" for n in range(1, 14)]
(U1, S1, S2, P1, C1, F1, N1, N2, U2, S3, S4, P2, N3) = FAKE_DAY_BOOKS
NOTES = {N1: "c1800000-0000-4000-8000-000000000301", N2: "c1800000-0000-4000-8000-000000000302"}
NOTES[N3] = "c1800000-0000-4000-8000-000000000303"


def _seed_fake_day(folder: Path) -> None:
    builder = LibraryBuilder()
    for book in FAKE_DAY_BOOKS:
        builder.book(id=book, created_at=OLD)
    for book in (P1, P2):
        builder.reading(
            book,
            start_date="2026-09-01",
            current_page=20,
            paused_at="2026-09-20",
            purpose=OLD_PURPOSE,
            last_progress_update=OLD,
        )
    for book, note in NOTES.items():
        builder.card_note(book, id=note, text=NOTE_TEXT, page_start=12, created_at=OLD)
    builder.side_read(S2).side_read(S4)
    builder.write(folder)


def test_ac11_intents_that_took_no_clock_stamp_with_the_fake_todays_noon(tmp_path: Path) -> None:
    # [P1] AC-11. A real `bookvie --fake-today 2026-11-03` process, each Clock-less
    # intent once through its route and, where one exists, its tool.
    folder = tmp_path / "library"
    _seed_fake_day(folder)
    with running_bookvie(folder, flags=("--fake-today", FAKE_TODAY)) as client:
        answers = [
            post_intent(client.http, SET_UP_NEXT, {"bookId": U1}, None),
            post_intent(client.http, MARK_SIDE_READ, {"bookId": S1}, None),
            post_intent(client.http, UNMARK_SIDE_READ, {"bookId": S2}, None),
            post_intent(client.http, EDIT_PURPOSE, {"bookId": P1, "purpose": "New"}, None),
            post_set_spine_color(client.http, C1, "#5B7590"),
            post_set_favourite(client.http, F1, True),
            post_intent(
                client.http,
                EDIT_CARD_NOTE,
                {"bookId": N1, "cardNoteId": NOTES[N1], "text": "Changed", "page": "12"},
                None,
            ),
            post_intent(
                client.http, DELETE_CARD_NOTE, {"bookId": N2, "cardNoteId": NOTES[N2]}, None
            ),
            client.call_tool("set_up_next", {"bookId": U2}),
            client.call_tool("mark_side_read", {"bookId": S3}),
            client.call_tool("unmark_side_read", {"bookId": S4}),
            client.call_tool("edit_purpose", {"bookId": P2, "purpose": "New"}),
            client.call_tool(
                "edit_card_note",
                {"bookId": N3, "cardNoteId": NOTES[N3], "text": "Changed", "page": "12"},
            ),
        ]

        # The criterion: every one is stamped with the fake day's noon.
        assert _stamps(folder) == dict.fromkeys(FAKE_DAY_BOOKS, FAKE_NOON)

        for answer in answers:
            _ok(answer)


# --- AC-14: commit takes touch and clock as keyword-only arguments ------------


def test_ac14_commit_takes_the_acted_on_book_and_the_clock_as_keyword_only_arguments() -> None:
    # [P2] AC-14. AR82: commit(store, change, new_files, *, touch, clock). The gate's
    # test_contract.py:83 probe route passes touch=None and the app's Clock.
    parameters = inspect.signature(commit).parameters

    # The criterion: touch and clock are required keyword-only arguments.
    assert {
        name: (parameter.kind, parameter.default is inspect.Parameter.empty)
        for name, parameter in parameters.items()
        if name in {"touch", "clock"}
    } == {
        "touch": (inspect.Parameter.KEYWORD_ONLY, True),
        "clock": (inspect.Parameter.KEYWORD_ONLY, True),
    }

    assert list(parameters)[:3] == ["store", "change", "new_files"]
