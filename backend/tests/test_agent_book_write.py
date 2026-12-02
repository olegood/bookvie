"""Story 12.4: an agent adds and edits a Book through ``add_book`` and ``edit_book`` (AD-21).

Both take their intent's JSON body as arguments (plus Story 12.5's optional
``coverUrl``, tested in ``test_agent_cover_url.py``), and answer
exactly as ``POST /api/intents/add-book`` and ``/edit-book`` answer: the same
stored ``library.json`` and the same result or AD-9 error. ``edit_book`` is a
whole edit: its schema requires every form key, and a call that leaves one out
is refused naming the missing keys, where the route would clear those fields.
Each description is the text Story 12.4 quotes, character for character.

The seed, the twin apps and the case shape are Story 12.3's, in
``test_agent_write.py``. Every test runs with ``HOME`` set to a temporary
folder (``conftest.py``).
"""

import json
import shutil
from collections.abc import Callable
from datetime import date, timedelta
from pathlib import Path
from typing import Any

import pytest

from bookvie.domain.finished_on import (
    FINISH_DATE_REMOVED_MESSAGE,
    finished_after_current_start_message,
    finished_before_earlier_finish_message,
    finished_before_start_message,
)
from bookvie.intents import AddBookIntent, EditBookIntent
from tests import test_agent_write
from tests.agent_client import (
    AGENT_TOOL_NAMES,
    BOOK_TOOL_NAMES,
    DESCRIPTIONS,
    McpClient,
    error_of,
    text_of,
)
from tests.builder import LibraryBuilder
from tests.helpers import (
    DUNE_ISBN13,
    TODAY,
    assert_invariants,
    library_bytes,
    stored_book,
    temp_files,
)
from tests.test_agent_write import (
    DUNE_SPINE_COLOR,
    DUNE_SUBTITLE,
    FINISHED,
    GONE,
    MAIN,
    MAIN_PAGES,
    PAUSED,
    PAUSED_PAGES,
    SIDE1,
    SIDE2,
    UNREAD,
    Case,
    _assert_a_broken_handler_breaks_tool_and_route_alike,
    _route_answer,
    _seed,
    _tool_answer,
    _twins,
    running_bookvie,
)

# Story 12.3's fixture: intents mint ids from a counter, so the twins mint the same ones.
same_ids = test_agent_write.same_ids

# The book form's keys, in form order: every one optional on add_book, required on edit_book.
FORM_KEYS = [
    "title",
    "subtitle",
    "pages",
    "authors",
    "edition",
    "language",
    "publisher",
    "type",
    "isbn",
    "year",
    "finishedOn",
    "tags",
    "spineColor",
]

# A new Book, as an agent sends it: the required fields, Tags and an ISBN.
ADD = {
    "title": "The Dispossessed",
    "pages": "387",
    "authors": "Ursula K. Le Guin",
    "language": "English",
    "publisher": "Harper",
    "type": "paperback",
    "isbn": "9780061054884",
    "tags": "sci-fi, anarchism",
}
# Every form field that can fail, failing (add-book and edit-book refuse each one).
BAD_FIELDS = {
    "title": "  ",
    "pages": "0",
    "authors": " ; ",
    "edition": "0",
    "language": "",
    "publisher": "",
    "type": "kindle",
    "isbn": "123",
    "year": "20",
    "finishedOn": "2099-01-01",
    "spineColor": "red",
}
BAD_FIELD_ORDER = tuple(key for key in FORM_KEYS if key in BAD_FIELDS)
# Dune as a duplicate: its ISBN, title and author.
DUNE_AGAIN = {"title": "Dune", "authors": "Frank Herbert", "isbn": DUNE_ISBN13}

