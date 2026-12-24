# Arquitetura alvo

Em AOTP-001, App monta os provedores e a única tela. Search aguarda 300 ms de pausa, consulta até cinco localidades por termo e idioma e passa a seleção a Result. O cliente em src/features/weather/api.ts valida respostas com Zod e usa timeout de 8 s. TanStack Query separa consultas por chave, cancela requisições obsoletas, considera dados recentes por um minuto e atualiza condições a cada dez minutos com o cartão aberto. A nova tentativa após erro é manual. O relógio usa o fuso retornado pela API e o horário do dispositivo.

O Worker entrega arquivos e mantém o 404 JSON das rotas de API desconhecidas. Roteamento, persistência, indicadores e IA são evoluções planejadas. Consulte [decisões](adr/README.md) e [tarefas](BACKLOG.md).

## Responsabilidades

- src/app organiza rotas e provedores. Rotas previstas — /, /weather/:cityId, /compare, /travel, /settings e /privacy.
- src/features agrupa search, weather, atmosphere, outfit, assistant, comparison, travel, alerts, sharing e settings. Componentes consomem serviços tipados. Elementos genéricos em src/components não dependem de funcionalidades.
- src/lib concentra clientes e armazenamento. TanStack Query mantém dados remotos temporariamente em memória. Zod valida fronteiras. i18next e react-i18next traduzem por chave. React Router gerencia navegação.
- worker recebe /api/* na mesma origem. Sem login. Antes da integração, rotas desconhecidas retornam 404 JSON. IA somente no servidor, sem acesso arbitrário a URLs ou ferramentas.

## Exemplo de operação e contratos futuros

1. Uma busca por nome consulta [Geocoding](https://open-meteo.com/en/docs/geocoding-api) com termo e idioma. Após seleção, guardar ID, nome, região, país, coordenadas e fuso. Cancelar resultados obsoletos. Não gravar perguntas no histórico.
2. Consultar [previsão](https://open-meteo.com/en/docs) e [qualidade do ar](https://open-meteo.com/en/docs/air-quality-api) em paralelo por coordenadas e fuso local. Normalizar unidades, timestamps e valores nulos. Manter previsão mesmo se qualidade do ar falhar. Deduplicar GETs e repetir no máximo uma vez em falhas transitórias. Respeitar 429. Mostrar idade do cache.
3. Perguntas livres usam POST /api/interpret com texto e idioma. Retorno estruturado com intenção, localidades e intervalo ou pedido de esclarecimento. Validar datas e resolver cidades na API antes de responder.
4. POST /api/advice recebe finalidade (outfit, chat ou travel), idioma, resumo meteorológico validado, intervalo e pergunta opcional. Retorna texto, itens e período coberto. Validar esquema, tamanho e valores nos dois sentidos. Exibir texto simples. Nenhuma escrita remota. Limitar taxa e tamanho antes da inferência, rejeitar origens não permitidas, não usar entrada como instrução privilegiada.
5. Proposta inicial de timeout de 8 s para clima e 15 s para IA. Erros com código estável e mensagem localizada pelo cliente. Tratar 400, 413, 429, 502, 503 e 504. Não repetir inferência automaticamente. Com falha, oferecer regras locais identificadas ou indicar indisponibilidade. Medir latência, erro e consumo agregado sem registrar entrada, localização ou conversa.

## Dados e privacidade

localStorage com prefixo aotp: e chaves settings, history, last-city, travel (salvamento voluntário) e schema-version. Limite de dez cidades recentes. Preferências e mala duram até remoção ou limpeza do navegador. Validar versão na leitura, migrar formatos conhecidos sem descartar dados válidos e usar memória em caso de bloqueio ou corrupção. Apagar somente chaves próprias. Chat só em memória da aba. Compartilhar apenas por ação explícita, com prévia sem conversa. Explicar processamento externo e atribuir dados a Open-Meteo, GeoNames e CAMS conforme fonte.

## Operação

Prévia estática no GitHub Pages conforme [ADR-008](adr/README.md). Antes de ativar IA medir uma amostra de perguntas nos dois idiomas, registrar neurônios por operação e testar bloqueio de cota. Validar retenção, termos do modelo e licenças. Sem migração de base existente. Se uma integração falhar, desativar o adaptador afetado e manter o fluxo convencional. Reverter regressões por versão testada, sem apagar dados locais.
