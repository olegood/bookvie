"""Story 18.1 Home puts the recently used Books first: the home view's order (API, ATDD).

The criteria the server decides (AR80, AR85; numbered in the order of
epics.md, Story 18.1):

- AC-1: ``slicePriority`` is the Main book, then Up next, then every other Book
  by its derived last touch, newest first: the latest of every Reading's
  ``lastProgressUpdate``, ``startDate``, ``pausedAt`` and ``finishDate``, every
  Card note's ``createdAt`` and the Book's ``createdAt``. Each source alone
  moves its Book to the front. ``lastTouched`` holds, for exactly the ids after
  the head, that time as ISO 8601 with an offset.
- AC-2: a date-only value is 00:00 that day in the server's zone (the tests run
  in ``Europe/Madrid``, ``tests/conftest.py``), so a timed touch that day is
  newer, and the zone's offset at that midnight is used on the last Sundays of
  March and October.
- AC-3: the head holds only the roles that exist (0, 1 or 2 ids), none of them
  in ``lastTouched``.
- AC-4: equal instants go by the server title key, then the Books' stored order
  in ``books``, never by Book id.
- AC-5: ``HomeView.lastTouched`` is required in the OpenAPI schema ``api:gen``
  reads.
- AC-6: ``get_home`` returns the route's view, ``slicePriority`` and
  ``lastTouched`` included; the tool list and every description are unchanged.

Recency tests follow AR84: every touch that matters is seeded with its own
time, never the Clock's now. Packing the run into rows, the 3-row cut, focus
and the finish moment are read in the browser
(``frontend/e2e/home-recency.spec.ts``).
"""

from collections.abc import Callable
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from bookvie.http.app import create_app
from bookvie.views import home
from tests.agent_client import AGENT_TOOL_NAMES, DESCRIPTIONS, McpClient, structured_of
from tests.builder import LibraryBuilder
from tests.conftest import TEST_TZ
from tests.helpers import api_client

MADRID = ZoneInfo(TEST_TZ)
# A time older than every touch the leaves seed, for the Readings and Books
# whose own times must not count.
OLD = "2026-01-05T10:00:00+01:00"


def _midnight(day: str) -> datetime:
    """00:00 on ``day`` in the server's zone, with that moment's own offset."""
    return datetime.fromisoformat(day).replace(tzinfo=MADRID)


def _instants(last_touched: dict[str, str]) -> dict[str, datetime]:
    """``lastTouched`` parsed; every value must carry an offset."""
    parsed = {book_id: datetime.fromisoformat(value) for book_id, value in last_touched.items()}
    naive = [book_id for book_id, value in parsed.items() if value.utcoffset() is None]
    assert naive == [], ("no offset", naive, last_touched)
    return parsed


def _home_body(builder: LibraryBuilder, tmp_path: Path) -> dict[str, Any]:
    builder.write(tmp_path)
    response = api_client(tmp_path, raise_server_exceptions=True).get("/api/views/home")
    assert response.status_code == 200
    return response.json()


# --- AC-1: Main, Up next, then newest touch first --------------------------


def _one_touch_each(builder: LibraryBuilder) -> dict[str, str]:
    """A Main book, Up next, and one Book per derived source, each on its own day.

    Every other time in the library (the Books' ``createdAt``, the Readings'
    default ``lastProgressUpdate`` and ``startDate``) is older than all of them.
    """
    ids: dict[str, str] = {}
    ids["main"] = builder.book(title="Kindred", authors=["Octavia E. Butler"], created_at=OLD)
    builder.reading(ids["main"], start_date="2026-01-05", current_page=40, last_progress_update=OLD)
    builder.main(ids["main"])
    ids["up_next"] = builder.book(title="Dune", authors=["Frank Herbert"], created_at=OLD)
    builder.up_next(ids["up_next"])
    # Stored in the reverse of their expected order, so stored order can't pass.
    ids["never"] = builder.book(title="Never Read", created_at=OLD)
    ids["added"] = builder.book(title="Added", created_at="2026-10-22T08:00:00+02:00")
    ids["noted"] = builder.book(title="Noted", created_at=OLD)
    builder.card_note(ids["noted"], created_at="2026-10-23T18:00:00+02:00")
    ids["finished"] = builder.book(title="Finished", created_at=OLD)
    builder.reading(
        ids["finished"],
        start_date="2026-01-05",
        finish_date="2026-10-24",
        finished_pages=300,
        current_page=300,
        last_progress_update=OLD,
    )
    ids["paused"] = builder.book(title="Paused", created_at=OLD)
    builder.reading(
        ids["paused"],
        start_date="2026-01-05",
        current_page=60,
        paused_at="2026-10-25",
        last_progress_update=OLD,
    )
    ids["started"] = builder.book(title="Started", created_at=OLD)
    builder.reading(
        ids["started"], start_date="2026-10-26", current_page=0, last_progress_update=None
    )
    ids["paged"] = builder.book(title="Paged", created_at=OLD)
    builder.reading(
        ids["paged"],
        start_date="2026-01-05",
        current_page=120,
        last_progress_update="2026-10-27T09:00:00+01:00",
    )
    return ids


