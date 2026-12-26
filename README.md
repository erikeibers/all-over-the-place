# All Over the Place

**[Acessar o site](https://all-over-the-place.erikeibers.workers.dev/)**

Consulte a previsão do tempo em qualquer cidade e veja o que vestir de acordo com a sensação térmica, o vento, a chuva e o índice UV. Disponível em português e inglês.

## Como usar

A previsão cobre as próximas 24 horas e sete dias, com máximas, mínimas e chance de precipitação. Digite pelo menos duas letras, confira a região e o país e escolha uma cidade por clique ou com as setas e Enter. Escape fecha as sugestões. O resultado mostra temperatura, sensação térmica, condição e hora no destino. Use os controles superiores para trocar tema e idioma. A paisagem acompanha o clima e os horários solares do destino. O botão no rodapé pausa os efeitos. Quando o sistema solicita movimento reduzido, a cena fica estática e esse botão fica oculto.

A consulta requer internet. O navegador envia o termo e o idioma à [busca da Open-Meteo](https://open-meteo.com/en/docs/geocoding-api), baseada em [GeoNames](https://www.geonames.org/), e as coordenadas escolhidas à [API de previsão](https://open-meteo.com/en/docs). As coordenadas da cidade também são enviadas à [API de qualidade do ar](https://open-meteo.com/en/docs/air-quality-api). A escala exibida é US AQI, com dados CAMS via Open-Meteo. Um traço indica medição indisponível. A falha do índice não impede a consulta da previsão.

Sem login. O botão de histórico ao lado da busca permite reabrir e excluir cidades. O navegador guarda as dez últimas cidades selecionadas e as preferências de idioma, tema e movimento. Use **Limpar dados locais** no histórico para remover esses registros e restaurar os padrões. Se o armazenamento estiver bloqueado, as escolhas ficam somente na aba até a recarga.

## Execução local

Use Node.js 24.x, npm 11 e Git na raiz do repositório. No Windows com execução de scripts restrita use npm.cmd e npx.cmd.

```sh
npm ci
npm run dev
```

Abra a URL exibida pelo Vite. Para encerrar use Ctrl+C. A base funciona sem conta Cloudflare, cartão ou arquivo de ambiente. Não coloque credenciais em variáveis VITE_*, que são públicas. O arquivo .env.example documenta a configuração. Nunca versione .env ou .dev.vars.

## Comparar cidades

Abra **Comparar cidades** na entrada ou no dashboard. Se já estiver vendo uma previsão, ela preenche a primeira posição. Escolha outra cidade pela busca ou pelo histórico. Use o botão com lápis no cartão para trocar a cidade e **Ver previsão completa** para abrir o dashboard.

Cada cartão mostra o dia e o relógio local com deslocamento GMT. Mínima, máxima e chance de precipitação correspondem ao dia de cada destino. Se uma previsão falhar, use **Tentar novamente** no cartão afetado. A seleção do par fica na aba até recarregar a página. As cidades entram individualmente no histórico.

## Preparar a mala

Na previsão da cidade, abra **Preparar a mala**, informe **Ida** e **Volta** nas datas locais do destino e escolha **Montar lista**. A contagem inclui os dois dias. Veja quantos dias têm previsão e quais ficam descobertos. A lista combina itens básicos com roupas para as temperaturas mínima e máxima dos dias cobertos. Sem cobertura, aparecem apenas os básicos.

A lista local aparece imediatamente. Fora do Pages, **Montar lista** solicita uma seleção ao Worker. No modo ai, a Cloudflare recebe a finalidade, o idioma, a duração, o número de dias cobertos, as opções permitidas e, quando houver cobertura, temperaturas extremas e maior chance de chuva conhecida. A solicitação da mala não inclui cidade, coordenadas, datas exatas, histórico ou conversa.

Marque os itens mesmo enquanto a IA responde. Uma sugestão validada pode substituir peças ainda desmarcadas. Se a IA falhar, a lista local continua disponível. Recolher o painel ou trocar o idioma preserva as marcações. Editar as datas, sair da previsão ou recarregar a página descarta mudanças que você ainda não salvou.

Use **Salvar mala** para guardar uma lista neste navegador. O site pede confirmação antes de substituir outra viagem. Na tela inicial, abra **Mala salva** para recuperar destino, datas, itens e marcações sem consultar a previsão. Use **Atualizar mala** para guardar mudanças ou **Excluir mala** para remover só a lista. **Limpar dados locais** no histórico também apaga a mala.

Qualquer pessoa com acesso ao mesmo perfil do navegador pode ler a mala. Ela fica disponível até a exclusão, substituição ou limpeza do armazenamento. Cada endereço do site tem seu próprio armazenamento. Se o navegador impedir a gravação, um aviso aparece e você pode continuar usando a lista na tela.

## Assistente do tempo

Na barra de busca, digite uma pergunta como **Vai chover em Lisboa amanhã?** e pressione Enter. O balão de conversa também abre o assistente. Se houver várias localidades, escolha a região e o país. Experimente continuar com **E depois de amanhã?** ou **What should I wear?**. Para datas específicas, prefira AAAA-MM-DD. A previsão cobre hoje e os seis dias seguintes no destino.

A interpretação local cobre expressões comuns em português e inglês. No modo ai, o Worker pode enviar a pergunta atual e o idioma à Cloudflare para interpretar o pedido. Evite informações pessoais. As previsões vêm da Open-Meteo. A conversa fica na memória da aba e termina ao recarregar a página ou apagar a conversa. A cidade escolhida pode aparecer no histórico local.

## O que vestir agora

O dashboard sugere peças com ícones e uma explicação em português ou inglês. As regras locais funcionam assim que há previsão, inclusive no GitHub Pages. Uma sugestão validada da IA substitui a local quando disponível. A origem aparece no cartão.

Para desenvolvimento com inferência real, use uma conta Workers Free, autentique com npx wrangler login e execute npm run dev:ai. Esse modo consome a [cota da Cloudflare](https://developers.cloudflare.com/workers-ai/platform/pricing/). Para a sugestão automática de vestuário, o modelo recebe apenas idioma, finalidade, condições climáticas e opções de roupas. npm run build:ai compila com os bindings sem publicar. A execução padrão dispensa IA remota.

## Avisos no dashboard

Depois de escolher uma cidade, consulte **Avisos para as próximas 24 horas** abaixo dos indicadores. Os avisos são informativos e não oficiais. Cada horário inclui a data local e o deslocamento GMT do destino, inclusive quando a mesma hora ocorre duas vezes na mudança de horário.

Tempestade (códigos 95, 96 e 99), neve (71, 73, 75, 77, 85 e 86) e precipitação congelante (56, 57, 66 e 67) têm prioridade. Nos demais casos, uma probabilidade de precipitação entre 50% e 100% gera um aviso de possível precipitação. O percentual indica probabilidade, sem estimar intensidade.

Horários consecutivos do mesmo tipo formam um período até a última ocorrência prevista. Lacunas separam períodos. A cobertura completa exige 24 registros horários consecutivos com código conhecido e probabilidade válida. Dados parciais ainda podem gerar avisos. Sem nenhum dado utilizável, a avaliação fica indisponível.

Se a atualização falhar, o painel informa que usa a última previsão disponível. Use **Tentar novamente** no cartão da cidade para atualizar a previsão e os avisos juntos.

## Prévia de compartilhamento

No cartão de roupa, escolha **Revisar previsão e roupa**. Confira a cidade, a última consulta no horário do destino, as condições atuais, os dados disponíveis de hoje e as peças sugeridas. A prévia indica se a atualização falhou e se a sugestão veio das regras locais ou da IA.

O texto fica em memória e permanece igual enquanto você revisa. Para conferir uma sugestão que chegou depois, feche com Escape ou pelo botão **Fechar prévia** e abra novamente. A prévia exclui conversa, histórico, mala, coordenadas e justificativa da IA.

Quando disponível, **Compartilhar** abre as opções do dispositivo com o texto revisado. O repasse ao dispositivo não confirma recebimento pelo destinatário. Se você cancelar, a prévia continua aberta e nada é copiado automaticamente.

Use **Copiar** para levar o mesmo texto à área de transferência. Se o navegador bloquear a cópia, selecione o texto no campo e use a opção de cópia do dispositivo ou Ctrl+C (⌘C no Mac).

## Verificação

```sh
npx playwright install chromium firefox webkit
npm run check
```

Em Linux limpo, use npx playwright install --with-deps chromium firefox webkit. O Playwright inicia o preview em 127.0.0.1 na porta 4173. Mantenha essa porta livre.

| Comando              | Uso                                                           |
| -------------------- | ------------------------------------------------------------- |
| npm run format       | Formatar o projeto                                            |
| npm run format:check | Verificar formatação                                          |
| npm run lint         | Executar ESLint sem avisos                                    |
| npm run typecheck    | Validar tipos da aplicação, ferramentas, testes e Worker      |
| npm test             | Executar Vitest e Testing Library                             |
| npm run build        | Compilar com Vite e Cloudflare                                |
| npm run preview      | Servir o build local                                          |
| npm run test:e2e     | Executar Playwright e axe após o build                        |
| npm run check        | Executar todas as verificações locais na ordem de dependência |

### Lighthouse mobile

Com Node 24 e Chromium do Playwright instalados, execute na raiz, fora da regressão. Use o build padrão sem bindings de IA. A instalação das ferramentas fica isolada em `scripts/lighthouse/node_modules`.

```sh
npm install --prefix scripts/lighthouse --no-save --ignore-scripts --no-audit --no-fund lighthouse@13.9.1 puppeteer-core@26.3.0
npm run build
npm run preview -- --host 127.0.0.1 --port 4187 --strictPort
```

Em outro terminal, defina `CHROMIUM_PATH` com o executável do Chromium Headless Shell da versão instalada. Exemplo para PowerShell com a revisão 1260 do Playwright no Windows.

```powershell
$env:CHROMIUM_PATH = "$env:LOCALAPPDATA\ms-playwright\chromium_headless_shell-1260\chrome-headless-shell-win64\chrome-headless-shell.exe"
node scripts/lighthouse/measure.mjs
```

O [roteiro](scripts/lighthouse/measure.mjs) usa perfis novos e intercepta a Open-Meteo com dados de teste. Executa três navegações por tela, valida a previsão após a busca e falha se a mediana de qualquer tela ficar abaixo de 90. O diagnóstico de cache de navegação, de peso zero, fica desativado para preservar o estado da aba. Guarde os JSONs de `test-results/performance/` antes de executar Playwright, que limpa essa pasta. Encerre o preview com Ctrl+C. [Resultados e limites da medição](docs/PROJECT_STATUS.md#aotp-009d--desempenho--26122026).

## Licenças e créditos

Projeto pessoal ou educacional sem promoção comercial. A [revisão da candidata 1.0](docs/AOTP-010.md) registra as cotas, os testes e as ressalvas de acessibilidade.

Dados da [Open-Meteo](https://open-meteo.com/) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), localidades do [GeoNames](https://www.geonames.org/) e qualidade do ar do [CAMS ENSEMBLE via Open-Meteo](https://open-meteo.com/en/docs/air-quality-api). O aplicativo traduz e formata valores, agrupa horários e calcula avisos e recomendações próprios. A licença dos dados e os [termos de uso da API gratuita](https://open-meteo.com/en/terms) têm escopos distintos.

**Built with Llama** · [Llama 3.3 Community License](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/LICENSE) · [Uso aceitável](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/USE_POLICY.md). O modo de IA utiliza inferência hospedada na Cloudflare.

Cada build gera `licenses.md` com os avisos das bibliotecas JavaScript incluídas. A [licença da Plus Jakarta Sans](public/plus-jakarta-sans-license.txt) acompanha a fonte. Os avisos de terceiros não concedem licença sobre o código próprio.

## Mapa

- src/ — React, Tailwind e testes de componentes.
- worker/ — entrada do Worker local. Rotas desconhecidas da API retornam 404.
- tests/e2e/ — verificações do build em três navegadores.
- [Especificação](docs/PRD.md) e [direção visual](docs/DESIGN_SYSTEM.md).
- [Arquitetura](docs/ARCHITECTURE.md) e [decisões e limites financeiros](docs/adr/README.md).
- [Roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), [estado](docs/PROJECT_STATUS.md) e [changelog](CHANGELOG.md).

Acompanhe a versão ativa em [Deployments](https://github.com/erikeibers/all-over-the-place/deployments/production). A prévia anterior do GitHub Pages segue na AOTP-002.

## Publicação principal na Cloudflare

O frontend, /api/advice e /api/interpret usam a mesma origem. O navegador consulta a Open-Meteo diretamente. A IA usa a cota compartilhada de Workers Free. O histórico do Pages permanece no navegador na origem anterior.

1. Confirme conta, plano, autorização da revisão e versão anterior. Execute npm run check e depois npm run build:ai. O build padrão não inclui a IA.
2. Confira o artefato com npx wrangler deploy --dry-run --config dist/all_over_the_place/wrangler.json. Verifique AI, OUTFIT_LIMIT e dist/client. Não inclua segredos ou arquivos de desenvolvimento.
3. Cada push na main inicia o [fluxo Verificação](.github/workflows/check.yml). Após npm run check, o job workers compila em modo ai, simula o envio, confirma a revisão da main e publica somente essa revisão. O [ambiente production](https://github.com/erikeibers/all-over-the-place/settings/environments) aceita a branch main e requer os segredos CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN. Restrinja o token à conta de destino e às permissões necessárias para Workers Scripts e Workers AI. [Guia da Cloudflare](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/).
4. O script scripts/verify-deployment.mjs compara o JavaScript publicado com o build e verifica se as duas rotas recusam GET com 405, sem inferência. Se a verificação falhar após o envio, confira primeiro a versão ativa no painel. Uma falha no teste não desfaz o deploy. Se faltarem segredos, configure-os e repita apenas o job com falha da revisão atual. Em erro de TLS ou falhas persistentes da API, interrompa novas publicações e examine o estado do domínio e os eventos no painel.
5. Para recuperar uma versão anterior, o responsável pode restaurá-la em Deployments após autorização. Na primeira publicação não há versão anterior do Worker. Nesse caso mantenha a prévia estática disponível e peça autorização antes de desativar o endereço. Não há banco nem migração.

## [Prévia no GitHub Pages](https://erikeibers.github.io/all-over-the-place/)

Execute `npm run build:pages` para gerar a interface estática em `dist/pages` com a base `/all-over-the-place/`. O Worker não faz parte dessa hospedagem. Para testar localmente, use `npx vite preview --mode pages` e abra o caminho do projeto.

Pull requests e pushes fora da main apenas verificam o código. Para atualizar somente a prévia estática com autorização, selecione GitHub Actions como origem do Pages e execute manualmente o fluxo Verificação na main. Após os testes, o fluxo envia somente o artefato estático. Confira a revisão publicada e consulte uma cidade na URL acima. Se houver regressão, após autorização restaure o código estável por reversão no Git e repita a publicação. Na ausência de versão anterior, o responsável pode retirar a prévia nas configurações do Pages.
