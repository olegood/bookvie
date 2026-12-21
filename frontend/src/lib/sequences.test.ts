import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { SequenceBook, SequenceView, ShelfBook } from '../api/index.ts'
import {
  addedStatus,
  afterRemoval,
  barValueText,
  bookMeta,
  bookStatus,
  cardLine,
  createdStatus,
  droppedAt,
  movedBy,
  movedStatus,
  moreResults,
  numbersFit,
  numbersLine,
  pagesLeftLine,
  panePlace,
  placeLine,
  progressLine,
  removedStatus,
  removeSequenceLine,
  renamedStatus,
  rowStart,
  segmentFill,
  sequenceFinishStatus,
  sequenceSize,
  takenOutStatus,
  titleResults,
} from './sequences.ts'

const book = (id: string, more: Partial<SequenceBook> = {}): SequenceBook => ({
  id,
  title: `Book ${id}`,
  firstAuthor: 'M. Okafor',
  authorCount: 1,
  pages: 300,
  pagesRead: 0,
  coverFile: null,
  spineColor: '#749076',
  finished: false,
  role: null,
  currentPage: null,
  percent: null,
  sideRead: false,
  ...more,
})

const sequence = (books: SequenceBook[], more: Partial<SequenceView> = {}): SequenceView => ({
  id: 's1',
  name: 'Learn Rust',
  books,
  booksFinished: 0,
  pages: 0,
  pagesRead: 0,
  percent: books.length === 0 ? null : 0,
  pagesLeft: 0,
  nextBookId: null,
  ...more,
})

describe('the numbers', () => {
  const five = sequence(
    ['1', '2', '3', '4', '5'].map((id) => book(id)),
    { booksFinished: 2, pages: 1900, pagesRead: 840, percent: 44 },
  )

  it("are the server's, grouped", () => {
    assert.equal(numbersLine(five), '2 of 5 Books · 840 of 1,900 pages · 44%')
    assert.equal(progressLine(five), '2 of 5 Books finished · 840 of 1,900 pages')
  })

  it('say "Book" and "page" for one', () => {
    const one = sequence([book('1')], { pages: 300, pagesRead: 120, percent: 40 })
    assert.equal(numbersLine(one), '0 of 1 Book · 120 of 300 pages · 40%')
    assert.equal(progressLine(one), '0 of 1 Book finished · 120 of 300 pages')
    assert.equal(numbersLine({ ...one, pages: 1, pagesRead: 0, percent: 0 }), '0 of 1 Book · 0 of 1 page · 0%')
  })

  it('are left out of an empty sequence', () => {
    assert.equal(numbersLine(sequence([])), null)
  })
})

describe('the bar', () => {
  it("reads the server's numbers as one value", () => {
    const five = sequence(
      ['1', '2', '3', '4', '5'].map((id) => book(id)),
      { booksFinished: 2, pages: 1900, pagesRead: 840, percent: 44 },
    )
    assert.equal(barValueText(five), '2 of 5 Books, 840 of 1,900 pages, 44%')
    const one = sequence([book('1')], { pages: 1, pagesRead: 0, percent: 0 })
    assert.equal(barValueText(one), '0 of 1 Book, 0 of 1 page, 0%')
    assert.equal(barValueText(sequence([])), null)
  })

  it('fills a segment to its page, never outside it', () => {
    assert.equal(segmentFill(160, 400), 40)
    assert.equal(segmentFill(0, 400), 0)
    assert.equal(segmentFill(400, 400), 100)
    // The Book lost pages since the page was held.
    assert.equal(segmentFill(400, 300), 100)
  })

  it('has room for the numbers while every segment can be 16px wide, 4px apart', () => {
    assert.equal(numbersFit(96, 5), true)
    assert.equal(numbersFit(95.9, 5), false)
    assert.equal(numbersFit(16, 1), true)
  })
})

describe("the place in Home's pane", () => {
  const books = (role: SequenceBook['role']) => ({ books: [book('1'), book('2', { role }), book('3')] })

  it("is the Main book's, else the Up next Book's, else nothing", () => {
    assert.equal(panePlace(books('main'), null), 'Book 2 of 3')
    assert.equal(panePlace(books('upNext'), null), 'Up next: Book 2 of 3')
    const both = { books: [book('1', { role: 'upNext' }), book('2', { role: 'main' })] }
    assert.equal(panePlace(both, null), 'Book 2 of 2')
    assert.equal(panePlace(books('waiting'), null), null)
  })

  it('is the finished Book right after a finish, whatever is Up next', () => {
    assert.equal(panePlace(books('upNext'), 'Async Rust in Practice'), 'Async Rust in Practice finished')
  })
})

describe('the pages left', () => {
  it('are grouped, and one page is "1 page left"', () => {
    assert.equal(pagesLeftLine(1060), '1,060 pages left')
    assert.equal(pagesLeftLine(1), '1 page left')
  })
})