# Each derived source on its own, applied to the oldest Book ("Never Read").
SOURCES: dict[str, Callable[[LibraryBuilder, str], None]] = {
    "a page logged": lambda b, book: b.reading(
        book,
        start_date="2026-01-05",
        current_page=10,
        last_progress_update="2026-11-02T09:00:00+01:00",
    ),
    "a start": lambda b, book: b.reading(book, start_date="2026-11-02", last_progress_update=None),
    "a pause": lambda b, book: b.reading(
        book,
        start_date="2026-01-05",
        current_page=10,
        paused_at="2026-11-02",
        last_progress_update=OLD,
    ),
    "a finish": lambda b, book: b.reading(
        book,
        start_date=None,
        finish_date="2026-11-02",
        finished_pages=300,
        current_page=300,
        last_progress_update=OLD,
    ),
    "a Card note": lambda b, book: b.card_note(book, created_at="2026-11-02T09:00:00+01:00"),
}


def test_ac1_p0_the_home_view_orders_main_then_up_next_then_every_other_book_by_its_last_touch(
    tmp_path: Path,
) -> None:
    """[P0] AC-1 slicePriority = head + every other Book newest touch first; lastTouched."""
    builder = LibraryBuilder()
    ids = _one_touch_each(builder)

    body = _home_body(builder, tmp_path)

    # The criterion: Main, Up next, then each Book by its one recent touch, newest first.
    order = ["main", "up_next", "paged", "started", "paused", "finished", "noted", "added", "never"]
    assert body.get("slicePriority") == [ids[name] for name in order]

    # lastTouched: exactly the ids after the head, each the latest derived time.
    touched = _instants(body["lastTouched"])
    assert set(body["lastTouched"]) == set(body["slicePriority"][2:])
    assert (
        len(body["slicePriority"])
        == 2 + len(body["lastTouched"])
        == len(set(body["slicePriority"]))
    )
    assert touched == {
        ids["paged"]: datetime.fromisoformat("2026-10-27T09:00:00+01:00"),
        ids["started"]: _midnight("2026-10-26"),
        ids["paused"]: _midnight("2026-10-25"),
        ids["finished"]: _midnight("2026-10-24"),
        ids["noted"]: datetime.fromisoformat("2026-10-23T18:00:00+02:00"),
        ids["added"]: datetime.fromisoformat("2026-10-22T08:00:00+02:00"),
        # Never Read's latest is its own createdAt.
        ids["never"]: datetime.fromisoformat(OLD),
    }

    # Each source alone moves the oldest Book to the front of the others.
    for source, touch in SOURCES.items():
        alone = LibraryBuilder()
        fresh = _one_touch_each(alone)
        touch(alone, fresh["never"])
        priority = home(alone.build()).slice_priority
        assert priority[:3] == [fresh["main"], fresh["up_next"], fresh["never"]], source
    # A Book added after every touch also stands first.
    newest = LibraryBuilder()
    fresh = _one_touch_each(newest)
    latest = newest.book(title="Just Added", created_at="2026-11-02T09:00:00+01:00")
    assert home(newest.build()).slice_priority[2] == latest

    # The newest touch counts wherever it is stored: a recent page on the first
    # Reading before a back-filled older finish, and Card notes stored newest first.
    stored = LibraryBuilder()
    fresh = _one_touch_each(stored)
    backfilled = stored.book(title="Backfilled", created_at=OLD)
    stored.reading(
        backfilled,
        start_date="2026-01-05",
        current_page=80,
        last_progress_update="2026-11-03T09:00:00+01:00",
    )
    stored.reading(
        backfilled,
        start_date=None,
        finish_date="2026-03-01",
        finished_pages=300,
        current_page=300,
        last_progress_update=OLD,
    )
    notes = stored.book(title="Two Notes", created_at=OLD)
    stored.card_note(notes, created_at="2026-11-04T10:00:00+01:00")
    stored.card_note(notes, created_at="2026-02-01T10:00:00+01:00")
    view = home(stored.build())
    assert view.slice_priority[2:5] == [notes, backfilled, fresh["paged"]]
    assert view.last_touched[notes] == datetime.fromisoformat("2026-11-04T10:00:00+01:00")
    assert view.last_touched[backfilled] == datetime.fromisoformat("2026-11-03T09:00:00+01:00")


# --- AC-2: dates count from 00:00 that day ---------------------------------


