import { useId } from 'react'

type BrandProps = {
  className?: string
  title?: string
}

export function Wordmark({ className, title = 'EmDia' }: BrandProps) {
  return (
    <span className={className ? `wordmark ${className}` : 'wordmark'} aria-label={title}>
      EmDia
    </span>
  )
}

export function Monogram({ className, title = 'Selo ED EmDia' }: BrandProps) {
  const arcId = `seal-arc-${useId().replace(/:/g, '')}`
  return (
    <svg className={className} viewBox="0 0 128 128" role="img" aria-label={title}>
      <title>{title}</title>
      <rect x="6" y="6" width="116" height="116" rx="8" fill="#FCF9F2" stroke="#0D6E49" strokeWidth="2" />
      <MonogramMark x={22} y={28} />
      <defs>
        <path id={arcId} d="M26 90 A40 40 0 0 0 102 90" />
      </defs>
      <text fill="#08472F" fontFamily="'IBM Plex Mono', monospace" fontSize="6.2" fontWeight="500" letterSpacing="0.8">
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          EM DIA · OFÍCIO 2027
        </textPath>
      </text>
    </svg>
  )
}

export function AppMark({ className, title = 'EmDia' }: BrandProps) {
  return (
    <svg className={className} viewBox="0 0 128 128" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width="128" height="128" rx="8" fill="#0D6E49" />
      <MonogramMark x={24} y={34} ink="#FCF9F2" gold="#F5B700" hole="#0D6E49" />
    </svg>
  )
}

function MonogramMark({
  x,
  y,
  ink = '#0D6E49',
  gold = '#F5B700',
  hole = '#FCF9F2',
}: {
  x: number
  y: number
  ink?: string
  gold?: string
  hole?: string
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="4" y="16" width="11" height="46" rx="1" fill={ink} />
      <rect x="4" y="16" width="34" height="10" rx="1" fill={ink} />
      <rect x="4" y="34" width="26" height="9" rx="1" fill={ink} />
      <rect x="4" y="52" width="36" height="10" rx="1" fill={ink} />
      <path d="M34 21c8 0 13-5 17-13l11-5-6 14c-4 5-10 8-17 8h-5v-4Z" fill={ink} />
      <path d="M46 4.5 62 0l-5.5 15.5L46 4.5Z" fill={ink} />
      <path
        d="M44 16h14c16 0 26 9.5 26 23s-10 23-26 23H44V16Zm12 10v26h3.5c8.2 0 13.5-4.6 13.5-13s-5.3-13-13.5-13H56Z"
        fill={ink}
      />
      <path d="M58 30.5h2.2c4.4 0 7.2 2.4 7.2 8.5s-2.8 8.5-7.2 8.5H58v-17Z" fill={gold} />
      <path d="M56 26h3.5c8.2 0 13.5 4.6 13.5 13s-5.3 13-13.5 13H56V26Zm2 4.5v17h2.2c4.4 0 7.2-2.4 7.2-8.5s-2.8-8.5-7.2-8.5H58Z" fill={hole} />
    </g>
  )
}
