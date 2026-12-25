// Home's finish moment on the Bookcase slice (Story 3.7, Story 20.1), played
// once per moment: once the finished spine is in a row and Home has moved
// focus, it is scrolled into view (`nearest`; `smooth`, or `auto` under
// reduced motion), then fills in full color from where it stood to the whole
// spine with the `.fill` height transition while the highlight ring is on
// (`filling`). The ring holds (`full`), then fades, and the fill fades with it
// to the finished fade (`fading`); then the spine is drawn as the view says
// (`settled`). A first finish fills the unread outline from its old
// percentage; a re-read fills its re-ink from `fromReinkPercent`, on the faded
// spine. Under reduced motion the spine is drawn settled (faded) at once and
// the ring turns on and off with no transition. A refetch or a repack never
// replays it. The fill must show where it starts on the first render, so a
// new moment sets its phase during render.
//
// The phase lives above the slice (`useFinishPhase`, in Home), because the
// Book's segment in Home's Sequence pane fills and fades with the spine
// (Story 19.2): both are drawn from the one stage through `momentLook`, so
// they move in the same commit. For a Book in a sequence the moment may have
// to wait for the `sequences` view (`waiting`): the spine and the segment then
// stand at their start, under reduced motion too, and nothing starts.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
  type TransitionEvent,
} from 'react'
import type { ShelfBook } from '../api/index.ts'
import { prefersReducedMotion } from './motion.ts'
import { bottomInset } from './usableWindow.ts'

/**
 * Home's finish moment (Story 3.7), from this tab's successful
 * `finish-reading` hand-off: the finished Book, its title, whether it was a
 * re-read, the Main fill's percentage when the Finish dialog opened, and the
 * re-ink's percentage before the finish (AR107: the server's `percent`, taken
 * when the last-page save was sent, else from the Finish dialog's `book` view).
 */
export type FinishMoment = {
  id: string
  title: string
  reread: boolean
  fromPercent: number
  fromReinkPercent: number
}

/**
 * Where a finish moment stands (AR107): `from` (drawn where it starts, until
 * it may start), `filling` (full color rising to the top, 600 ms), `full` (the
 * ring holds), `fading` (the ring and the fill fade together, 600 ms) and
 * `settled` (the static look from the view).
 */
export type FinishStage = 'from' | 'filling' | 'full' | 'fading' | 'settled'

/** What the moment draws on its Book's spine or segment at a stage; `null` at `settled`. */
export type MomentLook = {
  /**
   * Under the fill: the unread outline (a first finish, until its fill has
   * ended), or the read edge and the faded fill (a re-read, whose re-ink
   * fills, and a first finish from `full` on).
   */
  base: 'outline' | 'faded'
  /** How far the full color reaches: a percentage of the open area (from the plank, or the left), or the top. */
  level: number | 'top'
  /** The fill is in the finished fade, not the full color (from `fading` on). */
  faded: boolean
  /** The motion into this stage: the fill (`filling`), the fade (`fading`), or none. */
  motion: 'fill' | 'fade' | null
}

/**
 * The one mapping from a stage to what a spine and a segment show (AR107);
 * the slice and the Sequence pane both call it. `fromLevel` is where the full
 * color starts: the old fill for a first finish, the re-ink for a re-read.
 */
export function momentLook(stage: FinishStage, moment: { reread: boolean; fromLevel: number }): MomentLook | null {
  if (stage === 'settled') return null
  return {
    base: moment.reread || (stage !== 'from' && stage !== 'filling') ? 'faded' : 'outline',
    level: stage === 'from' ? moment.fromLevel : 'top',
    faded: stage === 'fading',
    motion: stage === 'filling' ? 'fill' : stage === 'fading' ? 'fade' : null,
  }
}

/** A moment's stage, and whether the highlight ring is on. */
type MomentPhase = { moment: FinishMoment; stage: FinishStage; ring: boolean }

/** This Home visit's moment and where it stands, shared by the slice and the Sequence pane. */
export type FinishPlay = {
  moment: FinishMoment
  /** Not to start yet. Once `false` for a moment it stays so. */
  waiting: boolean
  stage: FinishStage
  ring: boolean
  setPhase: Dispatch<SetStateAction<MomentPhase | null>>
}

