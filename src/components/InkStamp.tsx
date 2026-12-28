export function InkStamp({ label = 'EM DIA' }: { label?: string }) {
  return (
    <span className="ink-stamp" aria-label={label}>
      {label}
    </span>
  )
}
