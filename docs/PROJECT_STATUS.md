# Estado do projeto

24/12/2026 · Fase 03 concluída · prévia AOTP-002 no [GitHub Pages](https://erikeibers.github.io/all-over-the-place/), versão 1.0 ainda não lançada.

## AOTP-002 · dashboard e histórico local

- RF04–06 — consulta real da cidade de São Paulo pelo build local do Pages. Geocodificação, previsão e qualidade do ar retornaram HTTP 200. Verificados 24 horários, sete dias, horários solares e indicadores. Falha 503 simulada no ar preservou a previsão. US AQI e probabilidade diária máxima são as escalas escolhidas.
- RF14, RF19 e RNF10 — testes com troca de cidades, limite de dez, deduplicação, recarga, recuperação de registros válidos, descarte de entradas inválidas, remoção individual, limpeza de dados próprios e memória com armazenamento bloqueado.
- Aprovados npm run check e npm run build:pages. Oito testes Vitest e 18 Playwright em Chromium, Firefox e WebKit. Revisão visual em 1320 e 320 px. Axe no dashboard e testes de largura em 1440, 768 e 320 px. Corrigidos o seletor ambíguo do teste de busca vazia e o posicionamento dos rótulos acessíveis da previsão.
- Sem bloqueios conhecidos. Publicação autorizada em 24/12/2026. Consulte o [histórico de deployments](https://github.com/erikeibers/all-over-the-place/deployments/github-pages) e o [fluxo de verificação](https://github.com/erikeibers/all-over-the-place/actions/workflows/check.yml). Revisão anterior c8c0ff4. Sem migração de dados. Leitor de tela manual não executado. Sem mudanças de dependências.

## AOTP-001 · pesquisa e condições atuais

- AC01 e AC02 — em Chromium com 320 px, a Open-Meteo retornou cinco localidades para Paris. Seleção da cidade francesa retornou HTTP 200 com temperatura, sensação, condição e relógio no fuso de destino. Testes E2E isolados conferiram a escolha de Paris no Texas e temperatura zero.
- AC03 e AC04 — testes de termo curto, busca vazia, coordenadas inválidas e HTTP 503 seguido de nova tentativa bem-sucedida.
- AC05 e AC06 — teclado, Escape, foco, seleção, troca de tema e idioma sem perder cidade. A primeira execução do axe encontrou divergência no nome acessível do idioma. Rótulo corrigido e suíte repetida sem violações detectadas nas telas testadas.
- AC07 — revisão visual da entrada em 1280 e 320 px e do cartão em 320 px. Automação em 320, 768 e 1440 px.
- npm run check aprovado no Windows com Node 24.21.0. Formatação, lint, tipos, build, 3 testes Vitest e 12 Playwright em Chromium, Firefox e WebKit. A prévia manual foi encerrada após conflito de porta de execução do Vite. Sem falhas pendentes.
- Não executados nesta entrega — leitor de tela manual e auditoria completa de desempenho da versão final. Sem persistência ou IA. Publicação manual autorizada em 24/12/2026. Acompanhar [execuções e revisões](https://github.com/erikeibers/all-over-the-place/actions/workflows/check.yml) e validar a consulta pública. Sem migração de dados.

## Histórico · fase 00

## Decisão e entrega

Opção A aprovada. Repositório público em [erikeibers/all-over-the-place](https://github.com/erikeibers/all-over-the-place), branch main, base React/Vite, Tailwind, Worker local, testes, CI declarada e documentação. Tela provisória. Não há dados simulados, consultas meteorológicas ou IA em produção. [Decisões ADR-001 a ADR-007](adr/README.md). O plugin Cloudflare segue a linha 1 para ler wrangler.jsonc e o TypeScript segue 6.0 por compatibilidade com typescript-eslint.

## Evidência local

- Aprovado no Windows com Node 24.21.0 e npm 11.19.0 — npm run check, incluindo Prettier, ESLint, tipos, Vitest (1), build do cliente e Worker, Playwright (6). Chromium, Firefox e WebKit validaram a página provisória em 320, 768 e 1440 px e a resposta 404 JSON da API desconhecida. Axe sem violações detectadas na tela inicial em desktop. Isso não certifica conformidade WCAG do produto.
- Git check-ignore confirmou .env, variantes privadas, .dev.vars, dependências e saídas locais. O repositório exigiu exceção safe.directory específica para o caminho no Git do usuário porque a conta isolada criou .git.
- Corrigidos durante a preparação — incompatibilidades de TypeScript, plugin Cloudflare e tipos DOM nos testes. Sem falhas pendentes na suíte local.
- O primeiro push autorizado do código aciona a [verificação remota](https://github.com/erikeibers/all-over-the-place/actions). Não aplicáveis nesta fase — Lighthouse da interface final, serviços externos, cotas reais de IA, deploy e validação da versão funcional.

## Próxima ação

Sem bloqueio conhecido. Após autorização, executar [AOTP-003](BACKLOG.md) com $implementar, fase 04 do [roadmap](ROADMAP.md). Revalidar planos gratuitos, licença de portfólio, atribuições e modelo antes da ativação externa. Não publicar sem autorização.