def test_ac2_p0_a_date_only_touch_counts_from_midnight_in_the_servers_zone_across_dst(
    tmp_path: Path,
) -> None:
    """[P0] AC-2 a timed touch beats a date-only one on the same day; DST midnights."""
    b = LibraryBuilder()
    ids: dict[str, str] = {}

    def book(name: str) -> str:
        ids[name] = b.book(title=name, created_at=OLD)
        return ids[name]

    # A page logged at 09:00 and a pause dated the same day.
    b.reading(
        book("Logged"),
        start_date="2026-01-05",
        current_page=50,
        last_progress_update="2026-10-20T09:00:00+02:00",
    )
    b.reading(
        book("Paused Same Day"),
        start_date="2026-01-05",
        current_page=50,
        paused_at="2026-10-20",
        last_progress_update=OLD,
    )
    # A finish dated yesterday and a Card note from 08:00 this morning.
    b.reading(
        book("Finished Yesterday"),
        start_date="2026-01-05",
        finish_date="2026-10-18",
        finished_pages=300,
        current_page=300,
        last_progress_update=OLD,
    )
    b.card_note(book("Noted This Morning"), created_at="2026-10-19T08:00:00+02:00")
    # 29 March 2026 (last Sunday of March): midnight is still CET, 23:00 UTC on the 28th.
    # 23:30 CET on the 28th is before it; a midnight read at CEST (22:00 UTC) would flip them.
    b.reading(
        book("Paused 29 March"),
        start_date="2026-01-05",
        current_page=50,
        paused_at="2026-03-29",
        last_progress_update=OLD,
    )
    b.reading(
        book("Logged 28 March"),
        start_date="2026-01-05",
        current_page=50,
        last_progress_update="2026-03-28T22:30:00+00:00",
    )
    # 25 October 2026 (last Sunday of October): midnight is still CEST, 22:00 UTC on the 24th.
    # 22:30 UTC on the 24th is after it; a midnight read at CET (23:00 UTC) would flip them.
    b.reading(
        book("Paused 25 October"),
        start_date="2026-01-05",
        current_page=50,
        paused_at="2026-10-25",
        last_progress_update=OLD,
    )
    b.reading(
        book("Logged 24 October"),
        start_date="2026-01-05",
        current_page=50,
        last_progress_update="2026-10-24T22:30:00+00:00",
    )

    body = _home_body(b, tmp_path)

    # The criterion: newest instant first, each date at 00:00 Madrid time.
    order = [
        "Logged 24 October",  # 2026-10-24 22:30 UTC
        "Paused 25 October",  # 2026-10-25 00:00 CEST = 22:00 UTC
        "Logged",  # 2026-10-20 09:00 CEST
        "Paused Same Day",  # 2026-10-20 00:00 CEST
        "Noted This Morning",  # 2026-10-19 08:00 CEST
        "Finished Yesterday",  # 2026-10-18 00:00 CEST
        "Paused 29 March",  # 2026-03-29 00:00 CET = 23:00 UTC on the 28th
        "Logged 28 March",  # 2026-03-28 22:30 UTC
    ]
    assert body.get("slicePriority") == [ids[name] for name in order]

    touched = _instants(body["lastTouched"])
    assert touched[ids["Paused 25 October"]] == datetime.fromisoformat("2026-10-25T00:00:00+02:00")
    assert touched[ids["Paused 29 March"]] == datetime.fromisoformat("2026-03-29T00:00:00+01:00")
    assert touched[ids["Paused Same Day"]] == _midnight("2026-10-20")
    assert touched[ids["Finished Yesterday"]] == _midnight("2026-10-18")


# --- AC-3: the head holds only the roles that exist ------------------------


def _with_roles(main: bool, up_next: bool) -> tuple[LibraryBuilder, dict[str, str]]:
    b = LibraryBuilder()
    ids = {
        "main": b.book(title="Main Book", created_at=OLD),
        "up_next": b.book(title="Up Next Book", created_at=OLD),
        "older": b.book(title="Older", created_at="2026-09-01T10:00:00+02:00"),
        "noted": b.book(title="Noted", created_at=OLD),
    }
    b.reading(
        ids["main"],
        start_date="2026-01-05",
        current_page=20,
        last_progress_update="2026-10-10T10:00:00+02:00",
    )
    b.card_note(ids["noted"], created_at="2026-10-20T10:00:00+02:00")
    b.main(ids["main"] if main else None)
    b.up_next(ids["up_next"] if up_next else None)
    return b, ids


