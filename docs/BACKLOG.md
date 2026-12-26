# Backlog e matriz de testes

Mover cada linha entre seções, mantendo ID. P0 desbloqueia outras entregas, P1 completa funcionalidades e P2 fecha a versão. Todas obrigatórias. [Requisitos](PRD.md) · [dependências](ROADMAP.md).

## Atual

### AOTP-011 · Assistente conversacional

[Fase 12](ROADMAP.md) · P1 · planejada após a 1.0. [Plano e matriz de aceite](AOTP-011.md). RF02, RF08–10, RF14 e RF20 do [PRD](PRD.md). Como visitante, quero indicar a cidade do meu jeito e continuar a pergunta sem repetir lugar, assunto ou data.

| ID        | Entrega demonstrável                                                                 | Depende de | Aceite  |
| --------- | ------------------------------------------------------------------------------------ | ---------- | ------- |
| AOTP-011a | Resolver Ibirama com UF ou estado por extenso na resposta à pergunta do chat, sem IA | AOTP-010   | AC01–03 |
| AOTP-011b | Compartilhar resolução entre busca, pergunta completa e Worker bilíngue              | 011a       | AC04–06 |
| AOTP-011c | Sugerir apelidos e grafias próximas com confirmação                                  | 011a       | AC07–08 |
| AOTP-011d | Resolver respostas curtas, correções e mudança de assunto em memória                 | 011b, 011c | AC09–12 |
| AOTP-011e | Responder em linguagem natural com dados verificados                                 | 011d       | AC13–14 |
| AOTP-011f | Validar privacidade, acessibilidade, desempenho e regressão                          | 011a–e     | AC15–17 |

## Concluídas

- AOTP-010 · P2 · [Revisão da versão 1.0](AOTP-010.md). RF01–20 e RNF01–12 revisados com ressalva de acessibilidade. Custos, licenças, instalação limpa, suíte e documentação conferidos. Sem publicação.

### AOTP-009 · Qualidade e privacidade

[Fase 10](ROADMAP.md) · P2 · RF19–20 e RNF01–12 do [PRD](PRD.md). Fases 04–09 disponíveis em `fee2704`. Objetivo — permitir consultar a previsão, preparar uma mala e controlar os dados locais mesmo com falhas parciais. AC01–04 e AC07–11 verificados localmente. AC05–06 dispensados pelo responsável. AC12 aceito com ressalva em 26/12/2026.

#### Sequência e dependências

