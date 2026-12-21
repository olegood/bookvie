"""Story 20.1 Finished spines step back: the facts the look reads (API, ATDD).

The criteria the server decides (AR101, AR108; numbered in the order of
epics.md, Story 20.1). ``lib/finishedLook``, AC-4, is a unit leaf
(``frontend/src/lib/finishedLook.test.ts``); the tokens, the fade, the re-ink and the
finish moment, AC-5 to AC-16, are read in the browser
(``frontend/e2e/finished-spines.spec.ts``, ``finished-segments.spec.ts`` and
``finish-moment-fade.spec.ts``).

- AC-1: ``mainBook`` gains ``finished``, ``upNext`` gains ``finished`` and ``percent``,
  every ``SequenceBook`` gains ``percent``, the ``book`` view a top-level ``percent``
  and every ``StatsFinish`` the Book's current Reading's ``percent``; all required.
- AC-2: they are views only: ``schema.d.ts`` declares them, and nothing stored changes.
- AC-3: ``get_stats``'s new description, and the four read tools answer the new fields
  as the views carry them (AR108).
- AC-17: the existing tests the Epic 20 gate names for Story 20.1 changed as it says.

One library holds every case: a finished Book re-read as the Main book at p.40 of
330 (12%), finished in 2025, a finished Book in Up next not started again, a
never-read Book, and a paused Book, all four in one sequence. Up next holds one
Book, so a second library puts the never-read Book there instead.
"""

import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

from bookvie.domain.model import SCHEMA_VERSION
from bookvie.http.app import create_app
from bookvie.store import Store, migrations, serialize
from tests.agent_client import (
    _DESCRIPTION,
    AGENT_TOOL_NAMES,
    DESCRIPTIONS,
    LIST_SEQUENCES,
    McpClient,
    _epic,
    _story_at,
    story_descriptions,
    structured_of,
)
from tests.builder import LibraryBuilder
from tests.helpers import STORED_BOOK_KEYS, api_client, library_bytes, schema_block
from tests.test_stats_finishes import FINISH_KEYS

LEFT_HAND = "f2000000-0000-4000-8000-000000000001"  # finished in 2025, re-read: Main at p.40 of 330
DUNE = "f2000000-0000-4000-8000-000000000002"  # finished in April, Up next, not started again
PIRANESI = "f2000000-0000-4000-8000-000000000003"  # never read
KINDRED = "f2000000-0000-4000-8000-000000000004"  # paused at p.90 of 264, never finished
SHELF = "5e200000-0000-4000-8000-000000000001"

# floor(currentPage × 100 ÷ pages) of each Book's current Reading; None without one.
PERCENTS: dict[str, int | None] = {LEFT_HAND: 12, DUNE: None, PIRANESI: None, KINDRED: 34}
FINISHED = {LEFT_HAND: True, DUNE: True, PIRANESI: False, KINDRED: False}

# Each new field, in the schema that gains it (AR101).
NEW_FIELDS = [
    ("HomeMainBook", "finished"),
    ("HomeUpNext", "finished"),
    ("HomeUpNext", "percent"),
    ("SequenceBook", "percent"),
    ("BookDetailView", "percent"),
    ("StatsFinish", "percent"),
]
# How schema.d.ts declares each: required (no "?"), and nullable where it can be null.
DECLARED = {"finished": "finished: boolean", "percent": "percent: number | null"}


def _library(up_next: str = DUNE) -> LibraryBuilder:
    """The four Books above in one sequence, with ``up_next`` in Up next."""
    builder = LibraryBuilder()
    for book, title, author, pages in (
        (LEFT_HAND, "The Left Hand of Darkness", "Ursula K. Le Guin", 330),
        (DUNE, "Dune", "Frank Herbert", 412),
        (PIRANESI, "Piranesi", "Susanna Clarke", 272),
        (KINDRED, "Kindred", "Octavia E. Butler", 264),
    ):
        builder.book(id=book, title=title, authors=[author], pages=pages)
    builder.reading(
        LEFT_HAND,
        start_date="2025-02-01",
        current_page=330,
        finish_date="2025-03-14",
        finished_pages=330,
    )
    builder.reading(LEFT_HAND, start_date="2026-10-01", current_page=40)
    builder.reading(
        DUNE,
        start_date="2026-03-01",
        current_page=412,
        finish_date="2026-04-10",
        finished_pages=412,
    )
    builder.reading(KINDRED, start_date="2026-06-01", current_page=90, paused_at="2026-07-01")
    builder.sequence("Shelf of classics", [LEFT_HAND, DUNE, PIRANESI, KINDRED], id=SHELF)
    return builder.main(LEFT_HAND).up_next(up_next)


