---
title: "Qué es Rails Anything"
description: "Migra una app a Ruby on Rails pieza a pieza, comprobada contra el original en cada paso."
---

# Qué es Rails Anything

Rails Anything migra una app escrita en TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust o Swift a **Ruby on Rails 8** con Hotwire (Turbo + Stimulus), Tailwind CSS
y daisyUI. Lo hace pieza a pieza y demuestra que cada pieza se comporta como el original.

Tu agente de código escribe el Ruby. Rails Anything le da la verdad de referencia: la especificación
es el **comportamiento grabado** del original, no sus tests ni la interpretación que alguien haga
del código.

## ¿Qué es Ruby on Rails?

Ruby on Rails, o Rails, es un framework web de código abierto escrito en **Ruby**. Rails no es un
lenguaje: el lenguaje es Ruby, y Rails es el conjunto de herramientas para crear aplicaciones web
con él. David Heinemeier Hansson lo publicó en 2004, y hoy siguen funcionando con él apps como
GitHub, Shopify y Basecamp.

Rails sigue el principio de **convención sobre configuración**: si nombras las cosas como se
espera, las conexiones se hacen solas. Trae casi todo lo que necesita una app web:

- **ActiveRecord** para la base de datos, con migraciones para cambiar el esquema;
- **controladores y vistas** (MVC), renderizados en el servidor;
- **Hotwire** (Turbo + Stimulus) para páginas que se actualizan sin recargar, con poco
  JavaScript;
- **Active Job, Action Mailer y Action Cable** para tareas en segundo plano, correo y WebSockets.

Rails 8 añade Solid Queue, Solid Cache y Solid Cable (tareas, caché y WebSockets sobre la base de
datos), un generador de autenticación y Kamal para desplegar en tus propios servidores.

## Qué hace y qué no hace

Rails Anything no traduce código. Aporta lo que un agente no puede adivinar:

- **un plan**: `analyze` lista lenguajes, frameworks, rutas, plantillas y funciones por oleadas,
  cada dependencia con su equivalente en Rails y las decisiones que hay que tomar contigo;
- **una grabación**: `record` ejecuta las funciones del original con entradas generadas y
  proporcionadas, y `app record` guarda lo que responde cada petición HTTP (o invocación de la CLI),
  efectos secundarios incluidos;
- **una app en marcha**: el front door pone Rails delante del original y hace de proxy de cada ruta
  que Rails todavía no gestiona, así que la app sigue funcionando todo el tiempo;
- **un veredicto**: `diff` y `app replay` comparan el port en Rails con la grabación, y una pieza
  solo está terminada cuando `gate` pasa.

## Qué cuenta como terminado

El comportamiento, no tus tests. Una pieza está terminada cuando `gate` pasa: todos los casos
grabados coinciden, y pasan todas las comprobaciones: grabaciones editadas, stubs, respuestas
grabadas pegadas en el port, rutas de error sin grabar, menos tests que antes, rubocop y brakeman.
Tu propio `bin/rails test` también se ejecuta.

## Dónde está cada cosa

Todo lo que escribe vive en `<repo>/rails/`: la app Rails y `rails/port/` con el plan, las
decisiones, el glosario, las reglas, los casos grabados y el mapa del port. El original nunca se
modifica.

## Siguiente

- [Inicio rápido](/es/docs/introduction/quick-start)
- [El bucle](/es/docs/concepts/the-loop)
- [Portar una app completa](/es/docs/whole-apps/overview)
