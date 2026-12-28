# EmDia — Gestão Fiscal

Assistente pessoal de organização fiscal e de caixa para nanoempreendedores, MEIs e pequenos comerciantes brasileiros. O app funciona no celular como PWA, abre offline depois da primeira visita e guarda os dados no próprio aparelho (`localStorage` + backup automático em IndexedDB), sem backend e sem custo de servidor.

## O que o app faz

- Diagnóstico de enquadramento 2027 (nanoempreendedor, MEI ou Simples Nacional)
- Caixa por dia, semana ou mês: lançamento, totais e comparação de período
- Régua do teto anual, somando todo o faturamento bruto de 2027
- Relatório mensal de receitas brutas, com impressão, CSV e backup JSON
- Calculadora de preço de venda e taxa de maquininha
- Simulador de 1 ou 2 empregados no MEI 2027
- Agenda de tributos federais, estaduais e municipais, com passo a passo de onde e como pagar e carimbo **EM DIA**
- Consultor EmDia com guia fiscal 2027 por ramo, chat local, busca e comparador de fornecedores
- Tira-dúvidas da Reforma Tributária 2027
- Aviso legal: o EmDia não substitui contador com CRC
- Termos de Uso e Política de Privacidade (LGPD), com aceite na primeira visita
- Funciona offline depois da primeira visita, com aviso quando a internet cai
- Rascunho automático do Caixa e do Diagnóstico, e backup automático no aparelho

## Como rodar

```bash
npm install
npm run dev
```

```bash
npm test
npm run build
npm run preview
```

## GitHub Pages

O build usa `base: './'`, caminhos relativos e rotas em hash (`#/diagnostico?...`) para o app abrir em `https://maicongpassos-hub.github.io/emdia-fiscal/`. Um refresh em `/diagnostico?...` cai no `404.html` e volta para a rota em hash, com a query do diagnóstico preservada.

No repositório público, ative **Settings → Pages → Source: GitHub Actions**. O workflow `.github/workflows/deploy-pages.yml` publica a pasta `dist/` a cada push em `main`.

## Identidade

Papel `#F7F2E7`, marfim `#FCF9F2`, verde `#0D6E49` / `#08472F`, ouro `#E6A800` / `#F5B700` e tinta `#141715`. Tipografia Bricolage Grotesque, DM Sans e IBM Plex Mono. Sem vermelho e sem laranja.
