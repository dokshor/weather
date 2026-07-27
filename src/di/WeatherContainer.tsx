import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { WeatherContainerContext, createDefaultDependencies } from './WeatherContext'
import type { WeatherDependencies } from './WeatherContext'

export interface WeatherContainerProviderProps {
  children: ReactNode
  /** Overrides the default (real API) wiring — used by tests and Storybook-style previews. */
  dependencies?: WeatherDependencies
}

export function WeatherContainerProvider({ children, dependencies }: WeatherContainerProviderProps) {
  const resolvedDependencies = useMemo(() => dependencies ?? createDefaultDependencies(), [dependencies])

  return (
    <WeatherContainerContext.Provider value={resolvedDependencies}>{children}</WeatherContainerContext.Provider>
  )
}
