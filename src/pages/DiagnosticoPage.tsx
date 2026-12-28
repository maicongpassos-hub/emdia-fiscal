import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Monogram } from '../components/Brand'
import { LegalNote } from '../components/LegalNote'
import { clearDiagnosisDraft, loadDiagnosisDraft, saveDiagnosisDraft } from '../lib/drafts'
import { formatBRL, parseBRL } from '../lib/money'
import { diagnosisShareUrl } from '../lib/pages'
import { whatsappInviteUrl } from '../lib/share'
import { classify, decodeAnswers, encodeAnswers, RAMO_LABEL } from '../lib/tax'
import type { DiagnosisAnswers, Employees, Ramo } from '../lib/types'
import { useAppState } from '../state/AppState'

const EMPTY: DiagnosisAnswers = {
  revenue: 0,
  hasCnpjMei: false,
  isDriver: false,
  employees: 0,
  ramo: 'comercio',
}

export function DiagnosticoPage() {
  const [params, setParams] = useSearchParams()
  const shared = useMemo(() => decodeAnswers(params), [params])
  const restored = useMemo(() => {
    if (shared) return null
    const draft = loadDiagnosisDraft()
    if (!draft) return null
    if (draft.step === 1 && draft.revenueText.trim() === '' && draft.answers.revenue === 0) return null
    return draft
  }, [shared])
  const { saveProfile } = useAppState()
  const [step, setStep] = useState(shared ? 4 : (restored?.step ?? 1))
  const [answers, setAnswers] = useState<DiagnosisAnswers>(shared ?? restored?.answers ?? EMPTY)
  const [revenueText, setRevenueText] = useState(
    shared ? String(shared.revenue).replace('.', ',') : (restored?.revenueText ?? ''),
  )
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [draftRestored, setDraftRestored] = useState(Boolean(restored))

  const result = step === 4 ? classify(answers) : null

  useEffect(() => {
    if (shared) return
    if (step === 1 && revenueText.trim() === '' && answers.revenue === 0) return
    saveDiagnosisDraft({
      step: step as 1 | 2 | 3 | 4,
      answers,
      revenueText,
    })
  }, [answers, revenueText, shared, step])

  function goResult(next: DiagnosisAnswers) {
    setAnswers(next)
    setStep(4)
    setSaved(false)
    setParams(encodeAnswers(next), { replace: true })
  }

  async function shareResult() {
    const url = diagnosisShareUrl(encodeAnswers(answers), window.location)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Meu diagnóstico EmDia 2027', url })
      } else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      }
    } catch {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    }
  }

  return (
    <>
      <section className="hero">
        <p className="badge">Diagnóstico de enquadramento</p>
        <h1 className="page-title">Onde você entra em 2027?</h1>
        <p className="lede">Quatro perguntas em linguagem de balcão. Sem juridiquês.</p>
        {draftRestored ? (
          <p className="banner">Rascunho do diagnóstico recuperado neste aparelho. Continue de onde parou.</p>
        ) : null}
        <div className="wizard-steps" aria-hidden="true">
          {[1, 2, 3, 4].map((item) => (
            <span key={item} className={step >= item ? 'on' : ''} />
          ))}
        </div>
      </section>

      {step === 1 ? (
        <section className="card">
          <h2>1. Quanto você espera faturar em 2027?</h2>
          <p className="muted">Some vendas e serviços do ano inteiro, inclusive Pix e dinheiro.</p>
          <div className="field">
            <label htmlFor="faturamento">Faturamento anual estimado</label>
            <input
              id="faturamento"
              inputMode="decimal"
              placeholder="Ex.: 48.000,00"
              value={revenueText}
              onChange={(event) => setRevenueText(event.target.value)}
            />
          </div>
          <div className="choice-grid">
            {[36_000, 54_000, 80_000, 110_000, 180_000].map((value) => (
              <button
                key={value}
                className="choice"
                type="button"
                onClick={() => setRevenueText(value.toLocaleString('pt-BR'))}
              >
                Cerca de {formatBRL(value)}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              const revenue = parseBRL(revenueText)
              if (revenue === null) {
                window.alert('Informe um faturamento válido, como 48.000,00.')
                return
              }
              setAnswers((current) => ({ ...current, revenue }))
              setStep(2)
            }}
          >
            Continuar
          </button>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="card">
          <h2>2. Você já tem CNPJ ou MEI?</h2>
          <div className="choice-grid two">
            <button
              className="choice"
              type="button"
              aria-pressed={!answers.hasCnpjMei}
              onClick={() => setAnswers((current) => ({ ...current, hasCnpjMei: false }))}
            >
              Ainda sou pessoa física
            </button>
            <button
              className="choice"
              type="button"
              aria-pressed={answers.hasCnpjMei}
              onClick={() => setAnswers((current) => ({ ...current, hasCnpjMei: true }))}
            >
              Já tenho CNPJ/MEI
            </button>
          </div>
          <h2>Você dirige aplicativo, táxi ou faz entrega?</h2>
          <div className="choice-grid two">
            <button
              className="choice"
              type="button"
              aria-pressed={!answers.isDriver}
              onClick={() => setAnswers((current) => ({ ...current, isDriver: false }))}
            >
              Não, outra atividade
            </button>
            <button
              className="choice"
              type="button"
              aria-pressed={answers.isDriver}
              onClick={() => setAnswers((current) => ({ ...current, isDriver: true }))}
            >
              Sim, app, táxi ou entrega
            </button>
          </div>
          <div className="actions">
            <button className="btn btn-ghost" type="button" onClick={() => setStep(1)}>
              Voltar
            </button>
            <button className="btn btn-primary" type="button" onClick={() => setStep(3)}>
              Continuar
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="card">
          <h2>3. Quantos funcionários você pretende ter?</h2>
          <div className="choice-grid">
            {([0, 1, 2, 3] as Employees[]).map((value) => (
              <button
                key={value}
                className="choice"
                type="button"
                aria-pressed={answers.employees === value}
                onClick={() => setAnswers((current) => ({ ...current, employees: value }))}
              >
                {value === 3 ? '3 ou mais' : value === 0 ? 'Nenhum' : `${value} empregado${value > 1 ? 's' : ''}`}
              </button>
            ))}
          </div>
          <h2>Qual é o ramo?</h2>
          <div className="choice-grid">
            {(['comercio', 'servicos', 'ambos'] as Ramo[]).map((ramo) => (
              <button
                key={ramo}
                className="choice"
                type="button"
                aria-pressed={answers.ramo === ramo}
                onClick={() => setAnswers((current) => ({ ...current, ramo }))}
              >
                {RAMO_LABEL[ramo]}
              </button>
            ))}
          </div>
          <div className="actions">
            <button className="btn btn-ghost" type="button" onClick={() => setStep(2)}>
              Voltar
            </button>
            <button className="btn btn-primary" type="button" onClick={() => goResult(answers)}>
              Ver meu enquadramento
            </button>
          </div>
        </section>
      ) : null}

      {step === 4 && result ? (
        <section className="card">
          <div className="row-between">
            <div>
              <p className="badge">{result.title}</p>
              <h2>{result.headline}</h2>
            </div>
            <Monogram className="result-seal" />
          </div>
          <p className="lede">{result.summary}</p>
          <div className="stat">
            <span>{result.limitLabel}</span>
            <strong className="money">{formatBRL(result.annualLimit)}</strong>
          </div>
          <div>
            <h3>Por que este resultado</h3>
            <ul className="steps">
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Próximos passos</h3>
            <ol className="steps">
              {result.nextSteps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
          {result.needsAccountant ? <LegalNote /> : null}
          <div className="actions">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                saveProfile(result)
                setSaved(true)
              }}
            >
              {saved ? 'Perfil salvo no painel' : 'Salvar no meu painel'}
            </button>
            <a className="btn btn-gold" href={whatsappInviteUrl()} target="_blank" rel="noopener noreferrer">
              Indicar no WhatsApp
            </a>
            <button className="btn btn-ghost" type="button" onClick={() => void shareResult()}>
              {copied ? 'Link copiado' : 'Compartilhar resultado'}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setStep(1)
                setSaved(false)
                setDraftRestored(false)
                setAnswers(EMPTY)
                setRevenueText('')
                clearDiagnosisDraft()
                setParams({}, { replace: true })
              }}
            >
              Refazer diagnóstico
            </button>
            <Link className="btn btn-ghost" to="/caixa">
              Ir ao caixa
            </Link>
          </div>
        </section>
      ) : null}
    </>
  )
}
