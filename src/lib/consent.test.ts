import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { clearConsent, hasConsent, saveConsent } from './consent.ts'
import { memoryStore } from './kv.ts'

describe('consentimento da primeira visita', () => {
  it('começa sem aceite e grava o Entendi para não perguntar de novo', () => {
    const store = memoryStore()
    assert.equal(hasConsent(store), false)
    saveConsent(store)
    assert.equal(hasConsent(store), true)
    assert.equal(hasConsent(store), true)
  })

  it('volta a pedir o aceite se o registro for apagado', () => {
    const store = memoryStore()
    saveConsent(store)
    clearConsent(store)
    assert.equal(hasConsent(store), false)
  })
})
