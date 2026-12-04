---
title: "FAQ"
description: "Rails Anything에 대해 자주 묻는 질문."
---

# FAQ

## 제 코드를 번역해 주나요?

아니요. Ruby 코드는 코딩 에이전트가 작성합니다. Rails Anything은 원본의 동작을 기록하고, Rails
프런트 도어 뒤에서 앱이 계속 동작하게 하며, 각 조각이 일치하는지 알려 줍니다.

## 원본을 수정하나요?

아니요. 생성하는 모든 파일은 `<repo>/rails/`에 있습니다. `--from-tests`는 테스트가 실행되는 동안
소스 파일을 계측하고, 끝나면 바이트 단위까지 그대로 복원합니다.

## 제 앱에서 실행해도 안전한가요?

기록은 원본의 실제 코드를 실행합니다. 복사본에서 테스트 데이터베이스와 함께 작업하세요
(`--db-reset`). 절대로 프로덕션 데이터를 대상으로 실행하지 마세요.

## 왜 Rails, Hotwire, daisyUI인가요?

기본 대상 스택이기 때문입니다. Turbo와 Stimulus로 서버에서 렌더링한 HTML에 Tailwind와 daisyUI로
스타일을 입힙니다. ADR에서 다른 선택을 할 수도 있습니다.

## 어디서 나온 아이디어인가요?

Rails Anything은 Erkam Yaman의 [rust-anything](https://github.com/erkamyaman/rust-anything)에서
영감을 받았습니다. rust-anything은 같은 방식으로 앱을 Rust로 마이그레이션합니다. 코드를 Rust로
옮긴다면 그쪽을 사용하세요.
