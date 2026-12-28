import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { saveAutoBackup } from '../lib/autoBackup'
import { buildExampleStore } from '../lib/example'
import { clearStore, emptyStore, loadStore, normalizeStore, saveStore } from '../lib/storage'
import type {
  AppStore,
  BusinessCategory,
  CashPeriod,
  DiagnosisResult,
  ExpenseEntry,
  RevenueEntry,
  SavedProfile,
  Supplier,
} from '../lib/types'
import { MAX_SUPPLIERS } from '../lib/suppliers'

type AppStateValue = {
  store: AppStore
  saveProfile: (result: DiagnosisResult) => void
  addEntry: (entry: Omit<RevenueEntry, 'id'>) => void
  updateEntry: (entry: RevenueEntry) => void
  deleteEntry: (id: string) => void
  addExpense: (entry: Omit<ExpenseEntry, 'id'>) => void
  updateExpense: (entry: ExpenseEntry) => void
  deleteExpense: (id: string) => void
  toggleDas: (monthKey: string) => void
  toggleTask: (taskId: string) => void
  loadExample: () => void
  restoreStore: (raw: unknown) => boolean
  resetAll: () => void
  saveBusinessCategory: (category: BusinessCategory) => void
  saveCity: (city: string) => void
  saveCashPeriod: (period: CashPeriod) => void
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void
  deleteSupplier: (id: string) => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

function persist(next: AppStore): AppStore {
  saveStore(next)
  void saveAutoBackup(next).catch(() => undefined)
  return next
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AppStore>(() => loadStore())

  const value = useMemo<AppStateValue>(
    () => ({
      store,
      saveProfile: (result) => {
        const profile: SavedProfile = { ...result, savedAt: new Date().toISOString() }
        setStore((current) => persist({ ...current, profile, exampleActive: false }))
      },
      addEntry: (entry) => {
        const nextEntry: RevenueEntry = { ...entry, id: crypto.randomUUID() }
        setStore((current) =>
          persist({ ...current, entries: [nextEntry, ...current.entries], exampleActive: false }),
        )
      },
      updateEntry: (entry) => {
        setStore((current) =>
          persist({
            ...current,
            entries: current.entries.map((item) => (item.id === entry.id ? entry : item)),
            exampleActive: false,
          }),
        )
      },
      deleteEntry: (id) => {
        setStore((current) =>
          persist({
            ...current,
            entries: current.entries.filter((item) => item.id !== id),
            exampleActive: false,
          }),
        )
      },
      addExpense: (entry) => {
        const nextEntry: ExpenseEntry = { ...entry, id: crypto.randomUUID() }
        setStore((current) =>
          persist({ ...current, expenses: [nextEntry, ...current.expenses], exampleActive: false }),
        )
      },
      updateExpense: (entry) => {
        setStore((current) =>
          persist({
            ...current,
            expenses: current.expenses.map((item) => (item.id === entry.id ? entry : item)),
            exampleActive: false,
          }),
        )
      },
      deleteExpense: (id) => {
        setStore((current) =>
          persist({
            ...current,
            expenses: current.expenses.filter((item) => item.id !== id),
            exampleActive: false,
          }),
        )
      },
      toggleDas: (monthKey) => {
        setStore((current) =>
          persist({
            ...current,
            dasPaid: { ...current.dasPaid, [monthKey]: !current.dasPaid[monthKey] },
          }),
        )
      },
      toggleTask: (taskId) => {
        setStore((current) =>
          persist({
            ...current,
            tasksDone: { ...current.tasksDone, [taskId]: !current.tasksDone[taskId] },
          }),
        )
      },
      loadExample: () => {
        setStore(persist(buildExampleStore()))
      },
      restoreStore: (raw) => {
        if (!raw || typeof raw !== 'object') return false
        const parsed = raw as Omit<Partial<AppStore>, 'version'> & { version?: number }
        const version = Number(parsed.version)
        if (version !== 1 && version !== 2 && version !== 3) return false
        setStore(persist(normalizeStore(parsed)))
        return true
      },
      saveBusinessCategory: (category) => {
        setStore((current) => persist({ ...current, businessCategory: category, exampleActive: false }))
      },
      saveCity: (city) => {
        setStore((current) => persist({ ...current, city: city.trim(), exampleActive: false }))
      },
      saveCashPeriod: (period) => {
        setStore((current) => persist({ ...current, cashPeriod: period }))
      },
      addSupplier: (supplier) => {
        setStore((current) => {
          if (current.suppliers.length >= MAX_SUPPLIERS) return current
          const next: Supplier = { ...supplier, id: crypto.randomUUID() }
          return persist({ ...current, suppliers: [next, ...current.suppliers], exampleActive: false })
        })
      },
      deleteSupplier: (id) => {
        setStore((current) =>
          persist({
            ...current,
            suppliers: current.suppliers.filter((item) => item.id !== id),
            exampleActive: false,
          }),
        )
      },
      resetAll: () => {
        void saveAutoBackup(store)
          .catch(() => undefined)
          .finally(() => {
            clearStore()
            setStore(emptyStore())
          })
      },
    }),
    [store],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState precisa estar dentro do AppStateProvider')
  return value
}
