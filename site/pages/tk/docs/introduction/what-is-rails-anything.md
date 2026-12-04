---
title: "Rails Anything näme"
description: "Programmany Ruby on Rails-e bölekleýin geçiriň we her ädimde asyl nusga bilen barlaň."
---

# Rails Anything näme

Rails Anything TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust ýa-da Swift bilen ýazylan programmany Hotwire (Turbo + Stimulus), Tailwind CSS we daisyUI bilen **Ruby on Rails 8**-e geçirýär. Muny bölekleýin ýerine ýetirýär we her bölegiň asyl nusga ýaly işleýändigini subut edýär.

Ruby koduny siziň kod ýazýan agentiňiz ýazýar. Rails Anything oňa ygtybarly esas berýär: spec testler ýa-da kimdir biriniň kody okap düşünişi däl-de, asyl programmanyň **ýazga alnan özüni alyp barşydyr**.

## Näme edýär we näme etmeýär

Rails Anything kody terjime etmeýär. Ol agentiň çaklap bilmeýän zatlaryny üpjün edýär:

- **meýilnama**: `analyze` dilleri, framework'leri, route'lary, şablonlary we funksiýalary tolkunlarda, her baglanyşygy Rails ekwiwalenti bilen we siziň bilen çözülmeli kararlary sanaýar;
- **ýazgy**: `record` asyl funksiýalary döredilen we berlen girişlerde işledýär, `app record` bolsa her HTTP isleginiň (ýa-da CLI çagyrmasynyň) jogabyny, gapdal täsirleri bilen birlikde saklaýar;
- **işleýän programma**: front door Rails-i asyl programmanyň öňünde ýerleşdirýär we Rails-iň heniz eýeçilik etmeýän her route-yny proksileýär, şonuň üçin programma bütin dowamynda işleýär;
- **netije**: `diff` we `app replay` Rails portuny ýazgy bilen deňeşdirýär, bölek diňe `gate` geçende tamamlanýar.

## Tamamlanmak nämäni aňladýar

Testleriňiz däl, özüni alyp baryş. Bölek `gate` geçende tamamlanýar: ýazylan her ýagdaý gabat gelýär we redaktirlenen ýazgylar, stub'lar, porta goýlan ýazylan jogaplar, ýazylmadyk ýalňyşlyk ýollary, öňküsinden az test, rubocop we brakeman barlaglarynyň hemmesi geçýär. Siziň `bin/rails test` hem işleýär.

## Faýllar nirede ýerleşýär

Onuň ýazýan ähli zady `<repo>/rails/` içinde: Rails programmasy we meýilnama, kararlar, sözlük, düzgünler, ýazylan ýagdaýlar hem-de port kartasy bolan `rails/port/`. Asyl programma hiç haçan üýtgedilmeýär.

## Indiki ädim

- [Çalt başlamak](/tk/docs/introduction/quick-start)
- [Sikl](/tk/docs/concepts/the-loop)
- [Tutuş programmany geçirmek](/tk/docs/whole-apps/overview)
