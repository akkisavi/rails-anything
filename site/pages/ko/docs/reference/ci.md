---
title: "CI"
description: "번들된 GitHub Action으로 모든 pull request에서 gate를 실행합니다."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

원본 개발이 계속되는 동안에는 `rails-anything drift <repo>`도 추가하세요. 업스트림 변경이 drift된
케이스로 드러납니다.
