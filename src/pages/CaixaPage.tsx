import { useMemo, useRef, useState } from 'react'
import {
  EXPENSE_LABEL,
  MONTH_SHORT,
  buildMonthlyReport,
  cashSummary,
  downloadText,
  monthlyRevenue,
  toCsv,
} from '../lib/cash'
import { formatBRL, formatPercent, parseBRL, todayISO } from '../lib/money'
import { MONTHS_2027 } from '../lib/obligations'
import { activeLimit, monthsElapsedIn2027, projectYearEnd, thermometerTone } from '../lib/tax'
import type { ExpenseCategory, RevenueCategory, RevenueEntry } from '../lib/types'
import { useAppState } from '../state/AppState'

type RevenueDraft = {
  id?: string
  date: string
  description: string
  category: RevenueCategory
  hasInvoice: boolean
  amount: string
}

type ExpenseDraft = {
  id?: string
  date: string
  description: string
  category: ExpenseCategory
  amount: string
}

const emptyRevenue = (): RevenueDraft => ({
  date: todayISO(),
  description: '',
  category: 'comercio',
  hasInvoice: false,
  amount: '',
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
    restoreStore,
    resetAll,
  } = useAppState()
  const [tab, setTab] = useState<'entradas' | 'despesas'>('entradas')
  const [revenueDraft, setRevenueDraft] = useState<RevenueDraft | null>(null)
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft | null>(null)
  const [monthKey, setMonthKey] = useState(() => todayISO().slice(0, 7))
  const fileRef = useRef<HTMLInputElement>(null)

  const { limit, label } = activeLimit(store.profile)
  const summary = cashSummary(store.entries, store.expenses)
  const months = monthsElapsedIn2027(store.entries.map((entry) => entry.date))
  const ratio = limit > 0 ? summary.gross / limit : 0
  const tone = thermometerTone(ratio)
  const bars = monthlyRevenue(store.entries)
  const maxBar = Math.max(...bars, 1)
  const report = buildMonthlyReport(store.entries, monthKey)
  const monthLabel = MONTHS_2027.find((month) => month.key === monthKey)?.label ?? monthKey

  const stats = useMemo(
    () => ({
      average: months > 0 ? summary.gross / months : 0,
      projected: projectYearEnd(summary.gross, months),
      remaining: Math.max(0, limit - summary.gross),
    }),
    [summary.gross, months, limit],
  )

  function saveRevenue() {
    if (!revenueDraft) return
    const amount = parseBRL(revenueDraft.amount)
    if (!revenueDraft.date.startsWith('2027-') || !revenueDraft.description.trim() || amount === null || amount <= 0) {
      window.alert('Preencha data de 2027, descrição e um valor maior que zero.')
      return
    }
    const payload = {
      date: revenueDraft.date,
      description: revenueDraft.description.trim(),
      category: revenueDraft.category,
      hasInvoice: revenueDraft.hasInvoice,
      amount,
    }
    if (revenueDraft.id) updateEntry({ ...payload, id: revenueDraft.id })
    else addEntry(payload)
    setRevenueDraft(null)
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
  }

  async function restoreFile(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      if (!restoreStore(parsed)) window.alert('Esse arquivo não é um backup válido do EmDia.')
    } catch {
      window.alert('Não consegui ler o backup.')
    }
  }

  return (
    <>
      <section className="hero">
        <p className="badge">Caixa e termômetro</p>
        <h1 className="page-title">O dinheiro da loja, separado do seu.</h1>
        <p className="lede">O teto de 2027 continua olhando só o faturamento bruto.</p>
      </section>

      {store.exampleActive ? <p className="banner">Exemplo do mercadinho MEI, com vendas e despesas.</p> : null}
      {tone === 'alert' ? (
        <p className="alert-banner">
          <strong>Limite em alerta.</strong> O faturamento bruto passou de 90% do teto anual.
        </p>
      ) : null}

      <section className="stat-grid">
        <article className="stat">
          <span>Faturamento bruto</span>
          <strong className="money">{formatBRL(summary.gross)}</strong>
        </article>
        <article className="stat">
          <span>Despesas</span>
          <strong className="money">{formatBRL(summary.spent)}</strong>
        </article>
        <article className={summary.profit >= 0 ? 'stat profit' : 'stat'}>
          <span>Lucro líquido</span>
          <strong className={summary.profit >= 0 ? 'money kpi-profit' : 'money'}>{formatBRL(summary.profit)}</strong>
        </article>
        <article className="stat">
          <span>Reserva / pró-labore</span>
          <strong className="money">{formatBRL(summary.reserve)} / {formatBRL(summary.proLabore)}</strong>
        </article>
      </section>
      <p className="muted">
        Sugestão de caixa: separe 30% do lucro como reserva do negócio e 50% como pró-labore.
        O restante fica de capital de giro. O teto anual continua olhando só o faturamento bruto.
      </p>

      <section className="card">
        <div className="row-between">
          <div>
            <p className="muted">{label}</p>
            <h2 className="money">{formatBRL(summary.gross)}</h2>
          </div>
          <span className="pill">{formatPercent(ratio * 100)}</span>
        </div>
        <div className={`progress ${tone === 'attention' ? 'gold' : tone === 'alert' ? 'ink' : ''}`}>
          <span style={{ width: `${Math.min(100, ratio * 100)}%` }} />
        </div>
        <p className="muted">
          Folga de {formatBRL(stats.remaining)}. Média {formatBRL(stats.average)}. Projeção {formatBRL(stats.projected)}.
        </p>
        <div className="chart" aria-label="Faturamento mensal de 2027">
          {bars.map((value, index) => (
            <div className="chart-col" key={MONTH_SHORT[index]}>
              <div className="chart-bar-wrap">
                <div className="chart-bar" style={{ height: `${Math.max(4, (value / maxBar) * 100)}%` }} />
              </div>
              <span>{MONTH_SHORT[index]}</span>
            </div>
          ))}
        </div>
      </section>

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
          onClick={() => (tab === 'entradas' ? setRevenueDraft(emptyRevenue()) : setExpenseDraft(emptyExpense()))}
        >
          {tab === 'entradas' ? 'Lançar venda' : 'Lançar despesa'}
        </button>

        {tab === 'entradas' ? (
          store.entries.length === 0 ? (
            <p className="empty">Nenhuma venda ainda.</p>
          ) : (
            <div className="entry-list">
              {store.entries
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((entry) => (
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
                      })
                    }
                    onDelete={() => {
                      if (window.confirm('Excluir esta venda?')) deleteEntry(entry.id)
                    }}
                  />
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
                        {entry.date.split('-').reverse().join('/')} · {EXPENSE_LABEL[entry.category]}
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
        <h2>Relatório Mensal de Receitas Brutas</h2>
        <p className="muted">
          Formato de controle do MEI: revenda de mercadorias e prestação de serviços, com e sem documento fiscal.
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
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() =>
              downloadText('emdia-backup.json', JSON.stringify(store, null, 2), 'application/json')
            }
          >
            Backup JSON
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => fileRef.current?.click()}>
            Restaurar backup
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
      </section>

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
        <p>Documento de organização gerado pelo EmDia. Não substitui a escrituração nem o contador CRC.</p>
      </div>

      {revenueDraft ? (
        <div className="sheet-backdrop" onClick={() => setRevenueDraft(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>{revenueDraft.id ? 'Editar venda' : 'Nova venda'}</h2>
            <div className="field">
              <label htmlFor="data">Data</label>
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
            <button className="btn btn-primary" type="button" onClick={saveRevenue}>Salvar venda</button>
          </div>
        </div>
      ) : null}

      {expenseDraft ? (
        <div className="sheet-backdrop" onClick={() => setExpenseDraft(null)}>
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
          </div>
        </div>
      ) : null}
    </>
  )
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
            {entry.date.split('-').reverse().join('/')} · {entry.category === 'comercio' ? 'Comércio' : 'Serviços'} · {entry.hasInvoice ? 'Com nota' : 'Sem nota'}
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
