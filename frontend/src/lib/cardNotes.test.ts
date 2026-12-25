import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  BLOCK_NOTES,
  blockNotes,
  boxMatches,
  boxMatchPill,
  CARD_NOTE_SAVED,
  cardNoteBoxName,
  cardNoteCount,
  cardNotesCountLine,
  cardNotesHeading,
  cardNotesPath,
  highlightParts,
  noNotesMatchCopy,
  noteMatches,
  notesMatchCopy,
  scopeChipRemoveName,
  seeCardNotesLabel,
  seeCardNotesName,
  editNoteName,
  NO_CARD_NOTES,
  noteAfterDelete,
  notePrefill,
  pageField,
  pageRef,
  openInPileName,
  pileAnnouncement,
  pileCards,
  phoneCardNotesLabel,
  pilePosition,
  pileStart,
  shelfCountLine,
  shuffled,
} from './cardNotes.ts'

describe('pageRef', () => {
  it('shows one page as p.N', () => {
    assert.equal(pageRef(42, null), 'p.42')
  })

  it('shows a range as pp.N–M with an en dash', () => {
    assert.equal(pageRef(42, 45), 'pp.42–45')
  })
})

describe('notePrefill', () => {
  it('prefills the current page', () => {
    assert.equal(notePrefill(212), '212')
  })

  it('prefills at least 1', () => {
    assert.equal(notePrefill(0), '1')
  })

  it('is empty without a current Reading', () => {
    assert.equal(notePrefill(null), '')
  })
})

describe('cardNotesHeading', () => {
  it('counts the notes', () => {
    assert.equal(cardNotesHeading(4), 'Card notes (4)')
    assert.equal(cardNotesHeading(1), 'Card notes (1)')
  })

  it('has no count with none', () => {
    assert.equal(cardNotesHeading(0), 'Card notes')
  })
})

describe('copy', () => {
  it('pins the lines', () => {
    assert.equal(CARD_NOTE_SAVED, 'Card note saved.')
    assert.equal(NO_CARD_NOTES, 'No card notes yet.')
    assert.equal(BLOCK_NOTES, 3)
  })
})

describe('blockNotes', () => {
  const notes = [{ text: 'Alpha' }, { text: 'beta' }, { text: 'Gamma' }, { text: 'alphabet' }, { text: 'Delta' }]

  it('shows the first three with an empty or whitespace query', () => {
    assert.deepEqual(blockNotes(notes, ''), notes.slice(0, 3))
    assert.deepEqual(blockNotes(notes, '   '), notes.slice(0, 3))
  })

  it('shows every match with a query, ignoring case', () => {
    assert.deepEqual(blockNotes(notes, 'ALPHA'), [notes[0], notes[3]])
    assert.deepEqual(blockNotes(notes, 'a'), notes)
  })

  it('shows nothing when no note matches', () => {
    assert.deepEqual(blockNotes(notes, 'zeta'), [])
  })

  it('trims the query and keeps page order', () => {
    assert.deepEqual(blockNotes(notes, '  alpha '), [notes[0], notes[3]])
  })
})

describe('pageField', () => {
  it('prefills one page as its number', () => {
    assert.equal(pageField(96, null), '96')
  })

  it('prefills a range with an en dash and no prefix', () => {
    assert.equal(pageField(42, 45), '42–45')
  })
})

describe('editNoteName', () => {
  it('names the Edit by its page ref', () => {
    assert.equal(editNoteName(96, null), 'Edit p.96')
    assert.equal(editNoteName(42, 45), 'Edit pp.42–45')
  })
})

describe('noteAfterDelete', () => {
  it('takes the note now shown where the deleted one was', () => {
    assert.equal(noteAfterDelete(['a', 'c', 'd'], 1), 'c')
  })

  it('is null when no note comes after the deleted one', () => {
    assert.equal(noteAfterDelete(['a', 'b'], 2), null)
  })

  it('is null when no note is left', () => {
    assert.equal(noteAfterDelete([], 0), null)
  })
})