# The seeded Books' Edit book forms, every key prefilled as the panel and get_book give them.
FINISHED_FORM = {
    "bookId": FINISHED,
    "title": "Dune",
    "subtitle": DUNE_SUBTITLE,
    "pages": "412",
    "authors": "Frank Herbert",
    "edition": "1",
    "language": "English",
    "publisher": "Publisher",
    "type": "paperback",
    "isbn": DUNE_ISBN13,
    "year": "1965",
    "finishedOn": "2026-04-10",
    "tags": "sci-fi, classic",
    "spineColor": DUNE_SPINE_COLOR,
}
PAUSED_FORM = {
    "bookId": PAUSED,
    "title": "Refactoring",
    "subtitle": "",
    "pages": str(PAUSED_PAGES),
    "authors": "Author 3",
    "edition": "1",
    "language": "English",
    "publisher": "Publisher",
    "type": "paperback",
    "isbn": "",
    "year": "",
    "finishedOn": "",
    "tags": "",
    "spineColor": "",
}
UNREAD_FORM = {
    **PAUSED_FORM,
    "bookId": UNREAD,
    "title": "Neuromancer",
    "pages": "271",
    "authors": "Author 5",
}
# The Main book (at page 120, a Card note at 162) and a Side read with no Readings.
MAIN_FORM = {
    **PAUSED_FORM,
    "bookId": MAIN,
    "title": "Designing Data-Intensive Applications",
    "pages": str(MAIN_PAGES),
    "authors": "Author 1",
}
SIDE1_FORM = {
    **PAUSED_FORM,
    "bookId": SIDE1,
    "title": "The Pragmatic Programmer",
    "pages": "352",
    "authors": "Author 6",
}
EDIT = {**PAUSED_FORM, "publisher": "Addison-Wesley", "tags": "craft"}
# A success input for each tool (the unexpected-failure leaf breaks its handler).
BOOK_SUCCESSES = {"add_book": ADD, "edit_book": EDIT}
SIDE1_FINISHED_ON = "2026-02-14"
# The day after the twins' FakeClock(TODAY): the first date the future check refuses.
AFTER_TODAY = (TODAY + timedelta(days=1)).isoformat()
COVER_URL = "https://covers.example/dispossessed.jpg"

