---
title: "Rules"
description: "あなたが修正した動作を、以降のすべての部分で守ります。"
---

# Rules

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

移植版の動作をあなたが修正すると、エージェントはすぐにそれをルールとして追加します。以降のすべての部分は
コードを書く前にルールを読むので、同じ間違いが繰り返されることはありません。ルールは
`rails/port/RULES.md` に保存されます。
