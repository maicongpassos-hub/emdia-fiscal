import { useEffect, useMemo, useState } from 'react'
import { CeilingRuler } from '../components/CeilingRuler'
import { SecurityCenter } from '../components/SecurityCenter'
import {
  EXPENSE_LABEL,
  buildMonthlyReport,
  cashSummary,
  downloadText,
  toCsv,
} from '../lib/cash'
import {
  clearCaixaDraft,
  loadCaixaDraft,
  saveCaixaDraft,
  type ExpenseDraft,
  type RevenueDraft,
} from '../lib/drafts'
import { formatBRL, parseBRL, todayISO } from '../lib/money'
import { MONTHS_2027 } from '../lib/obligations'
import {
  anchorDateForPeriod,
  compareAmount,
  formatBRDate,
  formatPeriodLabel,
  groupRevenue,
  nextPeriodDate,
  PERIOD_LABEL,
  periodSummary,
  previousPeriodDate,
  revenuePeriodLabel,
} from '../lib/periods'
import { activeLimit, monthsElapsedIn2027, projectYearEnd, thermometerTone } from '../lib/tax'
import type { CashPeriod, ExpenseCategory, RevenueEntry, RevenuePeriod } from '../lib/types'
import { useAppState } from '../state/AppState'

const PERIODS: CashPeriod[] = ['diario', 'semanal', 'mensal']

const emptyRevenue = (period: RevenuePeriod): RevenueDraft => ({
  date: todayISO(),
  description: period === 'diario' ? '' : revenuePeriodLabel(period),
  category: 'comercio',
  hasInvoice: false,
  amount: '',
  period,
})

const emptyExpense = (): ExpenseDraft => ({
  date: todayISO(),
  description: '',
  category: 'fornecedores',
  amount: '',
})

