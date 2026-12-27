import type {
  DiagnosisAnswers,
  DiagnosisResult,
  Employees,
  Ramo,
  Regime,
  SavedProfile,
  ThermometerTone,
} from './types'

export const YEAR = 2027

export const LIMITS = {
  nano: 55_000,
  nanoDriver: 220_000,
  mei: 110_000,
  nano2028: 70_000,
  mei2028: 140_000,
  simplesMe: 360_000,
} as const

export const DAS = {
  inssRate: 0.05,
  salarioMinimo2027: 1_743,
  icms: 1,
  iss: 5,
  cbs: 0.994,
  ibs: 0.006,
  cbsIbs: 1,
} as const

export const RAMO_LABEL: Record<Ramo, string> = {
  comercio: 'Comércio',
  servicos: 'Serviços',
  ambos: 'Comércio e serviços',
}

export const REGIME_LABEL: Record<Regime, string> = {
  nano: 'Nanoempreendedor',
  mei: 'MEI',
  'mei-formalizar': 'Caminho do MEI',
  simples: 'Simples Nacional (ME)',
}

export function inssMei(): number {
  return Math.round(DAS.salarioMinimo2027 * DAS.inssRate * 100) / 100
}

export function dasBreakdown(ramo: Ramo) {
  const icms = ramo === 'servicos' ? 0 : DAS.icms
  const iss = ramo === 'comercio' ? 0 : DAS.iss
  const inss = inssMei()
  const tributosFixos = icms + iss + DAS.cbsIbs
  return {
    inss,
    icms,
    iss,
    cbs: DAS.cbs,
    ibs: DAS.ibs,
    cbsIbs: DAS.cbsIbs,
    tributosFixos,
    total: Math.round((inss + tributosFixos) * 100) / 100,
  }
}

export function nanoLimit(isDriver: boolean): number {
  return isDriver ? LIMITS.nanoDriver : LIMITS.nano
}

export function classify(answers: DiagnosisAnswers): DiagnosisResult {
  const { revenue, hasCnpjMei, isDriver, employees, ramo } = answers

  if (employees >= 3) {
    return buildResult('simples', answers, [
      'O MEI pode ter no máximo 2 empregados em 2027.',
      'Com 3 ou mais pessoas na equipe, o caminho usual é a microempresa no Simples Nacional.',
    ])
  }

  if (!hasCnpjMei && isDriver && employees === 0 && revenue <= LIMITS.nanoDriver) {
    return buildResult('nano', answers, [
      'Você trabalha por conta própria como motorista de aplicativo, taxista ou entregador.',
      'Em 2027, essa atividade pode permanecer como nanoempreendedor com receita bruta de até R$ 220.000.',
      'Abaixo desse teto, a pessoa física fica isenta de CBS e IBS e dispensada de CNPJ e de nota fiscal desses tributos até 31/12/2028.',
    ])
  }

  if (revenue > LIMITS.mei) {
    return buildResult('simples', answers, [
      'O faturamento estimado passa de R$ 110.000, teto do MEI em 2027.',
      'Acima desse valor, o enquadramento usual é o Simples Nacional como microempresa.',
    ])
  }

  if (hasCnpjMei) {
    return buildResult('mei', answers, [
      'Você já tem CNPJ/MEI e o faturamento estimado cabe no teto de R$ 110.000 de 2027.',
      employees === 0
        ? 'Sem empregados, a rotina do MEI continua sendo o DAS mensal e o controle das vendas.'
        : `Com ${employees} empregado${employees > 1 ? 's' : ''}, o MEI de 2027 permite até 2 pessoas, cada uma com salário mínimo ou piso da categoria.`,
    ])
  }

  if (!isDriver && revenue < LIMITS.nano && employees === 0) {
    return buildResult('nano', answers, [
      'Você é pessoa física, ainda sem MEI, e a receita estimada fica abaixo de R$ 55.000 em 2027.',
      'Nessa faixa, a Reforma Tributária trata você como nanoempreendedor: isento de CBS e IBS e dispensado de CNPJ e de nota fiscal desses tributos até 31/12/2028.',
    ])
  }

  return buildResult('mei-formalizar', answers, [
    revenue >= LIMITS.nano
      ? 'A receita estimada já passou do teto do nanoempreendedor (abaixo de R$ 55.000 em 2027).'
      : 'Com empregado, a atividade deixa de caber no nanoempreendedor, que é pessoa física sem estrutura de MEI.',
    'O faturamento e a equipe ainda cabem no MEI de 2027: até R$ 110.000 e até 2 empregados.',
    `Ramo informado: ${RAMO_LABEL[ramo]}.`,
  ])
}