BOOK_CASES: list[Case] = [
    # add_book
    Case("add_book", "success", ADD, "ok"),
    Case("add_book", "success-back-filled", {**ADD, "finishedOn": "2026-10-01"}, "ok"),
    Case("add_book", "every-field-invalid", BAD_FIELDS, "invalid_fields", BAD_FIELD_ORDER),
    Case("add_book", "duplicate-book", {**ADD, **DUNE_AGAIN}, "duplicate_book"),
    Case("add_book", "success-confirm-duplicate", {**ADD, **DUNE_AGAIN, "confirmDuplicate": True}, "ok"),
    Case("add_book", "wrong-type", {**ADD, "pages": 387}, "invalid_fields", ("intent",)),
    Case("add_book", "fault-at-write", ADD, "couldnt_save", fault="write"),
    # edit_book: every key sent, as the tool requires.
    Case("edit_book", "success", EDIT, "ok"),
    Case("edit_book", "success-back-filled", {**UNREAD_FORM, "finishedOn": "2026-01-15"}, "ok"),
    Case("edit_book", "unchanged-writes-nothing", FINISHED_FORM, "unchanged"),
    # The same unchanged edit writes nothing (Story 18.2): the fault at write is never reached.
    Case("edit_book", "unchanged-fault-at-write", FINISHED_FORM, "unchanged", fault="write"),
    Case("edit_book", "every-field-invalid", {**PAUSED_FORM, **BAD_FIELDS}, "invalid_fields", BAD_FIELD_ORDER),
    Case("edit_book", "pages-below-current-page", {**PAUSED_FORM, "pages": "150"}, "pages_below_current_page", ("pages",)),
    Case("edit_book", "duplicate-book", {**PAUSED_FORM, "title": "Dune", "authors": "Frank Herbert"}, "duplicate_book"),
    Case("edit_book", "success-confirm-duplicate", {**PAUSED_FORM, "title": "Dune", "authors": "Frank Herbert", "confirmDuplicate": True}, "ok"),
    Case("edit_book", "book-not-found", {**FINISHED_FORM, "bookId": GONE}, "book_not_found"),
    Case("edit_book", "wrong-type", {**PAUSED_FORM, "pages": PAUSED_PAGES}, "invalid_fields", ("intent",)),
    Case("edit_book", "fault-at-write", EDIT, "couldnt_save", fault="write"),
    # A whole edit without removeCover keeps the cover; removeCover clears it, file and all.
    Case("edit_book", "keeps-cover", UNREAD_FORM, "unchanged", cover=True),
    Case("edit_book", "remove-cover", {**UNREAD_FORM, "removeCover": True}, "ok", cover=True),
    # Green-phase follow-ups (Story 12.4 automation).
    # Pages above the Main book's current page (120) but below its Card note (162).
    Case("edit_book", "pages-below-card-note", {**MAIN_FORM, "pages": "150"}, "pages_below_card_note", ("pages",)),
    # A null for a form key: refused on intent by tool and route alike (the form sends strings).
    Case("add_book", "null-title", {**ADD, "title": None}, "invalid_fields", ("intent",)),
    Case("edit_book", "null-title", {**EDIT, "title": None}, "invalid_fields", ("intent",)),
    # A finish date on a Side read with no Readings back-fills it and takes it off the Side reads.
    Case("edit_book", "success-back-fills-a-side-read", {**SIDE1_FORM, "finishedOn": SIDE1_FINISHED_ON}, "ok"),
    # spec-edit-book-says-finish-date-not-after-today (automation) and
    # spec-edit-book-says-any-finish-date-not-after-today: the three refusals the description
    # names, through the tool as through the route. A finished Book's finishedOn emptied; a
    # changed finishedOn after today; and a back-fill after today on an unread Book.
    Case("edit_book", "finished-on-emptied", {**FINISHED_FORM, "finishedOn": ""}, "invalid_fields", ("finishedOn",)),
    Case("edit_book", "finished-on-moved-after-today", {**FINISHED_FORM, "finishedOn": AFTER_TODAY}, "invalid_fields", ("finishedOn",)),
    Case("edit_book", "back-fill-after-today", {**UNREAD_FORM, "finishedOn": AFTER_TODAY}, "invalid_fields", ("finishedOn",)),
    # spec-edit-book-says-any-finish-date-not-after-today (automation): "A finishedOn you set
    # ... can't be after today" holds for the other two states its Problem names, a paused
    # Book and a Side read, refused through the tool as through the route. The future check
    # answers first; on the paused Book the current Reading's start would refuse it too.
    Case("edit_book", "back-fill-after-today-on-a-paused-book", {**PAUSED_FORM, "finishedOn": AFTER_TODAY}, "invalid_fields", ("finishedOn",)),
    Case("edit_book", "back-fill-after-today-on-a-side-read", {**SIDE1_FORM, "finishedOn": AFTER_TODAY}, "invalid_fields", ("finishedOn",)),
    # spec-book-tools-name-every-finish-date-rule: add_book's "finishedOn (YYYY-MM-DD, not
    # after today)", refused on finishedOn alone through the tool as through the route.
    Case("add_book", "finished-on-after-today", {**ADD, "finishedOn": AFTER_TODAY}, "invalid_fields", ("finishedOn",)),
    # (automation) The boundary of "not after today": today itself is stored, as through the route.
    Case("add_book", "success-finished-today", {**ADD, "finishedOn": TODAY.isoformat()}, "ok"),
    # TR8's other commit steps: the temp file's fsync and the rename.
    *(Case(tool, f"fault-at-{fault}", arguments, "couldnt_save", fault=fault) for fault in ("fsync", "replace") for tool, arguments in BOOK_SUCCESSES.items()),
]  # fmt: skip


def _without_cover_url(schema: dict[str, Any]) -> dict[str, Any]:
    """``schema`` without Story 12.5's tool-only ``coverUrl`` property."""
    properties = {key: value for key, value in schema["properties"].items() if key != "coverUrl"}
    return {**schema, "properties": properties}


