---
title: "Hızlı başlangıç"
description: "Rails Anything'i kur, kodlama agent'ına kaydet ve bir migration başlat."
---

# Hızlı başlangıç

## Agent'ın yapsın

Bunu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ya da Cline'a yapıştır:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Agent, Rails Anything skill'ini yükler, port'un bağlı olduğu kararları sana sorar ve seçtiğin
checkpoint'lerde durur.

## Ya da kendin yap

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Uyarı.** Kayıt, orijinalin gerçek kodunu çalıştırır. Bir kopya üzerinde, test veritabanıyla
> çalış (`--db-reset "<command>"`). Asla production verisine yönlendirme.

## Tek komut: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Her çalıştırma migration'ı bir sonraki aşamaya taşır ve `rails/port/TASK.md` dosyasını yazar.
Söylediğini yap (ya da agent'ına yaptır), sonra `go` komutunu tekrar çalıştır. Bkz.
[Döngü](/tr/docs/concepts/the-loop).