def _seed(folder: Path, up_next: str = DUNE) -> Path:
    _library(up_next).write(folder)
    return folder


def _views(client: Any) -> dict[str, Any]:
    """The four views the facts are in, as the client fetches them (All time stats)."""
    return {
        "home": client.get("/api/views/home").json(),
        "book": {
            book: client.get("/api/views/book", params={"id": book}).json() for book in FINISHED
        },
        "sequences": client.get("/api/views/sequences").json(),
        "stats": client.get("/api/views/stats").json(),
    }


def _schema_line(declaration: str) -> str:
    """One top-level field of a ``schema.d.ts`` block, as ``api:gen`` writes it."""
    return f"\n            {declaration};\n"


# --- AC-1: the facts, in every view that draws a cover or a spine ----------------------


@pytest.mark.skip(
    reason="RED: Story 20.1 not built: no view carries the new finished and percent (AR101)"
)
def test_ac1_p0_every_view_that_draws_a_book_carries_finished_and_its_current_percent(
    tmp_path: Path,
) -> None:
    # [P0] AC-1
    client = api_client(_seed(tmp_path / "library"), raise_server_exceptions=True)
    home = client.get("/api/views/home").json()

    assert home["mainBook"]["finished"] is True

    # With ShelfBook's names and meanings: the same values the Book's spine carries.
    shelf = {book["id"]: book for book in home["books"]}
    main = home["mainBook"]
    assert (main["id"], main["percent"]) == (LEFT_HAND, 12)
    assert (main["finished"], main["percent"]) == (
        shelf[LEFT_HAND]["finished"],
        shelf[LEFT_HAND]["percent"],
    )

    # Up next: a finished Book not started again is finished with no percent.
    up_next = home["upNext"]
    assert (up_next["id"], up_next["finished"], up_next["percent"]) == (DUNE, True, None)
    assert (up_next["finished"], up_next["percent"]) == (
        shelf[DUNE]["finished"],
        shelf[DUNE]["percent"],
    )
    assert "spineColor" not in up_next
    # A never-read Book in Up next, in the second library.
    other = api_client(_seed(tmp_path / "other", up_next=PIRANESI), raise_server_exceptions=True)
    up_next = other.get("/api/views/home").json()["upNext"]
    assert (up_next["id"], up_next["finished"], up_next["percent"]) == (PIRANESI, False, None)
    assert "spineColor" not in up_next

    # Every SequenceBook: its current Reading's percent, else None.
    views = _views(client)
    (sequence,) = views["sequences"]["sequences"]
    assert {book["id"]: book["percent"] for book in sequence["books"]} == PERCENTS
    assert {book["id"]: book["finished"] for book in sequence["books"]} == FINISHED

    # The book view: a top-level percent, currentReading's when there is one, else None.
    for book, view in views["book"].items():
        current = view["currentReading"]
        assert view["percent"] == (None if current is None else current["percent"]), book
        assert view["percent"] == PERCENTS[book], book
    assert views["book"][LEFT_HAND]["currentReading"]["percent"] == 12
    assert views["book"][DUNE]["currentReading"] is None

    # Every StatsFinish: the Book's current Reading's percent, not the finish's.
    finishes = {finish["bookId"]: finish for finish in views["stats"]["finishes"]}
    assert set(finishes) == {LEFT_HAND, DUNE}
    assert {book: finish["percent"] for book, finish in finishes.items()} == {
        LEFT_HAND: 12,
        DUNE: None,
    }
    # Left Hand's row is its 2025 finish of all 330 pages, and still carries the re-read's 12.
    assert (finishes[LEFT_HAND]["finishDate"], finishes[LEFT_HAND]["finishedPages"]) == (
        "2025-03-14",
        330,
    )
    last_year = client.get(
        "/api/views/stats", params={"from": "2025-01-01", "to": "2025-12-31"}
    ).json()
    assert [(f["bookId"], f["percent"]) for f in last_year["finishes"]] == [(LEFT_HAND, 12)]

    # No default, so each is required in OpenAPI; HomeUpNext gets no spineColor.
    schemas = create_app().openapi()["components"]["schemas"]
    for schema, field in NEW_FIELDS:
        assert field in schemas[schema]["properties"], (schema, field)
        assert field in schemas[schema].get("required", []), (schema, field)
    assert "spineColor" not in schemas["HomeUpNext"]["properties"]