def test_add_book_advertises_the_add_book_intent_models_schema_and_the_storys_description(
    mcp_client: McpClient,
) -> None:
    # [P0] AC-1. The add-book intent model's schema by alias, every key optional, plus Story
    # 12.5's optional coverUrl (tool-only, so not the model's).
    from bookvie.agent import input_schema

    tools = mcp_client.list_tools()
    listed = {tool["name"]: tool for tool in tools}
    schema = listed.get("add_book", {}).get("inputSchema", {})
    assert _without_cover_url(schema) == input_schema(AddBookIntent)

    assert schema["type"] == "object" and schema["additionalProperties"] is False, schema
    assert list(schema["properties"]) == [*FORM_KEYS, "confirmDuplicate", "coverUrl"], schema
    assert schema["properties"]["coverUrl"]["type"] == "string"
    assert schema.get("required", []) == [], schema
    for key in FORM_KEYS:
        assert schema["properties"][key]["type"] == "string", (key, schema["properties"][key])
    assert schema["properties"]["confirmDuplicate"]["type"] == "boolean"
    assert listed["add_book"]["description"] == DESCRIPTIONS["add_book"]
    # The cumulative list: 12.1's to 12.3's tools, add_book and edit_book, then 12.6's export_backup.
    names = [tool["name"] for tool in tools]
    assert names == AGENT_TOOL_NAMES


def test_edit_book_requires_every_form_key_and_advertises_the_storys_description(
    mcp_client: McpClient,
) -> None:
    # [P0] AC-2. A whole edit: every form key and bookId required; removeCover and
    # confirmDuplicate optional.
    from bookvie.agent import input_schema

    listed = {tool["name"]: tool for tool in mcp_client.list_tools()}
    schema = listed.get("edit_book", {}).get("inputSchema", {})
    assert sorted(schema.get("required", [])) == sorted([*FORM_KEYS, "bookId"])

    # Otherwise the edit-book intent model's schema by alias (its name and docstring aside).
    def rest(advertised: dict[str, Any]) -> dict[str, Any]:
        return {
            key: value
            for key, value in advertised.items()
            if key not in ("required", "title", "description")
        }

    assert rest(_without_cover_url(schema)) == rest(input_schema(EditBookIntent))
    assert schema["type"] == "object" and schema["additionalProperties"] is False, schema
    assert set(schema["properties"]) == {
        *FORM_KEYS,
        "bookId",
        "removeCover",
        "confirmDuplicate",
        "coverUrl",
    }
    assert schema["properties"]["coverUrl"]["type"] == "string"
    for key in [*FORM_KEYS, "bookId"]:
        assert schema["properties"][key]["type"] == "string", (key, schema["properties"][key])
    assert listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]


@pytest.mark.parametrize("case", BOOK_CASES, ids=lambda case: case.id)
def test_add_book_and_edit_book_store_and_answer_exactly_as_their_intent_routes(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    same_ids: Callable[[], None],
    case: Case,
) -> None:
    # [P0] AC-3. One input, two identical libraries: through the tool on one, the route on the other.
    tool_side, route_side = _twins(connect_mcp, tmp_path, case)
    before = library_bytes(tool_side.data_dir)

    same_ids()
    route = _route_answer(route_side, case.tool, case.arguments)
    same_ids()
    tool = _tool_answer(tool_side, case.tool, case.arguments)
    assert tool == route, case.id
    assert library_bytes(tool_side.data_dir) == library_bytes(route_side.data_dir), case.id

    # The case reaches the branch it names (on the route, which is the reference).
    kind, answer = route
    if case.expect in ("ok", "unchanged"):
        assert kind == "ok" and answer["ok"] is True, (case.id, answer)
        assert_invariants(tool_side.data_dir)
        changed = library_bytes(tool_side.data_dir) != before
        assert changed is (case.expect == "ok"), case.id
    else:
        assert kind == "error" and answer["code"] == case.expect, (case.id, answer)
        assert [f["field"] for f in answer.get("fields", [])] == list(case.fields), answer
        if case.expect == "duplicate_book":
            assert [match["title"] for match in answer["duplicates"]] == ["Dune"], answer
        # A refusal or a fault changes nothing and leaves no temporary file (TR8).
        assert library_bytes(tool_side.data_dir) == before, case.id
        assert temp_files(tool_side.data_dir) == [], case.id
    if case.tool == "add_book" and kind == "ok":
        # The new Book's id, which get_book and every other tool take next.
        assert set(answer["ids"]) == {"bookId"}, answer
        assert (
            stored_book(tool_side.data_dir, answer["ids"]["bookId"])["title"]
            == case.arguments["title"]
        )
    elif kind == "ok":
        assert "ids" not in answer, answer


