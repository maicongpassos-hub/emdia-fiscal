import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { appRootPath, diagnosisShareUrl, pagesFallbackTarget } from './pages.ts'

describe('GitHub Pages routing', () => {
  it('keeps the project subpath as the app root', () => {
    assert.equal(appRootPath('/emdia-fiscal/'), '/emdia-fiscal/')
    assert.equal(appRootPath('/emdia-fiscal/diagnostico'), '/emdia-fiscal/')
    assert.equal(appRootPath('/emdia-fiscal/planos'), '/emdia-fiscal/')
    assert.equal(appRootPath('/diagnostico'), '/')
  })

  it('turns a refreshed /diagnostico path into a hash route with the query', () => {
    assert.equal(
      pagesFallbackTarget({
        pathname: '/emdia-fiscal/diagnostico',
        search: '?fat=48000&mei=1&app=0&emp=0&ramo=comercio',
        hash: '',
      }),
      '/emdia-fiscal/#/diagnostico?fat=48000&mei=1&app=0&emp=0&ramo=comercio',
    )
  })

  it('accepts the query-param fallback used by static hosts', () => {
    assert.equal(
      pagesFallbackTarget({
        pathname: '/emdia-fiscal/',
        search: '?p=/diagnostico&fat=36000&mei=0&app=0&emp=0&ramo=servicos',
        hash: '',
      }),
      '/emdia-fiscal/#/diagnostico?fat=36000&mei=0&app=0&emp=0&ramo=servicos',
    )
  })

  it('leaves an already hashed route alone', () => {
    assert.equal(
      pagesFallbackTarget({
        pathname: '/emdia-fiscal/',
        search: '',
        hash: '#/diagnostico?fat=48000',
      }),
      null,
    )
  })

  it('builds a shareable diagnosis link under the GitHub Pages subpath', () => {
    assert.equal(
      diagnosisShareUrl('fat=48000&mei=1&app=0&emp=0&ramo=comercio', {
        origin: 'https://maicongpassos-hub.github.io',
        pathname: '/emdia-fiscal/',
      }),
      'https://maicongpassos-hub.github.io/emdia-fiscal/#/diagnostico?fat=48000&mei=1&app=0&emp=0&ramo=comercio',
    )
  })
})
