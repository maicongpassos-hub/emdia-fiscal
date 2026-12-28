import { cashSummary } from './cash.ts'
import { formatBRL, formatPercent } from './money.ts'
import { sectorGuide } from './sectors.ts'
import { bestSupplierId } from './suppliers.ts'
import { OFFICIAL_SOURCES } from './sources.ts'
import { REGIME_LABEL } from './tax.ts'
import type { AppStore, OfficialSource, Regime } from './types.ts'

export type AdvisorAction = {
  label: string
  to?: string
  href?: string
}

export type AdvisorReply = {
  title: string
  text: string
  steps: string[]
  actions: AdvisorAction[]
  sources?: OfficialSource[]
}

export type AdvisorContext = {
  store: AppStore
}

export type AdvisorEngine = {
  id: 'local' | 'llm'
  reply: (message: string, context: AdvisorContext) => AdvisorReply
}

export const QUICK_PROMPTS = [
  'Encontrar fornecedores do meu ramo',
  'Me ensine a precificar um produto',
  'Impostos 2027 do meu ramo',
  'Como separar conta pessoal e da loja',
  'Como melhorar meu lucro',
] as const

export function createAdvisor(options?: { apiKey?: string }): AdvisorEngine {
  if (options?.apiKey) {
    return {
      id: 'llm',
      reply: (message, context) => localAdvisor.reply(message, context),
    }
  }
  return localAdvisor
}

export const localAdvisor: AdvisorEngine = {
  id: 'local',
  reply(message, context) {
    const text = normalize(message)
    if (matches(text, ['fornecedor', 'atacado', 'distribuid', 'comprar'])) return suppliersReply(context)
    if (matches(text, ['precif', 'preco', 'markup', 'margem', 'maquininha'])) return pricingReply(context)
    if (matches(text, ['crc', 'contador', 'contabilidade', 'balanco', 'folha'])) return crcReply(context)
    if (matches(text, ['nano', 'nanoempreendedor', 'teto', 'enquadr']) || /\bmei\b/.test(text)) {
      return regimeReply(context)
    }
    if (matches(text, ['imposto', 'das', 'icms', 'iss', 'cnae', '2027', 'nota'])) return taxReply(context)
    if (matches(text, ['separar', 'pessoal', 'prolabore', 'pro-labore', 'conta da loja'])) return splitReply(context)
    if (matches(text, ['lucro', 'melhorar', 'margem', 'caixa'])) return profitReply(context)
    return fallbackReply(context)
  },
}

function suppliersReply(context: AdvisorContext): AdvisorReply {
  const guide = sectorGuide(context.store.businessCategory)
  const city = context.store.city.trim()
  const bestId = bestSupplierId(context.store.suppliers)
  const best = context.store.suppliers.find((item) => item.id === bestId)
  return {
    title: 'Fornecedores do seu ramo',
    text: guide
      ? `Para ${guide.label}, comece por ${guide.supplierQuery}${city ? ` em ${city}` : ''}. Os links abaixo abrem busca no Maps, no Google e no Sebrae. O comparador guarda até 8 fornecedores neste aparelho.`
      : 'Escolha o ramo e a cidade para eu montar a busca de atacado e distribuidora da sua região.',
    steps: [
      'Peça o preço unitário, o pedido mínimo e o prazo de entrega.',
      'Compare o custo da unidade, não só o valor da caixa.',
      best
        ? `Hoje o melhor custo-benefício salvo é ${best.name}, a ${formatBRL(best.unitPrice)} a unidade.`
        : 'Cadastre pelo menos dois fornecedores para eu destacar o melhor custo-benefício.',
    ],
    actions: [{ label: 'Abrir comparador', to: '/consultor#fornecedores' }],
  }
}

