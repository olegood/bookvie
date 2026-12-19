"""Story 19.4 Build a sequence with an agent: the six sequence tools (API, ATDD).

The criteria are numbered in the order of epics.md, Story 19.4. AC-7, what the
app shows after an agent's change, is read in the browser
(``frontend/e2e/agent-sequences.spec.ts``).

- AC-1: the tool list gains the six, with their intent models' schemas.
- AC-2: ``list_sequences`` answers the ``sequences`` view.
- AC-3: each write tool stores, answers and refuses as its route does.
- AC-4: ``create_sequence`` saves a whole order in one commit, or nothing.
- AC-5: ``reorder_sequence`` with an old list is refused, and a fresh one is saved.
- AC-6: no tool changes a Book, a Reading, a pointer or a last touch.
- AC-8: ``remove_sequence`` is never a tool.
- AC-9: the six descriptions are ``epics.md``'s.
- AC-10: the suite's shared lists know the six, and the never-registered tests name
  ``remove_sequence``.

The intents themselves are Story 19.1's (``test_sequences.py``), whose library,
refusals and no-ops this file reuses. The twins, the case shape and the minted
ids are Story 12.3's (``test_agent_write.py``).
"""

from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

from bookvie.agent import NoArguments, input_schema
from bookvie.intents import (
    AddToSequenceIntent,
    CreateSequenceIntent,
    RemoveFromSequenceIntent,
    RenameSequenceIntent,
    ReorderSequenceIntent,
)
from tests.agent_client import (
    AGENT_TOOL_NAMES,
    DESCRIPTIONS,
    LIST_SEQUENCES,
    SEQUENCE_TOOL_NAMES,
    SEQUENCE_WRITE_TOOL_NAMES,
    McpClient,
    error_of,
    story_descriptions,
    structured_of,
)
from tests.helpers import (
    ADD_TO_SEQUENCE,
    REMOVE_SEQUENCE,
    RecordingFs,
    assert_invariants,
    files_under,
    library_bytes,
    temp_files,
)
from tests.test_agent_write import (
    DESTRUCTIVE_TOOL_NAMES,
    Case,
    _route_answer,
    _tool_answer,
    _twins,
    same_ids,  # noqa: F401 - a fixture
)
from tests.test_cover import _post as post_intent
from tests.test_sequences import (
    ASYNC,
    GONE,
    GROUND,
    HARD,
    HOOD,
    LEADERSHIP,
    LEADERSHIP_BOOKS,
    LEARN,
    LEARN_BOOKS,
    NO_OPS,
    OWNERSHIP,
    REFUSALS,
    SEEDED,
    SERVICES,
    STRATEGY,
    TEAMS,
    _apart_from_sequences,
    _commits,
    _layout,
    _library,
    _seed,
)

REMOVE = "remove_sequence"

# Each write tool: its intent model, and its keys by alias, every one required.
SEQUENCE_WRITE_TOOLS: dict[str, tuple[type, list[str]]] = {
    "create_sequence": (CreateSequenceIntent, ["name", "bookIds"]),
    "rename_sequence": (RenameSequenceIntent, ["sequenceId", "name"]),
    "add_to_sequence": (AddToSequenceIntent, ["sequenceId", "bookId"]),
    "remove_from_sequence": (RemoveFromSequenceIntent, ["sequenceId", "bookId"]),
    "reorder_sequence": (ReorderSequenceIntent, ["sequenceId", "bookIds"]),
}


def _code(result: dict[str, Any]) -> str | None:
    """The AD-9 code a tool's answer refuses with; ``None`` for any other answer."""
    return error_of(result)["code"] if result.get("isError") is True else None


