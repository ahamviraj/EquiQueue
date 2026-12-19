# EquiTask — Frontend & UI/UX Design Blueprint (`DESIGN.md`)

> **Project:** **EquiTask** — *AI Workload Balancer & Focus Coach for Student Teams* (`ATLAS Hackathon 2026 · MG4`)  
> **Goal:** A first-time judge understands **EquiTask** in **3 seconds** and completes the end-to-end flow (*Demo → Focus Mode → Swap → Leader Approve → Verify → MVP Score*) in **under 60 seconds**.

---

## 1. Visual Inspiration Audit & Synthesis

Seven reference screenshots in `assets/inspirations/` were audited to extract high-craft SaaS patterns while stripping enterprise bloat that slows down a 60-second student/judge workflow.

### 1.1 Landing Page References (`assets/inspirations/landing-page/`)

| Reference | Visual Strengths Observed | What EquiTask Adopts | What EquiTask Avoids |
| :--- | :--- | :--- | :--- |
| **`main.png`** | Ultra-clean top bar, tight-tracked display headline with an **emerald highlight pill** (`● Ship`), dual CTA pair above an embedded live app window, floating AI popover. | • Centered hero with an **Emerald (`#10B981`) inline highlight pill** (*"Balance team workloads [● Fairly] in seconds"*).<br>• Dual CTA pair: **1-Click Live Demo** (Primary) + **Create / Join Room** (Secondary).<br>• Live product preview window directly below the hero. | • Enterprise logo bar (`OpenAI`, `Nvidia`, `Toyota`) and multi-dropdown marketing nav (`Pricing`, `Enterprise`). |
| **`notion-landing-page.png`** | Clear 3-beat visual narrative: (1) Interactive app frame, (2) AI context/suggestion callout, (3) Left-to-right **hub-and-spoke diagram** turning messy inputs into structured team output. | • Compact 3-step **"Voice/Brief → AI Fairness Engine → Focus Mode"** visual strip below the fold.<br>• Floating AI Rebalance callout inside the hero preview. | • Long 5-screen marketing scroll that pushes the interactive demo below the fold. |

### 1.2 Dashboard References (`assets/inspirations/dashboard-inspirations/`)

| Reference | Visual Strengths Observed | What EquiTask Adopts | What EquiTask Avoids |
| :--- | :--- | :--- | :--- |
| **`dashboard.png`** | Crisp white cards (`rounded-2xl`, `1px` border) on a soft `#F8FAFC` canvas, warm greeting with inline semantic status, compact KPI cards with tabular numbers and semantic deltas. | • Soft `#F8FAFC` app canvas + `#FFFFFF` elevated cards.<br>• Inline semantic status summary in the header (*"Fairness: 73% · 1 member overloaded"*).<br>• `tabular-nums` on all hours, percentages, and MVP scores. | • Deep multi-level left sidebar (`Income > Payouts / Refunds / Declines`)—replaced by our **Persistent Top Role Switcher Pill Bar**. |
| **`notion.png`** | Clean **View Switcher Pills** (`Dashboard` \| `All Projects`) under the title, 3-column summary row, and a **Staff Review** list with semantic status pills (`● Needs review` Rose, `● Pending` Amber). | • **Focus Mode \| Project View** pill toggle.<br>• **Verification Gate** queue modeled directly on the `Staff Review` card (`Task` + `● Pending Review` + 1-click `Verify`). | • Generic corporate line charts (`26H1 Launches`) that don't encode individual capacity. |
| **`projects.png`** | Clean task card anatomy: Title, Assignee avatar + name, Skill tag pill, Priority/Complexity pill, Due date range, and semantic status headers (`Not Started`, `In Progress`, `Complete`). | • Exact card pill anatomy inside **Focus Mode** and **Project Task Matrix**.<br>• Semantic color-coded status badges. | • Exposing all Kanban columns simultaneously on Member Home (causes student backlog overwhelm). |
| **`notes.png`** | Clear `All` \| `Pinned` sub-tabs and structured bordered containers. | • Clean tab pills and uncluttered card borders. | • Monochrome gray folder grids and dense 5-column layouts. |
| **`tasks.png`** | Time-horizon grouping (`TODAY` / `TOMORROW` / `THIS WEEK`) with pastel section headers and clean status/due-date columns. | • Surfacing **only the #1 `TODAY` task** in Focus Mode, while keeping upcoming deadlines scannable in Leader Project View. | • Exposing personal chore lists and multi-database sidebars on the right rail. |

---

## 2. Design System & Semantic Tokens

All colors, contrast ratios, and typography strictly follow [`assets/color-palette.md`](./assets/color-palette.md).

