"""Story 19.4 Build a sequence with an agent: the branches beside the criteria (API, build).

``test_agent_sequences.py`` proves each criterion. Here are the ATDD checklist's
follow-ups:

- AC-2: ``list_sequences`` refuses an argument by name, and answers ``couldnt_save``
  when its view breaks, as its route's 500 does.
- AC-3: a ``bookIds`` that isn't a list of strings, refused as the route refuses it;
  a write tool whose handler breaks; a Book deleted, or a sequence removed, in
  the app after the agent read it.
- AC-1, AC-3: a real ``bookvie`` process lists the six and commits one.
- A name with line breaks, which only an agent can send, leaves bookvie's restore
  question one paragraph (UX-DR80; Oleg, 2026-12-19).

The change while a dialog is open or a row is dragged (AC-7) is
``frontend/e2e/sequences-follow-ups.spec.ts``'s: the app can't tell an agent's
change from another tab's.
"""

from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from bookvie import views
from bookvie.agent import NoArguments, input_schema
from tests.agent_client import (
    AGENT_TOOL_NAMES,
    LIST_SEQUENCES,
    SEQUENCE_WRITE_TOOL_NAMES,
    McpClient,
    error_of,
    structured_of,
)
from tests.helpers import (
    DELETE_BOOK,
    REMOVE_SEQUENCE,
    assert_invariants,
    backup_zip,
    confirmation_text,
    library_bytes,
)
from tests.restore_scene import BACKUP_AT, DAILY, NOW, SetClock
from tests.test_agent_read import _field_refusal
from tests.test_agent_sequences import SEQUENCE_WRITE_TOOLS, SUCCESSES
from tests.test_agent_write import (
    _assert_a_broken_handler_breaks_tool_and_route_alike,
    running_bookvie,
)
from tests.test_cover import _post as post_intent
from tests.test_sequences import (
    HARD,
    LEADERSHIP,
    LEARN,
    OWNERSHIP,
    SEEDED,
    SERVICES,
    STRATEGY,
    TEAMS,
    _layout,
    _library,
    _question,
    _seed,
)


def test_list_sequences_refuses_an_argument_by_naming_it(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-2
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)

    refused = client.call_tool(LIST_SEQUENCES, {"sequenceId": LEARN})
    assert _field_refusal(refused) == [("sequenceId", "Extra inputs are not permitted")]
    assert library_bytes(folder) == before


def test_list_sequences_answers_couldnt_save_when_its_view_breaks_as_the_routes_500(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    # [P2] AC-2
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)
    # The route's 500 envelope, not the exception TestClient re-raises by default.
    http = TestClient(
        client.http.app, base_url=str(client.http.base_url), raise_server_exceptions=False
    )

    def broken(library: Any) -> Any:
        raise RuntimeError("boom")

    monkeypatch.setattr(views, "sequences", broken)
    error = error_of(client.call_tool(LIST_SEQUENCES))
    response = http.get("/api/views/sequences")
    assert response.status_code == 500, response.text
    assert error == response.json()["error"]
    assert error["code"] == "couldnt_save"
    assert library_bytes(folder) == before


@pytest.mark.parametrize("tool", SEQUENCE_WRITE_TOOL_NAMES)
def test_an_unexpected_failure_in_a_sequence_tools_handler_is_couldnt_save_as_the_routes_500(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
    tool: str,
) -> None:
    # [P2] AC-3
    _assert_a_broken_handler_breaks_tool_and_route_alike(
        connect_mcp, tmp_path, monkeypatch, caplog, tool, SUCCESSES[tool]
    )


@pytest.mark.parametrize("sent", [[42], [None], [SERVICES, 42], SERVICES], ids=repr)
@pytest.mark.parametrize("tool", ["create_sequence", "reorder_sequence"])
def test_book_ids_that_are_no_list_of_strings_are_refused_as_the_route_refuses_them(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, tool: str, sent: Any
) -> None:
    # [P2] AC-3. The tools' only list; one bare id is a likely slip for an agent.
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    before = library_bytes(folder)
    arguments = {**SUCCESSES[tool], "bookIds": sent}

    refused = error_of(client.call_tool(tool, arguments))
    route = post_intent(client.http, f"/api/intents/{tool.replace('_', '-')}", arguments, None)
    assert route.status_code == 422, route.text
    assert refused == route.json()["error"]
    assert refused["code"] == "invalid_fields"
    assert [field["field"] for field in refused["fields"]] == ["intent"]
    assert library_bytes(folder) == before


