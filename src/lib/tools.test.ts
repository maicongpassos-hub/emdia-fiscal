import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildMonthlyReport, cashSummary } from './cash.ts'
import { simulateEmployees, suggestPrice } from './tools.ts'
import type { ExpenseEntry, RevenueEntry } from './types.ts'

describe('caixa e relatório', () => {
  const entries: RevenueEntry[] = [
    {
      id: '1',
      date: '2027-03-02',
      description: 'Venda',
      category: 'comercio',
      amount: 100,
      hasInvoice: true,
      period: 'diario',
    },
    {
      id: '2',
      date: '2027-03-10',
      description: 'Balcão',
      category: 'comercio',
      amount: 50,
      hasInvoice: false,
      period: 'diario',
    },
    {
      id: '3',
      date: '2027-03-12',
      description: 'Serviço',
      category: 'servicos',
      amount: 80,
      hasInvoice: false,
      period: 'diario',
    },
  ]
  const expenses: ExpenseEntry[] = [
    { id: 'e1', date: '2027-03-05', description: 'Aluguel', category: 'aluguel', amount: 40 },
  ]

  it('separa comércio e serviços com e sem nota', () => {
    const report = buildMonthlyReport(entries, '2027-03')
    assert.equal(report.comercioComNota, 100)
    assert.equal(report.comercioSemNota, 50)
    assert.equal(report.servicosSemNota, 80)
    assert.equal(report.total, 230)
  })

  it('calcula lucro sem misturar despesa no faturamento bruto', () => {
    const summary = cashSummary(entries, expenses)
    assert.equal(summary.gross, 230)
    assert.equal(summary.spent, 40)
    assert.equal(summary.profit, 190)
    assert.equal(summary.reserve, 57)
    assert.equal(summary.proLabore, 95)
  })
})

describe('ferramentas', () => {
  it('sugere preço cobrindo custo, taxa e margem', () => {
    const result = suggestPrice({ cost: 10, extra: 0, feeRate: 0.035, marginRate: 0.3 })
    assert.equal(result.valid, true)
    assert.equal(result.suggestedPrice, 15.04)
    assert.equal(result.netProfit, 4.51)
  })

  it('simula 2 empregados com encargos e provisões do MEI', () => {
    const result = simulateEmployees({ employees: 2, salary: 1743 })
    assert.equal(result.inssPatronal, 104.58)
    assert.equal(result.fgts, 278.88)
    assert.ok(result.monthlyCash > 1743 * 2)
    assert.ok(result.annualReserve > result.monthlyCash * 12)
    assert.equal(Math.round(result.monthlyWithReserve * 12 * 100) / 100, result.annualReserve)
  })
})
