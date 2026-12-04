---
title: "Đóng góp"
description: "Cách đóng góp cho Rails Anything."
---

# Đóng góp

Chúng tôi luôn hoan nghênh issue và pull request trên [GitHub](https://github.com/akkisavi/rails-anything).

Trước khi mở pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Không bao giờ làm giả kết quả.** Không hardcode số liệu hay UI cho những tính năng chưa tồn tại; hãy gắn nhãn
  "planned" cho những thứ chưa hoàn thành.
- Thay đổi ngữ nghĩa của gate cần có spec và một dòng trong `docs/decisions.md`.
- Thêm một ngôn ngữ cần có recorder, một mục trong registry và spec: xem
  `docs/ADDING_A_LANGUAGE.md` trong repository.
