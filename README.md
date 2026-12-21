<div align="center">

<img src="./public/logo.svg" alt="EquiQueue Logo" width="72" />

# EquiQueue

**AI Workload Balancer & Focus Coach for Student Teams**

*Turn messy project briefs and busy student schedules into fair, verifiable teamwork—with zero login walls.*

[![ATLAS Hackathon 2026](https://img.shields.io/badge/ATLAS%202026-Topic%20MG4-111315?style=for-the-badge&labelColor=D4F25A)](./PROJECT_SPEC.md)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-111315?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-111315?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript 5.8](https://img.shields.io/badge/TypeScript-5.8-111315?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Gemini-2.5%20Flash-111315?style=for-the-badge&logo=googlegemini&logoColor=D4F25A)](./src/lib/gemini.ts)

[60s Demo Flow](#-60-second-end-to-end-flow) • [Core Features](#-implemented-features) • [Pitch Deck & Video](#-pitch--submission-kit) • [Getting Started](#-getting-started)

<br />

<img src="./public/banner.png" alt="EquiQueue Banner" width="100%" />

</div>

---

## Why EquiQueue?

Student project teams rarely miss deadlines from laziness—they miss them because **splitting tasks equally isn't fair**:

| Coordination Trap | What Happens in Real Student Teams | How EquiQueue Fixes It |
| :--- | :--- | :--- |
| **Same Count ≠ Same Effort** | 4 students get 2 tasks each, but one gets a 6-hour build while another gets a 30-min slide. | Breaks briefs into **effort-weighted subtasks** matched to skills. |
| **Exams & Busy Days** | Static boards ignore tuition, exams, and changing weekly free hours. | Balances work against each member's **Weekly Free Hours** and flags overload early. |
| **Backlog Overwhelm** | Seeing 20+ cards at once triggers procrastination and analysis paralysis. | **Focus Mode** surfaces **only one active priority task** at a time. |
| **Silent Burnout & Free-Riding** | Stuck teammates stay quiet until the final 24 hours; others carry 80% of the work. | **1-Tap Swap + Before/After Rebalance** and **Leader-Verified MVP Scoring**. |

---

## ⚡ 60-Second End-to-End Flow

```mermaid
flowchart LR
    A["🚀 Launch Live Demo (/)\nZero Login · Room AT9X2K"] --> B["🎙️ Voice-to-Onboarding\nBrief + Skills + Free Hours"]
    B --> C["⚖️ AI Capacity Check\nFlags Overload (e.g. 130%)"]
    C --> D["🎯 Focus Mode\n1 Priority Task at a Time"]
    D --> E["🔄 1-Tap Swap & Rebalance\nTeam Balance ~66% → ~95%"]
    E --> F["✅ Leader Verify & MVP\nPoints Unlock on Approval"]
```

---

## ✨ Implemented Features

### 1. Zero-Login Demo Entry & 6-Char Room Sync
* Instant 1-click demo launch from `/` directly into `/dashboard` (seeded with room `AT9X2K`), plus `/onboarding` and `/login` flows.
* Real-time multi-tab **Role Switcher** (Leader ↔ Member) powered by `localStorage` and `BroadcastChannel` (`src/lib/room-sync.ts`).

### 2. AI Voice-to-Onboarding (with Reliable Fallbacks)
* Speak your project brief, deadline, team roles, and weekly free hours via the browser Web Speech API (`SpeechRecognition`).
* Paired with full manual editing and a 1-click **"Try Sample Voice Script"** button (`src/components/VoiceOnboarding.tsx`, `/api/parse-voice`).

### 3. Capacity-Weighted Decomposition & Overload Detection
* `/api/decompose-plan` turns a short prompt into timed, skill-matched subtasks.
* Tracks each member's assigned hours against their **Weekly Free Hours**, flagging overloaded members before deadlines slip (`src/lib/fairness.ts`).

### 4. Focus Mode vs. Leader Dashboard
* **Focus Mode (`/dashboard/tasks`):** Shows one active priority task per member until completed or swapped.
* **Leader Views (`/dashboard`, `/dashboard/projects`, `/dashboard/team`):** Full task matrix, utilization bars, and live Room Chat alerts.

### 5. Blocker Flow & Before/After AI Rebalancer
* Tapping **Request Help / Swap Task** triggers `/api/rebalance` (with deterministic fallback logic in `src/lib/fairness.ts`).
* Reassigns **only uncompleted, unlocked tasks** and presents a **Before → After** team balance preview (`~66% → ~95%`) for Leader approval.

### 6. Room Chat & Leader-Verified MVP Scoring
* Inline AI blocker alerts and team discussion inside Room Chat.
* Completed tasks enter **Pending Review**—MVP points only unlock once verified by the Leader.

---

<details>
<summary><strong>🔍 Interactive Preview: Demo Room Preset (<code>AT9X2K</code>) & Route Map</strong></summary>

<br />

**Pre-Seeded Demo Team (`src/lib/demo-data.ts`):**
* **Project:** *CampusPulse — Study Space & Lab Finder*
* **Alex Rivera** (`Leader · Product & Pitch`, `8h/wk` free)
* **Maya Lin** (`Frontend & UI`, `6h/wk` free)
* **Leo Patel** (`Backend & Hosting`, `5h/wk` free — starts overloaded at **130%**, resolved via 1-tap rebalance to **~95%** team balance)
* **Sam Chen** (`Research & QA`, `9h/wk` free)

**App Routes:**
* Public: `/` · `/features` · `/pricing` · `/download` · `/onboarding` · `/login` · `/privacy` · `/terms`
* Workspace: `/dashboard` · `/dashboard/tasks` · `/dashboard/projects` · `/dashboard/projects/[id]` · `/dashboard/team` · `/dashboard/files` · `/dashboard/settings`

</details>

<details>
<summary><strong>📊 Why EquiQueue vs. Existing Tools</strong></summary>

<br />

| Platform | Zero-Login Demo | Voice-to-Plan AI | Focus Mode (1 Task) | Before/After Rebalance | Verified MVP Gate |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Trello / Notion** | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Monday / Wrike** | ❌ | ❌ | ❌ | ⚠️ Complex PM | ❌ |
| **Taskade AI** | ❌ | ⚠️ Text | ❌ | ❌ | ❌ |
| **EquiQueue (MG4)** | ✅ **1-Click** | ✅ **Voice + Fallback** | ✅ **1 Active Task** | ✅ **Live Diff** | ✅ **Leader-Verified** |

</details>

---

## 🛠 Tech Stack

* **Frontend:** Next.js 15 (App Router), React 19, TypeScript 5.8, Tailwind CSS 4
* **Design & Motion:** Warm Studio Light & Ink-Lime (`#F7F6F2` / `#111315` / `#D4F25A`), `lucide-react`, `motion`, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`
* **AI Engine:** Server-side **Gemini 2.5 Flash** (`src/lib/gemini.ts` + `/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance`) with deterministic fallbacks
* **Voice & Sync:** Browser Web Speech API + 6-character room state (`localStorage` + `BroadcastChannel`)

---

## 🚀 Getting Started

```bash
npm install
npm run dev        # Start local dev server (http://localhost:3000)
npm run typecheck  # Run tsc --noEmit
npm test           # Run Node test suite (tests/*.test.ts)
npm run build      # Production Next.js build
```

---

## 🎯 Pitch & Submission Kit

* [EquiQueue_Problem_Understanding_and_Solution.pdf](./docs/EquiQueue_Problem_Understanding_and_Solution.pdf) — Exported 13-slide Problem Understanding & Solution PDF
* [PITCH_DECK.html](./docs/PITCH_DECK.html) — Interactive HTML pitch deck (`16:9`, Chart.js, Warm Studio Light theme)
* [PITCH_VIDEO_SCRIPT.md](./docs/PITCH_VIDEO_SCRIPT.md) — 75-second chroma-key presenter + demo video script & audio direction

## 📚 Repository Documents

* [PROJECT_SPEC.md](./PROJECT_SPEC.md) — Problem statement, core flows, 48-hour scope guardrails, and rubric mapping
* [RESEARCH.md](./RESEARCH.md) — Academic evidence, competitor gap analysis, and fairness model
* [DESIGN.md](./DESIGN.md) — Visual design system, semantic tokens, and multi-page layout architecture
* [PLAN.md](./PLAN.md) — Timed 4-sprint execution roadmap and verification gates
* [ROLE_&_SKILL.md](./ROLE_&_SKILL.md) — Execution roles, skills, and engineering rules
* [AI_DEV_LOG.md](./AI_DEV_LOG.md) — Live log of prompts, decisions, iterations, and verification checks

---

<div align="center">

Built by **Team AKIHSNAV** · Solo Builder: **Veeraj Dayal** · *ATLAS Hackathon 2026 (Topic MG4)*

</div>
