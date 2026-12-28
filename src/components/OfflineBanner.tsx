import { useEffect, useState } from 'react'

export function OfflineBanner() {
  const [offline, setOffline] = useState(() => (typeof navigator === 'undefined' ? false : !navigator.onLine))
  const [backOnline, setBackOnline] = useState(false)

  useEffect(() => {
    function goOffline() {
      setOffline(true)
      setBackOnline(false)
    }
    function goOnline() {
      setOffline(false)
      setBackOnline(true)
    }
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  useEffect(() => {
    if (!backOnline) return
    const timer = window.setTimeout(() => setBackOnline(false), 3200)
    return () => window.clearTimeout(timer)
  }, [backOnline])

  if (offline) {
    return (
      <p className="status-banner status-offline" role="status">
        Sem internet agora — seus lançamentos continuam salvos com segurança neste aparelho
      </p>
    )
  }

  if (backOnline) {
    return (
      <p className="status-banner status-online" role="status">
        Internet de volta. Seus dados continuam neste aparelho.
      </p>
    )
  }

  return null
}
