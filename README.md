# All Over the Place

Aplicação meteorológica de portfólio em desenvolvimento. A versão 1.0 reunirá previsão mundial, sugestões de roupas, chat, comparação de cidades e planejamento de viagens em português e inglês.

**Fase 00** — base técnica local. A página provisória confirma que o React está ativo. Não há previsão, IA ou serviços remotos conectados nesta fase.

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

A próxima entrega é AOTP-001, da pesquisa à previsão atual. A primeira publicação depende da versão completa e de autorização. Não existe deploy automático.