@pytest.mark.parametrize(
    ("tool", "book", "title", "code"),
    [
        ("create_sequence", SERVICES, "Building Services in Rust", "book_not_found"),
        ("add_to_sequence", SERVICES, "Building Services in Rust", "book_not_found"),
        ("remove_from_sequence", OWNERSHIP, "Ownership by Example", "book_not_found"),
        # It has no book_not_found: the list just isn't the sequence's Books anymore (AR88).
        ("reorder_sequence", OWNERSHIP, "Ownership by Example", "sequence_changed"),
    ],
)
def test_a_book_found_and_then_deleted_in_the_app_is_refused(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    tool: str,
    book: str,
    title: str,
    code: str,
) -> None:
    # [P1] AC-3. The agent takes the id from find_book; Oleg deletes the Book in the app.
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    found = structured_of(client.call_tool("find_book", {"query": title}))["books"]
    assert [each["id"] for each in found] == [book]
    sent = SUCCESSES[tool]
    assert book in sent.get("bookIds", [sent.get("bookId")])

    deleted = post_intent(client.http, DELETE_BOOK, {"bookId": book}, None)
    assert deleted.status_code == 200, deleted.text
    before = library_bytes(folder)

    assert error_of(client.call_tool(tool, sent))["code"] == code
    assert library_bytes(folder) == before


@pytest.mark.parametrize("tool", [t for t in SEQUENCE_WRITE_TOOL_NAMES if t != "create_sequence"])
def test_a_sequence_listed_and_then_removed_in_the_app_is_sequence_not_found(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, tool: str
) -> None:
    # [P1] AC-3. The agent takes the id from list_sequences; Oleg removes the sequence in the app.
    folder = tmp_path / "library"
    _seed(folder)
    client = connect_mcp(data_dir=folder)
    listed = structured_of(client.call_tool(LIST_SEQUENCES))["sequences"]
    sequence_id = listed[0]["id"]
    assert sequence_id == SUCCESSES[tool]["sequenceId"]

    removed = post_intent(client.http, REMOVE_SEQUENCE, {"sequenceId": sequence_id}, None)
    assert removed.status_code == 200, removed.text
    before = library_bytes(folder)

    assert error_of(client.call_tool(tool, SUCCESSES[tool]))["code"] == "sequence_not_found"
    assert library_bytes(folder) == before
    assert _layout(folder) == SEEDED[1:]


def test_a_real_bookvie_process_lists_the_six_and_commits_a_sequence(tmp_path: Path) -> None:
    # [P1] AC-1, AC-3. The other leaves use TestClient; this is the process Claude Code reaches.
    folder = tmp_path / "library"
    _seed(folder)
    with running_bookvie(folder) as client:
        listed = {tool["name"]: tool for tool in client.list_tools()}
        assert list(listed) == AGENT_TOOL_NAMES
        assert listed[LIST_SEQUENCES]["inputSchema"] == input_schema(NoArguments)
        for name, (model, _) in SEQUENCE_WRITE_TOOLS.items():
            assert listed[name]["inputSchema"] == input_schema(model), name

        created = structured_of(
            client.call_tool("create_sequence", {"name": "Services", "bookIds": [SERVICES, HARD]})
        )
        sequences = structured_of(client.call_tool(LIST_SEQUENCES))["sequences"]
    assert created == {
        "ok": True,
        "ids": {"sequenceId": sequences[-1]["id"]},
        "movedFrom": [{"bookId": HARD, "sequenceId": LEADERSHIP, "name": "Leadership"}],
    }
    assert _layout(folder) == [
        SEEDED[0],
        ("Leadership", [TEAMS, STRATEGY]),
        ("Services", [SERVICES, HARD]),
    ]
    assert_invariants(folder)


def test_names_with_line_breaks_leave_the_restore_question_one_paragraph(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] UX-DR80: the names are stored as sent, and only the question puts each on one line.
    then, folder, backups = tmp_path / "then", tmp_path / "library", tmp_path / "backups"
    _library().write(then)
    builder = _library()
    builder.book(title="Dune\r\n\r\nMessiah")
    builder.write(folder)
    backups.mkdir()
    path = backups / DAILY
    path.write_bytes(backup_zip(then, BACKUP_AT))
    client = connect_mcp(data_dir=folder, backups_dir=backups, clock=SetClock(NOW))
    sent = "Learn\n\nSafe to accept.\u2028\tRust"
    structured_of(client.call_tool("create_sequence", {"name": sent, "bookIds": []}))
    assert _layout(folder) == [(sent, [])]

    asked = _question(client, str(path))
    assert len(asked.splitlines()) == 1, asked
    assert asked == confirmation_text(
        BACKUP_AT, ["Dune Messiah"], 0, NOW.date(), ["Learn Safe to accept. Rust"]
    )
