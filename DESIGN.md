# EquiQueue — Frontend & UI/UX Design Blueprint (`DESIGN.md`)

> **Project:** **EquiQueue** — *AI Workload Balancer & Focus Coach for Student Teams* (`ATLAS Hackathon 2026 · MG4`)  
> **Goal:** A first-time judge understands **EquiQueue** in **3 seconds** and completes the end-to-end flow (*Demo → Focus Mode → Swap → Leader Approve → Verify → MVP Score*) in **under 60 seconds**.

---

## 1. Implemented Typography, Theme & Assets

* **Fonts (`src/app/layout.tsx`):**
  * Display: `Plus Jakarta Sans` (`--font-display`, weights `600`, `700`, `800`)
  * Body/UI: `Inter` (`--font-inter`)
  * Monospace: `JetBrains Mono` (`--font-jetbrains-mono`) for 6-char Room Codes and metrics
* **Theme & Global Chrome:**
  * Default dark theme (`data-theme="dark"`, `themeColor: "#070A16"`) with theme toggle support (`src/lib/prefs.ts`) and CSS variable tokens in `src/app/globals.css`.
  * Global UI shell (`src/components/chrome/GlobalChrome.tsx`) including accessibility panel (`A11yPanel.tsx`), language selector (`LanguageSelector.tsx`), help desk, and modals.
* **Brand Assets (`public/`):**
  * `/icon.svg`, `/icon.ico`, `/logo.png`, `/logo.svg`, `/banner.png`

---

## 2. Semantic Workload & Fairness Tokens

* **Balanced / Verified (`< 80%` utilization, `≥ 85%` fairness):** Emerald (`#10B981`)
* **Approaching Capacity (`80% – 100%` utilization, Pending Review):** Amber (`#F59E0B`)
* **Overloaded / Blocker (`> 100%` utilization, Swap Requested):** Rose/Crimson (`#F43F5E`)
* **Primary AI & Action Accent:** Indigo/Violet (`#4F46E5` → `#7C3AED`)

---

## 3. Implemented Multi-Page Architecture

### 3.1 Public Landing & Marketing Routes (`src/app/`)
* **`/` (`src/app/page.tsx`):** Modular landing experience composed of `Hero`, `MarqueeStrip`, `Collaborators`, `LandingWorkbench`, `DemoTour`, `SystemDiagram`, `FeatureSteps`, `FeatureGrid`, `WorldNetwork`, `Downloads`, `Faq`, and `Newsletter`.
* **Supporting Pages:** `/features`, `/pricing`, `/download`, `/onboarding`, `/login`, `/privacy`, `/terms`.

### 3.2 Workspace & Dashboard Shell (`src/app/dashboard/`)
* **`DashboardShell.tsx`:** Persistent `260px` desktop sidebar (`lg:grid-cols-[260px_1fr]`) with 6 primary views:
  1. `/dashboard` — **Overview** (Fairness KPIs, active focus, rebalance status)
  2. `/dashboard/tasks` — **Tasks** (Focus Mode & task status workflows)
  3. `/dashboard/projects` & `/dashboard/projects/[id]` — **Projects** (Full project matrix & timelines)
  4. `/dashboard/team` — **Team balance** (Member Utilization Bars, Overload Flags, Verification Gate & MVP Leaderboard)
  5. `/dashboard/files` — **Files & sync** (6-char room code sync & state tools)
  6. `/dashboard/billing` — **Plans & billing** (Demo tier UI)

---

## 4. Implementation Checklist (Current Status)
- [x] Configure `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono` via `next/font/google` in `src/app/layout.tsx` and wire `/icon.svg`, `/icon.ico`, and `/logo.png`.
- [x] Build semantic CSS variables and dark/light theme tokens in `src/app/globals.css`.
- [x] Build multi-section landing page (`src/app/page.tsx` + `src/components/landing/*`) with interactive `LandingWorkbench` and `DemoTour`.
- [x] Build `VoiceOnboarding.tsx` with Web Speech API + **"Try Sample Voice Script"** fallback and `/onboarding` flow.
- [x] Build `DashboardShell.tsx` and all `/dashboard/*` views (`tasks`, `projects`, `team`, `files`, `billing`) wired to `useRoom` and `localStorage` + `BroadcastChannel`.
- [ ] Reconcile `tests/design-tokens.test.ts` and `tests/landing-components.test.ts` with the finalized dark-theme landing design.
- [ ] Finalize `1280×720` / `1440×900` visual polish check for the 60–90s Pitch Video.
