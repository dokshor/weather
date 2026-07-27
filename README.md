# Weather Forecast App

[![CI](https://github.com/dokshor/weather/actions/workflows/ci.yml/badge.svg)](https://github.com/dokshor/weather/actions/workflows/ci.yml)

## Executive summary

A production-quality weather search app: type a city, see current conditions and a 5-day forecast. Built with React 19 + TypeScript on Vite, structured as a **React Hexagonal Blueprint** (ports & adapters) so business logic never depends on React, `fetch`, or OpenWeatherMap's response shapes. Beyond the base brief it adds:

- **No secrets in the build.** The OpenWeatherMap API key is entered once in-browser on first run and kept in `localStorage` — never an env var, never in the shipped JS bundle.
- **Debounced city autocomplete.** Typing 3+ characters queries OpenWeatherMap's geocoding endpoint and shows a keyboard-navigable suggestions dropdown (disambiguated by state/country, e.g. "Springfield, IL, US" vs "Springfield, MO, US"); picking one fetches that exact city's forecast.
- **English / Spanish / French UI**, via `react-intl`, including locale-correct weekday names.
- **A °F/°C toggle** and a **mobile-responsive layout** (stacked sidebar, horizontally-scrollable forecast row below tablet width).
- **128 tests** across domain, application, infrastructure, DI, hooks, and components, run with Vitest + Testing Library + MSW.

## Libraries used

| Library | Why |
| --- | --- |
| **React 19** + **Vite** | Latest React; Vite is the current standard dev server/bundler (Create React App is unmaintained). |
| **TypeScript** (`strict: true`) | Compile-time contracts between layers — e.g. all three language dictionaries are type-checked against one interface, so a missing translation key is a build error, not a runtime surprise. |
| **react-intl** (FormatJS) | i18n. `IntlProvider` + `useIntl()`/ICU message strings for English/Spanish/French, including correct interpolation (`{query}`, `{cityName}`) and locale-aware date formatting for weekday names. |
| **MSW** (Mock Service Worker) | Intercepts `fetch` at the network level in tests, so the infrastructure adapter is tested against realistic HTTP responses instead of a hand-rolled fetch mock. |
| **Vitest** + **Testing Library** + **jsdom** | Test runner and DOM-testing utilities; chosen as Vite-native (shares config/transform with the app, no separate Jest/Babel pipeline). |
| **@fontsource/inter** | Self-hosted Inter (the specified font) — no external font CDN request at runtime. |
| **weather-icons** | Icon font used in the reference design, mapped from OpenWeatherMap's icon codes. |

## How to run

**Requirements:** Node 22+ (the app itself only needs Vite's minimum of Node ^20.19/>=22.12, but the test suite's `jsdom`/`undici` dependency needs Node 22's newer internal webidl APIs to even start) and an [OpenWeatherMap](https://openweathermap.org/) API key (the free tier is enough — no paid "One Call" subscription required). Get one at [openweathermap.org/appid](https://openweathermap.org/appid) if you don't have one; it can take a few minutes to activate after signup.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open **<http://localhost:5173>**.

3. **Enter your API key when prompted.** On first load the app shows a setup screen asking for your OpenWeatherMap key — paste it in and click "Save & continue". There is no `.env` file to configure; the key is saved to your browser's `localStorage` and reused on every later visit (see [API key handling](#api-key-handling) below for why it's done this way, and how to change it later via the "Change API key" link in the sidebar).

4. **Use the app.** Type a city in the search box — after 3 characters a suggestions dropdown appears; pick one (click, or arrow keys + Enter) to load its forecast, or just press Enter to search the raw text. Switch language (EN/ES/FR) and temperature unit (°F/°C) from the controls in the top-right of the weather panel.

That's the whole loop — no build step, no seed data, no additional services to run. To build for production or run the test suite, see [Building](#building) and [Testing](#testing) below.

## Testing

```bash
npm run test            # run once
npm run test:watch      # watch mode
npm run test:coverage   # with coverage report
npm run test:ui         # Vitest's browser UI
```

128 tests across every layer described below: domain value objects/entities, both use cases, the infrastructure mapper/adapter/storage (via MSW-mocked HTTP and jsdom's `localStorage`), the DI container, all four custom hooks (including request-race scenarios for both search and autocomplete, debounce-timing coverage via fake timers, and full round-tripping for the API key and language preference), and components in all three supported languages — down to a full-stack integration test that renders `<App />` and exercises the real composition root, including the first-run API-key prompt, live language switching, and picking a city from the autocomplete dropdown, against mocked network calls.

## Building

```bash
npm run typecheck
npm run lint
npm run build     # tsc -b && vite build -> dist/
```

GitHub Actions (`.github/workflows/ci.yml`) runs four independent parallel jobs — typecheck, lint, test, build — on every push/PR to `main`, so each shows up as its own status check and a failure in one doesn't block feedback from the others.

## Architecture: React Hexagonal Blueprint

The dependency rule flows in one direction only: **UI → Application → Domain**, with **Infrastructure** implementing interfaces the Domain/Application layers define. Nothing in `domain/` or `application/` imports React, `fetch`, OpenWeatherMap types, or `react-intl`.

```text
src/
├── domain/                    # Pure business logic. No framework, no HTTP, no React.
│   ├── entities/               City (name, country, optional state, coordinates),
│   │                            WeatherForecast, CurrentWeather, DailyForecast,
│   │                            Temperature (value object), WeatherCondition
│   ├── errors/                 InvalidSearchQueryError, CityNotFoundError,
│   │                            MissingApiKeyError, WeatherServiceError
│   └── ports/                  WeatherRepository — the secondary (driven) port; both
│                                findForecastByCity(query) and searchCities(query) live
│                                here since one adapter (one geocoding endpoint) serves both
│
├── application/                Orchestrates domain objects to fulfil one use case.
│   ├── ports/                  SearchCityWeather, SearchCitySuggestions — primary
│   │                            (driving) ports, one per use case
│   └── useCases/                SearchCityWeatherUseCase and SearchCitySuggestionsUseCase
│                                (the latter short-circuits to [] under 3 characters, no
│                                network call) — each depends only on WeatherRepository
│
├── infrastructure/             Adapters that implement the domain's ports.
│   ├── http/                   HttpClient interface + FetchHttpClient implementation
│   ├── storage/                 ApiKeyStore interface + LocalStorageApiKeyStore implementation
│   └── weather/                OpenWeatherMapWeatherRepository (implements WeatherRepository:
│                                geocode+weather+forecast for a search, geocode-only with a
│                                higher result limit for suggestions), DTOs, and pure mapper
│                                functions (DTO -> domain entity)
│
├── di/                         The Dependency Injection Container (Context)
│   ├── WeatherContext.ts        the React Context + createDefaultDependencies() composition root
│   ├── WeatherContainer.tsx     <WeatherContainerProvider> — wires the real stack, or accepts
│   │                            an injected `dependencies` override for tests
│   └── useWeatherContainer.ts   context accessor, throws outside the provider
│
└── ui/                         Primary (driving) adapters — everything React.
    ├── hooks/
    │   ├── useWeatherSearch.ts  Search Custom Hook (Primary Port). Small state machine
    │   │                        (idle / loading / success / error) and `search(query)`.
    │   ├── useCityAutocomplete.ts  Autocomplete Custom Hook (Primary Port). Debounces
    │   │                        (300ms) calls to SearchCitySuggestions, guards against
    │   │                        out-of-order responses the same way useWeatherSearch does,
    │   │                        and fails silently to "no suggestions" on error — a broken
    │   │                        autocomplete shouldn't block the real search/error path.
    │   ├── useApiKey.ts         API-key Custom Hook (Primary Port). Exposes
    │   │                        `{ apiKey, setApiKey, clearApiKey }`, backed by ApiKeyStore
    │   │                        via the DI container.
    │   └── useLanguage.ts       Language-preference hook. Self-contained (reads/writes
    │                            localStorage directly) since language has no relationship
    │                            to the weather domain — nothing to inject via the DI container.
    ├── i18n/                    English/Spanish/French message dictionaries (typed against
    │   │                        one shared key set — TS fails the build if a translation
    │   │                        is missing), Language type, localStorage persistence helper.
    │   └── messages/            en.ts (source of truth for keys), es.ts, fr.ts, index.ts
    ├── pages/
    │   ├── ApiKeyGate/          Composition root for the key flow: renders ApiKeySetupForm
    │   │                        until useApiKey().apiKey is set, then renders WeatherPage.
    │   └── WeatherPage/         Composes useWeatherSearch with the presentational components.
    ├── components/              Clean components (UI Adapters): pure props-in/JSX-out for
    │   │                        all *data* (weather state, unit, city) — no context, no
    │   │                        hooks beyond local UI state (e.g. the search input's own
    │   │                        value). The one sanctioned exception is text: any component
    │   │                        that renders copy calls useIntl() itself (see below), the
    │   │                        same way a design system's components read a theme context.
    │   ├── SearchPanel/         search field + accessible autocomplete combobox (ARIA
    │   │                        listbox, arrow-key navigation, Escape to close), sidebar
    │   │                        disclaimer, "Change API key" link
    │   ├── ApiKeySetupForm/     first-run screen asking for an OpenWeatherMap key
    │   ├── LanguageSwitcher/    EN/ES/FR <select>, reads/sets the active locale
    │   ├── WeatherPanel/        switches on WeatherSearchState → Empty/Loading/Error/Success
    │   ├── CurrentWeatherDisplay/
    │   ├── ForecastList/ + ForecastCard/
    │   ├── WeatherIcon/          maps OpenWeatherMap icon codes -> weather-icons font classes
    │   ├── UnitToggle/           °F / °C
    │   ├── StatusView/           EmptyView, LoadingView, ErrorView
    │   └── Disclaimer/
    └── format/                  formatTemperature, formatDayLabel, formatCityLabel/
                                   buildCityQuery — pure presentation helpers
```

### Why this shape

- **Domain and Application are framework-agnostic.** `WeatherForecast`, `Temperature`, `SearchCityWeatherUseCase`, etc. have zero React/fetch/i18n imports, so they're tested with plain `vitest` — no rendering, no mocking DOM.
- **Ports are interfaces, adapters implement them.** `WeatherRepository` (domain) is implemented by `OpenWeatherMapWeatherRepository` (infrastructure). Swapping providers — a different weather API, a cached repository, a fixture-backed repository for Storybook — means writing a new adapter class, touching nothing else.
- **The DI container is the one place that knows about concrete classes.** `di/WeatherContext.ts::createDefaultDependencies()` is the composition root — it's the only file that imports both a concrete infrastructure adapter *and* a concrete use case and wires them together. Everything downstream depends on the `WeatherDependencies` interface, not the implementation. Language preference deliberately sits *outside* this container (see `useLanguage.ts`'s doc comment) — it's a pure UI/browser concern the weather domain never touches, so folding it into `WeatherDependencies` would just be noise.
- **Custom hooks are the seam between "the app" and "the UI".** `useWeatherSearch`, `useApiKey`, and `useLanguage` are the primary ports from the UI's perspective — components only ever call a hook, never the DI container or a use case directly. `useWeatherSearch` also owns a cross-cutting UI concern that doesn't belong in the domain: a request-id guard so a slow, stale search response can't clobber a faster, newer one.
- **Components stay dumb on purpose, with one named exception.** Every component under `ui/components` takes *data* as props and renders JSX — weather state, the selected unit, callbacks like `onSearch`/`onChangeApiKey`, all flow down from `WeatherPage`/`ApiKeyGate`, never read from context. Translated text is the deliberate exception: components call `useIntl()` directly rather than receiving a `t` prop, which is the idiomatic way to use `react-intl` and avoids threading a translations object through every layer. This is the same trade-off most component libraries make for theming — one context read for a cross-cutting presentational concern, everything else stays prop-driven and trivially testable with plain data.

### Data flow for one search

```text
SearchPanel (input) → WeatherPage.search(query) → useWeatherSearch
  → useWeatherContainer() → SearchCityWeatherUseCase.execute(query)
    → WeatherRepository.findForecastByCity(query)   [interface]
      → OpenWeatherMapWeatherRepository              [implementation]
        → geocode city → fetch current + 5-day/3-hour forecast in parallel
        → map DTOs to domain entities (City, CurrentWeather, DailyForecast[])
← WeatherForecast flows back up, hook sets state → WeatherPanel renders it
```

### Data flow for autocomplete

```text
SearchPanel (keystroke) → WeatherPage → useCityAutocomplete.search(query)
  → [< 3 chars: reset to idle, nothing scheduled]
  → [>= 3 chars: status → 'loading', debounce 300ms]
    → useWeatherContainer() → SearchCitySuggestionsUseCase.execute(query)
      → WeatherRepository.searchCities(query)   [interface]
        → OpenWeatherMapWeatherRepository        [implementation]
          → geocode with limit=5 → map each result to City (with state, for disambiguation)
← City[] flows back up, hook sets state → SearchPanel renders the listbox
  → user picks a City → WeatherPage builds a disambiguated query ("name,state,country")
    → the same useWeatherSearch.search() path above runs for that exact city
```

### OpenWeatherMap endpoints used

- `/geo/1.0/direct` — resolve a city name to coordinates. Used two ways: `limit=1` for a direct search (`findForecastByCity`), `limit=5` for autocomplete (`searchCities`) — same endpoint, same adapter, different query shape.
- `/data/2.5/weather` — current conditions for those coordinates.
- `/data/2.5/forecast` — 5-day / 3-hour forecast; `openWeatherMapMappers.ts` groups the 3-hourly entries by UTC calendar day, taking the low/high across each day and the condition from the slot closest to solar noon as the day's representative icon.

All three are available on OpenWeatherMap's free tier with no separate subscription, unlike the paid One Call 3.0 API. (Condition descriptions/icons themselves are only fetched in English in this pass — see Known limitations.)

## API key handling

The key lives only in the browser that's running the app:

- `ApiKeyStore` (domain-adjacent infrastructure port) → `LocalStorageApiKeyStore` (adapter) reads/writes a single `localStorage` entry, wrapped in try/catch so private-browsing storage failures degrade to "ask again" instead of crashing.
- `OpenWeatherMapWeatherRepository` doesn't take a static key at construction — it takes an `ApiKeyProvider` (`() => string`) closure and calls it on every request, so a key entered mid-session is picked up immediately without reconstructing the DI graph. Missing a key throws `MissingApiKeyError`; OpenWeatherMap rejecting it (HTTP 401/403) surfaces as a `WeatherServiceError` carrying `status`, which `useWeatherSearch` maps to a translated message pointing at "Change API key".
- `ApiKeyGate` (a composition root exactly like `WeatherPage`, just one level up) renders `ApiKeySetupForm` while `useApiKey().apiKey` is null, and `WeatherPage` once it isn't. `SearchPanel` exposes a "Change API key" link that calls `clearApiKey()`, dropping the user back at the form.

Net effect: no `.env` file, nothing key-shaped in the git history, and nothing key-shaped in the built JS bundle — grep `dist/` after a build and the key isn't there, because it was never known at build time.

## Design reference

The layout — light sidebar with a search field and legal disclaimer, a blue-gradient panel with a large current-conditions display, and a 5-day forecast row of glassy cards — follows the reference screenshot provided. Font is Inter (self-hosted via `@fontsource`); icons are from [weather-icons](http://erikflowers.github.io/weather-icons/), mapped from OpenWeatherMap's icon codes in `ui/components/WeatherIcon/iconMap.ts`.

Beyond the reference: a first-run API-key setup screen, a debounced city autocomplete dropdown under the search field, a language switcher (EN/ES/FR), a °F/°C unit toggle, a mobile-responsive layout (the sidebar and weather panel stack vertically under 768px, the 5-day row becomes horizontally scrollable instead of squeezing), and explicit loading/"city not found"/"invalid API key" states (the reference only shows the success state). The app also auto-loads a default city on first load instead of showing a blank panel.

## Known limitations

- **Weather condition text stays in English.** OpenWeatherMap supports a `lang` query parameter for localized condition descriptions, but wiring that through would mean threading the active language into the DI-managed `OpenWeatherMapWeatherRepository` (and re-fetching on language change) — a genuine infrastructure change, not just a UI one. Scoped out to keep this pass focused on UI-owned text; the icon `aria-label`/tooltip is the only place this shows.
- **No automated visual regression / e2e suite.** Coverage here is unit + integration (RTL + MSW) up to the composition root; no Playwright/Cypress browser suite is included.

## Approach notes

I started from the ports/adapters boundary rather than the UI: domain entities and the `WeatherRepository`/`SearchCityWeather` interfaces first, then the OpenWeatherMap adapter behind them, then the DI container, then the hook, and the components last. That ordering meant every layer below the UI was fully unit-tested (with MSW standing in for the real API) before a single component existed, so by the time I wrote `WeatherPage` I was just wiring already-correct pieces together rather than debugging business logic through the DOM.

Two deliberate deviations from "pure" layering, both made explicit rather than silently baked in:

- `useWeatherSearch` owns the request-race guard (ignoring a stale in-flight response once a newer search has started) rather than pushing that into the use case. That's a UI-lifecycle concern — it only matters because React components can fire overlapping calls from rapid user input — not a domain rule.
- i18n text lookup happens via `useIntl()` inside individual components rather than being threaded down as props from one composition point. Every other piece of state in this app (search results, unit, api key, language *value*) flows strictly downward as props from `WeatherPage`/`ApiKeyGate`; translated strings are the one thing read from context directly, because that's what makes `react-intl` worth using instead of hand-rolling the same dictionary-lookup pattern the API key/unit toggle already show works fine as props.
