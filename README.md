# All Over the Place

Aplicação meteorológica de portfólio em desenvolvimento. A versão 1.0 reunirá previsão mundial, sugestões de roupas, chat, comparação de cidades e planejamento de viagens em português e inglês.

**AOTP-002** — pesquisa mundial, condições atuais, próximas 24 horas e sete dias com máximas, mínimas e chance de precipitação. Digite pelo menos duas letras, confira a região e o país e escolha uma cidade por clique ou com as setas e Enter. Escape fecha as sugestões. O resultado mostra temperatura, sensação térmica, condição e hora no destino. Use os controles superiores para trocar tema e idioma.

A consulta requer internet. O navegador envia o termo e o idioma à [busca da Open-Meteo](https://open-meteo.com/en/docs/geocoding-api), baseada em [GeoNames](https://www.geonames.org/), e as coordenadas escolhidas à [API de previsão](https://open-meteo.com/en/docs). As coordenadas da cidade também são enviadas à [API de qualidade do ar](https://open-meteo.com/en/docs/air-quality-api). A escala exibida é US AQI, com dados CAMS via Open-Meteo. Um traço indica medição indisponível. A falha do índice não impede a consulta da previsão.

Sem login. O botão de histórico ao lado da busca permite reabrir e excluir cidades. O navegador guarda as dez últimas cidades selecionadas e as preferências de idioma, tema e movimento. Use **Limpar dados locais** no histórico para remover esses registros e restaurar os padrões. Se o armazenamento estiver bloqueado, as escolhas ficam somente na aba até a recarga.

## Execução local

Use Node.js 24.x, npm 11 e Git na raiz do repositório. No Windows com execução de scripts restrita use npm.cmd e npx.cmd.

```sh
npm ci
npm run dev
```

Abra a URL exibida pelo Vite. Para encerrar use Ctrl+C. A base funciona sem conta Cloudflare, cartão ou arquivo de ambiente. Não coloque credenciais em variáveis VITE_*, que são públicas. O arquivo .env.example documenta a configuração. Nunca versione .env ou .dev.vars.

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

## Mapa

- src/ — React, Tailwind e testes de componentes.
- worker/ — entrada do Worker local. Rotas desconhecidas da API retornam 404.
- tests/e2e/ — verificações do build em três navegadores.
- [Especificação](docs/PRD.md) e [direção visual](docs/DESIGN_SYSTEM.md).
- [Arquitetura](docs/ARCHITECTURE.md) e [decisões e limites financeiros](docs/adr/README.md).
- [Roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), [estado](docs/PROJECT_STATUS.md) e [changelog](CHANGELOG.md).

A próxima entrega é AOTP-003, com cenários dinâmicos.

## [Prévia no GitHub Pages](https://erikeibers.github.io/all-over-the-place/)

Execute `npm run build:pages` para gerar a interface estática em `dist/pages` com a base `/all-over-the-place/`. O Worker não faz parte dessa hospedagem. Para testar localmente, use `npx vite preview --mode pages` e abra o caminho do projeto.

Pushes e pull requests apenas verificam o código. Para publicar uma versão autorizada, selecione GitHub Actions como origem do Pages e execute manualmente o fluxo Verificação na main. Após os testes, o fluxo envia somente o artefato estático. Confira a revisão publicada e consulte uma cidade na URL acima. Se houver regressão, após autorização restaure o código estável por reversão no Git e repita a publicação. Na ausência de versão anterior, o responsável pode retirar a prévia nas configurações do Pages.
