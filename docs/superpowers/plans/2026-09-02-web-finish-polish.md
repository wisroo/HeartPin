# HeartPin Web Finish Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preserve HeartPin's current cozy Web design while finishing its icon language, empty states, desktop login branding, medium-width layout, focus behavior, and surface density.

**Architecture:** Add one dependency-free SVG `Icon` primitive to the existing Web UI atoms, then adopt it surgically in existing Web components. Derive empty states from existing props, keep all data/API behavior unchanged, and implement responsive/visual refinements only in `.hp-*` CSS so the Mobile shell remains isolated.

**Tech Stack:** React 18, Vite 6, Vitest 4, Testing Library, plain CSS, inline SVG; no new dependency.

**Spec:** `docs/superpowers/specs/2026-09-02-web-finish-polish-design.md`

## Current execution — 2026-10-29

- User prioritizes remaining Web polish over feature expansion.
- main already includes branded desktop login and Home/RNB empty states; preserve those implementations.
- Remaining work: Icon primitive/adoption, record-panel keyboard buttons, medium breakpoints, focus and shadows.
- Existing untracked reference files stay in place. Work in this checkout to preserve the current local plan and user files; no commits.
- Automatic checks: focused semantics tests, full suite, build, diff check. Live browser/device QA remains pending per TASKS.md.

## Execution results — 2026-10-29

- [x] Icon primitive and Web chrome adoption (Tasks 1, 2 and 5).
- [x] Record panel photo/step buttons with accessible names, current step and stable spot keys (Task 3).
- [x] Existing login/empty states preserved; no duplicate implementation (Tasks 2–4).
- [x] Focus feedback, medium-width layout and inner-card shadows (Task 6).
- [x] New icon and record-panel tests observed failing before implementation, then passing.
- [x] Full suite: 38 files / 192 tests passed. Production build passed; Vite reports a >500 kB chunk warning.
- [x] Whitespace diff check passed.
- [ ] Live browser visual/Tab/Enter QA and live Supabase sign-in: remain pending; unit tests do not establish these.

Historical steps below retain their original checkboxes; the results above record this execution without claiming earlier steps were rerun.

## Global Constraints

- Preserve the cream/coral/sky palette, Jua/Gowun Dodum/Quicksand typography, character art, rounded shapes, and `map + record panel` layout.
- Do not change Supabase contracts, mutations, authentication behavior, Mobile/PWA/Capacitor code, or the upload pipeline.
- Do not import an icon or motion package; SVG paths live in the repository.
- Keep new CSS scoped to `.hp-*`; do not edit `.hpm-*` rules.
- Replace only UI chrome emoji/symbols in the touched Web components; do not rewrite user content or generated character dialogue.
- 2026-10-29: user explicitly discarded the separate Web concept; its HTML was deleted.
- Preserve the user's existing untracked files.
- Do not commit, push, or create a PR unless the user explicitly requests it; each task ends with a local review checkpoint instead.
- Follow TDD for behavior and semantics: test RED, implement minimally, verify GREEN.

---

## File Structure

- `src/components/ui.jsx`: existing Web atoms plus the new pure `Icon` primitive.
- `src/components/ui.test.jsx`: icon rendering and decorative semantics.
- `src/components/Home.jsx` / `Home.test.jsx`: Home icon adoption and actionable no-trips state.
- `src/components/Rnb.jsx` / `Rnb.test.jsx`: record-panel no-trips state and keyboard semantics.
- `src/App.jsx` / `App.test.jsx`: desktop Supabase login presentation, existing sign-in flow unchanged.
- `src/components/{MapBoard,Upload,MapPicker,TripPreview,Journey,Inbox}.jsx`: remaining Web UI icon adoption only.
- `src/styles.css`: icon sizing, empty states, login brand block, focus-visible states, medium breakpoints, and softer inner-card shadows.

---

### Task 1: Dependency-free Web Icon primitive

