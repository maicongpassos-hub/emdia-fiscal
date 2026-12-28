import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatBRL, parseBRL } from '../lib/money'
import { FEE_PRESETS, simulateEmployees, suggestPrice } from '../lib/tools'

export function FerramentasPage() {
  const [cost, setCost] = useState('10,00')
  const [extra, setExtra] = useState('0,00')
  const [margin, setMargin] = useState('30')
  const [preset, setPreset] = useState<(typeof FEE_PRESETS)[number]['id']>('credito')
  const [customFee, setCustomFee] = useState('2,5')
  const [employees, setEmployees] = useState<1 | 2>(1)
  const [salary, setSalary] = useState('1743,00')

  const feeRate = preset === 'custom' ? (parseBRL(customFee) ?? 0) / 100 : (FEE_PRESETS.find((item) => item.id === preset)?.rate ?? 0)
  const price = useMemo(
    () =>
      suggestPrice({
        cost: parseBRL(cost) ?? 0,
        extra: parseBRL(extra) ?? 0,
        feeRate,
        marginRate: (Number(margin.replace(',', '.')) || 0) / 100,
      }),
    [cost, extra, feeRate, margin],
  )
  const hire = simulateEmployees({ employees, salary: parseBRL(salary) ?? 0 })

  return (
    <>
      <section className="hero">
        <p className="badge">Ferramentas</p>
        <h1 className="page-title">Contas rápidas do balcão.</h1>
        <p className="lede">Veja o preço de venda, a taxa da maquininha e quanto custa um funcionário no MEI em 2027.</p>
        <p className="trial-badge">Versão de teste aberta — tudo liberado para avaliação</p>
        <div className="actions">
          <Link className="btn btn-ghost" to="/diagnostico">Descobrir meu enquadramento</Link>
          <Link className="btn btn-ghost" to="/planos">Ver planos do EmDia</Link>
        </div>
      </section>

      <section className="card">
        <h2>Preço de venda e maquininha</h2>
        <div className="field">
          <label htmlFor="custo">Custo do produto ou serviço</label>
          <input id="custo" inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="extras">Custos extras</label>
          <input id="extras" inputMode="decimal" value={extra} onChange={(event) => setExtra(event.target.value)} />
        </div>
        <div className="chip-wrap">
          {FEE_PRESETS.map((item) => (
            <button key={item.id} className="chip-btn" type="button" aria-pressed={preset === item.id} onClick={() => setPreset(item.id)}>
              {item.label}{item.rate !== null ? ` ${(item.rate * 100).toLocaleString('pt-BR')}%` : ''}
            </button>
          ))}
        </div>
        {preset === 'custom' ? (
          <div className="field">
            <label htmlFor="taxa">Taxa personalizada (%)</label>
            <input id="taxa" inputMode="decimal" value={customFee} onChange={(event) => setCustomFee(event.target.value)} />
          </div>
        ) : null}
        <div className="field">
          <label htmlFor="margem">Margem de lucro desejada (%)</label>
          <input id="margem" inputMode="decimal" value={margin} onChange={(event) => setMargin(event.target.value)} />
        </div>
        {price.valid ? (
          <div className="stat-grid">
            <div className="stat"><span>Preço sugerido</span><strong className="money">{formatBRL(price.suggestedPrice)}</strong></div>
            <div className="stat"><span>Valor da taxa</span><strong className="money">{formatBRL(price.feeAmount)}</strong></div>
            <div className="stat profit"><span>Lucro líquido por venda</span><strong className="money">{formatBRL(price.netProfit)}</strong></div>
          </div>
        ) : (
          <p className="banner">{price.message}</p>
        )}
      </section>

      <section className="card">
        <h2>Funcionário no MEI 2027</h2>
        <p className="muted">Em 2027 o MEI pode ter até 2 empregados. A conta abaixo é uma reserva de caixa, não a folha oficial.</p>
        <div className="segmented">
          <button type="button" aria-pressed={employees === 1} onClick={() => setEmployees(1)}>1 empregado</button>
          <button type="button" aria-pressed={employees === 2} onClick={() => setEmployees(2)}>2 empregados</button>
        </div>
        <div className="field">
          <label htmlFor="salario">Salário base</label>
          <input id="salario" inputMode="decimal" value={salary} onChange={(event) => setSalary(event.target.value)} />
        </div>
        <div className="stat-grid">
          <div className="stat"><span>Salários</span><strong className="money">{formatBRL(Math.round(hire.salary * hire.employees * 100) / 100)}</strong></div>
          <div className="stat"><span>INSS da loja (3%)</span><strong className="money">{formatBRL(hire.inssPatronal)}</strong></div>
          <div className="stat"><span>FGTS (8% do salário)</span><strong className="money">{formatBRL(hire.fgts)}</strong></div>
          <div className="stat"><span>Férias + 1/3</span><strong className="money">{formatBRL(hire.feriasProvision)}</strong></div>
          <div className="stat"><span>13º provisionado</span><strong className="money">{formatBRL(hire.decimoProvision)}</strong></div>
          <div className="stat"><span>Custo mensal de caixa</span><strong className="money">{formatBRL(hire.monthlyCash)}</strong></div>
          <div className="stat"><span>Mês com provisões</span><strong className="money">{formatBRL(hire.monthlyWithReserve)}</strong></div>
          <div className="stat profit"><span>Reserva anual</span><strong className="money">{formatBRL(hire.annualReserve)}</strong></div>
        </div>
        <p className="banner">
          Na hora de registrar o empregado, use o eSocial (sistema do governo para a carteira) e confirme a conta com um contador com CRC (registro profissional). O EmDia não substitui a folha.
        </p>
      </section>
    </>
  )
}
