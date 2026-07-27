export interface ApiKeyStore {
  get(): string | null
  set(apiKey: string): void
  clear(): void
}
