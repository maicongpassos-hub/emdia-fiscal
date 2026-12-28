export type Ramo = 'comercio' | 'servicos' | 'ambos'
export type BusinessCategory =
  | 'alimentacao'
  | 'vestuario'
  | 'beleza'
  | 'mercadinho'
  | 'oficina'
  | 'servicos'
  | 'eletronicos'
  | 'motorista'
export type Employees = 0 | 1 | 2 | 3
export type Regime = 'nano' | 'mei' | 'mei-formalizar' | 'simples'
export type RevenueCategory = 'comercio' | 'servicos'
export type CashPeriod = 'diario' | 'semanal' | 'mensal'
export type RevenuePeriod = CashPeriod
export type TaxSphere = 'federal' | 'estadual' | 'municipal'
export type ThermometerTone = 'safe' | 'attention' | 'alert'
export type ExpenseCategory =
  | 'fornecedores'
  | 'aluguel'
  | 'energia'
  | 'maquininha'
  | 'das'
  | 'outros'

export type DiagnosisAnswers = {
  revenue: number
  hasCnpjMei: boolean
  isDriver: boolean
  employees: Employees
  ramo: Ramo
}

export type DiagnosisResult = {
  regime: Regime
  title: string
  headline: string
  summary: string
  annualLimit: number
  limitLabel: string
  reasons: string[]
  nextSteps: string[]
  needsAccountant: boolean
  answers: DiagnosisAnswers
}

export type SavedProfile = DiagnosisResult & {
  savedAt: string
}

export type RevenueEntry = {
  id: string
  date: string
  description: string
  category: RevenueCategory
  amount: number
  hasInvoice: boolean
  period: RevenuePeriod
}

export type ExpenseEntry = {
  id: string
  date: string
  description: string
  category: ExpenseCategory
  amount: number
}

export type Supplier = {
  id: string
  name: string
  contact: string
  unitPrice: number
  minOrder: number
  deliveryDays: number
  notes: string
}

export type AppStore = {
  version: 3
  profile: SavedProfile | null
  entries: RevenueEntry[]
  expenses: ExpenseEntry[]
  dasPaid: Record<string, boolean>
  tasksDone: Record<string, boolean>
  exampleActive: boolean
  businessCategory: BusinessCategory | null
  city: string
  suppliers: Supplier[]
  cashPeriod: CashPeriod
}

export type OfficialSource = {
  label: string
  organ: string
  url: string
}

export type FaqItem = {
  id: string
  topic: string
  question: string
  keywords: string[]
  answer: string
  steps: string[]
  sources: OfficialSource[]
}

export type MonthlyReport = {
  monthKey: string
  comercioComNota: number
  comercioSemNota: number
  servicosComNota: number
  servicosSemNota: number
  totalComercio: number
  totalServicos: number
  total: number
}
