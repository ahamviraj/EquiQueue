# EquiQueue

**AI Workload Balancer & Focus Coach for Student Teams**

> **ATLAS Hackathon 2026: Prompt to Product**  
> **Topic:** `MG4` — Management (*Team Workload Balancer*)

---

## Why EquiQueue?

Student project teams (Grades 11–12) rarely miss deadlines from laziness—they miss them because of **coordination math**:

* **Equal count ≠ equal effort:** Splitting tasks by item count ignores complexity, skill fit, and actual hours required.
* **Hidden schedule collisions:** Static task lists ignore each student's changing weekly free hours, tuition, and exam dates.
* **Vague project briefs:** Teams struggle to turn a short prompt into concrete, dependency-aware subtasks.
* **Silent overload spirals:** When one member gets stuck, they stay quiet until the final 24 hours—forcing teammates to absorb the rush.

Passive Kanban boards (Trello, Notion, Jira) assume someone already knows how to decompose work, estimate hours, and manually rebalance. **EquiQueue** uses AI as the central planning and rebalancing engine.

---

## Implemented Features

1. **Zero-Login Demo Entry & 6-Char Room Sync**
   * Instant demo launch from the landing page (`/`) into the interactive workspace (`/dashboard`), plus `/onboarding` and `/login` flows.
   * Supports **6-character alphanumeric room codes** (`src/lib/room-sync.ts`) persisted via `localStorage` and synced across tabs via `BroadcastChannel`.
2. **AI Voice-to-Onboarding (with Fallbacks)**
   * Browser Web Speech API (`SpeechRecognition`) paired with manual form inputs and a **"Try Sample Voice Script"** fallback (`src/components/VoiceOnboarding.tsx`, `/api/parse-voice`).
3. **AI Task Decomposition & Fairness Engine**
   * Breaks briefs into effort-weighted subtasks matched to skills and **Weekly Free Hours** (`/api/decompose-plan`, `src/lib/fairness.ts`).
   * Computes per-member utilization ($U_i = \text{Assigned Hours}_i / \text{Free Hours}_i$), **Overload Flags** ($U_i > 1.0$), and a live **Fairness Score (%)**.
4. **Focus Mode & Multi-View Dashboard**
   * Dedicated views under `/dashboard`, `/dashboard/tasks`, `/dashboard/projects`, `/dashboard/projects/[id]`, `/dashboard/team`, `/dashboard/files`, and `/dashboard/settings`.
5. **Blocker Flow & Before/After AI Rebalancer**
   * **Request Help / Swap Task** triggers `/api/rebalance` (with deterministic greedy fallback in `src/lib/fairness.ts`) to reassign only uncompleted, unlocked tasks and show a Before → After Fairness Score diff.
6. **Room Chat & Leader-Verified MVP Scoring**
   * Inline AI blocker alerts and team chat, with MVP points awarded after Leader verification.

---

## Tech Stack

* **Framework:** Next.js 15 (App Router), React 19, TypeScript 5.8, Tailwind CSS 4
* **UI & Motion:** `lucide-react`, `motion`, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`
* **AI Engine:** Server-side Gemini (`src/lib/gemini.ts` + `/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance`) with deterministic algorithmic fallbacks
* **Voice Input:** Browser Web Speech API with text & sample-script fallbacks
* **Sync:** 6-character room state (`localStorage` + `BroadcastChannel`)

---

## Getting Started

```bash
npm install
npm run dev        # Start local dev server
npm run typecheck  # Run tsc --noEmit
npm test           # Run Node test suite (tests/*.test.ts)
npm run build      # Production Next.js build
```

---

## Repository Documents

* [PROJECT_SPEC.md](./PROJECT_SPEC.md) — Problem statement, core flows, 48-hour scope guardrails, and rubric mapping
* [RESEARCH.md](./RESEARCH.md) — Academic evidence, competitor gap analysis, and fairness math model
* [DESIGN.md](./DESIGN.md) — Visual design system, semantic tokens, and multi-page layout architecture
* [PLAN.md](./PLAN.md) — Timed 4-sprint execution roadmap and verification gates
* [ROLE_&_SKILL.md](./ROLE_&_SKILL.md) — Execution roles, skills, and engineering rules
* [AI_DEV_LOG.md](./AI_DEV_LOG.md) — Live log of prompts, decisions, iterations, and verification checks
