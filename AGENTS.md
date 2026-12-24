# Acordos de All Over the Place

Comunique-se em português brasileiro. Leia [estado](docs/PROJECT_STATUS.md), [tarefa](docs/BACKLOG.md) e git status antes de mudanças. Preserve alterações locais. Use Conventional Commits. Solicite autorização para operações destrutivas, push, merge e publicação. O destino principal é Cloudflare Workers com Static Assets. Siga o README e compile com npm run build:ai após npm run check. A prévia AOTP-002 permanece no GitHub Pages. Valide com npm run build:pages. Cada nova publicação manual requer autorização.

- Na raiz com Node 24, execute npm ci, npx playwright install chromium firefox webkit e npm run dev. Valide com npm run check. Para mudanças focadas use npm test, npm run typecheck, npm run lint e npm run build. npm run test:e2e usa o build já gerado. Formate com npm run format.
- npm run build:ai compila o Worker com bindings sem inferência. npm run dev:ai pode consumir cota remota. Use somente com autorização em Workers Free. Mantenha CI e testes sem chamadas reais de IA.
- Siga [arquitetura](docs/ARCHITECTURE.md) e [design](docs/DESIGN_SYSTEM.md). React e TypeScript no cliente, Worker isolado no servidor. Sem banco, login, cartão, serviços pagos ou dados fictícios em produção. Não exponha segredos, perguntas ou histórico em logs.
- Mova IDs entre seções de docs/BACKLOG.md. Registre fase, data, validações, bloqueios e próximo passo em docs/PROJECT_STATUS.md. Ligue metas ao roadmap, decisões numeradas a docs/adr e alterações observáveis ao changelog. Atualize comandos aqui e no README.
- Revise diff e arquivos novos, falhas, acessibilidade, segurança, responsividade e regressões. Informe aprovado, falhou, não aplicável e não executado com motivos. Aceite pendente mantém a tarefa aberta.
