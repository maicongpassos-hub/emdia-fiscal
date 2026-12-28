export type KeyValueStore = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function memoryStore(seed: Record<string, string> = {}): KeyValueStore {
  const data = new Map(Object.entries(seed))
  return {
    getItem(key) {
      return data.has(key) ? (data.get(key) ?? null) : null
    },
    setItem(key, value) {
      data.set(key, value)
    },
    removeItem(key) {
      data.delete(key)
    },
  }
}

export function browserStore(): KeyValueStore | null {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}
