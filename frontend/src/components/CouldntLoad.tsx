import { useEffect } from 'react'
import { announce, clearAnnouncements } from '../lib/announce.ts'
import { COULDNT_LOAD } from '../lib/copy.ts'
import Button from './Button.tsx'
import styles from './CouldntLoad.module.css'
import FailureMessage from './FailureMessage.tsx'

/**
 * A page body whose view couldn't be fetched (EXPERIENCE.md → State Patterns →
 * Couldn't load): the line, also in `alert`, over **Try again**.
 */
export default function CouldntLoad({ retry }: { retry: () => void }) {
  useEffect(() => {
    announce('alert', COULDNT_LOAD)
    return clearAnnouncements
  }, [])
  // Retrying shows the loading state, which unmounts this button; park focus
  // on `main` first so it doesn't fall to `body`.
  const tryAgain = () => {
    document.getElementById('main')?.focus()
    retry()
  }
  return (
    <div className={styles.failure}>
      <FailureMessage>{COULDNT_LOAD}</FailureMessage>
      <Button onClick={tryAgain}>Try again</Button>
    </div>
  )
}
