# HeartPin Web Finish Polish Design

작성일: 2026-09-02

## 목적

현재 구현된 HeartPin Web의 코지 디자인과 `지도 + 기록 패널` 구조를 유지하면서, 프로토타입처럼 보이는 세부 요소를 제품 수준으로 마감한다. 화면의 정보 구조나 데이터 흐름은 바꾸지 않고 아이콘, 빈 상태, 로그인 브랜딩, 중간 너비 대응, 키보드 접근성을 작은 변경으로 정리한다.

## 현재 상태

- 데스크톱 진입점은 `src/web/WebApp.jsx`이며 Home과 Web Map shell을 선택한다.
- Home은 여행 목록, 지역 필터, 지도 진입, 새 여행, 업로드, 정리함 진입을 제공한다.
- Map shell은 Leaflet 지도와 고정 폭 기록 패널을 나란히 표시한다.
- 기록 패널은 전체 여행 목록과 선택 여행의 Spot deck을 전환한다.
- 로그인, 업로드, 정리함, 여정 재생, 새 여행 미리보기는 전역 overlay로 동작한다.
- 크림·코랄·하늘색 팔레트, Jua/Gowun Dodum/Quicksand 글꼴, 바라·뇽이 캐릭터는 현재 제품 정체성의 핵심이다.

## 설계 원칙

1. 현재 색상, 글꼴, 캐릭터, 둥근 형태, 지도 중심 구성을 보존한다.
2. 새로운 디자인 시스템이나 외부 아이콘 의존성을 도입하지 않는다.
3. 변경은 Web shell과 Web이 사용하는 공통 컴포넌트에만 한정한다.
4. 데이터 mutation, Supabase 계약, Mobile shell, 업로드 파이프라인은 변경하지 않는다.
5. 장식보다 상태와 행동의 명확성을 우선한다.
6. 모든 새 모션은 `transform`과 `opacity`만 사용하고 `prefers-reduced-motion`을 존중한다.

## 범위

### 1. 공통 Web 아이콘

`src/components/ui.jsx`에 작은 인라인 SVG 아이콘 컴포넌트를 추가한다.

- 인터페이스: `Icon({ name, size = 18, className = "", decorative = true })`
- 첫 범위 이름: `map`, `plus`, `image`, `inbox`, `pin`, `plane`, `camera`, `sparkle`, `play`, `pause`, `star`, `warning`, `loader`
- 모든 아이콘은 동일한 `viewBox`, stroke 두께, line cap을 사용한다.
- 행동을 나타내는 아이콘은 인접한 텍스트나 버튼의 `aria-label`로 의미를 전달한다.
- 국기, 지도, 사진, 폴더, 카메라처럼 조작 UI에 쓰인 이모지를 SVG로 교체한다.
- 바라·뇽이 대사에 포함된 서술적 기호나 사용자가 저장한 텍스트는 변환하지 않는다.

### 2. Home 빈 상태

`src/components/Home.jsx`에서 선택 지역에 여행이 없을 때 일반 여행 grid 대신 전용 빈 상태를 표시한다.

- 바라 캐릭터, `아직 이쪽 여행이 없어요` 제목, 짧은 설명을 제공한다.
- `새 여행 만들기`를 주 행동으로 제공한다.
- `사진 불러오기`를 보조 행동으로 제공한다.
- 여행이 하나 이상이면 기존 여행 카드와 새 여행 카드를 그대로 사용한다.
- 빠른 작업 영역은 기존과 동일하게 유지한다.

### 3. 기록 패널 빈 상태

`src/components/Rnb.jsx`의 overview에서 선택 지역에 여행이 없을 때 빈 목록 대신 다음 행동을 안내하는 빈 상태를 표시한다.

- `첫 여행을 만들어 지도에 핀을 남겨보세요` 안내를 표시한다.
- RNB는 현재 `onSelectTrip`만 받으므로 새 mutation prop을 추가하지 않는다.
- Home으로 돌아갈 수 있는 기존 상단 브랜드 동선과 정리함/업로드 top bar를 안내한다.
- 새 빈 상태는 실제 버튼처럼 보이지만 동작하지 않는 가짜 CTA를 만들지 않는다.