function buildResult(
  regime: Regime,
  answers: DiagnosisAnswers,
  reasons: string[],
): DiagnosisResult {
  const annualLimit = limitForRegime(regime, answers.isDriver)
  const common = {
    regime,
    annualLimit,
    answers,
    needsAccountant: regime === 'simples',
  }

  if (regime === 'nano') {
    return {
      ...common,
      title: 'Nanoempreendedor em 2027',
      headline: answers.isDriver
        ? 'Você pode seguir como pessoa física, com teto de R$ 220 mil.'
        : 'Você pode seguir como pessoa física, com teto abaixo de R$ 55 mil.',
      summary:
        'Pela LC 214/2025 e pelo Decreto 13.140/2026, o nanoempreendedor é a pessoa física sem MEI dentro do limite de 2027. Fica isento de CBS e IBS e dispensado de CNPJ e de nota fiscal desses tributos até 31/12/2028. O Imposto de Renda e a contribuição ao INSS seguem as regras próprias da pessoa física.',
      limitLabel: answers.isDriver
        ? 'Teto nano 2027 para app, táxi e entrega'
        : 'Teto nano 2027',
      reasons,
      nextSteps: [
        'Anote toda receita do mês, mesmo a recebida em Pix ou dinheiro.',
        'Guarde comprovantes, extratos e conversas de venda por pelo menos 5 anos.',
        answers.isDriver
          ? 'Acompanhe o bruto dos aplicativos: o teto de referência em 2027 é R$ 220.000.'
          : 'Se a receita se aproximar de R$ 55.000, refaça o diagnóstico e avalie abrir o MEI.',
        'O EmDia organiza esse controle no Caixa e na Agenda.',
      ],
    }
  }

  if (regime === 'mei') {
    const das = dasBreakdown(answers.ramo)
    return {
      ...common,
      title: 'MEI em 2027',
      headline: 'Seu enquadramento cabe no MEI, com teto de R$ 110 mil.',
      summary:
        'A LC 238/2026 fixa o limite do MEI em R$ 110.000 em 2027 e em R$ 140.000 em 2028, com até 2 empregados. O DAS continua mensal e fixo: INSS mais até R$ 7,00 de tributos, já com R$ 1,00 de CBS/IBS. Nas vendas a consumidor pessoa física, a DASN-Simei pode valer como documento fiscal.',
      limitLabel: 'Teto MEI 2027',
      reasons,
      nextSteps: [
        `Pague o DAS até o dia 20. Referência de 2027 para o seu ramo: ${formatMoney(das.total)} (INSS ${formatMoney(das.inss)} + tributos fixos ${formatMoney(das.tributosFixos)}).`,
        'Entregue a DASN-Simei da receita de 2026 até 31 de maio de 2027.',
        'Registre as receitas brutas do mês e guarde os comprovantes.',
        'Se vender para outra empresa, emita a nota pedida pelo cliente.',
      ],
    }
  }

  if (regime === 'mei-formalizar') {
    return {
      ...common,
      title: 'Hora de formalizar o MEI',
      headline: 'Você ainda cabe no MEI, mas precisa de CNPJ para 2027.',
      summary:
        'Sem MEI, a faixa acima do nanoempreendedor deixa de ter a dispensa de CNPJ e de nota. Em 2027, o MEI aceita até R$ 110.000 por ano e até 2 empregados, com DAS fixo e DASN-Simei. A formalização é gratuita no Portal do Empreendedor.',
      limitLabel: 'Teto MEI 2027',
      reasons,
      nextSteps: [
        'Confira se a sua atividade está na lista do MEI.',
        'Abra o MEI no Portal do Empreendedor ou no App MEI, com a conta gov.br.',
        'Depois de formalizar, volte ao EmDia e salve o perfil como MEI.',
        'Comece a pagar o DAS no mês seguinte à abertura e acompanhe o teto de R$ 110.000.',
      ],
    }
  }

  return {
    ...common,
    title: 'Simples Nacional — microempresa',
    headline: 'O MEI ficou pequeno para o seu plano de 2027.',
    summary:
      'Acima de R$ 110.000 por ano, ou com 3 ou mais empregados, o caminho usual é a microempresa no Simples Nacional. Aí entram escrituração, folha quando houver equipe, e a transição de IBS e CBS. A empresa pode manter IBS e CBS dentro do DAS ou avaliar o chamado Simples Híbrido, com esses dois tributos pelo regime regular. Essa conta pede contador com CRC.',
    limitLabel: 'Referência de microempresa',
    reasons,
    nextSteps: [
      'Procure um contador registrado no CRC antes de mudar de regime.',
      'Peça a comparação entre Simples tradicional e Simples Híbrido, olhando clientes pessoa jurídica e créditos de IBS/CBS.',
      'Separe notas, extratos e contratos desde já para a migração.',
      'O EmDia continua útil para organizar o faturamento, mas não substitui a escrituração formal.',
    ],
  }
}

