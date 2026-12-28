import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { InkStamp } from '../components/InkStamp'
import { OfficialSources } from '../components/OfficialSources'
import {
  agendaItemsForStore,
  DAS_RECIPIENT_CNPJ,
  monthDueLabel,
  nextDueForStore,
  SPHERE_LABEL,
  taxRamoForStore,
} from '../lib/agenda'
import { formatBRL, todayISO } from '../lib/money'
import { MONTHS_2027, tasksForRegime } from '../lib/obligations'
import { sectorGuide } from '../lib/sectors'
import { dasBreakdown, RAMO_LABEL, REGIME_LABEL } from '../lib/tax'
import { useAppState } from '../state/AppState'

export function CalendarioPage() {
  const { store, toggleDas, toggleTask } = useAppState()
  const [params] = useSearchParams()
  const guideId = params.get('guia')
  const regime = store.profile?.regime ?? null
  const ramo = taxRamoForStore(store)
  const das = dasBreakdown(ramo)
  const tasks = tasksForRegime(regime)
  const items = agendaItemsForStore(store)
  const nextDue = nextDueForStore(store, todayISO())
  const showDas = regime !== 'nano'
  const guide = sectorGuide(store.businessCategory)
  const sources = uniqueSources(items.flatMap((item) => item.sources))

  useEffect(() => {
    if (!guideId) return
    const node = document.getElementById(`guia-${guideId}`)
    if (!node) return
    node.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const details = node.querySelector('details')
    if (details instanceof HTMLDetailsElement) details.open = true
  }, [guideId, items.length])

  return (
    <>
      <header className="masthead no-print">
        <p className="masthead-kicker">Agenda 2027 · {store.profile ? REGIME_LABEL[store.profile.regime] : 'Perfil a definir'}</p>
        <h1 className="page-title">O que vence, onde pagar, e o carimbo EM DIA.</h1>
        <p className="lede">
          Contas do governo federal, do estado e da prefeitura. Cada sigla vem explicada, com o passo a passo em português simples.
        </p>
        <button className="btn btn-gold" type="button" onClick={() => window.print()}>
          Baixar guia de pagamento em PDF (Imprimir)
        </button>
      </header>

      <section className="due-block no-print">
        <p className="kicker">Próximo vencimento</p>
        <h2>{nextDue.title}</h2>
        <p className="money due-amount">{nextDue.amountLabel}</p>
        <p className="muted">
          {nextDue.overdue ? 'Em atraso desde' : 'Vence'} {nextDue.dueLabel}. {nextDue.detail}
        </p>
        <a className="btn btn-primary" href={nextDue.href} target="_blank" rel="noopener noreferrer">
          Abrir o portal oficial
        </a>
      </section>

      <section className="card no-print">
        <h2>Contas do seu perfil</h2>
        <p className="muted">
          {showDas
            ? `Referência do DAS (guia mensal única): INSS (aposentadoria) ${formatBRL(das.inss)} + ICMS (imposto do estado) ${formatBRL(das.icms)} + ISS (imposto da prefeitura) ${formatBRL(das.iss)} + CBS (contribuição federal nova) ${formatBRL(das.cbs)} + IBS (imposto novo de estados e municípios) ${formatBRL(das.ibs)}. Total ${formatBRL(das.total)}.`
            : 'No nanoempreendedor não há DAS (guia mensal do MEI). A agenda pede para anotar as vendas e guardar os comprovantes.'}
        </p>
        <div className="obligation-list">
          {items.map((item) => {
            const done = item.stampId ? Boolean(store.tasksDone[item.stampId]) : false
            return (
              <article className="obligation" id={`guia-${item.id}`} key={item.id}>
                <div className="row-between">
                  <p className={`sphere sphere-${item.sphere}`}>{SPHERE_LABEL[item.sphere]}</p>
                  {done ? <InkStamp /> : null}
                </div>
                <h3>{item.title}</h3>
                <p className="money">{item.amountLabel}</p>
                <p className="muted">{item.dueLabel}</p>
                <p>{item.summary}</p>
                <details className="pay-guide">
                  <summary>Onde e como pagar (passo a passo)</summary>
                  <p className="muted">
                    Portal: <strong>{item.portalName}</strong>
                  </p>
                  <ol className="steps">
                    {item.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <a className="btn btn-primary" href={item.href} target="_blank" rel="noopener noreferrer">
                    Abrir {item.portalName}
                  </a>
                  <OfficialSources sources={item.sources} />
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
        <section className="card no-print">
          <h2>DAS mensal — todo dia 20</h2>
          <p className="muted">
            DAS é a guia mensal única. Marque o mês depois de pagar e guardar o comprovante. O carimbo EM DIA fica no papel do mês quitado.
          </p>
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

      <section className="card no-print">
        <h2>Lista do perfil</h2>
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
        <p className="banner no-print">
          Faça o <Link to="/diagnostico">diagnóstico</Link> para ajustar valores e esferas ao seu regime.
        </p>
      ) : null}

      <article className="print-sheet">
        <p className="kicker">EmDia · Guia oficial de pagamento 2027</p>
        <h1>Passo a passo para pagar e ficar EM DIA</h1>
        <p>
          <strong>Perfil:</strong> {store.profile ? REGIME_LABEL[store.profile.regime] : 'ainda sem diagnóstico'}
        </p>
        <p>
          <strong>Ramo:</strong> {guide?.label ?? RAMO_LABEL[ramo]}
          {store.city ? ` · ${store.city}` : ''}
        </p>
        <p>
          Este guia é pessoal. Os valores do MEI são estimativas de 2027. Confira sempre o boleto no portal oficial antes de pagar.
        </p>

        <h2>Datas e valores de 2027</h2>
        <table>
          <thead>
            <tr>
              <th>Esfera</th>
              <th>O que é</th>
              <th>Quando vence</th>
              <th>Valor estimado</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={`print-${item.id}`}>
                <td>{SPHERE_LABEL[item.sphere]}</td>
                <td>{item.title}</td>
                <td>{item.dueLabel}</td>
                <td>{item.amountLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {showDas ? (
          <>
            <h2>DAS (guia mensal única) — vencimentos de 2027</h2>
            <table>
              <thead>
                <tr>
                  <th>Mês da venda</th>
                  <th>Pagar até</th>
                  <th>Valor estimado</th>
                </tr>
              </thead>
              <tbody>
                {MONTHS_2027.map((month) => (
                  <tr key={`print-das-${month.key}`}>
                    <td>{month.label}</td>
                    <td>{monthDueLabel(month.key)}</td>
                    <td>{regime === 'simples' ? 'Conta do contador' : formatBRL(das.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}

        <h2>Como pagar, em português simples</h2>
        {items.map((item) => (
          <section key={`print-steps-${item.id}`}>
            <h3>
              {SPHERE_LABEL[item.sphere]} · {item.title}
            </h3>
            <p>
              Portal oficial: {item.portalName} — {item.href}
            </p>
            <ol>
              {item.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>Fontes oficiais:</p>
            <ul>
              {item.sources.map((source) => (
                <li key={`${item.id}-${source.url}`}>
                  <a href={source.url}>{source.label}</a> · {source.organ} · {source.url}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <h2>Cuidado com golpe</h2>
        <p>
          Antes de pagar o DAS (guia mensal), confira se o recebedor é a Receita Federal / Secretaria do Tesouro Nacional,
          CNPJ {DAS_RECIPIENT_CNPJ}. Qualquer outro nome ou CNPJ é golpe. Não pague boleto recebido por WhatsApp.
        </p>

        <h2>Fontes oficiais do governo</h2>
        <ul>
          {sources.map((source) => (
            <li key={source.url}>
              <a href={source.url}>{source.label}</a> · {source.organ} · {source.url}
            </li>
          ))}
        </ul>

        <h2>Aviso sobre o contador</h2>
        <p>
          O EmDia ajuda a organizar vendas, prazos e o passo a passo. Não substitui contador registrado no CRC
          (o registro profissional do contador) para escrituração formal, folha de pagamento ou assinatura técnica,
          nos termos do Decreto-Lei nº 9.295/1946.
        </p>
      </article>
    </>
  )
}

function uniqueSources(sources: Array<{ label: string; organ: string; url: string }>) {
  const seen = new Set<string>()
  return sources.filter((source) => {
    if (seen.has(source.url)) return false
    seen.add(source.url)
    return true
  })
}
