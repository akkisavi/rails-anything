---
title: "Analyze"
description: "Migration का plan बनाएँ: routes, templates, waves में functions, dependencies और फ़ैसले।"
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` सिर्फ़ report करता है। यह एक साधारण command है, इसलिए report में कोई tokens खर्च नहीं होते। यह list करता है:

- repository से पहचानी गई भाषाएँ और frameworks;
- routes, templates और functions, [waves](/hi/docs/concepts/the-loop#waves) में grouped, साथ में
  `start_here` units;
- हर dependency उसके Rails equivalent के साथ, और जहाँ कोई equivalent नहीं है वहाँ `rails: null`;
- हर unit के risks, उनके `file:line` के साथ;
- वे फ़ैसले जो आपके साथ तय करने हैं, हर एक के साथ एक सुझाव।

जिस dependency का कोई Rails equivalent नहीं है, उसे कभी चुपचाप हाथ से नहीं लिखा जाता: primary sources से
उसकी research करें और उसे flag करें।
