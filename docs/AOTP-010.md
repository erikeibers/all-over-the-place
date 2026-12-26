# AOTP-010 · Revisão da candidata 1.0

26/12/2026 · [Fase 11](ROADMAP.md) · [PRD](PRD.md) · [Qualidade e privacidade](AOTP-009.md) · [Decisões](adr/README.md).

A revisão cobre a árvore local sobre `fee2704`, incluindo as alterações ainda sem commit. O responsável confirmou uso pessoal ou educacional, sem promoção comercial, e dispensou AC05 e AC06 para esta entrega. A dispensa permite encerrar AC12 com ressalva. Não comprova conformidade integral com WCAG 2.2 AA.

## Requisitos funcionais

| IDs     | Comportamento revisado                                                                  | Evidência                                                                                                                                               |
| ------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF01–03 | Entrada sem previsão, busca, homônimos por teclado e condições atuais no fuso da cidade | [Entrada](../tests/e2e/base.spec.ts), [painel](../tests/e2e/dashboard.spec.ts)                                                                          |
| RF04–06 | Horas, dias, virada de data, indicadores, zero e indisponibilidade parcial              | [Tempo local](../src/features/weather/time.test.ts), [painel](../tests/e2e/dashboard.spec.ts)                                                           |
| RF07    | Peças e ícones conforme o clima, com regras locais se a IA falhar                       | [Resumo](../src/features/outfit/brief.test.ts), [Worker](../worker/advice.test.ts)                                                                      |
| RF08–09 | Cidade, data, esclarecimento, contexto, idioma e redirecionamento de perguntas          | [Interpretação](../src/features/chat/interpret.test.ts), [chat](../tests/e2e/dashboard.spec.ts), [foco](../tests/e2e/comparison.spec.ts)                |
| RF10–11 | Traduções, erros, tema automático e manual                                              | [Chaves](../src/i18n.test.ts), [entrada](../tests/e2e/base.spec.ts)                                                                                     |
| RF12–13 | Hora solar, clima, animação, pausa e preferência do sistema                             | [Cenários](../tests/e2e/atmosphere.spec.ts)                                                                                                             |
| RF14–15 | Dez destinos sem duplicatas, remoção e comparação em fusos diferentes                   | [Dados locais](../src/features/localData.test.ts), [comparação](../tests/e2e/comparison.spec.ts)                                                        |
| RF16    | Período, cobertura, marcações e contingência para listas inválidas                      | [Mala](../src/features/travel/Trip.test.tsx), [contrato](../worker/advice.test.ts). A amostra real anterior teve duas respostas incompletas em quatro.  |
| RF17–18 | Períodos e avisos não oficiais, prévia, envio e cópia restritos ao texto revisado       | [Avisos](../tests/e2e/alerts.spec.ts), [prévia](../src/features/sharing/Preview.test.tsx), [entrega simulada](../src/features/sharing/delivery.test.ts) |
| RF19–20 | Preferências, limpeza seletiva, carregamento, vazio, falha e recuperação                | [Entrada](../tests/e2e/base.spec.ts), [painel](../tests/e2e/dashboard.spec.ts)                                                                          |

## Requisitos de qualidade

