import { browserStore, type KeyValueStore } from './kv.ts'
import { normalizeStore } from './storage.ts'
import type { AppStore } from './types.ts'

export const AUTO_BACKUP_DB = 'emdia-auto-backup'
export const AUTO_BACKUP_STORE = 'snapshots'
export const MAX_SNAPSHOTS = 5
export const LAST_EXPORT_KEY = 'emdia.last-external-backup.v1'

export type BackupSnapshot = {
  id: string
  savedAt: string
  entryCount: number
  store: AppStore
}

export type SnapshotStore = {
  list(): Promise<BackupSnapshot[]>
  put(snapshot: BackupSnapshot): Promise<void>
  remove(id: string): Promise<void>
}

export function countProtectedRecords(store: AppStore): number {
  return store.entries.length + store.expenses.length + store.suppliers.length
}

export function retainSnapshots(snapshots: BackupSnapshot[], max = MAX_SNAPSHOTS): BackupSnapshot[] {
  return [...snapshots].sort((a, b) => b.savedAt.localeCompare(a.savedAt)).slice(0, max)
}

export function snapshotHasData(snapshot: BackupSnapshot): boolean {
  return snapshot.entryCount > 0 || Boolean(snapshot.store.profile)
}

export function shouldOfferRestore(localStoreMissing: boolean, snapshots: BackupSnapshot[]): boolean {
  return localStoreMissing && snapshots.some(snapshotHasData)
}

export function formatBackupWhen(iso: string, now = new Date()): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'horário indisponível'
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  if (date.toDateString() === now.toDateString()) return `hoje às ${hh}:${mm}`
  return `${date.toLocaleDateString('pt-BR')} às ${hh}:${mm}`
}

export function createMemorySnapshotStore(seed: BackupSnapshot[] = []): SnapshotStore {
  const items = new Map(seed.map((item) => [item.id, item]))
  return {
    async list() {
      return [...items.values()]
    },
    async put(snapshot) {
      items.set(snapshot.id, snapshot)
    },
    async remove(id) {
      items.delete(id)
    },
  }
}

function openBackupDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(AUTO_BACKUP_DB, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(AUTO_BACKUP_STORE)) {
        db.createObjectStore(AUTO_BACKUP_STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB indisponível'))
  })
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Falha no backup automático'))
  })
}

export function createIndexedDbSnapshotStore(): SnapshotStore {
  return {
    async list() {
      const db = await openBackupDb()
      try {
        const tx = db.transaction(AUTO_BACKUP_STORE, 'readonly')
        const rows = await requestToPromise(tx.objectStore(AUTO_BACKUP_STORE).getAll())
        return (rows as BackupSnapshot[]).map((row) => ({
          ...row,
          store: normalizeStore(row.store),
        }))
      } finally {
        db.close()
      }
    },
    async put(snapshot) {
      const db = await openBackupDb()
      try {
        const tx = db.transaction(AUTO_BACKUP_STORE, 'readwrite')
        await requestToPromise(tx.objectStore(AUTO_BACKUP_STORE).put(snapshot))
      } finally {
        db.close()
      }
    },
    async remove(id) {
      const db = await openBackupDb()
      try {
        const tx = db.transaction(AUTO_BACKUP_STORE, 'readwrite')
        await requestToPromise(tx.objectStore(AUTO_BACKUP_STORE).delete(id))
      } finally {
        db.close()
      }
    },
  }
}

let defaultStore: SnapshotStore | null = null

export function getSnapshotStore(): SnapshotStore {
  if (!defaultStore) {
    defaultStore =
      typeof indexedDB === 'undefined' ? createMemorySnapshotStore() : createIndexedDbSnapshotStore()
  }
  return defaultStore
}

export async function listSnapshots(store: SnapshotStore = getSnapshotStore()): Promise<BackupSnapshot[]> {
  return retainSnapshots(await store.list())
}

export async function latestSnapshot(store: SnapshotStore = getSnapshotStore()): Promise<BackupSnapshot | null> {
  const snapshots = await listSnapshots(store)
  return snapshots[0] ?? null
}

export async function saveAutoBackup(
  appStore: AppStore,
  store: SnapshotStore = getSnapshotStore(),
  now = new Date(),
): Promise<BackupSnapshot> {
  const snapshot: BackupSnapshot = {
    id: crypto.randomUUID(),
    savedAt: now.toISOString(),
    entryCount: countProtectedRecords(appStore),
    store: appStore,
  }
  await store.put(snapshot)
  const kept = retainSnapshots(await store.list())
  const keepIds = new Set(kept.map((item) => item.id))
  for (const item of await store.list()) {
    if (!keepIds.has(item.id)) await store.remove(item.id)
  }
  return snapshot
}

export async function restoreSnapshot(
  id: string,
  store: SnapshotStore = getSnapshotStore(),
): Promise<AppStore | null> {
  const snapshots = await store.list()
  const found = snapshots.find((item) => item.id === id)
  return found ? normalizeStore(found.store) : null
}

export function loadLastExportAt(kv?: KeyValueStore | null): string | null {
  return (kv ?? browserStore())?.getItem(LAST_EXPORT_KEY) ?? null
}

export function saveLastExportAt(iso = new Date().toISOString(), kv?: KeyValueStore | null): void {
  ;(kv ?? browserStore())?.setItem(LAST_EXPORT_KEY, iso)
}
