"""Story 3.5 See my reading on Home's shelf: the slice priority (ATDD).

The ATDD test for the criterion whose promise lives on the server (numbered
in the order of epics.md, Story 3.5, as Story 18.1 changed it):

- AC-1: the home view supplies the slice priority: the Main book, then the
  Up next Book (when one exists), then every other Book by its last touch,
  newest first (AD-6, AR80, UX-DR31, PRG-API-003).

Packing the run into rows, keeping the first 3, the Main spine's fill and the
slice header are read in the browser (``frontend/e2e/home-slice.spec.ts``).

The test pins these names:

- ``HomeView.slicePriority: list[str]`` in ``GET /api/views/home``: every
  Book id once, in priority order. The Main book first, then Up next, then
  every other Book by its last touch, newest first: the latest of every
  Reading's ``lastProgressUpdate``, ``startDate``, ``pausedAt`` and
  ``finishDate``, every Card note's ``createdAt`` and the Book's
  ``createdAt``, a date counting as 00:00 that day in the server's zone. Ties
  go by the server's title ordering key, then the Books' stored order
  (ARCHITECTURE-SPINE AD-6, Home slice order). A Book that is Main or Up next
  appears once, at its role's place. Back-filled finishes count: they have a
  ``finishDate``.
- ``HomeView.lastTouched: dict[str, datetime]``: each id after the head and
  its last touch, so ``slicePriority`` is the head followed by its keys.
"""

from datetime import datetime
from pathlib import Path

from bookvie.views import home
from tests.builder import LibraryBuilder
from tests.helpers import api_client


def _finish(builder: LibraryBuilder, book: str, on: str, start: str | None = "2026-01-02") -> None:
    """A finished Reading of ``book`` on ``on`` (``start`` ``None``: back-filled)."""
    builder.reading(book, start_date=start, finish_date=on, finished_pages=300, current_page=300)


def test_ac1_p1_the_home_view_supplies_main_then_up_next_then_every_other_book_by_last_touch(
    tmp_path: Path,
) -> None:
    builder = LibraryBuilder()
    # The Main book is a re-read: finished once, then started again.
    left_hand = builder.book(
        title="The Left Hand of Darkness", authors=["Ursula K. Le Guin"], pages=300
    )
    _finish(builder, left_hand, "2026-05-01", start="2026-04-01")
    builder.reading(left_hand, start_date="2026-10-11", current_page=36)
    builder.main(left_hand)
    # Up next, finished more recently than anything else: listed once, as Up next.
    kindred = builder.book(title="Kindred", authors=["Octavia E. Butler"], pages=300)
    _finish(builder, kindred, "2026-10-25")
    builder.up_next(kindred)
    # The finishes, out of order on purpose.
    middlemarch = builder.book(title="Middlemarch", authors=["George Eliot"], pages=300)
    _finish(builder, middlemarch, "2026-09-01")
    dune = builder.book(title="Dune", authors=["Frank Herbert"], pages=300)
    _finish(builder, dune, "2026-10-20", start=None)  # back-filled: still a finish
    emma = builder.book(title="Emma", authors=["Jane Austen"], pages=300)
    _finish(builder, emma, "2026-09-20", start="2026-09-01")
    _finish(builder, emma, "2026-10-10", start="2026-10-01")  # its latest finish counts
    beloved = builder.book(title="Beloved", authors=["Toni Morrison"], pages=300)
    _finish(builder, beloved, "2026-09-15")
    austerlitz = builder.book(title="Austerlitz", authors=["W. G. Sebald"], pages=300)
    _finish(builder, austerlitz, "2026-09-15")  # same day as Beloved: by title
    # Neither finished nor in a role: listed by their own touches.
    never = builder.book(title="Never Read", authors=["Nobody"], pages=300)
    paused = builder.book(title="Paused Book", authors=["Someone"], pages=300)
    builder.reading(paused, start_date="2026-09-01", current_page=40, paused_at="2026-10-11")
    builder.write(tmp_path)

    body = api_client(tmp_path, raise_server_exceptions=True).get("/api/views/home").json()

    # The criterion: Main, Up next, then every other Book by its last touch.
    assert body.get("slicePriority") == [
        left_hand,
        kindred,
        dune,  # finished 2026-10-20
        paused,  # paused 2026-10-11
        emma,  # finished 2026-10-10
        austerlitz,  # finished 2026-09-15, "Austerlitz" before "Beloved"
        beloved,  # finished 2026-09-15
        middlemarch,  # finished 2026-09-01
        never,  # only its createdAt
    ]
    assert list(body["lastTouched"]) == body["slicePriority"][2:]
    assert datetime.fromisoformat(body["lastTouched"][paused]) == datetime.fromisoformat(
        "2026-10-11T00:00:00+02:00"
    )

    # Without a Main book, Up next leads; the re-read stands where its start puts it.
    builder.main(None)
    no_main = home(builder.build()).slice_priority
    # The re-read started 2026-10-11, the same day Paused Book paused: by title.
    assert no_main == [
        kindred,
        dune,
        paused,
        left_hand,
        emma,
        austerlitz,
        beloved,
        middlemarch,
        never,
    ]
    # Without either, Kindred's finish (2026-10-25) is the newest touch.
    builder.up_next(None)
    assert home(builder.build()).slice_priority == [
        kindred,
        dune,
        paused,
        left_hand,
        emma,
        austerlitz,
        beloved,
        middlemarch,
        never,
    ]

    # A library with only a Main book (and none at all) still answers.
    only_main = LibraryBuilder()
    solo = only_main.book(title="Solo", pages=200)
    only_main.reading(solo, start_date="2026-10-01", current_page=10)
    only_main.main(solo)
    assert home(only_main.build()).slice_priority == [solo]
    assert home(LibraryBuilder().build()).slice_priority == []


