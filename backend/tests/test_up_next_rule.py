"""``domain/up_next``: the only writer of Up next and its flag, and the fill's rule (Story 19.3, unit).

The fill's table, the writers and the views run through the API in
``test_up_next_fill.py``; here are the rule on its own (what it returns, that
it writes nothing, that it needs the Main book), the two writers, the flag's
invariant, and a guard that no other module assigns either field (AR97).
"""

import ast
from pathlib import Path

import pytest

from bookvie.domain import (
    InvariantViolation,
    Library,
    check_invariants,
    clear_up_next,
    fill_after_finish,
    first_unfinished,
    put_up_next,
)
from tests.builder import LibraryBuilder

PACKAGE_ROOT = Path(__file__).resolve().parents[1] / "bookvie"
THE_WRITER = "domain/up_next.py"
FIELDS = {"up_next_book_id", "up_next_chosen_by_hand"}

READ, MAIN, NEXT, LAST, ELSEWHERE, ALONE = "read", "main", "next", "last", "elsewhere", "alone"


def _library(up_next: str | None = None, chosen: bool = False, main: str | None = MAIN) -> Library:
    """One sequence of READ (finished), MAIN, NEXT and LAST, one of ELSEWHERE; ALONE is in none."""
    builder = LibraryBuilder()
    for book in (READ, MAIN, NEXT, LAST, ELSEWHERE, ALONE):
        builder.book(id=book, title=book)
    builder.reading(READ, current_page=300, finish_date="2026-03-20", finished_pages=300)
    builder.reading(MAIN, current_page=200)
    builder.main(main)
    builder.sequence("One", [READ, MAIN, NEXT, LAST])
    builder.sequence("Two", [ELSEWHERE])
    return builder.up_next(up_next, chosen_by_hand=chosen).build()


def _fill(library: Library, book_id: str = MAIN) -> tuple[str, str | None] | None:
    """The fill as ids, after checking that it wrote nothing."""
    before = library.model_dump_json()
    fill = fill_after_finish(library, book_id)
    assert library.model_dump_json() == before
    if fill is None:
        return None
    return fill.book.id, None if fill.displaced is None else fill.displaced.id


# --- the rule ------------------------------------------------------------------


@pytest.mark.parametrize(
    ("up_next", "chosen", "expected"),
    [
        (None, False, (NEXT, None)),
        (ELSEWHERE, False, (NEXT, ELSEWHERE)),
        (LAST, False, (NEXT, LAST)),
        (ELSEWHERE, True, None),
        (ALONE, False, None),
        (ALONE, True, None),
        (NEXT, False, None),
        (NEXT, True, None),
    ],
)
def test_the_fill_names_the_next_book_and_the_one_it_pushes_out_or_leaves_up_next(
    up_next: str | None, chosen: bool, expected: tuple[str, str | None] | None
) -> None:
    assert _fill(_library(up_next, chosen)) == expected


@pytest.mark.parametrize("book_id", [NEXT, ELSEWHERE, ALONE, "gone"])
def test_only_the_main_book_fills(book_id: str) -> None:
    assert _fill(_library(), book_id) is None


def test_with_no_main_book_nothing_fills() -> None:
    assert _fill(_library(main=None)) is None


def test_the_fill_counts_the_main_book_as_finished_itself() -> None:
    library = _library()
    library.sequences[0].book_ids = [MAIN, READ]
    assert _fill(library) is None
    library.sequences[0].book_ids = [MAIN, READ, LAST]
    assert _fill(library) == (LAST, None)
    # One before it that is still unread comes first.
    library.sequences[0].book_ids = [LAST, MAIN, NEXT]
    assert _fill(library) == (LAST, None)


def test_the_first_unfinished_book_is_from_the_top_and_can_leave_one_out() -> None:
    books = [book for book in _library().books if book.id in (READ, MAIN, NEXT)]
    assert first_unfinished(books) == books[1]
    assert first_unfinished(books, finishing=MAIN) == books[2]
    assert first_unfinished(books[:2], finishing=MAIN) is None
    assert first_unfinished([]) is None