export function limitForRegime(regime: Regime, isDriver: boolean): number {
  if (regime === 'nano') return nanoLimit(isDriver)
  if (regime === 'simples') return LIMITS.simplesMe
  return LIMITS.mei
}

export function activeLimit(profile: SavedProfile | null): {
  limit: number
  label: string
  regime: Regime | 'indefinido'
} {
  if (!profile) {
    return { limit: LIMITS.mei, label: 'Teto MEI 2027 (faça o diagnóstico para ajustar)', regime: 'indefinido' }
  }
  return {
    limit: profile.annualLimit,
    label: profile.limitLabel,
    regime: profile.regime,
  }
}

export function thermometerTone(ratio: number): ThermometerTone {
  if (ratio > 0.9) return 'alert'
  if (ratio >= 0.7) return 'attention'
  return 'safe'
}

export function projectYearEnd(total: number, monthsElapsed: number): number {
  if (monthsElapsed <= 0) return 0
  return (total / monthsElapsed) * 12
}

export function monthsElapsedIn2027(dates: string[], today = new Date()): number {
  const year = today.getFullYear()
  let currentMonth = 1
  if (year > 2027) currentMonth = 12
  else if (year === 2027) currentMonth = today.getMonth() + 1

  const latestEntryMonth = dates.reduce((max, date) => {
    if (!date.startsWith('2027-')) return max
    const month = Number(date.slice(5, 7))
    return Number.isFinite(month) ? Math.max(max, month) : max
  }, 0)

  return Math.min(12, Math.max(currentMonth, latestEntryMonth, 1))
}

export function encodeAnswers(answers: DiagnosisAnswers): string {
  const params = new URLSearchParams({
    fat: String(Math.round(answers.revenue)),
    mei: answers.hasCnpjMei ? '1' : '0',
    app: answers.isDriver ? '1' : '0',
    emp: String(answers.employees),
    ramo: answers.ramo,
  })
  return params.toString()
}

export function decodeAnswers(params: URLSearchParams): DiagnosisAnswers | null {
  const revenue = Number(params.get('fat'))
  const employees = Number(params.get('emp'))
  const ramo = params.get('ramo')
  if (!Number.isFinite(revenue) || revenue < 0) return null
  if (![0, 1, 2, 3].includes(employees)) return null
  if (ramo !== 'comercio' && ramo !== 'servicos' && ramo !== 'ambos') return null
  return {
    revenue,
    hasCnpjMei: params.get('mei') === '1',
    isDriver: params.get('app') === '1',
    employees: employees as Employees,
    ramo,
  }
}

function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