### 2.1 Color Tokens (Tailwind CSS)
* **Brand & AI Action:**
  * Primary CTA / Active Role Pill: `#4F46E5` (`indigo-600`, hover `#4338CA` `indigo-700`) — `6.29:1` contrast with `#FFFFFF`.
  * AI Accent / Rebalance Gradient: `#4F46E5` → `#7C3AED` (`violet-600`).
  * AI Tint Surface: `#EEF2FF` (`indigo-50`) paired with `#3730A3` (`indigo-800`) text.
* **Semantic Workload & Fairness (Strictly Meaningful):**
  * **Balanced / Verified (`< 80%` utilization, `≥ 85%` fairness):** `#10B981` (`emerald-500`) bar, `#ECFDF5` (`emerald-50`) badge with `#065F46` (`emerald-800`) text, `#059669` (`emerald-600`) solid approve buttons.
  * **Approaching Capacity (`80% – 100%` utilization, Pending Review):** `#F59E0B` (`amber-500`) bar, `#FFFBEB` (`amber-50`) badge with `#92400E` (`amber-800`) text (*never white text on `#F59E0B`*).
  * **Overloaded / Blocker (`> 100%` utilization, Swap Requested):** `#F43F5E` (`rose-500`) bar, `#FFF1F2` (`rose-50`) badge with `#9F1239` (`rose-800`) text, `#E11D48` (`rose-600`) solid alert actions.
* **Neutrals:**
  * Light Mode Primary: Background `#F8FAFC` (`slate-50`), Card `#FFFFFF`, Elevated `#F1F5F9` (`slate-100`), Border `#E2E8F0` (`slate-200`), Primary Text `#0F172A` (`slate-900`), Secondary `#475569` (`slate-600`).
  * Dark Hero / Banner Surface: `#0B1120` (`slate-950`) with subtle `#1E293B` (`slate-800`) cards and `#334155` borders.

### 2.2 Typography, Radius & Spacing
* **Fonts:** `Inter` (UI & headings, `tracking-tight` on display/card titles, `tabular-nums` on all metrics) + `JetBrains Mono` (6-char Room Codes like `AT9X2K`, formulas).
* **Radius & Elevation:**
  * Major cards: `rounded-2xl` (`16px`), `border border-slate-200`, `shadow-sm`, `p-5` or `p-6`.
  * Interactive buttons & inputs: `rounded-xl` (`12px`).
  * Status & skill pills: `rounded-full` or `rounded-md` (`6px`).

---

## 3. Landing Page Architecture (3-Second Clarity, <60s Flow)

1. **Minimal Top Bar (`64px` height):**
   * Left: EquiTask SVG mark + wordmark + `ATLAS 2026 · MG4` pill.
   * Right: **1-Click Live Demo** button (ghost/primary) + **Join Room** quick input.
2. **Above-the-Fold Hero (`1440×900` & `1280×720` fit without scrolling):**
   * **Headline:** *"Balance student team workloads **[● Fairly]** — one task at a time."*
   * **Subheadline (1 line):** *"AI turns a spoken project brief into capacity-weighted tasks, spots overload before deadlines slip, and rebalances in one click."*
   * **Primary Action Cluster:**
     1. **Launch 1-Click Live Demo** (`#4F46E5` → `#7C3AED` gradient, `px-6 py-3`, largest visual weight).
     2. **Create Room (6-Char Code)** + **Join Code** inline input (`AT9X2K`).
     3. **Try Voice Onboarding** link/button (opens Voice modal with **"Try Sample Voice Script"** fallback).
   * **Embedded Product Preview Frame (`main.png` pattern):**
     * Clean browser/macOS-style card below the CTAs showing a live **73% → 94% Fairness** before/after preview so judges grasp the product in 3 seconds.

---

## 4. Workspace & Dashboard Layout

### 4.1 Persistent Top Chrome (Always Visible)
* **Left:** EquiTask mark + `ROOM AT9X2K` monospace badge + **Live Fairness Pill** (`73%` Rose when imbalanced → `94%` Emerald when balanced).
* **Right:** **Role Switcher Pill Bar** (`Leader (Admin)` | `Member A · Maya` | `Member B · Leo` | `Member C · Sam`) styled as a segmented control (`bg-slate-100 p-1 rounded-xl`, active pill `bg-indigo-600 text-white shadow-sm`).
* **Hero Utility Strip (Dark `#0B1120`):** Compact `88px` strip with **Try Voice Onboarding** and **Reset 1-Click Demo** buttons.

### 4.2 Main 12-Column Grid (`lg:grid-cols-12 gap-6`)

