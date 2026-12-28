import { Link } from 'react-router-dom'
import { CeilingRuler } from '../components/CeilingRuler'
import { Monogram, Wordmark } from '../components/Brand'
import { nextDueForStore } from '../lib/agenda'
import { cashSummary } from '../lib/cash'
import { formatBRL, todayISO } from '../lib/money'
import {
  compareAmount,
  formatPeriodLabel,
  PERIOD_HOME_LABEL,
  PERIOD_LABEL,
  periodSummary,
  previousPeriodDate,
} from '../lib/periods'
import { activeLimit, REGIME_LABEL, thermometerTone } from '../lib/tax'
import type { CashPeriod } from '../lib/types'
import { useAppState } from '../state/AppState'

const PERIODS: CashPeriod[] = ['diario', 'semanal', 'mensal']

export function HomePage() {
  const { store, loadExample, resetAll, saveCashPeriod } = useAppState()
  const today = todayISO()
  const annual = cashSummary(store.entries, store.expenses)
  const { limit, label } = activeLimit(store.profile)
  const ratio = limit > 0 ? annual.gross / limit : 0
  const tone = thermometerTone(ratio)
  const period = store.cashPeriod
  const current = periodSummary(store.entries, store.expenses, today, period)
  const previous = periodSummary(store.entries, store.expenses, previousPeriodDate(today, period), period)
  const nextDue = nextDueForStore(store, today)
  const regimeLine = store.profile ? `Regime ${REGIME_LABEL[store.profile.regime]}` : 'Regime a definir'

  return (
    <>
      <header className="masthead">
        <p className="masthead-kicker">Edição 2027 · {regimeLine}</p>
        <div className="masthead-brand">
          <div>
            <Wordmark />
            <h1 className="page-title">O ofício em dia, no papel do balcão.</h1>
          </div>
          <Monogram className="masthead-seal" />
        </div>
        <p className="lede">
          Almanaque do comerciante: teto do ano, próximo tributo e o resumo do período.
        </p>
      </header>

      {store.exampleActive ? <p className="banner">Exemplo de mercadinho MEI carregado, com vendas e despesas.</p> : null}
      {tone === 'alert' ? (
        <p className="alert-banner">
          <strong>Limite em alerta.</strong> O faturamento bruto passou de 90% do teto. Revise o ritmo das vendas.
        </p>
      ) : null}

      <CeilingRuler gross={annual.gross} limit={limit} label={label} ratio={ratio} />

      <section className="editorial-index">
        <article className="index-block">
          <p className="index-no">01</p>
          <h2>Próximo tributo</h2>
          <p className="index-title">{nextDue.title}</p>
          <p className="money index-amount">{nextDue.amountLabel}</p>
          <p className="muted">
            Vence {nextDue.dueLabel}. {nextDue.detail}
          </p>
          <Link className="btn btn-primary" to="/calendario">
            Abrir a agenda
          </Link>
        </article>
        <article className="index-block">
          <p className="index-no">02</p>
          <h2>Resumo do período</h2>
          <div className="segmented three" role="group" aria-label="Período do resumo">
            {PERIODS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={period === item}
                onClick={() => saveCashPeriod(item)}
              >
                {PERIOD_HOME_LABEL[item]}
              </button>
            ))}
          </div>
          <p className="muted">
            {PERIOD_LABEL[period]} · {formatPeriodLabel(today, period)}
          </p>
          <dl className="ledger">
            <div>
              <dt>Faturamento</dt>
              <dd className="money">{formatBRL(current.gross)}</dd>
            </div>
            <div>
              <dt>Despesas</dt>
              <dd className="money">{formatBRL(current.spent)}</dd>
            </div>
            <div>
              <dt>Lucro líquido</dt>
              <dd className={current.profit >= 0 ? 'money kpi-profit' : 'money'}>{formatBRL(current.profit)}</dd>
            </div>
          </dl>
          <p className="muted">Faturamento {compareAmount(current.gross, previous.gross)}.</p>
          <Link className="btn btn-gold" to="/caixa">
            Lançar no caixa
          </Link>
        </article>
      </section>

      <nav className="chapter-list" aria-label="Capítulos">
        <Link to="/diagnostico">
          <span>03</span>
          <strong>Diagnóstico 2027</strong>
        </Link>
        <Link to="/caixa">
          <span>04</span>
          <strong>Caixa do período</strong>
        </Link>
        <Link to="/calendario">
          <span>05</span>
          <strong>Agenda de tributos</strong>
        </Link>
        <Link to="/ferramentas">
          <span>06</span>
          <strong>Preço e ofício</strong>
        </Link>
        <Link to="/consultor">
          <span>07</span>
          <strong>Consultor do ramo</strong>
        </Link>
      </nav>

      <section className="grid-2">
        <article className="card">
          <h2>Ver o almanaque cheio</h2>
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
