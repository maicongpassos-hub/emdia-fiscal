import type { CashPeriod, ExpenseEntry, RevenueEntry, RevenuePeriod } from './types.ts'

export const PERIOD_LABEL: Record<CashPeriod, string> = {
  diario: 'Diário',
  semanal: 'Semanal',
  mensal: 'Mensal',
}

export const PERIOD_HOME_LABEL: Record<CashPeriod, string> = {
  diario: 'Hoje',
  semanal: 'Semana',
  mensal: 'Mês',
}

const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export function isCashPeriod(value: unknown): value is CashPeriod {
  return value === 'diario' || value === 'semanal' || value === 'mensal'
}

function parseISO(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year ?? 2027, (month ?? 1) - 1, day ?? 1)
}

function toISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: string, days: number): string {
  const next = parseISO(date)
  next.setDate(next.getDate() + days)
  return toISO(next)
}

export function startOfWeek(date: string): string {
  const next = parseISO(date)
  const weekday = next.getDay()
  next.setDate(next.getDate() + (weekday === 0 ? -6 : 1 - weekday))
  return toISO(next)
}

export function endOfWeek(date: string): string {
  return addDays(startOfWeek(date), 6)
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 7)}-01`
}

export function endOfMonth(date: string): string {
  const next = parseISO(startOfMonth(date))
  next.setMonth(next.getMonth() + 1)
  next.setDate(0)
  return toISO(next)
}

export function periodBounds(cursor: string, period: CashPeriod): { start: string; end: string } {
  if (period === 'diario') return { start: cursor, end: cursor }
  if (period === 'semanal') return { start: startOfWeek(cursor), end: endOfWeek(cursor) }
  return { start: startOfMonth(cursor), end: endOfMonth(cursor) }
}

export function periodKey(date: string, period: CashPeriod): string {
  if (period === 'diario') return date
  if (period === 'semanal') return startOfWeek(date)
  return date.slice(0, 7)
}

export function inPeriod(date: string, cursor: string, period: CashPeriod): boolean {
  const { start, end } = periodBounds(cursor, period)
  return date >= start && date <= end
}

export function previousPeriodDate(cursor: string, period: CashPeriod): string {
  if (period === 'diario') return addDays(cursor, -1)
  if (period === 'semanal') return addDays(startOfWeek(cursor), -7)
  const previous = parseISO(startOfMonth(cursor))
  previous.setMonth(previous.getMonth() - 1)
  return toISO(previous)
}

export function nextPeriodDate(cursor: string, period: CashPeriod): string {
  if (period === 'diario') return addDays(cursor, 1)
  if (period === 'semanal') return addDays(startOfWeek(cursor), 7)
  const next = parseISO(startOfMonth(cursor))
  next.setMonth(next.getMonth() + 1)
  return toISO(next)
}

export function formatBRDate(iso: string): string {
  return iso.split('-').reverse().join('/')
}

export function formatPeriodLabel(cursor: string, period: CashPeriod): string {
  if (period === 'diario') return formatBRDate(cursor)
  if (period === 'semanal') return `${formatBRDate(startOfWeek(cursor))} a ${formatBRDate(endOfWeek(cursor))}`
  const month = Number(cursor.slice(5, 7))
  return `${MONTH_NAMES[month - 1] ?? cursor} de ${cursor.slice(0, 4)}`
}

export function periodSummary(
  entries: RevenueEntry[],
  expenses: ExpenseEntry[],
  cursor: string,
  period: CashPeriod,
) {
  const revenue = entries.filter((item) => inPeriod(item.date, cursor, period))
  const spentItems = expenses.filter((item) => inPeriod(item.date, cursor, period))
  const gross = revenue.reduce((sum, item) => sum + item.amount, 0)
  const spent = spentItems.reduce((sum, item) => sum + item.amount, 0)
  return {
    gross,
    spent,
    profit: gross - spent,
    revenue,
    expenses: spentItems,
  }
}

export function compareAmount(current: number, previous: number): string {
  const delta = Math.round((current - previous) * 100) / 100
  if (delta === 0) return 'igual ao período anterior'
  const amount = Math.abs(delta).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  return delta > 0 ? `${amount} acima do período anterior` : `${amount} abaixo do período anterior`
}

export function groupRevenue(entries: RevenueEntry[], period: CashPeriod) {
  const groups = new Map<string, RevenueEntry[]>()
  for (const entry of entries) {
    const key = periodKey(entry.date, period)
    const list = groups.get(key) ?? []
    list.push(entry)
    groups.set(key, list)
  }
  return [...groups.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([key, items]) => ({
      key,
      label: formatPeriodLabel(period === 'mensal' ? `${key}-01` : key, period),
      total: items.reduce((sum, item) => sum + item.amount, 0),
      items: items.slice().sort((left, right) => right.date.localeCompare(left.date)),
    }))
}

export function revenuePeriodLabel(period: RevenuePeriod): string {
  if (period === 'semanal') return 'Fechamento da semana'
  if (period === 'mensal') return 'Fechamento do mês'
  return 'Venda do dia'
}

export function anchorDateForPeriod(period: RevenuePeriod, date: string): string {
  if (period === 'mensal') return startOfMonth(date)
  if (period === 'semanal') return startOfWeek(date)
  return date
}
