import { useIntl } from 'react-intl'
import styles from './StatusView.module.css'

export interface ErrorViewProps {
  message: string
}

export function ErrorView({ message }: ErrorViewProps) {
  const intl = useIntl()

  return (
    <div className={styles.container} role="alert">
      <h2 className={styles.title}>{intl.formatMessage({ id: 'status.errorTitle' })}</h2>
      <p className={styles.message}>{message}</p>
    </div>
  )
}
