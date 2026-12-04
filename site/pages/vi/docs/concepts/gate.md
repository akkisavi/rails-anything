---
title: "Gate"
description: "Xong nghĩa là gate pass."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Gate của một unit kiểm tra những gì

- unit đã được ghi lại, và bản ghi còn nguyên vẹn (một `cases.jsonl` bị sửa sẽ fail);
- bản ghi còn mới (bản gốc đã thay đổi: hãy ghi lại);
- cú pháp Ruby hợp lệ và method đã được định nghĩa;
- không có stub `NotImplementedError` / `TODO` và không có lời gọi debugger;
- kết quả được tính toán: câu trả lời đã ghi bị viết thẳng vào code sẽ fail;
- bản port dài tối đa gấp 3 lần số dòng của bản gốc cộng thêm 50;
- mọi `raise` / `throw` trong bản gốc đều được một case đã ghi chạm tới (thêm case bằng
  `record --inputs` khi gate chỉ ra);
- số test và assertion không bao giờ ít hơn so với lần gate pass gần nhất;
- rubocop sạch;
- mọi case đã ghi đều khớp.

Mỗi bước kiểm tra fail đều kèm một `fix`: hãy chạy nó trước.

## Trong CI

GitHub Action đi kèm sẽ chạy `gate` trên mọi pull request: xem [CI](/vi/docs/reference/ci).
