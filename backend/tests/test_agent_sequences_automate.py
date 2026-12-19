"""Story 19.4 Build a sequence with an agent: what the tools lead to together (API, automate).

``test_agent_sequences.py`` and ``test_agent_sequences_follow_ups.py`` call one tool at a
time, against its route. Here an agent's calls follow each other, as in a conversation:

- AC-4, AC-5: a plan built, reordered and then read from. The finish goes by the agent's
  last order, and ``get_book`` said so before (FR-28, AR98).
- AC-3: a backup made before the agent's changes and restored through it: the sequences are
  as they were, and the ids it still holds are refused.
- AC-4: a new sequence that takes every Book out of two others, which stay, empty.
- Epic 19 retro item 126: a Book that the agent's finish put in Up next, then taken out of its
  sequence. ``get_book`` says it would be pushed out, until ``set_up_next`` keeps it.
"""

from collections.abc import Callable
from pathlib import Path
from typing import Any

from tests.agent_client import (
    EXPORT_BACKUP,
    FORM_ELICITATION,
    LIST_SEQUENCES,
    MODERN_PROTOCOL_VERSION,
    McpClient,
    error_of,
    structured_of,
)
from tests.helpers import assert_invariants, library_bytes
from tests.restore_scene import NOW, SetClock, confirm, structured
from tests.test_sequences import (
    ASYNC,
    GROUND,
    HARD,
    HOOD,
    LEADERSHIP,
    LEADERSHIP_BOOKS,
    LEARN,
    LEARN_BOOKS,
    SEEDED,
    SERVICES,
    STRATEGY,
    _layout,
    _library,
    _seed,
)


def _call(client: McpClient, tool: str, **arguments: Any) -> dict[str, Any]:
    """A tool's answer, which must not be a refusal."""
    return structured_of(client.call_tool(tool, arguments))


def test_ac4_p1_a_plan_an_agent_builds_and_reorders_decides_what_the_finish_puts_up_next(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] Async Rust is Main, the first Book of the plan is finished, and nothing is Up next.
    folder = tmp_path / "library"
    _library().up_next(None).write(folder)
    client = connect_mcp(data_dir=folder, clock=SetClock(NOW))

    def after_finish() -> str:
        return _call(client, "get_book", bookId=ASYNC)["upNextAfterFinish"]["bookId"]

    def next_book() -> str | None:
        return _call(client, LIST_SEQUENCES)["sequences"][0]["nextBookId"]

    plan = [GROUND, ASYNC, HOOD, SERVICES]
    created = _call(client, "create_sequence", name="Learn Rust", bookIds=plan)
    sequence = created["ids"]["sequenceId"]
    assert (next_book(), after_finish()) == (ASYNC, HOOD)

    _call(client, "reorder_sequence", sequenceId=sequence, bookIds=[GROUND, ASYNC, SERVICES, HOOD])
    assert (next_book(), after_finish()) == (ASYNC, SERVICES)

    _call(
        client,
        "finish_reading",
        bookId=ASYNC,
        finishedOn=NOW.date().isoformat(),
        purposeFulfilled=None,
        rating=None,
    )
    assert _call(client, "get_home")["upNext"]["id"] == SERVICES
    assert next_book() == SERVICES

    # A later change to the plan moves on what is next in it, and leaves Up next alone (AR94).
    _call(client, "remove_from_sequence", sequenceId=sequence, bookId=SERVICES)
    assert next_book() == HOOD
    assert _call(client, "get_home")["upNext"]["id"] == SERVICES
    assert_invariants(folder)


