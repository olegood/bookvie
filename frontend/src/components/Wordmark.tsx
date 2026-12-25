import { useAppInfo } from '../api/views.ts'
import DevPill from './DevPill.tsx'
import styles from './Wordmark.module.css'

/**
 * The wordmark: in the desktop's top bar, and at the top of Home on the phone.
 * On a server started with `--dev` (app-info says so) it reads "bookvie DEV".
 * Until app-info loads, or if it never does, it looks like production.
 */
export default function Wordmark() {
  const dev = useAppInfo()?.mode === 'dev'
  return (
    <span className={styles.wordmark}>
      <span className={styles.mark} aria-hidden="true" />
      bookvie
      {dev && (
        <>
          {' '}
          <DevPill />
        </>
      )}
    </span>
  )
}
