import { useState } from 'react'
import { Link } from 'react-router-dom'

export function PlanosPage() {
  const [founderNote, setFounderNote] = useState(false)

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
      </section>

      <section className="plan-card plan-founder">
        <p className="kicker">Lote de Fundador</p>
        <h2>100 primeiros comerciantes</h2>
        <p className="money plan-price">R$ 14,90/mês</p>
        <p className="muted">
          Preço de fundador para quem entrar na lista agora. Ainda não cobramos cartão.
        </p>
        <button className="btn btn-gold" type="button" onClick={() => setFounderNote(true)}>
          Quero entrar no Lote de Fundador
        </button>
        {founderNote ? (
          <p className="banner" role="status">
            Pré-lançamento: anotamos o seu interesse. Nesta fase de teste nada é cobrado e nenhum cartão é pedido.
            Quando o Lote de Fundador abrir, avisamos por aqui.
          </p>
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