### 4. 데스크톱 로그인 브랜딩

`src/App.jsx`의 `SupabaseLogin`에 현재 Web 브랜드 요소를 적용한다.

- HeartPin 로고와 `우리 둘만의 여정` wordmark를 로그인 카드 상단에 표시한다.
- 바라·뇽이 캐릭터와 짧은 환영 문구를 추가한다.
- 이메일, 비밀번호, 오류, busy 상태와 로그인 함수는 그대로 유지한다.
- 입력 label은 input 위에 유지하고 오류는 form 안에서 inline으로 표시한다.
- 모바일 로그인 컴포넌트는 변경하지 않는다.

### 5. 중간 데스크톱 너비 대응

`src/styles.css`에 Web 전용 중간 breakpoint를 추가한다.

- 1180px 이하: 기록 패널 폭을 360px, stage gap과 padding을 소폭 축소한다.
- 1000px 이하: 기록 패널 폭을 332px로 줄이고 카드 내부 여백과 일부 보조 문구 크기를 한 단계 줄인다.
- 880px 이하: 기존 세로 적층 전환을 유지한다.
- 지도 최소 높이 440px와 panel collapse 동작을 보존한다.
- Mobile shell의 `.hpm-*` 규칙은 수정하지 않는다.

### 6. 접근성과 조작 상태

현재 시각 디자인을 바꾸지 않으면서 Web의 키보드 조작 신뢰성을 높인다.

- `button`, `input`, `textarea`, `select`에 `:focus-visible` outline을 추가한다.
- Spot deck 페이지 점을 클릭 가능한 `span`에서 `button`으로 변경하고 현재 위치를 `aria-current="step"`으로 표시한다.
- Spot 대표 사진 영역을 실제 `button`으로 만들고 `사진 보기` 접근성 이름을 제공한다.
- 장식 SVG는 `aria-hidden="true"`, focusable false로 렌더한다.
- disabled 버튼은 색상뿐 아니라 opacity와 cursor로 상태를 구분한다.
- hover-only로 노출되던 여행 카드의 `여정 열기` 문구는 `:focus-visible`에서도 노출한다.

### 7. 표면 밀도 조정

`src/styles.css`에서 색상과 형태는 유지하되 겹치는 그림자를 한 단계 정리한다.

- 최상위 지도와 기록 패널의 elevation은 유지한다.
- 내부 여행 카드와 빠른 작업 카드는 기본 그림자를 더 약하게 하고 hover/focus에서만 기존 수준으로 올린다.
- modal, gallery, journey overlay 그림자는 유지한다.
- border radius와 색상 token은 변경하지 않는다.
- 새로운 gradient, glass effect, perpetual animation은 추가하지 않는다.

## 파일 구조

### 수정

- `src/components/ui.jsx`
  - 공통 Web SVG `Icon` 추가
- `src/components/Home.jsx`
  - 조작용 이모지 교체, 여행 빈 상태 추가
- `src/components/Rnb.jsx`
  - 기록 패널 빈 상태, Spot 대표 사진 버튼, 페이지 점 버튼
- `src/components/MapBoard.jsx`
  - 지역 배지 아이콘 통일
- `src/components/Upload.jsx`
  - 업로드 상태 아이콘 통일
- `src/components/TripPreview.jsx`
  - 위치·지역·완료 표시 아이콘 통일
- `src/components/Journey.jsx`
  - 재생·일시정지·완료 UI 아이콘 통일
- `src/components/Inbox.jsx`
  - 위치·추천·경고 상태 아이콘 통일
- `src/App.jsx`
  - Web Supabase 로그인 브랜딩
- `src/styles.css`
  - 아이콘, 빈 상태, 로그인, focus-visible, 중간 breakpoint, 그림자 보정

### 테스트

- `src/components/Home.test.jsx`
  - 여행이 있을 때 기존 카드 유지
  - 여행이 없을 때 빈 상태와 두 행동 노출
