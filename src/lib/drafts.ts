import { browserStore, type KeyValueStore } from './kv.ts'
import type { DiagnosisAnswers, Employees, ExpenseCategory, Ramo, RevenueCategory, RevenuePeriod } from './types.ts'

export const CAIXA_DRAFT_KEY = 'emdia.draft.caixa.v1'
export const DIAGNOSIS_DRAFT_KEY = 'emdia.draft.diagnostico.v1'

export type RevenueDraft = {
  id?: string
  date: string
  description: string
  category: RevenueCategory
  hasInvoice: boolean
  amount: string
  period: RevenuePeriod
}

export type ExpenseDraft = {
  id?: string
  date: string
  description: string
  category: ExpenseCategory
  amount: string
}

export type CaixaDraft = {
  revenue: RevenueDraft | null
  expense: ExpenseDraft | null
}

export type DiagnosisDraft = {
  step: 1 | 2 | 3 | 4
  answers: DiagnosisAnswers
  revenueText: string
}

function storeOrBrowser(store?: KeyValueStore | null): KeyValueStore | null {
  return store ?? browserStore()
}

function isRevenuePeriod(value: unknown): value is RevenuePeriod {
  return value === 'diario' || value === 'semanal' || value === 'mensal'
}

function isRevenueCategory(value: unknown): value is RevenueCategory {
  return value === 'comercio' || value === 'servicos'
}

function isExpenseCategory(value: unknown): value is ExpenseCategory {
  return (
    value === 'fornecedores' ||
    value === 'aluguel' ||
    value === 'energia' ||
    value === 'maquininha' ||
    value === 'das' ||
    value === 'outros'
  )
}

function isEmployees(value: unknown): value is Employees {
  return value === 0 || value === 1 || value === 2 || value === 3
}

function isRamo(value: unknown): value is Ramo {
  return value === 'comercio' || value === 'servicos' || value === 'ambos'
}

function normalizeRevenueDraft(raw: unknown): RevenueDraft | null {
  if (!raw || typeof raw !== 'object') return null
  const draft = raw as Partial<RevenueDraft>
  if (typeof draft.date !== 'string' || typeof draft.description !== 'string' || typeof draft.amount !== 'string') {
    return null
  }
  return {
    id: typeof draft.id === 'string' ? draft.id : undefined,
    date: draft.date,
    description: draft.description,
    category: isRevenueCategory(draft.category) ? draft.category : 'comercio',
    hasInvoice: Boolean(draft.hasInvoice),
    amount: draft.amount,
    period: isRevenuePeriod(draft.period) ? draft.period : 'diario',
  }
}

function normalizeExpenseDraft(raw: unknown): ExpenseDraft | null {
  if (!raw || typeof raw !== 'object') return null
  const draft = raw as Partial<ExpenseDraft>
  if (typeof draft.date !== 'string' || typeof draft.description !== 'string' || typeof draft.amount !== 'string') {
    return null
  }
  return {
    id: typeof draft.id === 'string' ? draft.id : undefined,
    date: draft.date,
    description: draft.description,
    category: isExpenseCategory(draft.category) ? draft.category : 'fornecedores',
    amount: draft.amount,
  }
}

function normalizeAnswers(raw: unknown): DiagnosisAnswers | null {
  if (!raw || typeof raw !== 'object') return null
  const answers = raw as Partial<DiagnosisAnswers>
  if (typeof answers.revenue !== 'number' || !Number.isFinite(answers.revenue) || answers.revenue < 0) return null
  if (!isEmployees(answers.employees) || !isRamo(answers.ramo)) return null
  return {
    revenue: answers.revenue,
    hasCnpjMei: Boolean(answers.hasCnpjMei),
    isDriver: Boolean(answers.isDriver),
    employees: answers.employees,
    ramo: answers.ramo,
  }
}

export function loadCaixaDraft(store?: KeyValueStore | null): CaixaDraft | null {
  try {
    const raw = storeOrBrowser(store)?.getItem(CAIXA_DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CaixaDraft>
    const revenue = normalizeRevenueDraft(parsed.revenue)
    const expense = normalizeExpenseDraft(parsed.expense)
    if (!revenue && !expense) return null
    return { revenue, expense }
  } catch {
    return null
  }
}

export function saveCaixaDraft(draft: CaixaDraft, store?: KeyValueStore | null): void {
  const target = storeOrBrowser(store)
  if (!target) return
  if (!draft.revenue && !draft.expense) {
    target.removeItem(CAIXA_DRAFT_KEY)
    return
  }
  target.setItem(CAIXA_DRAFT_KEY, JSON.stringify(draft))
}

export function clearCaixaDraft(store?: KeyValueStore | null): void {
  storeOrBrowser(store)?.removeItem(CAIXA_DRAFT_KEY)
}

export function loadDiagnosisDraft(store?: KeyValueStore | null): DiagnosisDraft | null {
  try {
    const raw = storeOrBrowser(store)?.getItem(DIAGNOSIS_DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DiagnosisDraft>
    const answers = normalizeAnswers(parsed.answers)
    const step = parsed.step
    if (!answers || (step !== 1 && step !== 2 && step !== 3 && step !== 4)) return null
    return {
      step,
      answers,
      revenueText: typeof parsed.revenueText === 'string' ? parsed.revenueText : '',
    }
  } catch {
    return null
  }
}

export function saveDiagnosisDraft(draft: DiagnosisDraft, store?: KeyValueStore | null): void {
  storeOrBrowser(store)?.setItem(DIAGNOSIS_DRAFT_KEY, JSON.stringify(draft))
}

export function clearDiagnosisDraft(store?: KeyValueStore | null): void {
  storeOrBrowser(store)?.removeItem(DIAGNOSIS_DRAFT_KEY)
}
