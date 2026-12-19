"""``domain/up_next``: the only writer of Up next, its flag and its mark, and the fill's rule (unit).

Story 19.3, and Epic 19 retro item 126 for the mark that a finish put the Book there.

The fill's table, the writers and the views run through the API in
``test_up_next_fill.py``; here are the rule on its own (what it returns, that
it writes nothing, that it needs the Main book), the two writers, the flag's and
the mark's invariants, and a guard that no other module assigns a field (AR97).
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
FIELDS = {"up_next_book_id", "up_next_chosen_by_hand", "up_next_filled_by_finish"}

READ, MAIN, NEXT, LAST, ELSEWHERE, ALONE = "read", "main", "next", "last", "elsewhere", "alone"


def _library(
    up_next: str | None = None,
    chosen: bool = False,
    main: str | None = MAIN,
    filled: bool = False,
) -> Library:
    """One sequence of READ (finished), MAIN, NEXT and LAST, one of ELSEWHERE; ALONE is in none."""
    builder = LibraryBuilder()
    for book in (READ, MAIN, NEXT, LAST, ELSEWHERE, ALONE):
        builder.book(id=book, title=book)
    builder.reading(READ, current_page=300, finish_date="2026-03-20", finished_pages=300)
    builder.reading(MAIN, current_page=200)
    builder.main(main)
    builder.sequence("One", [READ, MAIN, NEXT, LAST])
    builder.sequence("Two", [ELSEWHERE])
    return builder.up_next(up_next, chosen_by_hand=chosen, filled_by_finish=filled).build()


def _slot(library: Library) -> tuple[str | None, bool, bool]:
    """Up next, whether it was chosen by hand, and whether a finish put it there."""
    return (
        library.up_next_book_id,
        library.up_next_chosen_by_hand,
        library.up_next_filled_by_finish,
    )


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
    ("up_next", "chosen", "filled", "expected"),
    [
        (None, False, False, (NEXT, None)),
        (ELSEWHERE, False, False, (NEXT, ELSEWHERE)),
        (ELSEWHERE, False, True, (NEXT, ELSEWHERE)),
        (LAST, False, False, (NEXT, LAST)),
        (LAST, False, True, (NEXT, LAST)),
        (ELSEWHERE, True, False, None),
        (ALONE, False, False, None),
        (ALONE, False, True, (NEXT, ALONE)),
        (ALONE, True, False, None),
        (NEXT, False, False, None),
        (NEXT, False, True, None),
        (NEXT, True, False, None),
    ],
)
def test_the_fill_names_the_next_book_and_the_one_it_pushes_out_or_leaves_up_next(
    up_next: str | None, chosen: bool, filled: bool, expected: tuple[str, str | None] | None
) -> None:
    assert _fill(_library(up_next, chosen, filled=filled)) == expected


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


# How a Book comes to Up next: by hand, by a finish, or parked by a start or a pause.
WAYS = [(True, False), (False, True), (False, False)]


@pytest.mark.parametrize("before", WAYS)
@pytest.mark.parametrize("after", WAYS)
def test_putting_a_book_in_up_next_sets_the_pointer_the_flag_and_the_mark(
    before: tuple[bool, bool], after: tuple[bool, bool]
) -> None:
    chosen, filled = after
    # Over another Book, and on the Book already there.
    for there in (ELSEWHERE, NEXT):
        library = _library(there, before[0], filled=before[1])
        put_up_next(library, NEXT, chosen_by_hand=chosen, filled_by_finish=filled)
        assert _slot(library) == (NEXT, chosen, filled)


@pytest.mark.parametrize(("chosen", "filled"), WAYS)
def test_clearing_empties_up_next_only_when_it_holds_the_book(chosen: bool, filled: bool) -> None:
    library = _library(ELSEWHERE, chosen, filled=filled)
    clear_up_next(library, NEXT)
    assert _slot(library) == (ELSEWHERE, chosen, filled)
    clear_up_next(library, ELSEWHERE)
    assert _slot(library) == (None, False, False)


def test_an_empty_up_next_cant_be_chosen_by_hand() -> None:
    check_invariants(_library())
    check_invariants(_library(ELSEWHERE, True))
    with pytest.raises(InvariantViolation) as violation:
        check_invariants(_library(None, True))
    assert violation.value.rule == "up_next_chosen_needs_up_next"


@pytest.mark.parametrize(
    ("up_next", "chosen", "rule"),
    [
        (None, False, "up_next_filled_needs_up_next"),
        (ELSEWHERE, True, "up_next_filled_not_chosen"),
    ],
)
def test_a_finish_cant_have_filled_an_empty_up_next_or_one_chosen_by_hand(
    up_next: str | None, chosen: bool, rule: str
) -> None:
    check_invariants(_library(ELSEWHERE, filled=True))
    with pytest.raises(InvariantViolation) as violation:
        check_invariants(_library(up_next, chosen, filled=True))
    assert violation.value.rule == rule


# --- the guard -------------------------------------------------------------------


def _writes(tree: ast.AST) -> set[str]:
    """Which of :data:`FIELDS` the code assigns: ``x.field = …`` in any form, a keyword
    argument, or the field's name as a string (``setattr``, or a ``model_copy`` update).

    ``BookDetailView`` has fields of the same names, so its own keywords don't count.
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
    # A new library starts with all three; nothing else in the model sets them.
    assert _writes(_without_empty(trees["domain/model.py"])) == FIELDS
    writers = {name: written for name, tree in trees.items() if (written := _writes(tree))}
    assert writers == {THE_WRITER: FIELDS}


@pytest.mark.parametrize(
    "source",
    [
        "library.up_next_book_id = None",
        "library.main_book_id, library.up_next_book_id = None, book_id",
        "library.up_next_chosen_by_hand |= True",
        "library.up_next_filled_by_finish = True",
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