def test_a_partial_edit_book_is_refused_naming_the_missing_keys_and_changes_nothing(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-4. The route would clear every field left out; the tool refuses the call.
    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)

    answer = client.call_tool("edit_book", {"bookId": FINISHED, "title": "Dune Messiah"})
    refused = error_of(answer)
    missing = sorted(key for key in FORM_KEYS if key != "title")
    named = sorted(field["field"] for field in refused.get("fields", []))
    assert (answer.get("isError"), named) == (True, missing), refused

    assert refused["code"] == "invalid_fields" and refused["kind"] == "refusal", refused
    assert library_bytes(folder) == before
    book = stored_book(folder, FINISHED)
    assert book["title"] == "Dune"
    assert book["subtitle"] == DUNE_SUBTITLE
    assert book["isbn"] == DUNE_ISBN13
    assert book["tags"] == ["sci-fi", "classic"]
    assert book["spineColorUser"] == DUNE_SPINE_COLOR


def test_a_partial_edit_book_names_each_missing_key_in_schema_order_with_pydantics_message(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-4. The refusal's fields, in the advertised schema's order: bookId too when it's missing.
    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)

    refused = error_of(client.call_tool("edit_book", {"title": "Dune Messiah"}))
    assert refused["code"] == "invalid_fields", refused
    assert refused["fields"] == [
        {"field": key, "message": "Field required"} for key in FORM_KEYS if key != "title"
    ] + [{"field": "bookId", "message": "Field required"}]
    assert library_bytes(folder) == before


# --- Green-phase follow-ups (Story 12.4 automation) -----------------------------

# The keys edit_book requires, in the advertised schema's order (the form, then bookId).
EDIT_REQUIRED = [*FORM_KEYS, "bookId"]
ALL_BUT_SPINE_COLOR = {key: value for key, value in FINISHED_FORM.items() if key != "spineColor"}


@pytest.mark.parametrize(
    ("arguments", "missing"),
    [
        pytest.param({"bookId": FINISHED}, FORM_KEYS, id="book-id-alone"),
        pytest.param({}, EDIT_REQUIRED, id="empty"),
        pytest.param(ALL_BUT_SPINE_COLOR, ["spineColor"], id="all-but-spine-color"),
        # A coverUrl next to the missing keys: the missing-key refusal comes first, so nothing
        # is downloaded.
        pytest.param(
            {"bookId": FINISHED, "title": "Dune", "coverUrl": COVER_URL},
            [key for key in FORM_KEYS if key != "title"],
            id="missing-keys-and-cover-url",
        ),
    ],
)
def test_each_partial_edit_book_is_refused_naming_exactly_its_missing_keys(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    arguments: dict[str, Any],
    missing: list[str],
) -> None:
    # [P1] AC-4. One key short of a whole edit is as refused as one key sent.
    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)

    refused = error_of(client.call_tool("edit_book", arguments))
    assert refused["code"] == "invalid_fields", refused
    assert refused["fields"] == [{"field": key, "message": "Field required"} for key in missing]
    assert library_bytes(folder) == before
    assert temp_files(folder) == []
    assert stored_book(folder, FINISHED)["spineColorUser"] == DUNE_SPINE_COLOR


def test_book_tools_called_without_arguments_are_refused_as_an_empty_intent(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P2] AC-3, AC-4. MCP lets a client leave `arguments` out; the tool gets `{}`.
    tool_side, route_side = _twins(
        connect_mcp, tmp_path, Case("add_book", "no-arguments", {}, "invalid_fields")
    )
    before = library_bytes(tool_side.data_dir)
    tool_side.ensure_initialized()

    # add_book: every form key is optional, so `{}` reaches the handler, as an empty form does.
    body = tool_side.rpc("tools/call", {"name": "add_book"})
    assert "error" not in body, body
    assert ("error", error_of(body["result"])) == _route_answer(route_side, "add_book", {})
    named = [field["field"] for field in error_of(body["result"])["fields"]]
    assert {"title", "pages", "authors", "language", "publisher", "type"} <= set(named), named

    # edit_book: every required key is missing, bookId too.
    body = tool_side.rpc("tools/call", {"name": "edit_book"})
    assert "error" not in body, body
    assert [field["field"] for field in error_of(body["result"])["fields"]] == EDIT_REQUIRED
    assert library_bytes(tool_side.data_dir) == before


