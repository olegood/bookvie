"""Epic 19 retro item 131: the agent tools say what they do to a sequence (API, ATDD).

Six descriptions and one refusal get new words, and nothing else changes. The criteria are
the spec's (``spec-epic-19-retro-item-131-…``):

- AC-1: the six descriptions, word for word (``remove_from_sequence``'s has grown since: see the
  end).
- AC-2: taking out a Book that is in no sequence changes nothing, though the answer is ok.
- AC-3: a Book parked in Up next gives way once it is in a sequence, unless ``set_up_next``
  keeps it, as ``create_sequence`` and ``add_to_sequence`` now say.
- AC-4: ``get_home`` and ``list_catalog`` answer each Book's sequence and place, and
  ``get_home`` the sequence Home shows.
- AC-5: ``sequence_changed`` reads true when the agent itself left out or repeated a Book.

AC-2's other no-ops, a Book already there and one of another sequence, are
``test_agent_sequences.py``'s AC-3 test. The routes' side of AC-4 is ``test_sequences.py``'s
AC-10 and ``test_current_sequence.py``. AC-6 is read in the browser
(``frontend/e2e/open-sequence.spec.ts``).

``spec-remove-from-sequence-says-a-finish-can-still-replace-up-next`` adds one sentence,
``STILL_REPLACED``, to the end of ``remove_from_sequence``'s description: a finish can still
replace a Book it put in Up next. Its leaves are the two ``test_remove_from_sequence_p1_…``:
the text, and an agent that follows it.
"""

from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

from tests.agent_client import McpClient, error_of, structured_of
from tests.helpers import REORDER_SEQUENCE, assert_invariants, library_bytes
from tests.test_cover import _post as post_intent
from tests.test_up_next_fill import (
    ALONE,
    ASYNC,
    HARD,
    HOOD,
    LEADERSHIP,
    LEADERSHIP_BOOKS,
    LEARN,
    LEARN_BOOKS,
    STRATEGY,
    TITLES,
    Slot,
    _finish,
    _shelf,
    _slot,
    _start,
)

# --- AC-1: the six descriptions ------------------------------------------------------------------

# The specs' texts, as literals (item 131's, and STILL_REPLACED from the later one): epics.md and
# the code get them in the same commit, so comparing the two (test_agent_sequences.py,
# test_agent_read.py) can't show that they are there.
CAN_BE_REPLACED = (
    "But once the Book in Up next is in a sequence, finishing the Main book can replace it, "
    "unless it was chosen by hand: if the user wants it kept, call set_up_next with its id."
)
# Oleg's sentence (2026-12-20), word for word: taking a Book out of its sequence doesn't keep a
# Book a finish put in Up next (AR98, Epic 19 retro item 126), so remove_from_sequence says so
# (spec-remove-from-sequence-says-a-finish-can-still-replace-up-next).
STILL_REPLACED = (
    "If a finish put the Book in Up next, finishing the Main book can still replace it: if the "
    "user wants it kept, call set_up_next with its id."
)
SAYS = {
    "list_catalog": (
        "Every Book in the catalog with its title, authors, type, tags, role, current page, "
        "percent read and the sequence it is in with its place there (or null). Use it to answer "
        "questions across the library, such as which unread Books are about a topic."
    ),
    "get_home": (
        "What the user is reading now: the Main book with its page and days left, Up next, the "
        "paused Books waiting, the Side reads, and when the library was last exported. books "
        "lists every Book with the sequence it is in and its place there (or null). "
        "currentSequenceId is the sequence Home shows: the Main book's, or the Up next Book's "
        "when there is no Main book (or null)."
    ),
    "create_sequence": (
        "Create a sequence: a name no other sequence has, and the Books' ids from find_book in "
        "reading order (an empty list makes an empty sequence). A Book can be in one sequence "
        "only, so a Book that is in another one moves here, and movedFrom names the sequence it "
        "left: check list_sequences first, and ask the user before you move a Book. Returns the "
        "new sequence's id. It starts no Reading and doesn't change Up next. " + CAN_BE_REPLACED
    ),
    "add_to_sequence": (
        "Add a Book to the end of a sequence. A Book already in this sequence keeps its place: "
        "nothing changes, though the answer is still ok. A Book that is in another sequence moves "
        "here, and movedFrom names the one it left: ask the user before you move a Book. Use "
        "reorder_sequence to put it elsewhere in the order. It doesn't change Up next. "
        + CAN_BE_REPLACED
    ),
    "remove_from_sequence": (
        "Take a Book out of a sequence. If the Book isn't in this sequence, nothing changes, "
        "though the answer is still ok. The Book, its Readings and its Card notes stay in the "
        "library. The sequence stays too, even when it is empty: only the user can remove a "
        "sequence, in the app. " + STILL_REPLACED
    ),
    "reorder_sequence": (
        "Change the order of a sequence's Books. Send every id in the sequence once, in the new "
        "order. If the ids aren't exactly the Books in the sequence now, it is refused with "
        "sequence_changed: call list_sequences again and redo the order."
    ),
}