def test_slice_priority_ties_on_the_title_key_ignore_diacritics_and_case() -> None:
    """Same finish day: "ÉMILE" (key "emile") sorts with "Emma" by its base letters, not after "Z"."""
    builder = LibraryBuilder()
    zola = builder.book(title="Zola", id="a-zola", pages=300)
    _finish(builder, zola, "2026-09-15")
    emma = builder.book(title="Emma", id="b-emma", pages=300)
    _finish(builder, emma, "2026-09-15")
    emile = builder.book(title="ÉMILE", id="c-emile", pages=300)
    _finish(builder, emile, "2026-09-15")
    assert home(builder.build()).slice_priority == [emile, emma, zola]


def test_slice_priority_ties_on_the_title_key_then_by_stored_order() -> None:
    """Same finish day and the same title key ("Émile" == "emile"): by stored order."""
    builder = LibraryBuilder()
    later_id = builder.book(title="Émile", id="book-b", pages=300)
    _finish(builder, later_id, "2026-09-15")
    earlier_id = builder.book(title="emile", id="book-a", pages=300)
    _finish(builder, earlier_id, "2026-09-15")
    assert home(builder.build()).slice_priority == ["book-b", "book-a"]


def test_slice_priority_lists_up_next_once_when_it_is_also_the_main_book() -> None:
    builder = LibraryBuilder()
    solo = builder.book(title="Solo", pages=200)
    builder.reading(solo, start_date="2026-10-01", current_page=10)
    builder.main(solo).up_next(solo)
    assert home(builder.build()).slice_priority == [solo]


def test_slice_priority_skips_a_role_naming_a_missing_book() -> None:
    builder = LibraryBuilder()
    dune = builder.book(title="Dune", pages=300)
    _finish(builder, dune, "2026-10-20")
    builder.main("gone").up_next("also-gone")
    assert home(builder.build()).slice_priority == [dune]


def test_slice_priority_places_a_book_by_its_latest_finish_date_not_its_stored_order() -> None:
    """A Book's place is its greatest ``finishDate``, wherever that Reading is stored.

    Readings aren't stored in date order: a back-filled read from years ago is
    appended after the reads it predates. AC-1's re-read Emma has its latest
    finish last and its earliest first, and both land between the same
    neighbours, so a slice that took the first or the last stored finish
    would still pass AC-1. Here, either would put Lathe after Kindred.
    """
    builder = LibraryBuilder()
    lathe = builder.book(title="The Lathe of Heaven", pages=300)
    _finish(builder, lathe, "2026-09-01", start="2026-08-01")  # first stored
    _finish(builder, lathe, "2026-10-25", start="2026-10-01")  # latest: its place
    _finish(builder, lathe, "2019-03-01", start=None)  # back-filled later, stored last
    kindred = builder.book(title="Kindred", pages=300)
    _finish(builder, kindred, "2026-10-01")
    assert home(builder.build()).slice_priority == [lathe, kindred]
