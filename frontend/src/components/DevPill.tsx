import styles from './DevPill.module.css'

/** "DEV", on a server started with `--dev` only: after the wordmark, and after the phone's "More" heading. */
export default function DevPill() {
  return <span className={styles.pill}>DEV</span>
}
