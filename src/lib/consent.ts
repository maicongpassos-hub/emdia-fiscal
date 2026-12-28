import { browserStore, type KeyValueStore } from './kv.ts'

export const CONSENT_KEY = 'emdia.consent.v1'
export const CONSENT_VALUE = 'accepted'

function storeOrBrowser(store?: KeyValueStore | null): KeyValueStore | null {
  return store ?? browserStore()
}

export function hasConsent(store?: KeyValueStore | null): boolean {
  return storeOrBrowser(store)?.getItem(CONSENT_KEY) === CONSENT_VALUE
}

export function saveConsent(store?: KeyValueStore | null): void {
  storeOrBrowser(store)?.setItem(CONSENT_KEY, CONSENT_VALUE)
}

export function clearConsent(store?: KeyValueStore | null): void {
  storeOrBrowser(store)?.removeItem(CONSENT_KEY)
}
