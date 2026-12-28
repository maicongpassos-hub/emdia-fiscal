import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { checkoutUrlOrNull, LAUNCH_CONFIG } from './launchConfig.ts'
import { DIAGNOSIS_SHARE_URL, whatsappInviteUrl, WHATSAPP_INVITE_TEXT } from './share.ts'

describe('compartilhamento e lançamento', () => {
  it('monta o link do WhatsApp com o diagnóstico grátis', () => {
    const url = whatsappInviteUrl()
    assert.equal(url.startsWith('https://wa.me/?text='), true)
    assert.match(decodeURIComponent(url), /diagnóstico é grátis/)
    assert.match(WHATSAPP_INVITE_TEXT, new RegExp(DIAGNOSIS_SHARE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  })

  it('mantém o checkout vazio até o lançamento', () => {
    assert.equal(LAUNCH_CONFIG.founderCheckoutUrl, '')
    assert.equal(LAUNCH_CONFIG.proMonthlyCheckoutUrl, '')
    assert.equal(LAUNCH_CONFIG.proAnnualCheckoutUrl, '')
    assert.equal(LAUNCH_CONFIG.supportWhatsApp, '')
    assert.equal(checkoutUrlOrNull(''), null)
    assert.equal(checkoutUrlOrNull('https://checkout.example/pro'), 'https://checkout.example/pro')
  })
})
