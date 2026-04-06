# Teste Tecnico - Desenvolvedor(a) Frontend (EdTech)

Implementacao da pagina do desafio usando apenas HTML5, CSS e JavaScript Vanilla, com foco em responsividade, acessibilidade e estados interativos.

## Como rodar

1. Clone o repositorio.
2. Abra a pasta no VS Code.
3. Execute um servidor local estatico (exemplo com extensao Live Server) e abra o arquivo `index.html`.

## Estrutura do projeto

- `index.html`: markup semantico com todos os componentes obrigatorios.
- `styles.css`: layout, responsividade, estados visuais, animacoes e foco acessivel.
- `script.js`: regras de interacao dos componentes, slider, players e persistencia em sessionStorage.
- `assets/`: imagens e logo usados na composicao da interface.

## Decisoes tecnicas

- Layout mobile-first adaptado para desktop com breakpoints em 980px e 700px.
- Hero com composicao visual baseada nos assets fornecidos e gradientes leves para profundidade.
- Video com embed responsivo de YouTube usando `iframe`.
- Slider de imagens implementado do zero com estados:
  - normal
  - hover
  - disabled
- Player de audio implementado do zero com play/pause, progresso e tempo atual.
- Cards interativos com abertura e fechamento no clique do botao.
- Atividades discursiva e objetiva implementadas do zero, sem plugins.
- Persistencia via sessionStorage para:
  - conteudo preenchido
  - feedback exibido
  - estado dos botoes
  - opcao selecionada
- FAQ com `details/summary` (recurso nativo) e comportamento de accordion.
- Acessibilidade com:
  - hierarquia semantica
  - labels e textos para leitores de tela
  - foco visivel em elementos interativos
  - navegacao por teclado

## Requisitos atendidos

- HTML5, CSS e JavaScript Vanilla
- Sem frameworks CSS/JS
- Responsivo desktop e mobile
- Video player funcional (YouTube)
- Imagem lateral responsiva
- Slider com minimo de 3 imagens e estados obrigatorios
- Player de audio funcional
- Recurso de destaque responsivo
- Cards interativos com abrir/fechar
- Atividade discursiva completa com fluxo de responder/alterar
- Atividade objetiva com selecao, feedback e nova tentativa
- Persistencia em sessionStorage
- FAQ accordion
