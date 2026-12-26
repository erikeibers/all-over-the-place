# All Over the Place · especificação 1.0

Projeto pessoal ou educacional de acesso mundial em português brasileiro e inglês, sem promoção comercial. A pessoa consulta a previsão e decide o que vestir, se precisa ajustar uma atividade ou o que levar na mala. A prévia AOTP-001 foi autorizada no GitHub Pages antes do lançamento completo da versão 1.0. A inicialização foi autorizada em 24/12/2026. Implementação funcional e publicação são etapas distintas.

## Jornadas e aceite

Um visitante pesquisa pelo nome ou faz uma pergunta, escolhe entre localidades possíveis e recebe previsão, avisos e sugestão de roupa. Um viajante compara destinos e escolhe um período para montar uma mala. Ambos podem perguntar ao assistente em qualquer página. Não há perfis persistentes.

| ID   | Resultado verificável                                                                                                                         |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| RF01 | A entrada mostra nome, busca centralizada e cenário animado. A previsão aparece só após consulta.                                             |
| RF02 | Sugestões mostram cidade, região e país. Homônimos exigem escolha, inclusive por teclado.                                                     |
| RF03 | Dashboard mostra condição, temperatura, sensação e hora local da cidade escolhida.                                                            |
| RF04 | Mostra as próximas 24 horas disponíveis, respeitando virada de data e fuso do destino.                                                        |
| RF05 | Sete dias incluem hoje, mínimas, máximas e precipitação.                                                                                      |
| RF06 | Mostra umidade, vento, pressão, UV, qualidade do ar, nascer e pôr do sol. Distingue zero de ausência.                                         |
| RF07 | Texto e ícones sugerem peças e acessórios usando apenas o clima.                                                                              |
| RF08 | A pesquisa entende cidade, data e intenção em linguagem natural ou pede esclarecimento.                                                       |
| RF09 | Chat flutuante global adapta idioma e tom, mantém contexto na sessão e redireciona assuntos alheios a clima, vestuário, atividades e viagens. |
| RF10 | Interface e mensagens de erro completas em pt-BR e en.                                                                                        |
| RF11 | Tema claro, escuro ou seguindo o sistema.                                                                                                     |
| RF12 | Fundo acompanha clima e hora da cidade, independentemente do fuso do aparelho.                                                                |
| RF13 | Sol, nuvens, neve e chuva animados, com opção estática.                                                                                       |
| RF14 | Histórico local permite consultar e remover as últimas dez cidades, sem duplicatas.                                                           |
| RF15 | Comparação de ao menos duas cidades identifica unidades e horários locais.                                                                    |
| RF16 | Destino e intervalo válidos geram checklist por IA. Exibir cobertura parcial e não inventar previsões.                                        |
| RF17 | Avisos internos indicam condição prevista, período e caráter não oficial.                                                                     |
| RF18 | Compartilhar previsão e look pelo dispositivo ou copiar conteúdo sem histórico nem conversa.                                                  |
| RF19 | Configurações permitem alterar idioma, tema, movimento e apagar dados locais.                                                                 |
| RF20 | Carregamento, vazio, erro e nova tentativa distinguíveis. Falhas parciais preservam dados válidos.                                            |

## Critérios de qualidade

| ID    | Meta para lançamento                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | De 320 px a desktop sem perda de controles ou rolagem horizontal indevida.                                                |
| RNF02 | WCAG 2.2 AA aplicável, com revisão manual de teclado, foco, contraste e leitor de tela.                                   |
| RNF03 | Lighthouse mobile ≥ 90 em desempenho na entrada e dashboard. Mediana de três execuções no build em condições registradas. |
| RNF04 | Nenhuma credencial no cliente ou no Git. Validar entradas no servidor.                                                    |
| RNF05 | R$ 0 por mês, sem cartão, inclusive na contingência.                                                                      |
| RNF06 | Com IA indisponível, preservar busca convencional, previsão e recomendação por regras.                                    |
| RNF07 | Fluxos principais passam em Chromium, Firefox e WebKit.                                                                   |
| RNF08 | Verificar paridade das chaves e ausência de texto sem tradução nos dois idiomas.                                          |
| RNF09 | Formatação, lint, tipos, testes e build aprovados.                                                                        |
| RNF10 | Exclusão local verificável e operação em memória quando o armazenamento falhar.                                           |
| RNF11 | Registrar contagens, latência e categorias de falha sem conteúdo pessoal.                                                 |
| RNF12 | Preferência do sistema ou opção manual de movimento reduzido interrompe efeitos dispensáveis.                             |

## Limites e hipóteses

Sem login, banco, sincronização, favoritos, GPS automático, perfis de estilo, imagens por IA, alertas oficiais, push, PWA, app nativo, anúncios ou monetização. Tráfego inicial baixo é uma hipótese. A finalidade não comercial foi confirmada pelo responsável na [AOTP-010](AOTP-010.md). Reavaliar os termos antes de mudar a finalidade. Sem prazo definido. O vídeo de referência não pôde ser verificado. O escopo acima e a referência [WhetherWear](https://www.whetherwear.com/) orientam o produto.

Meta proposta de usabilidade antes da publicação — em uma rodada com cinco participantes, ao menos quatro devem encontrar a previsão e identificar o que vestir sem ajuda. Não há medições ainda.
