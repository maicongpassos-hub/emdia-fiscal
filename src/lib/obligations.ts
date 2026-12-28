import type { Regime } from './types.ts'

export const MONTHS_2027 = [
  { key: '2027-01', label: 'Janeiro', due: '20/02/2027' },
  { key: '2027-02', label: 'Fevereiro', due: '20/03/2027' },
  { key: '2027-03', label: 'Março', due: '20/04/2027' },
  { key: '2027-04', label: 'Abril', due: '20/05/2027' },
  { key: '2027-05', label: 'Maio', due: '20/06/2027' },
  { key: '2027-06', label: 'Junho', due: '20/07/2027' },
  { key: '2027-07', label: 'Julho', due: '20/08/2027' },
  { key: '2027-08', label: 'Agosto', due: '20/09/2027' },
  { key: '2027-09', label: 'Setembro', due: '20/10/2027' },
  { key: '2027-10', label: 'Outubro', due: '20/11/2027' },
  { key: '2027-11', label: 'Novembro', due: '20/12/2027' },
  { key: '2027-12', label: 'Dezembro', due: '20/01/2028' },
] as const

export type Guide = {
  id: string
  title: string
  href: string
  summary: string
  steps: string[]
}

export const OFFICIAL_GUIDES: Guide[] = [
  {
    id: 'pgmei',
    title: 'PGMEI — emitir e pagar o DAS',
    href: 'https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao',
    summary: 'Portal oficial para gerar a guia mensal do MEI.',
    steps: [
      'Abra o PGMEI e informe o CNPJ.',
      'Escolha o ano de 2027 e o mês em aberto.',
      'Confira INSS, ICMS ou ISS e a parcela de CBS/IBS.',
      'Pague até o dia 20 e guarde o comprovante.',
    ],
  },
  {
    id: 'portal',
    title: 'Portal do Empreendedor',
    href: 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
    summary: 'Casa oficial do MEI: formalização, alteração e baixa.',
    steps: [
      'Entre com a conta gov.br.',
      'Escolha formalizar, alterar dados ou emitir documentos.',
      'Confira se a ocupação está na lista do MEI antes de abrir.',
    ],
  },
  {
    id: 'app-mei',
    title: 'App MEI',
    href: 'https://www.gov.br/pt-br/apps/mei',
    summary: 'Aplicativo oficial para acompanhar o MEI no celular.',
    steps: [
      'Baixe o App MEI na loja oficial do seu aparelho.',
      'Entre com gov.br e o CNPJ.',
      'Use o app para consultar DAS, situação cadastral e declarações.',
    ],
  },
  {
    id: 'dasn',
    title: 'DASN-Simei — declaração anual',
    href: 'https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/dasnsimei.app/Identificacao',
    summary: 'Declaração da receita bruta do ano anterior, até 31 de maio.',
    steps: [
      'Separe o total vendido no ano, comércio e serviços em separado se for o caso.',
      'Acesse o sistema da DASN-Simei com o CNPJ.',
      'Informe a receita e envie até 31 de maio.',
      'Guarde o recibo: em 2027 ele também ajuda a documentar vendas a pessoa física.',
    ],
  },
  {
    id: 'receita',
    title: 'Receita Federal',
    href: 'https://www.gov.br/receitafederal/pt-br',
    summary: 'Orientações oficiais de CPF, CNPJ, malha e pagamentos.',
    steps: [
      'Use o site para consultar situação cadastral e pendências.',
      'Desconfie de boleto ou link recebido por mensagem.',
      'Em caso de dívida, prefira os canais oficiais da Receita.',
    ],
  },
  {
    id: 'nano',
    title: 'Nanoempreendedor — página oficial',
    href: 'https://www.gov.br/memp/pt-br/prospera-mei/nanomei',
    summary: 'Explicação do governo sobre o nano e a dispensa de nota.',
    steps: [
      'Leia o limite do ano e confirme se você ainda é pessoa física sem MEI.',
      'Mantenha o controle das receitas mesmo sem CNPJ.',
      'Se passar do teto, volte ao diagnóstico e avalie a formalização.',
    ],
  },
]

export type Task = {
  id: string
  title: string
  detail: string
}

export function tasksForRegime(regime: Regime | null): Task[] {
  if (regime === 'nano') {
    return [
      {
        id: 'nano-controle',
        title: 'Controle mensal de receitas',
        detail: 'Anote o bruto de cada mês para comprovar o teto de R$ 55 mil, ou de R$ 220 mil se você for motorista, taxista ou entregador.',
      },
      {
        id: 'nano-comprovantes',
        title: 'Guarda de comprovantes',
        detail: 'Arquive Pix, extratos, cadernos de venda e recibos. A dispensa de nota não dispensa a prova da receita.',
      },
      {
        id: 'nano-revisao',
        title: 'Revisão do teto a cada trimestre',
        detail: 'Se a projeção se aproximar do limite, refaça o diagnóstico e avalie o MEI antes de virar contribuinte de CBS e IBS.',
      },
    ]
  }

  if (regime === 'simples') {
    return [
      {
        id: 'simples-contador',
        title: 'Contratar contador com CRC (registro profissional)',
        detail: 'Empresa no Simples Nacional precisa de livros, conta mensal e, quando houver equipe, folha. O EmDia não substitui esse trabalho.',
      },
      {
        id: 'simples-hibrido',
        title: 'Avaliar Simples tradicional ou híbrido',
        detail: 'Peça a conta de IBS e CBS dentro do DAS (guia mensal) ou separados, olhando clientes e créditos.',
      },
      {
        id: 'simples-notas',
        title: 'Organizar notas e extratos',
        detail: 'Separe documentos de 2027 desde o primeiro mês para a migração não virar correria.',
      },
    ]
  }

  return [
    {
      id: 'mei-dasn-2026',
      title: 'DASN-Simei (declaração anual) da receita de 2026 até 31/05/2027',
      detail: 'Declare tudo o que vendeu no ano anterior. Guarde o recibo com os documentos do MEI.',
    },
    {
      id: 'mei-registro',
      title: 'Registro mensal de receitas brutas',
      detail: 'Anote comércio e serviços de cada mês. Esse controle alimenta a declaração e comprova o teto de R$ 110 mil.',
    },
    {
      id: 'mei-dasn-fisica',
      title: 'DASN-Simei (declaração anual) como documento nas vendas a pessoa física',
      detail: 'Para consumidor sem CNPJ, a declaração anual pode valer como documento. Venda para empresa continua pedindo nota.',
    },
    {
      id: 'mei-empregado',
      title: 'Se houver empregado, manter a folha em dia',
      detail: 'Até 2 empregados, com salário mínimo ou piso. A guia do empregado não se mistura com o DAS (guia mensal) do MEI.',
    },
  ]
}
