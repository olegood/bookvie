"""``bookvie`` for the e2e suite, with test seams production doesn't have.

``python -m tests.seamed_server <bookvie args>`` runs :func:`bookvie.cli.main`
exactly as the ``bookvie`` command does, after applying the seams named in
the environment (``frontend/e2e/fixtures.ts`` ``startServer``'s ``seams``):

- ``BOOKVIE_E2E_FAIL_REMOVE=1``: once the store is open (so the startup sweep
  still runs), every delete through the filesystem seam fails, as
  :class:`tests.helpers.FaultyFs` ``("remove")`` does in the API tests. A
  restore's post-commit cleanup then fails (Story 2.2 AC-10).
- ``BOOKVIE_E2E_MAX_UPLOAD_BYTES=<n>``: the restore upload limit (AD-14) is
  ``n`` bytes instead of 1 GiB, so a real browser can upload past it, and past
  the body cap's framing slack, in a test (Story 2.3).

The seams patch modules in this process only; nothing in ``bookvie`` reads
these variables.
"""

import os
import sys

import bookvie.store.restore as unpack
from bookvie.cli import main
from bookvie.store import Store
from tests.helpers import FaultyFs


def apply_seams(env: os._Environ[str] | dict[str, str]) -> None:
    """Patch what ``env`` names; see the module docstring."""
    if env.get("BOOKVIE_E2E_FAIL_REMOVE") == "1":
        open_store = Store.open

        def open_with_faulty_removes(*args, **kwargs) -> Store:
            store = open_store(*args, **kwargs)
            store.fs = FaultyFs("remove")
            return store

        Store.open = open_with_faulty_removes  # type: ignore[method-assign]
    limit = env.get("BOOKVIE_E2E_MAX_UPLOAD_BYTES")
    if limit is not None:
        unpack.MAX_UPLOAD_BYTES = int(limit)


if __name__ == "__main__":
    apply_seams(os.environ)
    sys.exit(main(sys.argv[1:]))