describe('noteMatches', () => {
  it('matches a substring ignoring case', () => {
    assert.equal(noteMatches('On the Ice, alone.', 'ICE'), true)
    assert.equal(noteMatches('Fear is the mind-killer.', 'ice'), false)
  })

  it('matches regex characters literally', () => {
    assert.equal(noteMatches('See p.4(2) here', 'p.4('), true)
    assert.equal(noteMatches('See p442 here', 'p.4'), false)
  })

  it('filters nothing on a blank query, and trims the query', () => {
    assert.equal(noteMatches('Anything', '   '), true)
    assert.equal(noteMatches('Anything', ''), true)
    assert.equal(noteMatches('The spice', '  spice '), true)
  })
})

describe('highlightParts', () => {
  it('marks each match in the note’s own casing', () => {
    assert.deepEqual(highlightParts('Ice and ice', 'ICE'), [
      { text: 'Ice', mark: true },
      { text: ' and ', mark: false },
      { text: 'ice', mark: true },
    ])
  })

  it('keeps the text around a match', () => {
    assert.deepEqual(highlightParts('On the Ice, alone.', 'ice'), [
      { text: 'On the ', mark: false },
      { text: 'Ice', mark: true },
      { text: ', alone.', mark: false },
    ])
  })

  it('matches regex characters literally', () => {
    assert.deepEqual(highlightParts('a.b(c) a*b', '.b('), [
      { text: 'a', mark: false },
      { text: '.b(', mark: true },
      { text: 'c) a*b', mark: false },
    ])
  })

  it('gives the whole text unmarked on a blank query or no match', () => {
    assert.deepEqual(highlightParts('Fear', '  '), [{ text: 'Fear', mark: false }])
    assert.deepEqual(highlightParts('Fear', 'zzz'), [{ text: 'Fear', mark: false }])
  })

  it('marks a match that is the whole text', () => {
    assert.deepEqual(highlightParts('spice', 'SPICE'), [{ text: 'spice', mark: true }])
  })

  it('marks nothing rather than the wrong letters when lower-casing changes the length', () => {
    // 'İ'.toLowerCase() is two code units, so an index into the lower-cased text would land one letter late.
    assert.deepEqual(highlightParts('İstanbul', 'stan'), [{ text: 'İstanbul', mark: false }])
  })
})

describe('search copy', () => {
  it('counts notes, singular for one', () => {
    assert.equal(notesMatchCopy(2), '2 notes match.')
    assert.equal(notesMatchCopy(1), '1 note matches.')
    assert.equal(notesMatchCopy(0), '0 notes match.')
  })

  it('quotes the trimmed query with curly quotes when nothing matches', () => {
    assert.equal(noNotesMatchCopy('  zzz '), 'No card notes contain “zzz”.')
  })
})

describe('the links into the Card notes page', () => {
  it('labels and names the Main book card’s count link', () => {
    assert.equal(seeCardNotesLabel(7), 'See card notes · 7')
    assert.equal(seeCardNotesName(7), 'See card notes, 7 notes')
    assert.equal(seeCardNotesName(1), 'See card notes, 1 note')
    assert.equal(seeCardNotesLabel(0), 'See card notes')
    assert.equal(seeCardNotesName(0), 'See card notes')
  })

  it('counts the notes in the phone’s one text and name', () => {
    assert.equal(phoneCardNotesLabel(4), '4 card notes')
    assert.equal(phoneCardNotesLabel(1), '1 card note')
    assert.equal(phoneCardNotesLabel(0), 'See card notes')
  })

  it('routes to the scoped or unscoped page', () => {
    assert.equal(cardNotesPath(), '/card-notes')
    assert.equal(cardNotesPath('abc-1'), '/card-notes?book=abc-1')
  })

  it('names the scope chip’s remove button', () => {
    assert.equal(scopeChipRemoveName('Dune'), 'Remove In Dune')
  })
})

