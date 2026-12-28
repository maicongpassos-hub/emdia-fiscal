import { formatBRL, todayISO } from './money.ts'
import { MONTHS_2027 } from './obligations.ts'
import { sectorGuide } from './sectors.ts'
import { dasBreakdown, REGIME_LABEL } from './tax.ts'
import type { AppStore, Ramo, Regime, TaxSphere } from './types.ts'

export const DAS_RECIPIENT_CNPJ = '00.394.460/0058-87'
export const PGMEI_URL =
  'https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao'
export const APP_MEI_URL = 'https://www.gov.br/pt-br/apps/mei'
export const PORTAL_EMPREENDEDOR_URL = 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor'
export const DASN_URL =
  'https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/dasnsimei.app/Identificacao'
export const NFSE_URL = 'https://www.gov.br/nfse/pt-br'
export const NFSE_EMISSOR_URL = 'https://www.nfse.gov.br/EmissorNacional/Login'
export const SINTEGRA_URL = 'https://www.sintegra.gov.br/'
export const PGDAS_URL = 'https://www8.receita.fazenda.gov.br/SimplesNacional/'

export const SPHERE_LABEL: Record<TaxSphere, string> = {
  federal: 'Federal',
  estadual: 'Estadual',
  municipal: 'Municipal',
}

const SEFAZ_PORTAL: Record<string, { name: string; href: string }> = {
  AC: { name: 'SEFAZ Acre', href: 'https://www.sefaz.ac.gov.br' },
  AL: { name: 'SEFAZ Alagoas', href: 'https://www.sefaz.al.gov.br' },
  AP: { name: 'SEFAZ Amapá', href: 'https://www.sefaz.ap.gov.br' },
  AM: { name: 'SEFAZ Amazonas', href: 'https://www.sefaz.am.gov.br' },
  BA: { name: 'SEFAZ Bahia', href: 'https://www.sefaz.ba.gov.br' },
  CE: { name: 'SEFAZ Ceará', href: 'https://www.sefaz.ce.gov.br' },
  DF: { name: 'Secretaria de Economia do DF', href: 'https://www.economia.df.gov.br' },
  ES: { name: 'SEFAZ Espírito Santo', href: 'https://sefaz.es.gov.br' },
  GO: { name: 'Economia Goiás', href: 'https://www.economia.go.gov.br' },
  MA: { name: 'SEFAZ Maranhão', href: 'https://www.sefaz.ma.gov.br' },
  MT: { name: 'SEFAZ Mato Grosso', href: 'https://www.sefaz.mt.gov.br' },
  MS: { name: 'SEFAZ Mato Grosso do Sul', href: 'https://www.sefaz.ms.gov.br' },
  MG: { name: 'SEF Minas Gerais', href: 'https://www.fazenda.mg.gov.br' },
  PA: { name: 'SEFA Pará', href: 'https://www.sefa.pa.gov.br' },
  PB: { name: 'SEFAZ Paraíba', href: 'https://www.sefaz.pb.gov.br' },
  PR: { name: 'Receita Paraná', href: 'https://www.fazenda.pr.gov.br' },
  PE: { name: 'SEFAZ Pernambuco', href: 'https://www.sefaz.pe.gov.br' },
  PI: { name: 'SEFAZ Piauí', href: 'https://www.sefaz.pi.gov.br' },
  RJ: { name: 'SEFAZ Rio de Janeiro', href: 'https://www.fazenda.rj.gov.br' },
  RN: { name: 'SET Rio Grande do Norte', href: 'https://www.set.rn.gov.br' },
  RS: { name: 'Receita Estadual RS', href: 'https://receita.fazenda.rs.gov.br' },
  RO: { name: 'SEFIN Rondônia', href: 'https://www.sefin.ro.gov.br' },
  RR: { name: 'SEFAZ Roraima', href: 'https://www.sefaz.rr.gov.br' },
  SC: { name: 'SEF Santa Catarina', href: 'https://www.sef.sc.gov.br' },
  SP: { name: 'Sefaz São Paulo', href: 'https://portal.fazenda.sp.gov.br' },
  SE: { name: 'SEFAZ Sergipe', href: 'https://www.sefaz.se.gov.br' },
  TO: { name: 'SEFAZ Tocantins', href: 'https://www.to.gov.br/sefaz' },
}

export type AgendaItem = {
  id: string
  sphere: TaxSphere
  title: string
  amountLabel: string
  dueLabel: string
  summary: string
  portalName: string
  href: string
  steps: string[]
  stampId?: string
}

