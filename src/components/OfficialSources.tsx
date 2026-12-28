import type { OfficialSource } from '../lib/types'

export function OfficialSources({ sources }: { sources: OfficialSource[] }) {
  if (sources.length === 0) return null
  return (
    <aside className="fontes-oficiais" aria-label="Fontes oficiais">
      <p className="fontes-kicker">Fontes oficiais</p>
      <ul>
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              <span className="fonte-label">
                {source.label}
                <span className="fonte-arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
              <span className="fonte-organ">{source.organ}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
