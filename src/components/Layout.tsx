import { NavLink, Outlet } from 'react-router-dom'
import { AppMark, Wordmark } from './Brand'
import { LegalNote } from './LegalNote'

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
      <aside className="sidebar">
        <div className="brand-lockup">
          <AppMark className="brand-mark" />
          <div>
            <Wordmark />
            <p className="brand-sub">Gestão Fiscal</p>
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
        <p className="side-year">Ano de referência · 2027</p>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="brand-lockup compact">
            <AppMark className="brand-mark" />
            <Wordmark />
          </div>
          <span className="year-chip">2027</span>
        </header>
        <main className="page">
          <Outlet />
          <LegalNote compact />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Principal">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="bottom-link">
            <span className="nav-pill">
              <NavIcon name={item.icon} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function NavIcon({ name }: { name: (typeof NAV)[number]['icon'] }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'inicio') {
    return (
      <svg {...common}>
        <path d="M4 11.5 12 4l8 7.5" />
        <path d="M7 10.5V20h10v-9.5" />
      </svg>
    )
  }
  if (name === 'caixa') {
    return (
      <svg {...common}>
        <rect x="3" y="7" width="18" height="13" rx="3" />
        <path d="M3 11h18" />
        <path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" />
      </svg>
    )
  }
  if (name === 'agenda') {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="15" rx="3" />
        <path d="M8 3v4M16 3v4M4 10h16" />
      </svg>
    )
  }
  if (name === 'consultor') {
    return (
      <svg {...common}>
        <path d="M5 6.5A3.5 3.5 0 0 1 8.5 3h7A3.5 3.5 0 0 1 19 6.5v5A3.5 3.5 0 0 1 15.5 15H11l-4 4v-4H8.5A3.5 3.5 0 0 1 5 11.5v-5Z" />
        <path d="M9 8h6M9 11h4" />
      </svg>
    )
  }
  if (name === 'ferramentas') {
    return (
      <svg {...common}>
        <path d="M14.5 6.5 17 4l3 3-2.5 2.5" />
        <path d="M4 20l7.5-7.5" />
        <path d="M13 11l-2-2 6.5-6.5a2.1 2.1 0 0 1 3 3L14 12" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1.4.9-1.4 1.7V14" />
      <path d="M12 17h.01" />
    </svg>
  )
}
