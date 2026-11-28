---
title: "De PHP et Laravel vers Ruby"
description: "Comment les constructions PHP et Laravel se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De PHP et Laravel vers Ruby

Recorder : l'adaptateur PHP polyglotte (les fonctions et méthodes statiques sont appelées via un
driver généré). `analyze` trouve les routes Laravel (`Route::get`).

## De Laravel vers Rails (deux proches cousins)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (conservez le préfixe `/api`) |
| Contrôleur + `Request $request` | action de contrôleur + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` avec le corps enregistré |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layouts ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Modèle Eloquent, relations, scopes, casts | modèle ActiveRecord, associations, scopes, `attribute`/serializers |
| Migrations | migrations Rails, mais conservez d'abord les tables existantes (ADR) |
| Form Requests / `$request->validate([...])` | validations de modèle ou un form object |
| Middleware | `before_action` / middleware Rack |
| Queues / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Authentification Sanctum / Breeze | générateur d'authentification de Rails ; les hashes bcrypt sont réutilisables (`$2y$` -> `$2a$`) |

## Constructions

- **Erreurs** : `InvalidArgumentException` -> `ArgumentError` ; `DivisionByZeroError` ->
  `ZeroDivisionError` ; `RuntimeException` -> `RuntimeError` ; les exceptions propres à
  l'application gardent leur nom.
- **Les tableaux sont des maps ordonnées** : un tableau PHP avec les clés `0..n-1` est une liste
  JSON ; avec des trous (après `unset` ou `array_filter`), il devient un objet JSON. Appliquez la
  sémantique de `array_values` (`values`) là où l'enregistrement montre une liste.
- **null** -> `nil` ; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?` ; `empty($x)` est vrai pour
  `0`, `"0"`, `""`, `[]`, `null`.
- **Chaînes** : `strlen` compte les octets (`bytesize`) ; `mb_strlen` compte les caractères
  (`length`). Concaténation avec `.` -> interpolation.

## Pièges

- **Comparaison souple** (`==`, `in_array` sans mode strict) : `"1" == 1`, `"abc" == 0` (PHP 7).
  Portez la coercition explicitement là où un cas enregistré en dépend.
- **Arrondi** : `round(2.5) == 3` et `round(-2.5) == -3` (moitié en s'éloignant de zéro), comme
  `round` en Ruby. `intdiv` tronque vers zéro ; `%` prend le signe du dividende (`remainder`) ; `/`
  renvoie un entier quand le résultat est exact (`4 / 2 === 2`) et un flottant sinon.
- **Le débordement d'entier** se transforme silencieusement en flottant.
- `json_encode` échappe par défaut `/` en `\/` et l'Unicode en `\uXXXX` : le texte du corps diffère,
  mais le JSON parsé est identique (le rejeu compare le JSON parsé).
- `sort` et `usort` ne sont pas stables avant PHP 8.