export type NextDue = {
  title: string
  dueLabel: string
  amountLabel: string
  detail: string
  href: string
  overdue: boolean
}

export function formatBRDate(iso: string): string {
  return iso.split('-').reverse().join('/')
}

export function dasDueISO(monthKey: string): string {
  const year = Number(monthKey.slice(0, 4))
  const month = Number(monthKey.slice(5, 7))
  const dueMonth = month === 12 ? 1 : month + 1
  const dueYear = month === 12 ? year + 1 : year
  return `${dueYear}-${String(dueMonth).padStart(2, '0')}-20`
}

export function ufFromCity(city: string): string | null {
  const match = city.toUpperCase().match(/\b([A-Z]{2})\b/)
  const uf = match?.[1]
  return uf && SEFAZ_PORTAL[uf] ? uf : null
}

export function sefazForCity(city: string): { name: string; href: string; uf: string | null } {
  const uf = ufFromCity(city)
  if (!uf) {
    return { name: 'SEFAZ do seu estado', href: SINTEGRA_URL, uf: null }
  }
  return { ...SEFAZ_PORTAL[uf]!, uf }
}

export function taxRamoForStore(store: AppStore): Ramo {
  if (store.profile) return store.profile.answers.ramo
  return sectorGuide(store.businessCategory)?.taxRamo ?? 'ambos'
}

export function regimeForStore(store: AppStore): Regime | null {
  return store.profile?.regime ?? null
}

function dasPaymentSteps(monthLabel: string): string[] {
  return [
    'Abra o PGMEI no Portal do Simples Nacional ou o App MEI oficial. O endereço certo contém receita.fazenda.gov.br.',
    'Entre com o CNPJ do MEI. No App MEI, use também a conta gov.br.',
    `Escolha o ano de 2027 e a competência de ${monthLabel}.`,
    'Gere o DAS e confira o código de barras ou o QR Code do Pix.',
    `Antes de pagar, confira se o recebedor é a Receita Federal / Secretaria do Tesouro Nacional, CNPJ ${DAS_RECIPIENT_CNPJ}. Qualquer outro nome ou CNPJ é golpe.`,
    'Pague no banco, guarde o comprovante e marque EM DIA aqui no EmDia.',
  ]
}

