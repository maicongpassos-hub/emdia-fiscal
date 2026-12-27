import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { classify, dasBreakdown, thermometerTone } from './tax.ts'
import type { DiagnosisAnswers } from './types.ts'

const base: DiagnosisAnswers = {
  revenue: 40_000,
  hasCnpjMei: false,
  isDriver: false,
  employees: 0,
  ramo: 'comercio',
}

describe('classify 2027', () => {
  it('enquadra nanoempreendedor abaixo de R$ 55 mil', () => {
    const result = classify(base)
    assert.equal(result.regime, 'nano')
    assert.equal(result.annualLimit, 55_000)
  })

  it('não trata R$ 55 mil exatos como nano', () => {
    const result = classify({ ...base, revenue: 55_000 })
    assert.equal(result.regime, 'mei-formalizar')
  })

  it('mantém motorista de app como nano até R$ 220 mil', () => {
    const result = classify({ ...base, isDriver: true, revenue: 220_000, ramo: 'servicos' })
    assert.equal(result.regime, 'nano')
    assert.equal(result.annualLimit, 220_000)
  })

  it('manda motorista acima de R$ 220 mil ao Simples', () => {
    const result = classify({ ...base, isDriver: true, revenue: 220_000.01, ramo: 'servicos' })
    assert.equal(result.regime, 'simples')
  })

  it('reconhece MEI já formalizado dentro do teto e com 2 empregados', () => {
    const result = classify({ ...base, hasCnpjMei: true, revenue: 110_000, employees: 2 })
    assert.equal(result.regime, 'mei')
    assert.equal(result.annualLimit, 110_000)
  })

  it('pede formalização quando a pessoa física passa do nano e cabe no MEI', () => {
    const result = classify({ ...base, revenue: 80_000, employees: 1 })
    assert.equal(result.regime, 'mei-formalizar')
  })

  it('leva 3 empregados ou faturamento acima de R$ 110 mil ao Simples', () => {
    assert.equal(classify({ ...base, hasCnpjMei: true, employees: 3 }).regime, 'simples')
    assert.equal(classify({ ...base, hasCnpjMei: true, revenue: 110_000.01 }).regime, 'simples')
  })
})

describe('DAS e termômetro', () => {
  it('soma R$ 7 de tributos fixos no ramo misto, além do INSS', () => {
    const das = dasBreakdown('ambos')
    assert.equal(das.tributosFixos, 7)
    assert.equal(das.inss, 87.15)
    assert.equal(das.total, 94.15)
  })

  it('usa verde, ouro e alerta conforme o percentual do teto', () => {
    assert.equal(thermometerTone(0.69), 'safe')
    assert.equal(thermometerTone(0.7), 'attention')
    assert.equal(thermometerTone(0.9), 'attention')
    assert.equal(thermometerTone(0.91), 'alert')
  })
})
