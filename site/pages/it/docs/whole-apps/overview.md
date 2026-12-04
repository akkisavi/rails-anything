---
title: "Porta un'app completa"
description: "Dall'app originale a un'app Rails 8 autonoma, funzionante a ogni passo."
---

# Porta un'app completa

L'obiettivo: un'app Rails 8 autonoma (Hotwire, Tailwind, daisyUI) che fa quello che fa
l'originale, con l'originale tenuto solo come riferimento. L'app resta eseguibile a ogni passo:

1. **Interrogatorio**: ogni decisione da cui dipende il port viene presa insieme a te e scritta come
   ADR in `rails/port/DECISIONS.md`.
2. **Registra** l'intera app via HTTP o tramite la CLI: [Record e replay](/it/docs/whole-apps/record-replay).
3. **Front door**: Rails gestisce l'entry point e fa da proxy per ciò che non è ancora portato:
   [Front door e wire](/it/docs/whole-apps/front-door).
4. **Porta route per route**, dall'ondata più bassa, eseguendo il replay dopo ognuna.
5. **Lift** quando niente ricade più sull'originale: [Lift e cut-over](/it/docs/whole-apps/lift).

## Le decisioni

- **Forma e perimetro**: quali entry point, tutte le funzionalità o solo quelle vive, aree admin, API.
- **Frontend**: ricostruire ogni pagina come ERB + Turbo + Stimulus + daisyUI (default); quale tema.
- **Soglia di equivalenza**: JSON esatto (default); HTML per testo visibile (default), solo status o esatto.
- **Dati**: prima lo stesso database e le stesse tabelle, oppure un nuovo schema con una migrazione dei dati.
- **Auth e sessioni**: formato degli hash delle password, cookie e token API che devono continuare a funzionare.
- **Compatibilità**: URL, nomi dei campi JSON, status code, variabili d'ambiente, upload, webhook, email.
- **Lavoro in background e realtime**: Active Job su Solid Queue; Action Cable / Turbo Stream.
- **Checkpoint e cut-over**: quando fermarsi per il tuo via libera, e il target di deploy.

## La mappa

Il port di un'app completa dura più di una sessione, quindi `rails/port/MAP.md` lo porta da una
sessione all'altra: l'obiettivo, un indice degli ADR, ogni route e unità con il suo stato (`open`,
`claimed`, `done`), le domande aperte e cosa è fuori perimetro. `rails-anything app status <repo> --write`
genera `rails/port/PORT_MAP.md` a partire da ciò che viene misurato.
