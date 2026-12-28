import { useState } from 'react'
import { Link } from 'react-router-dom'
import { checkoutUrlOrNull, LAUNCH_CONFIG } from '../lib/launchConfig'

type PrelaunchKind = 'founder' | 'pro-monthly' | 'pro-annual' | null

export function PlanosPage() {
  const [prelaunch, setPrelaunch] = useState<PrelaunchKind>(null)

  function openCheckout(url: string, fallback: PrelaunchKind) {
    const checkout = checkoutUrlOrNull(url)
    if (checkout) {
      window.open(checkout, '_blank', 'noopener,noreferrer')
      return
    }
    setPrelaunch(fallback)
  }

  return (
    <>
      <header className="masthead">
        <p className="masthead-kicker">Planos do EmDia</p>
        <h1 className="page-title">O que é de graça e o que vem no Pro.</h1>
        <p className="lede">
          Nesta versão de teste, tudo continua aberto. Os preços abaixo são o combinado para depois do lançamento.
        </p>
        <p className="trial-badge">Versão de teste aberta — tudo liberado para avaliação</p>
      </header>

      <section className="plan-card">
        <p className="kicker">Para começar</p>
        <h2>Grátis</h2>
        <p className="money plan-price">R$ 0</p>
        <ul className="steps">
          <li>Diagnóstico 2027</li>
          <li>Régua do Teto (o limite do ano)</li>
          <li>Resumo do mês</li>
          <li>Base de perguntas 2027 com fontes oficiais .gov.br</li>
        </ul>
      </section>

      <section className="plan-card plan-pro">
        <p className="kicker">Para o dia a dia da loja</p>
        <h2>EmDia Pro</h2>
        <p className="money plan-price">R$ 19,90/mês</p>
        <p className="muted">ou R$ 179,00/ano, cerca de R$ 14,90/mês</p>
        <ul className="steps">
          <li>Caixa completo por dia, semana ou mês</li>
          <li>Relatório Mensal do MEI</li>
          <li>Guia de Pagamento em PDF</li>
          <li>Calculadora de Preço</li>
          <li>Simulador de Funcionários</li>
          <li>Consultor por Ramo com Comparador de Fornecedores</li>
        </ul>
        <div className="actions">
          <button className="btn btn-primary" type="button" onClick={() => openCheckout(LAUNCH_CONFIG.proMonthlyCheckoutUrl, 'pro-monthly')}>
            Quero o Pro mensal (R$ 19,90/mês)
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => openCheckout(LAUNCH_CONFIG.proAnnualCheckoutUrl, 'pro-annual')}>
            Quero o Pro anual (R$ 179,00/ano)
          </button>
        </div>
      </section>

      <section className="plan-card plan-founder">
        <p className="kicker">Lote de Fundador</p>
        <h2>100 primeiros comerciantes</h2>
        <p className="money plan-price">R$ 14,90/mês</p>
        <p className="muted">
          Preço de fundador para quem entrar na lista agora. Ainda não cobramos cartão.
        </p>
        <button
          className="btn btn-gold"
          type="button"
          onClick={() => openCheckout(LAUNCH_CONFIG.founderCheckoutUrl, 'founder')}
        >
          Quero entrar no Lote de Fundador (R$ 14,90/mês)
        </button>
        {prelaunch ? (
          <aside className="banner prelaunch-card" role="status">
            <strong>Pré-lançamento: tudo liberado de graça.</strong>
            <p>
              Nesta fase de teste aberto, o EmDia inteiro está liberado para avaliação. Nada é cobrado e nenhum cartão é pedido.
            </p>
            <p>
              {prelaunch === 'founder'
                ? 'Para garantir o preço de fundador de R$ 14,90/mês, fique de olho nesta tela. Quando o checkout abrir, o botão leva direto ao pagamento do Lote de Fundador.'
                : 'Quando o checkout do EmDia Pro abrir, este botão leva direto ao pagamento. Até lá, use o aplicativo à vontade.'}
            </p>
          </aside>
        ) : null}
      </section>

      <p className="muted">
        <Link to="/">Voltar ao início</Link>
        {' · '}
        <Link to="/ferramentas">Ir para Ferramentas</Link>
      </p>
    </>
  )
}
