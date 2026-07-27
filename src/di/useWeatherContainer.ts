import { useContext } from 'react'
import { WeatherContainerContext } from './WeatherContext'
import type { WeatherDependencies } from './WeatherContext'

export function useWeatherContainer(): WeatherDependencies {
  const dependencies = useContext(WeatherContainerContext)
  if (!dependencies) {
    throw new Error('useWeatherContainer must be used within a WeatherContainerProvider')
  }
  return dependencies
}
