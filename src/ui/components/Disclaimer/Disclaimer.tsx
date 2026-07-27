import type { ReactNode } from 'react'
import styles from './Disclaimer.module.css'

export interface DisclaimerProps {
  children: ReactNode
  className?: string
}

export function Disclaimer({ children, className }: DisclaimerProps) {
  const combinedClassName = className ? `${styles.disclaimer} ${className}` : styles.disclaimer
  return <p className={combinedClassName}>{children}</p>
}
