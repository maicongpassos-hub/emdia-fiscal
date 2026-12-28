import { dasBreakdown, REGIME_LABEL } from './tax.ts'
import { formatBRL } from './money.ts'
import { MONTHS_2027 } from './obligations.ts'
import { formatBRDate, regimeForStore, taxRamoForStore } from './agenda.ts'
import type { AppStore } from './types.ts'

export type MonthDueItem = {
  id: string
  title: string
  dueLabel: string
  amountLabel: string
  detail: string
  agendaTo: string
  stampKind: 'das' | 'task' | null
  stampId: string | null
  done: boolean
}

const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export function currentMonthLabel(today: string): string {
  const month = Number(today.slice(5, 7))
  const year = today.slice(0, 4)
  const name = MONTH_NAMES[month - 1] ?? today
  return `${name} de ${year}`
}

export function previousCompetenceKey(today: string): string {
  const year = Number(today.slice(0, 4))
  const month = Number(today.slice(5, 7))
  if (month === 1) return `${year - 1}-12`
  return `${year}-${String(month - 1).padStart(2, '0')}`
}

export function competenceLabel(monthKey: string): string {
  const known = MONTHS_2027.find((month) => month.key === monthKey)
  if (known) return known.label.toLowerCase()
  const month = Number(monthKey.slice(5, 7))
  const year = monthKey.slice(0, 4)
  return `${MONTH_NAMES[month - 1] ?? monthKey} de ${year}`
}

export function lastDayOfMonthISO(today: string): string {
  const year = Number(today.slice(0, 4))
  const month = Number(today.slice(5, 7))
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return `${today.slice(0, 7)}-${String(last).padStart(2, '0')}`
}

export function ceilingProximityMessage(gross: number, limit: number): string {
  const remaining = Math.max(0, limit - gross)
  const ratio = limit > 0 ? gross / limit : 0
  if (ratio >= 0.7) {
    return `Atenção: você passou de 70% do limite do ano. Ainda restam ${formatBRL(remaining)} até o teto.`
  }
  return `Você está tranquilo: ainda tem folga de ${formatBRL(remaining)}.`
}

export function monthDueItemsForStore(store: AppStore, today: string): MonthDueItem[] {
  const regime = regimeForStore(store)
  const ramo = taxRamoForStore(store)
  const das = dasBreakdown(ramo)
  const items: MonthDueItem[] = []
  const dueISO = `${today.slice(0, 7)}-20`
  const competence = previousCompetenceKey(today)
  const monthNumber = Number(today.slice(5, 7))

  if (!regime) {
    items.push({
      id: 'diagnostico-mes',
      title: 'Descobrir o seu enquadramento de 2027',
      dueLabel: 'Antes de pagar qualquer guia',
      amountLabel: 'Sem valor ainda',
      detail: 'Faça o diagnóstico para o EmDia saber se você é nano, MEI ou precisa abrir o MEI.',
      agendaTo: '/diagnostico',
      stampKind: null,
      stampId: null,
      done: false,
    })
    return items
  }

  if (regime === 'nano') {
    const lastDay = lastDayOfMonthISO(today)
    items.push({
      id: 'nano-mes',
      title: 'Controle do teto deste mês',
      dueLabel: formatBRDate(lastDay),
      amountLabel: 'Sem DAS (guia mensal do MEI)',
      detail:
        'Anote tudo o que entrou no mês, inclusive Pix e dinheiro. Guarde os comprovantes para provar que ficou no limite do ano.',
      agendaTo: '/calendario?guia=nano-controle',
      stampKind: 'task',
      stampId: 'nano-controle',
      done: Boolean(store.tasksDone['nano-controle']),
    })
    return items
  }

  if (regime === 'mei-formalizar') {
    items.push({
      id: 'formalizar-mes',
      title: 'Abrir o MEI (microempreendedor com CNPJ)',
      dueLabel: 'Neste mês, antes da guia mensal',
      amountLabel: 'De graça no Portal do Empreendedor',
      detail: 'Sem CNPJ, quem passou do nano precisa se formalizar. Depois disso começa o DAS, a guia mensal única.',
      agendaTo: '/calendario?guia=formalizar',
      stampKind: 'task',
      stampId: 'formalizar-mei',
      done: Boolean(store.tasksDone['formalizar-mei']),
    })
  }

  if (regime === 'simples') {
    const competenceKey = competence.startsWith('2027-') ? competence : null
    items.push({
      id: 'simples-das-mes',
      title: `DAS (guia mensal) do Simples · ${competenceLabel(competence)}`,
      dueLabel: formatBRDate(dueISO),
      amountLabel: 'Valor da conta do contador',
      detail: `O DAS (guia mensal) da microempresa não é fixo. O contador com CRC (registro profissional) gera o boleto. Vence dia 20.`,
      agendaTo: '/calendario?guia=simples-das',
      stampKind: competenceKey ? 'das' : null,
      stampId: competenceKey,
      done: competenceKey ? Boolean(store.dasPaid[competenceKey]) : false,
    })
  } else if (regime === 'mei' || regime === 'mei-formalizar') {
    const tracked = competence.startsWith('2027-')
    const stampId = tracked ? competence : `das-${competence}`
    items.push({
      id: 'das-mes',
      title: `DAS (guia mensal única) de ${competenceLabel(competence)}`,
      dueLabel: formatBRDate(dueISO),
      amountLabel: formatBRL(das.total),
      detail: `Pague até o dia 20 no PGMEI (site oficial da Receita para gerar o boleto). Valor estimado de 2027 para o seu ramo: ${formatBRL(das.total)}.`,
      agendaTo: '/calendario?guia=das-federal',
      stampKind: tracked ? 'das' : 'task',
      stampId,
      done: tracked ? Boolean(store.dasPaid[competence]) : Boolean(store.tasksDone[stampId]),
    })
  }

  if ((regime === 'mei' || regime === 'mei-formalizar') && (monthNumber === 4 || monthNumber === 5)) {
    items.push({
      id: 'dasn-mes',
      title: 'DASN-Simei (a declaração anual do MEI)',
      dueLabel: '31/05/2027',
      amountLabel: 'Declaração, sem boleto extra',
      detail: 'Informe quanto vendeu em 2026. O prazo acaba em 31 de maio. Faça isso no site oficial da Receita.',
      agendaTo: '/calendario?guia=dasn',
      stampKind: 'task',
      stampId: 'mei-dasn-2026',
      done: Boolean(store.tasksDone['mei-dasn-2026']),
    })
  }

  if (items.length === 0) {
    items.push({
      id: 'agenda-mes',
      title: `Agenda de ${REGIME_LABEL[regime]}`,
      dueLabel: currentMonthLabel(today),
      amountLabel: 'Ver a agenda',
      detail: 'Abra a Agenda para ver o passo a passo do seu perfil.',
      agendaTo: '/calendario',
      stampKind: null,
      stampId: null,
      done: false,
    })
  }

  return items
}