@pytest.mark.parametrize(
    ("main", "up_next", "expected", "head_size"),
    [
        (False, True, ["up_next", "noted", "main", "older"], 1),
        (True, False, ["main", "noted", "older", "up_next"], 1),
        (False, False, ["noted", "main", "older", "up_next"], 0),
    ],
    ids=["no Main book", "no Up next", "neither"],
)
def test_ac3_p1_without_a_main_book_or_up_next_the_head_holds_only_the_roles_that_exist(
    tmp_path: Path, main: bool, up_next: bool, expected: list[str], head_size: int
) -> None:
    """[P1] AC-3 the head is 0, 1 or 2 ids, none in lastTouched; the run starts next."""
    b, ids = _with_roles(main, up_next)
    head = [ids[name] for name in expected[:head_size]]
    run = [ids[name] for name in expected[head_size:]]

    body = _home_body(b, tmp_path)

    # The criterion: the head, then the run from the next Book by its touch.
    assert body.get("slicePriority") == head + run

    assert set(body["lastTouched"]) == set(run)
    assert not set(head) & set(body["lastTouched"])


# --- AC-4: ties --------------------------------------------------------------


def test_ac4_p1_equal_instants_go_by_the_title_key_then_stored_order_never_book_id(
    tmp_path: Path,
) -> None:
    """[P1] AC-4 same instant: title key ("ÉMILE" with "emma"), then stored order."""
    same = "2026-10-20T10:00:00+02:00"
    b = LibraryBuilder()
    # Stored order b, a: the same title key; Book id would put book-a first.
    b.book(title="Émile", id="book-b", created_at=same)
    b.book(title="emile", id="book-a", created_at=same)
    b.book(title="Zola", id="book-0", created_at=same)
    b.book(title="EMMA", id="book-1", created_at=same)

    body = _home_body(b, tmp_path)

    # The criterion: emile, emile (stored order), emma, zola.
    assert body.get("slicePriority") == ["book-b", "book-a", "book-1", "book-0"]

    assert set(_instants(body["lastTouched"]).values()) == {datetime.fromisoformat(same)}


# --- AC-5: the schema api:gen reads -----------------------------------------


def test_ac5_p1_the_openapi_schema_gives_home_view_a_required_last_touched_map() -> None:
    """[P1] AC-5 what api:gen reads: HomeView.lastTouched, required, id -> date-time."""
    schemas = create_app().openapi()["components"]["schemas"]

    # The criterion: lastTouched is a required field of HomeView.
    assert "lastTouched" in schemas["HomeView"].get("required", [])

    last_touched = schemas["HomeView"]["properties"]["lastTouched"]
    assert last_touched["type"] == "object"
    assert last_touched["additionalProperties"]["type"] == "string"
    assert last_touched["additionalProperties"]["format"] == "date-time"
    assert "slicePriority" in schemas["HomeView"]["required"]


# --- AC-6: get_home ----------------------------------------------------------


def test_ac6_p1_get_home_returns_the_routes_order_and_last_touched_with_tools_unchanged(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    """[P1] AC-6 get_home == GET /api/views/home, lastTouched included (AR85)."""
    folder = tmp_path / "library"
    builder = LibraryBuilder()
    ids = _one_touch_each(builder)
    builder.write(folder)
    client = connect_mcp(data_dir=folder)

    answer = structured_of(client.call_tool("get_home"))

    # The criterion: the agent sees the recency order, Paged right after the head.
    assert answer.get("slicePriority", [])[:3] == [ids["main"], ids["up_next"], ids["paged"]]

    route = client.http.get("/api/views/home").json()
    assert answer == route
    assert answer["lastTouched"] == route["lastTouched"]
    assert len(answer["lastTouched"]) == 7
    # No tool is added, and no description changes.
    assert [tool["name"] for tool in client.list_tools()] == AGENT_TOOL_NAMES
    for name in AGENT_TOOL_NAMES:
        assert client.tool(name)["description"] == DESCRIPTIONS[name], name


# --- Automate (Story 18.1): roles naming a missing Book ------------------------


def test_ac3_p2_a_role_naming_a_missing_book_is_skipped_and_kept_out_of_last_touched() -> None:
    """[P2] AC-3 Main and Up next naming Books not in ``books``: no head, and no stray id.

    The store refuses such a library on load (``InvariantViolation``), so the
    view is called directly, as ``test_home_slice.py`` does. The run is every
    stored Book by its touch, and ``last_touched`` holds exactly those Books.
    """
    b = LibraryBuilder()
    older = b.book(title="Older", created_at="2026-09-01T10:00:00+02:00")
    noted = b.book(title="Noted", created_at=OLD)
    b.card_note(noted, created_at="2026-10-20T10:00:00+02:00")
    b.main("gone").up_next("also-gone")

    view = home(b.build())

    # The criterion: the head is empty, and the run starts with the newest touch.
    assert view.slice_priority == [noted, older]

    assert list(view.last_touched) == [noted, older]
    assert view.last_touched == {
        noted: datetime.fromisoformat("2026-10-20T10:00:00+02:00"),
        older: datetime.fromisoformat("2026-09-01T10:00:00+02:00"),
    }