function pricingReply(context: AdvisorContext): AdvisorReply {
  const guide = sectorGuide(context.store.businessCategory)
  const summary = cashSummary(context.store.entries, context.store.expenses)
  const margin = summary.gross > 0 ? (summary.profit / summary.gross) * 100 : 0
  return {
    title: 'Como precificar sem chute',
    text: 'Markup é quanto você soma em cima do custo. Margem é quanto sobra do preço de venda. A taxa da maquininha e o custo fixo entram antes do lucro, senão o preço parece bom e o caixa aperta no fim do mês.',
    steps: [
      'Some custo do produto, embalagem, frete e a taxa da maquininha.',
      'Escolha a margem desejada. Margem de 30% não é o mesmo que markup de 30%.',
      guide
        ? `No seu ramo, a margem líquida de referência fica em ${guide.margin.net}.`
        : 'Escolha o ramo para eu comparar com a margem típica do setor.',
      summary.gross > 0
        ? `No seu Caixa, a margem líquida atual está em ${formatPercent(margin)}.`
        : 'Lance vendas e despesas no Caixa para eu cruzar a margem real.',
    ],
    actions: [{ label: 'Abrir calculadora de preço', to: '/ferramentas' }],
  }
}

function taxReply(context: AdvisorContext): AdvisorReply {
  const guide = sectorGuide(context.store.businessCategory)
  const regime = context.store.profile ? REGIME_LABEL[context.store.profile.regime] : 'ainda sem diagnóstico'
  if (!guide) {
    return {
      title: 'Impostos 2027 do ramo',
      text: `Seu perfil está como ${regime}. Escolha o ramo para eu mostrar o CNAE (código da atividade), o DAS (guia mensal) e a regra de nota.`,
      steps: ['Toque na categoria do comércio.', 'Confira o CNAE no Portal do Empreendedor.', 'O valor oficial do DAS sai no PGMEI (site da Receita para gerar o boleto).'],
      actions: [{ label: 'Fazer diagnóstico', to: '/diagnostico' }],
      sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.simplesNacional],
    }
  }
  return {
    title: `Impostos 2027 · ${guide.label}`,
    text: `${guide.dasSummary} Seu enquadramento salvo: ${regime}.`,
    steps: [...guide.reformHighlights.slice(0, 2), ...guide.invoiceRules.slice(0, 2)],
    actions: [
      { label: 'Ver agenda do DAS (guia mensal)', to: '/calendario' },
      { label: 'Abrir diagnóstico', to: '/diagnostico' },
    ],
    sources: taxSourcesForRegime(context.store.profile?.regime ?? null),
  }
}

function taxSourcesForRegime(regime: Regime | null): OfficialSource[] {
  if (regime === 'nano') return [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.decreto13140]
  if (regime === 'simples') return [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.dl9295]
  return [OFFICIAL_SOURCES.lc238, OFFICIAL_SOURCES.simplesNacional]
}

function crcReply(context: AdvisorContext): AdvisorReply {
  const regime = context.store.profile ? REGIME_LABEL[context.store.profile.regime] : 'ainda sem diagnóstico'
  return {
    title: 'Limite do EmDia e o contador CRC',
    text: `Seu perfil está como ${regime}. O EmDia organiza vendas, limite do ano e prazos do nano e do MEI. Folha de pagamento, livros da empresa e assinatura de papéis ficam com o contador com CRC (registro profissional).`,
    steps: [
      'Use o EmDia para anotar as vendas e marcar o DAS (guia mensal) enquanto estiver no nano ou no MEI.',
      'Se o diagnóstico apontar Simples Nacional, procure um contador com CRC antes de mudar.',
      'Não use o aplicativo para assinar balanço, folha ou declaração de empresa.',
    ],
    actions: [{ label: 'Abrir diagnóstico', to: '/diagnostico' }],
    sources: [OFFICIAL_SOURCES.dl9295, OFFICIAL_SOURCES.lc123],
  }
}