@pytest.mark.parametrize("tool", BOOK_TOOL_NAMES)
def test_an_unexpected_failure_in_a_book_tools_handler_is_couldnt_save_as_the_routes_500(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
    tool: str,
) -> None:
    # [P2] AC-3. add_book and edit_book call the routes' handlers; one that breaks breaks both alike.
    _assert_a_broken_handler_breaks_tool_and_route_alike(
        connect_mcp, tmp_path, monkeypatch, caplog, tool, BOOK_SUCCESSES[tool]
    )


def test_a_finish_date_on_a_side_read_with_no_readings_takes_it_off_the_side_reads(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P2] AC-3. The case table proves tool and route store the same bytes; this pins what.
    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    client = connect_mcp(data_dir=folder)

    answer = client.call_tool("edit_book", {**SIDE1_FORM, "finishedOn": SIDE1_FINISHED_ON})
    assert answer["structuredContent"] == {"ok": True}, text_of(answer)
    stored = json.loads(library_bytes(folder))
    assert stored["sideReadBookIds"] == [SIDE2]
    (reading,) = stored_book(folder, SIDE1)["readings"]
    assert reading["finishDate"] == SIDE1_FINISHED_ON, reading


def test_find_book_then_get_book_then_edit_book_changes_only_what_was_asked(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-2, AC-3. The description's flow, from a title: find_book, get_book, edit_book.
    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    client = connect_mcp(data_dir=folder)
    before = stored_book(folder, FINISHED)

    found = client.call_tool("find_book", {"query": "Dune"})["structuredContent"]["books"]
    (book_id,) = [book["id"] for book in found if book["title"] == "Dune"]
    form = client.call_tool("get_book", {"bookId": book_id})["structuredContent"]["editForm"]
    answer = client.call_tool("edit_book", {**form, "bookId": book_id, "publisher": "Ace"})
    assert answer["structuredContent"] == {"ok": True}, text_of(answer)

    after = stored_book(folder, FINISHED)
    changed = sorted(
        key for key in before.keys() | after.keys() if before.get(key) != after.get(key)
    )
    assert changed == ["publisher"], (before, after)
    assert after["publisher"] == "Ace"
    assert_invariants(folder)


def test_a_real_bookvie_process_advertises_both_book_tools_and_commits_an_add(
    tmp_path: Path,
) -> None:
    # [P1] AC-1, AC-2. The leaves above use TestClient; this one is the process Claude Code reaches.
    from bookvie.agent import TOOLS, advertised_schema

    folder = tmp_path / "library"
    _seed(folder, side_reads=2)
    with running_bookvie(folder) as client:
        listed = {tool["name"]: tool for tool in client.list_tools()}
        assert list(listed) == AGENT_TOOL_NAMES
        for tool in TOOLS:
            if tool.name in BOOK_TOOL_NAMES:
                assert listed[tool.name]["inputSchema"] == advertised_schema(tool), tool.name
        assert listed["add_book"]["inputSchema"].get("required", []) == []
        assert listed["edit_book"]["inputSchema"]["required"] == EDIT_REQUIRED
        answer = client.call_tool("add_book", ADD)
    book_id = answer["structuredContent"]["ids"]["bookId"]
    book = stored_book(folder, book_id)
    assert (book["title"], book["isbn"], book["tags"]) == (
        ADD["title"],
        ADD["isbn"],
        ["sci-fi", "anarchism"],
    )


# --- spec-book-tools-name-every-finish-date-rule ---------------------------------

READ_AGAIN_FINISHED_ON = "2026-04-10"


@pytest.mark.parametrize("later", ["active", "paused", "side"])
def test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, later: str
) -> None:
    # [P1] edit_book's description: finishedOn "can't be emptied once the Book has been
    # finished, even during a later Reading". A finished Reading, then a later one that is
    # the Main book's, paused, or a Side read (automation): emptying finishedOn is refused
    # through the tool as through the route, and nothing changes.
    builder = LibraryBuilder()
    dune = builder.book(title="Dune", pages=412, authors=["Frank Herbert"])
    builder.reading(
        dune,
        start_date="2026-03-01",
        finish_date=READ_AGAIN_FINISHED_ON,
        finished_pages=412,
        current_page=412,
    )
    if later == "active":
        builder.reading(dune, start_date="2026-10-01", current_page=40)
        builder.main(dune)
    elif later == "side":
        builder.reading(dune, start_date="2026-10-01", current_page=40)
        builder.side_read(dune)
    else:
        builder.reading(dune, start_date="2026-10-01", current_page=40, paused_at="2026-10-20")
    tool_dir, route_dir = tmp_path / "tool", tmp_path / "route"
    builder.write(tool_dir)
    shutil.copytree(tool_dir, route_dir)
    tool_side = connect_mcp(data_dir=tool_dir)
    route_side = connect_mcp(data_dir=route_dir)
    before = library_bytes(tool_dir)
    form = {
        **PAUSED_FORM,
        "bookId": dune,
        "title": "Dune",
        "pages": "412",
        "authors": "Frank Herbert",
        "finishedOn": "",
    }

    route = _route_answer(route_side, "edit_book", form)
    assert route == (
        "error",
        {
            **route[1],
            "code": "invalid_fields",
            "fields": [{"field": "finishedOn", "message": FINISH_DATE_REMOVED_MESSAGE}],
        },
    ), route
    assert _tool_answer(tool_side, "edit_book", form) == route
    assert library_bytes(tool_dir) == before
    assert library_bytes(route_dir) == before
    assert temp_files(tool_dir) == []
    # The same form with the prefilled finish date kept is a whole edit that changes nothing.
    kept = {**form, "finishedOn": READ_AGAIN_FINISHED_ON}
    assert _tool_answer(tool_side, "edit_book", kept) == ("ok", {"ok": True})
    assert library_bytes(tool_dir) == before


