"""Story 18.2 Edits count as use: the ATDD checklist's green-phase follow-ups (automate).

The secondary branches ``test_recent_edits.py`` leaves out, by criterion:

- AC-1: a cover fetched from a ``coverUrl`` (``add_book``, ``edit_book``) stamps
  the Book.
- AC-3: a conflict and a ``couldnt_save`` through an agent tool stamp nothing.
- AC-5: the stamp is written after the AD-4 store lock is released, and a fault
  creating ``local-state.json``'s temp file is logged once.
- AC-7: an upload report still replaces a malformed file after a skipped stamp.
- AC-9: a restore through ``restore_backup`` leaves ``recentEdits`` byte-identical.
- The ``recentEdits`` writer (``LocalStateWriter.stamp``) at unit level: the later
  time, unknown ids dropped, the other groups kept, a damaged file refused.

The seed, the ids and the readers are ``test_recent_edits.py``'s, imported from there.
"""

import json
from collections.abc import Callable
from datetime import datetime
from pathlib import Path

import pytest

from bookvie.store import CouldntSave
from tests.agent_client import McpClient
from tests.helpers import (
    DUNE_FORM,
    VALID,
    FaultyFs,
    RecordingFs,
    RecordingLock,
    library_bytes,
    post_set_favourite,
    seeded_store,
    stored_book,
    stored_books,
)
from tests.restore_scene import ADDED_IDS, DAILY, PIRANESI_ID, Scene, confirm
from tests.test_agent_backup import LOCAL_STATE
from tests.test_agent_backup_upload import STEP, TODAY_BACKUP, _connect, _state, _uploaded
from tests.test_agent_write import UPDATE
from tests.test_cover_fetch import RecordingFetcher
from tests.test_home_recency import _instants
from tests.test_recent_edits import (
    GONE,
    MAIN,
    NOON,
    OLD_PURPOSE,
    PAUSED,
    TARGET,
    _bookvie_lines,
    _folder,
    _home,
    _ok,
    _seeded,
    _stamps,
    _write_state,
)


@pytest.mark.parametrize("tool", ["add_book", "edit_book"])
def test_ac1_a_cover_fetched_from_a_cover_url_stamps_the_book_like_any_other_edit(
    connect_mcp: Callable[..., McpClient], tmp_path: Path, tool: str
) -> None:
    # [P2] AC-1 (automate). The agent's cover path: add_book and edit_book with a
    # coverUrl, the download answered by a recording fetcher.
    fetcher = RecordingFetcher()
    client = _seeded(connect_mcp, tmp_path, cover_fetcher=fetcher)
    folder = _folder(client)
    before = {stored["id"] for stored in stored_books(folder)}
    form = dict(VALID) if tool == "add_book" else {**DUNE_FORM, "bookId": TARGET}
    answer = client.call_tool(tool, {**form, "coverUrl": "https://covers.example/dune.jpg"})
    (book,) = {stored["id"] for stored in stored_books(folder)} - before or {TARGET}

    # The criterion: the Book whose cover was fetched is stamped with the Clock's now.
    assert _stamps(folder) == {book: NOON}, answer

    _ok(answer)
    assert fetcher.urls == ["https://covers.example/dune.jpg"]
    assert stored_book(folder, book)["coverFile"] is not None


def test_ac3_a_conflict_and_a_couldnt_save_through_an_agent_tool_stamp_nothing(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P2] AC-3 (automate). The route half is in the AC-3 leaf above; here the tools.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    conflict = client.call_tool("mark_side_read", {"bookId": MAIN})
    # Only library.json's rename fails, so a stamp attempted anyway would be written.
    client.http.app.state.store.fs = FaultyFs("replace", only="library.json")
    failed = client.call_tool("edit_purpose", {"bookId": PAUSED, "purpose": "Refactor"})

    # The criterion: neither refusal writes a local-state.json.
    assert not (folder / LOCAL_STATE).exists()

    assert conflict.get("isError") is True, conflict
    assert failed.get("isError") is True, failed
    assert json.loads(failed["content"][0]["text"])["code"] == "couldnt_save"
    assert stored_book(folder, PAUSED)["readings"][-1]["purpose"] == OLD_PURPOSE


def test_ac5_the_stamp_is_written_after_the_store_lock_is_released(
    connect_mcp: Callable[..., McpClient], tmp_path: Path
) -> None:
    # [P1] AC-5 (automate). AR82: the stamp runs outside commit's error mapping and the
    # AD-4 lock. The store's lock and filesystem seam log into one list.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    store = client.http.app.state.store
    log: list[str] = []
    store.lock = RecordingLock(log)
    store.fs = RecordingFs(folder, log)
    answer = post_set_favourite(client.http, TARGET, True)

    # The criterion: library.json is renamed under the lock, local-state.json after it.
    assert log == [
        "lock acquired",
        "replace library.json",
        "lock released",
        f"replace {LOCAL_STATE}",
    ]

    _ok(answer)
    assert _stamps(folder) == {TARGET: NOON}