describe("a card's last line", () => {
  it('names the Main book first, with no button, even when every Book is finished', () => {
    const main = book('2', { role: 'main', currentPage: 160, pages: 400 })
    const expected = { kind: 'book', before: 'Reading now', after: 'p.160 of 400', action: null }
    assert.deepEqual(cardLine(sequence([book('1'), main], { nextBookId: '1' })), { ...expected, book: main })
    const reread = { ...main, finished: true }
    assert.deepEqual(cardLine(sequence([reread])), { ...expected, book: reread })
  })

  it("names the server's next Book, never the first it finds", () => {
    const next = book('2', { pages: 1200 })
    assert.deepEqual(cardLine(sequence([book('1'), next], { nextBookId: '2' })), {
      kind: 'book',
      before: 'Next',
      book: next,
      after: '1,200 pages',
      action: 'Start reading',
    })
  })

  it('resumes a paused next Book, an Up next one included', () => {
    for (const role of ['waiting', 'upNext'] as const) {
      const next = book('1', { role, currentPage: 90, pages: 310 })
      const line = cardLine(sequence([next], { nextBookId: '1' }))
      assert.deepEqual(line, {
        kind: 'book',
        before: 'Next',
        book: next,
        after: 'paused at p.90 of 310',
        action: 'Resume',
      })
    }
  })

  it('says every Book is finished, for several and for one', () => {
    const done = (id: string) => book(id, { finished: true })
    assert.deepEqual(cardLine(sequence([done('1'), done('2'), done('3')])), {
      kind: 'finished',
      text: 'All 3 Books finished. It stays here until you remove it.',
    })
    assert.deepEqual(cardLine(sequence([done('1')])), {
      kind: 'finished',
      text: 'Its Book is finished. It stays here until you remove it.',
    })
  })

  it('says an empty sequence is empty', () => {
    assert.deepEqual(cardLine(sequence([])), { kind: 'empty', text: 'No Books yet.' })
  })
})

describe('a row', () => {
  it('starts or resumes only the next Book, and never the Main book', () => {
    assert.equal(rowStart(book('1'), '1'), 'Start reading')
    assert.equal(rowStart(book('1', { role: 'upNext' }), '1'), 'Start reading')
    assert.equal(rowStart(book('1', { role: 'waiting', currentPage: 9 }), '1'), 'Resume')
    assert.equal(rowStart(book('1', { role: 'main', currentPage: 9 }), '1'), null)
    assert.equal(rowStart(book('1'), '2'), null)
    assert.equal(rowStart(book('1'), null), null)
  })

  const statuses: [Partial<SequenceBook>, string][] = [
    [{}, 'Not started'],
    [{ role: 'main', currentPage: 160, pages: 400 }, 'Main book · p.160 of 400'],
    [{ role: 'upNext' }, 'Up next'],
    [{ role: 'upNext', currentPage: 90, pages: 310 }, 'Up next · paused at p.90 of 310'],
    [{ role: 'waiting', currentPage: 90, pages: 310 }, 'Paused at p.90 of 310'],
    [{ finished: true }, 'Finished'],
    [{ finished: true, role: 'main', currentPage: 12 }, 'Finished · Main book, p.12 of 300'],
    [{ finished: true, role: 'waiting', currentPage: 12 }, 'Finished · paused at p.12 of 300'],
    [{ finished: true, role: 'upNext' }, 'Finished · Up next'],
    [{ finished: true, role: 'upNext', currentPage: 12 }, 'Finished · Up next, paused at p.12 of 300'],
  ]
  for (const [state, words] of statuses) {
    it(`reads "${words}", and ", on the side" after it for a Side read`, () => {
      assert.equal(bookStatus(book('1', state)), words)
      assert.equal(bookStatus(book('1', { ...state, sideRead: true })), `${words}, on the side`)
    })
  }

  it('has the author and the pages', () => {
    assert.equal(bookMeta(book('1', { pages: 1200 })), 'M. Okafor · 1,200 pages')
    assert.equal(bookMeta(book('1', { authorCount: 3, pages: 1 })), 'M. Okafor and 2 others · 1 page')
    assert.equal(bookMeta(book('1', { firstAuthor: '', authorCount: 0 })), '300 pages')
  })
})

describe('places and sizes', () => {
  it('read as sentences', () => {
    assert.equal(placeLine({ name: 'Learn Rust', place: 3, bookCount: 5 }), 'Book 3 of 5 in Learn Rust')
    assert.equal(sequenceSize(5), '5 Books')
    assert.equal(sequenceSize(1), '1 Book')
    assert.equal(sequenceSize(0), '0 Books')
    assert.equal(removeSequenceLine(5), 'Its 5 Books and their readings stay in your library.')
    assert.equal(removeSequenceLine(1), 'Its Book and its readings stay in your library.')
    assert.equal(removeSequenceLine(0), 'It has no Books.')
  })
})