def test_ac1_p1_the_six_descriptions_say_what_an_agent_cant_see_in_an_answer(
    mcp_client: McpClient,
) -> None:
    # [P1] AC-1
    tools = {tool["name"]: tool["description"] for tool in mcp_client.list_tools()}
    assert {name: tools[name] for name in SAYS} == SAYS


# --- spec-remove-from-sequence-says-a-finish-can-still-replace-up-next -----------------------------


def test_remove_from_sequence_p1_says_a_finish_can_still_replace_a_book_it_put_in_up_next(
    mcp_client: McpClient,
) -> None:
    # [P1] AC-1: the sentence comes right after item 131's last one. The whole text, with the rest
    # unchanged, is item 131's AC-1 leaf above: SAYS["remove_from_sequence"] ends with it too.
    tools = {tool["name"]: tool["description"] for tool in mcp_client.list_tools()}
    assert tools["remove_from_sequence"].endswith("in the app. " + STILL_REPLACED)


@pytest.mark.parametrize("kept", [False, True], ids=["left-there", "kept-with-set_up_next"])
def test_remove_from_sequence_p1_a_filled_book_taken_out_gives_way_unless_set_up_next_keeps_it(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, kept: bool
) -> None:
    # [P1] What the sentence tells an agent, followed through a real second finish. Finishing Async
    # Rust in Practice puts Rust Under the Hood in Up next; Hard Conversations is in Leadership.
    folder = tmp_path / "library"
    _shelf().write(folder)
    client = connect_mcp(data_dir=folder)

    def call(name: str, arguments: dict[str, Any]) -> None:
        assert structured_of(client.call_tool(name, arguments))["ok"] is True, name

    call("finish_reading", _finish(ASYNC))
    filled: Slot = (HOOD, False)
    assert _slot(folder) == filled

    call("remove_from_sequence", {"sequenceId": LEARN, "bookId": HOOD})
    call("start_reading", _start(HARD))
    assert _slot(folder) == filled
    if kept:
        call("set_up_next", {"bookId": HOOD})
    call("finish_reading", _finish(HARD))

    assert _slot(folder) == ((HOOD, True) if kept else (STRATEGY, False))
    assert_invariants(folder)


# --- AC-2: a Book that isn't in the sequence ------------------------------------------------------