describe('the pile', () => {
  const notes = [
    { id: 'a', text: 'Fear is the mind-killer.', pageStart: 12, pageEnd: null },
    { id: 'b', text: 'A beginning is the time.', pageStart: 42, pageEnd: 45 },
    { id: 'c', text: 'The spice must flow.', pageStart: 96, pageEnd: null },
    { id: 'd', text: 'The mystery of life.', pageStart: 300, pageEnd: null },
  ]

  it('names a page-ref chip for one page or a range', () => {
    assert.equal(openInPileName(42, null), 'Open p.42 in the pile')
    assert.equal(openInPileName(42, 45), 'Open pp.42–45 in the pile')
  })

  it("reads the pile's place", () => {
    assert.equal(pilePosition(2, 4), '2 of 4')
  })

  it('announces a move with the page ref and the text, adding no period', () => {
    assert.equal(pileAnnouncement(1, 4, notes[0]!), 'Note 1 of 4, p.12: Fear is the mind-killer.')
    assert.equal(pileAnnouncement(2, 4, notes[1]!), 'Note 2 of 4, pp.42–45: A beginning is the time.')
    assert.equal(pileAnnouncement(1, 1, { ...notes[0]!, text: 'no period' }), 'Note 1 of 1, p.12: no period')
  })

  it('starts at the note’s index among all of them, else 0', () => {
    assert.equal(pileStart(notes), 0)
    assert.equal(pileStart(notes, 'c'), 2)
    assert.equal(pileStart(notes, 'd'), 3)
    assert.equal(pileStart(notes, 'gone'), 0)
    assert.equal(pileStart([], 'a'), 0)
  })

  it('shuffles into a permutation of a copy, leaving the input untouched', () => {
    const before = [...notes]
    const result = shuffled(notes)
    assert.deepEqual(notes, before)
    assert.notEqual(result, notes)
    assert.deepEqual(
      result.map((note) => note.id).sort(),
      notes.map((note) => note.id),
    )
  })

  it('is deterministic with an injected source', () => {
    const source = () => {
      let calls = 0
      return () => [0.1, 0.7, 0.3][calls++ % 3]!
    }
    const first = shuffled(notes, source()).map((note) => note.id)
    const second = shuffled(notes, source()).map((note) => note.id)
    assert.deepEqual(first, second)
    // i=3: j=floor(0.1*4)=0 → d b c a; i=2: j=floor(0.7*3)=2 → same; i=1: j=floor(0.3*2)=0 → b d c a
    assert.deepEqual(first, ['b', 'd', 'c', 'a'])
  })

  it('keeps an empty or one-note pile as it is', () => {
    assert.deepEqual(shuffled([]), [])
    assert.deepEqual(
      shuffled([notes[0]!], () => 0.99),
      [notes[0]],
    )
  })
})

// Story 14.2 See my card notes as boxes: the pile step, the count copy and the box's name.
describe('pileCards', () => {
  it('steps 1, 3, 5 and 7 cards at 1, 2–5, 6–20 and 21+ notes, and none at 0', () => {
    const steps = [0, 1, 2, 5, 6, 20, 21, 100].map((count) => [count, pileCards(count)])
    assert.deepEqual(steps, [
      [0, 0],
      [1, 1],
      [2, 3],
      [5, 3],
      [6, 5],
      [20, 5],
      [21, 7],
      [100, 7],
    ])
  })
})

describe('cardNoteCount and cardNoteBoxName', () => {
  it('reads "1 card note" for one and "N card notes" otherwise', () => {
    assert.equal(cardNoteCount(1), '1 card note')
    assert.equal(cardNoteCount(12), '12 card notes')
  })

  it('names a box with its full title and its count', () => {
    assert.equal(cardNoteBoxName('Emma', 1), 'Emma, 1 card note')
    assert.equal(cardNoteBoxName('Dune, Messiah', 12), 'Dune, Messiah, 12 card notes')
  })
})

