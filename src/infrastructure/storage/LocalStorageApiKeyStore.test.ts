import { beforeEach, describe, expect, it } from 'vitest'
import { LocalStorageApiKeyStore } from './LocalStorageApiKeyStore'

describe('LocalStorageApiKeyStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('returns null when nothing has been stored yet', () => {
    const store = new LocalStorageApiKeyStore()
    expect(store.get()).toBeNull()
  })

  it('persists a key so it can be read back', () => {
    const store = new LocalStorageApiKeyStore()
    store.set('my-api-key')
    expect(store.get()).toBe('my-api-key')
  })

  it('persists across separate store instances (same underlying storage)', () => {
    new LocalStorageApiKeyStore().set('shared-key')
    expect(new LocalStorageApiKeyStore().get()).toBe('shared-key')
  })

  it('removes the key on clear', () => {
    const store = new LocalStorageApiKeyStore()
    store.set('my-api-key')
    store.clear()
    expect(store.get()).toBeNull()
  })
})
