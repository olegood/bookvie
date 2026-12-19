"""domain layer."""

from .clock import Clock, FakeClock, SystemClock
from .cover_color import spine_color_from_pixels
from .invariants import MAX_SIDE_READS, InvariantViolation, check_invariants
from .model import Book, CardNote, Library, Reading, ReadingSegment, Sequence
from .note_pages import (
    ONE_RANGE_MESSAGE,
    PAGE_REQUIRED_MESSAGE,
    REVERSED_RANGE_MESSAGE,
    page_range_message,
    parse_note_pages,
)
from .ordering import title_key
from .pace import days_left, measured_pace
from .progress import ReadingStatus, current_reading, pages_left, percent, reading_status
from .purpose import normalize_purpose
from .sequences import (
    SequencePlace,
    SequenceProgress,
    first_unfinished,
    is_finished,
    pages_read,
    sequence_books,
    sequence_places,
    sequence_progress,
)
from .up_next import UpNextFill, clear_up_next, fill_after_finish, put_up_next

__all__ = [
    "MAX_SIDE_READS",
    "ONE_RANGE_MESSAGE",
    "PAGE_REQUIRED_MESSAGE",
    "REVERSED_RANGE_MESSAGE",
    "Book",
    "CardNote",
    "Clock",
    "FakeClock",
    "InvariantViolation",
    "Library",
    "Reading",
    "ReadingSegment",
    "ReadingStatus",
    "Sequence",
    "SequencePlace",
    "SequenceProgress",
    "SystemClock",
    "UpNextFill",
    "check_invariants",
    "clear_up_next",
    "current_reading",
    "days_left",
    "fill_after_finish",
    "first_unfinished",
    "is_finished",
    "measured_pace",
    "normalize_purpose",
    "page_range_message",
    "pages_left",
    "pages_read",
    "parse_note_pages",
    "percent",
    "put_up_next",
    "reading_status",
    "sequence_books",
    "sequence_places",
    "sequence_progress",
    "spine_color_from_pixels",
    "title_key",
]
