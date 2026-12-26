# AOTP-009 · Relatório de qualidade e privacidade

26/12/2026 · [Fase 10](ROADMAP.md) · [Matriz de aceite](BACKLOG.md#matriz-de-aceite-da-aotp-009) · [Requisitos](PRD.md).

**Fase 10 encerrada com ressalva em 26/12/2026.** O responsável dispensou AC05 e AC06 para o aceite de AC12. Mantemos os resultados parciais e o risco de acessibilidade. Não há comprovação de conformidade integral com WCAG 2.2 AA.

Revisão local de `main` sobre `fee2704aa414fc3cc27c8377fd04e0946e7468b0`, incluindo alterações sem commit da AOTP-009. Windows 10.0.26200, Node 24.21.0 e Playwright 1.66.1. Dados meteorológicos e IA simulados nos testes. Os resultados se referem à árvore local, sem CI remota ou publicação.

## Evidências por critério

| Critério | Resultado             | Verificação                                                                                                                                                                                                     |
| -------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC01     | Verificado            | [Worker](../worker/advice.test.ts) aceita 9 itens para 16–20 °C e 12 para 12–24 °C nos dois idiomas.                                                                                                            |
| AC02     | Verificado            | O Worker recusa a lista incompleta com 502. A [mala](../src/features/travel/Trip.test.tsx) mantém os 12 itens locais, a marcação e um único pedido.                                                             |
| AC03     | Verificado            | [Dashboard](../tests/e2e/dashboard.spec.ts) com 429, 503 e timeout. Busca, previsão e regras locais preservadas. Pages com zero POST no [ensaio da 009a](PROJECT_STATUS.md#aotp-009a--resiliência--25122026).   |
| AC04     | Verificado            | [Busca e nova tentativa](../tests/e2e/base.spec.ts), ar com índice zero, previsão desatualizada e [recuperação independente](../tests/e2e/comparison.spec.ts).                                                  |
| AC05     | Parcial               | [Matriz de larguras, zoom e contraste](PROJECT_STATUS.md#aotp-009b--interface-e-acessibilidade--25122026). Medições de contraste limitadas às superfícies amostradas. Falta completar a inspeção manual.        |
| AC06     | Parcial               | Teclado, foco e axe nos fluxos cobertos. Falta ouvir e verificar os anúncios com leitor de tela.                                                                                                                |
| AC07     | Verificado            | [Paridade e interpolações](../src/i18n.test.ts), tema, idioma, pausa e [redução de movimento](../tests/e2e/atmosphere.spec.ts).                                                                                 |
| AC08     | Verificado            | [Armazenamento](../src/features/localData.test.ts) e dashboard com recarga, cancelamento, limpeza, chave externa e acesso bloqueado.                                                                            |
| AC09     | Verificado            | [Validação no Worker](../worker/requests.test.ts) anterior ao limitador e à inferência, inclusive bytes inválidos. Logs restritos a evento, status e duração.                                                   |
| AC10     | Verificado localmente | [Revisão da 009c](PROJECT_STATUS.md#aotp-009c--dados-e-segurança--26122026), pergunta atual e idioma no envio, prévia sem conversa ou histórico. Busca de credenciais por padrões, sem consulta ao faturamento. |
| AC11     | Verificado            | [Protocolo da 009d](PROJECT_STATUS.md#aotp-009d--desempenho--26122026) repetido após a alteração no assistente. Medianas 100 e 95.                                                                              |
| AC12     | Aceito com ressalva   | Regressão e builds aprovados. AC05–06 dispensados pelo responsável.                                                                                                                                             |

## Regressão da revisão corrigida

| Comando                                                        | Resultado local                                                                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                                | Passaram formatação, lint, tipos, 114 testes Vitest em 17 arquivos, build padrão e 102 testes Playwright em 4,2 minutos de E2E. |
| `npm run build:ai`                                             | Worker e cliente compilados sem inferência.                                                                                     |
| `npm run build:pages`                                          | Build estático aprovado.                                                                                                        |
| `npm run build` e [Lighthouse](../README.md#lighthouse-mobile) | Build padrão recompilado após Pages. Seis execuções válidas sem alertas.                                                        |

| Navegador Playwright  | Suíte completa | Comparação e foco em rodada separada |
| --------------------- | -------------- | ------------------------------------ |
| Chromium 161.0.8219.4 | 34/34          | 2/2                                  |
| Firefox 162.0.1       | 34/34          | 2/2                                  |
| WebKit 27.2           | 34/34          | 2/2                                  |

Lighthouse 13.9.1, Chromium Headless Shell 161.0.8219.4, cache frio, 412 × 823, DPR 1,75, RTT 150 ms, 1.638,4 kbit/s e CPU 4× mais lenta. Entrada com exemplos visíveis, 99, 100 e 100. Dashboard com São Paulo, 22 °C, 24 horas e sete dias em `#/forecast/1`, 95, 95 e 95. A navegação inclui a busca desde a entrada. O tempo do provedor real não foi medido. Relatórios locais em `test-results/performance/`.

| Arquivo do cliente   |  Bytes | Bytes gzip (Node) |
| -------------------- | -----: | ----------------: |
| `index-C8RX4Kh9.js`  | 483216 |            150676 |
| `index-Bzmp79O2.css` |  33155 |             10745 |

## Falhas e reexecuções

- A amostra real anterior teve duas listas incompletas em quatro consultas. AC02 comprova a contingência. A qualidade do modelo remoto permanece um risco.
- Na 009c, o teste do Worker precisou de ajuste de tipos. A primeira regressão teve três falhas por uma asserção no idioma incorreto e uma por sincronização de foco. [Reexecução da 009c](PROJECT_STATUS.md#aotp-009c--dados-e-segurança--26122026).
- Na 009d, o chat reabriu durante a saída da comparação. A espera pelo evento de fechamento estabilizou o teste, mas a sequência rápida permaneceu sem cobertura.
- Na 009e, ao pressionar Escape e mover imediatamente o foco para fechar a comparação, o chat retomou o foco em 2 de 10 tentativas no Chromium a 320 × 450. O [teste de regressão](../tests/e2e/comparison.spec.ts) reproduziu a perda antes da correção. O [assistente](../src/features/chat/Assistant.tsx) agora verifica se outra ação recebeu foco antes do evento de fechamento.

- Após a correção, nenhuma das dez repetições rápidas perdeu o foco. Os dois testes focados de comparação passaram em cada um dos três navegadores. A primeira tentativa de regressão da correção parou no ESLint por um arquivo CommonJS temporário do ensaio anterior. O arquivo foi arquivado como texto fora do versionamento e a verificação reiniciada sem alterar regras.

## Revisão manual dispensada

A automação gráfica do Windows falhou na inicialização e após reinício em 26/12. O Narrador não chegou a ser executado. A árvore de acessibilidade e o axe não permitem confirmar fala ou ordem dos anúncios.

Se a revisão for retomada, executar o [roteiro da 009b](PROJECT_STATUS.md#aotp-009b--interface-e-acessibilidade--25122026) em perfil de teste com leitor ativo, teclado, zoom nativo de 100% e 200%, alternando temas e idiomas. Incluir Escape no chat seguido de navegação imediata na comparação. Registrar versões, fluxo, controle, anúncio ouvido, foco esperado e observado, contraste, recortes e resultado. Corrigir os achados, repetir os testes afetados e AC11 se o cliente mudar.
