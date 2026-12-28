import { classify } from './tax.ts'
import type { AppStore, DiagnosisAnswers, ExpenseEntry, RevenueEntry } from './types.ts'

const exampleAnswers: DiagnosisAnswers = {
  revenue: 86_400,
  hasCnpjMei: true,
  isDriver: false,
  employees: 0,
  ramo: 'comercio',
}

const sales: Array<[string, string, number, boolean, RevenueEntry['category']]> = [
  ['2027-01-08', 'Venda de mercearia — semana 1', 1680, false, 'comercio'],
  ['2027-01-15', 'Entrega de cestas no bairro', 240, false, 'servicos'],
  ['2027-01-22', 'Reposição de bebidas e limpeza', 1920, true, 'comercio'],
  ['2027-02-11', 'Carnaval: mercearia e gelo', 2140, false, 'comercio'],
  ['2027-02-18', 'Montagem de kits de festa', 310, true, 'servicos'],
  ['2027-02-25', 'Venda de balcão', 1760, false, 'comercio'],
  ['2027-03-12', 'Cestas e mercearia', 1980, true, 'comercio'],
  ['2027-03-20', 'Entrega de encomenda', 180, false, 'servicos'],
  ['2027-03-28', 'Fim de mês no bairro', 2050, false, 'comercio'],
  ['2027-04-09', 'Páscoa: mercearia', 2320, false, 'comercio'],
  ['2027-04-16', 'Montagem de cestas de Páscoa', 420, true, 'servicos'],
  ['2027-04-24', 'Venda de balcão', 1710, true, 'comercio'],
  ['2027-05-10', 'Dia das Mães: cestas', 2480, true, 'comercio'],
  ['2027-05-18', 'Entrega de presentes', 260, false, 'servicos'],
  ['2027-05-27', 'Reposição mensal', 1890, false, 'comercio'],
  ['2027-06-14', 'Festa junina: milho, quentão e mercearia', 2560, false, 'comercio'],
  ['2027-06-21', 'Serviço de encomenda junina', 290, true, 'servicos'],
  ['2027-06-29', 'Venda de balcão', 1740, false, 'comercio'],
  ['2027-07-11', 'Férias escolares', 2210, true, 'comercio'],
  ['2027-07-19', 'Entrega no condomínio', 210, false, 'servicos'],
  ['2027-07-26', 'Mercearia do mês', 1830, false, 'comercio'],
  ['2027-08-08', 'Dia dos Pais: cestas', 2390, true, 'comercio'],
  ['2027-08-16', 'Montagem de kits', 340, true, 'servicos'],
  ['2027-08-23', 'Venda de balcão', 1780, false, 'comercio'],
  ['2027-09-12', 'Mercearia e frios', 1960, false, 'comercio'],
  ['2027-09-20', 'Entrega de rancho', 190, false, 'servicos'],
  ['2027-09-28', 'Fim de mês', 1880, true, 'comercio'],
  ['2027-10-10', 'Dia das Crianças: doces e mercearia', 2270, false, 'comercio'],
  ['2027-10-18', 'Montagem de lembrancinhas', 280, true, 'servicos'],
  ['2027-10-25', 'Venda de balcão', 1810, false, 'comercio'],
  ['2027-11-09', 'Black Friday do bairro', 2640, true, 'comercio'],
  ['2027-11-18', 'Entrega de cestas de fim de ano', 360, false, 'servicos'],
  ['2027-11-27', 'Mercearia de novembro', 1920, false, 'comercio'],
]

const monthlyCosts: Array<[number, number, number, number]> = [
  [1, 1480, 186, 74],
  [2, 1620, 192, 81],
  [3, 1510, 178, 79],
  [4, 1740, 201, 88],
  [5, 1580, 189, 84],
  [6, 1690, 214, 96],
  [7, 1490, 198, 82],
  [8, 1550, 205, 87],
  [9, 1470, 183, 76],
  [10, 1380, 191, 80],
  [11, 1880, 208, 102],
]

export function buildExampleStore(): AppStore {
  const entries: RevenueEntry[] = sales.map(([date, description, amount, hasInvoice, category], index) => ({
    id: `exemplo-${index + 1}`,
    date,
    description,
    category,
    amount,
    hasInvoice,
    period: 'diario',
  }))

  const expenseEntries: ExpenseEntry[] = []
  for (const [month, fornecedores, energia, maquininha] of monthlyCosts) {
    const key = String(month).padStart(2, '0')
    expenseEntries.push(
      {
        id: `despesa-aluguel-${key}`,
        date: `2027-${key}-05`,
        description: 'Aluguel do ponto',
        category: 'aluguel',
        amount: 900,
      },
      {
        id: `despesa-fornecedor-${key}`,
        date: `2027-${key}-12`,
        description: month === 4 ? 'Compra de Páscoa' : month === 6 ? 'Estoque de festa junina' : month === 11 ? 'Estoque de fim de ano' : 'Compra no atacado',
        category: 'fornecedores',
        amount: fornecedores,
      },
      {
        id: `despesa-energia-${key}`,
        date: `2027-${key}-18`,
        description: 'Luz e internet',
        category: 'energia',
        amount: energia,
      },
      {
        id: `despesa-das-${key}`,
        date: `2027-${key}-20`,
        description: 'DAS do mês',
        category: 'das',
        amount: 89.15,
      },
      {
        id: `despesa-maquininha-${key}`,
        date: `2027-${key}-28`,
        description: 'Taxas da maquininha',
        category: 'maquininha',
        amount: maquininha,
      },
    )
  }

  expenseEntries.push(
    {
      id: 'despesa-outros-06',
      date: '2027-06-16',
      description: 'Bandeirinhas e copos da festa',
      category: 'outros',
      amount: 74,
    },
    {
      id: 'despesa-outros-11',
      date: '2027-11-25',
      description: 'Sacolas e material',
      category: 'outros',
      amount: 96,
    },
  )

  const dasPaid: Record<string, boolean> = {}
  for (let month = 1; month <= 10; month += 1) {
    dasPaid[`2027-${String(month).padStart(2, '0')}`] = true
  }

  return {
    version: 3,
    profile: {
      ...classify(exampleAnswers),
      savedAt: '2027-01-05T12:00:00.000Z',
    },
    entries,
    expenses: expenseEntries,
    dasPaid,
    tasksDone: {
      'mei-dasn-2026': true,
      'mei-registro-01': true,
      'mei-registro-02': true,
    },
    exampleActive: true,
    businessCategory: 'mercadinho',
    city: 'Campinas/SP',
    cashPeriod: 'diario',
    suppliers: [
      {
        id: 'forn-1',
        name: 'Atacadão da Ceasa',
        contact: '19 98888-1100',
        unitPrice: 4.8,
        minOrder: 350,
        deliveryDays: 1,
        notes: 'Bom para hortifruti e mercearia seca.',
      },
      {
        id: 'forn-2',
        name: 'Distribuidora Norte Sul',
        contact: '19 97777-2200',
        unitPrice: 5.1,
        minOrder: 200,
        deliveryDays: 2,
        notes: 'Pedido menor, entrega em dois dias.',
      },
      {
        id: 'forn-3',
        name: 'Cash & Carry do bairro',
        contact: '19 96666-3300',
        unitPrice: 5.4,
        minOrder: 0,
        deliveryDays: 0,
        notes: 'Retira na hora, preço um pouco maior.',
      },
    ],
  }
}
