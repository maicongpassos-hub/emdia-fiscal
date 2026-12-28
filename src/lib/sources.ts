import type { OfficialSource } from './types.ts'

export const FAQ_VERIFIED_DATE = '27/12/2026'

export const OFFICIAL_SOURCES = {
  lc214: {
    label: 'LC 214/2025 — IBS, CBS e nanoempreendedor',
    organ: 'Planalto',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/Lcp214.htm',
  },
  lc238: {
    label: 'LC 238/2026 — teto do MEI e até 2 empregados',
    organ: 'Planalto',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm',
  },
  decreto13140: {
    label: 'Decreto nº 13.140/2026 — dispensa de CNPJ e nota do nano',
    organ: 'Planalto',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13140.htm',
  },
  lc123: {
    label: 'LC 123/2006 — Simples Nacional e MEI',
    organ: 'Planalto',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm',
  },
  dl9295: {
    label: 'Decreto-Lei nº 9.295/1946 — atribuições do contador CRC',
    organ: 'Planalto',
    url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del9295.htm',
  },
  secom2027: {
    label: 'Regras da Reforma Tributária a partir de 2027',
    organ: 'Governo Federal / SECOM',
    url: 'https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/11/reforma-tributaria-entenda-as-regras-que-passam-a-valer-a-partir-de-2027-3',
  },
  portalEmpreendedor: {
    label: 'Portal do Empreendedor',
    organ: 'Gov.br — Empresas & Negócios',
    url: 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
  },
  notaMei: {
    label: 'Nota fiscal e controle de faturamento do MEI',
    organ: 'Gov.br — Empresas & Negócios',
    url: 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/perguntas-frequentes/nota-fiscal-inscricao-estadual-e-ou-municipal',
  },
  nfse: {
    label: 'NFS-e e Simples Nacional no Emissor Nacional',
    organ: 'Portal Nacional da NFS-e',
    url: 'https://www.gov.br/nfse/pt-br/noticias/nfs-e-e-simples-nacional-obrigatoriedade-de-emissao-atraves-do-emissor-nacional',
  },
  simplesNacional: {
    label: 'Portal do Simples Nacional / PGMEI',
    organ: 'Receita Federal',
    url: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
  },
} as const satisfies Record<string, OfficialSource>

export const VERIFIED_SOURCE_URLS = new Set<string>(Object.values(OFFICIAL_SOURCES).map((source) => source.url))

export function isOfficialGovBrUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && (parsed.hostname === 'gov.br' || parsed.hostname.endsWith('.gov.br'))
  } catch {
    return false
  }
}
