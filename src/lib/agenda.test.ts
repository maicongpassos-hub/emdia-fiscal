import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { agendaItemsForStore, dasDueISO, nextDueForStore, sefazForCity } from './agenda.ts'
import { formatBRL } from './money.ts'
import { emptyStore } from './storage.ts'
import { classify } from './tax.ts'
import type { AppStore } from './types.ts'

function meiStore(ramo: 'comercio' | 'servicos' | 'ambos' = 'comercio'): AppStore {
  const store = emptyStore()
  store.profile = {
    ...classify({
      revenue: 80_000,
      hasCnpjMei: true,
      isDriver: false,
      employees: 0,
      ramo,
    }),
    savedAt: '2027-01-05T12:00:00.000Z',
  }
  store.city = 'Campinas/SP'
  return store
}

describe('agenda de tributos 2027', () => {
  it('vence o DAS de janeiro em 20/02/2027', () => {
    assert.equal(dasDueISO('2027-01'), '2027-02-20')
    assert.equal(dasDueISO('2027-12'), '2028-01-20')
  })

  it('separa tributos federais e estaduais do MEI de comércio', () => {
    const items = agendaItemsForStore(meiStore('comercio'))
    assert.ok(items.some((item) => item.sphere === 'federal' && item.title.includes('INSS')))
    assert.ok(items.some((item) => item.sphere === 'estadual' && item.title.includes('ICMS')))
    assert.equal(items.some((item) => item.sphere === 'municipal'), false)
    assert.equal(sefazForCity('Campinas/SP').name, 'Sefaz São Paulo')
  })

  it('inclui ISS e NFS-e quando o ramo tem serviço', () => {
    const items = agendaItemsForStore(meiStore('servicos'))
    assert.ok(items.some((item) => item.sphere === 'municipal' && item.title.includes('ISS')))
    assert.ok(items.some((item) => item.id === 'nfse'))
  })

  it('aponta o próximo DAS em aberto com o valor do perfil', () => {
    const next = nextDueForStore(meiStore('comercio'), '2027-01-15')
    assert.equal(next.title, 'DAS de Janeiro')
    assert.equal(next.dueLabel, '20/02/2027')
    assert.equal(next.amountLabel, formatBRL(89.15))
  })
})