# --- AC-1: the tool list and the input schemas ---------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: no sequence tool is registered (AR99)")
def test_ac1_p0_the_six_sequence_tools_join_the_list_with_their_intent_models_schemas(
    mcp_client: McpClient,
) -> None:
    # [P0] AC-1
    tools = {tool["name"]: tool for tool in mcp_client.list_tools()}
    assert sorted(tools) == sorted({*AGENT_TOOL_NAMES, *SEQUENCE_TOOL_NAMES})

    for name, (model, keys) in SEQUENCE_WRITE_TOOLS.items():
        schema = tools[name]["inputSchema"]
        assert schema == input_schema(model), name
        assert schema["type"] == "object" and schema["additionalProperties"] is False, name
        assert list(schema["properties"]) == schema["required"] == keys, name
        for key in keys:
            prop = schema["properties"][key]
            if key == "bookIds":
                assert (prop["type"], prop["items"]) == ("array", {"type": "string"}), name
            else:
                assert prop["type"] == "string", (name, key)
    assert tools[LIST_SEQUENCES]["inputSchema"] == input_schema(NoArguments)


# --- AC-2: list_sequences is the sequences view -----------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: list_sequences isn't a tool (AR99)")
def test_ac2_p0_list_sequences_answers_the_sequences_view_as_the_route_does(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-2: Learn Rust is half read, "Later" is empty.
    folder = tmp_path / "library"
    builder = _library()
    builder.sequence("Learn Rust", LEARN_BOOKS, id=LEARN)
    builder.sequence("Later", [], id=LEADERSHIP)
    builder.write(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)
    view = client.http.get("/api/views/sequences").json()

    answer = client.answer(LIST_SEQUENCES)
    assert answer.get("structuredContent") == view

    learn, later = structured_of(answer)["sequences"]
    assert (learn["id"], learn["name"]) == (LEARN, "Learn Rust")
    assert [book["id"] for book in learn["books"]] == LEARN_BOOKS
    # 300 + 380 pages finished and the Main book at p.160, of 1,300.
    totals = ("booksFinished", "pages", "pagesRead", "percent", "pagesLeft", "nextBookId")
    assert [learn[key] for key in totals] == [2, 1300, 840, 64, 460, ASYNC]
    assert (later["id"], later["books"]) == (LEADERSHIP, [])
    assert [later[key] for key in totals] == [0, 0, 0, None, 0, None]
    assert library_bytes(folder) == before

    # No sequences at all.
    none = tmp_path / "none"
    _library().write(none)
    bare = connect_mcp(data_dir=none)
    told = structured_of(bare.call_tool(LIST_SEQUENCES))
    assert told["sequences"] == []
    assert told == bare.http.get("/api/views/sequences").json()


# --- AC-3: the same answers as the routes ------------------------------------------------

SUCCESSES: dict[str, dict[str, Any]] = {
    "create_sequence": {"name": "  Services  ", "bookIds": [SERVICES]},
    "rename_sequence": {"sequenceId": LEARN, "name": " Learn Rust well "},
    "add_to_sequence": {"sequenceId": LEARN, "bookId": SERVICES},
    "remove_from_sequence": {"sequenceId": LEARN, "bookId": OWNERSHIP},
    "reorder_sequence": {"sequenceId": LEARN, "bookIds": LEARN_BOOKS[::-1]},
}
# What each "moved" case takes out of another sequence, in the order sent.
MOVED = {
    "create_sequence-moved": [
        {"bookId": STRATEGY, "sequenceId": LEADERSHIP, "name": "Leadership"},
        {"bookId": GROUND, "sequenceId": LEARN, "name": "Learn Rust"},
    ],
    "add_to_sequence-moved": [{"bookId": HARD, "sequenceId": LEADERSHIP, "name": "Leadership"}],
}


def _tool_of(path: str) -> str:
    """The tool that mirrors an intent route: ``/api/intents/add-to-sequence``'s."""
    return path.rsplit("/", 1)[1].replace("-", "_")


def _malformed(tool: str) -> list[Case]:
    """Each key with the wrong JSON type, null or missing, and one key too many."""
    valid = SUCCESSES[tool]
    sent = {"unknown-key": {**valid, "page": 1}, "no-arguments": {}}
    for key in valid:
        sent[f"wrong-type-{key}"] = {**valid, key: 42}
        sent[f"null-{key}"] = {**valid, key: None}
        sent[f"missing-{key}"] = {k: value for k, value in valid.items() if k != key}
    return [
        Case(tool, label, arguments, "invalid_fields", ("intent",))
        for label, arguments in sent.items()
    ]


SEQUENCE_CASES: list[Case] = [
    *(Case(tool, "success", arguments, "ok") for tool, arguments in SUCCESSES.items()),
    Case("create_sequence", "success-empty", {"name": "Later", "bookIds": []}, "ok"),
    Case(
        "create_sequence",
        "moved",
        {"name": "Mixed", "bookIds": [STRATEGY, SERVICES, GROUND]},
        "ok",
    ),
    Case("add_to_sequence", "moved", {"sequenceId": LEARN, "bookId": HARD}, "ok"),
    Case("rename_sequence", "own-name-in-another-case", {"sequenceId": LEARN, "name": "LEARN rust"}, "ok"),
    # Story 19.1's no-ops and refusals, in AR88's order.
    *(
        Case(_tool_of(path), label, intent, "noop")
        for label, (path, intent) in NO_OPS.items()
        if path != REMOVE_SEQUENCE
    ),
    *(
        Case(_tool_of(path), label, intent, code, tuple(fields))
        for label, (path, intent, _, code, fields) in REFUSALS.items()
    ),
    *(
        Case("reorder_sequence", f"changed-{why}", {"sequenceId": LEARN, "bookIds": ids}, "sequence_changed")
        for why, ids in {
            "book-left-out": LEARN_BOOKS[1:],
            "book-too-many": [*LEARN_BOOKS, SERVICES],
            "book-repeated": [*LEARN_BOOKS, GROUND],
            "book-deleted": [*LEARN_BOOKS[:-1], GONE],
        }.items()
    ),
    *(case for tool in SUCCESSES for case in _malformed(tool)),
    # TR8: each step of a write that can fail, through every tool.
    *(
        Case(tool, f"fault-at-{fault}", arguments, "couldnt_save", fault=fault)
        for fault in ("write", "fsync", "replace")
        for tool, arguments in SUCCESSES.items()
    ),
]  # fmt: skip


@pytest.mark.skip(reason="RED: Story 19.4 not built: no sequence write tool is registered (AR99)")
@pytest.mark.parametrize("case", SEQUENCE_CASES, ids=lambda case: case.id)
def test_ac3_p0_each_sequence_tool_stores_and_answers_exactly_as_its_route(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    same_ids: Callable[[], None],  # noqa: F811 - the fixture imported above
    case: Case,
) -> None:
    # [P0] AC-3: one input, two identical libraries.
    tool_side, route_side = _twins(connect_mcp, tmp_path, case, seed=_seed)
    before = library_bytes(tool_side.data_dir)

    same_ids()
    route = _route_answer(route_side, case.tool, case.arguments)
    same_ids()
    tool = _tool_answer(tool_side, case.tool, case.arguments)
    assert tool == route

    assert library_bytes(tool_side.data_dir) == library_bytes(route_side.data_dir)
    # The case reaches the branch it names (on the route, which is the reference).
    kind, answer = route
    if case.expect in ("ok", "noop"):
        assert kind == "ok", answer
        assert (library_bytes(tool_side.data_dir) != before) is (case.expect == "ok")
        assert answer.get("movedFrom") == MOVED.get(case.id)
        assert set(answer.get("ids", {})) == (
            {"sequenceId"} if case.tool == "create_sequence" else set()
        )
        assert_invariants(tool_side.data_dir)
    else:
        assert (kind, answer["code"]) == ("error", case.expect), answer
        assert [f["field"] for f in answer.get("fields", [])] == list(case.fields), answer
        # A refusal or a fault changes nothing and leaves no temporary file.
        assert library_bytes(tool_side.data_dir) == before
        assert temp_files(tool_side.data_dir) == []


# --- AC-4: a whole order in one commit ------------------------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: create_sequence isn't a tool (AR99)")
def test_ac4_p0_create_sequence_saves_five_books_in_order_in_one_commit_or_nothing(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-4: Hard Conversations is in Leadership; the other four are in no sequence.
    folder = tmp_path / "library"
    builder = _library()
    builder.sequence("Leadership", LEADERSHIP_BOOKS, id=LEADERSHIP)
    builder.write(folder)
    client = connect_mcp(data_dir=folder)
    log: list[str] = []
    client.http.app.state.store.fs = RecordingFs(folder, log)
    before = library_bytes(folder)
    order = [GROUND, HARD, OWNERSHIP, ASYNC, HOOD]

    # One id isn't in the catalog: no sequence, and Hard Conversations stays where it is.
    refused = client.answer("create_sequence", {"name": "Learn Rust", "bookIds": [*order, GONE]})
    untouched = (library_bytes(folder) == before, list(log))
    created = client.answer("create_sequence", {"name": "Learn Rust", "bookIds": order})
    assert _layout(folder) == [("Leadership", [TEAMS, STRATEGY]), ("Learn Rust", order)]

    assert _code(refused) == "book_not_found"
    assert untouched == (True, [])
    assert _commits(log) == 1, log
    answer = structured_of(created)
    assert answer["movedFrom"] == [{"bookId": HARD, "sequenceId": LEADERSHIP, "name": "Leadership"}]
    # The id it returns is the one the other tools take.
    listed = structured_of(client.call_tool(LIST_SEQUENCES))["sequences"]
    assert answer["ids"] == {"sequenceId": listed[1]["id"]}
    assert_invariants(folder)


# --- AC-5: a reorder from an old list ----------------------------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: reorder_sequence isn't a tool (AR99)")
def test_ac5_p0_reorder_sequence_with_the_list_read_before_a_book_was_added_is_refused(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-5
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    first = client.answer(LIST_SEQUENCES)
    # Oleg adds a Book in the app; the agent still has the list it read, LEARN_BOOKS.
    added = post_intent(
        client.http, ADD_TO_SEQUENCE, {"sequenceId": LEARN, "bookId": SERVICES}, None
    )
    before = library_bytes(folder)

    stale = client.answer("reorder_sequence", {"sequenceId": LEARN, "bookIds": LEARN_BOOKS[::-1]})
    assert _code(stale) == "sequence_changed"

    assert added.status_code == 200
    assert library_bytes(folder) == before

    def books(result: dict[str, Any]) -> list[str]:
        return [book["id"] for book in structured_of(result)["sequences"][0]["books"]]

    assert books(first) == LEARN_BOOKS
    now = books(client.call_tool(LIST_SEQUENCES))
    assert now == [*LEARN_BOOKS, SERVICES]
    retried = client.call_tool("reorder_sequence", {"sequenceId": LEARN, "bookIds": now[::-1]})
    assert structured_of(retried) == {"ok": True}
    assert _layout(folder) == [("Learn Rust", now[::-1]), SEEDED[1]]


# --- AC-6: planning touches no Book ---------------------------------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: no sequence write tool is registered (AR87)")
def test_ac6_p0_the_sequence_tools_change_no_book_reading_pointer_or_last_touch(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-6: the Main book, the Up next Book, the paused Book and the Side read all move.
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    rest = _apart_from_sequences(folder)
    home = client.http.get("/api/views/home").json()
    held = [ASYNC, HOOD, HARD, STRATEGY]

    layouts, rests, answers = [], [], []
    for tool, arguments in (
        ("create_sequence", {"name": "Now", "bookIds": held}),
        ("rename_sequence", {"sequenceId": LEARN, "name": "Learn Rust well"}),
        ("add_to_sequence", {"sequenceId": LEARN, "bookId": STRATEGY}),
        ("add_to_sequence", {"sequenceId": LEARN, "bookId": ASYNC}),
        ("reorder_sequence", {"sequenceId": LEARN, "bookIds": [ASYNC, STRATEGY, GROUND, OWNERSHIP]}),
        ("remove_from_sequence", {"sequenceId": LEARN, "bookId": ASYNC}),
    ):  # fmt: skip
        answers.append(client.answer(tool, arguments))
        layouts.append(_layout(folder))
        rests.append(_apart_from_sequences(folder))

    read, lead = [GROUND, OWNERSHIP], ("Leadership", [TEAMS])
    assert layouts == [
        [("Learn Rust", read), lead, ("Now", held)],
        [("Learn Rust well", read), lead, ("Now", held)],
        [("Learn Rust well", [*read, STRATEGY]), lead, ("Now", [ASYNC, HOOD, HARD])],
        [("Learn Rust well", [*read, STRATEGY, ASYNC]), lead, ("Now", [HOOD, HARD])],
        [("Learn Rust well", [ASYNC, STRATEGY, *read]), lead, ("Now", [HOOD, HARD])],
        [("Learn Rust well", [STRATEGY, *read]), lead, ("Now", [HOOD, HARD])],
    ]

    assert [structured_of(answer)["ok"] for answer in answers] == [True] * len(answers)
    # Every Book, Reading and Card note, the Main book, Up next with its flag, the Side reads.
    assert rests == [rest] * len(rests)
    after = client.http.get("/api/views/home").json()
    for key in ("slicePriority", "lastTouched", "mainBook", "upNext", "waiting", "sideReads"):
        assert after[key] == home[key], key
    # No last touch is written.
    assert not (folder / "local-state.json").exists()
    assert_invariants(folder)


# --- AC-8: only Oleg removes a sequence ---------------------------------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: no sequence tool is listed beside it (FR-28)")
def test_ac8_p0_remove_sequence_is_no_tool_and_calling_it_changes_nothing(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P0] AC-8
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    names = {tool["name"] for tool in client.list_tools()}
    # The five siblings are there, and it isn't.
    assert sorted(names & {*SEQUENCE_WRITE_TOOL_NAMES, REMOVE}) == sorted(SEQUENCE_WRITE_TOOL_NAMES)

    before = files_under(folder)
    refused = client.answer(REMOVE, {"sequenceId": LEARN}).get("rpcError", {})
    assert refused.get("code") == -32602, refused
    assert REMOVE in refused["message"]
    assert files_under(folder) == before
    assert _layout(folder) == SEEDED


# --- AC-9: the descriptions -----------------------------------------------------------------------------


@pytest.mark.skip(reason="RED: Story 19.4 not built: the six tools have no description (AR99)")
def test_ac9_p1_the_six_descriptions_are_the_storys_text(mcp_client: McpClient) -> None:
    # [P1] AC-9: character for character; the descriptions are the interface.
    quoted = story_descriptions("19.4")
    tools = {tool["name"]: tool["description"] for tool in mcp_client.list_tools()}
    assert {name: tools.get(name) for name in SEQUENCE_TOOL_NAMES} == quoted

    # And the suite's own list reads them here.
    assert {name: DESCRIPTIONS.get(name) for name in quoted} == quoted


# --- AC-10: the existing tests the gate names --------------------------------------------------------------


@pytest.mark.skip(
    reason="RED: Story 19.4 not built: AGENT_TOOL_NAMES hasn't the six (Epic 19 gate)"
)
def test_ac10_p1_the_suites_lists_have_the_six_and_never_registered_remove_sequence() -> None:
    # [P1] AC-10. `npm run check` is the build's to run; this pins the edits the gate names.
    assert [name for name in SEQUENCE_TOOL_NAMES if name not in AGENT_TOOL_NAMES] == []

    assert REMOVE not in AGENT_TOOL_NAMES
    assert REMOVE in DESTRUCTIVE_TOOL_NAMES
    for module in ("test_agent_mount.py", "test_agent_restore.py"):
        source = (Path(__file__).parent / module).read_text(encoding="utf-8")
        assert f'"{REMOVE}"' in source, module