def test_ac5_a_fault_creating_local_states_temp_file_is_logged_once_and_the_star_commits(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    # [P2] AC-5 (automate). The AC-5 leaf above fails local-state.json's rename; this one
    # fails the step before it, creating the temp file.
    client = _seeded(connect_mcp, tmp_path)
    folder = _folder(client)
    client.http.app.state.store.fs = FaultyFs("create_temp", only=LOCAL_STATE)
    capsys.readouterr()
    answer = post_set_favourite(client.http, TARGET, True)
    err = capsys.readouterr().err

    # The criterion: the skipped stamp is logged, once.
    assert len(_bookvie_lines(err)) == 1, err

    assert answer.status_code == 200, answer.text
    assert answer.json() == {"ok": True}
    assert stored_book(folder, TARGET)["favourite"] is True
    assert not (folder / LOCAL_STATE).exists()
    assert sorted(folder.glob("local-state.json.tmp*")) == []


def test_ac7_an_upload_report_still_replaces_a_malformed_file_after_a_skipped_stamp(
    connect_mcp: Callable[..., McpClient],
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    # [P2] AC-7 (automate). The export half is in the AC-7 leaf above; here the upload
    # report, AD-15's other writer that replaces a malformed file.
    client, folder, backups, clock = _connect(connect_mcp, tmp_path)
    client.call_tool("export_backup")
    malformed = b"{not json"
    (folder / LOCAL_STATE).write_bytes(malformed)
    capsys.readouterr()
    _ok(client.call_tool("update_page", UPDATE))
    assert len(_bookvie_lines(capsys.readouterr().err)) == 1
    assert (folder / LOCAL_STATE).read_bytes() == malformed
    clock.advance(STEP)
    reported = client.answer("record_backup_upload", _uploaded(backups / TODAY_BACKUP))

    # The criterion: the upload report replaced the malformed file with its group alone.
    assert sorted(_state(folder)) == ["autoBackup"], reported

    assert reported.get("isError") is not True, reported


def test_ac9_a_restore_through_the_agent_leaves_recent_edits_byte_identical(
    tmp_path: Path, connect_mcp: Callable[..., McpClient]
) -> None:
    # [P2] AC-9 (automate). The route half is in the AC-9 leaf above; here restore_backup,
    # confirmed. Piranesi is in the backup; the first added Book is not.
    scene = Scene(tmp_path, connect_mcp)
    piranesi_stamp = "2026-11-20T09:00:00+01:00"
    stamps = {PIRANESI_ID: piranesi_stamp, ADDED_IDS[0]: "2026-11-20T09:30:00+01:00"}
    state = json.dumps({"lastExportAt": "2026-10-01T09:30:00+02:00", "recentEdits": stamps})
    (scene.data_dir / LOCAL_STATE).write_text(state)
    stored = (scene.data_dir / LOCAL_STATE).read_bytes()
    done = confirm(scene.modern, scene.path(DAILY))

    # The criterion: local-state.json is byte-identical across the restore.
    assert (scene.data_dir / LOCAL_STATE).read_bytes() == stored, done

    assert library_bytes(scene.data_dir) == scene.backup_library
    touched = _instants(_home(scene.client)["lastTouched"])
    assert touched[PIRANESI_ID] == datetime.fromisoformat(piranesi_stamp)
    assert ADDED_IDS[0] not in touched


# The writer itself (store/local_state), driven on a store's own LocalStateWriter.
WRITER_NOW = datetime.fromisoformat("2026-10-30T12:00:00+01:00")


def test_writer_stamp_keeps_the_later_time_drops_unknown_ids_and_keeps_the_other_groups(
    tmp_path: Path,
) -> None:
    # [P2] AC-2, AC-6, AC-8 (automate): the writer's rules at unit level.
    store = seeded_store(tmp_path)
    (dune,) = [book.id for book in store.library.books]
    later, earlier = "2026-11-15T08:00:00+01:00", "2026-10-01T08:00:00+02:00"
    other_groups = {"lastExportAt": "2026-10-01T09:30:00+02:00", "autoBackup": {"x": 1}}
    _write_state(tmp_path, {**other_groups, "recentEdits": {dune: later, GONE: earlier}})
    store.local_state.stamp(dune, WRITER_NOW, {dune})
    assert _state(tmp_path) == {**other_groups, "recentEdits": {dune: later}}
    _write_state(tmp_path, {"recentEdits": {dune: earlier}})
    store.local_state.stamp(dune, WRITER_NOW, {dune})
    assert _stamps(tmp_path) == {dune: WRITER_NOW}
    (tmp_path / LOCAL_STATE).unlink()
    store.local_state.stamp(dune, WRITER_NOW, {dune})
    assert _state(tmp_path) == {"recentEdits": {dune: WRITER_NOW.isoformat()}}


@pytest.mark.parametrize("damage", ["malformed", "not an object", "unreadable"])
def test_writer_stamp_refuses_a_damaged_file_and_leaves_it_as_it_is(
    tmp_path: Path, damage: str
) -> None:
    # [P2] AC-7 (automate): a damaged file is CouldntSave with nothing written.
    store = seeded_store(tmp_path)
    (dune,) = [book.id for book in store.library.books]
    path = tmp_path / LOCAL_STATE
    if damage == "unreadable":
        path.mkdir()
    else:
        path.write_bytes(b"{not json" if damage == "malformed" else b"[1, 2]\n")
    before = None if damage == "unreadable" else path.read_bytes()

    with pytest.raises(CouldntSave):
        store.local_state.stamp(dune, WRITER_NOW, {dune})

    assert path.is_dir() if before is None else path.read_bytes() == before
    assert sorted(tmp_path.glob("local-state.json.tmp*")) == []
