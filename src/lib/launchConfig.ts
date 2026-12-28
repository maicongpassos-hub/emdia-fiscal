export const LAUNCH_CONFIG = {
  founderCheckoutUrl: '',
  proMonthlyCheckoutUrl: '',
  proAnnualCheckoutUrl: '',
  supportWhatsApp: '',
} as const

export function checkoutUrlOrNull(url: string): string | null {
  const trimmed = url.trim()
  return trimmed.startsWith('https://') ? trimmed : null
}
