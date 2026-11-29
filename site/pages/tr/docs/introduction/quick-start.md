---
title: "Hızlı başlangıç"
description: "Ruby Anything'i kur, kodlama agent'ına kaydet ve bir migration başlat."
---

# Hızlı başlangıç

## Agent'ın yapsın

Bunu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ya da Cline'a yapıştır:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Agent, Ruby Anything skill'ini yükler, port'un bağlı olduğu kararları sana sorar ve seçtiğin
checkpoint'lerde durur.

## Ya da kendin yap

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Uyarı.** Kayıt, orijinalin gerçek kodunu çalıştırır. Bir kopya üzerinde, test veritabanıyla
> çalış (`--db-reset "<command>"`). Asla production verisine yönlendirme.

## Tek komut: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Her çalıştırma migration'ı bir sonraki aşamaya taşır ve `rails/port/TASK.md` dosyasını yazar.
Söylediğini yap (ya da agent'ına yaptır), sonra `go` komutunu tekrar çalıştır. Bkz.
[Döngü](/tr/docs/concepts/the-loop).
