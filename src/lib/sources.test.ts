import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { agendaItemsForStore } from './agenda.ts'
import { FAQ_ITEMS, FAQ_VERIFIED_DATE } from './faq.ts'
import { isOfficialGovBrUrl, VERIFIED_SOURCE_URLS } from './sources.ts'
import { emptyStore } from './storage.ts'
import { classify } from './tax.ts'
import type { AppStore, OfficialSource, Regime } from './types.ts'

function storeFor(regime: Regime, ramo: 'comercio' | 'servicos' | 'ambos' = 'comercio'): AppStore {
  const store = emptyStore()
  store.profile = {
    ...classify({
      revenue: regime === 'nano' ? 20_000 : regime === 'simples' ? 200_000 : 80_000,
      hasCnpjMei: regime !== 'nano' && regime !== 'mei-formalizar',
      isDriver: false,
      employees: 0,
      ramo,
    }),
    savedAt: '2027-01-05T12:00:00.000Z',
  }
  store.city = 'Campinas/SP'
  return store
}

function assertOfficialSources(sources: OfficialSource[], context: string) {
  assert.ok(sources.length >= 1, `${context} precisa de pelo menos uma fonte oficial`)
  for (const source of sources) {
    assert.ok(source.label.trim(), `${context} tem fonte sem label`)
    assert.ok(source.organ.trim(), `${context} tem fonte sem órgão`)
    assert.equal(source.url.startsWith('https://'), true, `${context}: ${source.url} precisa começar com https://`)
    assert.equal(isOfficialGovBrUrl(source.url), true, `${context}: ${source.url} precisa ser domínio oficial .gov.br`)
  }
}

describe('fontes oficiais da base 2027', () => {
  it('marca a conferência editorial em 27/12/2026', () => {
    assert.equal(FAQ_VERIFIED_DATE, '27/12/2026')
  })

  it('exige pelo menos uma fonte em cada pergunta da base', () => {
    assert.equal(FAQ_ITEMS.length, 12)
    for (const item of FAQ_ITEMS) {
      assertOfficialSources(item.sources, item.id)
      for (const source of item.sources) {
        assert.equal(
          VERIFIED_SOURCE_URLS.has(source.url),
          true,
          `${item.id} usa URL fora da lista verificada: ${source.url}`,
        )
      }
    }
  })

  it('exige HTTPS e domínio .gov.br em todas as fontes da Agenda', () => {
    const stores = [
      storeFor('nano'),
      storeFor('mei', 'comercio'),
      storeFor('mei', 'servicos'),
      storeFor('mei', 'ambos'),
      storeFor('mei-formalizar'),
      storeFor('simples', 'ambos'),
    ]
    for (const store of stores) {
      const items = agendaItemsForStore(store)
      assert.ok(items.length > 0)
      for (const item of items) {
        assertOfficialSources(item.sources, item.id)
        for (const source of item.sources) {
          assert.equal(
            VERIFIED_SOURCE_URLS.has(source.url),
            true,
            `${item.id} usa URL fora da lista verificada: ${source.url}`,
          )
        }
      }
    }
  })
})
