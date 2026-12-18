"""Story 19.2 See the sequence's progress: which sequence Home shows (API, ATDD).

The one criterion the server decides (AR95, AD-23; numbered in the order of
epics.md, Story 19.2): AC-5, ``currentSequenceId`` on the home view. The bar,
the pace calculator, Home's pane and the finish are read in the browser
(``frontend/e2e/sequence-bar.spec.ts`` and ``home-sequence.spec.ts``).
"""

from pathlib import Path

import pytest

from tests.builder import LibraryBuilder
from tests.helpers import api_client, schema_block

LEARN = "5e900000-0000-4000-8000-000000000001"
LEADERSHIP = "5e900000-0000-4000-8000-000000000002"

# (the Main book, the Up next Book, what Home shows). "learn" and "lead" are Books of those
# sequences, "alone" and "other" are in none.
CASES: dict[str, tuple[str | None, str | None, str | None]] = {
    "main-in-one": ("learn", None, LEARN),
    "main-wins-over-up-next": ("learn", "lead", LEARN),
    "main-in-none-hides-up-nexts": ("alone", "lead", None),
    "both-in-none": ("alone", "other", None),
    "no-main-up-next-in-one": (None, "lead", LEADERSHIP),
    "no-main-up-next-in-none": (None, "alone", None),
    "neither": (None, None, None),
}


@pytest.mark.skip(reason="Story 19.2 ATDD red phase: activate with the currentSequenceId task")
@pytest.mark.parametrize("case", list(CASES))
def test_ac5_p0_home_names_the_main_books_sequence_else_up_nexts_with_no_main_book(
    tmp_path: Path, case: str
) -> None:
    # [P0] AC-5
    main, up_next, expected = CASES[case]
    builder = LibraryBuilder()
    books = {name: builder.book(title=name) for name in ("learn", "lead", "alone", "other")}
    if main is not None:
        builder.reading(books[main], current_page=90)
        builder.main(books[main])
    if up_next is not None:
        builder.up_next(books[up_next])
    builder.sequence("Learn Rust", [books["learn"]], id=LEARN)
    builder.sequence("Leadership", [books["lead"]], id=LEADERSHIP)
    builder.write(tmp_path)

    view = api_client(tmp_path).get("/api/views/home").json()

    assert view.get("currentSequenceId", "missing") == expected
    # The generated client type carries it, required and nullable (api:gen).
    assert "currentSequenceId: string | null" in schema_block("HomeView")
