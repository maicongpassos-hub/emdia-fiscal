import { Link } from 'react-router-dom'
import { InkStamp } from '../components/InkStamp'
import {
  agendaItemsForStore,
  monthDueLabel,
  nextDueForStore,
  SPHERE_LABEL,
  taxRamoForStore,
} from '../lib/agenda'
import { formatBRL, todayISO } from '../lib/money'
import { MONTHS_2027, tasksForRegime } from '../lib/obligations'
import { dasBreakdown, REGIME_LABEL } from '../lib/tax'
import { useAppState } from '../state/AppState'

export function CalendarioPage() {
  const { store, toggleDas, toggleTask } = useAppState()
  const regime = store.profile?.regime ?? null
  const ramo = taxRamoForStore(store)
  const das = dasBreakdown(ramo)
  const tasks = tasksForRegime(regime)
  const items = agendaItemsForStore(store)
  const nextDue = nextDueForStore(store, todayISO())
  const showDas = regime !== 'nano'

  return (
    <>
      <header className="masthead">
        <p className="masthead-kicker">Agenda 2027 · {store.profile ? REGIME_LABEL[store.profile.regime] : 'Perfil a definir'}</p>
        <h1 className="page-title">O que vence, onde pagar, e o carimbo EM DIA.</h1>
        <p className="lede">
          Tributos federais, estaduais e municipais do seu perfil, com o passo a passo em português de balcão.
        </p>
      </header>

      <section className="due-block">
        <p className="kicker">Próximo vencimento</p>
        <h2>{nextDue.title}</h2>
        <p className="money due-amount">{nextDue.amountLabel}</p>
        <p className="muted">
          {nextDue.overdue ? 'Em atraso desde' : 'Vence'} {nextDue.dueLabel}. {nextDue.detail}
        </p>
        <a className="btn btn-primary" href={nextDue.href} target="_blank" rel="noreferrer">
          Abrir o portal oficial
        </a>
      </section>

      <section className="card">
        <h2>Tributos do perfil</h2>
        <p className="muted">
          {showDas
            ? `Referência do DAS: INSS ${formatBRL(das.inss)} + ICMS ${formatBRL(das.icms)} + ISS ${formatBRL(das.iss)} + CBS ${formatBRL(das.cbs)} + IBS ${formatBRL(das.ibs)}. Total ${formatBRL(das.total)}.`
            : 'No nanoempreendedor não há DAS de MEI. A agenda cobra o controle das receitas e a guarda dos comprovantes.'}
        </p>
        <div className="obligation-list">
          {items.map((item) => {
            const done = item.stampId ? Boolean(store.tasksDone[item.stampId]) : false
            return (
              <article className="obligation" key={item.id}>
                <div className="row-between">
                  <p className={`sphere sphere-${item.sphere}`}>{SPHERE_LABEL[item.sphere]}</p>
                  {done ? <InkStamp /> : null}
                </div>
                <h3>{item.title}</h3>
                <p className="money">{item.amountLabel}</p>
                <p className="muted">{item.dueLabel}</p>
                <p>{item.summary}</p>
                <details className="pay-guide">
                  <summary>Onde e como pagar (Passo a passo)</summary>
                  <p className="muted">
                    Portal: <strong>{item.portalName}</strong>
                  </p>
                  <ol className="steps">
                    {item.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <a className="btn btn-primary" href={item.href} target="_blank" rel="noreferrer">
                    Abrir {item.portalName}
                  </a>
                </details>
                {item.stampId ? (
                  <button className="btn btn-ghost" type="button" onClick={() => toggleTask(item.stampId!)}>
                    {done ? 'Desmarcar' : 'Marcar EM DIA'}
                  </button>
                ) : null}
              </article>
            )
          })}
        </div>
      </section>

      {showDas ? (
        <section className="card">
          <h2>DAS mensal — todo dia 20</h2>
          <p className="muted">Marque o mês depois de pagar e guardar o comprovante. O carimbo EM DIA fica no papel do mês quitado.</p>
          <div className="month-grid">
            {MONTHS_2027.map((month) => {
              const paid = Boolean(store.dasPaid[month.key])
              return (
                <article className={`month-card ${paid ? 'paid' : ''}`} key={month.key}>
                  <strong>{month.label}</strong>
                  <p className="muted">Vence {monthDueLabel(month.key)}</p>
                  {paid ? <InkStamp /> : <p className="muted">Ainda em aberto</p>}
                  <button className="btn btn-ghost" type="button" onClick={() => toggleDas(month.key)}>
                    {paid ? 'Desmarcar' : 'Marcar EM DIA'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="card">
        <h2>Checklist do perfil</h2>
        <div className="task-list">
          {tasks.map((task) => {
            const done = Boolean(store.tasksDone[task.id])
            return (
              <article className="task" key={task.id}>
                <div className="row-between">
                  <strong>{task.title}</strong>
                  {done ? <InkStamp /> : null}
                </div>
                <p className="muted">{task.detail}</p>
                <button className="btn btn-ghost" type="button" onClick={() => toggleTask(task.id)}>
                  {done ? 'Desmarcar' : 'Marcar como feito'}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      {!store.profile ? (
        <p className="banner">
          Faça o <Link to="/diagnostico">diagnóstico</Link> para ajustar valores e esferas ao seu regime.
        </p>
      ) : null}
    </>
  )
}
