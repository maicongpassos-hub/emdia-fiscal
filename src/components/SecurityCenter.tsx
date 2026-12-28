import { useEffect, useRef, useState } from 'react'
import {
  formatBackupWhen,
  listSnapshots,
  loadLastExportAt,
  restoreSnapshot,
  saveLastExportAt,
  type BackupSnapshot,
} from '../lib/autoBackup'
import { downloadText } from '../lib/cash'
import { useAppState } from '../state/AppState'

export function SecurityCenter() {
  const { store, restoreStore } = useAppState()
  const [snapshots, setSnapshots] = useState<BackupSnapshot[]>([])
  const [lastExport, setLastExport] = useState<string | null>(() => loadLastExportAt())
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void listSnapshots()
      .then(setSnapshots)
      .catch(() => setSnapshots([]))
  }, [store])

  const latest = snapshots[0] ?? null

  async function restoreFile(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      if (!restoreStore(parsed)) window.alert('Esse arquivo não é um backup válido do EmDia.')
    } catch {
      window.alert('Não consegui ler o backup.')
    }
  }

  async function restoreAuto(id: string) {
    if (!window.confirm('Restaurar este backup automático? Os dados atuais deste aparelho serão substituídos.')) {
      return
    }
    const restored = await restoreSnapshot(id)
    if (!restored || !restoreStore(restored)) {
      window.alert('Não consegui restaurar esse backup automático.')
    }
  }

  function downloadCopy() {
    downloadText('emdia-backup.json', JSON.stringify(store, null, 2), 'application/json')
    saveLastExportAt()
    setLastExport(loadLastExportAt())
  }

  return (
    <section className="card security-center" aria-labelledby="seguranca-backups">
      <p className="kicker">Neste aparelho</p>
      <h2 id="seguranca-backups">Central de Segurança & Backups</h2>
      <p className="muted">
        O EmDia guarda uma cópia automática neste aparelho, além dos dados do dia a dia. Nada sai daqui sem você baixar.
      </p>
      <p className="backup-status">
        {latest
          ? `Último salvamento automático: ${formatBackupWhen(latest.savedAt)} · ${latest.entryCount} registros protegidos`
          : 'Ainda não há salvamento automático neste aparelho. Ele começa quando você anota ou altera algum dado.'}
      </p>
      {snapshots.length > 0 ? (
        <ul className="snapshot-list">
          {snapshots.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{formatBackupWhen(item.savedAt)}</strong>
                <p className="muted">{item.entryCount} registros protegidos</p>
              </div>
              <button className="btn btn-ghost" type="button" onClick={() => void restoreAuto(item.id)}>
                Restaurar
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="actions">
        <button className="btn btn-primary" type="button" onClick={downloadCopy}>
          Baixar cópia de segurança (.json)
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => fileRef.current?.click()}>
          Restaurar cópia baixada
        </button>
        <input
          ref={fileRef}
          className="sr-only"
          type="file"
          accept="application/json"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void restoreFile(file)
            event.target.value = ''
          }}
        />
      </div>
      <p className="muted">
        {lastExport
          ? `Última cópia baixada: ${formatBackupWhen(lastExport)}.`
          : 'Você ainda não baixou uma cópia neste aparelho.'}{' '}
        Baixe uma cópia de vez em quando para guardar no celular ou no seu WhatsApp.
      </p>
    </section>
  )
}
