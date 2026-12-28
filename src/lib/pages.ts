export const APP_ROUTE_SEGMENTS = [
  'diagnostico',
  'caixa',
  'termometro',
  'calendario',
  'ferramentas',
  'consultor',
  'duvidas',
  'planos',
] as const

export type PagesLocation = {
  pathname: string
  search: string
  hash: string
}

function isAppRouteSegment(value: string): boolean {
  return (APP_ROUTE_SEGMENTS as readonly string[]).includes(value)
}

export function appRootPath(pathname: string): string {
  const withoutHtml = pathname.replace(/\/(?:index|404)\.html$/i, '')
  const trimmed = withoutHtml.replace(/\/+$/, '') || '/'
  const parts = trimmed.split('/').filter(Boolean)
  if (parts.length > 0 && isAppRouteSegment(parts[parts.length - 1] ?? '')) {
    parts.pop()
  }
  return parts.length === 0 ? '/' : `/${parts.join('/')}/`
}

export function pagesFallbackTarget(location: PagesLocation): string | null {
  const params = new URLSearchParams(
    location.search.startsWith('?') ? location.search.slice(1) : location.search,
  )
  const fallback = params.get('p')
  const root = appRootPath(location.pathname)
  const hasHashRoute = location.hash.startsWith('#/')

  if (fallback && fallback.startsWith('/')) {
    params.delete('p')
    const query = params.toString()
    return `${root}#${fallback}${query ? `?${query}` : ''}`
  }

  const trimmed = location.pathname.replace(/\/+$/, '')
  const last = trimmed.split('/').filter(Boolean).at(-1)
  if (last && isAppRouteSegment(last) && !hasHashRoute) {
    const search = location.search === '' || location.search.startsWith('?') ? location.search : `?${location.search}`
    return `${root}#/${last}${search}`
  }

  return null
}

export function diagnosisShareUrl(
  query: string,
  locationLike: { origin: string; pathname: string },
): string {
  return `${locationLike.origin}${appRootPath(locationLike.pathname)}#/diagnostico?${query}`
}
