import { NavLink, Outlet } from 'react-router-dom'
import { AppMark, Wordmark } from './Brand'
import { ConsentBanner } from './ConsentBanner'
import { LegalNote } from './LegalNote'
import { OfflineBanner } from './OfflineBanner'

const NAV = [
  { to: '/', label: 'Início', icon: 'inicio' },
  { to: '/caixa', label: 'Caixa', icon: 'caixa' },
  { to: '/calendario', label: 'Agenda', icon: 'agenda' },
  { to: '/ferramentas', label: 'Ferramentas', icon: 'ferramentas' },
  { to: '/consultor', label: 'Consultor', icon: 'consultor' },
] as const

export function Layout() {
  return (
    <div className="shell">
      <div className="paper-grain" aria-hidden="true" />
      <aside className="sidebar">
        <div className="brand-lockup">
          <AppMark className="brand-mark" />
          <div>
            <Wordmark />
            <p className="brand-sub">Revista de ofício</p>
          </div>
        </div>
        <nav className="side-nav" aria-label="Principal">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className="side-link">
              <NavIcon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="side-year">Edição 2027 · Gestão fiscal</p>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="brand-lockup compact">
            <AppMark className="brand-mark" />
            <Wordmark />
          </div>
          <span className="year-chip">Edição 2027</span>
        </header>
        <main className="page">
          <OfflineBanner />
          <ConsentBanner />
          <Outlet />
          <LegalNote compact />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Principal">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="bottom-link">
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function NavIcon({ name }: { name: (typeof NAV)[number]['icon'] }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.55,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'inicio') {
    return (
      <svg {...common}>
        <path d="M5 5.5h11.5A2.5 2.5 0 0 1 19 8v11.2H7.2A2.2 2.2 0 0 1 5 17V5.5Z" />
        <path d="M5 5.5A2 2 0 0 1 7 3.5h10" />
        <path d="M8.2 9h7.2M8.2 12.2h5.4" />
      </svg>
    )
  }
  if (name === 'caixa') {
    return (
      <svg {...common}>
        <path d="M6 4.5h12v15H6z" />
        <path d="M6 8h12M9 4.5v15" />
        <path d="M12.2 11.2h3.4M12.2 14.2h3.4" />
      </svg>
    )
  }
  if (name === 'agenda') {
    return (
      <svg {...common}>
        <path d="M4.5 8.5h15v10.2h-15z" />
        <path d="M8 6.2v3.2M16 6.2v3.2M4.5 12h15" />
        <path d="M7.2 15.2h2.2M11 15.2h2.2M14.8 15.2h2.2" />
      </svg>
    )
  }
  if (name === 'ferramentas') {
    return (
      <svg {...common}>
        <path d="M14.8 5.2 18.6 9l-2.2 2.2-3.8-3.8 2.2-2.2Z" />
        <path d="M12.4 9.6 5.2 16.8 7.2 18.8 14.4 11.6" />
        <path d="M4.8 19.2h4.4" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="7.2" />
      <path d="M12 6.4v2.1M12 15.5v2.1M6.4 12h2.1M15.5 12h2.1" />
      <path d="m12 12 3.1-3.4" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}
