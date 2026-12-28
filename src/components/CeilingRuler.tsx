import { formatBRL, formatPercent } from '../lib/money'

const TICKS = [0, 50, 70, 90, 100]

export function CeilingRuler({
  gross,
  limit,
  label,
  ratio,
}: {
  gross: number
  limit: number
  label: string
  ratio: number
}) {
  const pct = Math.min(100, Math.max(0, ratio * 100))
  return (
    <section className="ruler-block" aria-label={label}>
      <div className="ruler-head">
        <p className="kicker">Régua do teto 2027</p>
        <p className="ruler-readout">
          <span className="money">{formatBRL(gross)}</span>
          <span>de {formatBRL(limit)}</span>
        </p>
      </div>
      <div className="ruler" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <span className="ruler-fill" style={{ width: `${pct}%` }} />
        {TICKS.map((tick) => (
          <span key={tick} className="ruler-tick" style={{ left: `${tick}%` }}>
            <i />
            <em>{tick}%</em>
          </span>
        ))}
        <span className="ruler-needle" style={{ left: `${pct}%` }} />
      </div>
      <p className="muted">
        {label}. {formatPercent(pct)} do teto. A régua soma todo o faturamento bruto de 2027, seja lançado no dia, na semana ou no mês.
      </p>
    </section>
  )
}
