# Backlog e matriz de testes

Mover cada linha entre seções, mantendo ID. P0 desbloqueia outras entregas, P1 completa funcionalidades e P2 fecha a versão. Todas obrigatórias. [Requisitos](PRD.md) · [dependências](ROADMAP.md).

## Atual

Nenhuma implementação em curso. Próxima tarefa pronta para seleção.

## A fazer

| ID       | Prioridade | Aceite                                                                                                                    | Evidência esperada                                                                                            |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| AOTP-001 | P0         | Busca real e base visual. RF01–03, RF10–11, RF20                                                                          | AC01–07 abaixo                                                                                                |
| AOTP-002 | P0         | RF04–06, RF14, RF19, RNF10. Ao trocar cidade, atualizar previsão e histórico. Permitir limpeza mesmo com dados inválidos. | Unitários de fuso, leitura e expurgo. Integração com qualidade do ar indisponível. E2E de recarga e exclusão. |
| AOTP-003 | P1         | RF12–13, RNF12. Mudança de clima e de horário altera o cenário e movimento reduzido pausa efeitos.                        | Testar mapeamento de condições, snapshots visuais e preferência emulada.                                      |
| AOTP-004 | P0         | RF07, RNF04–06. Validar modelo gratuito, consumir via Worker e apresentar regras locais em timeout ou cota.               | Testes de contrato, entrada excessiva, 429, saída inválida e medição de uso com provedor real.                |
| AOTP-005 | P1         | RF08–09. Pergunta ambígua pede cidade, mudança de rota preserva contexto da aba.                                          | Integração de intenções e E2E bilíngue com pergunta fora do escopo.                                           |
| AOTP-006 | P1         | RF15. Exibir duas cidades com fusos diferentes e preservar resultado válido se outra consulta falhar.                     | Testes de normalização e E2E parcial.                                                                         |
| AOTP-007 | P1         | RF16. Validar ordem de datas, período parcial e ausência total de cobertura.                                              | Unitários de intervalos e E2E de checklist salvo mediante escolha.                                            |
| AOTP-008 | P1         | RF17–18. Indicar natureza dos avisos e copiar quando compartilhamento nativo faltar.                                      | Testar limiares documentados, cancelamento e conteúdo compartilhado.                                          |
| AOTP-009 | P2         | RF19–20, RNF01–12. Revisar UI, dados, segurança, desempenho e resiliência.                                                | Relatório por navegador, axe, teclado, leitor de tela, Lighthouse, testes de falha e auditoria do bundle.     |
| AOTP-010 | P2         | Revalidar RF01–20 e RNF01–12. Confirmar licenças, custos e documentação.                                                  | Checklist de release, instalação limpa e suíte completa. Não publicar.                                        |

## Primeira entrega para $implementar · AOTP-001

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

## Concluídas

- AOTP-000 — inicialização técnica. Ver evidências em [estado](PROJECT_STATUS.md).
