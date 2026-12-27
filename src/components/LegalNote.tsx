export function LegalNote({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={compact ? 'legal legal-compact' : 'legal'} aria-label="Aviso legal">
      <p>
        <strong>Aviso legal.</strong> O EmDia é um assistente pessoal de organização fiscal e
        educação tributária para regimes dispensados de escrituração obrigatória, como o
        nanoempreendedor e o MEI. Não substitui contador registrado no CRC para escrituração
        formal, folha de pagamento ou assinatura técnica, nos termos do Decreto-Lei nº 9.295/1946.
      </p>
    </aside>
  )
}
