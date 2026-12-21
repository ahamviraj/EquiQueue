# EquiTask Landing Page & Workspace Visual Redesign — Design Spec

**Date:** 2026-12-20  
**Status:** Ready for User Approval  
**Target App:** EquiTask (`src/app/page.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/*`)

---

## 1. Intent & Why

EquiTask's current landing page (`src/app/page.tsx`, `mode === 'landing'`) is functional but visually generic—standard `#F8FAFC` Tailwind light cards, static Before/After progress bars, and no motion choreography. For **ATLAS Hackathon 2026 (MG4)**, the landing page needs to immediately communicate editorial craft and product confidence in the first 3 seconds while guiding judges and student teams into **1-Click Live Demo**, **6-Char Room Join**, or **Voice Onboarding**.

This redesign synthesizes four visual/motion references:
- `abdullah.mp4` *(color)*: Crisp studio light canvas, ink-black display typography, floating pill navbar, soft pastel micro-badges, solid dark pill CTAs.
- `plastic.mp4` *(color & UI)*: Warm alabaster/stone off-white canvas, burnt-orange/terracotta brand accents, cool stone-gray rounded showcase frames, tight editorial tracking.
- `congrue.mp4` *(style & animation)*: Architectural hairline borders, interactive **"By Hand ↔ With AI"** toggle table with tabular numbers and floating delta pills.
- `viewport.mp4` *(animation & loading)*: Fast staged entrance/loading choreography, floating glass pill navbar, and a perspective-elevated interactive app window that rises on load and scroll.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Transform the Landing Page (`mode === 'landing'`) into an editorial, motion-driven showcase using **Warm Studio Light** tokens.
- Keep all three primary entry points (**1-Click Live Demo**, **Join 6-Char Room**, **Voice Onboarding**) immediately accessible above the fold.
- Replace the static Before/After card with an **interactive + auto-animated Fairness Workbench** (`By Hand` ↔ `With EquiTask` toggle) that lets visitors experience the rebalance math right on the landing page.
- Sync the new Warm Studio Light palette, typography, surface tokens, and smooth transitions into the **Workspace** (`Focus Mode`, `Project View`, `RoomChat`, `MvpLeaderboard`, `VoiceOnboarding`).
- Extract the landing UI from `src/app/page.tsx` into modular components under `src/components/landing/`.

### Non-Goals
- Restructuring Workspace layout grids, component props, or business logic (`src/lib/fairness.ts`, `src/lib/room-sync.ts`, `src/lib/demo-data.ts`).
- Adding backend persistence, authentication, or breaking existing unit/integration tests (`npm test`).

### Anti-Goals
- **Slow blocking splash screen:** Any preloader > 0.9s or unskippable animation that delays a hackathon judge from clicking `1-Click Live Demo`.
- **Visual clutter:** Do not mix dark-mode sections with the Warm Studio Light canvas; keep semantic Emerald (`#10B981`) and Rose (`#F43F5E`) strictly reserved for Fairness/Overload telemetry so they stay unmistakable.
- **Uncontrolled motion:** Ignoring `prefers-reduced-motion`.

---

## 3. Constraints

- **Framework:** Next.js 15.3 (App Router, `'use client'` root page), React 19.1, Tailwind CSS v4 (`@import "tailwindcss";` + `@theme inline` in `src/app/globals.css`).
- **Existing Tests & Checks:** `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` must all pass after implementation.
- **Accessibility:** Maintain WCAG AA contrast on Warm Studio Light surfaces (`#111315` ink on `#F7F6F2` alabaster; white text on `#D94814` terracotta / `#111315` ink CTAs), keyboard focus rings, and `MotionConfig reducedMotion="user"`.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **A. Modular `landing/` + `motion` + Shared CSS Tokens** | Extract landing into `src/components/landing/*`, install `motion` for springs, `layoutId` pill/toggle morphs, scroll rise, and `AnimatePresence`; sync tokens via `globals.css`. | Adds 1 dependency (`motion`), best React 19 declarative ergonomics & reduced-motion support. | **Selected** |
| **B. GSAP + ScrollTrigger** | Same component split & tokens, imperative GSAP timelines. | Strong scroll scrubbing, heavier imperative `useEffect` ref cleanup for interactive React toggles. | Rejected |
| **C. Pure CSS `@keyframes` + `IntersectionObserver`** | Zero new dependencies; CSS classes + state only. | Zero bundle cost, but `By Hand ↔ With EquiTask` morphs and spring physics feel stiffer. | Rejected |

---

## 5. Architecture & Design Decisions

### 5.1 Design Tokens (`src/app/globals.css` & `src/app/layout.tsx`)
- **Canvas & Surfaces:**
  - `--surface-canvas`: `#F7F6F2` (Warm Alabaster)
  - `--surface-card`: `#FFFFFF` (Pure Studio White)
  - `--surface-frame`: `#E6E5E0` (Cool Stone-Gray showcase container, `plastic.mp4`-inspired)
  - `--border-hairline`: `rgba(17, 19, 21, 0.10)` (`congrue.mp4`-inspired architectural hairlines)
- **Ink & Accents:**
  - `--text-primary`: `#111315` (Ink Black)
  - `--text-secondary`: `#52525B` (Warm Slate)
  - `--brand-accent`: `#D94814` (Terracotta Editorial, hover `#C23B0C`)
  - `--brand-accent-soft`: `#FFF0EB` (Soft Terracotta tint for badges)