export function CaixaPage() {
  const {
    store,
    addEntry,
    updateEntry,
    deleteEntry,
    addExpense,
    updateExpense,
    deleteExpense,
    loadExample,
    resetAll,
    saveCashPeriod,
  } = useAppState()
  const restoredDraft = loadCaixaDraft()
  const [tab, setTab] = useState<'entradas' | 'despesas'>(restoredDraft?.expense && !restoredDraft.revenue ? 'despesas' : 'entradas')
  const [revenueDraft, setRevenueDraft] = useState<RevenueDraft | null>(restoredDraft?.revenue ?? null)
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft | null>(restoredDraft?.expense ?? null)
  const [draftRestored, setDraftRestored] = useState(Boolean(restoredDraft))
  const [cursor, setCursor] = useState(() => todayISO())
  const [monthKey, setMonthKey] = useState(() => todayISO().slice(0, 7))
  const period = store.cashPeriod

  const { limit, label } = activeLimit(store.profile)
  const annual = cashSummary(store.entries, store.expenses)
  const months = monthsElapsedIn2027(store.entries.map((entry) => entry.date))
  const ratio = limit > 0 ? annual.gross / limit : 0
  const tone = thermometerTone(ratio)
  const current = periodSummary(store.entries, store.expenses, cursor, period)
  const previous = periodSummary(store.entries, store.expenses, previousPeriodDate(cursor, period), period)
  const groups = groupRevenue(store.entries, period)
  const report = buildMonthlyReport(store.entries, monthKey)
  const monthLabel = MONTHS_2027.find((month) => month.key === monthKey)?.label ?? monthKey

  const stats = useMemo(
    () => ({
      average: months > 0 ? annual.gross / months : 0,
      projected: projectYearEnd(annual.gross, months),
      remaining: Math.max(0, limit - annual.gross),
    }),
    [annual.gross, months, limit],
  )

  useEffect(() => {
    if (!revenueDraft && !expenseDraft) return
    saveCaixaDraft({ revenue: revenueDraft, expense: expenseDraft })
  }, [revenueDraft, expenseDraft])

  function saveRevenue() {
    if (!revenueDraft) return
    const amount = parseBRL(revenueDraft.amount)
    const date = anchorDateForPeriod(revenueDraft.period, revenueDraft.date)
    if (!date.startsWith('2027-') || !revenueDraft.description.trim() || amount === null || amount <= 0) {
      window.alert('Preencha data de 2027, descrição e um valor maior que zero.')
      return
    }
    const payload = {
      date,
      description: revenueDraft.description.trim(),
      category: revenueDraft.category,
      hasInvoice: revenueDraft.hasInvoice,
      amount,
      period: revenueDraft.period,
    }
    if (revenueDraft.id) updateEntry({ ...payload, id: revenueDraft.id })
    else addEntry(payload)
    setRevenueDraft(null)
    setDraftRestored(false)
    if (!expenseDraft) clearCaixaDraft()
  }

  function saveExpense() {
    if (!expenseDraft) return
    const amount = parseBRL(expenseDraft.amount)
    if (!expenseDraft.date.startsWith('2027-') || !expenseDraft.description.trim() || amount === null || amount <= 0) {
      window.alert('Preencha data de 2027, descrição e um valor maior que zero.')
      return
    }
    const payload = {
      date: expenseDraft.date,
      description: expenseDraft.description.trim(),
      category: expenseDraft.category,
      amount,
    }
    if (expenseDraft.id) updateExpense({ ...payload, id: expenseDraft.id })
    else addExpense(payload)
    setExpenseDraft(null)
    setDraftRestored(false)
    if (!revenueDraft) clearCaixaDraft()
  }

  return (
    <>
      <header className="masthead">
        <p className="masthead-kicker">Caixa · {PERIOD_LABEL[period]}</p>
        <h1 className="page-title">O dinheiro da loja, anotado no ritmo do balcão.</h1>
        <p className="lede">Anote a venda do dia, o fechamento da semana ou o total do mês. O limite do ano soma tudo.</p>
      </header>

      {store.exampleActive ? <p className="banner">Exemplo do mercadinho MEI, com vendas e despesas.</p> : null}
      {draftRestored ? (
        <p className="banner">Rascunho recuperado neste aparelho. Continue de onde parou ou descarte o rascunho.</p>
      ) : null}
      {tone === 'alert' ? (
        <p className="alert-banner">
          <strong>Limite quase no fim.</strong> Você já passou de 90% do limite do ano.
        </p>
      ) : null}

      <div className="segmented three" role="group" aria-label="Visão do caixa">
        {PERIODS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={period === item}
            onClick={() => saveCashPeriod(item)}
          >
            {PERIOD_LABEL[item]}
          </button>
        ))}
      </div>

      <section className="card">
        <div className="period-nav">
          <button className="btn btn-ghost" type="button" onClick={() => setCursor(previousPeriodDate(cursor, period))}>
            Anterior
          </button>
          <div>
            <p className="kicker">{PERIOD_LABEL[period]}</p>
            <h2>{formatPeriodLabel(cursor, period)}</h2>
          </div>
          <button className="btn btn-ghost" type="button" onClick={() => setCursor(nextPeriodDate(cursor, period))}>
            Seguinte
          </button>
        </div>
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
        <p className="muted">
          Se sobrar dinheiro neste período, separe 30% de reserva da loja e 50% para o seu pró-labore (o seu pagamento).
        </p>
      </section>

      <CeilingRuler gross={annual.gross} limit={limit} label={label} ratio={ratio} />
      <p className="muted">
        Ainda cabem {formatBRL(stats.remaining)} no limite do ano. Média por mês: {formatBRL(stats.average)}. Se o ritmo continuar, o ano fecha perto de {formatBRL(stats.projected)}.
      </p>

      <section className="card">
        <div className="segmented">
          <button type="button" aria-pressed={tab === 'entradas'} onClick={() => setTab('entradas')}>
            Entradas
          </button>
          <button type="button" aria-pressed={tab === 'despesas'} onClick={() => setTab('despesas')}>
            Despesas
          </button>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => (tab === 'entradas' ? setRevenueDraft(emptyRevenue(period === 'mensal' ? 'mensal' : period === 'semanal' ? 'semanal' : 'diario')) : setExpenseDraft(emptyExpense()))}
        >
          {tab === 'entradas' ? 'Anotar venda' : 'Anotar despesa'}
        </button>
        {tab === 'entradas' ? (
          <p className="muted">Histórico agrupado pela visão {PERIOD_LABEL[period].toLowerCase()}, do mais recente para o mais antigo.</p>
        ) : null}

        {tab === 'entradas' ? (
          groups.length === 0 ? (
            <p className="empty">Nenhum faturamento ainda.</p>
          ) : (
            <div className="entry-list">
              {groups.map((group) => (
                <section className="period-group" key={group.key}>
                  <div className="row-between">
                    <strong>{group.label}</strong>
                    <strong className="money">{formatBRL(group.total)}</strong>
                  </div>
                  {group.items.map((entry) => (
                    <RevenueRow
                      key={entry.id}
                      entry={entry}
                      onEdit={() =>
                        setRevenueDraft({
                          id: entry.id,
                          date: entry.date,
                          description: entry.description,
                          category: entry.category,
                          hasInvoice: entry.hasInvoice,
                          amount: entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
                          period: entry.period,
                        })
                      }
                      onDelete={() => {
                        if (window.confirm('Excluir este lançamento?')) deleteEntry(entry.id)
                      }}
                    />
                  ))}
                </section>
              ))}
            </div>
          )
        ) : store.expenses.length === 0 ? (
          <p className="empty">Nenhuma despesa ainda.</p>
        ) : (
          <div className="entry-list">
            {store.expenses
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((entry) => (
                <article className="entry" key={entry.id}>
                  <div className="entry-top">
                    <div>
                      <strong>{entry.description}</strong>
                      <p className="muted">
                        {formatBRDate(entry.date)} · {EXPENSE_LABEL[entry.category]}
                      </p>
                    </div>
                    <strong className="money">{formatBRL(entry.amount)}</strong>
                  </div>
                  <div className="actions">
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() =>
                        setExpenseDraft({
                          id: entry.id,
                          date: entry.date,
                          description: entry.description,
                          category: entry.category,
                          amount: entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
                        })
                      }
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => {
                        if (window.confirm('Excluir esta despesa?')) deleteExpense(entry.id)
                      }}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Relatório do mês: tudo o que entrou</h2>
        <p className="muted">
          Controle do MEI: vendas de mercadoria e de serviço, com nota e sem nota.
        </p>
        <div className="field">
          <label htmlFor="mes-relatorio">Mês de 2027</label>
          <select id="mes-relatorio" value={monthKey} onChange={(event) => setMonthKey(event.target.value)}>
            {MONTHS_2027.map((month) => (
              <option key={month.key} value={month.key}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        <ReportTable report={report} monthLabel={monthLabel} profileName={store.profile?.title ?? 'Empreendedor'} />
        <div className="actions">
          <button className="btn btn-primary" type="button" onClick={() => window.print()}>
            Imprimir / Salvar PDF
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => downloadText('emdia-caixa-2027.csv', toCsv(store.entries, store.expenses), 'text/csv;charset=utf-8')}
          >
            Exportar CSV
          </button>
        </div>
      </section>

      <SecurityCenter />

      <section className="card no-print">
        <div className="actions">
          <button className="btn btn-gold" type="button" onClick={loadExample}>
            Carregar exemplo de mercadinho MEI
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              if (window.confirm('Zerar os dados deste aparelho?')) resetAll()
            }}
          >
            Zerar dados
          </button>
        </div>
      </section>

      <div className="print-sheet">
        <h1>Relatório Mensal de Receitas Brutas</h1>
        <p>Empreendedor: {store.profile?.title ?? 'Empreendedor'}</p>
        <p>Período de apuração: {monthLabel} de 2027</p>
        <p>CNPJ: ______________________________</p>
        <ReportTable report={report} monthLabel={monthLabel} profileName={store.profile?.title ?? 'Empreendedor'} />
        <p>Local e data: ______________________________</p>
        <p>Assinatura do empresário: ______________________________</p>
        <p>Documento de organização gerado pelo EmDia. Não substitui a escrituração nem o contador com CRC (registro profissional).</p>
      </div>

      {revenueDraft ? (
        <div
          className="sheet-backdrop"
          onClick={() => {
            if (revenueDraft) saveCaixaDraft({ revenue: revenueDraft, expense: expenseDraft })
            setRevenueDraft(null)
          }}
        >
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>{revenueDraft.id ? 'Editar faturamento' : 'Novo faturamento'}</h2>
            <div className="segmented three">
              {(['diario', 'semanal', 'mensal'] as RevenuePeriod[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={revenueDraft.period === item}
                  onClick={() =>
                    setRevenueDraft({
                      ...revenueDraft,
                      period: item,
                      description: nextRevenueDescription(revenueDraft.description, revenueDraft.period, item),
                    })
                  }
                >
                  {item === 'diario' ? 'Hoje / Data' : item === 'semanal' ? 'Semana' : 'Mês'}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="data">{revenueDraft.period === 'mensal' ? 'Um dia do mês' : revenueDraft.period === 'semanal' ? 'Um dia da semana' : 'Data'}</label>
              <input id="data" type="date" min="2027-01-01" max="2027-12-31" value={revenueDraft.date} onChange={(event) => setRevenueDraft({ ...revenueDraft, date: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="descricao">Descrição</label>
              <input id="descricao" value={revenueDraft.description} onChange={(event) => setRevenueDraft({ ...revenueDraft, description: event.target.value })} />
            </div>
            <div className="segmented">
              <button type="button" aria-pressed={revenueDraft.category === 'comercio'} onClick={() => setRevenueDraft({ ...revenueDraft, category: 'comercio' })}>Comércio</button>
              <button type="button" aria-pressed={revenueDraft.category === 'servicos'} onClick={() => setRevenueDraft({ ...revenueDraft, category: 'servicos' })}>Serviços</button>
            </div>
            <div className="segmented">
              <button type="button" aria-pressed={!revenueDraft.hasInvoice} onClick={() => setRevenueDraft({ ...revenueDraft, hasInvoice: false })}>Sem nota</button>
              <button type="button" aria-pressed={revenueDraft.hasInvoice} onClick={() => setRevenueDraft({ ...revenueDraft, hasInvoice: true })}>Com nota</button>
            </div>
            <div className="field">
              <label htmlFor="valor">Valor</label>
              <input id="valor" inputMode="decimal" value={revenueDraft.amount} onChange={(event) => setRevenueDraft({ ...revenueDraft, amount: event.target.value })} />
            </div>
            <button className="btn btn-primary" type="button" onClick={saveRevenue}>Salvar lançamento</button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setRevenueDraft(null)
                setDraftRestored(false)
                if (!expenseDraft) clearCaixaDraft()
              }}
            >
              Descartar rascunho
            </button>
          </div>
        </div>
      ) : null}

      {expenseDraft ? (
        <div
          className="sheet-backdrop"
          onClick={() => {
            if (expenseDraft) saveCaixaDraft({ revenue: revenueDraft, expense: expenseDraft })
            setExpenseDraft(null)
          }}
        >
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>{expenseDraft.id ? 'Editar despesa' : 'Nova despesa'}</h2>
            <div className="field">
              <label htmlFor="despesa-data">Data</label>
              <input id="despesa-data" type="date" min="2027-01-01" max="2027-12-31" value={expenseDraft.date} onChange={(event) => setExpenseDraft({ ...expenseDraft, date: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="despesa-descricao">Descrição</label>
              <input id="despesa-descricao" value={expenseDraft.description} onChange={(event) => setExpenseDraft({ ...expenseDraft, description: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="despesa-categoria">Categoria</label>
              <select id="despesa-categoria" value={expenseDraft.category} onChange={(event) => setExpenseDraft({ ...expenseDraft, category: event.target.value as ExpenseCategory })}>
                {Object.entries(EXPENSE_LABEL).map(([value, text]) => (
                  <option key={value} value={value}>{text}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="despesa-valor">Valor</label>
              <input id="despesa-valor" inputMode="decimal" value={expenseDraft.amount} onChange={(event) => setExpenseDraft({ ...expenseDraft, amount: event.target.value })} />
            </div>
            <button className="btn btn-primary" type="button" onClick={saveExpense}>Salvar despesa</button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setExpenseDraft(null)
                setDraftRestored(false)
                if (!revenueDraft) clearCaixaDraft()
              }}
            >
              Descartar rascunho
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

function nextRevenueDescription(current: string, from: RevenuePeriod, to: RevenuePeriod): string {
  const defaults = new Set(['', revenuePeriodLabel('diario'), revenuePeriodLabel('semanal'), revenuePeriodLabel('mensal')])
  if (!defaults.has(current) && current !== revenuePeriodLabel(from)) return current
  return to === 'diario' ? '' : revenuePeriodLabel(to)
}

function RevenueRow({
  entry,
  onEdit,
  onDelete,
}: {
  entry: RevenueEntry
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <article className="entry">
      <div className="entry-top">
        <div>
          <strong>{entry.description}</strong>
          <p className="muted">
            {formatBRDate(entry.date)} · {revenuePeriodLabel(entry.period)} · {entry.category === 'comercio' ? 'Comércio' : 'Serviços'} · {entry.hasInvoice ? 'Com nota' : 'Sem nota'}
          </p>
        </div>
        <strong className="money">{formatBRL(entry.amount)}</strong>
      </div>
      <div className="actions">
        <button className="btn btn-ghost" type="button" onClick={onEdit}>Editar</button>
        <button className="btn btn-ghost" type="button" onClick={onDelete}>Excluir</button>
      </div>
    </article>
  )
}

function ReportTable({
  report,
  monthLabel,
  profileName,
}: {
  report: ReturnType<typeof buildMonthlyReport>
  monthLabel: string
  profileName: string
}) {
  return (
    <div>
      <p className="muted">{profileName} · {monthLabel} de 2027</p>
      <table className="report-table">
        <thead>
          <tr>
            <th>Receita bruta mensal</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>I — Revenda de mercadorias com dispensa de documento fiscal</td>
            <td>{formatBRL(report.comercioSemNota)}</td>
          </tr>
          <tr>
            <td>II — Revenda de mercadorias com documento fiscal emitido</td>
            <td>{formatBRL(report.comercioComNota)}</td>
          </tr>
          <tr>
            <td>III — Total das receitas com revenda de mercadorias (I + II)</td>
            <td>{formatBRL(report.totalComercio)}</td>
          </tr>
          <tr>
            <td>IV — Prestação de serviços com dispensa de documento fiscal</td>
            <td>{formatBRL(report.servicosSemNota)}</td>
          </tr>
          <tr>
            <td>V — Prestação de serviços com documento fiscal emitido</td>
            <td>{formatBRL(report.servicosComNota)}</td>
          </tr>
          <tr>
            <td>VI — Total das receitas com prestação de serviços (IV + V)</td>
            <td>{formatBRL(report.totalServicos)}</td>
          </tr>
          <tr className="total">
            <td>VII — Total geral das receitas brutas no mês (III + VI)</td>
            <td>{formatBRL(report.total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
