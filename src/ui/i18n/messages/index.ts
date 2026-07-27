import type { Language } from '../Language'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import type { MessageKey } from './en'

export const messages: Record<Language, Record<MessageKey, string>> = { en, es, fr }
export type { MessageKey }
