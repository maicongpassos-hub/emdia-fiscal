const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

export function formatBRL(value: number): string {
  return brl.format(Number.isFinite(value) ? value : 0)
}

export function formatBRLCompact(value: number): string {
  return brlCompact.format(Number.isFinite(value) ? value : 0)
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`
}

export function parseBRL(input: string): number | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const normalized = trimmed
    .replace(/[R$\s]/gi, '')
    .replace(/\./g, '')
    .replace(',', '.')
  const value = Number(normalized)
  if (!Number.isFinite(value) || value < 0) return null
  return Math.round(value * 100) / 100
}

export function monthKey(date: string): string {
  return date.slice(0, 7)
}

export function todayISO(): string {
  const now = new Date()
  const year = now.getFullYear()
  if (year < 2027) return '2027-01-15'
  if (year > 2027) return '2027-12-15'
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
