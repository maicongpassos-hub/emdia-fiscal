import { dasBreakdown, LIMITS } from './tax.ts'
import type { BusinessCategory, Ramo } from './types.ts'

export type SectorGuide = {
  id: BusinessCategory
  label: string
  taxRamo: Ramo
  cnaes: Array<{ code: string; name: string }>
  dasSummary: string
  reformHighlights: string[]
  invoiceRules: string[]
  margin: { gross: string; net: string; note: string }
  supplierQuery: string
  managementTips: string[]
}

export const BUSINESS_CATEGORIES: Array<{ id: BusinessCategory; label: string }> = [
  { id: 'alimentacao', label: 'Alimentação / Lanchonete / Padaria' },
  { id: 'vestuario', label: 'Vestuário / Moda / Calçados' },
  { id: 'beleza', label: 'Beleza / Salão / Barbearia' },
  { id: 'mercadinho', label: 'Mercadinho / Mercearia / Varejo' },
  { id: 'oficina', label: 'Oficina / Consertos / Manutenção' },
  { id: 'servicos', label: 'Serviços Gerais / Prestador Autônomo' },
  { id: 'eletronicos', label: 'Eletrônicos / Assistência de Celular' },
  { id: 'motorista', label: 'Motorista de App / Entregador' },
]

function dasLine(ramo: Ramo): string {
  const das = dasBreakdown(ramo)
  const parts = [`INSS ${formatPlain(das.inss)}`]
  if (das.icms) parts.push(`ICMS ${formatPlain(das.icms)}`)
  if (das.iss) parts.push(`ISS ${formatPlain(das.iss)}`)
  parts.push(`CBS/IBS ${formatPlain(das.cbsIbs)}`)
  return `DAS (guia mensal única) do MEI em 2027: ${parts.join(' + ')} = ${formatPlain(das.total)} por mês.`
}

