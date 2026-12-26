# Changelog

## Versão 1.0

### 26/12/2026 · AOTP-010

- Reabrir o histórico logo após fechá-lo não cancela mais a nova confirmação de limpeza.
- Os builds incluem os avisos das bibliotecas em `licenses.md`. [Checklist da candidata 1.0](docs/AOTP-010.md) com requisitos, custos e licenças.

### 26/12/2026 · AOTP-009e

- Ao fechar o assistente, o foco permanece no próximo controle se a pessoa já tiver avançado pelo teclado.

### 26/12/2026 · AOTP-009c

- O Worker rejeita JSON com UTF-8 inválido com HTTP 400 antes de consultar o limitador ou a IA.

### 25/12/2026 · AOTP-009b

- Ao tentar carregar a previsão novamente, o foco vai para o nome da cidade. A comparação mantém o título e o botão de fechar visíveis. A prévia rola para mostrar o contorno do controle em foco.
- A previsão de sete dias e os indicadores se reorganizam conforme o espaço disponível no painel ampliado. O título mantém um fundo de contraste sobre o cenário.
- A busca destaca a sugestão selecionada pelo teclado. O histórico anuncia a localidade removida e posiciona o foco em Cancelar antes da limpeza dos dados.

### 25/12/2026 · AOTP-008d

- A prévia da previsão e da roupa permite compartilhar pelo dispositivo ou copiar o texto revisado. Quando o navegador bloqueia a cópia, o texto fica selecionado para cópia manual.

### 25/12/2026 · AOTP-008c

- Prévia em português e inglês da previsão e da roupa sugerida, com horário da consulta no destino. O texto permanece estável se a IA responder durante a revisão.

### 25/12/2026 · AOTP-008b

- O dashboard mostra avisos não oficiais para as próximas 24 horas em português e inglês. Os períodos usam a data e o horário do destino com deslocamento GMT. O painel identifica dados parciais, indisponíveis e falhas de atualização.

### 25/12/2026 · AOTP-007d

- Salve uma mala no navegador e reabra pela tela inicial. Atualize as marcações, confirme a substituição por outra viagem ou exclua apenas a mala. A limpeza global também remove a lista salva.

### 25/12/2026 · AOTP-007c

- A mala pode receber sugestões da IA ao montar a lista. O painel indica a origem, preserva peças marcadas e mantém as opções locais se a IA estiver indisponível. O Pages continua usando somente regras locais.

### 25/12/2026 · AOTP-007b

- Painel **Preparar a mala** na previsão da cidade, com datas locais, indicação dos dias sem cobertura, sugestões por regras e lista marcável em português e inglês. As marcações ficam em memória durante a consulta.

## Versão AOTP-006

### 24/12/2026 · AOTP-006

- Comparação de duas cidades com diferença de temperatura, indicadores do dia e horários locais. Recuperação independente quando uma previsão falha.

### 24/12/2026 · AOTP-005

- Busca por perguntas e assistente bilíngue com escolha de cidade, datas locais, contexto na aba e interpretação local em falhas da IA.
- Navegação entre entrada e previsão com Voltar e Avançar. A conversa pode ser apagada sem apagar as cidades recentes.

## Prévia AOTP-004 na Cloudflare

### 24/12/2026 · AOTP-004

- Cartão de vestuário em português e inglês com peças, ícones e justificativa conforme o clima.
- Integração opcional com Workers AI. Recomendações locais continuam visíveis em falhas, cota excedida e hospedagem estática.

### 24/12/2026 · AOTP-003

- O dashboard adapta o céu ao clima e aos horários solares da cidade consultada.
- Chuva, neve, estrelas, nuvens e névoa respeitam a pausa manual, a visibilidade da aba e a redução de movimento do sistema.

## Prévia AOTP-002 no GitHub Pages

### 24/12/2026 · AOTP-002

- Previsões horária e semanal no fuso da cidade, indicadores atuais, horários solares e qualidade do ar com recuperação independente.
- Histórico local com dez cidades, exclusão individual e limpeza de dados, incluindo preferências de idioma, tema e movimento.

## Prévia do GitHub Pages

### 24/12/2026 · AOTP-001

- Pesquisa de cidades com desambiguação, seleção por teclado e nova tentativa após erro.
- Condições atuais da Open-Meteo e relógio no fuso da cidade.
- Entrada em português e inglês com temas claro, escuro e automático, cenário em SVG e controle de movimento.

### 24/12/2026 · AOTP-000

- Base React e TypeScript com tela provisória de desenvolvimento.
- Configuração local de Tailwind, Worker, qualidade e testes em três navegadores.
- Especificação da versão 1.0, decisões de arquitetura e backlog.
