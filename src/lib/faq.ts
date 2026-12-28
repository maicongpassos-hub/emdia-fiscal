import { OFFICIAL_SOURCES } from './sources.ts'
import type { FaqItem } from './types.ts'

export const FAQ_VERIFIED_DATE = '27/12/2026'

export const FAQ_TOPICS = [
  'Todos',
  'Nano e MEI',
  'Teto e equipe',
  'DAS, IBS e CBS',
  'Nota e DASN',
  'Contador',
  'Dívidas',
] as const

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'nano-vs-mei',
    topic: 'Nano e MEI',
    question: 'Qual a diferença entre nanoempreendedor e MEI em 2027?',
    keywords: ['nano', 'nanoempreendedor', 'mei', 'diferença', 'cnpj', 'pessoa física'],
    answer:
      'Nanoempreendedor é pessoa física, sem MEI, que vendeu menos de R$ 55.000 em 2027. Não paga CBS (contribuição federal nova) nem IBS (imposto novo de estados e municípios) e, até 31/12/2028, não precisa de CNPJ nem de nota desses tributos. O MEI já tem CNPJ, paga DAS (guia mensal única) todo mês e, em 2027, pode vender até R$ 110.000.',
    steps: [
      'Some tudo o que você recebeu no ano, inclusive Pix e dinheiro.',
      'Se ainda não tem MEI e está abaixo de R$ 55.000, acompanhe o teto do nano.',
      'Se passou dessa faixa e a atividade cabe no MEI, formalize no Portal do Empreendedor.',
    ],
    sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.decreto13140],
  },
  {
    id: 'teto-110',
    topic: 'Teto e equipe',
    question: 'O novo teto do MEI é mesmo R$ 110 mil em 2027?',
    keywords: ['teto', '110', 'limite', 'faturamento', '140', '2028', 'lc 238'],
    answer:
      'Sim. Em 2027 o MEI pode vender até R$ 110.000 no ano. Em 2028, o limite previsto é R$ 140.000. Quem começa no meio de 2027 usa R$ 9.166,67 por mês.',
    steps: [
      'Acompanhe o acumulado de janeiro a dezembro, não só o mês.',
      'Se a projeção passar de R$ 110.000, fale com um contador antes de estourar o teto.',
      'Use o Caixa do EmDia para ver a folga que ainda resta no teto.',
    ],
    sources: [OFFICIAL_SOURCES.lc238, OFFICIAL_SOURCES.secom2027],
  },
  {
    id: 'dois-empregados',
    topic: 'Teto e equipe',
    question: 'O MEI pode ter 2 funcionários em 2027?',
    keywords: ['funcionário', 'empregado', '2', 'dois', 'equipe', 'clt'],
    answer:
      'Pode. Em 2027 o MEI pode ter até 2 empregados. Cada um recebe um salário mínimo ou o piso da categoria. Comissão e gorjeta não cabem nesse modelo. Com 3 ou mais pessoas, o MEI deixa de servir.',
    steps: [
      'Registre o empregado com carteira assinada.',
      'Pague só salário mínimo ou o piso, sem comissão.',
      'Se a equipe crescer para 3 pessoas, planeje a saída do MEI com um contador CRC.',
    ],
    sources: [OFFICIAL_SOURCES.lc238, OFFICIAL_SOURCES.lc123],
  },
  {
    id: 'ibs-cbs-das',
    topic: 'DAS, IBS e CBS',
    question: 'O que são IBS e CBS no DAS do MEI?',
    keywords: ['ibs', 'cbs', 'das', '1 real', '7 reais', 'tributo'],
    answer:
      'CBS é a contribuição federal nova sobre vendas e serviços. IBS é o imposto novo de estados e municípios. No MEI, os dois entram no DAS (guia mensal única) em valor fixo: em 2027, R$ 1,00 por mês. Com ICMS (imposto do estado) e ISS (imposto da prefeitura), os valores fixos chegam a R$ 7,00, além do INSS (aposentadoria).',
    steps: [
      'Abra o PGMEI (site oficial da Receita para gerar o boleto) e confira a guia do mês.',
      'O INSS do MEI é 5% do salário mínimo de 2027.',
      'Pague até o dia 20 para manter o MEI em dia.',
    ],
    sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.simplesNacional],
  },
  {
    id: 'dasn-documento',
    topic: 'Nota e DASN',
    question: 'A DASN-Simei vale como documento fiscal?',
    keywords: ['dasn', 'simei', 'nota', 'documento fiscal', 'pessoa física', 'consumidor'],
    answer:
      'Quando você vende para pessoa física, a DASN-Simei (declaração anual do MEI) pode valer como documento em 2027. Venda para outra empresa ou para a prefeitura continua pedindo nota fiscal.',
    steps: [
      'Separe o que foi vendido para pessoa física e o que foi vendido para empresa.',
      'Guarde o comprovante de cada venda, mesmo quando a declaração anual cobrir o consumidor.',
      'Se o cliente tiver CNPJ, emita a nota no sistema da cidade ou na NFS-e (nota de serviço).',
    ],
    sources: [OFFICIAL_SOURCES.secom2027, OFFICIAL_SOURCES.notaMei],
  },
  {
    id: 'quando-contador',
    topic: 'Contador',
    question: 'Quando eu preciso de contador com CRC?',
    keywords: ['contador', 'crc', 'contabilidade', 'simples', 'folha', 'mei precisa'],
    answer:
      'No nano e no MEI, a rotina básica em geral não pede contador. O contador com CRC (registro profissional) passa a ser necessário quando você sai do MEI, abre empresa no Simples Nacional, tem folha de pagamento ou precisa assinar papéis da empresa.',
    steps: [
      'Use o EmDia para anotar vendas e prazos enquanto estiver no nano ou no MEI.',
      'Se o diagnóstico apontar Simples Nacional, procure um contador com CRC antes de mudar.',
      'Não use o aplicativo para assinar balanço, folha ou declaração de empresa.',
    ],
    sources: [OFFICIAL_SOURCES.dl9295, OFFICIAL_SOURCES.lc123],
  },
  {
    id: 'simples-hibrido',
    topic: 'Contador',
    question: 'O que é o Simples Híbrido?',
    keywords: ['híbrido', 'hibrido', 'regime regular', 'por fora', 'crédito', 'simples nacional'],
    answer:
      'No Simples Nacional, a empresa pode pagar IBS e CBS dentro do DAS ou separar esses dois tributos. Isso se chama Simples Híbrido. Os outros impostos continuam no Simples. O MEI não faz essa escolha: ele segue no DAS fixo.',
    steps: [
      'Se você ainda é MEI, ignore o híbrido por enquanto.',
      'Se for migrar para ME, peça ao contador a conta dos dois caminhos.',
      'Leve a lista de clientes: pessoa física, empresa e órgão público.',
    ],
    sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.secom2027],
  },
  {
    id: 'malha-divida',
    topic: 'Dívidas',
    question: 'Como evitar malha, atraso e dívida do MEI?',
    keywords: ['malha', 'dívida', 'atraso', 'das', 'multa', 'inss', 'declarar'],
    answer:
      'O aperto do MEI quase sempre vem de DAS atrasado, declaração anual não entregue e venda sem anotação. Pague o DAS até o dia 20, entregue a DASN-Simei até 31 de maio e anote as vendas do mês. Se já atrasou, gere a guia atualizada no PGMEI (site da Receita) e peça orientação antes de parcelar.',
    steps: [
      'Marque no EmDia cada DAS pago com o carimbo EM DIA.',
      'Guarde o comprovante do pagamento e da declaração anual.',
      'Se as vendas passarem de 90% do limite do ano, pare e reveja o enquadramento.',
    ],
    sources: [OFFICIAL_SOURCES.simplesNacional, OFFICIAL_SOURCES.lc123],
  },
  {
    id: 'app-220',
    topic: 'Nano e MEI',
    question: 'Motorista de app, taxista ou entregador tem teto diferente?',
    keywords: ['uber', '99', 'ifood', 'motorista', 'taxista', 'entregador', '220', 'aplicativo'],
    answer:
      'Sim. Em 2027, motorista de aplicativo, taxista e entregador podem seguir como nano, pessoa física, com até R$ 220.000 no ano, sem MEI e sem empregados. Boa parte desse dinheiro vai para combustível, manutenção e o veículo. Acima disso, ou com MEI, valem os limites comuns.',
    steps: [
      'Some o bruto recebido dos aplicativos e das corridas particulares.',
      'Guarde os extratos semanais da plataforma.',
      'Se passar de R$ 220.000, refaça o diagnóstico e avalie MEI ou Simples com um contador.',
    ],
    sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.secom2027],
  },
  {
    id: 'nano-2028',
    topic: 'Nano e MEI',
    question: 'Os tetos mudam de novo em 2028?',
    keywords: ['2028', '70 mil', '140 mil', 'próximo ano'],
    answer:
      'Em 2028, a previsão é limite de R$ 70.000 para o nano e de R$ 140.000 para o MEI. A dispensa de CNPJ e de nota do nano, para CBS e IBS, vale até 31/12/2028. O limite que vale agora é o de 2027.',
    steps: [
      'Feche 2027 com o acumulado anotado mês a mês.',
      'Em janeiro de 2028, confira se os valores foram confirmados no orçamento.',
      'Refaça o diagnóstico do EmDia quando o ano virar.',
    ],
    sources: [OFFICIAL_SOURCES.secom2027, OFFICIAL_SOURCES.lc238],
  },
  {
    id: 'ir-inss-nano',
    topic: 'DAS, IBS e CBS',
    question: 'Nanoempreendedor não paga nada?',
    keywords: ['isento', 'imposto de renda', 'inss', 'carnê', 'nano paga'],
    answer:
      'O nano não paga CBS (contribuição federal nova) nem IBS (imposto novo). Imposto de Renda e INSS (aposentadoria) continuam nas regras da pessoa física. Por isso anote as vendas de cada mês: isso prova o limite e organiza o que você declara depois.',
    steps: [
      'Anote a receita bruta de cada mês.',
      'Separe gastos do trabalho, como material e combustível.',
      'Se a renda crescer, converse com um contador sobre IR e previdência.',
    ],
    sources: [OFFICIAL_SOURCES.lc214, OFFICIAL_SOURCES.decreto13140],
  },
  {
    id: 'relatorio-mensal',
    topic: 'Nota e DASN',
    question: 'Ainda preciso do relatório mensal de receitas?',
    keywords: ['relatório', 'mensal', 'receitas brutas', 'controle', 'anotar'],
    answer:
      'O MEI ainda precisa provar quanto vendeu. Em 2027, anote as vendas e os serviços de cada mês e guarde os comprovantes. O nano também precisa desse controle para provar que ficou abaixo do limite.',
    steps: [
      'Anote cada venda no Caixa, ou some o dia num único lançamento.',
      'No fim do mês, confira o total e guarde Pix, notas e extratos.',
      'Use esse histórico na DASN-Simei (declaração anual) e se alguém pedir comprovação.',
    ],
    sources: [OFFICIAL_SOURCES.notaMei, OFFICIAL_SOURCES.lc123],
  },
]

export function searchFaq(query: string, topic: string): FaqItem[] {
  const normalized = normalize(query)
  return FAQ_ITEMS.filter((item) => {
    const topicOk = topic === 'Todos' || item.topic === topic
    if (!topicOk) return false
    if (!normalized) return true
    const haystack = normalize([item.question, item.answer, item.topic, ...item.keywords].join(' '))
    return normalized.split(' ').every((token) => haystack.includes(token))
  })
}

export function askEmdia(query: string): FaqItem[] {
  const normalized = normalize(query)
  if (!normalized) return []
  const tokens = normalized.split(' ').filter((token) => token.length > 2)
  return FAQ_ITEMS.map((item) => {
    const haystack = normalize([item.question, item.answer, ...item.keywords].join(' '))
    const score = tokens.reduce((sum, token) => sum + (haystack.includes(token) ? 1 : 0), 0)
    const bonus = item.keywords.some((keyword) => normalized.includes(normalize(keyword))) ? 2 : 0
    return { item, score: score + bonus }
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((row) => row.item)
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
