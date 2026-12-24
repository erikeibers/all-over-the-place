# Direção visual · All Over the Place

AOTP-001 estabelece a entrada com Plus Jakarta Sans servida localmente, ícones Lucide, controles translúcidos e paisagem vetorial em camadas. Os tokens em src/index.css distinguem céu, superfície, texto, ação, borda e relevo. A variante clara usa o pôr do sol, a escura usa o céu noturno e a automática acompanha o sistema. Nuvens podem ser pausadas. Com movimento reduzido, o cenário fica estático. Na AOTP-003, o dashboard usa gradientes de amanhecer, dia, entardecer e noite independentes do tema dos controles.

O cenário mostra sol ou lua quando há céu aberto, camadas de nuvens, névoa e precipitação conforme o código meteorológico. As partículas são ilustrativas. O cartão mantém a condição por escrito. Ao fechar a previsão, a paisagem volta a seguir o tema da página inicial.

- Pesquisa centralizada sobre cenário vetorial. Dashboard com previsão em primeiro plano, recomendação e indicadores em superfícies translúcidas. Em telas pequenas usar coluna única. O chat abre em diálogo com foco no campo de texto. O botão flutua no canto inferior direito acima de 1280 px e ocupa espaço próprio no cabeçalho nas larguras menores. Escape fecha o diálogo e devolve o foco ao botão.
- Comparação em dois cartões, empilhados até 640 px. O botão com lápis e estado pressionado indica qual cidade será alterada. O campo de busca repete o nome da posição ativa. Exibir hora local, data e deslocamento GMT por cartão.
- Definir tokens semânticos para fundo, superfície, borda, texto principal, secundário, ação, foco, aviso e erro. Temas claro, escuro e automático independem do cenário. Usar fundo sólido quando o desfoque não estiver disponível.
- Contraste mínimo 4,5:1 em texto normal e 3:1 em texto grande e controles relevantes. Foco visível, teclado, descrição textual, ícones Lucide decorativos ocultos de tecnologias assistivas. Não depender só de cor.
- CSS e SVG para sol, lua, nuvens, névoa e gradientes de amanhecer e entardecer. Canvas para precipitação e estrelas. Variar intensidade e direção sem flashes. Pausar em aba oculta e dispensar animação com preferência reduzida. Não depender de áudio.
- Validar visualmente em 320, 768 e 1440 px, com ambos os idiomas, temas, cenários claros e escuros, zoom, carregamento, vazio, erro, foco e conteúdo longo.