1. **009a · Resiliência concluída.** O resumo de `travel/coverage.ts` passa por `useTravelAdvice`, POST /api/advice, `worker/index.ts`, `worker/model.ts` e validação em `shared/travel.ts`. A falha observada no deploy foi reproduzida com IA simulada. [Evidências](PROJECT_STATUS.md#aotp-009a--resiliência--25122026).
2. **009b · Interface e acessibilidade.** Usar estados de sucesso e falha de 009a em Search, Result, comparação, chat, mala, avisos e prévia. Seguir o [design](DESIGN_SYSTEM.md). Traduções, temas e movimento verificados. Corrigidos o foco na nova tentativa e os recortes na comparação e na prévia. Zoom nativo revalidado. Validação da fala dispensada conforme [roteiro e evidências](PROJECT_STATUS.md#aotp-009b--interface-e-acessibilidade--25122026).
3. **009c · Dados e segurança concluída.** [Evidências e limites da revisão local](PROJECT_STATUS.md#aotp-009c--dados-e-segurança--26122026).
4. **009d · Desempenho concluído.** [Medições mobile](PROJECT_STATUS.md#aotp-009d--desempenho--26122026). Repetir se o cliente mudar.
5. **009e · Regressão e relatório concluídos com ressalva.** [Resultados por critério, falhas e dispensa](AOTP-009.md).

#### Matriz de aceite da AOTP-009

| ID   | Etapa e requisito         | Dado                                                                  | Quando                                                                                              | Então                                                                                                                                                                        | Teste e evidência                                                                                           |
| ---- | ------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| AC01 | 009a · RNF06              | pt-BR e en, 4/5 dias cobertos, chuva 70%                              | Simular seleção completa de 16–20 °C e 12–24 °C                                                     | Worker aceita respectivamente 9 e 12 itens únicos, com básicos e uma escolha por grupo                                                                                       | Vitest do Worker, HTTP 200 e IDs validados                                                                  |
| AC02 | 009a · RF20, RNF06        | 12–24 °C do AC01 e item marcado durante a espera                      | Modelo retorna só 9 dos 12 itens                                                                    | Worker responde 502. Nos dois idiomas a lista local completa mantém marcação e identifica a origem, sem repetição automática                                                 | Vitest do Worker e componente, comparar itens antes e depois e contar um POST                               |
| AC03 | 009a · RF20, RNF06        | Busca por nome, pergunta e previsão com IA limitada, ausente ou lenta | Simular 429, 503 e timeout                                                                          | Busca, previsão, interpretação local e roupa por regras continuam utilizáveis. Pages funciona sem POST de IA                                                                 | Vitest e Playwright com interceptação e contagem por rota                                                   |
| AC04 | 009a · RF20               | Busca vazia, consulta pendente e dados já exibidos                    | Falhar ar, atualização da previsão ou segunda cidade e tentar novamente                             | Distinguir espera, vazio e erro. Preservar dados válidos, sinalizar desatualização e recuperar a consulta afetada                                                            | Playwright com relógio controlado, sequência 503 e 200                                                      |
| AC05 | 009b · RNF01–02           | 320, 768 e 1440 px, textos longos, dois temas e idiomas               | Percorrer telas e diálogos com zoom padrão e ampliado                                               | Controles acessíveis sem sobreposição ou rolagem horizontal indevida. Contraste mínimo 4,5:1 para texto normal e 3:1 para texto grande e controles                           | Playwright, capturas e medições manuais em cenários claros e escuros                                        |
| AC06 | 009b · RNF02              | Fluxos principais, diálogos e erros                                   | Usar teclado e leitor de tela para buscar, comparar, conversar, marcar, compartilhar e apagar dados | Verificar WCAG 2.2 AA aplicável, nomes, anúncios, ordem e visibilidade do foco, Escape e retorno ao acionador                                                                | axe nos três navegadores e roteiro manual com leitor, sistema, versões e achados                            |
| AC07 | 009b · RF19, RNF08, RNF12 | Cidade selecionada e efeitos ativos                                   | Mudar idioma, tema manual ou automático, pausa e redução pelo sistema                               | Manter destino, chaves equivalentes e interface traduzida inclusive erros. Pausa ou redução interrompe efeitos dispensáveis                                                  | Vitest para chaves, Playwright e inspeção visual de ambos os idiomas                                        |
| AC08 | 009c · RF19, RNF10        | Histórico, preferências, mala e chave de terceiros                    | Cancelar ou confirmar limpeza, recarregar e repetir com armazenamento bloqueado                     | Cancelar preserva dados. Confirmar remove só dados próprios e restaura padrões. Sem armazenamento, operar em memória e informar falha de gravação                            | Vitest e Playwright com inspeção das chaves e recarga                                                       |
| AC09 | 009c · RNF04, RNF11       | Requisições de interpretação, roupa e mala                            | Simular origem indevida, excesso de tamanho, formato inválido e sucesso                             | Rejeitar entradas inválidas antes da IA. Medir contagens, latência e categorias de falha sem conteúdo pessoal                                                                | Testes do Worker com contagem de chamadas e verificação de campos dos logs                                  |
| AC10 | 009c · RNF04, RNF05       | Git, artefatos cliente, histórico e conversa de teste                 | Auditar arquivos, rede, prévia e configuração de cota                                               | Sem credenciais no Git ou cliente, sem histórico ou conversa no compartilhamento. Só a pergunta atual pode seguir para interpretação. Manter custo zero e contingência local | Revisão sem imprimir valores, testes de privacidade e evidência do plano gratuito e limites                 |
| AC11 | 009d · RNF03              | Build local com perfil mobile e condições fixas                       | Medir entrada e dashboard três vezes cada                                                           | Mediana de desempenho ≥ 90 por tela. Invalidar medições do dashboard que retornem à entrada                                                                                  | Lighthouse, seis notas, medianas, versões, cache, rede, CPU, estado visível e tamanhos JS/CSS brutos e gzip |
| AC12 | 009e · RNF07, RNF09       | Revisão candidata com AC01–11 verificados                             | Executar `npm run check`, depois `npm run build:ai` e `npm run build:pages`                         | Formatação, lint, tipos, testes e builds passam. Fluxos principais passam em Chromium, Firefox e WebKit                                                                      | Relatório por navegador e comando, falhas e reexecuções                                                     |

**Limites.** Usar dados simulados apenas em testes. Não flexibilizar a validação para aceitar listas incompletas. AC02 comprova a contingência, não a qualidade do modelo remoto. Registrar a taxa de falhas da amostra separadamente. Novas inferências reais exigem autorização. Sem mudança de provedor, serviço pago, publicação ou lançamento. Revisão final de licenças e custos na AOTP-010.

- AOTP-009d — AC11. [Lighthouse mobile](../README.md#lighthouse-mobile) revalidado na [009e](AOTP-009.md) com medianas de 100 na entrada e 95 no dashboard.

- AOTP-009c — AC08–10. [Worker](../worker/requests.test.ts), [armazenamento](../src/features/localData.test.ts) e [dashboard](../tests/e2e/dashboard.spec.ts).
- AOTP-009a — AC01–04. [Worker](../worker/advice.test.ts), [mala](../src/features/travel/Trip.test.tsx), [carregamento e recuperação](../tests/e2e/base.spec.ts) e [contingência no dashboard](../tests/e2e/dashboard.spec.ts).

### AOTP-008 · Avisos e compartilhamento

[Fase 09](ROADMAP.md) · [RF17–18](PRD.md). Validação local com dados, IA e APIs de compartilhamento simulados em 25/12/2026. [Avisos](../README.md#avisos-no-dashboard), [prévia](../README.md#prévia-de-compartilhamento) e [evidências](PROJECT_STATUS.md).

Como visitante, quero ver quando uma condição pode afetar meus planos e conferir exatamente qual previsão e sugestão de roupa vou compartilhar.

#### Escopo definido

- **RF17.** O PRD deixa janela e limiares em aberto. Decisão para o dashboard de uma cidade — usar as próximas 24 horas, alinhadas a `weather/Outlook.tsx`. Em `weather/api.ts`, a série horária já fornece instante, código e probabilidade de precipitação. Vento e UV disponíveis em `current` não descrevem períodos futuros. Não extrapolar esses valores nem inferir intensidade a partir de probabilidade.
- **Uma condição por horário.** Usar `condition` de `weather/api.ts`. Priorizar o código de tempestade (95, 96, 99), neve (71, 73, 75, 77, 85, 86) ou precipitação congelante (56, 57, 66, 67), mesmo sem probabilidade. Nos demais casos, sinalizar possibilidade de precipitação quando a probabilidade estiver entre 50% e 100%, inclusive. O corte de 50% acompanha a regra de roupa de `shared/outfit.ts`. É um critério de produto sem classificação oficial de risco.
- **Período.** Em `src/features/alerts/`, reutilizar `nextHours` de `weather/time.ts` com séries ordenadas e limitar os instantes a (agora, agora + 24 h]. Preservar o índice original, ignorar instantes inválidos e duplicados, usar o primeiro registro válido. Unir apenas ocorrências do mesmo tipo separadas por 3.600 segundos. Mostrar os horários previstos do primeiro ao último registro, ou um único horário, sem prolongar o evento. Formatar no fuso do destino, com data na virada do dia e deslocamento GMT para distinguir horas repetidas.
- **Qualidade.** Manter avisos válidos se houver lacunas. Indicar dados parciais para horários ausentes, códigos desconhecidos ou probabilidades inválidas ou ausentes. Zero é válido. Se não houver nenhum sinal utilizável, informar indisponibilidade. Só informar que nenhum critério foi atingido com cobertura completa. Mostrar caráter não oficial junto dos avisos, sem sugerir garantia de segurança. Reutilizar o aviso de atualização falha e a nova tentativa de `weather/Result.tsx` quando houver dados antigos.
- **RF18.** `outfit/OutfitCard.tsx` já resolve as peças exibidas com IA ou regras. Acoplar a ação à mesma seleção, passando de Result a identificação da cidade e a situação da consulta. Em `src/features/sharing/`, preparar uma prévia de texto simples no idioma ativo. Incluir somente cidade, região e país disponíveis, data e hora local da consulta, condição e temperatura atual em °C, mínima, máxima e chance de precipitação de hoje quando disponíveis, peças traduzidas, origem do look e atribuição à Open-Meteo. Usar `localDays` e `dayKey` para conferir hoje, sem substituir por amanhã. Indicar dados desatualizados com a hora da última consulta bem-sucedida, obtida de `query.dataUpdatedAt`.
- **Privacidade.** Capturar a prévia em memória ao abrir. O texto enviado ou copiado deve coincidir com o revisado, mesmo se a IA responder depois. Fechar e descartar a prévia ao trocar cidade ou idioma. Não serializar objetos inteiros. Excluir IDs, coordenadas, URL, histórico, conversa, mala, justificativa livre da IA e avisos. A rota de previsão depende de memória e não funciona como link público após recarga. Sem escrita no armazenamento, telemetria de conteúdo, nova consulta, inferência ou alteração do Worker.
- **Entrega pelo navegador.** Oferecer Compartilhar quando [Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) estiver disponível e `canShare({text})`, se existir, aceitar o conteúdo. Invocar pelo clique de confirmação. Sempre permitir cópia explícita. Sem suporte nativo, priorizar Copiar. Em cancelamento ou `AbortError`, manter a prévia sem copiar nem afirmar entrega. Em outras falhas, explicar e oferecer cópia. Se [Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) faltar ou falhar, manter texto selecionável para cópia manual. Não repetir ações automaticamente.
- **Limites.** Seguir o [design](DESIGN_SYSTEM.md) e `src/i18n.ts` em pt-BR e en. Compatibilidade com Worker e Pages. Sem alertas oficiais, push, notificações do sistema, segundo plano, limiares configuráveis, imagens, arquivos, compartilhamento de comparação ou mala e novas dependências.

#### Aceite e testes da AOTP-008

| ID   | Etapa  | Dado                                                          | Quando                                                 | Então                                                                                                  | Teste e evidência                                                                           |
| ---- | ------ | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| AC01 | 008a   | Código de céu limpo e chances 0, 49, 50 e 100%                | Avaliar horários                                       | Apenas 50 e 100 geram aviso de precipitação                                                            | Vitest nos limites e fora de 0–100                                                          |
| AC02 | 008a   | Códigos de tempestade, neve e precipitação congelante         | Avaliar com 90% ou sem chance                          | Emitir só o tipo específico em cada horário                                                            | Vitest parametrizado por código e precedência                                               |
| AC03 | 008a   | Registros em agora, +1, +2, +2, +4, +24 e +25 h do mesmo tipo | Agrupar                                                | Obter +1 a +2, +4 e +24, sem unir lacunas ou duplicar                                                  | Vitest com relógio fixo, troca de tipo e índices alinhados                                  |
| AC04 | 008a/b | Série ausente, incompleta ou completa sem ocorrências         | Calcular e exibir                                      | Distinguir indisponível, parcial e nenhum critério atingido. Preservar ocorrências válidas             | Vitest e componente com nulos, código desconhecido e séries curtas                          |
| AC05 | 008b   | Avisos atravessando meia-noite ou hora repetida               | Abrir a previsão em outro fuso                         | Identificar condição, período local, datas, GMT quando necessário e caráter não oficial                | Playwright com relógio fixo em dois fusos e ambos os idiomas                                |
| AC06 | 008b   | Painel aberto                                                 | Avançar o relógio, falhar atualização e trocar destino | Retirar períodos vencidos, sinalizar dados antigos e não manter avisos da cidade anterior              | Componente e Playwright com falha simulada e recuperação                                    |
| AC07 | 008c   | Look local ou de IA e previsão de hoje                        | Abrir prévia em pt-BR ou en                            | Exibir valores, unidades, peças e origem iguais aos do painel. Preservar zero e omitir campos ausentes | Vitest e componente com hoje ausente, amanhã disponível e consulta desatualizada            |
| AC08 | 008c/d | Histórico, conversa, mala e coordenadas preenchidos           | Preparar, compartilhar ou copiar                       | Texto limitado aos campos previstos, sem conteúdo privado nem URL                                      | Comparar texto exato nas duas APIs simuladas e verificar ausência de requisições adicionais |
| AC09 | 008c/d | Prévia aberta                                                 | IA responde, idioma ou cidade muda                     | IA tardia não altera o texto revisto. Troca de contexto fecha a prévia                                 | Componente com resposta atrasada e teste de reabertura                                      |
| AC10 | 008d   | Compartilhamento suportado                                    | Confirmar ou cancelar                                  | Uma chamada por confirmação. Cancelar não copia e não anuncia sucesso                                  | Playwright com sucesso, clique duplo e AbortError simulados                                 |
| AC11 | 008d   | API ausente, canShare falso ou envio recusado                 | Escolher Copiar                                        | Copiar uma vez só após a escolha e confirmar apenas após resolução                                     | Testes de adaptador com rejeição, indisponibilidade e contagem de chamadas                  |
| AC12 | 008d   | Área de transferência ausente ou bloqueada                    | Tentar copiar                                          | Mostrar orientação e texto selecionável, sem falso sucesso                                             | Playwright com falha simulada e seleção por teclado                                         |
| AC13 | 008b/d | Dois temas e idiomas                                          | Navegar por teclado e fechar a prévia com Escape       | Foco visível e devolvido à ação, mensagens acessíveis, chat e controles sem sobreposição               | Playwright e axe nos três navegadores, revisão visual em 320, 768 e 1440 px                 |

- AOTP-008d — [Compartilhamento e cópia](../src/features/sharing/delivery.ts). AC08–13 verificados com [adaptador](../src/features/sharing/delivery.test.ts), [componente](../src/features/sharing/Preview.test.tsx) e [Playwright](../tests/e2e/dashboard.spec.ts). Verificação nativa em aparelho pendente.

- AOTP-008c — [Texto e prévia](../src/features/sharing/Preview.tsx). AC07 e parte de AC08–09 relativa à prévia verificados com [Vitest](../src/features/sharing/Preview.test.tsx) e [Playwright](../tests/e2e/dashboard.spec.ts).

- AOTP-008b — [Avisos no dashboard](../src/features/alerts/WeatherAlerts.tsx). AC04–06 verificados com [componente](../src/features/alerts/WeatherAlerts.test.tsx) e [Playwright](../tests/e2e/alerts.spec.ts). AC13 verificado para o painel.

- AOTP-008a — [Regras de avisos](../src/features/alerts/derive.ts). AC01–03 e lógica de AC04 verificados com [Vitest](../src/features/alerts/derive.test.ts). [Limiares](../README.md#avisos-no-dashboard).

### AOTP-007 · Checklist de viagem

[Fase 08](ROADMAP.md) · RF16. Validação local concluída com IA simulada em 25/12/2026. [Uso](../README.md#preparar-a-mala), [fluxo de dados](ARCHITECTURE.md#mala-da-aotp-007) e [evidências](PROJECT_STATUS.md). Antes da ativação pública, validar com autorização o modelo real em ambos os idiomas, consumo, licenças e tratamento de dados.

#### Matriz de aceite

| ID   | Etapa  | Dado                                                                            | Quando                                         | Então                                                                                                               | Teste e evidência                                                                       |
| ---- | ------ | ------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| AC01 | 007a   | Hoje no destino                                                                 | Ida e volta coincidem                          | Um dia válido, mesmo se o aparelho estiver em outra data                                                            | Vitest com relógio fixo, dois fusos, virada de ano e horário de verão                   |
| AC02 | 007a/b | Data vazia, impossível, início passado ou fim anterior                          | Solicitar geração                              | Identificar o campo, explicar o erro e impedir inferência                                                           | Vitest e componente com foco e zero pedidos de viagem                                   |
| AC03 | 007a   | Três dias com mínimas de 0, 4 e 8 °C e chuva de 0%, ausente e 30%               | Resumir o período                              | Cobertura 3/3, mínima 0 e chuva máxima 30%, sem converter ausência em zero                                          | Vitest com extremos, chuva toda ausente e datas duplicadas                              |
| AC04 | 007a/b | Viagem de hoje até hoje + 8, oito registros e uma mínima ausente no segundo dia | Gerar a mala                                   | Mostrar 6/9, lacuna do segundo dia e dois últimos dias descobertos. Ignorar o oitavo registro                       | Vitest e Playwright com conferência de datas e resumo                                   |
| AC05 | 007a/c | Intervalo após o horizonte ou série diária ausente em resposta válida           | Gerar                                          | Mostrar 0 de N, sem resumo climático ou itens dependentes do tempo, inclusive com IA                                | Vitest e Worker simulado com saída incompatível rejeitada                               |
| AC06 | 007b   | Falha da Open-Meteo                                                             | Tentar novamente                               | Mostrar erro recuperável, sem inferência durante a falha, e recuperar a previsão                                    | Playwright com 503 seguido de 200                                                       |
| AC07 | 007b/c | Destino e período válidos                                                       | Gerar com IA disponível                        | Mostrar itens válidos, marcáveis, origem e cobertura calculada pelo cliente                                         | Integração com IA simulada em pt-BR e en, inspecionar JSON e ausência de dados pessoais |
| AC08 | 007c   | Origem indevida, corpo excessivo ou contagens inconsistentes                    | Enviar ao Worker                               | Recusar antes do modelo com 403, 413 ou 400 respectivamente                                                         | Vitest com zero inferências e regressão de vestuário e interpretação                    |
| AC09 | 007c   | Limite 429, erro 503, timeout, IDs inválidos ou Pages                           | Gerar                                          | Identificar regras locais, preservar itens e marcações, sem repetição automática                                    | Worker e componente com relógio simulado, zero POST de viagem no Pages                  |
| AC10 | 007b/c | Geração pendente                                                                | Alterar destino ou período                     | Descartar resposta antiga e impedir associação à nova viagem                                                        | Componente com respostas fora de ordem                                                  |
| AC11 | 007d   | Mala marcada                                                                    | Recarregar antes e depois de salvar            | Somente a salva reaparece com marcações. Cancelar substituição preserva a anterior                                  | Playwright com inspeção de aotp:travel e troca de idioma                                |
| AC12 | 007d   | Registro inválido ou gravação bloqueada                                         | Abrir ou salvar                                | Ignorar registro inválido, manter uso em memória e avisar se não salvou                                             | Vitest e componente com falha de armazenamento                                          |
| AC13 | 007d   | Mala salva e chave de terceiros                                                 | Excluir mala ou confirmar limpeza global       | Remover mala da memória e do navegador, preservar chave externa e, na exclusão individual, preferências e histórico | Playwright após recarga nos dois caminhos                                               |
| AC14 | 007d   | Ambos os idiomas e temas                                                        | Navegar por teclado, marcar itens e abrir chat | Foco visível, rótulos e avisos acessíveis, sem sobreposição ou rolagem horizontal indevida                          | Playwright e axe nos três navegadores, revisão manual em 320, 768 e 1440 px             |

- AOTP-007d — Salvamento voluntário, recuperação, atualização e exclusão. AC11–14 verificados com [testes de armazenamento](../src/features/localData.test.ts), [componente](../src/features/travel/Trip.test.tsx) e [Playwright](../tests/e2e/dashboard.spec.ts). Ver [ADR-014](adr/README.md).

- AOTP-007c — [Contrato de viagem](../shared/travel.ts) integrado ao Worker e ao painel. AC05 e AC07–10 verificados localmente com [Worker simulado](../worker/advice.test.ts), [componente](../src/features/travel/Trip.test.tsx) e [Playwright](../tests/e2e/dashboard.spec.ts). Modelo real pendente de autorização antes da publicação.

- AOTP-007b — [Mala local](../src/features/travel/Trip.tsx) bilíngue no dashboard. AC02, AC04 e AC06 verificados com [testes de componente](../src/features/travel/Trip.test.tsx) e [Playwright](../tests/e2e/dashboard.spec.ts).

- AOTP-007a — Intervalo e cobertura. [Função pura](../src/features/travel/coverage.ts) e [testes](../src/features/travel/coverage.test.ts) de AC01, AC03 e da lógica de AC02, AC04 e AC05. [Evidências](PROJECT_STATUS.md).

- AOTP-006 — RF15. Comparação em dois fusos com recuperação independente. [Evidências](PROJECT_STATUS.md).

- AOTP-005 — RF08–09. Perguntas contextuais e assistente bilíngue com contexto entre rotas. [Validação local e limites](PROJECT_STATUS.md).

- AOTP-004 — RF07 e RNF04–06. Vestuário com IA opcional, regras locais e medição bilíngue no Workers Free. [Evidências](PROJECT_STATUS.md).

- AOTP-003 — RF12–13 e RNF12. Cenários solares e meteorológicos com controle de movimento. [Evidências](PROJECT_STATUS.md).

- AOTP-002 — RF04–06, RF14, RF19 e RNF10. Previsão e indicadores por cidade, histórico e preferências locais. [Evidências](PROJECT_STATUS.md).

- AOTP-001 — busca real e base visual, RF01–03, RF10–11 e RF20. AC01–07 verificados. Evidências no [estado](PROJECT_STATUS.md).

### AOTP-001 · critérios verificados

Como visitante quero encontrar minha cidade e consultar o tempo atual. Depende da fase 00 e de acesso à Open-Meteo para validação ao vivo. Sem conta ou token.

- 001a — criar tokens, componentes acessíveis, tema, tradução e entrada centralizada com cenário inicial leve. Seguir [design](DESIGN_SYSTEM.md).
- 001b — integrar geocodificação e condições atuais conforme [contratos](ARCHITECTURE.md). Testes isolados podem usar fixtures. Produção usa apenas o provedor real.

| Aceite | Dado                      | Quando                     | Então                                                               | Teste                         |
| ------ | ------------------------- | -------------------------- | ------------------------------------------------------------------- | ----------------------------- |
| AC01   | Nome válido com homônimos | Digitar na busca           | Listar sugestões reais com região e país                            | Integração e consulta ao vivo |
| AC02   | Lista aberta              | Escolher cidade            | Mostrar condição, temperatura, sensação e hora local daquela cidade | E2E                           |
| AC03   | Resposta vazia            | Buscar cidade desconhecida | Informar ausência sem erro técnico                                  | Componente                    |
| AC04   | Provedor indisponível     | Repetir após falha         | Exibir erro e recuperar quando o provedor voltar                    | Integração                    |
| AC05   | Teclado                   | Usar setas, Enter e Escape | Permitir seleção e fechamento com foco previsível                   | E2E                           |
| AC06   | Resultado visível         | Alternar tema e idioma     | Atualizar textos e aparência sem perder cidade                      | Componente e E2E              |
| AC07   | Tela de 320 px            | Buscar e consultar         | Manter controles e resultado legíveis                               | E2E e revisão visual          |

- AOTP-000 — inicialização técnica. Ver evidências em [estado](PROJECT_STATUS.md).