def test_ac2_p1_taking_out_a_book_that_is_in_no_sequence_answers_ok_and_writes_nothing(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-2
    folder = tmp_path / "library"
    _shelf().write(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)

    answer = client.call_tool("remove_from_sequence", {"sequenceId": LEARN, "bookId": ALONE})

    assert structured_of(answer) == {"ok": True}
    assert library_bytes(folder) == before


# --- AC-3: a parked Book that joins a sequence ---------------------------------------------------

# Each way an agent puts the parked Book in a sequence, as its description warns.
JOINS: dict[str, dict[str, Any]] = {
    "create_sequence": {"name": "Basics", "bookIds": [ALONE]},
    "add_to_sequence": {"sequenceId": LEADERSHIP, "bookId": ALONE},
}


@pytest.mark.parametrize("kept", [False, True], ids=["left-there", "kept-with-set_up_next"])
@pytest.mark.parametrize("tool", list(JOINS))
def test_ac3_p1_a_parked_book_an_agent_puts_in_a_sequence_gives_way_unless_set_up_next_keeps_it(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, tool: str, kept: bool
) -> None:
    # [P1] AC-3: Systems Programming Basics, in no sequence, is paused for Async Rust in Practice.
    folder = tmp_path / "library"
    _shelf(main=ALONE).write(folder)
    client = connect_mcp(data_dir=folder)

    def call(name: str, arguments: dict[str, Any]) -> None:
        assert structured_of(client.call_tool(name, arguments))["ok"] is True, name

    call("pause", {"bookId": ALONE})
    call("start_reading", _start(ASYNC))
    parked: Slot = (ALONE, False)
    assert _slot(folder) == parked

    call(tool, JOINS[tool])
    assert _slot(folder) == parked
    if kept:
        call("set_up_next", {"bookId": ALONE})
    call("finish_reading", _finish(ASYNC))

    assert _slot(folder) == ((ALONE, True) if kept else (HOOD, False))
    assert_invariants(folder)


# --- AC-4: the sequence data the read tools answer -------------------------------------------------


@pytest.mark.parametrize(
    ("main", "up_next", "current"),
    [(ASYNC, STRATEGY, LEARN), (None, STRATEGY, LEADERSHIP), (None, None, None)],
    ids=["main-books", "up-nexts-with-no-main-book", "neither"],
)
def test_ac4_p1_get_home_and_list_catalog_answer_each_books_sequence_and_the_one_home_shows(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    main: str | None,
    up_next: str | None,
    current: str | None,
) -> None:
    # [P1] AC-4: read through the tools, on a library that has sequences.
    folder = tmp_path / "library"
    _shelf(up_next, main=main).write(folder)
    client = connect_mcp(data_dir=folder)
    expected: dict[str, Any] = dict.fromkeys(TITLES)
    for sequence, name, books in (
        (LEARN, "Learn Rust", LEARN_BOOKS),
        (LEADERSHIP, "Leadership", LEADERSHIP_BOOKS),
    ):
        for place, book in enumerate(books, start=1):
            expected[book] = {
                "id": sequence,
                "name": name,
                "place": place,
                "bookCount": len(books),
            }

    home = structured_of(client.call_tool("get_home"))
    catalog = structured_of(client.call_tool("list_catalog"))

    for answer in (home, catalog):
        assert {book["id"]: book["sequence"] for book in answer["books"]} == expected
    assert home["currentSequenceId"] == current


# --- AC-5: the refusal ------------------------------------------------------------------------------

CHANGED = "The new order wasn't saved, because it doesn't match the Books in this sequence now."


@pytest.mark.parametrize(
    "sent",
    [LEARN_BOOKS[1:], [*LEARN_BOOKS, LEARN_BOOKS[0]]],
    ids=["left-out", "repeated"],
)
def test_ac5_p1_a_reorder_that_doesnt_list_the_sequences_books_is_refused_in_words_true_for_an_agent(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, sent: list[str]
) -> None:
    # [P1] AC-5: nothing changed elsewhere; the mistake is in what was sent.
    folder = tmp_path / "library"
    _shelf().write(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)
    order = {"sequenceId": LEARN, "bookIds": sent}

    told = error_of(client.answer("reorder_sequence", order))
    assert told["message"] == CHANGED

    assert told["code"] == "sequence_changed"
    # The open sequence page shows the route's message, so it is the same text.
    route = post_intent(client.http, REORDER_SEQUENCE, order, None)
    assert (route.status_code, route.json()["error"]) == (409, told)
    assert library_bytes(folder) == before
