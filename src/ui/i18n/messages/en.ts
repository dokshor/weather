export const en = {
  'searchPanel.heading': 'Search',
  'searchPanel.searchLabel': 'Search by city',
  'searchPanel.searchPlaceholder': 'Search by city',
  'searchPanel.disclaimer':
    'The information provided by this weather application is for general informational purposes only. All ' +
    'weather data, forecasts, and alerts are obtained from third-party sources and are provided "as is" ' +
    'without warranty of any kind, either express or implied. While we strive to provide accurate and timely ' +
    'information, we make no representations or warranties of any kind regarding the accuracy, completeness, ' +
    'reliability, or suitability of the weather data presented.',
  'searchPanel.changeApiKey': 'Change API key',
  'searchPanel.suggestionsLoading': 'Searching…',
  'searchPanel.suggestionsEmpty': 'No matching cities',

  'weatherPanel.heading': 'Weather',
  'weatherPanel.disclaimer':
    'Users are advised to consult official government sources and exercise their own judgment when making ' +
    'decisions based on weather conditions. The App and its developers are not liable for any direct, indirect, ' +
    'incidental, or consequential damages or losses arising from the use of or reliance on information provided ' +
    'by the App. By using this App, you agree to assume full responsibility for any decisions or actions taken ' +
    'based on its content.',
  'weatherPanel.unitToggleLabel': 'Temperature unit',
  'weatherPanel.currentWeatherLabel': 'Current weather in {cityName}',

  'forecast.heading': '5-Day Forecast',
  'forecast.today': 'Today',
  'forecast.low': 'L',
  'forecast.high': 'H',

  'status.emptyTitle': 'Search for a city',
  'status.emptyMessage': 'Enter a city name on the left to see its current weather and 5-day forecast.',
  'status.loadingMessage': 'Fetching the forecast for "{query}"…',
  'status.errorTitle': "Couldn't load the forecast",

  'errors.cityNotFound': 'We couldn\'t find "{query}". Check the spelling and try again.',
  'errors.missingApiKey': 'No OpenWeatherMap API key is set. Use "Change API key" in the sidebar to add one.',
  'errors.invalidApiKey': 'OpenWeatherMap rejected your API key. Use "Change API key" in the sidebar to update it.',
  'errors.generic': 'Something went wrong fetching the weather. Please try again.',

  'apiKeySetup.heading': 'Connect your OpenWeatherMap account',
  'apiKeySetup.description':
    "This app calls the OpenWeatherMap API directly from your browser, so it needs your own API key to fetch " +
    "forecasts. The key is saved only in this browser's local storage — it is never sent anywhere except " +
    'OpenWeatherMap, and it is never bundled into the app itself.',
  'apiKeySetup.label': 'OpenWeatherMap API key',
  'apiKeySetup.placeholder': 'e.g. c1c9fac5b96n8vf0cv539c256d5a148d',
  'apiKeySetup.submit': 'Save & continue',
  'apiKeySetup.getKeyLink': "Don't have a key? Get a free one from OpenWeatherMap →",

  'languageSwitcher.label': 'Language',
} as const

export type MessageKey = keyof typeof en
