"""The one commit path every intent goes through.

:func:`commit` runs a change through :meth:`Store.apply` and maps every
failure to the envelope: an :class:`IntentError` raised by the change (a
refusal) passes through; a broken AD-18 rule, a re-validation error or any
unexpected exception is 500 ``couldnt_save``; a failed write is 503
``couldnt_save``. Nothing is committed in any of these cases, and each
``couldnt_save`` logs one ``bookvie: …`` line to stderr.

A change that returns :data:`~bookvie.store.UNCHANGED`, or whose result
equals the current library, commits nothing and succeeds (AD-9's no-op,
decided under the store lock).

After a real commit, the acted-on Book (``touch``) is stamped in
``local-state.json``'s ``recentEdits`` with ``clock.now()`` (Story 18.2,
AR82): after :meth:`Store.apply_reporting` returns, so outside the AD-4 lock
and outside the error mapping, and before the intent answers. A stamp that
fails is logged as one ``bookvie: …`` line and changes nothing else: the
change is committed and the intent answers as it would have.
"""

import sys
from collections.abc import Callable, Mapping

from pydantic import ValidationError

from bookvie.domain import Clock, InvariantViolation, Library
from bookvie.store import CouldntSave, Store, Unchanged

from .contract import IntentError, couldnt_save

Change = Callable[[Library], Library | Unchanged | None]


def log(message: str) -> None:
    print(f"bookvie: {message}", file=sys.stderr, flush=True)


def commit(
    store: Store,
    change: Change,
    new_files: Mapping[str, bytes] | None = None,
    *,
    touch: str | None,
    clock: Clock | None,
) -> Library:
    """Write ``new_files``, apply ``change`` and commit it once, or raise :class:`IntentError`.

    See :meth:`Store.apply` for the AD-12 order of files and the commit.
    ``touch`` is the Book the intent acts on (``None`` stamps nothing, as for
    a delete), and ``clock`` gives the stamp's time.
    """
    try:
        applied = store.apply_reporting(change, new_files)
    except IntentError:
        raise
    except InvariantViolation as exc:
        log(f"couldn't save: library rule {exc.rule} failed: {exc.message}")
        raise couldnt_save(500) from exc
    except ValidationError as exc:
        first = exc.errors()[0]
        where = ".".join(str(part) for part in first["loc"]) or "library"
        log(f"couldn't save: the library is not valid: {where}: {first['msg']}")
        raise couldnt_save(500) from exc
    except CouldntSave as exc:
        log(f"couldn't save: {exc}")
        raise couldnt_save(503) from exc
    except Exception as exc:  # noqa: BLE001 - any failure commits nothing
        log(f"couldn't save: unexpected {type(exc).__name__}: {exc}")
        raise couldnt_save(500) from exc
    if applied.committed and touch is not None:
        _stamp(store, touch, clock)
    return applied.library


def _stamp(store: Store, book_id: str, clock: Clock | None) -> None:
    """Stamp ``book_id`` in ``recentEdits``; any failure is only logged (AR82)."""
    try:
        if clock is None:
            raise ValueError("no Clock was given for the stamp")
        keep = {book.id for book in store.library.books}
        store.local_state.stamp(book_id, clock.now(), keep)
    except Exception as exc:  # noqa: BLE001 - a stamp never fails the intent
        log(f"couldn't record the edit of Book {book_id}: {type(exc).__name__}: {exc}")