- `src/components/Rnb.test.jsx`
  - overview 빈 상태
  - Spot 대표 사진과 deck 점의 button semantics
- `src/App.test.jsx`
  - Web Supabase 로그인에 HeartPin 브랜드와 캐릭터 노출
- 기존 `src/features/map/MapShell.test.jsx`
  - shell wiring 회귀 확인

## 데이터와 상태 흐름

새 상태나 API 호출은 추가하지 않는다.

- Home 빈 상태는 기존 `trips.length`에서 파생한다.
- RNB 빈 상태는 기존 `trips.length`에서 파생한다.
- 로그인 브랜딩은 정적 UI이며 기존 `signInAndReload` 흐름을 그대로 사용한다.
- 아이콘은 props만 받는 순수 표시 컴포넌트다.
- 반응형 동작은 CSS media query로만 처리한다.

## 오류·로딩·빈 상태

- 로그인 오류와 busy 상태는 현재 동작을 유지하고 아이콘/문구만 정리한다.
- 업로드 busy와 error 상태는 기존 로직을 유지하며 아이콘 표현만 바꾼다.
- 이번 범위에서 새 네트워크 요청은 없으므로 새로운 error state는 필요하지 않다.
- Home과 RNB의 데이터 없음만 새 빈 상태로 명시한다.

## 검증 기준

### 자동 검증

1. Home 빈 상태 테스트가 CTA wiring을 검증한다.
2. RNB 테스트가 실제 button semantics와 `aria-current`를 검증한다.
3. App 테스트가 데스크톱 로그인 브랜드를 검증한다.
4. 기존 Web/Mobile 테스트 전체가 통과한다.
5. Vite production build가 통과한다.
6. `git diff --check`가 통과한다.

### 수동 검증

- 1440px: 지도와 408px 기록 패널 균형 유지
- 1180px: 360px 기록 패널과 지도 정보가 겹치지 않음
- 1000px: 332px 기록 패널에서 카드 문구와 조작이 잘리지 않음
- 881px: 좁은 Web shell이 여전히 나란히 표시되며 조작 가능
- 880px: 지도 위, 기록 패널 아래로 전환
- 키보드 Tab 순서와 focus ring 확인
- Home 여행 있음/없음, RNB 여행 있음/없음 확인
- Supabase Web 로그인 성공·오류·busy 표시 확인

## 범위 밖

- Web용 `받을 원본` 화면
- Supabase schema, adapter, 인증 계약 변경
- Mobile/PWA/Capacitor 화면 변경
- 카메라롤 저장, 원본 삭제, 푸시 알림
- 지도 공급자나 Mapbox 전환
- 기존 `docs/design-reference/HeartPin-Web-Concept.html` 삭제 또는 적용
- 전면적인 Web 컴포넌트 라이브러리 도입

## 리스크와 대응

- **아이콘 교체가 화면의 친근함을 줄일 수 있음**: 캐릭터와 따뜻한 색상은 그대로 두고, 조작용 기호만 일관된 선 아이콘으로 교체한다.
- **중간 너비에서 RNB 내용이 답답할 수 있음**: 332px 아래로 줄이지 않고 880px에서 기존 적층으로 전환한다.
- **접근성 markup 변경으로 CSS가 깨질 수 있음**: 기존 class name을 유지하고 element type만 바꾸며 focused component tests로 고정한다.
- **Web 변경이 Mobile CSS에 영향을 줄 수 있음**: 모든 새 CSS는 `.hp-*`에 한정하고 전체 Mobile 테스트를 회귀 검증한다.

## 완료 정의

- 현재 HeartPin Web의 시각 정체성과 화면 구조가 유지된다.
- 조작 UI의 이모지 아이콘이 일관된 SVG 아이콘으로 교체된다.
- Home과 기록 패널의 여행 없음 상태가 명확하다.
- 데스크톱 Supabase 로그인 화면이 HeartPin 브랜드와 연결된다.
- 881–1180px 구간에서 지도와 기록 패널의 사용성이 개선된다.
- 주요 Web 조작을 키보드로 식별하고 실행할 수 있다.
- 전체 테스트, build, diff check가 통과한다.
