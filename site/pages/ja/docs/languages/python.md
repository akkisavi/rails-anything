---
title: "Python から Ruby へ"
description: "Python の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Python から Ruby へ

レコーダー: Python アダプター (関数を import して呼び出します。トップレベルのコードも実行されます)。
フレームワーク: Flask、FastAPI、Django のルートは `analyze` が検出します。

## 構文の対応

- **エラー**: `raise ValueError(...)` -> `raise ArgumentError, "..."`、`KeyError` -> `KeyError`、
  `IndexError` -> `IndexError`、`TypeError` -> `TypeError`、アプリ独自の例外クラス ->
  同じ名前の `class Name < StandardError`。
- **None** -> `nil`。`Optional[T]` の引数はデフォルトで `nil` にします。`x or default` が同じ動作に
  なるのは、`x` が決して `0`、`""`、`[]`、`{}` にならない場合だけです。Python はこれらを偽として
  扱いますが、Ruby はそうしません。`x.presence || default` か明示的なチェックを使ってください。
- **真偽値の判定**: `if items:` -> `if items.any?` (または `unless items.empty?`)、`if s:` ->
  `unless s.empty?`、`if n:` -> `unless n.zero?`。
- **内包表記** -> `map` / `select` / `filter_map` / `each_with_object`、`dict(zip(a, b))` ->
  `a.zip(b).to_h`、`enumerate` -> `each_with_index`、`sorted(x, key=f)` -> `sort_by` (どちらも
  安定ソート)、`sum` -> `sum`。
- **文字列**: `len`、スライス、インデックスは Ruby の `String#length`/`[]` と同じくコードポイントを
  数えます。`s[a:b]` -> `s[a...b]`、`s[-1]` は同じ動作、f-string -> 式展開。引数なしの `str.split()` ->
  `split` (どちらも空白をまとめます) ですが、`split(" ")` は異なります。Python は空文字列を残し、
  Ruby の `split(" ")` は awk 方式です。`split(/ /, -1)` を使ってください。
- **辞書** は Ruby のハッシュと同じく挿入順を保ちます。JSON に出るときは、文字列キーはシンボルではなく
  文字列 (`"name"`) のままにします。
- **クラス**: dataclass -> `Struct` / `Data.define` または普通のクラス、`@property` -> 読み取り
  メソッド、`__eq__`/`__hash__` -> `==`/`eql?`/`hash`。
- **Django/Flask**: ビュー -> コントローラーアクション、`request.args` -> `params`、`jsonify(x)` ->
  `render json: x`、`abort(404)` -> `head :not_found` (または元のアプリのエラーボディ)、Django ORM ->
  ActiveRecord (`filter` -> `where`、`exclude` -> `where.not`、`get` -> `find_by!`、
  `select_related` -> `includes`)。

## 落とし穴

- **丸め**: `round(2.5) == 2` (偶数丸め) ですが、Ruby では `2.5.round == 3` です。`round(half: :even)` を
  使ってください。`round(x, 2)` も 2 進数の値に対して偶数丸めを行います: `round(2.675, 2) == 2.67`。
- **除算**: `/` は常に float を返します (`7 / 2 == 3.5`、`4 / 2 == 2.0`) が、Ruby では `7 / 2 == 3` です。
  `fdiv` か `/ 2.0` を使ってください。`//` は切り捨てで、`-7 // 2 == -4` は Ruby の `-7 / 2` と同じです。
- **剰余** はどちらの言語でも除数の符号を取ります (`-7 % 2 == 1`)。同じ動作です。
- **int と float**: `diff` は `2` と `2.0` を区別します。`x / 2` を返す関数は、`x` が偶数でも float を返します。
- **大きな整数** はどちらの言語でもオーバーフローしません。同じ動作です。
- **`str.isalpha`/`isdigit`** は Unicode を考慮します。Ruby の `/[[:alpha:]]/` も同様ですが、`/[a-z]/` は違います。
- **正規表現**: Python の `\w`、`\d` は Unicode の文字と数字にマッチしますが、Ruby では ASCII のみです。
  元のアプリが非 ASCII のテキストを扱う場合は `\p{Word}` / `\p{Nd}` か `[[:alnum:]_]` を使ってください。
  `re.match` は先頭だけに固定されます (Ruby の `\A`)。`re.fullmatch` -> `\A...\z`。
- **異なる型の混在したソート** は Python では `TypeError` を、Ruby では `ArgumentError` を送出します。
- **ミュータブルなデフォルト引数** (`def f(x=[])`) は呼び出し間で状態を共有します。このバグは記録済み
  ケースに現れている場合だけ移植します。
- **時計と乱数**: 固定する (時刻を引数で渡す) か、ワイルドカードについてユーザーに確認してください。
