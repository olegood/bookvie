"""Story 2.3, Epic 2 retro item 18 (atdd-checklist-2-3 AC-4 follow-up): a failed undo.

A restore whose cover copy-in fails removes the covers it already wrote
(AD-12, ``test_restore.py``'s
``test_a_fault_writing_a_later_cover_removes_the_covers_already_written``).
Here that undo fails too: :meth:`Store._remove_covers` logs each failed
removal and goes on, the restore is still 503 ``couldnt_save`` with
``library.json`` as before, and the leftover cover, which nothing
references, is swept at the next start. The seeds and the failing cover
write are ``test_restore.py``'s.
"""

from pathlib import Path

import pytest

from bookvie.store import Store
from tests.helpers import (
    COULDNT_SAVE_BODY,
    api_client,
    covers_in,
    library_bytes,
    post_restore,
    staging_in,
)
from tests.test_restore import (
    DUNE_COVER,
    PIRANESI_COVER,
    _export,
    _FailingCoverWrite,
    _seed_rich,
    _seed_target,
)


class _FailingCoverWriteAndUndo(_FailingCoverWrite):
    """Like :class:`_FailingCoverWrite`, and deleting ``covers/<undo_name>`` fails too.

    The failed write's own temp file is still deleted, so the undo's removal
    is the only delete that fails.
    """

    def __init__(self, data_dir: Path, log: list[str], fail_name: str, undo_name: str) -> None:
        super().__init__(data_dir, log, fail_name)
        self.undo_name = undo_name

    def remove(self, path: Path) -> None:
        if path.parent == self.data_dir / "covers" and path.name == self.undo_name:
            raise OSError(5, "injected cover delete fault")
        super().remove(path)


def test_a_fault_writing_a_later_cover_whose_undo_fails_is_503_logs_and_startup_sweeps_it(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    # The copy-in fails on Piranesi's cover, and the undo can't remove Dune's,
    # already written.
    source = tmp_path / "source"
    covers = _seed_rich(source)
    archive = _export(source)
    assert DUNE_COVER < PIRANESI_COVER
    target = tmp_path / "target"
    _seed_target(target)
    log: list[str] = []
    client = api_client(target, _FailingCoverWriteAndUndo(target, log, PIRANESI_COVER, DUNE_COVER))
    library_before = library_bytes(target)
    covers_before = covers_in(target)

    response = post_restore(client, archive)

    assert response.status_code == 503
    assert response.json() == COULDNT_SAVE_BODY
    err = capsys.readouterr().err
    assert "bookvie: couldn't save:" in err
    assert f"bookvie: couldn't delete covers/{DUNE_COVER}: " in err, "the failed undo is logged"
    assert library_bytes(target) == library_before
    assert covers_in(target) == {**covers_before, DUNE_COVER: covers[DUNE_COVER]}, (
        "only Dune's cover, which the undo couldn't remove, is left"
    )
    assert staging_in(target) == []
    titles = [book["title"] for book in client.get("/api/views/catalog").json()["books"]]
    assert titles == ["The Left Hand of Darkness"]

    # Nothing references the leftover, so the next start sweeps it.
    Store.open(target)

    assert covers_in(target) == covers_before
    assert library_bytes(target) == library_before
