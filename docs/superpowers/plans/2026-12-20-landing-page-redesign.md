# EquiTask Landing Page & Workspace Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign EquiTask's Landing Page with Warm Studio Light editorial styling, staged `motion` choreography, and an interactive `By Hand ↔ With EquiTask AI` Fairness Workbench, while syncing the new palette, typography, and transitions into the Workspace.

**Architecture:** Extract the landing UI from `src/app/page.tsx` into focused components under `src/components/landing/` (`LandingLoader`, `LandingNav`, `HeroSection`, `FairnessWorkbench`, `FeatureSteps`, `EquiTaskMark`), install `motion` (`framer-motion` v12+ `motion/react`) for spring physics, `layoutId` toggles, and `AnimatePresence` transitions, and define shared Warm Studio Light CSS tokens in `src/app/globals.css` + `Plus Jakarta Sans` in `src/app/layout.tsx` so both Landing and Workspace share one cohesive visual system.

**Tech Stack:** Next.js 15.3 (App Router), React 19.1, TypeScript 5.8, Tailwind CSS v4, `motion`, Lucide React, Node native test runner (`node --test`).

**Spec:** [docs/superpowers/specs/2026-12-20-landing-page-redesign-design.md](../specs/2026-12-20-landing-page-redesign-design.md)

## Global Constraints