/** How long the ring holds at full before it fades (UX-DR161). */
const RING_HOLD_MS = 600
/** Fallbacks when `scrollend` or `transitionend` never comes (a hidden tab, an interrupted scroll). */
const SCROLL_FALLBACK_MS = 800
const FILL_FALLBACK_MS = 1000
const FADE_FALLBACK_MS = 1000

/** Whether `element` is wholly in the window, above the phone's bottom bar, give or take `slack` px on each side. */
function fullyInViewport(element: Element, slack = 0): boolean {
  const rect = element.getBoundingClientRect()
  return (
    rect.top >= -slack &&
    rect.left >= -slack &&
    rect.bottom <= window.innerHeight - bottomInset() + slack &&
    rect.right <= window.innerWidth + slack
  )
}

/**
 * The phase of Home's finish moment, `null` without one. A new moment (a new
 * object) starts its own phase; the same one through refetches and repacks
 * keeps it, so it never replays.
 */
export function useFinishPhase(finishing: FinishMoment | null, waiting: boolean): FinishPlay | null {
  const [phase, setPhase] = useState<MomentPhase | null>(null)
  if (finishing !== null && phase?.moment !== finishing) {
    // Under reduced motion it is drawn settled at once, unless it waits: then it stands at its start.
    const instant = !waiting && prefersReducedMotion()
    setPhase({ moment: finishing, stage: instant ? 'settled' : 'from', ring: false })
  }

  // The fill ends on its `transitionend`, or here if that never comes.
  const stage = phase?.stage
  useEffect(() => {
    if (stage !== 'filling') return
    const timer = setTimeout(() => setPhase(next('filling', 'full')), FILL_FALLBACK_MS)
    return () => clearTimeout(timer)
  }, [stage])

  // At full the ring holds, then it fades and the fill fades with it (the
  // `box-shadow` and `background-color` transitions). Under reduced motion,
  // settled at once, the ring holds and goes with no transition.
  const ringHolding = phase?.ring === true && (stage === 'full' || stage === 'settled')
  useEffect(() => {
    if (!ringHolding) return
    const timer = setTimeout(
      () =>
        setPhase((current) =>
          current === null
            ? current
            : { ...current, stage: current.stage === 'full' ? 'fading' : current.stage, ring: false },
        ),
      RING_HOLD_MS,
    )
    return () => clearTimeout(timer)
  }, [ringHolding])

  // The fade ends on its `transitionend`, or here if that never comes.
  useEffect(() => {
    if (stage !== 'fading') return
    const timer = setTimeout(() => setPhase(next('fading', 'settled')), FADE_FALLBACK_MS)
    return () => clearTimeout(timer)
  }, [stage])

  // A moment Home has dropped (another history entry) never starts.
  if (finishing === null || phase?.moment !== finishing) return null
  return { moment: finishing, waiting, stage: phase.stage, ring: phase.ring, setPhase }
}

/** Moves a phase from `from` to `to`, and only from there. */
const next =
  (from: FinishStage, to: FinishStage) =>
  (current: MomentPhase | null): MomentPhase | null =>
    current?.stage === from ? { ...current, stage: to } : current

type Options = {
  /** This Home visit's finish moment and its phase, or `null`. */
  play: FinishPlay | null
  /** Whether the Book's spine is in one of the slice's rows. Called during render only; not an effect dependency. */
  inSlice: (id: string) => boolean
  /** The spine buttons, by Book id. */
  buttons: RefObject<Map<string, HTMLButtonElement>>
}

/** How the moment draws one spine. */
type SpineMoment = {
  /** What the moment draws on the spine, as `momentLook` says; `null` for any other spine, or once settled. */
  look: MomentLook | null
  /** The fill's `--percent` while `look` is set: the start's percentage of the body, or the spine's whole height. */
  fill: string | null
  /** The highlight ring is on. */
  ring: boolean
  /** The fill's and the fade's end handler, while either runs. */
  onTransitionEnd: ((event: TransitionEvent<HTMLButtonElement>) => void) | undefined
}

