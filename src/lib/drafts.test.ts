import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  clearCaixaDraft,
  clearDiagnosisDraft,
  loadCaixaDraft,
  loadDiagnosisDraft,
  saveCaixaDraft,
  saveDiagnosisDraft,
} from './drafts.ts'
import { memoryStore } from './kv.ts'

describe('rascunhos do caixa e do diagnóstico', () => {
  it('guarda e devolve o lançamento em andamento do caixa', () => {
    const store = memoryStore()
    saveCaixaDraft(
      {
        revenue: {
          date: '2027-01-15',
          description: 'Venda do balcão',
          category: 'comercio',
          hasInvoice: false,
          amount: '48,00',
          period: 'diario',
        },
        expense: null,
      },
      store,
    )
    const loaded = loadCaixaDraft(store)
    assert.equal(loaded?.revenue?.description, 'Venda do balcão')
    assert.equal(loaded?.revenue?.amount, '48,00')
    clearCaixaDraft(store)
    assert.equal(loadCaixaDraft(store), null)
  })

  it('guarda o passo e as respostas do diagnóstico', () => {
    const store = memoryStore()
    saveDiagnosisDraft(
      {
        step: 2,
        revenueText: '48.000,00',
        answers: {
          revenue: 48000,
          hasCnpjMei: true,
          isDriver: false,
          employees: 0,
          ramo: 'comercio',
        },
      },
      store,
    )
    const loaded = loadDiagnosisDraft(store)
    assert.equal(loaded?.step, 2)
    assert.equal(loaded?.revenueText, '48.000,00')
    assert.equal(loaded?.answers.hasCnpjMei, true)
    clearDiagnosisDraft(store)
    assert.equal(loadDiagnosisDraft(store), null)
  })
})
