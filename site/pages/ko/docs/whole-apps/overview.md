---
title: "앱 전체 포팅하기"
description: "원본 앱에서 독립적인 Rails 8 앱까지, 모든 단계에서 앱이 동작하는 상태로 옮깁니다."
---

# 앱 전체 포팅하기

목표는 원본과 똑같이 동작하는 독립적인 Rails 8 앱(Hotwire, Tailwind, daisyUI)이며, 원본은 참고용으로만
남깁니다. 앱은 모든 단계에서 실행 가능한 상태를 유지합니다.

1. **결정 사항 정리**: 포팅에 필요한 모든 결정을 사용자와 함께 정하고 ADR로
   `rails/port/DECISIONS.md`에 기록합니다.
2. HTTP나 CLI로 앱 전체를 **기록**합니다: [기록과 재생](/ko/docs/whole-apps/record-replay)
3. **프런트 도어**: Rails가 진입점을 맡고, 아직 포팅되지 않은 부분은 프록시합니다:
   [프런트 도어와 wire](/ko/docs/whole-apps/front-door)
4. 낮은 웨이브부터 **라우트 단위로 포팅**하고, 매번 재생합니다.
5. 더 이상 원본으로 넘어가는 요청이 없으면 **Lift**합니다: [Lift와 전환](/ko/docs/whole-apps/lift)

## 결정 사항

- **형태와 범위**: 어떤 진입점을 옮길지, 모든 기능을 옮길지 아니면 쓰지 않는 기능은 버릴지, 관리자
  영역, API.
- **프런트엔드**: 모든 페이지를 ERB + Turbo + Stimulus + daisyUI로 다시 만들지(기본값), 어떤 테마를
  쓸지.
- **동등성 기준**: JSON은 정확히 일치(기본값). HTML은 보이는 텍스트 기준(기본값), 상태 코드만, 또는
  정확히 일치.
- **데이터**: 우선 같은 데이터베이스와 테이블을 쓸지, 새 스키마와 데이터 마이그레이션을 할지.
- **인증과 세션**: 비밀번호 해시 형식, 계속 동작해야 하는 쿠키와 API 토큰.
- **호환성**: URL, JSON 필드 이름, 상태 코드, 환경 변수, 업로드, 웹훅, 이메일.
- **백그라운드 작업과 실시간 기능**: Solid Queue 기반 Active Job, Action Cable / Turbo Streams.
- **체크포인트와 전환**: 언제 멈춰서 사용자의 승인을 받을지, 그리고 배포 대상.

## 맵

앱 전체 포팅은 한 세션 안에 끝나지 않으므로 `rails/port/MAP.md`가 세션 사이에 작업을 이어 줍니다.
목표, ADR 목록, 모든 라우트와 유닛의 상태(`open`, `claimed`, `done`), 열린 질문, 범위 밖의 항목이
담깁니다. `rails-anything app status <repo> --write`는 측정한 결과를 바탕으로
`rails/port/PORT_MAP.md`를 생성합니다.