- Warm Studio Light tokens: `--surface-canvas: #F7F6F2`, `--surface-card: #FFFFFF`, `--surface-frame: #E6E5E0`, `--border-hairline: rgba(17, 19, 21, 0.10)`, `--text-primary: #111315`, `--text-secondary: #52525B`, `--brand-accent: #D94814`, `--brand-accent-soft: #FFF0EB`, `--semantic-emerald: #10B981`, `--semantic-amber: #F59E0B`, `--semantic-rose: #F43F5E`.
- Semantic Emerald (`#10B981`) and Rose (`#F43F5E`) are reserved strictly for Fairness/Overload telemetry.
- All three landing entry points (**1-Click Live Demo**, **Create Room / 6-Char Code**, **Voice Onboarding**, plus inline **Join Room**) must remain immediately accessible above the fold.
- Intro loader (`LandingLoader`) must be non-blocking and resolve within `0.6s–0.9s`, and `<MotionConfig reducedMotion="user">` must wrap the root app.
- Preserve all Workspace component props, business logic (`src/lib/*`), and existing tests (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build` must all pass).

## Review Focus

- **Reduced motion / instant access:** When `prefers-reduced-motion: reduce` is active, `LandingLoader` must not delay or obscure hero CTAs; hero & workbench must render immediately in their settled state.
- **Invalid 6-char room code in both nav & hero:** Submitting an unknown or empty room code from either `LandingNav` or `HeroSection` must surface `joinError` with `role="alert"` and never crash or navigate.
- **Auto-cycle vs. manual toggle in `FairnessWorkbench`:** If a user clicks `By Hand` or `With EquiTask AI` before the one-time auto-cycle timer fires, the timer must be cancelled so the UI never overrides the user's selection.
- **Workspace utility strip conversion:** Converting `#0B1120` (`src/app/page.tsx:737`) to Warm Studio Light (`#E6E5E0`/`#FFFFFF` with `#111315` ink) must keep sufficient contrast on both active (`#D94814` + white text) and inactive view toggle buttons and secondary action buttons.
- **SSR/Hydration safety with `motion` + Next.js App Router:** All `motion/react` imports must live in `'use client'` modules (`src/app/page.tsx` and `src/components/landing/*`), avoiding server-component import errors during `next build`.

---

### Task 1: Install `motion`, Configure Typography & Warm Studio Light Tokens

**Files:**
- Modify: `package.json`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/design-tokens.test.ts`

**Interfaces:**
- Produces: CSS variables `--surface-canvas`, `--surface-card`, `--surface-frame`, `--border-hairline`, `--text-primary`, `--text-secondary`, `--brand-accent`, `--brand-accent-soft`, `--semantic-emerald`, `--semantic-amber`, `--semantic-rose`, and font variable `--font-display` (`Plus Jakarta Sans`).

- [ ] **Step 1: Write the failing token & font configuration test**

Create `tests/design-tokens.test.ts` reading `src/app/globals.css` and `src/app/layout.tsx` to assert presence of `#F7F6F2`, `#E6E5E0`, `#111315`, `#D94814`, `--font-display`, and `Plus_Jakarta_Sans`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because `globals.css` still has `#F8FAFC` / `#4F46E5` and `layout.tsx` does not load `Plus_Jakarta_Sans`.

- [ ] **Step 3: Install `motion` and update `layout.tsx` + `globals.css`**

Run: `npm install motion`
Update `src/app/layout.tsx` to load `Plus_Jakarta_Sans` (`variable: "--font-display"`) alongside `Inter` and `JetBrains_Mono`, and apply `bg-[#F7F6F2] text-[#111315]` on `<body>`.
Update `src/app/globals.css` with all Warm Studio Light `:root` variables, `@theme inline` `--font-display`, and subtle architectural hairline grid utility `.bg-studio-grid`.

- [ ] **Step 4: Run tests & typecheck**

Run: `npm test` and `npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/app/layout.tsx src/app/globals.css tests/design-tokens.test.ts
git commit -m "feat: add motion dependency, Plus Jakarta Sans, and Warm Studio Light tokens"
```

---

### Task 2: Create Shared `EquiTaskMark`, `LandingLoader`, and `LandingNav`

**Files:**
- Create: `src/components/landing/EquiTaskMark.tsx`
- Create: `src/components/landing/LandingLoader.tsx`
- Create: `src/components/landing/LandingNav.tsx`
- Test: `tests/landing-components.test.ts`

**Interfaces:**
- Produces:
  - `EquiTaskMark({ size?: number }): JSX.Element` (Terracotta `#D94814` → Ink `#111315` mark)
  - `LandingLoader({ onComplete: () => void }): JSX.Element` (`0.65s` non-blocking hairline + mark pulse)
  - `LandingNav({ joinCodeInput, onJoinCodeChange, onJoinRoom, onLaunchDemo, hasJoinError }): JSX.Element` (centered floating glass pill navbar)

- [ ] **Step 1: Write structural & contract test in `tests/landing-components.test.ts`**

Assert that `LandingLoader` respects `0.65s`–`0.9s` duration and `useReducedMotion()`, and `LandingNav` exposes `joinCodeInput`, `onJoinRoom`, and `onLaunchDemo` props.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL (`Cannot find module` for `src/components/landing/*`).

- [ ] **Step 3: Implement `EquiTaskMark.tsx`, `LandingLoader.tsx`, and `LandingNav.tsx`**

- `EquiTaskMark.tsx`: SVG mark with `#D94814` → `#111315` linear gradient.
- `LandingLoader.tsx`: `'use client'` component using `motion/react` (`useReducedMotion()`). If reduced motion is preferred, call `onComplete()` immediately; otherwise animate a top terracotta hairline (`scaleX: 0 -> 1` over `0.65s`) and subtle mark pulse, then call `onComplete()`.
- `LandingNav.tsx`: `'use client'` floating glass pill (`rounded-full bg-white/85 backdrop-blur-md border border-[var(--border-hairline)] shadow-sm`) with `EquiTaskMark`, `ATLAS 2026 · MG4` mono badge, inline 6-char room code form, and `1-Click Live Demo` pill button.

- [ ] **Step 4: Run tests & typecheck**

Run: `npm test` and `npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/landing/EquiTaskMark.tsx src/components/landing/LandingLoader.tsx src/components/landing/LandingNav.tsx tests/landing-components.test.ts
git commit -m "feat: add EquiTaskMark, staged LandingLoader, and floating LandingNav"
```

---

### Task 3: Create `HeroSection`, Interactive `FairnessWorkbench`, and `FeatureSteps`

**Files:**
- Create: `src/components/landing/HeroSection.tsx`
- Create: `src/components/landing/FairnessWorkbench.tsx`
- Create: `src/components/landing/FeatureSteps.tsx`
- Test: `tests/landing-components.test.ts` (extend)

**Interfaces:**
- Produces:
  - `HeroSection({ joinCodeInput, joinError, onJoinCodeChange, onJoinRoom, onLaunchDemo, onOpenVoiceOnboarding }): JSX.Element`
  - `FairnessWorkbench({ onLaunchDemo }): JSX.Element`
  - `FeatureSteps(): JSX.Element`

- [ ] **Step 1: Extend `tests/landing-components.test.ts`**

Assert `HeroSection` includes all 3 CTAs (`Launch 1-Click Live Demo`, `Create Room (6-Char Code)`, `Try Voice Onboarding`) + inline join input with `role="alert"` error slot, and `FairnessWorkbench` defines `By Hand` (`66%`) and `With EquiTask AI` (`95%`) states with timer cleanup on manual toggle.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because `HeroSection`, `FairnessWorkbench`, and `FeatureSteps` do not exist yet.

- [ ] **Step 3: Implement `HeroSection.tsx`, `FairnessWorkbench.tsx`, and `FeatureSteps.tsx`**

- `HeroSection.tsx`: Staggered `motion` entrance (`Plus Jakarta Sans` headline, `AI Workload Balancer · Focus Coach` pill, terracotta/ink CTA cluster, inline 6-char room code form, `role="alert"` error).
- `FairnessWorkbench.tsx`: `plastic.mp4`-inspired rounded stone-gray frame (`bg-[#E6E5E0]/70 rounded-3xl`), `viewport.mp4`-style subtle scroll/load rise (`scale: 0.97 -> 1`, `y: 28 -> 0`), `congrue.mp4`-style `layoutId` segmented toggle (`By Hand` ↔ `With EquiTask AI`), animated utilization bars + `tabular-nums` telemetry + floating delta pills (`-3.5h load`, `+3.5h balanced`, `+29% Fairness`), one-time auto-cycle cancelled on user interaction, and `Open This Room in Live Demo →` button.
- `FeatureSteps.tsx`: 3 architectural hairline cards (`01 · VOICE / BRIEF`, `02 · AI FAIRNESS ENGINE`, `03 · FOCUS MODE`) with staggered `whileInView` reveal (`viewport={{ once: true, amount: 0.2 }}`).

- [ ] **Step 4: Run tests & typecheck**

Run: `npm test` and `npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/landing/HeroSection.tsx src/components/landing/FairnessWorkbench.tsx src/components/landing/FeatureSteps.tsx tests/landing-components.test.ts
git commit -m "feat: add HeroSection, interactive FairnessWorkbench, and FeatureSteps"
```

---

### Task 4: Wire Landing Components into `src/app/page.tsx` & Sync Workspace Theme

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/components/FocusTaskCard.tsx`
- Modify: `src/components/ProjectOverview.tsx`
- Modify: `src/components/RoomChat.tsx`
- Modify: `src/components/MvpLeaderboard.tsx`
- Modify: `src/components/RoleSwitcher.tsx`
- Modify: `src/components/VoiceOnboarding.tsx`

**Interfaces:**
- Consumes: `EquiTaskMark`, `LandingLoader`, `LandingNav`, `HeroSection`, `FairnessWorkbench`, `FeatureSteps` from `src/components/landing/*`.

- [ ] **Step 1: Update `src/app/page.tsx`**

- Wrap root render in `<MotionConfig reducedMotion="user">` and `<AnimatePresence mode="wait">`.
- Replace inline landing JSX (lines ~450–695) with `LandingLoader` (dismissed on complete), `LandingNav`, `HeroSection`, `FairnessWorkbench`, and `FeatureSteps` inside `.bg-studio-grid` Warm Alabaster canvas.
- Convert the Workspace header, `#0B1120` utility strip (`src/app/page.tsx:737`), and `Focus Mode | Project View` toggle to Warm Studio Light (`#E6E5E0`/`#FFFFFF`, `#111315` ink, `#D94814` active pill, hairline borders) while keeping all handlers, room sync, and `voiceModal` intact.

- [ ] **Step 2: Sync Warm Studio Light palette across Workspace components**

Update surface, border, and primary action button classes (`#4F46E5`/`indigo-600` → `#D94814` terracotta / `#111315` ink; `slate-200` → hairline borders; `#F8FAFC` → `#F7F6F2`/`#E6E5E0`) across `FocusTaskCard.tsx`, `ProjectOverview.tsx`, `RoomChat.tsx`, `MvpLeaderboard.tsx`, `RoleSwitcher.tsx`, and `VoiceOnboarding.tsx`, keeping Emerald (`#10B981`), Amber (`#F59E0B`), and Rose (`#F43F5E`) strictly for telemetry/status badges.

- [ ] **Step 3: Run full verification suite**

Run:
1. `npm run typecheck`
2. `npm run lint`
3. `npm test`
4. `npm run build`
Expected: All 4 commands exit 0 with no errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx src/components/
git commit -m "feat: integrate landing redesign and sync Warm Studio Light workspace theme"
```
