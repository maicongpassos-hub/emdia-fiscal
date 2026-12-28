import { useState } from 'react'
import { hasConsent, saveConsent } from '../lib/consent'
import { LegalLinks, LegalSheets, type LegalDoc } from './LegalNote'

export function ConsentBanner() {
  const [accepted, setAccepted] = useState(() => hasConsent())
  const [doc, setDoc] = useState<LegalDoc | null>(null)

  if (accepted) return null

  return (
    <>
      <aside className="consent-card" aria-label="Antes de começar">
        <p className="kicker">Antes de começar</p>
        <p>
          Antes de começar: o EmDia organiza suas contas e mostra as regras oficiais do governo, mas não
          substitui um contador com CRC. Seus dados ficam só neste celular.
        </p>
        <LegalLinks onOpen={setDoc} />
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => {
            saveConsent()
            setAccepted(true)
          }}
        >
          Entendi, começar
        </button>
      </aside>
      <LegalSheets doc={doc} onClose={() => setDoc(null)} />
    </>
  )
}
