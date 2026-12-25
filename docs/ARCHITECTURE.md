# Arquitetura alvo

Em AOTP-002, App monta os provedores e a única tela. Search aguarda 300 ms de pausa, consulta até cinco localidades por termo e idioma e passa a seleção a Result. O cliente em src/features/weather/api.ts valida respostas com Zod e usa timeout de 8 s. TanStack Query separa consultas por chave, cancela requisições obsoletas, considera dados recentes por um minuto e atualiza condições a cada dez minutos com o cartão aberto. A nova tentativa após erro é manual. O relógio usa o fuso retornado pela API e o horário do dispositivo.

O Worker entrega arquivos e mantém o 404 JSON das rotas de API desconhecidas. O modo ai habilita Workers AI para vestuário, mala e interpretação de perguntas. Consulte [decisões](adr/README.md) e [tarefas](BACKLOG.md).

## Prévia da AOTP-008c

Result reutiliza o índice do dia local dos horários solares, o nome do destino e o estado da consulta meteorológica. OutfitCard fornece a mesma seleção traduzida e a mesma origem mostradas no cartão. Ao abrir o diálogo, [formatPreview](../src/features/sharing/formatPreview.ts) monta texto simples com campos explícitos e a data de `dataUpdatedAt` no fuso do destino.

[Preview](../src/features/sharing/Preview.tsx) guarda apenas o texto em estado local até fechar. A chave por cidade e idioma descarta o estado na troca de contexto. A abertura não consulta o Worker nem grava no navegador.

## Compartilhamento da AOTP-008d

[delivery.ts](../src/features/sharing/delivery.ts) verifica a presença de Web Share e, quando disponível, testa `canShare({ text })`. O clique chama a API escolhida com o texto da prévia. O componente ignora cliques repetidos e bloqueia as duas ações enquanto aguarda o resultado. O fechamento desmonta os controles, isolando o resultado de uma operação anterior da próxima abertura.

Cancelamento e falha mantêm a prévia aberta. Apenas Copiar chama `clipboard.writeText`. Se essa chamada falhar ou estiver indisponível, um campo de leitura recebe foco e seleciona o mesmo texto. Não há envio ao Worker, registro do conteúdo ou tentativa automática.

## Avisos da AOTP-008a e AOTP-008b

Result passa a previsão, o relógio do dashboard e o estado de erro da consulta a WeatherAlerts. O componente deriva os períodos com `deriveAlerts` e formata cada instante absoluto com `Intl.DateTimeFormat` no fuso da resposta. O deslocamento GMT distingue horas locais repetidas. Os horários vencidos saem na próxima atualização do relógio, a cada dez segundos. A troca de cidade desmonta o resultado anterior.

