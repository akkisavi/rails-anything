---
title: "프런트엔드"
description: "React, Vue, Angular와 서버 템플릿을 ERB, Turbo, Stimulus, daisyUI로 옮기는 방법."
---

# 프런트엔드

HTML은 서버가 렌더링하고, Turbo가 SPA처럼 느껴지게 만들며, Stimulus가 작은 동작을 더하고, daisyUI가
컴포넌트를 제공합니다. 재생은 페이지를 보이는 텍스트로 비교하므로 모든 콘텐츠와 모든 흐름을 그대로
유지하세요. 마크업은 자유롭게 바꿔도 됩니다.

## 설정(대부분은 front-door가 해 줍니다)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs`와 `daisyui-theme.mjs`는 같은 위치에 있습니다(daisyUI 릴리스에서 내려받으며, Tailwind
  standalone CLI가 Node 없이 불러옵니다). 뷰를 수정하는 동안에는 `bin/dev`(또는
  `bin/rails tailwindcss:watch`)를 실행해 두세요.
- 테마: 레이아웃에 `<html data-theme="light">`를 넣습니다. 테마 전환기는
  `document.documentElement.dataset.theme`를 설정하고 쿠키에 저장하는 Stimulus 컨트롤러입니다.
- 레이아웃: 원본의 링크를 담은 daisyUI `navbar`(사이드 내비게이션이라면 `drawer`),
  `container mx-auto p-4`를 적용한 `main`, `alert alert-success` / `alert-error`로 표시하는 플래시
  메시지.

## 대응표

| 원본 | Rails |
|---|---|
| 페이지 / 라우트 컴포넌트(React, Vue, Angular, Svelte, Next.js 페이지) | 컨트롤러 액션 + `app/views/<resource>/<action>.html.erb` |
| 재사용 컴포넌트(`<ProductCard>`) | 파셜 `_product_card.html.erb`(로직과 함께 반복해서 쓰이면 ViewComponent) |
| Props | 파셜 locals: `render "product_card", product: p` |
| 클라이언트 라우터 링크(`<Link>`, `router.push`) | `link_to` / `button_to`. SPA식 내비게이션은 Turbo Drive가 처리 |
| UI 전용 상태(열림, 탭, 토글)를 위한 `useState` / `ref` | `static values`와 `targets`를 쓰는 Stimulus 컨트롤러 |
| 가져온 뒤 렌더링(`useEffect(fetch)`, SWR, React Query) | 서버에서 렌더링. 지연 로딩할 부분은 `<turbo-frame src=... loading="lazy">` |
| 클라이언트 측 제출 + JSON API를 쓰는 폼 | `form_with model:`. 에러가 나면 `status: :unprocessable_entity`로 다시 렌더링 |
| 낙관적 업데이트 / 실시간 목록 | Turbo Stream 응답(`turbo_stream.append/replace/remove`) |
| WebSocket / 폴링 업데이트 | `turbo_stream_from @room` + 모델의 `broadcasts_to`(Action Cable) |
| 모달 | Stimulus 컨트롤러로 여는 daisyUI `modal`(`<dialog>`), 내용은 `turbo-frame id="modal"` 안에 |
| 무한 스크롤 / "더 보기" | 다음 페이지를 `loading="lazy"`로 불러오는 Turbo Frame |
| 디바운스를 건 입력 즉시 검색 | 300 ms 뒤에 폼을 제출하는 Stimulus 컨트롤러, 결과는 Turbo Frame에 |
| 클라이언트 측 검증(zod, yup) | ActiveModel 검증, HTML5 `required`/`pattern`, daisyUI `validator` 클래스 |
| CSS modules / styled-components / Bootstrap 클래스 | Tailwind 유틸리티 + daisyUI 컴포넌트 |
| 전역 스토어(Redux, Pinia, Context) | 서버가 곧 스토어. 사용자별 상태는 세션에, 컨트롤러 간 UI는 Stimulus outlets로 |
| i18n 문자열 | `config/locales/*.yml` + `t(".key")` |
| 서버 템플릿(Jinja, Thymeleaf, Blade, EJS, Razor, Go 템플릿) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, 블록/섹션 -> `content_for` / `yield`, include -> 파셜 |

## 자주 쓰는 daisyUI 컴포넌트

`btn`(`btn-primary`, `btn-ghost`, `btn-sm`), `card`(`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table`(`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`fieldset` + `label`과 함께 쓰는 `input`/`select`/`textarea`(daisyUI 5), 버튼 그룹과 페이지네이션에는
`join`, 대시보드에는 `stat`, 마법사 화면에는 `steps`, 플래시에는 `toast`, 지연 로딩 프레임에는
`skeleton`과 `loading`.

## 규칙

- URL, 페이지 제목(`content_for :title`), 헤딩, 레이블, 버튼 텍스트, 테이블 컬럼, 빈 상태 문구를
  원본과 똑같이 유지하세요. 재생이 텍스트를 검사합니다.
- ADR에서 따로 정하지 않았다면 폼은 같은 경로에 같은 필드 이름으로 전송합니다. 기록된 POST 케이스가
  계속 동작하도록 `name` 속성을 유지하세요.
- 원본이 첫 로딩 때 보여 주던 것은 모두 서버에서 렌더링하세요. 원본에서 지연 로딩되던 것만 지연
  프레임으로 만듭니다.
- 접근성: 진짜 `<button>`/`<a>`, `<label for>`, Turbo Stream 대상에 `aria-live`, 모달이 열리면
  포커스를 모달 안으로 이동. daisyUI 컴포넌트는 올바른 요소를 쓰면 접근성을 갖춥니다.
- 인라인 `<script>`는 쓰지 않습니다. 동작은 `app/javascript/controllers/*_controller.js`에 두고
  (`bin/rails generate stimulus name`), importmap으로 고정합니다.
- JavaScript 동작이 있는 흐름마다 시스템 테스트(`bin/rails generate system_test`)를 작성하세요.
