# EmDia — Gestão Fiscal

Assistente pessoal de organização fiscal e de caixa para nanoempreendedores, MEIs e pequenos comerciantes brasileiros. O app funciona no celular como PWA e guarda os dados no próprio aparelho (`localStorage`), sem backend e sem custo de servidor.

## O que o app faz

- Diagnóstico de enquadramento 2027 (nanoempreendedor, MEI ou Simples Nacional)
- Caixa completo: entradas, despesas, lucro líquido e sugestão de reserva / pró-labore
- Termômetro do teto anual, olhando só o faturamento bruto
- Relatório mensal de receitas brutas, com impressão, CSV e backup JSON
- Calculadora de preço de venda e taxa de maquininha
- Simulador de 1 ou 2 empregados no MEI 2027
- Agenda de obrigações com carimbo **EM DIA**
- Consultor EmDia com guia fiscal 2027 por ramo, chat local, busca e comparador de fornecedores
- Tira-dúvidas da Reforma Tributária 2027
- Aviso legal: o EmDia não substitui contador com CRC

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

Canvas `#F4F6F3`, verde `#0A5C3B` / `#0E7C52` / `#18A96B`, ouro `#F5B700` e texto `#0F1A15`. Sem vermelho e sem laranja.