# --- spec-edit-book-names-its-reading-date-finish-rules ----------------------------


def _seed_reading_date_rule(builder: LibraryBuilder, rule: str) -> tuple[str, str]:
    """Dune for one finish-date rule; returns its id and the form's prefilled finishedOn."""
    dune = builder.book(title="Dune", pages=412, authors=["Frank Herbert"])
    finished = {"finished_pages": 412, "current_page": 412}
    if rule == "latest-before-an-earlier-finish":
        # The latest finish is a back-fill with no start, so only the earlier finish bounds it.
        builder.reading(dune, start_date="2019-08-01", finish_date="2019-08-14", **finished)
        builder.reading(dune, start_date=None, finish_date="2025-06-01", **finished)
        return dune, "2025-06-01"
    if rule == "back-fill-after-the-current-start-on-a-paused-book":
        builder.reading(dune, start_date="2026-10-01", current_page=40, paused_at="2026-10-20")
        return dune, ""
    builder.reading(dune, start_date="2026-03-01", finish_date=READ_AGAIN_FINISHED_ON, **finished)
    if rule == "latest-moved-after-the-current-start":
        builder.reading(dune, start_date="2026-10-01", current_page=40)
        builder.main(dune)
    return dune, READ_AGAIN_FINISHED_ON


@pytest.mark.parametrize(
    ("rule", "finished_on", "message"),
    [
        ("before-its-readings-start", "2026-02-28", finished_before_start_message(date(2026, 3, 1))),
        ("latest-before-an-earlier-finish", "2019-08-10", finished_before_earlier_finish_message(date(2019, 8, 14))),
        ("latest-moved-after-the-current-start", "2026-10-02", finished_after_current_start_message(date(2026, 10, 1))),
        ("back-fill-after-the-current-start-on-a-paused-book", "2026-10-05", finished_after_current_start_message(date(2026, 10, 1))),
    ],
)  # fmt: skip
def test_edit_book_refuses_a_finished_on_against_another_readings_date_as_its_route_does(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, rule: str, finished_on: str, message: str
) -> None:
    # [P1] edit_book's description: a finishedOn "can't be ... before the start of the
    # Reading it finishes, before an earlier Reading's finish, or after the current
    # Reading's start". Each rule is refused on finishedOn alone through the tool as
    # through the route, and nothing changes. Dates are before helpers.TODAY, so
    # after-today never answers first.
    builder = LibraryBuilder()
    dune, prefilled = _seed_reading_date_rule(builder, rule)
    tool_dir, route_dir = tmp_path / "tool", tmp_path / "route"
    builder.write(tool_dir)
    shutil.copytree(tool_dir, route_dir)
    tool_side = connect_mcp(data_dir=tool_dir)
    route_side = connect_mcp(data_dir=route_dir)
    before = library_bytes(tool_dir)
    form = {
        **PAUSED_FORM,
        "bookId": dune,
        "title": "Dune",
        "pages": "412",
        "authors": "Frank Herbert",
        "finishedOn": finished_on,
    }

    route = _route_answer(route_side, "edit_book", form)
    assert route == (
        "error",
        {
            **route[1],
            "code": "invalid_fields",
            "fields": [{"field": "finishedOn", "message": message}],
        },
    ), route
    assert _tool_answer(tool_side, "edit_book", form) == route
    assert library_bytes(tool_dir) == before
    assert library_bytes(route_dir) == before
    assert temp_files(tool_dir) == []
    # The same form with the prefilled finish date kept is a whole edit that changes nothing.
    kept = {**form, "finishedOn": prefilled}
    assert _tool_answer(tool_side, "edit_book", kept) == ("ok", {"ok": True})
    assert library_bytes(tool_dir) == before


