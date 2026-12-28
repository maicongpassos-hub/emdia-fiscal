import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { cashSummary } from './cash.ts'
import { formatBRL } from './money.ts'
import {
  compareAmount,
  groupRevenue,
  periodSummary,
  startOfWeek,
} from './periods.ts'
import type { ExpenseEntry, RevenueEntry } from './types.ts'

const entries: RevenueEntry[] = [
  {
    id: 'd1',
    date: '2027-03-10',
    description: 'Balcão',
    category: 'comercio',
    amount: 100,
    hasInvoice: false,
    period: 'diario',
  },
  {
    id: 'w1',
    date: '2027-03-08',
    description: 'Fechamento da semana',
    category: 'comercio',
    amount: 400,
    hasInvoice: true,
    period: 'semanal',
  },
  {
    id: 'm1',
    date: '2027-03-01',
    description: 'Fechamento do mês',
    category: 'servicos',
    amount: 250,
    hasInvoice: false,
    period: 'mensal',
  },
  {
    id: 'd2',
    date: '2027-03-11',
    description: 'Outro dia',
    category: 'comercio',
    amount: 50,
    hasInvoice: false,
    period: 'diario',
  },
]

const expenses: ExpenseEntry[] = [
  { id: 'e1', date: '2027-03-10', description: 'Gás', category: 'outros', amount: 30 },
  { id: 'e2', date: '2027-03-02', description: 'Aluguel', category: 'aluguel', amount: 90 },
]

describe('períodos do caixa', () => {
  it('abre a semana na segunda-feira', () => {
    assert.equal(startOfWeek('2027-03-10'), '2027-03-08')
    assert.equal(startOfWeek('2027-03-14'), '2027-03-08')
  })

  it('soma o dia, a semana e o mês sem perder lançamentos', () => {
    const day = periodSummary(entries, expenses, '2027-03-10', 'diario')
    const week = periodSummary(entries, expenses, '2027-03-10', 'semanal')
    const month = periodSummary(entries, expenses, '2027-03-10', 'mensal')
    assert.equal(day.gross, 100)
    assert.equal(day.spent, 30)
    assert.equal(day.profit, 70)
    assert.equal(week.gross, 550)
    assert.equal(month.gross, 800)
    assert.equal(month.spent, 120)
  })

  it('mantém o teto anual com lançamentos diários, semanais e mensais', () => {
    const summary = cashSummary(entries, expenses)
    assert.equal(summary.gross, 800)
    assert.equal(summary.spent, 120)
  })

  it('agrupa a visão semanal e compara com o período anterior', () => {
    const groups = groupRevenue(entries, 'semanal')
    assert.equal(groups[0]?.key, '2027-03-08')
    assert.equal(groups[0]?.total, 550)
    assert.equal(compareAmount(150, 100), `${formatBRL(50)} acima do período anterior`)
  })
})
