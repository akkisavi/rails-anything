---
title: "FAQ"
description: "Preguntas frecuentes sobre Rails Anything."
---

# FAQ

## ¿Traduce mi código?

No. Tu agente de código escribe el Ruby. Rails Anything graba el comportamiento del original,
mantiene la app funcionando detrás de un front door de Rails e indica cuándo coincide cada pieza.

## ¿Modifica el original?

No. Todo lo que escribe vive en `<repo>/rails/`. `--from-tests` instrumenta un archivo fuente
mientras se ejecutan tus tests y después lo restaura byte a byte.

## ¿Es seguro ejecutarlo sobre mi app?

La grabación ejecuta el código real del original. Trabaja sobre una copia, con una base de datos
de pruebas (`--db-reset`). Nunca lo apuntes a datos de producción.

## ¿Por qué Rails, Hotwire y daisyUI?

Son el stack de destino por defecto: HTML renderizado en el servidor con Turbo y Stimulus, con
estilos de Tailwind y daisyUI. Tus ADR pueden elegir otra cosa.

## ¿De dónde salió la idea?

Rails Anything se inspira en [rust-anything](https://github.com/erkamyaman/rust-anything) de
Erkam Yaman, que migra apps a Rust de la misma forma. Si vas a pasar código a Rust, úsalo.
