import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CeilingRuler } from '../components/CeilingRuler'
import { Monogram, Wordmark } from '../components/Brand'
import { InkStamp } from '../components/InkStamp'
import { listSnapshots, shouldOfferRestore, snapshotHasData, type BackupSnapshot } from '../lib/autoBackup'
import { cashSummary } from '../lib/cash'
import { formatBRL, todayISO } from '../lib/money'
import { ceilingProximityMessage, currentMonthLabel, monthDueItemsForStore } from '../lib/monthDue'
import {
  compareAmount,
  formatPeriodLabel,
  PERIOD_HOME_LABEL,
  PERIOD_LABEL,
  periodSummary,
  previousPeriodDate,
} from '../lib/periods'
import { whatsappInviteUrl } from '../lib/share'
import { hasPersistedStore } from '../lib/storage'
import { activeLimit, REGIME_LABEL, thermometerTone } from '../lib/tax'
import type { CashPeriod } from '../lib/types'
import { useAppState } from '../state/AppState'

const PERIODS: CashPeriod[] = ['diario', 'semanal', 'mensal']

export function HomePage() {
  const { store, loadExample, resetAll, restoreStore, saveCashPeriod, toggleDas, toggleTask } = useAppState()
  const [recovery, setRecovery] = useState<BackupSnapshot | null>(null)
  const today = todayISO()
  const annual = cashSummary(store.entries, store.expenses)
  const { limit, label } = activeLimit(store.profile)
  const ratio = limit > 0 ? annual.gross / limit : 0
  const tone = thermometerTone(ratio)
  const period = store.cashPeriod
  const current = periodSummary(store.entries, store.expenses, today, period)
  const previous = periodSummary(store.entries, store.expenses, previousPeriodDate(today, period), period)
  const monthItems = monthDueItemsForStore(store, today)
  const proximity = ceilingProximityMessage(annual.gross, limit)
  const regimeLine = store.profile ? REGIME_LABEL[store.profile.regime] : 'Perfil ainda não definido'

  function markDone(kind: 'das' | 'task' | null, stampId: string | null) {
    if (!kind || !stampId) return
    if (kind === 'das') toggleDas(stampId)
    else toggleTask(stampId)
  }

  useEffect(() => {
    let cancelled = false
    void listSnapshots()
      .then((snapshots) => {
        if (cancelled) return
        const useful = snapshots.find(snapshotHasData) ?? null
        setRecovery(shouldOfferRestore(!hasPersistedStore(), snapshots) ? useful : null)
      })
      .catch(() => {
        if (!cancelled) setRecovery(null)
      })
    return () => {
      cancelled = true
    }
  }, [store])

  return (
    <>
      <header className="masthead">
        <p className="trial-badge">Versão de teste aberta — tudo liberado para avaliação</p>
        <p className="masthead-kicker">Edição 2027 · {regimeLine}</p>
        <div className="masthead-brand">
          <div>
            <Wordmark />
            <h1 className="page-title">O ofício em dia, no papel do balcão.</h1>
          </div>
          <Monogram className="masthead-seal" />
        </div>
        <p className="lede">
          Veja o que vence neste mês, quanto ainda cabe no limite do ano e o dinheiro do período.
        </p>
      </header>

      {recovery ? (
        <aside className="banner restore-banner" role="status">
          <strong>Encontramos um backup automático neste aparelho.</strong>
          <p>
            Os dados principais foram apagados, mas o EmDia guardou {recovery.entryCount} registros. Você pode recuperar
            com 1 toque.
          </p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              restoreStore(recovery.store)
              setRecovery(null)
            }}
          >
            Recuperar backup automático
          </button>
        </aside>
      ) : null}

      {store.exampleActive ? <p className="banner">Exemplo de mercadinho MEI carregado, com vendas e despesas.</p> : null}

      <section className="month-due" aria-labelledby="vence-mes">
        <p className="kicker">Neste mês · {currentMonthLabel(today)}</p>
        <h2 id="vence-mes">O que vence neste mês</h2>
        <p className={ratio >= 0.7 ? 'month-alert' : 'month-ok'}>{proximity}</p>
        <div className="month-due-list">
          {monthItems.map((item) => (
            <article className="month-due-item" key={item.id}>
              <div className="row-between">
                <h3>{item.title}</h3>
                {item.done ? <InkStamp /> : null}
              </div>
              <p className="money">{item.amountLabel}</p>
              <p className="muted">Vence {item.dueLabel}.</p>
              <p>{item.detail}</p>
              <div className="actions">
                <Link className="btn btn-primary" to={item.agendaTo}>
                  Ver passo a passo
                </Link>
                {item.stampId ? (
                  <button className="btn btn-ghost" type="button" onClick={() => markDone(item.stampKind, item.stampId)}>
                    {item.done ? 'Desmarcar' : 'Marcar EM DIA'}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      {tone === 'alert' ? (
        <p className="alert-banner">
          <strong>Limite quase no fim.</strong> Você já passou de 90% do teto do ano. Segure o ritmo das vendas e reveja o enquadramento.
        </p>
      ) : null}

      <CeilingRuler gross={annual.gross} limit={limit} label={label} ratio={ratio} />

      <section className="editorial-index">
        <article className="index-block">
          <p className="index-no">01</p>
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
              <dt>O que entrou</dt>
              <dd className="money">{formatBRL(current.gross)}</dd>
            </div>
            <div>
              <dt>O que saiu</dt>
              <dd className="money">{formatBRL(current.spent)}</dd>
            </div>
            <div>
              <dt>O que sobrou</dt>
              <dd className={current.profit >= 0 ? 'money kpi-profit' : 'money'}>{formatBRL(current.profit)}</dd>
            </div>
          </dl>
          <p className="muted">O que entrou {compareAmount(current.gross, previous.gross)}.</p>
          <Link className="btn btn-gold" to="/caixa">
            Anotar no caixa
          </Link>
        </article>
        <article className="index-block">
          <p className="index-no">02</p>
          <h2>Limite do ano</h2>
          <p className="index-title">{label}</p>
          <p className="money index-amount">{formatBRL(Math.max(0, limit - annual.gross))}</p>
          <p className="muted">Essa é a folga até o teto. A régua acima soma todo o faturamento bruto de 2027.</p>
          <Link className="btn btn-primary" to="/caixa">
            Ver o caixa do ano
          </Link>
        </article>
      </section>

      <nav className="chapter-list" aria-label="Capítulos">
        <Link to="/diagnostico">
          <span>03</span>
          <strong>Descobrir meu enquadramento</strong>
        </Link>
        <Link to="/caixa">
          <span>04</span>
          <strong>Caixa do dia, da semana ou do mês</strong>
        </Link>
        <Link to="/calendario">
          <span>05</span>
          <strong>Agenda: o que pagar e quando</strong>
        </Link>
        <Link to="/ferramentas">
          <span>06</span>
          <strong>Preço e funcionário</strong>
        </Link>
        <Link to="/consultor">
          <span>07</span>
          <strong>Consultor do ramo</strong>
        </Link>
      </nav>

      <section className="grid-2">
        <article className="card">
          <h2>Ver um exemplo pronto</h2>
          <p className="muted">Carrega um mercadinho MEI com vendas, despesas, limite do ano e DAS (a guia mensal).</p>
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

      <p className="home-planos">
        <Link to="/planos">Planos do EmDia</Link>
        <span className="muted"> · Grátis, Pro e Lote de Fundador</span>
      </p>
      <p className="home-share">
        <a className="btn btn-ghost" href={whatsappInviteUrl()} target="_blank" rel="noopener noreferrer">
          Indicar no WhatsApp
        </a>
      </p>
    </>
  )
}
