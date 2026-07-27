export type Language = 'en' | 'es' | 'fr'

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'es', 'fr']

export const DEFAULT_LANGUAGE: Language = 'en'

/** Each language's own name for itself — shown untranslated, like a real language picker. */
export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
}

export function isSupportedLanguage(value: string | null): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language)
}