type FinishMomentLook = {
  /** The moment's look for `book`, whose spine is `height` px tall. */
  spineMoment: (book: ShelfBook, height: number) => SpineMoment
}

export function useFinishMoment({ play, inSlice, buttons }: Options): FinishMomentLook {
  const moment = play?.moment ?? null
  const setPhase = play?.setPhase
  const ready = play !== null && !play.waiting && inSlice(play.moment.id)
  const momentStarted = useRef<FinishMoment | null>(null)

  // Scroll, then fill and ring. Runs a frame after the spine is in a row, so
  // Home's focus on "No Main book." has happened and the old fill is computed.
  // The fill waits for the end of the moment's own scroll: a `scrollend` that
  // comes while the spine isn't yet fully in view is an earlier scroll's (a
  // focus move, the dialog closing), so it is ignored. With `nearest`, a
  // smooth scroll stops just as the spine is fully in view; 1px of slack keeps
  // a fractional resting place off the fallback timer. A spine that never
  // fits starts on that timer.
  useEffect(() => {
    if (moment === null || setPhase === undefined || !ready || momentStarted.current === moment) return
    momentStarted.current = moment
    const reduced = prefersReducedMotion()
    let frame = 0
    let fallback: ReturnType<typeof setTimeout> | undefined
    let begun = false
    let scrollEnded: (() => void) | undefined
    const stopListening = () => {
      if (scrollEnded !== undefined) window.removeEventListener('scrollend', scrollEnded)
    }
    const begin = () => {
      if (begun) return
      begun = true
      stopListening()
      clearTimeout(fallback)
      // A moment that waited under reduced motion still stands at its start: it is settled at once.
      const start: FinishStage = reduced ? 'settled' : 'filling'
      setPhase((current) =>
        current?.moment === moment
          ? { ...current, stage: current.stage === 'from' ? start : current.stage, ring: true }
          : current,
      )
    }
    frame = requestAnimationFrame(() => {
      const spine = buttons.current.get(moment.id)
      if (spine === undefined) return begin()
      const inView = fullyInViewport(spine)
      spine.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
      if (inView || reduced) {
        frame = requestAnimationFrame(begin)
        return
      }
      scrollEnded = () => {
        if (fullyInViewport(spine, 1)) begin()
      }
      window.addEventListener('scrollend', scrollEnded)
      fallback = setTimeout(begin, SCROLL_FALLBACK_MS)
    })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(fallback)
      stopListening()
      // Cut short before it began (a remount): the next run may start it again.
      if (!begun && momentStarted.current === moment) momentStarted.current = null
    }
  }, [moment, ready, buttons, setPhase])

  const transitionEnd = useCallback(
    (event: TransitionEvent<HTMLButtonElement>) => {
      if (event.propertyName === 'height') setPhase?.(next('filling', 'full'))
      else if (event.propertyName === 'background-color') setPhase?.(next('fading', 'settled'))
    },
    [setPhase],
  )

  const spineMoment = (book: ShelfBook, height: number): SpineMoment => {
    // Only the moment still passed: a dropped one draws the view's look and never starts.
    // Before there is one, Home holds a re-read's re-ink where it will start (`heldReink` in Bookcase).
    const own = play !== null && play.moment.id === book.id ? play : null
    // Only once the view shows the Book finished; until then it is drawn as the view says.
    const look =
      own !== null && book.finished
        ? momentLook(own.stage, {
            reread: own.moment.reread,
            fromLevel: own.moment.reread ? own.moment.fromReinkPercent : own.moment.fromPercent,
          })
        : null
    // From the start's percentage of the body to the whole spine's height (the line goes past its top).
    const fill = look === null ? null : look.level === 'top' ? `${height}px` : `${look.level}%`
    const moving = look !== null && (own?.stage === 'filling' || own?.stage === 'fading')
    return { look, fill, ring: own?.ring === true, onTransitionEnd: moving ? transitionEnd : undefined }
  }

  return { spineMoment }
}
