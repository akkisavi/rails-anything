---
title: "Kotlin to Ruby"
description: "Kotlin vs Ruby on Rails compared, then how Kotlin constructs map to Ruby and Rails, and the traps that make recorded cases differ."
---

# Kotlin to Ruby

Recorder: the polyglot Kotlin adapter (kotlinc + the Java driver). Top-level functions are
recordable. Ktor and Spring (Kotlin) routes are found by `analyze`; read java.md for Spring.

## Kotlin vs Ruby on Rails

Kotlin is a language and Rails is a web framework, so the fair comparison is a Kotlin web stack
(Ktor or Spring Boot) against Ruby with Rails.

| | Kotlin (Ktor / Spring Boot) | Ruby on Rails |
|---|---|---|
| Typing | Static, null-safe, checked at compile time | Dynamic; RBS or Sorbet if you want types |
| Runtime | JVM (also Kotlin/Native and Kotlin/JS) | CRuby, with the YJIT compiler |
| Build | Gradle, compile before you run | No compile step |
| What's in the box | You pick the pieces: Exposed or JPA, a template engine, a job runner | ActiveRecord, migrations, views, Active Job, Action Mailer, Action Cable, an auth generator |
| Frontend | Usually a separate SPA | Server-rendered HTML with Hotwire (Turbo + Stimulus) |
| Mobile | Android's main language | No mobile language; Hotwire Native wraps web screens |

Keep Kotlin when you share code with an Android app, when the work is CPU-bound, or when the team
lives on the JVM. Rails tends to win for CRUD-heavy web apps that a small team has to change often.

If you are moving a Kotlin app to Rails, the rest of this page is how each piece maps, and
[the loop](/docs/concepts/the-loop) is how Rails Anything checks each piece against the original.

## Constructs

- **Null safety**: `String?` -> may be `nil`; `?.` -> `&.`; `?:` -> `||` (when false is not a value)
  or `.nil? ? d : x`; `!!` -> raise `NoMethodError`-like errors only where a recorded case shows it.
- **Errors**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data classes** -> `Data.define` (value equality, `with` for `copy`).
- **Sealed classes / `when`** -> a `case ... in` pattern match or `case` on class.
- **Collections**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` is immutable: `freeze` if mutation would
  be a bug.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Traps

- Same numeric traps as Java: `Int` overflow wraps, `/` truncates toward zero, `%` takes the
  dividend's sign (`remainder`), `roundToInt()` rounds half up toward +infinity (`2.5 -> 3`,
  `-2.5 -> -2`).
- `String.length` counts UTF-16 units; `substring` throws `StringIndexOutOfBoundsException`
  (-> `IndexError`) where Ruby returns `nil`.
- `toInt()` on a string raises `NumberFormatException` (-> `ArgumentError`, like `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.
