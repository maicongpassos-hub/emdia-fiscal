import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  countProtectedRecords,
  createMemorySnapshotStore,
  formatBackupWhen,
  listSnapshots,
  restoreSnapshot,
  retainSnapshots,
  saveAutoBackup,
  shouldOfferRestore,
  type BackupSnapshot,
} from './autoBackup.ts'
import { emptyStore } from './storage.ts'
import type { AppStore } from './types.ts'

function storeWithSales(count: number): AppStore {
  const store = emptyStore()
  store.entries = Array.from({ length: count }, (_, index) => ({
    id: `venda-${index}`,
    date: '2027-01-15',
    description: `Venda ${index + 1}`,
    category: 'comercio',
    amount: 10,
    hasInvoice: false,
    period: 'diario',
  }))
  return store
}

describe('backup automático no aparelho', () => {
  it('guarda só os 5 salvamentos mais recentes', () => {
    const snapshots: BackupSnapshot[] = Array.from({ length: 7 }, (_, index) => ({
      id: `snap-${index}`,
      savedAt: `2027-01-1${index}T10:00:00.000Z`,
      entryCount: index,
      store: emptyStore(),
    }))
    const kept = retainSnapshots(snapshots)
    assert.equal(kept.length, 5)
    assert.equal(kept[0]?.id, 'snap-6')
    assert.equal(kept[4]?.id, 'snap-2')
  })

  it('salva, lista e restaura um retrato do caixa', async () => {
    const memory = createMemorySnapshotStore()
    const first = await saveAutoBackup(storeWithSales(2), memory, new Date('2027-01-15T12:00:00.000Z'))
    await saveAutoBackup(storeWithSales(4), memory, new Date('2027-01-15T13:00:00.000Z'))
    const listed = await listSnapshots(memory)
    assert.equal(listed.length, 2)
    assert.equal(listed[0]?.entryCount, 4)
    const restored = await restoreSnapshot(first.id, memory)
    assert.equal(restored?.entries.length, 2)
    assert.equal(countProtectedRecords(storeWithSales(3)), 3)
  })

  it('oferece recuperação só quando o armazenamento principal sumiu', () => {
    const snapshots: BackupSnapshot[] = [
      {
        id: 'snap-1',
        savedAt: '2027-01-15T12:00:00.000Z',
        entryCount: 2,
        store: storeWithSales(2),
      },
    ]
    assert.equal(shouldOfferRestore(true, snapshots), true)
    assert.equal(shouldOfferRestore(false, snapshots), false)
    assert.equal(shouldOfferRestore(true, []), false)
  })

  it('escreve o horário do último salvamento em linguagem simples', () => {
    const now = new Date('2027-01-15T18:30:00')
    const label = formatBackupWhen(new Date('2027-01-15T09:05:00').toISOString(), now)
    assert.match(label, /^hoje às \d{2}:\d{2}$/)
  })
})
