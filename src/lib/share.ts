export const PUBLIC_APP_URL = 'https://maicongpassos-hub.github.io/emdia-fiscal/'
export const DIAGNOSIS_SHARE_URL = 'https://maicongpassos-hub.github.io/emdia-fiscal/#/diagnostico'

export const WHATSAPP_INVITE_TEXT =
  'Oi! Estou usando o EmDia para entender a Reforma Tributária 2027. O diagnóstico é grátis e leva uns 2 minutos: diz se você é Nanoempreendedor, MEI ou Simples Nacional. Faz o seu aqui: ' +
  DIAGNOSIS_SHARE_URL

export function whatsappInviteUrl(text = WHATSAPP_INVITE_TEXT): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
