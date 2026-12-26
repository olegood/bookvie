import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Link, matchPath, Outlet, useLocation } from 'react-router'
import { useAppInfo } from '../api/views.ts'
import { regionHost, registerRegion } from '../lib/announce.ts'
import { usePhoneLayout } from '../lib/phoneLayout.ts'
import { leavePile, registerPileHost } from '../lib/pileHost.ts'
import BottomSheet from './BottomSheet.tsx'
import DevPill from './DevPill.tsx'
import ThemeToggle from './ThemeToggle.tsx'
import UpdateNotice from './UpdateNotice.tsx'
import Wordmark from './Wordmark.tsx'
import styles from './AppShell.module.css'

// Stable ref callbacks: an inline one is detached and attached again on every render of the shell, and
// while it is detached a page's mount effect can't clear the region (`clearAnnouncements`).
const statusRef = (element: HTMLDivElement | null) => registerRegion('status', element)
const alertRef = (element: HTMLDivElement | null) => registerRegion('alert', element)

type NavPage = {
  to: string
  label: string
  /** Current on its own address only, not on those below it. */
  end?: boolean
  /** Its icon in the phone's bottom bar; a page without one is in the More sheet. */
  icon?: string
  /** On the phone, the pages without an entry of their own that mark this one. */
  owns?: string
}