describe("Add a Book's results", () => {
  const listed = (id: string, title: string) =>
    ({ id, title, firstAuthor: 'O. Lind', pages: 100, createdAt: '2026-01-01T00:00:00Z' }) as ShelfBook
  const recipes = Array.from({ length: 20 }, (_, n) => listed(`r${n}`, `Rust Recipes ${20 - n}`))

  it('are the first 8 matches in title order, ignoring case, with numbers by value', () => {
    const { shown, total } = titleResults([listed('x', 'Dune'), ...recipes], ' RUST ')
    assert.deepEqual(
      shown.map((result) => result.title),
      Array.from({ length: 8 }, (_, n) => `Rust Recipes ${n + 1}`),
    )
    assert.equal(total, 20)
  })

  it('are nothing for blank text', () => {
    assert.deepEqual(titleResults(recipes, '  '), { shown: [], total: 0 })
  })

  it('say how many more match, past 8', () => {
    assert.equal(moreResults(20), 'and 12 more. Type more of the title.')
    assert.equal(moreResults(9), 'and 1 more. Type more of the title.')
    assert.equal(moreResults(8), null)
    assert.equal(moreResults(0), null)
  })
})

describe('a new order', () => {
  const ids = ['a', 'b', 'c', 'd']

  it('moves a Book one place', () => {
    assert.deepEqual(movedBy(ids, 'b', -1), ['b', 'a', 'c', 'd'])
    assert.deepEqual(movedBy(ids, 'b', 1), ['a', 'c', 'b', 'd'])
  })

  it('drops a Book in a gap, up or down', () => {
    assert.deepEqual(droppedAt(ids, 'd', 1), ['a', 'd', 'b', 'c'])
    assert.deepEqual(droppedAt(ids, 'a', 3), ['b', 'c', 'a', 'd'])
    assert.deepEqual(droppedAt(ids, 'a', 4), ['b', 'c', 'd', 'a'])
    assert.deepEqual(droppedAt(ids, 'd', 0), ['d', 'a', 'b', 'c'])
  })

  it('is none for its own place, on either side, or a Book that has left', () => {
    assert.equal(droppedAt(ids, 'b', 1), null)
    assert.equal(droppedAt(ids, 'b', 2), null)
    assert.equal(droppedAt(ids, 'z', 2), null)
  })
})

describe('where focus goes after a removal', () => {
  it('is the next one, else the previous one, else none', () => {
    assert.equal(afterRemoval(['a', 'b', 'c'], 'b', ['a', 'c']), 'c')
    assert.equal(afterRemoval(['a', 'b', 'c'], 'c', ['a', 'b']), 'b')
    assert.equal(afterRemoval(['a'], 'a', []), null)
  })

  it('skips the ones another tab has removed, and the removed one while it still shows', () => {
    assert.equal(afterRemoval(['a', 'b', 'c', 'd'], 'b', ['a', 'd']), 'd')
    assert.equal(afterRemoval(['a', 'b'], 'b', ['a', 'b']), 'a')
  })
})

describe('what `status` says', () => {
  it('adds the sequence to a finish, by its finished Books', () => {
    const five = ['1', '2', '3', '4', '5'].map((id) => book(id))
    assert.equal(sequenceFinishStatus(sequence(five, { booksFinished: 3 })), 'Learn Rust: 3 of 5 Books.')
    assert.equal(sequenceFinishStatus(sequence([book('1')], { booksFinished: 1 })), 'Learn Rust: 1 of 1 Book.')
  })

  const rust = sequence([book('1'), book('2')])

  it('after a sequence is created, renamed or removed', () => {
    assert.equal(createdStatus('Learn Rust'), 'Created Learn Rust.')
    assert.equal(renamedStatus('Learn Rust well'), 'Renamed to Learn Rust well.')
    assert.equal(removedStatus('Learn Rust'), 'Removed Learn Rust.')
  })

  it('after a Book is moved or taken out', () => {
    assert.equal(movedStatus('Ownership by Example', rust, '2'), 'Ownership by Example is now Book 2 of 2.')
    assert.equal(movedStatus('Ownership by Example', rust, 'gone'), null)
    assert.equal(takenOutStatus('Ownership by Example', 'Learn Rust'), 'Ownership by Example is out of Learn Rust.')
  })

  it('after a Book joins, with the sequence it left only when the answer names one', () => {
    const joined = 'Systems for Managers is Book 2 of 2 in Learn Rust.'
    const leadership = { sequenceId: 's2', name: 'Leadership' }
    assert.equal(addedStatus('Systems for Managers', rust, '2'), joined)
    assert.equal(
      addedStatus('Systems for Managers', rust, '2', [{ bookId: '2', ...leadership }]),
      `${joined} Moved from Leadership.`,
    )
    assert.equal(addedStatus('Systems for Managers', rust, '2', [{ bookId: '1', ...leadership }]), joined)
    assert.equal(addedStatus('Systems for Managers', rust, 'gone'), null)
    assert.equal(addedStatus('Systems for Managers', undefined, '2'), null)
  })
})