export function agendaItemsForStore(store: AppStore): AgendaItem[] {
  const regime = regimeForStore(store)
  const ramo = taxRamoForStore(store)
  const das = dasBreakdown(ramo)
  const sefaz = sefazForCity(store.city)
  const paysDas = regime !== 'nano'
  const comercio = ramo !== 'servicos'
  const servicos = ramo !== 'comercio'
  const items: AgendaItem[] = []

  if (regime === 'nano') {
    items.push({
      id: 'nano-controle',
      sphere: 'federal',
      title: 'Controle de receitas do nanoempreendedor',
      amountLabel: 'Sem DAS de MEI',
      dueLabel: 'Todo fechamento de mês',
      summary:
        'Pessoa física no teto do nano não paga o DAS do MEI. O dever de casa é anotar o bruto e guardar comprovantes para provar o limite de 2027.',
      portalName: 'Página oficial do nanoempreendedor',
      href: 'https://www.gov.br/memp/pt-br/prospera-mei/nanomei',
      steps: [
        'Anote no Caixa toda venda do dia, da semana ou o fechamento do mês.',
        'Guarde Pix, extrato e caderno de vendas.',
        'Se a receita se aproximar do teto, refaça o diagnóstico e avalie o MEI.',
        'O Imposto de Renda e o INSS da pessoa física seguem as regras próprias, fora do DAS.',
      ],
      stampId: 'nano-controle',
    })
    return items
  }

  if (regime === 'simples') {
    items.push({
      id: 'simples-das',
      sphere: 'federal',
      title: 'DAS do Simples Nacional',
      amountLabel: 'Valor da apuração do contador',
      dueLabel: 'Em regra, dia 20 do mês seguinte',
      summary:
        'Na microempresa o DAS não é fixo como no MEI. O contador com CRC apura o mês e gera a guia no PGDAS-D.',
      portalName: 'Portal do Simples Nacional',
      href: PGDAS_URL,
      steps: [
        'Separe notas, extratos e o faturamento do mês.',
        'Peça ao contador a apuração e a guia do DAS.',
        'Confira o recebedor oficial antes de pagar e guarde o comprovante.',
        'Marque EM DIA somente depois do pagamento confirmado.',
      ],
    })
  } else if (paysDas) {
    items.push({
      id: 'das-federal',
      sphere: 'federal',
      title: 'INSS e CBS no DAS do MEI',
      amountLabel: `${formatBRL(das.inss)} de INSS + ${formatBRL(das.cbs)} de CBS`,
      dueLabel: 'Todo dia 20, na guia única do DAS',
      summary:
        'A parte federal do DAS junta a contribuição de 5% do salário mínimo com a CBS de 2027. O pagamento sai numa guia só, junto com o restante do seu ramo.',
      portalName: 'PGMEI — Portal do Simples Nacional',
      href: PGMEI_URL,
      steps: dasPaymentSteps('cada mês'),
    })
  }

  if (comercio && regime !== 'simples') {
    items.push({
      id: 'das-estadual',
      sphere: 'estadual',
      title: 'ICMS e IBS estadual no DAS',
      amountLabel: `${formatBRL(das.icms)} de ICMS + ${formatBRL(das.ibs)} de IBS`,
      dueLabel: 'Todo dia 20, dentro do mesmo DAS',
      summary:
        'No comércio, o MEI recolhe R$ 1,00 de ICMS e a fatia estadual do IBS de 2027 dentro do DAS. Não existe boleto separado da SEFAZ para esse valor fixo.',
      portalName: 'PGMEI — Portal do Simples Nacional',
      href: PGMEI_URL,
      steps: dasPaymentSteps('cada mês'),
    })
  }

  if (comercio) {
    items.push({
      id: 'sefaz',
      sphere: 'estadual',
      title: 'Quando olhar a SEFAZ do estado',
      amountLabel: 'Sem valor fixo no EmDia',
      dueLabel: 'Antes de emitir NF-e ou comprar de outro estado',
      summary: `Consulte a ${sefaz.name} quando precisar de Inscrição Estadual para comércio, quando comprar de outro estado e puder haver DIFAL, ou quando for emitir NF-e. O DAS mensal não substitui essa consulta.`,
      portalName: sefaz.name,
      href: sefaz.href,
      steps: [
        'Abra o portal oficial da SEFAZ do estado. O endereço termina em .gov.br.',
        'Confira se o comércio precisa de Inscrição Estadual para emitir nota de mercadoria.',
        'Se a compra veio de outro estado, pergunte à SEFAZ ou ao contador se há DIFAL.',
        'Para NF-e, use o emissor indicado pela SEFAZ e guarde o XML e o DANFE.',
        'Não pague guia estadual recebida por WhatsApp sem conferir o portal oficial.',
      ],
      stampId: 'sefaz-consulta',
    })
  }

  if (servicos && regime !== 'simples') {
    items.push({
      id: 'das-municipal',
      sphere: 'municipal',
      title: 'ISS no DAS do MEI',
      amountLabel: `${formatBRL(das.iss)} de ISS`,
      dueLabel: 'Todo dia 20, dentro do mesmo DAS',
      summary:
        'Na prestação de serviço, o MEI recolhe R$ 5,00 de ISS dentro do DAS. A prefeitura não manda um carnê separado desse valor fixo.',
      portalName: 'PGMEI — Portal do Simples Nacional',
      href: PGMEI_URL,
      steps: dasPaymentSteps('cada mês'),
    })
  }

  if (servicos) {
    items.push({
      id: 'nfse',
      sphere: 'municipal',
      title: 'Portal Nacional da NFS-e',
      amountLabel: 'Emissão gratuita',
      dueLabel: 'Quando o cliente pedir nota de serviço',
      summary:
        'Serviço para empresa, órgão público ou cliente que exige nota sai no Portal Nacional da NFS-e ou no app NFS-e Mobile.',
      portalName: 'Portal Nacional da NFS-e',
      href: NFSE_URL,
      steps: [
        'Abra o Portal Nacional da NFS-e ou o Emissor Nacional.',
        'Entre com gov.br ou certificado digital.',
        'Escolha emissão simplificada ou completa.',
        'Informe o CPF ou CNPJ do cliente, o serviço e o valor.',
        'Emita a nota, envie ao cliente e guarde o arquivo.',
      ],
      stampId: 'nfse-rotina',
    })
  }

  if (regime !== 'simples') {
    items.push({
      id: 'dasn',
      sphere: 'federal',
      title: 'DASN-Simei — declaração anual',
      amountLabel: 'Declaração, sem DAS extra',
      dueLabel: 'Até 31/05/2027',
      summary:
        'Declare a receita bruta de 2026 até 31 de maio de 2027. O recibo também ajuda a documentar vendas a pessoa física.',
      portalName: 'DASN-Simei',
      href: DASN_URL,
      steps: [
        'Some o faturamento de 2026, separando comércio e serviços se for o caso.',
        'Abra a DASN-Simei e informe o CNPJ.',
        'Preencha a receita, envie e salve o recibo.',
        'Marque EM DIA no EmDia depois de guardar o comprovante.',
      ],
      stampId: 'mei-dasn-2026',
    })
  }

  if (regime === 'mei-formalizar') {
    items.unshift({
      id: 'formalizar',
      sphere: 'federal',
      title: 'Abrir o MEI antes de pagar o DAS',
      amountLabel: 'Formalização gratuita',
      dueLabel: 'Antes da rotina mensal de 2027',
      summary: 'Sem CNPJ, a faixa acima do nano precisa formalizar no Portal do Empreendedor.',
      portalName: 'Portal do Empreendedor',
      href: PORTAL_EMPREENDEDOR_URL,
      steps: [
        'Confira se a atividade está na lista do MEI.',
        'Entre no Portal do Empreendedor com gov.br.',
        'Conclua a formalização e guarde o CCMEI.',
        'Volte ao EmDia, salve o perfil como MEI e comece o DAS no mês seguinte.',
      ],
      stampId: 'formalizar-mei',
    })
  }

  return items
}

