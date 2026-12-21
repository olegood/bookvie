"""Story 20.1 Finished spines step back: the two cases the ATDD leaves never see (API, automate).

``test_finished_facts.py`` only ever has a finished Main book, and its Up next Books are a
finished Book not started again and a never-read Book. Here, in the same library:

- AC-1: a Main book that was never finished: ``mainBook.finished`` is false, and its
  ``percent`` is the current Reading's, as before.
- AC-1: a finished Book paused in a re-read, in Up next: ``upNext`` is finished and carries
  the re-read's percent, the same values the Book's ``ShelfBook`` carries, and still no
  ``spineColor``.
"""

from pathlib import Path

from tests.helpers import api_client
from tests.test_finished_facts import DUNE, LEFT_HAND, PIRANESI, _library


def test_ac1_p1_a_main_book_never_finished_is_not_finished_and_keeps_its_percent(
    tmp_path: Path,
) -> None:
    # [P1] AC-1. Piranesi, never finished, is the Main book at p.68 of 272: 25%.
    builder = _library()
    builder.reading(PIRANESI, start_date="2026-11-01", current_page=68)
    folder = tmp_path / "library"
    builder.main(PIRANESI).write(folder)
    client = api_client(folder, raise_server_exceptions=True)

    home = client.get("/api/views/home").json()
    main = home["mainBook"]
    assert (main["id"], main["finished"], main["currentPage"], main["percent"]) == (
        PIRANESI,
        False,
        68,
        25,
    )

    # The same values its spine carries, on Home's shelf and in the Catalog; the finished
    # Left Hand beside it stays finished, so the false is this Book's, not a default.
    for books in (home["books"], client.get("/api/views/catalog").json()["books"]):
        shelf = {book["id"]: book for book in books}
        assert (shelf[PIRANESI]["finished"], shelf[PIRANESI]["percent"]) == (False, 25)
        assert shelf[LEFT_HAND]["finished"] is True


def test_ac1_p1_a_finished_book_paused_in_a_re_read_as_up_next_is_finished_with_the_re_reads_percent(
    tmp_path: Path,
) -> None:
    # [P1] AC-1. Dune, finished in April, re-read and paused at p.165 of 412: 40%.
    builder = _library()
    builder.reading(DUNE, start_date="2026-10-01", current_page=165, paused_at="2026-10-20")
    folder = tmp_path / "library"
    builder.write(folder)
    client = api_client(folder, raise_server_exceptions=True)

    home = client.get("/api/views/home").json()
    up_next = home["upNext"]
    assert (up_next["id"], up_next["paused"], up_next["finished"], up_next["percent"]) == (
        DUNE,
        True,
        True,
        40,
    )

    # With ShelfBook's names and meanings: the values Dune's spine carries on Home's shelf
    # and in the Catalog.
    for books in (home["books"], client.get("/api/views/catalog").json()["books"]):
        shelf = {book["id"]: book for book in books}
        assert (shelf[DUNE]["finished"], shelf[DUNE]["percent"]) == (True, 40)
        assert (up_next["finished"], up_next["percent"]) == (
            shelf[DUNE]["finished"],
            shelf[DUNE]["percent"],
        )

    # Up next still draws a cover, not a spine.
    assert "spineColor" not in up_next
