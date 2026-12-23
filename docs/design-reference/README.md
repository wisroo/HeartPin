# HeartPin 디자인 레퍼런스

## 바로 열기

- `HeartPin-Mobile.html`: 모바일 복구 뷰어. HTML 파일을 브라우저로 연다.
- `HeartPin-Web.html`: 초기 Web 핸드오프 복구 뷰어. HTML 파일을 브라우저로 연다.

두 뷰어는 React, Leaflet, CSS, 캐릭터 이미지를 포함한 단일 HTML이다. 외부 JSX/Babel 로딩이나 로컬 서버가 필요 없다. 지도 타일과 Google Fonts는 인터넷 연결이 필요하다. 디자인 샘플 데이터만 사용하며 실제 앱·Supabase에는 연결하지 않는다.

Codex 브라우저 도구는 `file://` 접근을 차단할 수 있다. 파일을 직접 열거나 드래그해 일반 브라우저에서 확인한다. 자동 실행 검사는 실제 브라우저 시각 검수를 대신하지 않는다.

## 원본과 복구 범위

- `HeartPin-Mobile.source.html`: 수정하지 않은 모바일 HTML 보관본.
- 기존 `hpm-{ui,journey,map,upload,inbox,profile}.jsx`: 보관된 Claude Design 화면 원본.
- `heartpin-data.js`, `tweaks-panel.jsx`, `assets/`: `HeartPin-handoff.zip`의 공통 자료로 복구했다. 모바일 원래 번들과 완전히 동일한 버전인지는 확인할 수 없다.
- `hpm-app.jsx`: 누락된 원본은 찾지 못했다. 2026-10-29 기존 화면을 연결하는 미리보기 시작 파일을 재구성했다. 기기·테마 선택, 탭, 상세·사진·업로드·설정 화면 연결을 제공하며 원본 시작 파일과 동일하다고 주장하지 않는다.
- `web-original/`: 위 ZIP의 `heartpin/project/`에서 복구한 초기 Web HTML·JS/JSX·캐릭터 에셋. 이 폴더의 원본 HTML은 외부 JSX와 CDN을 참조하므로 직접 확인할 때는 위 `HeartPin-Web.html`을 사용한다.
- 모바일 출처: Claude Design 프로젝트 `ba7e4e10-7c96-4aee-9424-493fdc2a2892`, 파일 `HeartPin Mobile.html`.

기존 `UI-Drawing/HeartPin/HeartPin.html`과 다운로드 폴더 파일은 변경하지 않았다. 레포 안 복구 뷰어를 사용한다.

## 재생성·검증

```bash
node scripts/build-design-previews.mjs
node scripts/check-design-previews.mjs
```

현재 앱의 설치된 React/Leaflet/esbuild로 패키징한다. 원본 CDN 버전 대신 설치된 런타임을 사용한다. 자동 검사는 두 뷰어의 렌더링과 모바일 프로필 이동, 실행 오류 유무를 확인한다. 실제 브라우저의 지도 타일·폰트·시각 배치는 별도 검수 대상이다.

## 폐기한 콘셉트

`HeartPin-Web-Concept.html`은 2026-10-29 사용자 요청으로 폐기했다. 초기 Web 원본 및 현재 앱의 코지 디자인과 별개다.