export function nextDueForStore(store: AppStore, today = todayISO()): NextDue {
  const regime = regimeForStore(store)
  const ramo = taxRamoForStore(store)
  const das = dasBreakdown(ramo)

  if (regime === 'nano') {
    return {
      title: 'Fechar o controle de receitas do mês',
      dueLabel: 'Último dia do mês',
      amountLabel: 'Sem DAS de MEI',
      detail: 'O nanoempreendedor acompanha o teto pelo faturamento bruto anotado no Caixa.',
      href: 'https://www.gov.br/memp/pt-br/prospera-mei/nanomei',
      overdue: false,
    }
  }

  if (regime === 'mei-formalizar') {
    return {
      title: 'Formalizar o MEI',
      dueLabel: 'Antes de iniciar o DAS',
      amountLabel: 'Gratuito no Portal do Empreendedor',
      detail: 'Depois do CNPJ, o DAS mensal passa a ser o próximo vencimento.',
      href: PORTAL_EMPREENDEDOR_URL,
      overdue: false,
    }
  }

  if (regime === 'simples') {
    const open = MONTHS_2027.find((month) => !store.dasPaid[month.key])
    const dueISO = open ? dasDueISO(open.key) : '2028-01-20'
    return {
      title: open ? `DAS do Simples · ${open.label}` : 'DAS do Simples em dia',
      dueLabel: open ? formatBRDate(dueISO) : 'Sem mês em aberto',
      amountLabel: 'Conforme a apuração do contador',
      detail: 'A microempresa confirma o valor no PGDAS-D com o contador CRC.',
      href: PGDAS_URL,
      overdue: Boolean(open && dueISO < today),
    }
  }

  const openMonth = MONTHS_2027.find((month) => !store.dasPaid[month.key])
  const dasnOpen = !store.tasksDone['mei-dasn-2026']
  if (openMonth) {
    const dueISO = dasDueISO(openMonth.key)
    const dasnFirst = dasnOpen && '2027-05-31' < dueISO && today <= '2027-05-31'
    if (!dasnFirst) {
      return {
        title: `DAS de ${openMonth.label}`,
        dueLabel: formatBRDate(dueISO),
        amountLabel: formatBRL(das.total),
        detail: `${REGIME_LABEL[regime ?? 'mei']} · INSS, tributos do ramo e CBS/IBS na mesma guia.`,
        href: PGMEI_URL,
        overdue: dueISO < today,
      }
    }
  }

  if (dasnOpen) {
    return {
      title: 'DASN-Simei da receita de 2026',
      dueLabel: '31/05/2027',
      amountLabel: 'Declaração anual',
      detail: 'Entrega no sistema da DASN-Simei, com o CNPJ do MEI.',
      href: DASN_URL,
      overdue: today > '2027-05-31',
    }
  }

  return {
    title: 'Agenda em dia',
    dueLabel: 'Nada em aberto',
    amountLabel: formatBRL(0),
    detail: 'Os DAS de 2027 e a DASN-Simei já estão marcados.',
    href: PGMEI_URL,
    overdue: false,
  }
}

export function monthDueLabel(monthKey: string): string {
  return formatBRDate(dasDueISO(monthKey))
}
