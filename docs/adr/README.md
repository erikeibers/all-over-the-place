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

O GitHub Pages mantém a prévia AOTP-002 pelo caminho do repositório. O fluxo manual da main verifica o projeto antes da publicação. Não há servidor, segredos ou migração. Preservamos a compilação Cloudflare para as funções de IA planejadas em ADR-004. Antes de adicionar rotas profundas, revisar suporte a recarga direta no Pages. [Operação e recuperação](../../README.md).

## ADR-009 · Cloudflare Workers com Static Assets em 24/12/2026

A partir da AOTP-004, a publicação principal reúne frontend e API no mesmo Worker. Evita configurar CORS entre hospedagens e permite versionar ambos juntos. A implantação depende da conta Workers Free e do build em modo ai. A ADR-008 continua válida para a prévia estática anterior. O localStorage é separado por origem. [Procedimento e recuperação](../../README.md).

## ADR-010 · assistente contextual em 24/12/2026

Usar IA para interpretar uma pergunta por vez e compor a resposta localmente com dados verificados. Evita enviar o histórico ao modelo e uma segunda inferência para redigir a resposta. A linguagem fica limitada aos temas, tons e datas cobertos. O contexto não sobrevive à recarga. A interpretação remota da AOTP-005 exige validação antes da ativação pública.

## ADR-011 · comparação por dia local em 24/12/2026

Comparar as condições atuais e os indicadores diários de cada cidade usando o fuso IANA do destino. Isto pode mostrar datas diferentes no mesmo instante. Os cartões identificam a data e o deslocamento GMT. Consultas independentes preservam o resultado válido quando o outro falha. Reutilizar as chaves do dashboard evita novas chamadas para previsões ainda recentes.

## ADR-012 · publicação automática em 24/12/2026

O GitHub Actions publica no Workers após o job de verificação de cada push na main. O ambiente production restringe a branch. Os segredos da Cloudflare ficam disponíveis apenas no passo do Wrangler. O fluxo serializa publicações e confere a revisão da main antes do envio. O teste público não executa inferência. GitHub Pages mantém o acionamento manual separado. [Procedimento e recuperação](../../README.md).

## ADR-013 · seleção de itens da mala em 25/12/2026

A [AOTP-007c](../BACKLOG.md) usa o mesmo Worker e limitador do vestuário. O cliente calcula o período e envia contagens e resumo agregado. O modelo escolhe IDs de um catálogo compartilhado e o navegador traduz os rótulos. A proposta inicial de enviar datas e pergunta opcional e receber texto livre aumentaria a exposição de dados e permitiria inventar previsões. A seleção fica limitada às peças previstas pelas regras locais. Sem cobertura, a IA só pode ordenar os básicos. Validar o modelo real, os termos e o consumo nos dois idiomas antes de publicar.

## ADR-014 · mala salva localmente em 25/12/2026

Na [AOTP-007d](../ARCHITECTURE.md#mala-da-aotp-007), uma mala por origem e perfil do navegador fica disponível após recarga sem exigir conta. A pessoa escolhe quando salvar e atualizar. Outra cidade ou intervalo exige confirmação de substituição. O registro permanece até substituição, exclusão ou remoção pelo navegador. A mala contém destino, datas e IDs, sem coordenadas, clima, mensagens ou resposta bruta do modelo. A lista pode revelar planos de viagem em dispositivo compartilhado. O README informa esse risco e a interface permite excluir a mala individualmente. Não há sincronização entre dispositivos.

## Limites financeiros

Referências de 24/12/2026. Meta de R$ 0/mês fixo e variável dentro das cotas. Sem cartão, domínio pago, créditos pré-pagos ou upgrade automático. Usar subdomínio gratuito. Cotas compartilhadas entre visitantes.

- [Workers Free](https://www.cloudflare.com/products/workers/) — 100 mil requisições por dia.
- [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) — 10 mil neurônios por dia. Selecionar apenas modelos gratuitos. Neurônios por resposta variam com modelo e tokens.
- [Open-Meteo](https://open-meteo.com/en/pricing) — 600 chamadas/min, 5 mil/h, 10 mil/dia e 300 mil/mês. Confirmar [uso não comercial](https://open-meteo.com/en/terms) antes da publicação. Se incompatível, trocar provedor ou manter local.

Aplicação das ADR-004, ADR-005 e ADR-008 na AOTP-004 — [Llama 3.3 70B Instruct FP8 Fast](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) em modo JSON no Worker opcional, com atribuição Built with Llama. O Pages mantém as regras locais. Antes de disponibilizar o Worker ao público, revalidar [licença](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/LICENSE), [tratamento de dados](https://developers.cloudflare.com/workers-ai/platform/data-usage/) e [medições](../PROJECT_STATUS.md).

Ao atingir limites, interromper chamadas, explicar indisponibilidade e preservar opções locais. Reavaliar se mudarem licença, volume ou custo.
