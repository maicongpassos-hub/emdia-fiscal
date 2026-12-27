import { Link } from 'react-router-dom'
import { formatBRL, formatPercent } from '../lib/money'
import { cashSummary } from '../lib/cash'
import { activeLimit, REGIME_LABEL, thermometerTone } from '../lib/tax'
import { useAppState } from '../state/AppState'

export function HomePage() {
  const { store, loadExample, resetAll } = useAppState()
  const summary = cashSummary(store.entries, store.expenses)
  const { limit, label } = activeLimit(store.profile)
  const ratio = limit > 0 ? summary.gross / limit : 0
  const tone = thermometerTone(ratio)
  const remaining = Math.max(0, limit - summary.gross)
  const paidCount = Object.values(store.dasPaid).filter(Boolean).length
  const regimePill = store.profile ? `${REGIME_LABEL[store.profile.regime]} 2027` : 'Sem diagnóstico'

  return (
    <>
      <section className="hero-balance">
        <div className="row-between">
          <span className="pill">{regimePill}</span>
          <span className="pill">{formatPercent(ratio * 100)} do teto</span>
        </div>
        <div>
          <p className="muted">Faturamento bruto 2027</p>
          <p className="balance-amount money">
            {formatBRL(summary.gross)} <span style={{ fontSize: '0.55em', opacity: 0.8 }}>/ {formatBRL(limit)}</span>
          </p>
        </div>
        <div className={`progress ${tone === 'attention' ? 'gold' : tone === 'alert' ? 'ink' : ''}`}>
          <span style={{ width: `${Math.min(100, ratio * 100)}%` }} />
        </div>
        <p className="lede">
          {label}. Folga de {formatBRL(remaining)}. O teto olha só o faturamento bruto.
        </p>
        <div className="actions">
          <Link className="btn btn-light" to="/diagnostico">
            Fazer diagnóstico
          </Link>
          <Link className="btn btn-gold" to="/caixa">
            Abrir o caixa
          </Link>
        </div>
      </section>

      {store.exampleActive ? (
        <p className="banner">Exemplo de mercadinho MEI carregado, com vendas e despesas.</p>
      ) : null}

      {tone === 'alert' ? (
        <p className="alert-banner">
          <strong>Limite em alerta.</strong> O faturamento bruto passou de 90% do teto. Revise o ritmo das vendas.
        </p>
      ) : null}

      <section className="stat-grid">
        <article className="stat">
          <span>Despesas</span>
          <strong className="money">{formatBRL(summary.spent)}</strong>
        </article>
        <article className={summary.profit >= 0 ? 'stat profit' : 'stat'}>
          <span>Lucro líquido</span>
          <strong className="money">{formatBRL(summary.profit)}</strong>
        </article>
        <article className="stat">
          <span>Reserva / pró-labore</span>
          <strong className="money">{formatBRL(summary.reserve)}</strong>
        </article>
        <article className="stat">
          <span>DAS em dia</span>
          <strong>{paidCount} de 12</strong>
        </article>
      </section>

      <section className="tile-grid">
        <Link className="tile" to="/diagnostico">
          <span>Diagnóstico</span>
          <strong>Enquadramento 2027</strong>
        </Link>
        <Link className="tile" to="/caixa">
          <span>Caixa</span>
          <strong>Entradas e despesas</strong>
        </Link>
        <Link className="tile" to="/calendario">
          <span>Agenda</span>
          <strong>DAS e obrigações</strong>
        </Link>
        <Link className="tile" to="/ferramentas">
          <span>Ferramentas</span>
          <strong>Preço e funcionário</strong>
        </Link>
        <Link className="tile" to="/consultor">
          <span>Consultor</span>
          <strong>Ramo e fornecedor</strong>
        </Link>
      </section>

      <section className="grid-2">
        <article className="card">
          <h2>Ver o app cheio</h2>
          <p className="muted">Carrega o mercadinho MEI com vendas, despesas, teto e DAS.</p>
          <button className="btn btn-gold" type="button" onClick={loadExample}>
            Carregar exemplo de mercadinho MEI
          </button>
        </article>
        <article className="card">
          <h2>Começar limpo</h2>
          <p className="muted">Apaga os dados deste aparelho.</p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              if (window.confirm('Apagar todos os dados do EmDia neste aparelho?')) resetAll()
            }}
          >
            Zerar meus dados
          </button>
        </article>
      </section>
    </>
  )
}
