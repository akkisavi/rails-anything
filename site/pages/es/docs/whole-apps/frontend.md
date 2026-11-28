---
title: "Frontend"
description: "Cómo se traducen React, Vue, Angular y las plantillas de servidor a ERB, Turbo, Stimulus y daisyUI."
---

# Frontend

El servidor renderiza el HTML; Turbo hace que se sienta como una SPA; Stimulus añade los pequeños
comportamientos; daisyUI aporta los componentes. Replay compara las páginas por su texto visible,
así que conserva todo el contenido y todos los flujos; el markup es cosa tuya.

## Configuración (front-door hace casi todo)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` y `daisyui-theme.mjs` están a su lado (descargados de las releases de daisyUI; la
  CLI standalone de Tailwind los carga sin Node). Ejecuta `bin/dev` (o `bin/rails tailwindcss:watch`)
  mientras editas las vistas.
- Tema: `<html data-theme="light">` en el layout; un selector de tema es un controlador de Stimulus
  que establece `document.documentElement.dataset.theme` y lo guarda en una cookie.
- Layout: `navbar` de daisyUI (o `drawer` para navegación lateral) con los enlaces del original,
  `main` con `container mx-auto p-4`, y los mensajes flash como `alert alert-success` / `alert-error`.

## Equivalencias

| Original | Rails |
|---|---|
| Componente de página / ruta (React, Vue, Angular, Svelte, página de Next.js) | Acción de controlador + `app/views/<resource>/<action>.html.erb` |
| Componente reutilizable (`<ProductCard>`) | Partial `_product_card.html.erb` (o un ViewComponent cuando se repite con lógica) |
| Props | Variables locales del partial: `render "product_card", product: p` |
| Enlaces del router del cliente (`<Link>`, `router.push`) | `link_to` / `button_to`; Turbo Drive se encarga de la navegación tipo SPA |
| `useState` / `ref` para estado solo de UI (abierto, pestaña, toggle) | Controlador de Stimulus con `static values` y `targets` |
| Fetch y luego render (`useEffect(fetch)`, SWR, React Query) | Renderiza en el servidor; las partes diferidas en `<turbo-frame src=... loading="lazy">` |
| Formulario con envío en el cliente + API JSON | `form_with model:`; los errores se vuelven a renderizar con `status: :unprocessable_entity` |
| Actualización optimista / lista en vivo | Respuesta Turbo Stream (`turbo_stream.append/replace/remove`) |
| Actualizaciones por WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` en el modelo (Action Cable) |
| Modal | `modal` de daisyUI (`<dialog>`) abierto por un controlador de Stimulus, con el contenido en un `turbo-frame id="modal"` |
| Scroll infinito / "cargar más" | Turbo Frame con `loading="lazy"` para la siguiente página |
| Búsqueda mientras escribes con debounce | Controlador de Stimulus que envía el formulario tras 300 ms; resultados en un Turbo Frame |
| Validación en el cliente (zod, yup) | Validaciones de ActiveModel, `required`/`pattern` de HTML5; clase `validator` de daisyUI |
| CSS modules / styled-components / clases de Bootstrap | Utilidades de Tailwind + componentes de daisyUI |
| Store global (Redux, Pinia, Context) | El servidor es el store; la sesión para el estado de cada usuario; outlets de Stimulus para UI entre controladores |
| Cadenas de i18n | `config/locales/*.yml` + `t(".key")` |
| Plantillas de servidor (Jinja, Thymeleaf, Blade, EJS, Razor, plantillas de Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, bloques/secciones -> `content_for` / `yield`, includes -> partials |

## Componentes de daisyUI a los que recurrir

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` con `fieldset` + `label` (daisyUI 5), `join` para botones agrupados y
paginación, `stat` para dashboards, `steps` para asistentes, `toast` para los mensajes flash,
`skeleton` y `loading` para los frames diferidos.

## Reglas

- Las mismas URLs, los mismos títulos de página (`content_for :title`), los mismos encabezados,
  etiquetas, textos de botones, columnas de tablas y estados vacíos que el original: replay
  comprueba el texto.
- Los formularios envían a los mismos paths con los mismos nombres de campo salvo que un ADR diga
  otra cosa; conserva los atributos `name` para que los casos POST grabados sigan funcionando.
- Renderiza en el servidor todo lo que el original mostraba en la primera carga; solo lo que era
  diferido en el original se convierte en frames diferidos.
- Accesibilidad: `<button>`/`<a>` de verdad, `<label for>`, `aria-live` en los targets de Turbo
  Stream y el foco movido dentro de los modales. Los componentes de daisyUI son accesibles cuando
  usas el elemento adecuado.
- Nada de `<script>` inline. El comportamiento va en `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), fijado con importmap.
- System tests (`bin/rails generate system_test`) para cada flujo que tenga comportamiento en
  JavaScript.
