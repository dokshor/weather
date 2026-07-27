import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'
import { WeatherContainerProvider } from '../di/WeatherContainer'
import type { WeatherDependencies } from '../di/WeatherContext'
import type { SearchCitySuggestions } from '../application/ports/SearchCitySuggestions'
import type { SearchCityWeather } from '../application/ports/SearchCityWeather'
import type { ApiKeyStore } from '../infrastructure/storage/ApiKeyStore'
import type { Language } from '../ui/i18n/Language'
import { messages } from '../ui/i18n/messages'

export function createMockSearchCityWeather(): SearchCityWeather {
  // Defaults to a promise that never settles (rather than undefined) so
  // components that call .then/.catch on it — e.g. WeatherPage's default
  // on-mount search — don't crash in tests that don't care about the result.
  return { execute: vi.fn(() => new Promise<never>(() => {})) }
}

export function createMockSearchCitySuggestions(): SearchCitySuggestions {
  return { execute: vi.fn().mockResolvedValue([]) }
}

export function createMockApiKeyStore(initialApiKey: string | null = null): ApiKeyStore {
  let storedApiKey = initialApiKey
  return {
    get: vi.fn(() => storedApiKey),
    set: vi.fn((apiKey: string) => {
      storedApiKey = apiKey
    }),
    clear: vi.fn(() => {
      storedApiKey = null
    }),
  }
}

function IntlWrapper({ children, locale = 'en' }: { children: ReactNode; locale?: Language }) {
  return (
    <IntlProvider locale={locale} defaultLocale="en" messages={messages[locale]}>
      {children}
    </IntlProvider>
  )
}

/** Every component in this app can call useIntl(), so tests render through an IntlProvider by default. */
export function renderWithIntl(ui: ReactElement, locale: Language = 'en') {
  return render(<IntlWrapper locale={locale}>{ui}</IntlWrapper>)
}

export function renderWithDependencies(ui: ReactElement, dependencies: WeatherDependencies, locale: Language = 'en') {
  return render(
    <IntlWrapper locale={locale}>
      <WeatherContainerProvider dependencies={dependencies}>{ui}</WeatherContainerProvider>
    </IntlWrapper>,
  )
}

export function createDependenciesWrapper(dependencies: WeatherDependencies, locale: Language = 'en') {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <IntlWrapper locale={locale}>
        <WeatherContainerProvider dependencies={dependencies}>{children}</WeatherContainerProvider>
      </IntlWrapper>
    )
  }
}
