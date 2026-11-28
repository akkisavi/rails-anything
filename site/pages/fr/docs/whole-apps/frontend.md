---
title: "Frontend"
description: "Comment React, Vue, Angular et les templates serveur se traduisent en ERB, Turbo, Stimulus et daisyUI."
---

# Frontend

Le serveur rend le HTML ; Turbo donne l'impression d'une SPA ; Stimulus ajoute les petits
comportements ; daisyUI fournit les composants. Le rejeu compare les pages sur le texte visible,
donc conservez chaque contenu et chaque parcours ; le balisage vous appartient.

## Mise en place (front-door en fait l'essentiel)

- `app/assets/tailwind/application.css` :
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` et `daisyui-theme.mjs` se trouvent à côté (téléchargés depuis les releases de
  daisyUI ; la CLI standalone de Tailwind les charge sans Node). Lancez `bin/dev` (ou
  `bin/rails tailwindcss:watch`) pendant que vous modifiez les vues.
- Thème : `<html data-theme="light">` dans le layout ; un sélecteur de thème est un contrôleur
  Stimulus qui définit `document.documentElement.dataset.theme` et le stocke dans un cookie.
- Layout : `navbar` de daisyUI (ou `drawer` pour une navigation latérale) avec les liens de
  l'original, `main` avec `container mx-auto p-4`, les messages flash en `alert alert-success` /
  `alert-error`.

## Correspondances

| Original | Rails |
|---|---|
| Composant de page / de route (React, Vue, Angular, Svelte, page Next.js) | Action de contrôleur + `app/views/<resource>/<action>.html.erb` |
| Composant réutilisable (`<ProductCard>`) | Partial `_product_card.html.erb` (ou un ViewComponent quand il est répété avec de la logique) |
| Props | Variables locales du partial : `render "product_card", product: p` |
| Liens du routeur client (`<Link>`, `router.push`) | `link_to` / `button_to` ; Turbo Drive gère la navigation façon SPA |
| `useState` / `ref` pour un état purement UI (ouvert, onglet, bascule) | Contrôleur Stimulus avec `static values` et `targets` |
| Fetch puis rendu (`useEffect(fetch)`, SWR, React Query) | Rendu côté serveur ; parties différées dans `<turbo-frame src=... loading="lazy">` |
| Formulaire avec soumission côté client + API JSON | `form_with model:` ; les erreurs sont rendues à nouveau avec `status: :unprocessable_entity` |
| Mise à jour optimiste / liste en direct | Réponse Turbo Stream (`turbo_stream.append/replace/remove`) |
| Mises à jour par WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` sur le modèle (Action Cable) |
| Modale | `modal` de daisyUI (`<dialog>`) ouverte par un contrôleur Stimulus, contenu dans un `turbo-frame id="modal"` |
| Scroll infini / « charger plus » | Turbo Frame avec `loading="lazy"` pour la page suivante |
| Recherche à la frappe avec debounce | Contrôleur Stimulus qui soumet le formulaire après 300 ms ; résultats dans un Turbo Frame |
| Validation côté client (zod, yup) | Validations ActiveModel, `required`/`pattern` HTML5 ; classe `validator` de daisyUI |
| CSS modules / styled-components / classes Bootstrap | Utilitaires Tailwind + composants daisyUI |
| Store global (Redux, Pinia, Context) | Le serveur est le store ; session pour l'état propre à chaque utilisateur ; outlets Stimulus pour l'UI partagée entre contrôleurs |
| Chaînes i18n | `config/locales/*.yml` + `t(".key")` |
| Templates serveur (Jinja, Thymeleaf, Blade, EJS, Razor, templates Go) | ERB : `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, blocs/sections -> `content_for` / `yield`, includes -> partials |

## Composants daisyUI à privilégier

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` avec `fieldset` + `label` (daisyUI 5), `join` pour les groupes de
boutons et la pagination, `stat` pour les tableaux de bord, `steps` pour les assistants, `toast`
pour les messages flash, `skeleton` et `loading` pour les frames différés.

## Règles

- Mêmes URL, mêmes titres de page (`content_for :title`), mêmes titres, libellés, textes de
  boutons, colonnes de tableaux et états vides que l'original : le rejeu vérifie le texte.
- Les formulaires envoient vers les mêmes chemins avec les mêmes noms de champs, sauf si un ADR en
  décide autrement ; conservez les attributs `name` pour que les cas POST enregistrés fonctionnent
  toujours.
- Rendez côté serveur tout ce que l'original affichait au premier chargement ; seul ce qui était
  différé dans l'original devient un frame différé.
- Accessibilité : de vrais `<button>`/`<a>`, `<label for>`, `aria-live` sur les cibles Turbo
  Stream, focus déplacé dans les modales. Les composants daisyUI sont accessibles quand vous
  utilisez le bon élément.
- Pas de `<script>` inline. Le comportement va dans `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), épinglé par importmap.
- Des tests système (`bin/rails generate system_test`) pour chaque parcours qui a un comportement
  JavaScript.
