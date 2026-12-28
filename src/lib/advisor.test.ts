import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createAdvisor, localAdvisor } from './advisor.ts'
import { buildExampleStore } from './example.ts'
import { SECTOR_GUIDES } from './sectors.ts'
import { bestSupplierId, supplierSearchLinks } from './suppliers.ts'
import { emptyStore } from './storage.ts'

describe('guia por ramo', () => {
  it('monta o DAS de mercearia com ICMS e CBS/IBS', () => {
    assert.match(SECTOR_GUIDES.mercadinho.dasSummary, /ICMS/)
    assert.match(SECTOR_GUIDES.mercadinho.dasSummary, /CBS\/IBS/)
    assert.doesNotMatch(SECTOR_GUIDES.mercadinho.dasSummary, /ISS/)
  })

  it('lembra o teto especial do motorista nano', () => {
    assert.match(SECTOR_GUIDES.motorista.reformHighlights.join(' '), /220/)
  })
})

describe('fornecedores', () => {
  it('destaca o melhor custo-benefício', () => {
    const store = buildExampleStore()
    assert.equal(bestSupplierId(store.suppliers), 'forn-1')
    assert.equal(
      bestSupplierId([
        ...store.suppliers,
        {
          id: 'forn-caro',
          name: 'Teste Atacado',
          contact: '',
          unitPrice: 6.2,
          minOrder: 100,
          deliveryDays: 3,
          notes: '',
        },
      ]),
      'forn-1',
    )
  })

  it('monta links de busca com cidade e produto', () => {
    const links = supplierSearchLinks('Campinas/SP', 'arroz')
    assert.match(links.maps, /Campinas/)
    assert.match(links.google, /arroz/)
    assert.match(links.sebrae, /sebrae/)
  })
})

describe('consultor local', () => {
  it('usa o caixa real ao falar de lucro', () => {
    const reply = localAdvisor.reply('Como melhorar meu lucro', { store: buildExampleStore() })
    assert.match(reply.text, /48\.000,00/)
    assert.match(reply.steps.join(' '), /4% a 10%/)
  })

  it('ensina markup e margem e aponta a calculadora', () => {
    const reply = localAdvisor.reply('Me ensine a precificar um produto', { store: emptyStore() })
    assert.match(reply.text, /Markup/)
    assert.equal(reply.actions[0]?.to, '/ferramentas')
  })

  it('fica no motor local enquanto não houver chave de API', () => {
    assert.equal(createAdvisor().id, 'local')
    assert.equal(createAdvisor({ apiKey: 'depois' }).id, 'llm')
  })

  it('cita fonte oficial nas respostas de imposto, teto e CRC', () => {
    const store = buildExampleStore()
    const tax = localAdvisor.reply('Impostos 2027 do meu ramo', { store })
    const teto = localAdvisor.reply('Qual o teto do MEI em 2027?', { store })
    const crc = localAdvisor.reply('Quando eu preciso de contador CRC?', { store })
    for (const reply of [tax, teto, crc]) {
      assert.ok((reply.sources?.length ?? 0) >= 1)
      assert.ok(reply.sources?.every((source) => source.url.startsWith('https://') && source.url.includes('.gov.br')))
    }
    assert.match(crc.sources?.map((source) => source.url).join(' ') ?? '', /del9295/)
  })
})
