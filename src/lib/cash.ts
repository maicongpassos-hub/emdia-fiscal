import type { ExpenseCategory, ExpenseEntry, MonthlyReport, RevenueEntry } from './types'

export const EXPENSE_LABEL: Record<ExpenseCategory, string> = {
  fornecedores: 'Fornecedores',
  aluguel: 'Aluguel',
  energia: 'Energia/Internet',
  maquininha: 'Taxas de maquininha',
  das: 'DAS (guia mensal) e impostos',
  outros: 'Outros',
}

export const MONTH_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function sumAmounts(items: Array<{ amount: number }>): number {
  return items.reduce((sum, item) => sum + item.amount, 0)
}

export function inMonth<T extends { date: string }>(items: T[], monthKey: string): T[] {
  return items.filter((item) => item.date.startsWith(monthKey))
}

export function monthlyRevenue(entries: RevenueEntry[]): number[] {
  return MONTH_SHORT.map((_, index) => {
    const key = `2027-${String(index + 1).padStart(2, '0')}`
    return sumAmounts(inMonth(entries, key))
  })
}

export const RESERVE_RATE = 0.3
export const PROLABORE_RATE = 0.5

export function cashSummary(entries: RevenueEntry[], expenses: ExpenseEntry[]) {
  const gross = sumAmounts(entries)
  const spent = sumAmounts(expenses)
  const profit = gross - spent
  const reserve = profit > 0 ? roundMoney(profit * RESERVE_RATE) : 0
  const proLabore = profit > 0 ? roundMoney(profit * PROLABORE_RATE) : 0
  const workingCapital = profit > 0 ? roundMoney(profit - reserve - proLabore) : 0
  return { gross, spent, profit, reserve, proLabore, workingCapital }
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function buildMonthlyReport(entries: RevenueEntry[], monthKey: string): MonthlyReport {
  const monthEntries = inMonth(entries, monthKey)
  const comercioComNota = sumAmounts(
    monthEntries.filter((entry) => entry.category === 'comercio' && entry.hasInvoice),
  )
  const comercioSemNota = sumAmounts(
    monthEntries.filter((entry) => entry.category === 'comercio' && !entry.hasInvoice),
  )
  const servicosComNota = sumAmounts(
    monthEntries.filter((entry) => entry.category === 'servicos' && entry.hasInvoice),
  )
  const servicosSemNota = sumAmounts(
    monthEntries.filter((entry) => entry.category === 'servicos' && !entry.hasInvoice),
  )
  const totalComercio = comercioComNota + comercioSemNota
  const totalServicos = servicosComNota + servicosSemNota
  return {
    monthKey,
    comercioComNota,
    comercioSemNota,
    servicosComNota,
    servicosSemNota,
    totalComercio,
    totalServicos,
    total: totalComercio + totalServicos,
  }
}

export function toCsv(entries: RevenueEntry[], expenses: ExpenseEntry[]): string {
  const header = 'tipo;data;descricao;categoria;documento;valor'
  const revenueRows = entries.map((entry) =>
    [
      'entrada',
      entry.date,
      csvCell(entry.description),
      entry.category,
      entry.hasInvoice ? 'com nota' : 'sem nota',
      entry.amount.toFixed(2).replace('.', ','),
    ].join(';'),
  )
  const expenseRows = expenses.map((entry) =>
    [
      'despesa',
      entry.date,
      csvCell(entry.description),
      entry.category,
      '',
      entry.amount.toFixed(2).replace('.', ','),
    ].join(';'),
  )
  return [header, ...revenueRows, ...expenseRows].join('\n')
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

export function downloadText(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