def test_ac3_p1_restoring_the_backup_from_before_brings_the_sequences_back_and_refuses_the_new_id(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] export_backup, three changes, then restore_backup with the user's yes.
    folder, backups = tmp_path / "library", tmp_path / "backups"
    _seed(folder)
    client = connect_mcp(data_dir=folder, backups_dir=backups)
    modern = client.speaking(MODERN_PROTOCOL_VERSION, FORM_ELICITATION)
    before = library_bytes(folder)
    path = _call(client, EXPORT_BACKUP)["path"]

    created = _call(client, "create_sequence", name="Services", bookIds=[SERVICES, HARD])
    made = created["ids"]["sequenceId"]
    _call(client, "rename_sequence", sequenceId=LEARN, name="Learn Rust well")
    _call(client, "reorder_sequence", sequenceId=LEARN, bookIds=LEARN_BOOKS[::-1])
    assert len(_layout(folder)) == 3

    restored = confirm(modern, path)
    assert structured(restored).get("restoredFrom"), restored
    assert library_bytes(folder) == before
    listed = _call(client, LIST_SEQUENCES)["sequences"]
    assert [(s["name"], [book["id"] for book in s["books"]]) for s in listed] == SEEDED

    # The agent still holds the id it was given; a sequence the backup has takes changes again.
    stale = client.call_tool("add_to_sequence", {"sequenceId": made, "bookId": SERVICES})
    assert error_of(stale)["code"] == "sequence_not_found"
    assert library_bytes(folder) == before
    assert _call(client, "add_to_sequence", sequenceId=LEARN, bookId=SERVICES) == {"ok": True}
    assert _layout(folder) == [("Learn Rust", [*LEARN_BOOKS, SERVICES]), SEEDED[1]]


def test_ac4_p2_a_sequence_that_takes_every_book_of_two_others_leaves_them_there_empty(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P2] movedFrom names each Book's own sequence, in the order sent, not by sequence.
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    order = [book for pair in zip(LEADERSHIP_BOOKS, LEARN_BOOKS, strict=False) for book in pair]
    order.append(LEARN_BOOKS[-1])
    left = {book: (LEARN, "Learn Rust") for book in LEARN_BOOKS}
    left |= {book: (LEADERSHIP, "Leadership") for book in LEADERSHIP_BOOKS}

    created = _call(client, "create_sequence", name="Everything", bookIds=order)
    assert created["movedFrom"] == [
        {"bookId": book, "sequenceId": left[book][0], "name": left[book][1]} for book in order
    ]

    assert _layout(folder) == [("Learn Rust", []), ("Leadership", []), ("Everything", order)]
    listed = _call(client, LIST_SEQUENCES)["sequences"]
    for emptied in listed[:2]:
        assert (emptied["books"], emptied["percent"], emptied["nextBookId"]) == ([], None, None)
    # Only the user removes a sequence, so an agent can fill an emptied one again.
    _call(client, "add_to_sequence", sequenceId=LEARN, bookId=GROUND)
    assert _layout(folder)[0] == ("Learn Rust", [GROUND])
    assert_invariants(folder)


def test_item_126_p1_get_book_says_a_filled_book_out_of_its_sequence_gives_way_until_it_is_chosen(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-5, AC-6 and AC-8 of Epic 19 retro item 126. Nothing is Up next at first.
    folder = tmp_path / "library"
    builder = _library().up_next(None)
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.sequence("Leadership", LEADERSHIP_BOOKS, id=LEADERSHIP)
    builder.write(folder)
    client = connect_mcp(data_dir=folder, clock=SetClock(NOW))

    def how_it_got_there() -> tuple[str | None, bool, bool]:
        book = _call(client, "get_book", bookId=HOOD)
        return book["role"], book["upNextChosenByHand"], book["upNextFilledByFinish"]

    def finish(book: str) -> None:
        day = NOW.date().isoformat()
        answers = {"finishedOn": day, "purposeFulfilled": None, "rating": None}
        _call(client, "finish_reading", bookId=book, **answers)

    finish(ASYNC)
    assert how_it_got_there() == ("upNext", False, True)
    _call(client, "remove_from_sequence", sequenceId=LEARN, bookId=HOOD)
    assert how_it_got_there() == ("upNext", False, True)

    # Hard Conversations is in Leadership, whose next Book is then Strategy in Plain Words.
    _call(client, "start_reading", bookId=HARD, purpose=None)
    after_finish = _call(client, "get_book", bookId=HARD)["upNextAfterFinish"]
    assert (after_finish["bookId"], after_finish["displaced"]["bookId"]) == (STRATEGY, HOOD)

    # Kept by hand: the same finish would leave it, and does.
    _call(client, "set_up_next", bookId=HOOD)
    assert how_it_got_there() == ("upNext", True, False)
    assert _call(client, "get_book", bookId=HARD)["upNextAfterFinish"] is None
    finish(HARD)
    assert how_it_got_there() == ("upNext", True, False)
    assert_invariants(folder)
