import { useIntl } from 'react-intl'
import styles from './StatusView.module.css'

export interface LoadingViewProps {
  query: string
}

export function LoadingView({ query }: LoadingViewProps) {
  const intl = useIntl()

  return (
    <div className={styles.container} role="status">
      <div className={styles.spinner} />
      <p className={styles.message}>{intl.formatMessage({ id: 'status.loadingMessage' }, { query })}</p>
    </div>
  )
}
