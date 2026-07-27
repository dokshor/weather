import { IntlProvider } from 'react-intl'
import { WeatherContainerProvider } from './di/WeatherContainer'
import { useLanguage } from './ui/hooks/useLanguage'
import { messages } from './ui/i18n/messages'
import { DEFAULT_LANGUAGE } from './ui/i18n/Language'
import { ApiKeyGate } from './ui/pages/ApiKeyGate/ApiKeyGate'

export function App() {
  const { language, setLanguage } = useLanguage()

  return (
    <IntlProvider locale={language} defaultLocale={DEFAULT_LANGUAGE} messages={messages[language]}>
      <WeatherContainerProvider>
        <ApiKeyGate onLanguageChange={setLanguage} />
      </WeatherContainerProvider>
    </IntlProvider>
  )
}
