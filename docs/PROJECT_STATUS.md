# Estado do projeto

24/12/2026 · Fase 05 concluída · [AOTP-004 na Cloudflare](https://all-over-the-place.erikeibers.workers.dev/) com AOTP-003 · prévia AOTP-002 no [GitHub Pages](https://erikeibers.github.io/all-over-the-place/), versão 1.0 ainda não lançada.

## Publicação da AOTP-004 · 24/12/2026

Primeira publicação manual autorizada no Workers Free, conforme [ADR-009](adr/README.md). Versão c0263b13-e2e8-4278-856b-01f13437c836 ativa para 100% do tráfego. Build local sobre fd50373 com as alterações de AOTP-003 e AOTP-004 antes do commit de sincronização com o GitHub. Worker SHA-256 08F63DC18218A1D35BD54B71801A3E29731AC6713D9F095C8FD5217FADFA34C9. Cliente index-DYom99p8.js. O deploy não alterou o Pages. O campo Website do GitHub e o README apontam para a Cloudflare.

Simulação aprovada com AI e OUTFIT_LIMIT. HTTPS inicialmente falhou e depois retornou 200 sem republicação. Chromium em 390 px confirmou a versão esperada, consulta a São Paulo, qualidade do ar, 24 horários e sete dias. GET /api/advice retornou 405 conforme esperado. POST retornou 200 via binding real com cinco sugestões e justificativa em português. Sem coleta de métricas históricas ou logs remotos. [Recuperação e operação](../README.md).

## AOTP-004 · vestuário

- RF07 — cartão bilíngue com texto, ícones e origem da sugestão. Verificados frio, calor, vento, neve, chuva provável e UV. Consulta real no build estático do Pages em 1320 e 320 px, sem chamada de IA.
- RNF04 e RNF06 — validados esquema, limite de 1024 bytes, origem, dados extras, resposta inválida, tempo excedido, 429 e 503. Sem localização ou histórico no corpo da inferência. Regras locais disponíveis desde a primeira renderização.
- RNF05 — Workers Free confirmado pelo titular. Duas consultas com o handler local, adaptador REST real da Cloudflare e limitador simulado. Llama 3.3 70B Instruct FP8 Fast retornou HTTP 200 e peças válidas nos dois idiomas. Em português, sensação de 27 °C e tempo seco, 159 tokens de entrada e 36 de saída em 2550 ms. Em inglês, 17 °C e 80% de chance de chuva, 161 e 34 em 1240 ms. Estimativa de 11,61 e 11,26 neurônios pelas [tarifas](https://developers.cloudflare.com/workers-ai/platform/pricing/) de 26668 e 204805 neurônios por milhão de tokens de entrada e saída. Sem leitura do painel de cobrança.
- Aprovados npm run check (36 Vitest e 33 Playwright nos três navegadores), build:pages e build:ai. Corrigida a exportação numérica que impedia o runtime local de iniciar. Sem nova dependência do projeto. Sem migração de dados. Não executados leitor de tela manual e CI remota. Validação pública registrada acima. Ver [arquitetura](ARCHITECTURE.md) e ADR-004, ADR-005 e ADR-008.

## AOTP-003 · cenários dinâmicos

- RF12 — consulta real a São Paulo em Chromium com cenário diurno e poucas nuvens. Simulações verificaram transição entre amanhecer e dia, entardecer, noite, troca de cidade, tema independente e retorno à entrada. Testes unitários cobrem ausência de horários solares e mudanças de vento.
- RF13 — SVG e CSS para cenário, Canvas 2D para chuva, neve e estrelas. Revisão visual local em 320, 390, 768, 1024, 1280 e 1440 px. Capturas em test-results durante o Playwright, sem comparação automática com imagens de referência.
- RNF12 — corrigida a prioridade da regra CSS que mantinha o sol animado no primeiro teste de movimento reduzido. Verificadas pausa e retomada, alteração da preferência durante a consulta e visibilidade de aba simulada.
- Aprovados npm run check e npm run build:pages com 23 testes Vitest e 30 Playwright em Chromium, Firefox e WebKit. Sem falhas pendentes. Sem dependências novas. Não executados nesta etapa — leitor de tela manual, medição em dispositivos físicos, CI remota e deploy.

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

Sem bloqueio conhecido. Após autorização, executar [AOTP-005](BACKLOG.md) com $implementar, fase 06 do [roadmap](ROADMAP.md). Revalidar planos gratuitos, licença de portfólio, atribuições e modelo antes da ativação externa. Não publicar sem autorização.