# --- the writers ---------------------------------------------------------------


@pytest.mark.parametrize("chosen", [True, False])
def test_putting_a_book_in_up_next_sets_the_pointer_and_the_flag(chosen: bool) -> None:
    library = _library(ELSEWHERE, not chosen)
    put_up_next(library, NEXT, chosen_by_hand=chosen)
    assert (library.up_next_book_id, library.up_next_chosen_by_hand) == (NEXT, chosen)
    put_up_next(library, NEXT, chosen_by_hand=not chosen)
    assert (library.up_next_book_id, library.up_next_chosen_by_hand) == (NEXT, not chosen)


def test_clearing_empties_up_next_only_when_it_holds_the_book() -> None:
    library = _library(ELSEWHERE, True)
    clear_up_next(library, NEXT)
    assert (library.up_next_book_id, library.up_next_chosen_by_hand) == (ELSEWHERE, True)
    clear_up_next(library, ELSEWHERE)
    assert (library.up_next_book_id, library.up_next_chosen_by_hand) == (None, False)


def test_an_empty_up_next_cant_be_chosen_by_hand() -> None:
    check_invariants(_library())
    check_invariants(_library(ELSEWHERE, True))
    with pytest.raises(InvariantViolation) as violation:
        check_invariants(_library(None, True))
    assert violation.value.rule == "up_next_chosen_needs_up_next"


# --- the guard -------------------------------------------------------------------


def _writes(tree: ast.AST) -> set[str]:
    """Which of :data:`FIELDS` the code assigns: ``x.field = …`` in any form, a keyword
    argument, or the field's name as a string (``setattr``, or a ``model_copy`` update).

    ``BookDetailView`` has a field of the same name, so its own keywords don't count.
    """
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and not isinstance(node.ctx, ast.Load):
            found.add(node.attr)
        elif isinstance(node, ast.Call):
            if not (isinstance(node.func, ast.Name) and node.func.id == "BookDetailView"):
                found.update(keyword.arg for keyword in node.keywords)
        elif isinstance(node, ast.Constant) and isinstance(node.value, str):
            found.add(node.value)
    return found & FIELDS


def _without_empty(tree: ast.Module) -> ast.FunctionDef:
    """Takes ``Library.empty()`` out of ``domain/model.py``'s tree, and returns it."""
    (library,) = [n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "Library"]
    (empty,) = [n for n in library.body if isinstance(n, ast.FunctionDef) and n.name == "empty"]
    library.body.remove(empty)
    return empty


def test_no_module_outside_domain_up_next_assigns_up_next_or_its_flag() -> None:
    trees = {
        path.relative_to(PACKAGE_ROOT).as_posix(): ast.parse(path.read_text(encoding="utf-8"))
        for path in sorted(PACKAGE_ROOT.rglob("*.py"))
    }
    # A new library starts with both; nothing else in the model sets them.
    assert _writes(_without_empty(trees["domain/model.py"])) == FIELDS
    writers = {name: written for name, tree in trees.items() if (written := _writes(tree))}
    assert writers == {THE_WRITER: FIELDS}


@pytest.mark.parametrize(
    "source",
    [
        "library.up_next_book_id = None",
        "library.main_book_id, library.up_next_book_id = None, book_id",
        "library.up_next_chosen_by_hand |= True",
        "setattr(library, 'up_next_book_id', book_id)",
        "library.model_copy(update={'up_next_chosen_by_hand': True})",
        "library.model_copy(update=dict(up_next_book_id=book_id))",
        "Library(up_next_book_id=book_id)",
    ],
)
def test_the_guard_catches_an_assignment(source: str) -> None:
    assert _writes(ast.parse(source))


def test_the_guard_allows_a_read() -> None:
    read = "x = library.up_next_book_id if library.up_next_chosen_by_hand else None"
    assert _writes(ast.parse(read)) == set()
