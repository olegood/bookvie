"""The single ordered migration chain (AD-13).

``STEPS[n]`` upgrades a raw document from ``schemaVersion`` n to n + 1. Startup
and restore both run :func:`migrate`. Every persisted-shape change adds exactly
one step and bumps ``CURRENT_VERSION``.
"""

import copy
from collections.abc import Callable

CURRENT_VERSION = 7


def _add_start_page(doc: dict) -> dict:
    """v1 to v2: every stored Reading counts from page 0, since its real start is unknown."""
    for book in doc["books"]:
        for reading in book["readings"]:
            reading["startPage"] = 0
    doc["schemaVersion"] = 2
    return doc


def _add_earlier_segments(doc: dict) -> dict:
    """v2 to v3: every stored Reading is one segment from its ``startPage``, so its pace is unchanged.

    ``earlierSegments`` goes right after ``startPage``, the key order the model writes.
    """
    for book in doc["books"]:
        readings = []
        for reading in book["readings"]:
            upgraded = {}
            for key, value in reading.items():
                upgraded[key] = value
                if key == "startPage":
                    upgraded["earlierSegments"] = []
            readings.append(upgraded)
        book["readings"] = readings
    doc["schemaVersion"] = 3
    return doc


def _add_favourite(doc: dict) -> dict:
    """v3 to v4: no Book is starred yet, so every Book gets ``favourite: false``.

    ``favourite`` goes right after ``spineColor``, the key order the model writes.
    """
    books = []
    for book in doc["books"]:
        upgraded = {}
        for key, value in book.items():
            upgraded[key] = value
            if key == "spineColor":
                upgraded["favourite"] = False
        books.append(upgraded)
    doc["books"] = books
    doc["schemaVersion"] = 4
    return doc


def _add_sequences(doc: dict) -> dict:
    """v4 to v5: there is no sequence yet, so the library gets ``sequences: []``.

    ``sequences`` goes right after ``sideReadBookIds``, the key order the model writes.
    """
    upgraded = {}
    for key, value in doc.items():
        upgraded[key] = value
        if key == "sideReadBookIds":
            upgraded["sequences"] = []
    upgraded["schemaVersion"] = 5
    return upgraded


def _add_up_next_chosen_by_hand(doc: dict) -> dict:
    """v5 to v6: a Book already in Up next counts as chosen by hand, and an empty Up next doesn't.

    ``upNextChosenByHand`` goes right after ``upNextBookId``, the key order the model writes.
    """
    upgraded = {}
    for key, value in doc.items():
        upgraded[key] = value
        if key == "upNextBookId":
            upgraded["upNextChosenByHand"] = value is not None
    upgraded["schemaVersion"] = 6
    return upgraded


def _add_up_next_filled_by_finish(doc: dict) -> dict:
    """v6 to v7: v6 has no field for the mark, so every Up next keeps the protection it had.

    ``upNextFilledByFinish`` goes right after ``upNextChosenByHand``, the key order the model
    writes.
    """
    upgraded = {}
    for key, value in doc.items():
        upgraded[key] = value
        if key == "upNextChosenByHand":
            upgraded["upNextFilledByFinish"] = False
    upgraded["schemaVersion"] = 7
    return upgraded


STEPS: dict[int, Callable[[dict], dict]] = {
    1: _add_start_page,
    2: _add_earlier_segments,
    3: _add_favourite,
    4: _add_sequences,
    5: _add_up_next_chosen_by_hand,
    6: _add_up_next_filled_by_finish,
}


def migrate(doc: dict) -> dict:
    """Run every step from ``doc``'s version up to ``CURRENT_VERSION``, in memory.

    The input is never modified. A step that raises propagates its exception.
    """
    doc = copy.deepcopy(doc)
    version = doc["schemaVersion"]
    while version < CURRENT_VERSION:
        step = STEPS.get(version)
        if step is None:
            raise ValueError(f"no migration step from schemaVersion {version}")
        doc = step(doc)
        version += 1
        if doc.get("schemaVersion") != version:
            raise ValueError(f"the migration step to schemaVersion {version} did not set it")
    return doc
