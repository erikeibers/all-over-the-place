# Estado do projeto

25/12/2026 · Fase 09 concluída localmente · AOTP-007 e AOTP-008 ainda não publicadas · [Aplicação na Cloudflare](https://all-over-the-place.erikeibers.workers.dev/) · prévia AOTP-002 no [GitHub Pages](https://erikeibers.github.io/all-over-the-place/), versão 1.0 ainda não lançada.

## AOTP-008d · compartilhamento e cópia · 25/12/2026

[Fase 09](ROADMAP.md) · RF17–18 verificados localmente. [Uso](../README.md#prévia-de-compartilhamento) e [arquitetura](ARCHITECTURE.md#compartilhamento-da-aotp-008d). Próxima ação — planejar a [AOTP-009](BACKLOG.md#a-fazer), fase 10, sem bloqueio local.

- AC08–09 — com histórico, conversa, mala e coordenadas simulados, as APIs receberam exatamente a prévia, sem consulta adicional. A cópia preservou o texto anterior à resposta tardia da IA.
- AC10–12 — Web Share e Clipboard simulados. Uma chamada por confirmação, cancelamento sem cópia, recusa com opção de cópia, confirmação após resolução e seleção por teclado quando a cópia falha. Verificadas ausência das APIs e recusa por canShare.
- AC13 — Escape, retorno de foco e axe sem violações detectadas nos diálogos testados nos três navegadores. Chromium com quatro avisos, nos temas claro e escuro, pt-BR e en, a 320, 768 e 1440 px. Sem sobreposição com o chat. No Pages local, as 12 combinações passaram com zero POST.
- Cinco testes Vitest e nove execuções Playwright focadas passaram. A primeira regressão foi interrompida após falha de sincronização do foco do chat e recompilação durante a execução. Ajustado o teste para aguardar o foco. Seis repetições passaram. Nova rodada completa aprovada com `npm run check` (101 Vitest e 81 Playwright), `npm run build:ai` e `npm run build:pages`.
- Sem envio ou cópia real, IA remota, CI remota ou publicação. Permanecem sem verificação nativa o compartilhamento e a cópia em dispositivo físico. Revisão manual com leitor de tela na AOTP-009.

## AOTP-008c · prévia de compartilhamento · 25/12/2026

[Fase 09](ROADMAP.md) · [Prévia bilíngue](../README.md#prévia-de-compartilhamento) no cartão de roupa. Envio, cópia e revisão final tratados na 008d.

- AC07 — conferidos zeros, campos ausentes, hoje sem previsão com amanhã disponível e origem das peças. Em Chromium com falha 503 simulada após dez minutos, a prévia indicou dados desatualizados e preservou a hora local do último sucesso.
- AC08–09 na prévia — texto estável com resposta tardia da IA simulada, atualizado na reabertura e descartado ao trocar idioma ou cidade. Com histórico, mala e conversa simulados no Chromium, o texto excluiu esses dados e as coordenadas. Abrir não alterou o armazenamento nem gerou consultas.
- AC13 parcial — teclado, Escape, retorno de foco e axe sem violações detectadas no diálogo em Chromium, Firefox e WebKit. Sem transbordamento em Chromium a 320, 768 e 1440 px nos dois temas e idiomas. Revisadas capturas em português a 320 px e inglês a 1440 px.
- Passaram dois testes Vitest e três execuções Playwright focadas, `npm run check` (98 Vitest e 75 Playwright), `npm run build:ai` e `npm run build:pages`. Cenário de privacidade repetido no build estático local com zero POST.
- Não executados leitor de tela manual, dispositivos físicos, CI remota, inferência real ou publicação. Sem bloqueio local para 008d.

## AOTP-008b · avisos no dashboard · 25/12/2026

[Fase 09](ROADMAP.md) · RF17 verificado localmente. [Painel bilíngue](../README.md#avisos-no-dashboard) entre os indicadores e a sugestão de roupa. Sem bloqueio para 008c.

- AC04–06 — verificados estados de cobertura, período único e agrupado, hora repetida em Nova York (01:00 GMT-4 e 01:00 GMT-5), meia-noite em Denver, troca de cidade e idioma, expiração e recuperação após 503. Uma consulta de previsão por cidade no cenário de troca de idioma.
- AC13 parcial — axe sem violações detectadas no painel nos três navegadores. Revisão visual com dados simulados em Chromium a 1440, 768 e 320 px nos temas claro e escuro, em português e inglês. Ajustada a grade para quatro avisos no desktop. Pages local com quatro ocorrências e zero POST. Controles de compartilhamento pendentes.
- Aprovados 11 testes focados do módulo e seis execuções Playwright focadas. Passaram `npm run check` (96 Vitest e 72 Playwright em Chromium, Firefox e WebKit), `npm run build:ai` e `npm run build:pages`. Sem nova dependência, inferência real ou publicação. Não executados leitor de tela manual, aparelhos físicos ou CI remota.

## AOTP-008a · regras de avisos · 25/12/2026

[Fase 09](ROADMAP.md) · RF17. A função pura `deriveAlerts(hourly, now)` recebe o instante em milissegundos e devolve cobertura e períodos em segundos Unix. Para duplicatas, mantém o primeiro registro com código reconhecido ou probabilidade válida. [Regras e limiares](../README.md#avisos-no-dashboard).

Passaram nove testes focados e a verificação de tipos. AC01–03 e lógica de AC04 verificados. Sem bloqueio para 008b, que inclui apresentação de AC04 e horários no fuso do destino. Sem alteração visual, nova dependência, consulta externa ou persistência no módulo.

Regressão local aprovada em Node 24.21.0 com `npm run check` (94 Vitest e 66 Playwright em Chromium, Firefox e WebKit), `npm run build:ai` e `npm run build:pages`. Os testes de navegador cobrem fluxos existentes. Sem inferência remota ou publicação.

## AOTP-008 · planejamento de avisos e compartilhamento · 25/12/2026

[Fase 09](ROADMAP.md) planejada, sem implementação iniciada. RF17–18 organizados em quatro incrementos e 13 critérios no [backlog](BACKLOG.md#atual). Conferidos contrato horário, fuso, cartão de vestuário, rotas e suporte alternativo à cópia. Janela de 24 horas, corte de 50% e conteúdo compartilhável são propostas de produto. Sem bloqueio para 008a. Testes funcionais e builds ficam para a implementação.

## AOTP-007d · salvamento e revisão · 25/12/2026

[Fase 08](ROADMAP.md) · RF16 · [Matriz de aceite](BACKLOG.md#matriz-de-aceite) · [ADR-014](adr/README.md). Uma mala por origem e perfil do navegador. Nenhuma dependência ou migração nova.

- AC11–12 — verificados salvamento e atualização explícitos, recarga com e sem gravação, substituição confirmada ou cancelada, troca de idioma, registros inválidos e uso em memória com aviso na falha. Testada recusa de atualização e exclusão quando outra aba já alterou os dados.
- AC13 — exclusão individual preservou histórico e preferências. Limpeza global removeu os dados próprios. Ambas preservaram uma chave externa após recarga.
- AC14 — teclado, foco, chat, dois idiomas e temas, sem violações detectadas pelo axe na lista salva em Chromium, Firefox e WebKit. Revisão visual em Chromium a 320, 768 e 1440 px com IA simulada e Pages local. No Pages, salvar, reabrir, atualizar e excluir gerou zero POST.
- Aprovados 29 testes focados e nove execuções Playwright focadas. Passaram `npm run check` (85 Vitest e 66 Playwright), `npm run build:ai` e `npm run build:pages`. Sem bloqueio local para AOTP-008.
- Não executados CI remota, dispositivos físicos, leitor de tela manual ou publicação. A revisão manual de acessibilidade continua na AOTP-009. A ativação pública depende de autorização, validação bilíngue da IA real, medição de consumo e revisão de licenças e tratamento de dados.

## AOTP-007c · seleção da mala por IA · 25/12/2026

[Fase 08](ROADMAP.md) · RF16 continua em andamento. [ADR-013](adr/README.md) e [contrato](ARCHITECTURE.md). A mala usa regras locais desde o envio e aceita apenas itens validados no cliente e no Worker. Nenhuma dependência nova ou persistência.

- AC05 e AC07–08 — binding simulado em português e inglês, básicos sem cobertura, corpo agregado, logs sem conteúdo, limites de origem, tamanho, faixas e campos extras. Rejeitados IDs repetidos, incompatíveis ou ausentes e texto livre.
- AC09–10 — verificados 429, 503, timeout, preservação de marcações e descarte de respostas atrasadas ao mudar datas ou cidade. Chromium em 320, 768 e 1440 px com seleção simulada e Pages local. A contagem inicial do dashboard incluía vestuário. Conferidos por finalidade um POST de mala e dois de vestuário (um por idioma), zero POST no Pages.
- Passaram 41 testes focados e o cenário de troca de cidade nos três navegadores. Corrigido uso de Promise.withResolvers nos testes para manter ES2023. Passaram `npm run check` (82 Vitest e 57 Playwright em Chromium, Firefox e WebKit), `npm run build:ai` e `npm run build:pages`.
- Sem bloqueio para 007d. Não executados leitor de tela manual, dispositivos físicos, CI remota, publicação ou inferência real. Antes de ativar externamente, obter autorização para validar o modelo e consumo nos dois idiomas e revalidar licenças e tratamento de dados.

## AOTP-007b · mala local · 25/12/2026

[Fase 08](ROADMAP.md) · [RF16](PRD.md) em andamento. Painel bilíngue no dashboard com regras locais, progresso em memória e cobertura calculada pela 007a. Ver [arquitetura](ARCHITECTURE.md) e [uso](../README.md#preparar-a-mala).

- AC02, AC04 e AC06 — foco e erro por campo, previsão de 6/9 dias com duas lacunas e recuperação de 503 para 200. Verificados também básicos sem previsão, combinação de extremos, chuva, teclado, troca de idioma, descarte ao editar ou mudar a cidade e uma única consulta de previsão. Axe sem violações detectadas no painel expandido.
- Passaram 16 testes focados do módulo e seis execuções Playwright focadas. Regressão aprovada com `npm run check` (69 Vitest e 54 Playwright em Chromium, Firefox e WebKit), `npm run build:ai` e `npm run build:pages`.
- Chromium no Pages local em 1440, 768 e 320 px, com revisão visual, troca de tema e idioma, recolhimento e reabertura sem perder marcações e zero POST. A primeira tentativa de simulação atingiu a geocodificação pública com o termo de teste Sa. Corrigida a interceptação no roteiro local e repetida a validação com dados simulados.
- Sem dependência nova, persistência, inferência real ou publicação. Leitor de tela manual e dispositivos físicos não testados nesta etapa. Sem bloqueios para 007c. AC07, AC09 e AC10 ainda dependem da integração com IA.

## AOTP-007a · intervalo e cobertura · 25/12/2026

[Fase 08](ROADMAP.md) · [RF16](PRD.md). A função `travelCoverage` recebe ida e volta inclusivas em AAAA-MM-DD, previsão validada e instante em milissegundos. Retorna campo e motivo do erro ou total de dias, datas cobertas, faixas sem dados e resumo opcional. Compartilha com o dashboard a conversão dos registros diários pelo meio-dia do destino. Para cada data entre hoje e hoje + 6, vale o primeiro registro com temperaturas válidas e coerentes. Chuva desconhecida permanece nula.

Passaram os 14 testes focados e a verificação de tipos. AC01 e AC03 verificados. Para AC02, AC04 e AC05 foram verificadas as regras de datas, lacunas e ausência de cobertura. Foco, apresentação e resposta da IA dependem de 007b e 007c. Sem bloqueio para 007b.

Regressão local aprovada em Node 24.21.0 com `npm run check` (67 Vitest, incluindo os 14 focados, e 48 Playwright em Chromium, Firefox e WebKit), `npm run build:ai` e `npm run build:pages`. Sem nova interface, dependências, inferência remota ou publicação.

## AOTP-007 · planejamento da mala · 25/12/2026

[Fase 08](ROADMAP.md) aberta no [backlog](BACKLOG.md#atual), sem implementação iniciada. RF16 detalhado em quatro incrementos e 14 critérios. Conferidos o recorte de sete dias do dashboard, o contrato atual de vestuário, a intenção de viagem no chat e a limpeza local. As escolhas de escopo estão propostas no backlog. Sem bloqueio para 007a. Testes funcionais e builds ficam para a implementação. Inferência real e publicação continuam dependentes de autorização.

## Automação de publicação · 24/12/2026

Publicação das AOTP-005 e AOTP-006 autorizada com [ADR-012](adr/README.md). Versão anterior do Worker c0263b13-e2e8-4278-856b-01f13437c836. Sem migração. Confirmar execução e versão ativa pelo [fluxo Verificação](https://github.com/erikeibers/all-over-the-place/actions/workflows/check.yml) e pelos [deployments](https://github.com/erikeibers/all-over-the-place/deployments/production). O teste de produção não envia perguntas nem consome IA. A validação de qualidade do interpretador com o modelo real continua pendente de autorização.

## AOTP-006 · comparação de cidades · 24/12/2026

- RF15 — consulta real de São Paulo e Tóquio no Chromium. Geocodificação e previsões retornaram HTTP 200. Confirmados dias diferentes no mesmo instante, GMT-3 e GMT+9, indicadores com unidades, diferença de temperatura e dados diários locais. Revisão visual em 1440, 768 e 320 px, em português e inglês.
- Validações automatizadas de zero, dado ausente, formatação e virada do dia. Falha 503 simulada na segunda cidade preservou o primeiro cartão. A nova tentativa consultou somente a segunda cidade. Verificados duplicidade, teclado, idioma, chat e retorno do dashboard. Corrigido salto de nível dos títulos apontado pelo axe.
- Aprovados npm run check (53 Vitest e 48 Playwright em Chromium, Firefox e WebKit), build:pages e build:ai. Sem dependências novas, migração, IA remota, commit ou publicação. Não executados leitor de tela manual, testes em aparelhos físicos e CI remota. [Decisão ADR-011](adr/README.md).

## AOTP-005 · assistente contextual · 24/12/2026

- RF08 — pergunta na busca, interpretação de cidade, intenção e dia, esclarecimento de cidade ausente e seleção de homônimos. Verificados data explícita, fuso e virada de ano. Consulta real de Lisboa em Chromium com interpretação local e respostas 200 da Open-Meteo.
- RF09 — chat em português e inglês com indicação de origem, mudança de idioma conforme a pergunta, resposta informal, redirecionamento de tema alheio, retorno à entrada e continuação com contexto. Testadas exclusão da conversa e recarga sem mensagens. Na revisão visual de 320 px, o botão inicialmente cobria indicadores. Após o ajuste, o cabeçalho reserva espaço para ele. Axe, foco, Escape e revisão em desktop e celular.
- Validações locais aprovadas — npm run check, 51 Vitest, 42 Playwright em Chromium, Firefox e WebKit, build:pages e build:ai. Nas primeiras execuções com seis processos, o teste do dashboard no Firefox excedeu 30 s durante a interação com o histórico e depois durante o axe. A primeira falha passou isolada em 12,8 s. Separados os cenários de histórico e dashboard. Limitado o paralelismo a dois processos sem alterar os prazos.
- IA simulada nos testes, incluindo limite 429, indisponibilidade, entradas inválidas e saída incompatível. Nenhuma inferência remota nesta etapa por escolha do titular. Antes de ativar externamente, validar o novo contrato com o modelo real nos dois idiomas e medir o consumo mediante autorização. Não executados leitor de tela manual, CI remota e publicação. Sem dependências novas, migrações ou mudanças de chaves persistidas. [Decisão ADR-010](adr/README.md).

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

Executar `$implementar AOTP-008c` conforme os [incrementos](BACKLOG.md#incrementos-da-aotp-008). Preparar texto e prévia acessível da previsão e do look, sem envio.
