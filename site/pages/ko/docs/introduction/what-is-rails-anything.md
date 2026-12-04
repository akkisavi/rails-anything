---
title: "Rails Anything이란"
description: "앱을 Ruby on Rails로 한 조각씩 마이그레이션하고, 매 단계마다 원본과 비교해 검증합니다."
---

# Rails Anything이란

Rails Anything은 TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust,
Swift로 작성된 앱을 Hotwire(Turbo + Stimulus), Tailwind CSS, daisyUI를 갖춘 **Ruby on Rails 8**로
마이그레이션합니다. 한 번에 한 조각씩 옮기며, 각 조각이 원본과 똑같이 동작한다는 것을 증명합니다.

Ruby 코드는 코딩 에이전트가 작성합니다. Rails Anything은 에이전트에게 기준이 되는 사실을 제공합니다.
명세는 원본의 **기록된 동작**이지, 원본의 테스트나 누군가가 코드를 읽고 해석한 내용이 아닙니다.

## 하는 일과 하지 않는 일

Rails Anything은 코드를 번역하지 않습니다. 대신 에이전트가 추측할 수 없는 것을 제공합니다.

- **계획**: `analyze`는 언어, 프레임워크, 라우트, 템플릿, 함수를 웨이브 단위로 나열하고, 모든
  의존성과 그에 대응하는 Rails 대안, 그리고 사용자와 함께 정해야 할 결정 사항을 정리합니다.
- **기록**: `record`는 생성된 입력과 주어진 입력으로 원본의 함수를 실행하고, `app record`는 모든
  HTTP 요청(또는 CLI 호출)이 돌려준 응답을 부수 효과까지 포함해 저장합니다.
- **실행 중인 앱**: 프런트 도어는 원본 앞에 Rails를 두고, Rails가 아직 맡지 않은 라우트를 모두
  원본으로 프록시합니다. 그래서 앱은 처음부터 끝까지 계속 동작합니다.
- **판정**: `diff`와 `app replay`가 Rails 포팅본을 기록과 비교하며, `gate`를 통과해야만 그 조각이
  완료됩니다.

## 무엇을 완료로 보는가

기준은 테스트가 아니라 동작입니다. `gate`를 통과하면 조각이 완료됩니다. 즉, 기록된 모든 케이스가
일치하고, 기록 수정, 스텁, 포팅 코드에 붙여 넣은 기록 응답, 기록되지 않은 에러 경로, 이전보다
줄어든 테스트 수, rubocop, brakeman에 대한 검사를 모두 통과해야 합니다. 직접 작성한
`bin/rails test`도 함께 실행됩니다.

## 파일 위치

생성하는 모든 파일은 `<repo>/rails/`에 있습니다. Rails 앱과, 계획, 결정 사항, 용어집, 규칙, 기록된
케이스, 포팅 맵을 담은 `rails/port/`입니다. 원본은 절대 수정하지 않습니다.

## 다음 단계

- [빠른 시작](/ko/docs/introduction/quick-start)
- [루프](/ko/docs/concepts/the-loop)
- [앱 전체 포팅하기](/ko/docs/whole-apps/overview)