# --- AC-2: views only: the client types, and nothing stored ---------------------------


@pytest.mark.skip(reason="RED: Story 20.1 not built: schema.d.ts has no new field (AR101)")
def test_ac2_p1_the_facts_are_in_schema_d_ts_and_nothing_stored_changes(tmp_path: Path) -> None:
    # [P1] AC-2
    assert _schema_line("percent: number | null") in schema_block("HomeUpNext")

    # Every new field, required (no "?") and nullable where it can be null.
    for schema, field in NEW_FIELDS:
        assert _schema_line(DECLARED[field]) in schema_block(schema), (schema, field)

    # The AC-1 library on disk: fetching the views changes no byte, and neither does a restart.
    folder = _seed(tmp_path / "library")
    before = library_bytes(folder)
    _views(api_client(folder, raise_server_exceptions=True))
    assert library_bytes(folder) == before
    _views(api_client(folder, raise_server_exceptions=True))
    assert library_bytes(folder) == before
    # Saved and reloaded: the store serializes it back to the same bytes.
    assert serialize(Store.open(folder).library) == before

    stored = json.loads(before)
    assert stored["schemaVersion"] == 7
    assert (SCHEMA_VERSION, migrations.CURRENT_VERSION) == (7, 7)
    for book in stored["books"]:
        assert set(book) == STORED_BOOK_KEYS, book["title"]


# --- AC-3: an agent reads the same facts -----------------------------------------------


@pytest.mark.skip(
    reason="RED: Story 20.1 not built: get_stats keeps Story 17.1's description (AR108)"
)
def test_ac3_p1_the_read_tools_answer_the_facts_as_the_views_and_get_stats_says_so(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-3
    client = connect_mcp(data_dir=_seed(tmp_path / "library"))
    tools = {tool["name"]: tool for tool in client.list_tools()}

    assert tools["get_stats"]["description"] == story_descriptions("20.1")["get_stats"]

    # No tool or intent changes.
    assert list(tools) == AGENT_TOOL_NAMES
    views = _views(client.http)

    home = structured_of(client.call_tool("get_home"))
    assert home == views["home"]
    assert (home["mainBook"]["finished"], home["mainBook"]["percent"]) == (True, 12)
    assert (home["upNext"]["finished"], home["upNext"]["percent"]) == (True, None)

    for book, view in views["book"].items():
        answer = structured_of(client.call_tool("get_book", {"bookId": book}))
        assert answer == view, book
        assert answer["percent"] == PERCENTS[book], book

    sequences = structured_of(client.call_tool(LIST_SEQUENCES))
    assert sequences == views["sequences"]
    assert {book["id"]: book["percent"] for book in sequences["sequences"][0]["books"]} == PERCENTS

    stats = structured_of(client.call_tool("get_stats"))
    assert stats == views["stats"]
    assert {f["bookId"]: f["percent"] for f in stats["finishes"]} == {LEFT_HAND: 12, DUNE: None}

    # The never-read Book in Up next, through get_home too.
    other = connect_mcp(data_dir=_seed(tmp_path / "other", up_next=PIRANESI))
    home = structured_of(other.call_tool("get_home"))
    assert home == other.http.get("/api/views/home").json()
    assert (home["upNext"]["finished"], home["upNext"]["percent"]) == (False, None)


# --- AC-17: the existing tests the gate names -------------------------------------------


@pytest.mark.skip(
    reason="RED: Story 20.1 not built: the gate's test edits haven't landed (AR101, AR108)"
)
def test_ac17_p2_the_existing_tests_the_gate_names_changed_as_it_says() -> None:
    # [P2] AC-17. `npm run check` is the build's to run; this pins the edits the gate names.
    assert "percent" in FINISH_KEYS

    # _parse_descriptions reads Story 20.1's get_stats line in place of Story 17.1's.
    quoted = story_descriptions("20.1")["get_stats"]
    assert DESCRIPTIONS["get_stats"] == quoted
    # Story 17.1's line stays as it is: one line, which Story 20.1's extends by one clause.
    epic = _epic(17)
    lines = [
        m.group(2) for m in _DESCRIPTION.finditer(epic) if _story_at(epic, m.start()) == "17.1"
    ]
    assert len(lines) == 1, lines
    assert quoted.startswith(f"{lines[0]} ") and len(quoted) > len(lines[0]) + 1
