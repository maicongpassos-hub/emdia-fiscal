import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildExampleStore } from './example.ts'
import { formatBRL } from './money.ts'
import {
  ceilingProximityMessage,
  currentMonthLabel,
  monthDueItemsForStore,
  previousCompetenceKey,
} from './monthDue.ts'
import { emptyStore } from './storage.ts'
import { classify } from './tax.ts'
import type { AppStore } from './types.ts'

function nanoStore(): AppStore {
  const store = emptyStore()
  store.profile = {
    ...classify({
      revenue: 20_000,
      hasCnpjMei: false,
      isDriver: false,
      employees: 0,
      ramo: 'servicos',
    }),
    savedAt: '2027-01-05T12:00:00.000Z',
  }
  return store
}

describe('o que vence neste mês', () => {
  it('em janeiro cobra o DAS de dezembro no dia 20', () => {
    assert.equal(previousCompetenceKey('2027-01-15'), '2026-12')
    assert.equal(currentMonthLabel('2027-01-15'), 'janeiro de 2027')
    const items = monthDueItemsForStore(buildExampleStore(), '2027-01-15')
    assert.equal(items[0]?.dueLabel, '20/01/2027')
    assert.equal(items[0]?.amountLabel, formatBRL(89.15))
    assert.match(items[0]?.title ?? '', /DAS/)
  })

  it('em maio junta o DAS de abril e a DASN-Simei', () => {
    const items = monthDueItemsForStore(buildExampleStore(), '2027-05-10')
    assert.ok(items.some((item) => item.id === 'das-mes' && item.dueLabel === '20/05/2027'))
    assert.ok(items.some((item) => item.id === 'dasn-mes' && item.dueLabel === '31/05/2027'))
  })

  it('no nano pede o controle do teto no fim do mês', () => {
    const items = monthDueItemsForStore(nanoStore(), '2027-01-15')
    assert.equal(items.length, 1)
    assert.equal(items[0]?.id, 'nano-mes')
    assert.equal(items[0]?.dueLabel, '31/01/2027')
  })

  it('fala folga abaixo de 70% e atenção a partir de 70%', () => {
    assert.match(ceilingProximityMessage(48_000, 110_000), /Você está tranquilo: ainda tem folga de/)
    assert.match(ceilingProximityMessage(80_000, 110_000), /Atenção: você passou de 70% do limite do ano/)
  })
})