@pytest.mark.parametrize(
    ("rule", "finished_on"),
    [
        # "before the start of the Reading it finishes": a back-fill finishes a new Reading with
        # no start, so a date before the paused Reading's start is stored (code review, 2026-12-02).
        ("back-fill-after-the-current-start-on-a-paused-book", "2026-09-15"),
        # The boundaries: "before" and "after" are strict, so each named date itself is stored.
        ("back-fill-after-the-current-start-on-a-paused-book", "2026-10-01"),
        ("latest-before-an-earlier-finish", "2019-08-14"),
        ("latest-moved-after-the-current-start", "2026-10-01"),
    ],
    ids=["back-fill-before-the-current-start", "back-fill-on-the-current-start-day", "latest-on-the-earlier-finish-day", "latest-on-the-current-start-day"],
)  # fmt: skip
def test_edit_book_stores_a_finished_on_the_reading_date_rules_allow_as_its_route_does(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    same_ids: Callable[[], None],
    rule: str,
    finished_on: str,
) -> None:
    # [P2] (automation) The dates edit_book's finish-date sentence doesn't rule out are stored
    # through the tool exactly as through the route: same answer, same library bytes.
    builder = LibraryBuilder()
    dune, _ = _seed_reading_date_rule(builder, rule)
    tool_dir, route_dir = tmp_path / "tool", tmp_path / "route"
    builder.write(tool_dir)
    shutil.copytree(tool_dir, route_dir)
    tool_side = connect_mcp(data_dir=tool_dir)
    route_side = connect_mcp(data_dir=route_dir)
    before = library_bytes(tool_dir)
    form = {
        **PAUSED_FORM,
        "bookId": dune,
        "title": "Dune",
        "pages": "412",
        "authors": "Frank Herbert",
        "finishedOn": finished_on,
    }

    same_ids()
    route = _route_answer(route_side, "edit_book", form)
    assert route == ("ok", {"ok": True}), route
    same_ids()
    assert _tool_answer(tool_side, "edit_book", form) == route
    assert library_bytes(tool_dir) == library_bytes(route_dir)
    assert library_bytes(tool_dir) != before
    assert_invariants(tool_dir)
    finishes = [reading["finishDate"] for reading in stored_book(tool_dir, dune)["readings"]]
    assert finished_on in finishes, finishes
