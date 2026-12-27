import { formatBRL } from '../lib/money'
import { MONTHS_2027, OFFICIAL_GUIDES, tasksForRegime } from '../lib/obligations'
import { dasBreakdown, REGIME_LABEL } from '../lib/tax'
import { useAppState } from '../state/AppState'

export function CalendarioPage() {
  const { store, toggleDas, toggleTask } = useAppState()
  const regime = store.profile?.regime ?? null
  const ramo = store.profile?.answers.ramo ?? 'ambos'
  const das = dasBreakdown(ramo)
  const tasks = tasksForRegime(regime)
  const showDas = regime !== 'nano'

  return (
    <>
      <section className="hero">
        <p className="badge">Calendário 2027</p>
        <h1 className="page-title">O que vence, e o que já está em dia.</h1>
        <p className="lede">
          {store.profile
            ? `Obrigações pensadas para ${REGIME_LABEL[store.profile.regime]}.`
            : 'Faça o diagnóstico para ajustar a agenda. Enquanto isso, mostramos a rotina do MEI.'}
        </p>
      </section>

      {showDas ? (
        <section className="card">
          <h2>DAS mensal — todo dia 20</h2>
          <p className="muted">
            Referência de 2027 para o seu ramo: INSS {formatBRL(das.inss)} + ICMS {formatBRL(das.icms)} +
            ISS {formatBRL(das.iss)} + CBS/IBS {formatBRL(das.cbsIbs)}. Total estimado {formatBRL(das.total)}.
            O valor oficial sai no PGMEI.
          </p>
          <div className="stat-grid">
            <div className="stat">
              <span>INSS 5%</span>
              <strong className="money">{formatBRL(das.inss)}</strong>
            </div>
            <div className="stat">
              <span>ICMS / ISS</span>
              <strong className="money">{formatBRL(das.icms + das.iss)}</strong>
            </div>
            <div className="stat">
              <span>CBS + IBS</span>
              <strong className="money">{formatBRL(das.cbsIbs)}</strong>
            </div>
            <div className="stat">
              <span>Tributos fixos</span>
              <strong className="money">{formatBRL(das.tributosFixos)}</strong>
            </div>
          </div>
          <div className="month-grid">
            {MONTHS_2027.map((month) => {
              const paid = Boolean(store.dasPaid[month.key])
              return (
                <article className={`month-card ${paid ? 'paid' : ''}`} key={month.key}>
                  <strong>{month.label}</strong>
                  <p className="muted">Vence {month.due}</p>
                  {paid ? <span className="pill-paid">EM DIA</span> : <p className="muted">Ainda em aberto</p>}
                  <button className="btn btn-ghost" type="button" onClick={() => toggleDas(month.key)}>
                    {paid ? 'Desmarcar' : 'Marcar EM DIA'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="card">
          <h2>Rotina do nanoempreendedor</h2>
          <p className="lede">
            Sem DAS de MEI. O dever de casa é o controle mensal das receitas, para comprovar o teto, e a
            guarda dos comprovantes.
          </p>
        </section>
      )}

      <section className="card">
        <h2>Checklist do perfil</h2>
        <div className="task-list">
          {tasks.map((task) => {
            const done = Boolean(store.tasksDone[task.id])
            return (
              <article className="task" key={task.id}>
                <div className="row-between">
                  <strong>{task.title}</strong>
                  {done ? <span className="pill-paid">EM DIA</span> : null}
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

      <section className="card">
        <h2>Passo a passo nos portais oficiais</h2>
        <div className="guide-list">
          {OFFICIAL_GUIDES.map((guide) => (
            <article className="guide" key={guide.id}>
              <h3>{guide.title}</h3>
              <p className="muted">{guide.summary}</p>
              <ol className="steps">
                {guide.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <a className="btn btn-primary" href={guide.href} target="_blank" rel="noreferrer">
                Abrir portal oficial
              </a>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
