import { useState } from 'react'

const TERMS = [
  'O EmDia serve para organizar o dia a dia e ensinar, em linguagem simples, as regras fiscais de 2027. Não é um escritório de contabilidade.',
  'As respostas de imposto citam só fontes oficiais do governo, em sites .gov.br, com o link para você conferir.',
  'Os dados ficam salvos neste aparelho. Você pode fazer backup e restaurar quando quiser. Nada é enviado para um servidor do EmDia.',
  'Antes de pagar, o comerciante confere a guia e o valor nos portais oficiais do governo. O EmDia mostra o caminho, mas a conferência final é sua.',
  'O aplicativo respeita o Decreto-Lei nº 9.295/1946: escrituração formal, folha e assinatura técnica ficam com o contador registrado no CRC.',
] as const

export function LegalNote({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <aside className={compact ? 'legal legal-compact' : 'legal'} aria-label="Aviso legal">
        <p>
          O EmDia é uma ferramenta de apoio à organização e educação fiscal. Não substitui assessoria
          contábil de profissional registrado no CRC nem tem validade legal como orientação profissional.
        </p>
        <button className="legal-terms-btn" type="button" onClick={() => setOpen(true)}>
          Ler Termo de Uso
        </button>
      </aside>
      {open ? (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="termo-uso-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="kicker">EmDia · Gestão fiscal</p>
            <h2 id="termo-uso-titulo">Termo de Uso</h2>
            <p className="muted">Cinco pontos simples. Leia com calma.</p>
            <ol className="steps">
              {TERMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <button className="btn btn-primary" type="button" onClick={() => setOpen(false)}>
              Entendi
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
