import type { Supplier } from './types.ts'

export const MAX_SUPPLIERS = 8

export type SupplierLinks = {
  maps: string
  google: string
  sebrae: string
}

export function supplierSearchLinks(city: string, query: string): SupplierLinks {
  const place = city.trim() || 'Brasil'
  const term = query.trim() || 'atacadista distribuidora'
  const mapsQuery = `${term} ${place}`
  const googleQuery = `fornecedores CNPJ atacado ${term} ${place}`
  const sebraeQuery = `site:sebrae.com.br fornecedor ${term} ${place}`
  return {
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`,
    google: `https://www.google.com/search?q=${encodeURIComponent(googleQuery)}`,
    sebrae: `https://www.google.com/search?q=${encodeURIComponent(sebraeQuery)}`,
  }
}

export function bestSupplierId(suppliers: Supplier[]): string | null {
  if (suppliers.length === 0) return null
  return suppliers
    .slice()
    .sort(
      (a, b) =>
        a.unitPrice - b.unitPrice ||
        a.minOrder - b.minOrder ||
        a.deliveryDays - b.deliveryDays ||
        a.name.localeCompare(b.name, 'pt-BR'),
    )[0].id
}