**Files:**
- Modify: `src/components/ui.jsx`
- Create: `src/components/ui.test.jsx`

**Interfaces:**
- Consumes: React JSX only.
- Produces: `Icon({ name, size = 18, className = "", decorative = true })`.
- Supported names: `map`, `plus`, `image`, `inbox`, `pin`, `plane`, `camera`, `sparkle`, `play`, `pause`, `star`, `warning`, `loader`, `calendar`, `check`.

- [ ] **Step 1: Write failing Icon tests**

```jsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "./ui.jsx";

describe("Icon", () => {
  it("renders a supported decorative icon with stable geometry", () => {
    const { container } = render(<Icon name="map" size={20} className="test-icon" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveClass("hp-icon", "test-icon");
    expect(svg).toHaveAttribute("width", "20");
    expect(svg).toHaveAttribute("height", "20");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
  });

  it("returns no markup for an unsupported icon", () => {
    const { container } = render(<Icon name="unknown" />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npm test -- --run src/components/ui.test.jsx`

Expected: FAIL because `Icon` is not exported.

- [ ] **Step 3: Add the minimal icon registry and component**

Append this structure to `src/components/ui.jsx`, using the exact shared SVG attributes below:

```jsx
const ICONS = {
  map: <><path d="m3 6 5-3 8 3 5-3v15l-5 3-8-3-5 3Z" /><path d="M8 3v15M16 6v15" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m5 18 5-5 4 4 2-2 3 3" /></>,
  inbox: <><path d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M8 7V4h8v3M8 14h2l2 2 2-2h2" /></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  plane: <><path d="M21 16 3 11l7-2 3-6 2 1-1 6 5 2Z" /><path d="m10 14-2 5 2 1 4-5" /></>,
  camera: <><path d="M5 7h3l2-3h4l2 3h3a2 2 0 0 1 2 2v9H3V9a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13" r="4" /></>,
  sparkle: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5Z" /><path d="m18 15 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8Z" /></>,
  play: <path d="m9 6 9 6-9 6Z" />,
  pause: <path d="M9 7v10M15 7v10" />,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />,
  warning: <><path d="M12 3 2.8 20h18.4Z" /><path d="M12 9v5M12 17h.01" /></>,
  loader: <path d="M20 12a8 8 0 1 1-2.3-5.7" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  check: <path d="m5 12 4 4L19 6" />,
};

export function Icon({ name, size = 18, className = "", decorative = true }) {
  const glyph = ICONS[name];
  if (!glyph) return null;
  return (
    <svg
      className={`hp-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={decorative ? "true" : undefined}
      focusable="false"
    >
      {glyph}
    </svg>
  );
}
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run: `npm test -- --run src/components/ui.test.jsx`

Expected: 2 tests pass.

- [ ] **Step 5: Review the task diff**

Run: `git diff -- src/components/ui.jsx src/components/ui.test.jsx`

Check: no existing `Photo`, `Avatar`, `Speech`, or `Chip` behavior changed.

---

### Task 2: Home icon language and actionable empty state

**Files:**
- Modify: `src/components/Home.jsx`
- Create: `src/components/Home.test.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `Icon` from Task 1; existing `Home` props.
- Produces: empty-state CTA calls to existing `onNewTrip` and `onUpload` callbacks.

- [ ] **Step 1: Write failing Home tests**

```jsx
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Home from "./Home.jsx";

const regions = {
  domestic: { key: "domestic", label: "국내", trips: [] },
  intl: { key: "intl", label: "국외", trips: [] },
};

function renderHome(overrides = {}) {
  const props = {
    regions,
    region: "domestic",
    trips: [],
    onRegion: vi.fn(),
    onOpenTrip: vi.fn(),
    onOpenMap: vi.fn(),
    onNewTrip: vi.fn(),
    onUpload: vi.fn(),
    onInbox: vi.fn(),
    inboxCount: 0,
    ...overrides,
  };
  return { props, ...render(<Home {...props} />) };
}

