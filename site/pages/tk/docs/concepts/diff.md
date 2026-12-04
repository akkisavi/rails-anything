---
title: "Diff, belli tapawutlar we drift"
description: "Ýazga alnan ýagdaýlary Ruby portunda gaýtadan işlediň."
---

# Diff, belli tapawutlar we drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` ýazylan her ýagdaýy Ruby portunda gaýtadan işledýär. Netije **N/N** bolmaly. Ol gabat gelmezlikleri toparlaýar we her biriniň ilkinji tapawut ýerini görkezýär. Gabat gelmezlik özüni alyp baryş tapawudydyr: ýazgyny däl, porty düzediň.

## Bahalar nähili deňeşdirilýär

- Ýalňyşlyk maşgalalary diller arasynda gabatlaşdyrylýar: `ValueError` / `IllegalArgumentException` / `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`; `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException` -> `ZeroDivisionError`; adaty `Error` / `RuntimeException` -> `RuntimeError`.
- Habarlar diňe `diff --messages` bilen deňeşdirilýär.
- Sanlar görnüşini saklaýar: `diff` `1` we `1.0` arasyndaky tapawudy bilýär.

## Saklanyp galmak

Porta yzygiderli üç üýtgeşme girizilende hiç bir täze ýagdaý gabat gelmese, `diff` portuň **saklanyp galandygyny** aýdýar. Üýtgetmegi bes ediň, galan tapawutlary ulanyja görkeziň we soraň: ol ýetmeýän düzgüni bilip biler.

## Belli tapawutlar

Port özüni alyp barşy, şol sanda ýalňyşlyklary saklaýar. Belli ýalňyşlygy bolşy ýaly geçiriň; `gate` geçenden soň ony aýratyn üýtgeşmede ulanyjynyň razylygy bilen düzediň we üýtgedýän her ýagdaýyny `rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) içine ýazyň.

## Drift

```sh
rails-anything drift <repo>
```

Asyl programma üýtgemegini dowam etdirýärmi? `drift` asyl programmany ýazylan ähli unit we HTTP/CLI ýagdaýlarynda täzeden işledýär, indi başgaça jogap berýän ýagdaýlary hem-de hiç bir ýagdaýda ýazylmadyk route'lary sanaýar. Her üýtgän unit üçin ýene `record`, soňra `diff` işlediň: täze tapawutlar asyl taslamada nämäniň üýtgändigini görkezýär.
