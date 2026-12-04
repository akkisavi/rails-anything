---
title: "기여하기"
description: "Rails Anything에 기여하는 방법."
---

# 기여하기

[GitHub](https://github.com/akkisavi/rails-anything)에서 이슈와 pull request를 환영합니다.

pull request를 열기 전에 다음을 확인하세요.

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **결과를 절대 조작하지 마세요.** 존재하지 않는 기능에 대해 하드코딩한 숫자나 UI를 넣지 말고, 아직
  완성되지 않은 것은 "planned"로 표시하세요.
- gate의 의미를 바꾸려면 spec과 `docs/decisions.md`에 한 줄 기록이 필요합니다.
- 언어를 추가하려면 recorder, 레지스트리 항목, spec이 필요합니다. 리포지토리의
  `docs/ADDING_A_LANGUAGE.md`를 참고하세요.