/** The one list of links (AD-25), in the desktop's order: the top nav, the bottom bar and the More sheet read it. */
const PAGES: readonly NavPage[] = [
  { to: '/', label: 'Home', end: true, icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  {
    to: '/catalog',
    label: 'Catalog',
    icon: 'M4 20h16M6 20V6h4v14M10 20V4h4v16M15 20l-.5-13 3.5-.5L19.5 20',
    owns: '/book/:bookId',
  },
  { to: '/sequences', label: 'Sequences' },
  { to: '/stats', label: 'Stats' },
  { to: '/card-notes', label: 'Card notes', icon: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 12.5h4' },
  { to: '/backup', label: 'Backup' },
]
const BAR_PAGES = PAGES.filter((page) => page.icon !== undefined)
const MORE_PAGES = PAGES.filter((page) => page.icon === undefined)
const MORE_ICON = 'M5 7h14M5 12h14M5 17h14'

const isAt = ({ to, end = false }: NavPage, pathname: string) => matchPath({ path: to, end }, pathname) !== null

/**
 * One link of the list. On Stats, the Stats link resets to a plain /stats in
 * place of the entry: a route change (no marker), with no history entry added
 * (AD-7). Its own component, so only it re-renders on a location change, not
 * the shell.
 */
function PageLink({
  page,
  className,
  phone = false,
  onFollow,
  children,
}: {
  page: NavPage
  className: string
  phone?: boolean
  onFollow?: (event: MouseEvent<HTMLAnchorElement>) => void
  children: ReactNode
}) {
  const { pathname } = useLocation()
  const current = isAt(page, pathname) || (phone && page.owns !== undefined && matchPath(page.owns, pathname) !== null)
  return (
    <Link
      to={page.to}
      replace={page.to === '/stats' ? pathname === '/stats' : undefined}
      className={className}
      aria-current={current ? 'page' : undefined}
      onClick={onFollow}
    >
      {children}
    </Link>
  )
}

/** A press on a link that opens another tab, which leaves this one as it is. */
const opensElsewhere = (event: MouseEvent) => event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

function BarIcon({ path }: { path: string }) {
  return (
    <svg className={styles.barIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  )
}

/**
 * The phone's bottom bar (DESIGN.md / EXPERIENCE.md → Phone layout → Bottom
 * bar): the `nav` "Main" with Home, Catalog, Card notes and **More**, which
 * opens the More sheet: the other pages, then the Theme toggle. "×", a tap
 * outside, Back or Esc closes the sheet with focus back on **More**. A link
 * closes it before its page renders, since the page's `h1` can't take focus
 * while a modal dialog is open. Growing past the phone layout unmounts the bar
 * and the open sheet with it; focus then goes to `main`, as **More** is gone.
 * The bar stays usable under an open Card notes pile, so each press closes the
 * pile first: with `main` no longer inert, the page's `h1` can take focus.
 */
function BottomBar() {
  const { pathname } = useLocation()
  const dev = useAppInfo()?.mode === 'dev'
  const [open, setOpen] = useState(false)
  const more = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    return () => {
      // Still connected after an ordinary close; gone when the whole bar went.
      if (more.current === null) document.getElementById('main')?.focus()
    }
  }, [open])

  const close = () => {
    flushSync(() => setOpen(false))
    more.current?.focus()
  }

  return (
    <>
      <nav className={styles.bottomBar} aria-label="Main">
        <ul className={styles.barItems}>
          {BAR_PAGES.map((page) => (
            <li key={page.to} className={styles.barItem}>
              <PageLink
                page={page}
                className={styles.barLink}
                phone
                onFollow={(event) => {
                  if (!opensElsewhere(event)) leavePile()
                }}
              >
                <BarIcon path={page.icon!} />
                <span>{page.label}</span>
              </PageLink>
            </li>
          ))}
          <li className={styles.barItem}>
            <button
              ref={more}
              type="button"
              className={styles.barLink}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-current={MORE_PAGES.some((page) => isAt(page, pathname)) ? 'true' : undefined}
              onClick={() => {
                leavePile()
                setOpen(true)
              }}
            >
              <BarIcon path={MORE_ICON} />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
      {open && (
        <BottomSheet title="More" afterTitle={dev && <DevPill />} onClose={close}>
          <ul className={styles.moreItems}>
            {MORE_PAGES.map((page) => (
              <li key={page.to}>
                <PageLink
                  page={page}
                  className={styles.moreLink}
                  onFollow={(event) => {
                    if (!opensElsewhere(event)) flushSync(() => setOpen(false))
                  }}
                >
                  {page.label}
                </PageLink>
              </li>
            ))}
          </ul>
          <div className={styles.moreTheme}>
            <span aria-hidden="true">Theme</span>
            <ThemeToggle />
          </div>
        </BottomSheet>
      )}
    </>
  )
}

/** The desktop's top bar: the wordmark, the `nav` "Main" and the theme toggle. */
function TopBar() {
  return (
    <div className={styles.bar}>
      <Wordmark />
      <nav className={styles.nav} aria-label="Main">
        <ul className={styles.items}>
          {PAGES.map((page) => (
            <li key={page.to} className={styles.item}>
              <PageLink page={page} className={styles.link}>
                {page.label}
              </PageLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.end}>
        <ThemeToggle />
      </div>
    </div>
  )
}

/**
 * The frame every page renders in: header (the skip link, the top bar, then
 * the update notice when this tab's bundle is not the server's version),
 * `main`, the pile's host, and the page's two live regions. In the phone
 * layout there is no top bar: the bottom bar comes after the page instead, and
 * Home shows the wordmark. `main` and what is in it keep their place in the
 * tree in both layouts, so a change of layout never remounts them (AR115).
 *
 * The regions are portalled into one host element outside React's tree (see
 * `regionHost`), so an open modal side panel or dialog can move them inside
 * itself, where they are not inert, and back to the body when it closes.
 */
export default function AppShell({ children }: { children?: ReactNode }) {
  const main = useRef<HTMLElement>(null)
  const phone = usePhoneLayout()
  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    // Focus directly: a hash change would count as a navigation.
    event.preventDefault()
    main.current?.focus()
  }
  return (
    <>
      <header>
        <a href="#main" className={styles.skip} onClick={skipToContent}>
          Skip to content
        </a>
        {!phone && <TopBar />}
        <UpdateNotice />
      </header>
      <main id="main" ref={main} tabIndex={-1} className={styles.main}>
        {children ?? <Outlet />}
      </main>
      {/* The Card notes pile's place, always here (AR118; `lib/usePileFlow`). */}
      <div ref={registerPileHost} />
      {phone && <BottomBar />}
      {createPortal(
        <>
          <div role="status" aria-live="polite" className="visuallyHidden" ref={statusRef} />
          <div role="alert" className="visuallyHidden" ref={alertRef} />
        </>,
        regionHost(),
      )}
    </>
  )
}