| IDs      | Resultado e limites                                                                                                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01–02 | Evidência parcial, aceita com dispensa. Matriz de tela, zoom, teclado e axe na [009b](PROJECT_STATUS.md#aotp-009b--interface-e-acessibilidade--25122026). Faltam a inspeção manual completa e os anúncios ouvidos com leitor de tela. |
| RNF03    | O build inicial reproduziu byte a byte o JS, o CSS e as fontes da [009e](AOTP-009.md). A correção do histórico exigiu nova medição, registrada abaixo.                                                                                |
| RNF04–06 | [AC01–04 e AC09–10](AOTP-009.md), entradas recusadas antes da IA, revisão por padrões de credenciais e contingência local. Custo condicionado ao uso e ao plano abaixo.                                                               |
| RNF07–09 | Suíte e builds descritos abaixo. Paridade de chaves e interpolações em pt-BR e en, incluindo erros exercitados pelos testes.                                                                                                          |
| RNF10–12 | [AC07–09](AOTP-009.md), limpeza e memória sem armazenamento, registro de evento, status e duração sem conteúdo pessoal, pausa e redução de movimento.                                                                                 |

## Custos e licenças

- **Open-Meteo.** A finalidade confirmada é compatível com o uso não comercial descrito nos [termos](https://open-meteo.com/en/terms). Manter abaixo de 600 chamadas/minuto, 5.000/hora, 10.000/dia e 300.000/mês conforme os [limites](https://open-meteo.com/en/pricing). Uma busca pode gerar várias chamadas. Reavaliar antes de promover serviços, monetizar ou ampliar o tráfego.
- **Dados.** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [GeoNames](https://www.geonames.org/export/) e [CAMS ENSEMBLE](https://open-meteo.com/en/docs/air-quality-api). Créditos no rodapé, painel e [README](../README.md#licenças-e-créditos), que descreve as transformações. Preservar os créditos ao redistribuir.
- **Cloudflare.** [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) com 100 mil requisições de Worker/dia e [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) com 10 mil neurônios/dia. A chave compartilhada limita aproximadamente seis pedidos por minuto [por localidade](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Sem teto global por esse mecanismo. Usar regras locais após recusa, sem upgrade.
- **Modelo.** [Llama 3.3 70B Instruct FP8 Fast](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) hospedado, sem distribuição de pesos. Preservar “Built with Llama”, [licença](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/LICENSE) e [política de uso](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/USE_POLICY.md). Segundo a [política da Cloudflare](https://developers.cloudflare.com/workers-ai/platform/data-usage/), a inferência padrão não usa o conteúdo para treinamento. Há exceções de retenção e metadados operacionais. Evitar dados pessoais nas perguntas.
- **GitHub.** Repositório público, [fluxo](../.github/workflows/check.yml) com executores padrão Ubuntu, cobertos pelas [condições gratuitas do Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Reavaliar ao mudar a visibilidade ou os executores.
- **Dependências.** Vite gera `licenses.md` por artefato. MIT para React, React DOM, Scheduler, TanStack Query, i18next, react-i18next e Zod. Lucide inclui ISC e créditos MIT de Feather. Tailwind preserva a identificação MIT no CSS. A fonte acompanha a [SIL OFL 1.1](../public/plus-jakarta-sans-license.txt). Não foi escolhida licença para o código próprio.
- **Conclusão financeira.** R$ 0 previsto dentro dessas condições. A confirmação anterior do titular sobre Workers Free consta na [memória do projeto](PROJECT_STATUS.md). Sem leitura de faturamento ou cartão, chamadas reais de IA ou contratação de serviços nesta revisão.

## Instalação limpa e regressão

Windows, Node 24.21.0 e npm 11.19.0. Em pasta temporária fora do repositório, cópia dos arquivos rastreados e novos da candidata, sem dependências, builds, configuração privada ou histórico Git. Executados `npm ci --no-fund --no-audit` e `npx playwright install chromium firefox webkit`. O Playwright pode reutilizar os navegadores do cache local. O npm instalou 334 pacotes. Avisos de scripts pós-instalação do esbuild e workerd e de obsolescência de node-domexception, dependência indireta de desenvolvimento via Wrangler. Sem auditoria de vulnerabilidades do npm.

A primeira rodada teve 101 de 102 execuções Playwright aprovadas. No Chromium, o fechamento anterior do histórico cancelou uma nova confirmação. O [teste de teclado](../tests/e2e/base.spec.ts) reproduziu a falha ao entregar o evento atrasado. O [histórico](../src/features/History.tsx) agora restaura o estado ao fechar. Após sincronizar as alterações na instalação limpa, passaram duas repetições focadas em cada navegador.

### Resultado final da candidata

- [x] `npm run check` com formatação, lint, tipos, 114 testes Vitest em 17 arquivos, build padrão e 102 Playwright. Passaram 34 em Chromium 161.0.8219.4, 34 em Firefox 162.0.1 e 34 em WebKit 27.2.
- [x] `npm run build:ai` e `npm run build:pages`. Avisos gerados comparados aos textos instalados para nove bibliotecas no cliente e Pages, Zod no Worker e OFL da fonte nas duas saídas web.
- [x] Simulação do Wrangler com `--dry-run`, bindings AI e OUTFIT_LIMIT presentes. Sem publicação ou inferência.
- [x] [Lighthouse mobile](../README.md#lighthouse-mobile) no build padrão recompilado com a correção. Protocolo da 009d, cache frio, três execuções por tela. Entrada 99, 99 e 94, mediana 99. Dashboard 92, 91 e 95, mediana 92. São Paulo confirmada nas três execuções. JS 483.220 bytes (150.685 gzip), CSS 33.155 bytes (10.745 gzip).

**Revisão local concluída com ressalva.** Ficam fora da comprovação a revisão manual dispensada, o compartilhamento nativo em aparelho físico, a CI remota e a operação da candidata em produção. A revisão não altera a versão publicada.

## Antes da publicação

- Confirmar revisão, plano gratuito, consumo disponível, ambiente e versão anterior. Repetir os testes pertinentes se a candidata mudar.
- Obter autorização explícita. Um push na main publica automaticamente na Cloudflare após a CI. A publicação manual no Pages requer autorização separada.
- Seguir o [procedimento de publicação e reversão](../README.md#publicação-principal-na-cloudflare). Conferir a revisão servida, as duas rotas, os créditos e o fluxo de busca. Em regressão, interromper novas publicações e restaurar a versão anterior somente com autorização. Sem migração de banco.
