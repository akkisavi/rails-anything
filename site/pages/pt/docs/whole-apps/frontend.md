---
title: "Frontend"
description: "Como React, Vue, Angular e templates de servidor se traduzem em ERB, Turbo, Stimulus e daisyUI."
---

# Frontend

O servidor renderiza o HTML; o Turbo dá a sensação de uma SPA; o Stimulus adiciona os pequenos
comportamentos; o daisyUI fornece os componentes. O replay compara as páginas pelo texto visível,
então mantenha todo o conteúdo e todos os fluxos; o markup é com você.

## Configuração (o front-door faz quase tudo)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` e `daisyui-theme.mjs` ficam ao lado dele (baixados das releases do daisyUI; a CLI
  standalone do Tailwind os carrega sem Node). Execute `bin/dev` (ou `bin/rails tailwindcss:watch`)
  enquanto edita as views.
- Tema: `<html data-theme="light">` no layout; um seletor de tema é um controller Stimulus que
  define `document.documentElement.dataset.theme` e o guarda em um cookie.
- Layout: `navbar` do daisyUI (ou `drawer` para navegação lateral) com os links do original, `main`
  com `container mx-auto p-4`, mensagens flash como `alert alert-success` / `alert-error`.

## Mapeamento

| Original | Rails |
|---|---|
| Componente de página / rota (React, Vue, Angular, Svelte, página do Next.js) | Action do controller + `app/views/<resource>/<action>.html.erb` |
| Componente reutilizável (`<ProductCard>`) | Partial `_product_card.html.erb` (ou um ViewComponent quando se repete com lógica) |
| Props | Locals da partial: `render "product_card", product: p` |
| Links do router no cliente (`<Link>`, `router.push`) | `link_to` / `button_to`; o Turbo Drive faz a navegação de SPA |
| `useState` / `ref` para estado só de UI (aberto, aba, toggle) | Controller Stimulus com `static values` e `targets` |
| Buscar e depois renderizar (`useEffect(fetch)`, SWR, React Query) | Renderize no servidor; partes lazy em `<turbo-frame src=... loading="lazy">` |
| Formulário com submit no cliente + API JSON | `form_with model:`; erros renderizam de novo com `status: :unprocessable_entity` |
| Atualização otimista / lista ao vivo | Resposta Turbo Stream (`turbo_stream.append/replace/remove`) |
| Atualizações por WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` no model (Action Cable) |
| Modal | `modal` do daisyUI (`<dialog>`) aberto por um controller Stimulus, conteúdo em um `turbo-frame id="modal"` |
| Scroll infinito / "carregar mais" | Turbo Frame com `loading="lazy"` para a próxima página |
| Busca enquanto digita com debounce | Controller Stimulus que envia o formulário após 300 ms; resultados em um Turbo Frame |
| Validação no cliente (zod, yup) | Validações do ActiveModel, `required`/`pattern` do HTML5; classe `validator` do daisyUI |
| CSS modules / styled-components / classes do Bootstrap | Utilitários do Tailwind + componentes do daisyUI |
| Store global (Redux, Pinia, Context) | O servidor é o store; sessão para estado por usuário; outlets do Stimulus para UI entre controllers |
| Strings de i18n | `config/locales/*.yml` + `t(".key")` |
| Templates de servidor (Jinja, Thymeleaf, Blade, EJS, Razor, templates Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, blocos/seções -> `content_for` / `yield`, includes -> partials |

## Componentes do daisyUI para usar

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` com `fieldset` + `label` (daisyUI 5), `join` para botões agrupados e
paginação, `stat` para dashboards, `steps` para wizards, `toast` para flash, `skeleton` e
`loading` para frames lazy.

## Regras

- As mesmas URLs, os mesmos títulos de página (`content_for :title`), os mesmos cabeçalhos, labels,
  textos de botão, colunas de tabela e estados vazios do original: o replay verifica o texto.
- Os formulários fazem post para os mesmos caminhos com os mesmos nomes de campo, a menos que um ADR
  diga o contrário; mantenha os atributos `name` para que os casos POST gravados continuem funcionando.
- Renderize no servidor tudo o que o original mostrava no primeiro carregamento; só o que era lazy no
  original vira frame lazy.
- Acessibilidade: `<button>`/`<a>` de verdade, `<label for>`, `aria-live` nos alvos de Turbo Stream,
  foco movido para dentro dos modais. Os componentes do daisyUI são acessíveis quando você usa o
  elemento certo.
- Nada de `<script>` inline. O comportamento vai em `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), fixado pelo importmap.
- System tests (`bin/rails generate system_test`) para cada fluxo que tenha comportamento em
  JavaScript.
