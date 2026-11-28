---
title: "Go에서 Ruby로"
description: "Go 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# Go에서 Ruby로

Recorder: polyglot Go 어댑터(함수마다 드라이버를 생성하고 `go build`). 프레임워크: net/http, Gin,
Echo, Fiber, chi 라우트는 `analyze`가 찾아냅니다.

## 구문

- **값으로서의 에러**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (recorder는 nil이 아닌 에러 반환을 raise로 보고합니다). sentinel 에러(`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise`(RuntimeError).
- **다중 반환값** -> 배열이나 작은 `Data.define`. 단, 두 번째 값이 에러인 경우는 제외합니다.
- **제로 값**: 설정하지 않은 `int`는 `0`, `string`은 `""`이며, nil 슬라이스는 JSON `null`로, 빈
  슬라이스는 `[]`로 마샬링됩니다. 기록된 JSON과 정확히 맞추세요.
- **구조체** -> `Data.define` / `Struct`. JSON 태그(`json:"user_id,omitempty"`)가 키 이름과 제로 값
  생략 여부를 정합니다. `omitempty`는 `compact`나 명시적 검사로 포팅하세요.
- **맵**: Go에서는 순회 순서가 무작위이므로 recorder에는 정렬된 순서나 노이즈가 섞인 순서로
  나타납니다. 원본의 출력이 맵에서 나왔다면 출력 전에 정렬하세요.
- **고루틴/채널** -> 순차 코드. 백그라운드 작업이었다면 Active Job.
- **핸들러**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin의 `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)`은
  `msg + "\n"`을 text/plain으로 씁니다: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> 같은 테이블을 쓰는 ActiveRecord.

## 함정

- **정수 타입**: `int32`/`int64`/`uint8`은 오버플로하면 값이 순환(wrap)하지만 Ruby는 그렇지
  않습니다. 기록된 케이스가 그 지점에 도달할 때만 순환을 포팅하세요. 정수 나눗셈은 0 쪽으로
  버립니다(`-7 / 2 == -3`). Ruby는 내림이므로 `.fdiv(b).truncate`를 쓰세요. `%`는 피제수의 부호를
  따릅니다: `remainder`.
- **반올림**: `math.Round(-2.5) == -3`(0.5는 0에서 먼 쪽으로)으로 Ruby의 `round`와 같습니다.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **문자열은 바이트**: `len(s)`는 바이트 수를 세고, `s[i]`는 바이트이며, `for i, r := range s`는
  rune 단위로 순회합니다. Ruby의 `length`는 문자 수를 셉니다. 원본이 바이트를 쓰는 곳에서는
  `bytesize` / `byteslice`를 쓰세요.
- **`strings.Title`, `strings.ToUpper`**는 Ruby의 `upcase`처럼 유니코드를 인식합니다.
  `strings.Fields` -> `split`(인자 없음).
- **JSON의 float**: Go는 1.0을 담은 float64를 `1`로 씁니다. 기록에서는 int로 나타납니다.
- **time.Time**은 나노초가 포함된 RFC 3339로 마샬링됩니다. `iso8601(9)`를 쓰고 Go처럼 끝의 0을
  잘라내세요.