- **Semantic Telemetry (strictly Fairness/Overload):**
  - `--semantic-emerald`: `#10B981` (Balanced / Verified)
  - `--semantic-amber`: `#F59E0B` (Near capacity)
  - `--semantic-rose`: `#F43F5E` (Overloaded >100%)
- **Typography (`src/app/layout.tsx`):**
  - Display: `Plus Jakarta Sans` (`--font-display`, weights 600–800, tight `-0.03em` tracking)
  - Body: `Inter` (`--font-inter`)
  - Telemetry / Room Codes / Percentages: `JetBrains Mono` (`--font-jetbrains-mono`, `tabular-nums`)

### 5.2 Staged Intro & Loading (`LandingLoader.tsx`)
- **Duration:** `0.6s–0.9s` fast staged entrance (`viewport.mp4` feel without blocking).
- **Behavior:** Top hairline progress sweep + centered `EquiTaskMark` pulse that smoothly unmounts/collapses via `AnimatePresence`, immediately triggering staggered hero typography (`y: 16 -> 0`, `opacity: 0 -> 1`) and the rising Fairness Workbench.
- **Repeat visits:** Keep fast (`~0.65s`) and non-blocking; respect `prefers-reduced-motion` (skip straight to settled state).

### 5.3 Floating Pill Navbar (`LandingNav.tsx`)
- Centered floating glass pill (`bg-white/80 backdrop-blur-md border border-[var(--border-hairline)] rounded-full`) inspired by `abdullah.mp4` & `viewport.mp4`.
- Left: `EquiTaskMark` + `EquiTask` wordmark + `ATLAS 2026 · MG4` mono pill.
- Right: Compact inline 6-char room code input + `Join` pill, and primary `1-Click Live Demo` CTA (`bg-[#111315] text-white` or terracotta highlight).

### 5.4 Centered Hero & Entry Points (`HeroSection.tsx`)
- Subtle architectural hairline grid background (`congrue.mp4` subtle framing).
- Soft pastel/terracotta eyebrow pill (e.g. `AI Workload Balancer · Focus Coach`).
- Bold `Plus Jakarta Sans` headline: *"Balance student team workloads **Fairly** — one task at a time."* with an editorial terracotta/emerald accent pill.
- **Primary Action Cluster (above the fold):**
  1. `Launch 1-Click Live Demo` (Primary terracotta/ink pill CTA)
  2. `Create Room (6-Char Code)` (Outlined studio white pill)
  3. `Try Voice Onboarding` (Subtle interactive mic pill)
  - Plus the inline 6-char room code join bar directly below with validation error feedback (`joinError`).

### 5.5 Interactive Fairness Workbench (`FairnessWorkbench.tsx`)
- Framed inside a `plastic.mp4`-style rounded stone-gray container (`rounded-3xl bg-[#E6E5E0]/70 p-3 sm:p-5 border border-[var(--border-hairline)]`).
- **Scroll & Load Motion (`viewport.mp4`):** Enters with subtle perspective rise (`scale: 0.97 -> 1`, `y: 28 -> 0`) on load/scroll.
- **Interactive Toggle (`congrue.mp4`):** Segmented pill switcher using `motion` `layoutId`:
  - `By Hand (66% Fairness)` ↔ `With EquiTask AI (95% Fairness)`
  - Auto-cycles once after initial settle if the user hasn't interacted yet, and immediately responds to user clicks.
- **Content:**
  - Animated utilization bars (`Leo Patel: 6.5h/5h (130%)` → `3.5h/5h (70%)`; `Sam Chen: 4.5h/9h (50%)` → `7.5h/9h (83%)`) with `tabular-nums` counters and floating delta pills (`-3.0h load`, `+3.0h balanced`, `+29% Fairness`).
  - Footer strip inside the workbench with a direct `Open This Room in Live Demo →` shortcut.

### 5.6 3-Step Editorial Strip (`FeatureSteps.tsx`)
- Three architectural hairline cards (`01 · VOICE / BRIEF`, `02 · AI FAIRNESS ENGINE`, `03 · FOCUS MODE`) with staggered `whileInView` entrance (`once: true`) and subtle hover elevation.

### 5.7 Workspace Theme & Motion Sync
- Wrap the root app in `<MotionConfig reducedMotion="user">` and use `AnimatePresence mode="wait"` for `landing` ↔ `workspace` transitions in `src/app/page.tsx`.
- Convert the `#0B1120` utility strip (`src/app/page.tsx:737`) to a Warm Studio Light stone surface (`#E6E5E0` / `#FFFFFF` with `#111315` ink, hairline border, and `#D94814` active view toggle pill) so the entire workspace stays consistently light editorial.
- Update surface/border/accent classes in `src/app/page.tsx` (workspace header, view switcher, room code pill) and existing Workspace components (`FocusTaskCard.tsx`, `ProjectOverview.tsx`, `RoomChat.tsx`, `MvpLeaderboard.tsx`, `RoleSwitcher.tsx`, `VoiceOnboarding.tsx`) to use the Warm Studio Light palette (`#F7F6F2` canvas, `#111315` ink, `#D94814` terracotta primary actions, `#10B981`/`#F43F5E` telemetry) while preserving all existing props, DOM semantics, and test compatibility.

---

## 6. What's Left to the Builder

- Exact spring stiffness/damping tuning and responsive breakpoints (`375px` mobile through `1440px` desktop).
- Ensuring `EquiTaskMark` SVG gradient/color aligns with the Terracotta Editorial (`#D94814`) + Ink (`#111315`) brand mark.
- Verifying all existing unit tests (`npm test`), typecheck, lint, and production build (`npm run build`) pass after the visual overhaul.