#### Left Column (`lg:col-span-7`) — Focus & AI Rebalance
1. **Focus Mode ("One Task at a Time") Card:**
   * Displays **only 1 active priority task** for the currently selected role (hides remaining queued tasks with a subtle `(N more queued — hidden to keep focus)` caption).
   * **Hierarchy:** Status Pill (`Priority #1` / `Swap Requested`) + Skill Pill + Effort/Complexity Pill (`3.5h · High`) + Due Date → **Task Title (`text-xl font-extrabold`)** → Reward caption (`+30 MVP pts upon Leader verification`) → **Action Bar**:
     * Primary: **Mark Done (Verify)** (`bg-indigo-600 text-white`)
     * Secondary Escape Hatch: **Request Help / Swap Task** (`border-rose-200 text-rose-700`)
2. **Before → After AI Rebalance Diff Card:**
   * Header with `73% → 94% Fairness` animated/clear badge.
   * Side-by-side comparison boxes: **Before (Overloaded)** (`rose-50/50`) vs. **After AI Swap** (`emerald-50/50`).
   * Clear plain-English diff (*"Move 'Deploy Web Hosting & Env' (2.0h) from Leo → Sam. Completed work is untouched."*).
   * **Leader Action:** `Approve & Rebalance Team` (Emerald `#059669`) + `Reject`. If viewed as a Member, displays a 1-click **"Switch to Leader to Approve"** button so judges never hit a dead end.
3. **Project Task Matrix (Leader Project View):**
   * Clean divided list (`divide-y divide-slate-100`) showing all project tasks, assignees, hours, due dates, and semantic status pills (`Active`, `Swap Requested`, `Pending Review`, `Verified`).

#### Right Column (`lg:col-span-5`) — Fairness Engine, Verification Gate & Chat
1. **Team Utilization & Fairness Engine Card:**
   * Displays $U_i = \text{Assigned Remaining Hours}_i / \text{Weekly Free Hours}_i$ and $\text{Fairness} = (\text{Avg}(U) / \max(U)) \times 100\%$.
   * Each member row shows Name, Skill, `Assigned / Free` hours (`tabular-nums`), semantic badge (`Balanced` / `Near Cap` / `OVERLOADED`), and smooth animated progress bar.
2. **Anti-Loafing Verification Gate & MVP Leaderboard Card:**
   * **Pending Leader Review Queue** (`notion.png` Staff Review pattern): Shows completed tasks awaiting Leader sign-off with `+25 pts locked until verified` and a 1-click **Verify +25** button (or **Leader Gate** switch button for members).
   * **Verified MVP Standings:** Ranked list with `#1` Indigo highlight and `tabular-nums` emerald points.
3. **Room Chat & AI Alerts Card:**
   * Scrollable feed (`max-h-60`) distinguishing **AI Coach** (`indigo-50`), **AI Blocker Alerts** (`rose-50`), and **Team Messages** (`slate-50`), plus an inline message input.

---

## 5. Responsive Breakpoints & Pitch-Video Readiness

### 5.1 Viewport Rules
* **`1440×900` (Primary Judge & Recording Desktop):**
  * Full 12-column (`7 + 5`) layout fits **Role Switcher + Hero Strip + Focus Mode + Utilization Bars + Before/After Diff + Verification Gate** cleanly without horizontal scroll or cramped text.
* **`1280×720` (720p Pitch Video Recording):**
  * Keep top bar compact (`py-2.5`) and hero strip concise (`py-4`) so **Focus Mode** and **Utilization Bars** sit cleanly above the fold at `720px` height.
* **Mobile (`< 768px`):**
  * Role Switcher Bar scrolls horizontally (`overflow-x-auto`) without wrapping onto 3 lines.
  * 12-column grid stacks cleanly (`Focus Mode` → `Utilization Bars` → `Before/After Diff` → `Verification Gate` → `Chat`).
  * All tap targets `≥ 40px` height (`py-2.5`).

### 5.2 Next.js + Tailwind Implementation Checklist
- [ ] Configure `Inter` and `JetBrains Mono` via `next/font/google` in `src/app/layout.tsx` and set `./assets/icon.ico` as favicon.
- [ ] Add semantic color tokens from `assets/color-palette.md` to Tailwind config / CSS variables.
- [ ] Build `<RoleSwitcherBar />` and `<FairnessBadge />` in persistent top header.
- [ ] Build `<LandingHero />` with **1-Click Live Demo**, **Create/Join 6-char Room**, and **Voice-to-Onboarding Modal** (with **"Try Sample Voice Script"** fallback).
- [ ] Build `<FocusTaskCard />` enforcing strict 1-task visibility per member with **Mark Done** + **Request Help / Swap Task**.
- [ ] Build `<RebalanceDiffCard />` showing Before → After Fairness Score and **Approve / Reject** (Leader-gated).
- [ ] Build `<UtilizationPanel />`, `<VerificationGateLeaderboard />`, and `<RoomChatPanel />` synced to `localStorage` + `BroadcastChannel`.