function regimeReply(context: AdvisorContext): AdvisorReply {
  const profile = context.store.profile
  if (!profile) {
    return {
      title: 'Nano, MEI e tetos de 2027',
      text: 'Em 2027, o nanoempreendedor fica até R$ 55.000 (R$ 220.000 para motorista, taxista e entregador). O MEI pode faturar até R$ 110.000. Faça o diagnóstico para cruzar o seu faturamento com essas faixas.',
      steps: [
        'Some a receita bruta do ano, inclusive Pix e dinheiro.',
        'Informe se já tem MEI, se é motorista de app e quantos empregados tem.',
        'Salve o resultado para a Agenda e o Caixa usarem o mesmo teto.',
      ],
      actions: [{ label: 'Fazer diagnóstico', to: '/diagnostico' }],
      sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.lc238],
    }
  }
  return {
    title: `Enquadramento 2027 · ${REGIME_LABEL[profile.regime]}`,
    text: `${profile.headline} ${profile.summary}`,
    steps: [
      `Teto de referência: ${profile.limitLabel}.`,
      'Acompanhe o acumulado no Caixa, não só o mês.',
      'Se a faixa mudar, refaça o diagnóstico antes de emitir DAS ou nota.',
    ],
    actions: [
      { label: 'Ver o Caixa', to: '/caixa' },
      { label: 'Abrir diagnóstico', to: '/diagnostico' },
    ],
    sources: taxSourcesForRegime(profile.regime),
  }
}

function splitReply(context: AdvisorContext): AdvisorReply {
  const summary = cashSummary(context.store.entries, context.store.expenses)
  return {
    title: 'Conta da loja e conta pessoal',
    text:
      summary.profit > 0
        ? `No Caixa, o lucro líquido está em ${formatBRL(summary.profit)}. A sugestão é separar ${formatBRL(summary.reserve)} de reserva da loja e ${formatBRL(summary.proLabore)} de pró-labore.`
        : 'Enquanto o lucro não aparece, trate todo Pix da venda como dinheiro da loja e pague um valor fixo para a casa, mesmo que pequeno.',
    steps: [
      'Receba venda só na conta ou no Pix da loja.',
      'Pague fornecedor, aluguel, DAS (guia mensal) e maquininha com esse dinheiro.',
      'Transfira o pró-labore uma vez por semana, com valor combinado.',
      'O que sobrar depois da reserva fica de capital de giro.',
    ],
    actions: [{ label: 'Abrir o Caixa', to: '/caixa' }],
  }
}

function profitReply(context: AdvisorContext): AdvisorReply {
  const guide = sectorGuide(context.store.businessCategory)
  const summary = cashSummary(context.store.entries, context.store.expenses)
  const margin = summary.gross > 0 ? (summary.profit / summary.gross) * 100 : 0
  return {
    title: 'Como melhorar o lucro',
    text:
      summary.gross > 0
        ? `Seu faturamento bruto é ${formatBRL(summary.gross)}, as despesas somam ${formatBRL(summary.spent)} e o lucro líquido está em ${formatBRL(summary.profit)} (${formatPercent(margin)} do bruto).`
        : 'Ainda não há movimento no Caixa. Sem número real, qualquer dica de lucro vira chute.',
    steps: [
      guide ? `No seu ramo, a margem líquida saudável de referência é ${guide.margin.net}.` : 'Escolha o ramo para comparar com a margem típica.',
      'Revise os 3 maiores custos: fornecedor, aluguel e taxa de maquininha.',
      'Suba o preço do item campeão de venda antes de cortar qualidade.',
      ...(guide?.managementTips.slice(0, 2) ?? []),
    ],
    actions: [
      { label: 'Ver o Caixa', to: '/caixa' },
      { label: 'Calcular preço', to: '/ferramentas' },
    ],
  }
}

function fallbackReply(context: AdvisorContext): AdvisorReply {
  const guide = sectorGuide(context.store.businessCategory)
  const city = context.store.city.trim()
  return {
    title: 'Consultor EmDia',
    text: guide
      ? `Estou olhando seu perfil de ${guide.label}${city ? ` em ${city}` : ''}. Posso falar de fornecedor, preço, imposto 2027, separação de contas e lucro.`
      : 'Escolha o ramo e, se quiser, a cidade. Aí eu cruzo o guia 2027 com o que já está no seu Caixa.',
    steps: [
      'Use um dos atalhos abaixo.',
      'Ou pergunte com palavras do balcão, como fornecedor, DAS (guia mensal), preço ou lucro.',
    ],
    actions: [{ label: 'Abrir o Caixa', to: '/caixa' }],
  }
}

function matches(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword))
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}
