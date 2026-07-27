import { useIntl } from 'react-intl'
import styles from './StatusView.module.css'

export function EmptyView() {
  const intl = useIntl()

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{intl.formatMessage({ id: 'status.emptyTitle' })}</h2>
      <p className={styles.message}>{intl.formatMessage({ id: 'status.emptyMessage' })}</p>
    </div>
  )
}