test("shows actionable guidance when the selected region has no trips", () => {
  const { props } = renderHome();
  const empty = screen.getByRole("region", { name: "첫 여행 안내" });
  expect(within(empty).getByRole("heading", { name: "아직 이쪽 여행이 없어요" })).toBeInTheDocument();
  fireEvent.click(within(empty).getByRole("button", { name: "첫 여행 만들기" }));
  fireEvent.click(within(empty).getByRole("button", { name: "사진 불러오기" }));
  expect(props.onNewTrip).toHaveBeenCalledOnce();
  expect(props.onUpload).toHaveBeenCalledOnce();
});

test("keeps the existing trip-card path when trips exist", () => {
  const trip = { id: "trip-1", title: "부산", dateLabel: "2026.08", tags: [], days: [], cover: null };
  const { props } = renderHome({ trips: [trip] });
  fireEvent.click(screen.getByRole("button", { name: /부산/ }));
  expect(props.onOpenTrip).toHaveBeenCalledWith("trip-1");
  expect(screen.queryByRole("heading", { name: "아직 이쪽 여행이 없어요" })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npm test -- --run src/components/Home.test.jsx`

Expected: FAIL because the empty state does not exist.

- [ ] **Step 3: Implement Home empty state and icons**

Change the import to `import { Icon, Photo } from "./ui.jsx";` and replace Home chrome symbols with `Icon`:

```jsx
<button className="hp-hero-btn" type="button" onClick={onOpenMap}>
  <Icon name="map" /> 지도에서 보기
</button>
<button className="hp-hero-btn ghost" type="button" onClick={onNewTrip}>
  <Icon name="plus" /> 새 여행 만들기
</button>
```

Render this block instead of `.hp-home-trips` when `trips.length === 0`:

```jsx
<div className="hp-home-empty" role="region" aria-label="첫 여행 안내">
  <img src={CHAR.bara.src} alt="바라" />
  <div className="hp-home-empty-copy">
    <h4>아직 이쪽 여행이 없어요</h4>
    <p>사진을 올리면 날짜와 위치를 읽어 첫 여정을 정리해 드릴게요.</p>
  </div>
  <div className="hp-home-empty-actions">
    <button type="button" className="hp-hero-btn" onClick={onNewTrip}>
      <Icon name="plus" /> 첫 여행 만들기
    </button>
    <button type="button" className="hp-hero-btn ghost" onClick={onUpload}>
      <Icon name="image" /> 사진 불러오기
    </button>
  </div>
</div>
```

Use `Icon name="plane"`, `Icon name="image"`, and `Icon name="inbox"` for the region/quick-action chrome while retaining the visible Korean labels and counts.

- [ ] **Step 4: Add scoped Home empty-state CSS**

```css
.hp-icon{display:inline-block;flex:none;vertical-align:-.15em;}
.hp-home-empty{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:18px;border:1.5px dashed var(--line2);border-radius:18px;background:var(--card-2);padding:24px;}
.hp-home-empty>img{width:72px;height:72px;border-radius:50%;border:3px solid var(--card);object-fit:cover;box-shadow:0 5px 14px var(--shadow-soft);}
.hp-home-empty-copy h4{font-family:var(--fd);font-size:20px;font-weight:400;margin:0;color:var(--ink);}
.hp-home-empty-copy p{margin:4px 0 0;color:var(--ink2);font-size:13.5px;}
.hp-home-empty-actions{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end;}
```

- [ ] **Step 5: Run Home and app-shell tests**

Run: `npm test -- --run src/components/Home.test.jsx src/App.test.jsx src/features/map/MapShell.test.jsx`

Expected: all focused tests pass.

- [ ] **Step 6: Review the task diff**

Run: `git diff -- src/components/Home.jsx src/components/Home.test.jsx src/styles.css`

Check: non-empty Home still includes the current trip grid, new-trip card, and quick actions.

---

### Task 3: Record-panel empty state and keyboard semantics

**Files:**
- Modify: `src/components/Rnb.jsx`
- Create: `src/components/Rnb.test.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: existing `Rnb` props and `Icon`.
- Produces: overview guidance for `trips.length === 0`; button semantics for the photo opener and deck dots.

- [ ] **Step 1: Write failing RNB tests**

```jsx
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Rnb from "./Rnb.jsx";

const regions = { domestic: { key: "domestic", label: "국내", trips: [] }, intl: { key: "intl", label: "국외", trips: [] } };

test("explains the next step when an overview region has no trips", () => {
  render(<Rnb view="overview" regions={regions} region="domestic" trips={[]} onRegion={vi.fn()} onSelectTrip={vi.fn()} onToggleCollapse={vi.fn()} />);
  expect(screen.getByText("첫 여행을 만들어 지도에 핀을 남겨보세요")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /첫 여행/ })).not.toBeInTheDocument();
});

test("opens photos and spot steps with real buttons", () => {
  const spots = [
    { id: "s1", name: "해운대", dayLabel: "Day 1", dayDate: "8.1", time: "10:00", mood: "산책", guide: "좋았어", reaction: "또 가자", photos: [{ label: "바다" }] },
    { id: "s2", name: "광안리", dayLabel: "Day 1", dayDate: "8.1", time: "19:00", mood: "야경", guide: "반짝여", reaction: "예쁘다", photos: [{ label: "밤" }] },
  ];
  const onOpenGallery = vi.fn();
  const onSelectSpot = vi.fn();
  render(<Rnb view="trip" trip={{ id: "t1", title: "부산" }} spots={spots} spotIndex={0} onBack={vi.fn()} onPrev={vi.fn()} onNext={vi.fn()} onOpenGallery={onOpenGallery} onSelectSpot={onSelectSpot} onPlayJourney={vi.fn()} onToggleCollapse={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "해운대 사진 보기" }));
  fireEvent.click(screen.getByRole("button", { name: "광안리로 이동" }));
  expect(onOpenGallery).toHaveBeenCalledWith(0, 0);
  expect(onSelectSpot).toHaveBeenCalledWith(1);
  expect(screen.getByRole("button", { name: "해운대로 이동" })).toHaveAttribute("aria-current", "step");
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npm test -- --run src/components/Rnb.test.jsx`

Expected: FAIL because the empty guidance and required buttons are absent.

- [ ] **Step 3: Implement the overview guidance**

Import `Icon` and replace the empty `.hp-trip-list` with:

```jsx
{trips.length ? (
  <div className="hp-trip-list">{/* existing trip cards unchanged */}</div>
) : (
  <div className="hp-rnb-empty">
    <Icon name="pin" size={24} />
    <b>첫 여행을 만들어 지도에 핀을 남겨보세요</b>
    <p>홈에서 사진을 올리거나 새 여행을 만들면 여기에 기록이 나타나요.</p>
  </div>
)}
```

- [ ] **Step 4: Replace interactive non-buttons**

Use the existing classes to minimize CSS changes:

```jsx
<button className="hp-card-cover" type="button" onClick={() => onOpenGallery(spotIndex, 0)} aria-label={`${s.name} 사진 보기`}>
  {/* existing photo, time, count */}
</button>
```

```jsx
{spots.map((sp, i) => (
  <button
    key={sp.id}
    type="button"
    className={`hp-dot ${i === spotIndex ? "on" : ""}`}
    onClick={() => onSelectSpot(i)}
    aria-label={`${sp.name}로 이동`}
    aria-current={i === spotIndex ? "step" : undefined}
  />
))}
```

- [ ] **Step 5: Add RNB empty/button reset CSS**

```css
.hp-rnb-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;border:1.5px dashed var(--line2);border-radius:16px;background:var(--card-2);padding:28px 18px;color:var(--ink2);}
.hp-rnb-empty .hp-icon{color:var(--warm-deep);}
.hp-rnb-empty b{font-family:var(--fd);font-size:17px;font-weight:400;color:var(--ink);}
.hp-rnb-empty p{font-size:13px;margin:0;max-width:28ch;}
button.hp-card-cover{display:block;width:100%;padding:0;border:0;background:none;text-align:left;color:inherit;}
button.hp-dot{border:0;padding:0;}
```

- [ ] **Step 6: Run focused and shell tests**

Run: `npm test -- --run src/components/Rnb.test.jsx src/features/map/MapShell.test.jsx`

Expected: all focused tests pass.

- [ ] **Step 7: Review the task diff**

Run: `git diff -- src/components/Rnb.jsx src/components/Rnb.test.jsx src/styles.css`

Check: trip rename, speech editing, previous/next navigation, and timeline list remain unchanged.

---

### Task 4: Desktop Supabase login branding

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/App.test.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `CHAR` from `src/chars.js`; existing `signInAndReload`.
- Produces: branded Web login markup only.

- [ ] **Step 1: Add a failing Web login branding test**

Add a new test that explicitly selects Web mode:

```jsx
it("brands the desktop Supabase login without changing sign-in behavior", () => {
  useResponsiveMode.mockReturnValue("web");
  api.getApiMode.mockReturnValue("supabase");
  useHeartPinState.mockReturnValue({ ...appState, data: null, loadError: "Supabase 로그인이 필요해요" });

  render(<App />);

  expect(screen.getByRole("heading", { name: "HeartPin 로그인" })).toBeInTheDocument();
  expect(screen.getByText("우리 둘만의 여정")).toBeInTheDocument();
  expect(screen.getByAltText("바라")).toBeInTheDocument();
  expect(screen.getByAltText("뇽이")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the App test and confirm RED**

Run: `npm test -- --run src/App.test.jsx`

Expected: the new test fails because the desktop heading is `Supabase 로그인` and no characters render.

- [ ] **Step 3: Add the branded presentation**

Import `CHAR` and replace only the visual header inside `SupabaseLogin`:

```jsx
<div className="hp-login-brand">
  <span className="hp-logo" aria-hidden="true" />
  <div>
    <h1>HeartPin 로그인</h1>
    <span>우리 둘만의 여정</span>
  </div>
</div>
<div className="hp-login-welcome">
  <div className="hp-login-chars">
    <img src={CHAR.bara.src} alt="바라" />
    <img src={CHAR.nyong.src} alt="뇽이" />
  </div>
  <p>{message}</p>
</div>
```

Keep the existing form labels, inputs, error, disabled state, and submit handler byte-for-byte equivalent.

- [ ] **Step 4: Add login brand CSS**

```css
.hp-login{width:min(390px,calc(100vw - 36px));padding:24px;}
.hp-login-brand{display:flex;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--line);}
.hp-login-brand h1{font-family:var(--fl);font-weight:700;font-size:22px;line-height:1;margin:0;}
.hp-login-brand span:not(.hp-logo){display:block;margin-top:4px;color:var(--ink2);font-size:12.5px;}
.hp-login-welcome{display:flex;align-items:center;gap:12px;padding:4px 0;}
.hp-login-welcome p{margin:0;}
.hp-login-chars{display:flex;flex:none;}
.hp-login-chars img{width:42px;height:42px;border-radius:50%;border:2px solid var(--card);object-fit:cover;box-shadow:0 3px 9px var(--shadow-soft);}
.hp-login-chars img+img{margin-left:-10px;}
```

- [ ] **Step 5: Run App tests and confirm GREEN**

Run: `npm test -- --run src/App.test.jsx`

Expected: desktop brand, mobile login, and sign-in tests all pass.

- [ ] **Step 6: Review the task diff**

Run: `git diff -- src/App.jsx src/App.test.jsx src/styles.css`

Check: `MobileSupabaseLogin`, API mode selection, and authentication calls did not change.

---

### Task 5: Adopt the icon primitive across remaining Web chrome

**Files:**
- Modify: `src/components/MapBoard.jsx`
- Modify: `src/components/Upload.jsx`
- Modify: `src/components/MapPicker.jsx`
- Modify: `src/components/TripPreview.jsx`
- Modify: `src/components/Journey.jsx`
- Modify: `src/components/Inbox.jsx`
- Modify: `src/components/Rnb.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `Icon` from Task 1.
- Produces: the same visible Korean labels and existing callbacks with consistent SVG chrome.

- [ ] **Step 1: Capture the existing focused regression baseline**

Run: `npm test -- --run src/App.test.jsx src/features/map/MapShell.test.jsx src/components/Home.test.jsx src/components/Rnb.test.jsx`

Expected: all focused tests pass before the mechanical replacements.

- [ ] **Step 2: Replace region, media, location, and state symbols**

Use these exact mappings while keeping visible text:

```jsx
<Icon name={region === "domestic" ? "pin" : "plane"} />
<Icon name="image" />
<Icon name="loader" className="hp-icon-spin" />
<Icon name="warning" />
<Icon name="camera" />
<Icon name="sparkle" />
<Icon name="calendar" />
<Icon name="check" />
```

Apply them as follows:

- `MapBoard`: region badge.
- `Upload`: busy, dropzone, and inline error prefixes.
- `MapPicker`: heading and coordinate-state prefix.
- `TripPreview`: organized-state kicker, region chip, and spot location marker.
- `Journey`: region chip, start/play/pause controls, and completed marker.
- `Inbox`: date, location, suggestion, and inline confirmation status.
- `Rnb`: journey-play control and photo count.

Where an icon is embedded beside text, wrap the pair in the existing element and retain the original class name. Do not convert character dialogue from `data.js`.

- [ ] **Step 3: Add icon alignment and loader motion CSS**

```css
.hp-icon-label{display:inline-flex;align-items:center;gap:6px;}
.hp-icon-spin{animation:hp-icon-spin .9s linear infinite;}
@keyframes hp-icon-spin{to{transform:rotate(360deg);}}
@media(prefers-reduced-motion:reduce){.hp-icon-spin{animation:none;}}
```

- [ ] **Step 4: Run the focused regression suite**

Run: `npm test -- --run src/App.test.jsx src/features/map/MapShell.test.jsx src/components/Home.test.jsx src/components/Rnb.test.jsx src/components/ui.test.jsx`

Expected: all focused tests pass.

- [ ] **Step 5: Scan touched Web chrome for remaining mapped symbols**

Run:

```bash
rg -n "🗺️|🖼️|🗂️|📷|📍|⏳|⚠️|✦|★|▶|❚❚" src/App.jsx src/components/Home.jsx src/components/Rnb.jsx src/components/MapBoard.jsx src/components/Upload.jsx src/components/MapPicker.jsx src/components/TripPreview.jsx src/components/Journey.jsx src/components/Inbox.jsx
```

Expected: no matches in these UI components. Do not expand the scan to `src/data.js` or user content.

- [ ] **Step 6: Review the task diff**

Run: `git diff -- src/components src/styles.css`

Check: only imports and presentation markup changed; callbacks and API calls are unchanged.

---

### Task 6: Medium-width layout, focus states, surface density, and final verification

**Files:**
- Modify: `src/styles.css`
- Modify: `docs/superpowers/plans/2026-09-02-web-finish-polish.md` (check completed steps only)

**Interfaces:**
- Consumes: existing `.hp-*` classes and markup from Tasks 1–5.
- Produces: 1180px and 1000px Web breakpoints, 880px stack preservation, consistent focus-visible feedback.

- [ ] **Step 1: Add focus-visible and disabled states**

```css
.hp-app :where(button,input,textarea,select):focus-visible{outline:3px solid color-mix(in srgb,var(--cool) 58%,white);outline-offset:3px;}
.hp-app button:disabled{cursor:not-allowed;}
.hp-htrip:focus-visible .hp-htrip-go,.hp-trip-card:focus-visible .hp-trip-go{opacity:1;}
.hp-dot:focus-visible{outline-offset:4px;}
```

- [ ] **Step 2: Add exact medium breakpoints before the existing 880px rule**

```css
@media(max-width:1180px) and (min-width:1001px){
  .hp-stage{gap:13px;padding:13px;}
  .hp-rnb{flex-basis:360px;width:360px;}
}
@media(max-width:1000px) and (min-width:881px){
  .hp-stage{gap:10px;padding:10px;}
  .hp-rnb{flex-basis:332px;width:332px;}
  .hp-rnb-body{padding:17px 14px 21px;}
  .hp-rnb-sub,.hp-trip-date,.hp-tl-sub{font-size:12px;}
  .hp-card-main{padding:12px 13px 14px;}
  .hp-card-name{font-size:21px;}
}
```

Keep the existing `@media(max-width:880px)` stack rule after these blocks.

- [ ] **Step 3: Reduce only inner-card default elevation**

```css
.hp-htrip,.hp-trip-card,.hp-qbtn{box-shadow:0 3px 10px var(--shadow-soft);}
.hp-htrip:hover,.hp-htrip:focus-visible,.hp-trip-card:hover,.hp-trip-card:focus-visible,.hp-qbtn:hover,.hp-qbtn:focus-visible{box-shadow:0 10px 22px var(--shadow);}
```

Do not change `.hp-map`, `.hp-rnb`, `.hp-gallery-inner`, `.hp-upload-card`, `.hp-preview-card`, or journey overlay shadows.

- [ ] **Step 4: Run the complete cloud-friendly verification gate**

Run: `npm test -- --run`

Expected: every test file passes.

Run: `npm run build`

Expected: Vite production build succeeds.

Run: `git diff --check`

Expected: no whitespace errors.

- [ ] **Step 5: Review the full task scope**

Run: `git status --short` and `git diff --stat`.

Expected changed scope:

- spec and plan docs
- `src/App.jsx`, `src/App.test.jsx`
- the listed `src/components/*.jsx` files and new tests
- `src/styles.css`

Preserve the pre-existing project description. The separate Web concept was deleted at the user’s explicit request on 2026-10-29.

- [ ] **Step 6: Run local browser visual QA**

Start the app with the user's configured Supabase mode for login QA, and use test/local fixture data only where already available for internal screens. Verify:

- 1440px: original 408px record panel and map balance.
- 1180px: 360px record panel with no clipped controls.
- 1000px and 881px: 332px panel with readable cards.
- 880px: existing vertical stack.
- Home with trips and without trips.
- RNB overview with trips and without trips.
- keyboard Tab focus on Home actions, trip cards, photo opener, deck dots, and form controls.
- desktop Supabase login brand, inline error, and disabled/busy submit state.

Record any environment limitation honestly; a mocked or unauthenticated browser run does not prove live Supabase sign-in.

- [ ] **Step 7: Mark the plan complete without committing**

Update only the checkboxes completed with observed evidence. Do not stage or commit unless the user separately requests it.

---

## Self-Review

- **Spec coverage:** Task 1 covers the common icon primitive; Tasks 2–5 cover all listed Web components, empty states, login branding, and icon adoption; Task 6 covers medium breakpoints, focus feedback, surface density, full verification, and visual QA.
- **Isolation:** All presentation changes stay in `.hp-*` Web markup/CSS; no Mobile, Supabase, adapter, native, or upload-pipeline contracts change.
- **Type consistency:** Every consumer imports the same `Icon({ name, size, className, decorative })` interface and uses only names registered in Task 1.
- **Scope control:** Web recipient transfers, the dark concept HTML, Mapbox, new dependencies, and component-library refactors remain excluded.
