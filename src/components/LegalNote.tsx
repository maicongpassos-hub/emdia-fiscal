import { useState } from 'react'

export type LegalDoc = 'termos' | 'privacidade'

const TERMS = [
  'O EmDia é uma ferramenta de organização e educação fiscal. Ele ajuda a anotar o caixa e a entender as regras de 2027 em linguagem simples.',
  'As contas e respostas usam só fontes oficiais do governo, em sites .gov.br, com o link para você conferir.',
  'O EmDia não substitui um contador com CRC. O Decreto-Lei nº 9.295/1946 reserva a escrituração formal, a folha e a assinatura técnica ao profissional registrado.',
  'Nada aqui tem validade legal como orientação profissional. O aplicativo não emite parecer, não assina guia e não representa você perante o governo.',
  'Antes de qualquer pagamento, confira a guia, o valor e o prazo nos portais oficiais do governo. A conferência final é sua.',
] as const

const PRIVACY = [
  'O EmDia guarda tudo apenas neste aparelho. Faturamento, anotações e perfil ficam no celular ou no computador que você está usando.',
  'Não enviamos faturamento, CPF ou CNPJ para servidores externos. O EmDia não tem cadastro em nuvem e não pede esses documentos.',
  'Não há rastreador de anúncio. O aplicativo não vende dados e não monta perfil para propaganda.',
  'Você pode exportar tudo em 1 toque, baixando a cópia de segurança em JSON, e também apagar tudo em 1 toque em Zerar meus dados.',
  'A Lei nº 13.709/2018 (LGPD) garante o direito de saber onde seus dados estão, de levá-los com você e de apagá-los quando quiser.',
] as const

export function LegalSheets({
  doc,
  onClose,
}: {
  doc: LegalDoc | null
  onClose: () => void
}) {
  if (!doc) return null
  const isPrivacy = doc === 'privacidade'
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={isPrivacy ? 'privacidade-titulo' : 'termo-uso-titulo'}
        onClick={(event) => event.stopPropagation()}
      >
        <p className="kicker">EmDia · Gestão fiscal</p>
        <h2 id={isPrivacy ? 'privacidade-titulo' : 'termo-uso-titulo'}>
          {isPrivacy ? 'Política de Privacidade (LGPD)' : 'Termos de Uso'}
        </h2>
        <p className="muted">
          {isPrivacy
            ? 'Lei nº 13.709/2018. Linguagem simples, para o dia a dia da loja.'
            : 'Cinco pontos simples. Leia com calma.'}
        </p>
        <ol className="steps">
          {(isPrivacy ? PRIVACY : TERMS).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <button className="btn btn-primary" type="button" onClick={onClose}>
          Entendi
        </button>
      </div>
    </div>
  )
}

export function LegalLinks({ onOpen }: { onOpen: (doc: LegalDoc) => void }) {
  return (
    <p className="legal-links">
      <button className="legal-terms-btn" type="button" onClick={() => onOpen('termos')}>
        Termos de Uso
      </button>
      <span aria-hidden="true"> · </span>
      <button className="legal-terms-btn" type="button" onClick={() => onOpen('privacidade')}>
        Privacidade (LGPD)
      </button>
    </p>
  )
}

export function LegalNote({ compact = false }: { compact?: boolean }) {
  const [doc, setDoc] = useState<LegalDoc | null>(null)

  return (
    <>
      <aside className={compact ? 'legal legal-compact' : 'legal'} aria-label="Aviso legal">
        <p>
          O EmDia é uma ferramenta de apoio à organização e educação fiscal. Não substitui assessoria
          contábil de profissional registrado no CRC nem tem validade legal como orientação profissional.
        </p>
        <LegalLinks onOpen={setDoc} />
      </aside>
      <LegalSheets doc={doc} onClose={() => setDoc(null)} />
    </>
  )
}