function formatPlain(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export const SECTOR_GUIDES: Record<BusinessCategory, SectorGuide> = {
  alimentacao: {
    id: 'alimentacao',
    label: 'Alimentação / Lanchonete / Padaria',
    taxRamo: 'ambos',
    cnaes: [
      { code: '5611-2/03', name: 'Lanchonetes, casas de chá, de sucos e similares' },
      { code: '1091-1/02', name: 'Fabricação de produtos de padaria e confeitaria com predominância de revenda' },
      { code: '4721-1/02', name: 'Padaria e confeitaria com predominância de produção própria' },
    ],
    dasSummary: dasLine('ambos'),
    reformHighlights: [
      'Alimentos da cesta básica nacional entram na conversa da alíquota reduzida ou zerada de IBS/CBS. No MEI, o DAS continua fixo em 2027.',
      'Separe o que é revenda de mercadoria do que é refeição preparada: o CNAE muda ICMS, ISS e a nota.',
      'Guarde ficha técnica e custo de insumos. Oscilação de farinha, carne e embalagem come a margem rápido.',
    ],
    invoiceRules: [
      'Venda a consumidor pessoa física pode seguir a regra da DASN-Simei como documento, quando couber.',
      'Venda para empresa, escola, órgão público ou delivery com CNPJ pede nota fiscal.',
      'Se o delivery da plataforma exigir nota, emita no sistema da prefeitura ou na NFS-e.',
    ],
    margin: {
      gross: '30% a 45%',
      net: '8% a 15%',
      note: 'Referência de balcão para lanchonete e padaria de bairro, depois de insumos, gás e taxa de app.',
    },
    supplierQuery: 'distribuidora alimentos atacado padaria',
    managementTips: [
      'Conte o CMV da semana: estoque inicial + compras − estoque final.',
      'Não misture o Pix da loja com o Pix pessoal.',
      'Revise o cardápio quando o insumo subir mais de 8%.',
    ],
  },
  vestuario: {
    id: 'vestuario',
    label: 'Vestuário / Moda / Calçados',
    taxRamo: 'comercio',
    cnaes: [
      { code: '4781-4/00', name: 'Comércio varejista de artigos do vestuário e acessórios' },
      { code: '4782-2/01', name: 'Comércio varejista de calçados' },
    ],
    dasSummary: dasLine('comercio'),
    reformHighlights: [
      'Moda no MEI segue DAS fixo em 2027, com ICMS e R$ 1,00 de CBS/IBS.',
      'A reforma aperta o crédito de IBS/CBS para quem vende a empresa. Cliente CNPJ vai pedir nota e dados certos.',
      'Troca, crediário e marketplace mudam o caixa: o bruto entra quando o dinheiro cai, não quando a peça sai.',
    ],
    invoiceRules: [
      'Consumidor final pessoa física: guarde o comprovante e some no relatório do mês.',
      'Loja, empresa ou órgão público: emita nota fiscal.',
      'Venda em marketplace: confira se a plataforma já emitiu a nota ou se a obrigação ficou com você.',
    ],
    margin: {
      gross: '40% a 60%',
      net: '10% a 20%',
      note: 'Referência para varejo de moda com giro razoável. Peça parada mais de 90 dias pede promoção.',
    },
    supplierQuery: 'atacado roupas calcados distribuidora',
    managementTips: [
      'Marque o custo de cada peça na entrada do estoque.',
      'Some taxa de maquininha e frete antes de fechar o preço da vitrine.',
      'Separe uma reserva para a troca de coleção.',
    ],
  },
  beleza: {
    id: 'beleza',
    label: 'Beleza / Salão / Barbearia',
    taxRamo: 'servicos',
    cnaes: [
      { code: '9602-5/01', name: 'Cabeleireiros, manicure e pedicure' },
      { code: '9602-5/02', name: 'Atividades de estética e outros serviços de cuidados com a beleza' },
    ],
    dasSummary: dasLine('servicos'),
    reformHighlights: [
      'Serviço de beleza no MEI recolhe ISS e R$ 1,00 de CBS/IBS dentro do DAS fixo de 2027.',
      'Revenda de pomada, esmalte ou kit em paralelo pode puxar o CNAE para comércio e serviços.',
      'A nota de serviço ganha peso quando o cliente é empresa, como convênio ou evento corporativo.',
    ],
    invoiceRules: [
      'Cliente pessoa física: recibo e controle mensal já organizam o caixa.',
      'Cliente CNPJ: emita NFS-e.',
      'Pacote mensal e vale-presente entram no bruto do mês em que o dinheiro foi recebido.',
    ],
    margin: {
      gross: '50% a 70%',
      net: '15% a 25%',
      note: 'Referência para salão e barbearia com agenda cheia. Produto de revenda tem margem menor que o serviço.',
    },
    supplierQuery: 'distribuidora cosmeticos profissional salao',
    managementTips: [
      'Precifique o serviço pela hora da cadeira, não só pelo produto usado.',
      'Anote comissão ou ajuda de custo à parte do pró-labore.',
      'Revise o preço quando o aluguel ou a energia subirem.',
    ],
  },
  mercadinho: {
    id: 'mercadinho',
    label: 'Mercadinho / Mercearia / Varejo',
    taxRamo: 'comercio',
    cnaes: [
      { code: '4712-1/00', name: 'Minimercados, mercearias e armazéns' },
      { code: '4711-3/02', name: 'Comércio varejista de mercadorias em geral, com predominância de alimentos' },
    ],
    dasSummary: dasLine('comercio'),
    reformHighlights: [
      'Mercearia no MEI recolhe ICMS e R$ 1,00 de CBS/IBS no DAS fixo de 2027.',
      'Itens da cesta básica nacional entram no debate da alíquota reduzida de IBS/CBS. No MEI, o valor do DAS não muda por produto.',
      'O teto olha o faturamento bruto da loja, inclusive Pix, dinheiro e vale.',
    ],
    invoiceRules: [
      'Venda de balcão a pessoa física: registre no relatório mensal, mesmo sem nota.',
      'Venda para outra empresa, escola ou prefeitura: emita nota.',
      'Guarde cupom do atacado. Ele prova o custo e o estoque.',
    ],
    margin: {
      gross: '18% a 28%',
      net: '4% a 10%',
      note: 'Referência saudável para mercearia de bairro. Abaixo de 4% líquido, o caixa pessoal costuma cobrir a loja.',
    },
    supplierQuery: 'atacadista distribuidora mercearia alimentos',
    managementTips: [
      'Compare o preço do atacado pelo custo unitário, não pelo valor da caixa.',
      'Gôndola com produto vencendo pede promoção antes de virar prejuízo.',
      'Feche o caixa do dia e separe o DAS e o pró-labore.',
    ],
  },
  oficina: {
    id: 'oficina',
    label: 'Oficina / Consertos / Manutenção',
    taxRamo: 'ambos',
    cnaes: [
      { code: '4520-0/01', name: 'Manutenção e reparação mecânica de veículos automotores' },
      { code: '9529-1/99', name: 'Reparação e manutenção de outros objetos pessoais e domésticos' },
    ],
    dasSummary: dasLine('ambos'),
    reformHighlights: [
      'Oficina costuma misturar peça e mão de obra. No MEI misto, o DAS de 2027 soma ICMS, ISS e R$ 1,00 de CBS/IBS.',
      'Peça revendida e serviço prestado pedem controle separado no relatório mensal.',
      'Cliente empresa, frota ou seguradora quase sempre exige nota.',
    ],
    invoiceRules: [
      'Serviço a pessoa física: registre o bruto do mês.',
      'Peça vendida a CNPJ ou serviço para empresa: emita a nota correspondente.',
      'Orçamento aprovado só vira receita quando o pagamento entra.',
    ],
    margin: {
      gross: '35% a 50%',
      net: '10% a 18%',
      note: 'Referência para oficina de bairro. Peça com margem baixa precisa ser compensada pela mão de obra.',
    },
    supplierQuery: 'autopecas distribuidora atacado oficina',
    managementTips: [
      'Lance peça e serviço em linhas diferentes no Caixa.',
      'Não entregue o veículo antes de receber, salvo cliente antigo com combinado claro.',
      'Some o tempo parado do elevador no preço da hora.',
    ],
  },
  servicos: {
    id: 'servicos',
    label: 'Serviços Gerais / Prestador Autônomo',
    taxRamo: 'servicos',
    cnaes: [
      { code: '8219-9/99', name: 'Preparação de documentos e serviços especializados de apoio administrativo' },
      { code: '9609-2/99', name: 'Outras atividades de serviços pessoais' },
    ],
    dasSummary: dasLine('servicos'),
    reformHighlights: [
      'Prestador de serviço no MEI recolhe ISS e R$ 1,00 de CBS/IBS no DAS fixo de 2027.',
      'Sem MEI, o nanoempreendedor pessoa física tem teto de referência de R$ 55.000 em 2027.',
      'Contrato com empresa aumenta a chance de pedirem nota e retenção. Confira com o contador quando o cliente for CNPJ.',
    ],
    invoiceRules: [
      'Cliente pessoa física: recibo e relatório mensal.',
      'Cliente empresa ou órgão público: NFS-e.',
      'Sinal e parcela entram no mês do recebimento.',
    ],
    margin: {
      gross: '40% a 60%',
      net: '15% a 30%',
      note: 'Referência para prestador com pouca estrutura. Deslocamento e material precisam entrar no preço.',
    },
    supplierQuery: 'fornecedor material prestador servico atacado',
    managementTips: [
      'Cobre deslocamento e material à parte, ou embuta no preço com conta clara.',
      'Tenha um contrato simples com prazo, valor e forma de pagamento.',
      'Separe 30% do lucro para imposto, ferramenta e mês fraco.',
    ],
  },
  eletronicos: {
    id: 'eletronicos',
    label: 'Eletrônicos / Assistência de Celular',
    taxRamo: 'ambos',
    cnaes: [
      { code: '4752-1/00', name: 'Comércio varejista especializado de equipamentos de telefonia e comunicação' },
      { code: '9512-6/00', name: 'Reparação e manutenção de equipamentos de comunicação' },
    ],
    dasSummary: dasLine('ambos'),
    reformHighlights: [
      'Assistência que vende aparelho e faz conserto costuma ficar no MEI misto: ICMS, ISS e R$ 1,00 de CBS/IBS.',
      'Peça importada e aparelho usado pedem nota de entrada e cuidado com procedência.',
      'Garantia de 90 dias no serviço precisa estar no preço, não no improviso.',
    ],
    invoiceRules: [
      'Conserto para pessoa física: registre o bruto.',
      'Venda de aparelho ou peça para empresa: emita nota.',
      'Guarde o IMEI ou número de série quando houver aparelho.',
    ],
    margin: {
      gross: '20% a 35% na revenda; 40% a 60% no conserto',
      net: '8% a 16%',
      note: 'Referência para assistência de bairro. Aparelho novo gira com margem menor que a mão de obra.',
    },
    supplierQuery: 'distribuidora pecas celular atacado',
    managementTips: [
      'Separe no Caixa a venda do aparelho e o serviço de bancada.',
      'Cobre diagnóstico quando o cliente desistir do reparo.',
      'Não misture peça de cliente com estoque da loja.',
    ],
  },
  motorista: {
    id: 'motorista',
    label: 'Motorista de App / Entregador',
    taxRamo: 'servicos',
    cnaes: [
      { code: '4923-0/01', name: 'Serviço de táxi' },
      { code: '5320-2/02', name: 'Serviços de entrega rápida' },
      { code: '4930-2/02', name: 'Transporte rodoviário de carga municipal' },
    ],
    dasSummary: dasLine('servicos'),
    reformHighlights: [
      `Motorista de app, taxista e entregador pessoa física, sem MEI e sem empregado, podem seguir nanoempreendedor até ${LIMITS.nanoDriver.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })} de receita bruta em 2027.`,
      'O teto especial olha o bruto do aplicativo, não o líquido depois do combustível.',
      'Com MEI, vale o teto comum de R$ 110.000 e o DAS de serviço com ISS e R$ 1,00 de CBS/IBS.',
    ],
    invoiceRules: [
      'Corrida de pessoa física: o extrato semanal do app já ajuda o controle.',
      'Contrato com empresa ou entrega para CNPJ: confirme se pedem nota.',
      'Guarde o bruto, a taxa da plataforma e o combustível em linhas diferentes.',
    ],
    margin: {
      gross: 'o bruto do app não é lucro',
      net: '20% a 35% do bruto, depois de combustível e manutenção',
      note: 'Referência de bolso. Abaixo disso, a corrida pode estar pagando o carro, não o motorista.',
    },
    supplierQuery: 'posto combustivel oficina pneu atacado',
    managementTips: [
      'Anote o bruto da semana e o custo do tanque no mesmo dia.',
      'Separe uma reserva por quilômetro para pneu, óleo e revisão.',
      'Refaça o diagnóstico se o bruto anual se aproximar do teto.',
    ],
  },
}

export function sectorGuide(category: BusinessCategory | null): SectorGuide | null {
  return category ? SECTOR_GUIDES[category] : null
}

export function isBusinessCategory(value: unknown): value is BusinessCategory {
  return typeof value === 'string' && value in SECTOR_GUIDES
}
