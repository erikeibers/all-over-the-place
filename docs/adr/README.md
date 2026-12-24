# Decisões de arquitetura

Aceitas em 24/12/2026 para a versão 1.0. A aprovação do desenho não comprova disponibilidade em produção. Comparação para o mesmo tráfego baixo de portfólio, sem medições de latência ainda.

| ID      | Contexto e decisão                                                                  | Alternativa e consequência                                                                                             |
| ------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| ADR-001 | Busca interativa em React, Vite, TypeScript e Tailwind. SPA com arquivos estáticos. | Next.js permitiria SSR com maior superfície operacional. A SPA depende de JS e exige fallback de rotas.                |
| ADR-002 | Sem contas ou banco. Preferências em localStorage.                                  | Banco permitiria sincronização e exigiria identidade, retenção e operação. Dados locais podem ser perdidos.            |
| ADR-003 | Open-Meteo atende busca, clima e ar sob uso gratuito não comercial.                 | Múltiplos provedores ampliariam cobertura com mais contratos e formatos. Isolar adaptadores e revisar atribuição.      |
| ADR-004 | Workers e Workers AI na mesma plataforma, binding de servidor.                      | Outra API exigiria credencial e controle de cota independentes. Aceitamos dependência do provedor e latência variável. |
| ADR-005 | Regras locais de vestuário quando faltar IA.                                        | Bloquear a tela degradaria a jornada. Manter testes de limites e indicar origem das dicas.                             |
| ADR-006 | CSS, SVG e Canvas 2D com opção estática.                                            | WebGL ampliaria efeitos e custo de manutenção. Medir desempenho móvel e reduzir partículas.                            |
| ADR-007 | Módulos por funcionalidade, cliente e servidor separados.                           | Pastas só por tipo dispersariam mudanças. Extrair código compartilhado quando houver reuso real.                       |

## ADR-008 · prévia estática autorizada em 24/12/2026

O GitHub Pages entrega a AOTP-001 pelo caminho do repositório. O fluxo manual da main verifica o projeto antes da publicação. Não há servidor, segredos ou migração. Preservamos a compilação Cloudflare para as funções de IA planejadas em ADR-004. Antes de adicionar rotas profundas, revisar suporte a recarga direta no Pages. [Operação e recuperação](../../README.md).

## Limites financeiros

Referências de 24/12/2026. Meta de R$ 0/mês fixo e variável dentro das cotas. Sem cartão, domínio pago, créditos pré-pagos ou upgrade automático. Usar subdomínio gratuito. Cotas compartilhadas entre visitantes.

- [Workers Free](https://www.cloudflare.com/products/workers/) — 100 mil requisições por dia.
- [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) — 10 mil neurônios por dia. Selecionar apenas modelos gratuitos. Neurônios por resposta variam com modelo e tokens.
- [Open-Meteo](https://open-meteo.com/en/pricing) — 600 chamadas/min, 5 mil/h, 10 mil/dia e 300 mil/mês. Confirmar [uso não comercial](https://open-meteo.com/en/terms) antes da publicação. Se incompatível, trocar provedor ou manter local.

Ao atingir limites, interromper chamadas, explicar indisponibilidade e preservar opções locais. Reavaliar se mudarem licença, volume ou custo.
