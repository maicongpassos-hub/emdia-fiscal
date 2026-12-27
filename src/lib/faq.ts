import type { FaqItem } from './types'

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
      'O nanoempreendedor é pessoa física, sem MEI, com receita abaixo de R$ 55.000 em 2027. Fica isento de CBS e IBS e dispensado de CNPJ e de nota fiscal desses tributos até 31/12/2028. O MEI já tem CNPJ, paga DAS todo mês e, em 2027, pode faturar até R$ 110.000.',
    steps: [
      'Some tudo o que você recebeu no ano, inclusive Pix e dinheiro.',
      'Se ainda não tem MEI e está abaixo de R$ 55.000, acompanhe o teto do nano.',
      'Se passou dessa faixa e a atividade cabe no MEI, formalize no Portal do Empreendedor.',
    ],
  },
  {
    id: 'teto-110',
    topic: 'Teto e equipe',
    question: 'O novo teto do MEI é mesmo R$ 110 mil em 2027?',
    keywords: ['teto', '110', 'limite', 'faturamento', '140', '2028', 'lc 238'],
    answer:
      'Sim. A LC 238/2026 fixa o limite do MEI em R$ 110.000 no ano-calendário de 2027. Em 2028, o teto previsto é R$ 140.000. Quem começa a atividade no meio de 2027 usa o limite proporcional de R$ 9.166,67 por mês.',
    steps: [
      'Acompanhe o acumulado de janeiro a dezembro, não só o mês.',
      'Se a projeção passar de R$ 110.000, fale com um contador antes de estourar o teto.',
      'Use o Caixa do EmDia para ver a folga que ainda resta no teto.',
    ],
  },
  {
    id: 'dois-empregados',
    topic: 'Teto e equipe',
    question: 'O MEI pode ter 2 funcionários em 2027?',
    keywords: ['funcionário', 'empregado', '2', 'dois', 'equipe', 'clt'],
    answer:
      'Pode. A partir de 2027, o MEI pode ter até 2 empregados, cada um recebendo um salário mínimo ou o piso da categoria. Comissão, gorjeta e outras parcelas variáveis não cabem nesse modelo. Com 3 ou mais pessoas, o MEI deixa de servir.',
    steps: [
      'Registre o empregado com carteira assinada.',
      'Pague só salário mínimo ou o piso, sem comissão.',
      'Se a equipe crescer para 3 pessoas, planeje a saída do MEI com um contador CRC.',
    ],
  },
  {
    id: 'ibs-cbs-das',
    topic: 'DAS, IBS e CBS',
    question: 'O que são IBS e CBS no DAS do MEI?',
    keywords: ['ibs', 'cbs', 'das', '1 real', '7 reais', 'tributo'],
    answer:
      'CBS é a contribuição federal sobre bens e serviços. IBS é o imposto de estados e municípios sobre o mesmo consumo. No MEI, os dois entram no DAS em valor fixo: em 2027, R$ 0,994 de CBS e R$ 0,006 de IBS, ou seja, R$ 1,00 por mês. Somados ao ICMS de R$ 1,00 e ao ISS de R$ 5,00, os tributos fixos chegam a R$ 7,00, além do INSS.',
    steps: [
      'Abra o PGMEI e confira a guia do mês.',
      'O valor do INSS acompanha 5% do salário mínimo de 2027.',
      'Pague até o dia 20 para manter o MEI em dia e a cobertura do INSS.',
    ],
  },
  {
    id: 'dasn-documento',
    topic: 'Nota e DASN',
    question: 'A DASN-Simei vale como documento fiscal?',
    keywords: ['dasn', 'simei', 'nota', 'documento fiscal', 'pessoa física', 'consumidor'],
    answer:
      'Nas vendas e serviços a consumidor final pessoa física, sem CNPJ, a DASN-Simei pode valer como documento fiscal em 2027. Também existe a opção de uma nota consolidada do mês. Venda para outra empresa ou para órgão público continua pedindo nota fiscal.',
    steps: [
      'Separe o que foi vendido para pessoa física e o que foi vendido para empresa.',
      'Guarde o comprovante de cada venda, mesmo quando a DASN cobrir o consumidor final.',
      'Se o cliente for CNPJ, emita a nota no sistema da sua cidade ou na NFS-e nacional.',
    ],
  },
  {
    id: 'quando-contador',
    topic: 'Contador',
    question: 'Quando eu preciso de contador com CRC?',
    keywords: ['contador', 'crc', 'contabilidade', 'simples', 'folha', 'mei precisa'],
    answer:
      'O MEI e o nanoempreendedor, em regra, não são obrigados a manter contador para a rotina básica. O contador com CRC passa a ser necessário quando você sai do MEI, abre ME no Simples Nacional, tem folha mais complexa, precisa de escrituração formal ou vai assinar demonstrações. O Decreto-Lei nº 9.295/1946 reserva essas atividades privativas ao profissional habilitado.',
    steps: [
      'Use o EmDia para organizar receita e prazos enquanto estiver no nano ou no MEI.',
      'Se o diagnóstico apontar Simples Nacional, procure um contador CRC antes de migrar.',
      'Não use o app para assinar balanço, folha ou declaração de empresa.',
    ],
  },
  {
    id: 'simples-hibrido',
    topic: 'Contador',
    question: 'O que é o Simples Híbrido?',
    keywords: ['híbrido', 'hibrido', 'regime regular', 'por fora', 'crédito', 'simples nacional'],
    answer:
      'No Simples Nacional, a empresa pode recolher IBS e CBS dentro do DAS ou optar pelo regime regular desses dois tributos, o chamado Simples Híbrido. Os demais tributos continuam no Simples. A escolha muda crédito, preço e controle, e costuma importar mais para quem vende a outras empresas. O MEI não faz essa opção: ele segue no DAS fixo.',
    steps: [
      'Se você ainda é MEI, ignore o híbrido por enquanto.',
      'Se for migrar para ME, peça ao contador a conta dos dois caminhos.',
      'Leve a lista de clientes: pessoa física, empresa e órgão público.',
    ],
  },
  {
    id: 'malha-divida',
    topic: 'Dívidas',
    question: 'Como evitar malha, atraso e dívida do MEI?',
    keywords: ['malha', 'dívida', 'atraso', 'das', 'multa', 'inss', 'declarar'],
    answer:
      'A maior parte do aperto do MEI vem de DAS atrasado, DASN não entregue e faturamento sem anotação. Pague o DAS até o dia 20, entregue a declaração anual até 31 de maio e registre as receitas do mês. Se já houver atraso, emita a guia atualizada no PGMEI e, se a dívida crescer, procure orientação antes de parcelar no escuro.',
    steps: [
      'Marque no EmDia cada DAS pago com o carimbo EM DIA.',
      'Guarde o comprovante do pagamento e da DASN.',
      'Se o faturamento passar de 90% do teto, pare e revise o enquadramento.',
    ],
  },
  {
    id: 'app-220',
    topic: 'Nano e MEI',
    question: 'Motorista de app, taxista ou entregador tem teto diferente?',
    keywords: ['uber', '99', 'ifood', 'motorista', 'taxista', 'entregador', '220', 'aplicativo'],
    answer:
      'Sim. Em 2027, motorista de aplicativo, taxista e entregador podem permanecer nanoempreendedores com receita bruta de até R$ 220.000, desde que sejam pessoa física, sem MEI e sem empregados. A regra reconhece que boa parte do bruto cobre combustível, manutenção e o próprio veículo. Acima disso, ou com MEI, valem os tetos comuns.',
    steps: [
      'Some o bruto recebido dos aplicativos e das corridas particulares.',
      'Guarde os extratos semanais da plataforma.',
      'Se passar de R$ 220.000, refaça o diagnóstico e avalie MEI ou Simples com um contador.',
    ],
  },
  {
    id: 'nano-2028',
    topic: 'Nano e MEI',
    question: 'Os tetos mudam de novo em 2028?',
    keywords: ['2028', '70 mil', '140 mil', 'próximo ano'],
    answer:
      'A previsão para 2028 é teto de R$ 70.000 para o nanoempreendedor e de R$ 140.000 para o MEI. A dispensa de CNPJ e de nota do nano, para CBS e IBS, vale até 31/12/2028. Continue medindo o ano corrente: o teto que vale agora é o de 2027.',
    steps: [
      'Feche 2027 com o acumulado anotado mês a mês.',
      'Em janeiro de 2028, confira se os valores foram confirmados no orçamento.',
      'Refaça o diagnóstico do EmDia quando o ano virar.',
    ],
  },
  {
    id: 'ir-inss-nano',
    topic: 'DAS, IBS e CBS',
    question: 'Nanoempreendedor não paga nada?',
    keywords: ['isento', 'imposto de renda', 'inss', 'carnê', 'nano paga'],
    answer:
      'A isenção do nanoempreendedor vale para CBS e IBS. Imposto de Renda e contribuição ao INSS continuam nas regras da pessoa física. Por isso o controle mensal de receitas importa: ele comprova o teto e organiza o que você declara depois.',
    steps: [
      'Anote a receita bruta de cada mês.',
      'Separe gastos do trabalho, como material e combustível.',
      'Se a renda crescer, converse com um contador sobre IR e previdência.',
    ],
  },
  {
    id: 'relatorio-mensal',
    topic: 'Nota e DASN',
    question: 'Ainda preciso do relatório mensal de receitas?',
    keywords: ['relatório', 'mensal', 'receitas brutas', 'controle', 'anotar'],
    answer:
      'O MEI continua precisando comprovar a receita bruta. Mesmo com mudanças no modelo antigo do Relatório Mensal, o hábito certo em 2027 é registrar as vendas e os serviços de cada mês e guardar os comprovantes. O nanoempreendedor também precisa desse controle para provar que ficou abaixo do teto.',
    steps: [
      'Lance cada venda no Caixa, ou some o dia num único lançamento.',
      'No fim do mês, confira o total e arquive Pix, notas e extratos.',
      'Use esse histórico na DASN-Simei e em qualquer fiscalização.',
    ],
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