describe('cardNotesCountLine', () => {
  const group = (count: number) => ({ notes: Array.from({ length: count }, (_, n) => n) })

  it('sums the notes over the groups and counts the Books', () => {
    assert.equal(cardNotesCountLine([21, 1, 5, 2, 6, 20].map(group)), '55 card notes in 6 Books')
    assert.equal(cardNotesCountLine([group(12)]), '12 card notes in 1 Book')
  })

  it('reads one note in one Book in the singular', () => {
    assert.equal(cardNotesCountLine([group(1)]), '1 card note in 1 Book')
  })
})

// Story 14.4 Search the boxes: each box's matches, its pill and name, and the shelf sentence.
describe('boxMatches and boxMatchPill', () => {
  const notes = ['A habit', 'Every HABIT', 'a line', 'Small habits'].map((text) => ({ text }))

  it('is null for a blank or spaces-only query', () => {
    assert.equal(boxMatches(notes, ''), null)
    assert.equal(boxMatches(notes, '   '), null)
  })

  it("counts the notes the List's matcher keeps, ignoring case, on the trimmed query", () => {
    assert.equal(boxMatches(notes, 'habit'), 3)
    assert.equal(boxMatches(notes, '  HaBiT  '), 3)
    assert.equal(boxMatches(notes, 'habits'), 1)
    assert.equal(boxMatches(notes, 'zettel'), 0)
  })

  it('reads "M of N"', () => {
    assert.equal(boxMatchPill(3, 12), '3 of 12')
    assert.equal(boxMatchPill(12, 12), '12 of 12')
    assert.equal(boxMatchPill(1, 1), '1 of 1')
  })
})

describe('cardNoteBoxName during a search', () => {
  it('carries the match in every form', () => {
    assert.equal(cardNoteBoxName('Atomic Habits', 12, 3), 'Atomic Habits, 3 of 12 card notes match')
    assert.equal(cardNoteBoxName('Deep Work', 12, 1), 'Deep Work, 1 of 12 card notes matches')
    assert.equal(cardNoteBoxName('Walden', 1, 1), 'Walden, 1 of 1 card note matches')
    assert.equal(cardNoteBoxName('Tiny Habits', 12, 12), 'Tiny Habits, 12 of 12 card notes match')
    assert.equal(cardNoteBoxName('Refactoring', 4, 0), 'Refactoring, 4 card notes, no match')
    assert.equal(cardNoteBoxName('Walden', 1, 0), 'Walden, 1 card note, no match')
  })

  it('reads the count with no search', () => {
    assert.equal(cardNoteBoxName('Dune', 12, null), 'Dune, 12 card notes')
    assert.equal(cardNoteBoxName('Dune', 12), 'Dune, 12 card notes')
  })
})

describe('shelfCountLine', () => {
  const group = (texts: string[]) => ({ notes: texts.map((text) => ({ text })) })
  const shelf = [group(['A habit', 'a line', 'Small habits']), group(['a line']), group(['Every HABIT', 'the woods'])]

  it('reads the totals for a blank or spaces-only query', () => {
    assert.equal(shelfCountLine(shelf, ''), '6 card notes in 3 Books')
    assert.equal(shelfCountLine(shelf, '   '), '6 card notes in 3 Books')
  })

  it('counts the matching notes and the Books holding them, quoting the trimmed text as typed', () => {
    assert.equal(shelfCountLine(shelf, 'habit'), '3 card notes in 2 Books contain “habit”.')
    assert.equal(shelfCountLine(shelf, '  HaBiT  '), '3 card notes in 2 Books contain “HaBiT”.')
    assert.equal(shelfCountLine(shelf, 'habits'), '1 card note in 1 Book contains “habits”.')
    assert.equal(
      shelfCountLine([group(['A habit', 'Small habits'])], 'habit'),
      '2 card notes in 1 Book contain “habit”.',
    )
    assert.equal(shelfCountLine(shelf, ' WOODS '), '1 card note in 1 Book contains “WOODS”.')
  })

  it('reads the no-match line when nothing matches', () => {
    assert.equal(shelfCountLine(shelf, ' zettel '), 'No card notes contain “zettel”.')
    assert.equal(shelfCountLine(shelf, 'zettel'), noNotesMatchCopy('zettel'))
  })
})
