---
title: "Tutuş programmany geçirmek"
description: "Asyl programmadan özbaşdak Rails 8 programmasyna, her ädimde işleýän ýagdaýda."
---

# Tutuş programmany geçirmek

Maksat: asyl programmanyň edýän zadyny ýerine ýetirýän özbaşdak Rails 8 programmasy (Hotwire, Tailwind, daisyUI), asyl programma diňe salgylanma hökmünde saklanýar. Programma her ädimde işläp bilýär:

1. **Jikme-jik maslahat**: portuň bagly bolan ähli kararlary siziň bilen çözülýär we `rails/port/DECISIONS.md` içine ADR hökmünde ýazylýar.
2. Tutuş programmany HTTP ýa-da CLI arkaly **ýazga alyň**: [Ýazga almak we gaýtadan işletmek](/tk/docs/whole-apps/record-replay).
3. **Front door**: giriş nokady Rails-e degişli bolýar we heniz geçirilmedik zatlar proksilenýär: [Front door we wire](/tk/docs/whole-apps/front-door).
4. **Route boýunça geçiriň**, iň pes tolkundan başlap, her birinden soň gaýtadan işlediň.
5. Hiç zat yza gaýtmasa **lift**: [Lift we geçiş](/tk/docs/whole-apps/lift).

## Kararlar

- **Gurluş we çäk**: haýsy giriş nokatlary, ähli mümkinçiliklermi ýa-da ulanylmaýanlaryny aýyrmakmy, admin bölekleri, API-ler.
- **Frontend**: her sahypany ERB + Turbo + Stimulus + daisyUI bilen täzeden gurmak (adaty); haýsy tema.
- **Laýyklyk ölçegi**: JSON takyk (adaty); HTML görünýän tekst boýunça (adaty), diňe status ýa-da takyk.
- **Maglumatlar**: ilki şol bir maglumatlar bazasy we tablisalar ýa-da maglumat migrasiýasy bilen täze shema.
- **Autentifikasiýa we sessiýalar**: işlemegini dowam etdirmeli parol hash formaty, cookie-ler we API tokenleri.
- **Utgaşyklyk**: URL-ler, JSON meýdan atlary, status kodlary, gurşaw üýtgeýänleri, ýüklemeler, webhook'lar, email'ler.
- **Fon işi we hakyky wagt**: Solid Queue üstünde Active Job; Action Cable / Turbo Streams.
- **Gözegçilik nokatlary we geçiş**: siziň razylygyňyzy haçan garaşmaly we deploy maksady.

## Karta

Tutuş programmany geçirmek bir sessiýadan uzak dowam edýär, şonuň üçin `rails/port/MAP.md` ony sessiýalar arasynda saklaýar: maksat, ADR indeksi, ýagdaýy (`open`, `claimed`, `done`) bilen her route we unit, açyk soraglar hem-de çäkden daşardaky zatlar. `rails-anything app status <repo> --write` ölçenen maglumatlardan `rails/port/PORT_MAP.md` döredýär.
