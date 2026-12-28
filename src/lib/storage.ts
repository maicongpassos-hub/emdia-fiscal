import { isCashPeriod } from './periods.ts'
import { isBusinessCategory } from './sectors.ts'
import type { AppStore, BusinessCategory, ExpenseEntry, RevenueEntry, Supplier } from './types.ts'

export const STORAGE_KEY = 'emdia.gestao-fiscal.v1'

export const emptyStore = (): AppStore => ({
  version: 3,
  profile: null,
  entries: [],
  expenses: [],
  dasPaid: {},
  tasksDone: {},
  exampleActive: false,
  businessCategory: null,
  city: '',
  suppliers: [],
  cashPeriod: 'diario',
})

function normalizeEntry(entry: Partial<RevenueEntry>): RevenueEntry | null {
  if (!entry.id || !entry.date || typeof entry.amount !== 'number') return null
  return {
    id: entry.id,
    date: entry.date,
    description: entry.description ?? '',
    category: entry.category === 'servicos' ? 'servicos' : 'comercio',
    amount: entry.amount,
    hasInvoice: Boolean(entry.hasInvoice),
    period: isCashPeriod(entry.period) ? entry.period : 'diario',
  }
}

function normalizeExpense(entry: Partial<ExpenseEntry>): ExpenseEntry | null {
  if (!entry.id || !entry.date || typeof entry.amount !== 'number') return null
  const category = entry.category
  const allowed: ExpenseEntry['category'][] = [
    'fornecedores',
    'aluguel',
    'energia',
    'maquininha',
    'das',
    'outros',
  ]
  return {
    id: entry.id,
    date: entry.date,
    description: entry.description ?? '',
    category: category && allowed.includes(category) ? category : 'outros',
    amount: entry.amount,
  }
}

function normalizeSupplier(entry: Partial<Supplier>): Supplier | null {
  if (!entry.id || !entry.name || typeof entry.unitPrice !== 'number') return null
  return {
    id: entry.id,
    name: entry.name,
    contact: entry.contact ?? '',
    unitPrice: entry.unitPrice,
    minOrder: typeof entry.minOrder === 'number' ? entry.minOrder : 0,
    deliveryDays: typeof entry.deliveryDays === 'number' ? entry.deliveryDays : 0,
    notes: entry.notes ?? '',
  }
}

export function normalizeStore(parsed: Omit<Partial<AppStore>, 'version'> & { version?: number }): AppStore {
  const category = parsed.businessCategory
  return {
    version: 3,
    profile: parsed.profile ?? null,
    entries: Array.isArray(parsed.entries)
      ? parsed.entries.map(normalizeEntry).filter((entry): entry is RevenueEntry => entry !== null)
      : [],
    expenses: Array.isArray(parsed.expenses)
      ? parsed.expenses.map(normalizeExpense).filter((entry): entry is ExpenseEntry => entry !== null)
      : [],
    dasPaid: parsed.dasPaid ?? {},
    tasksDone: parsed.tasksDone ?? {},
    exampleActive: Boolean(parsed.exampleActive),
    businessCategory: isBusinessCategory(category) ? category : null,
    city: typeof parsed.city === 'string' ? parsed.city : '',
    suppliers: Array.isArray(parsed.suppliers)
      ? parsed.suppliers.map(normalizeSupplier).filter((entry): entry is Supplier => entry !== null)
      : [],
    cashPeriod: isCashPeriod(parsed.cashPeriod) ? parsed.cashPeriod : 'diario',
  }
}

export function hasPersistedStore(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export function loadStore(): AppStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyStore()
    const parsed = JSON.parse(raw) as Omit<Partial<AppStore>, 'version'> & { version?: number }
    const version = Number(parsed.version)
    if (version !== 1 && version !== 2 && version !== 3) return emptyStore()
    return normalizeStore(parsed)
  } catch {
    return emptyStore()
  }
}

export function saveStore(store: AppStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function clearStore(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export type { BusinessCategory }