Os [avisos](../README.md#avisos-no-dashboard) não têm consulta, temporizador ou armazenamento próprios. Em falha de atualização, o painel mantém os períodos ainda válidos e sinaliza o uso da última previsão. O cartão da cidade exibe o horário da última atualização e a ação de nova tentativa.

## Mala da AOTP-007

Result monta Trip quando há previsão. O painel recebe a mesma resposta e o relógio do dashboard. Falhas iniciais usam a nova tentativa da previsão. Uma resposta válida sem dados diários permite montar uma lista básica. Não há outra consulta meteorológica.

`travel/coverage.ts` valida o intervalo inclusivo no fuso da cidade e limita a cobertura aos sete dias civis a partir de hoje. `shared/travel.ts` combina os básicos com os grupos de peças de `wardrobe` para mínima e máxima do período coberto, sem duplicatas. Usa a maior probabilidade de precipitação conhecida. Vento, UV e condição atuais não são extrapolados para a viagem.

Fora do Pages, o envio explícito do formulário válido chama POST /api/advice com purpose=travel, language, total e covered. O objeto summary com min, max e rainChance é obrigatório apenas com cobertura positiva e proibido nos demais casos. Ambos os lados validam contagens e faixas. O Worker usa a mesma origem, limite de tamanho, cota e timeout do vestuário. Registra evento travel, status e duração para pedidos validados.

A resposta contém apenas items com IDs únicos, todos os básicos e uma opção por grupo. As marcações prevalecem sobre a IA. A lista local permanece durante a espera e em erros, sem repetição automática. `useTravelAdvice` cancela a espera na edição e desmontagem, ignora respostas canceladas e associa sugestões à cobertura usada. A mudança de idioma traduz os IDs sem inferência adicional. Ver [ADR-013](adr/README.md).

As marcações ficam em memória por ID de item até o salvamento explícito. Trip e SavedPackingList usam Checklist. A mudança de idioma mantém os IDs. A troca de cidade desmonta o painel pela chave de Result. Editar as datas descarta o resultado anterior em memória. A entrada exibe a lista salva sem montar Result, consultar a previsão ou inferir. A limpeza global desmonta a lista e reinicia a sessão. [Operação](../README.md#preparar-a-mala) e [ADR-014](adr/README.md).

## Comparação da AOTP-006

A rota #/compare usa Search e History para preencher duas posições com IDs distintos. A seleção permanece em memória. Abrir o dashboard de uma das cidades e voltar restaura o par. Limpar dados locais também descarta o par.

O componente Comparison usa useQueries com as mesmas chaves de previsão do dashboard e atualização a cada dez minutos. Cada cartão trata carregamento, erro e nova tentativa individualmente. O resumo de diferença só aparece com as duas consultas válidas. O módulo comparison/normalize.ts usa um instante comum e o fuso de cada resposta para definir o dia civil. Valores ausentes aparecem como traço. Ver [ADR-011](adr/README.md).

## Perguntas e contexto da AOTP-005

Search diferencia nomes e perguntas por sinais de linguagem. O autocomplete consulta nomes após 300 ms. Perguntas reconhecidas aguardam envio explícito. O diálogo permanece montado entre entrada e dashboard. A navegação usa fragmentos #/ e #/forecast/ID com associação de cidades em memória, sem compartilhar conversas pela URL. A recarga retorna à entrada.

POST /api/interpret aceita texto de 2 a 300 caracteres e idioma. Compartilha com /api/advice as verificações de origem, tamanho, formato, timeout e o limite agregado. O modelo classifica tema, localidade, dia, idioma e tom. O contrato shared/intent.ts rejeita campos inesperados e exige que a cidade seja um trecho da pergunta. O modelo não executa ações. Respostas inválidas, falhas e cota esgotada levam ao interpretador local. O build pages não usa inferência.

O assistente resolve cidades pela geocodificação e reutiliza a consulta meteorológica do dashboard. A data é calculada no fuso do destino. Recomendações diárias usam a mínima e precipitação do dia. A conversa mantém até 24 mensagens em memória, a última intenção e a localidade. O histórico local guarda apenas cidades selecionadas. Ver [ADR-010](adr/README.md).

## Vestuário da AOTP-004

POST /api/advice aceita JSON de mesma origem até 1024 bytes. shared/outfit.ts limita a entrada a purpose=outfit, language, feels (°C), wind (km/h), uv, sky e rainChance (maior probabilidade nos três próximos horários). Cidade, coordenadas, texto livre e histórico ficam fora do corpo. A verificação de origem não autentica o cliente. O cartão mostra primeiro as regras locais e guarda respostas em memória por clima e idioma com validade de 30 minutos.

O modo ai configura AI e OUTFIT_LIMIT. Sem ambos o Worker retorna 503. O [limitador](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) aplica seis pedidos por minuto com chave compartilhada por localidade da rede. É aproximado e não garante um teto global. A espera termina em 15 s, sem cancelar necessariamente o consumo remoto. Logs da aplicação contêm evento, status e duração. O cliente aguarda até 16 s e não repete automaticamente a operação com falha.

O modelo escolhe uma peça por grupo permitido. Cliente e servidor validam ordem, compatibilidade e texto simples de até 230 caracteres. A validação estrutural não garante a exatidão da justificativa. A versão pages dispensa o endpoint por completo. Consulte ADR-004, ADR-005 e ADR-008.

## Cenários da AOTP-003

Result combina o dia civil do destino e o relógio do dashboard com a previsão existente. O módulo src/features/atmosphere/scene.ts usa uma janela visual de 30 minutos de cada lado do nascer e do pôr do sol. Na ausência desses horários, usa is_day. A direção do vento vem na mesma consulta. Sem previsão válida, a cena inicial permanece disponível.

Landscape desenha o relevo em SVG e distribui as cores por variáveis CSS. Particles usa Canvas 2D para chuva, neve e estrelas, com limite de 520 partículas, escala de pixels até 1,5 e intervalo mínimo de 32 ms entre desenhos. Pausa manual, movimento reduzido ou aba oculta interrompem a animação. O retorno só reativa os efeitos se nenhuma dessas condições prevalecer. A ausência de contexto 2D preserva o fundo vetorial e os dados.

## Responsabilidades

- Rotas atuais — #/, #/forecast/ID e #/compare. A mala fica dentro da previsão. Configurações e privacidade são extensões previstas.
- src/features agrupa search, weather, atmosphere, outfit, assistant, comparison, travel, alerts, sharing e settings. Componentes consomem serviços tipados. Elementos genéricos em src/components não dependem de funcionalidades.
- src/features/localData.ts valida as preferências e cidades antes da leitura. TanStack Query mantém dados remotos temporariamente em memória. Zod valida fronteiras. i18next e react-i18next traduzem por chave. React Router está previsto para as novas páginas.
- worker recebe /api/* na mesma origem. Sem login. Rotas desconhecidas retornam 404 JSON. IA somente no servidor, sem acesso arbitrário a URLs ou ferramentas.

## Exemplo de operação e contratos futuros

1. Uma busca por nome consulta [Geocoding](https://open-meteo.com/en/docs/geocoding-api) com termo e idioma. Após seleção, guardar ID, nome, região, país, coordenadas e fuso. Cancelar resultados obsoletos. Não gravar perguntas no histórico.
2. Consultar [previsão](https://open-meteo.com/en/docs) e [ar](https://open-meteo.com/en/docs/air-quality-api) em paralelo, com chaves por ID e coordenadas. O ar usa US AQI e atualização a cada 30 minutos. Falha isolada oferece nova tentativa. A previsão usa instantes Unix, fuso IANA do destino e o próximo horário cheio. A janela diária de oito dias mantém sete visíveis na virada da data. Para identificar o dia civil, usar o meio do período diário da API, evitando deslocamento de data por mudança do horário de verão.
3. Perguntas livres usam POST /api/interpret com texto e idioma. Retorno estruturado com intenção, uma localidade e um dia ou pedido de esclarecimento. Validar datas e resolver cidades na API antes de responder.
4. A mala usa o contrato de viagem acima. A cobertura e as datas são calculadas pelo cliente.
5. Proposta inicial de timeout de 8 s para clima e 15 s para IA. Erros com código estável e mensagem localizada pelo cliente. Tratar 400, 413, 429, 502, 503 e 504. Não repetir inferência automaticamente. Com falha, oferecer regras locais identificadas ou indicar indisponibilidade. Medir latência, erro e consumo agregado sem registrar entrada, localização ou conversa.

## Dados e privacidade

AOTP-002 usa aotp:settings e aotp:history no localStorage. Guardar apenas tema, idioma, pausa e as dez últimas localidades escolhidas com ID, nome, região, país e coordenadas. Sem termos livres ou dados meteorológicos persistidos. Descartar itens inválidos, manter válidos e operar em memória quando o navegador bloquear acesso. A exclusão global com confirmação apaga só chaves próprias e limpa o cache da sessão.

AOTP-007d usa `aotp:travel` com version 1, cityId, destination, start, end, items e checked. O esquema estrito em `localData.ts` exige datas ordenadas, catálogo conhecido, itens únicos, básicos presentes e marcações contidas na lista. A leitura aceita viagens passadas para consulta. Erros de gravação e exclusão mantêm a lista na tela e exibem aviso. O painel compara a cópia lida com a armazenada antes de alterar os dados. Essa conferência não é uma transação entre abas.

## Operação

Publicação principal em Cloudflare Workers com Static Assets conforme [ADR-009](adr/README.md). Prévia estática anterior no GitHub Pages conforme [ADR-008](adr/README.md). Antes de ativar IA medir uma amostra de perguntas nos dois idiomas, registrar neurônios por operação e testar bloqueio de cota. Validar retenção, termos do modelo e licenças. Sem migração de base existente. Se uma integração falhar, desativar o adaptador afetado e manter o fluxo convencional. Reverter regressões por versão testada, sem apagar dados locais.
