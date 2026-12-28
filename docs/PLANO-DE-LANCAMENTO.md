# EmDia — Plano de Lançamento e Divulgação em Massa (100% Gratuito)

*App ao vivo:* https://maicongpassos-hub.github.io/emdia-fiscal/
*Diagnóstico gratuito (isca viral):* https://maicongpassos-hub.github.io/emdia-fiscal/#/diagnostico

## 1. Estratégia Central (Zero Investimento em Anúncios)
Entregar primeiro o **Diagnóstico 2027 gratuito** (2 minutos, sem login, com links oficiais `.gov.br`). Quando o comerciante vê o próprio enquadramento e o passo a passo anti-golpe para pagar o DAS, a confiança já está criada para apresentar o **Lote de Fundador (100 primeiros a R$ 14,90/mês)**.

## 2. Cronograma de 14 Dias
- **Dias 1 a 3 — Validação local (10 comerciantes):** enviar no WhatsApp ou mostrar no balcão para donos de lanchonete, salão, barbearia, mercadinho e oficina da região; coletar feedback real e primeiros depoimentos.
- **Dias 4 a 6 — Ativação das 2 contas gratuitas:** criar conta gratuita no [Supabase](https://supabase.com/) (login + backup na nuvem) e conta gratuita sem mensalidade (Kiwify, Mercado Pago ou Asaas) para gerar o link de checkout do Lote de Fundador (R$ 14,90/mês) e Pro (R$ 19,90/mês / R$ 179/ano).
- **Dias 7 a 10 — Onda de 5 vídeos curtos (Reels, TikTok, Shorts e Status do WhatsApp):** vídeos de 30–45 segundos gravando a tela do celular usando o EmDia sobre: (1) novo teto MEI R$ 110 mil, (2) Nanoempreendedor R$ 55 mil, (3) alerta anti-golpe CNPJ oficial do DAS, (4) calculadora de preço com maquininha, (5) teto de R$ 220 mil para motoristas de app e entregadores.
- **Dias 11 a 14 — Abertura do Lote de Fundador + Parceria com Contadores CRC:** oferecer a condição de fundador para quem testou e abordar 5 contadores locais trocando indicações (o EmDia indica clientes que estouram o teto do MEI; o contador indica o EmDia para MEIs pequenos).

## 3. Mensagens Prontas

### WhatsApp para comerciantes
> Oi, tudo bem? Montei uma ferramenta gratuita feita para comerciantes e MEIs chamada EmDia, já atualizada com as regras novas de 2027 (novo teto do MEI de R$ 110 mil, regra do Nanoempreendedor de R$ 55 mil e o que entra no DAS).
> Em 2 minutos você descobre em qual faixa seu comércio se encaixa e ainda vê o passo a passo oficial de onde pagar cada guia sem cair em golpe. Tudo com link direto da Receita Federal e do Planalto.
> Se quiser testar grátis no celular, o link é este: https://maicongpassos-hub.github.io/emdia-fiscal/

### Parceria com contadores CRC
> Olá! Sou criador do EmDia (https://maicongpassos-hub.github.io/emdia-fiscal/), um aplicativo educativo de organização fiscal para Nanoempreendedores e MEIs. Deixamos claro em todas as telas que não substituímos contador com CRC — quando o cliente passa do teto ou precisa migrar para o Simples Nacional, orientamos procurar um contador habilitado. Estou montando uma rede de contadores parceiros para indicar esses clientes em crescimento. Faz sentido conversarmos 10 minutos?

## 4. Próximos Passos Técnicos para Cobrar Assinaturas (Custo Zero)
1. Criar projeto gratuito no **Supabase** e informar URL + `anon key` para ativar login e sincronização na nuvem.
2. Criar produto de assinatura sem mensalidade fixa na **Kiwify, Mercado Pago ou Asaas** (Lote de Fundador R$ 14,90/mês, Pro Mensal R$ 19,90/mês, Pro Anual R$ 179/ano) e informar os links para conectar em `src/lib/launchConfig.ts`.
