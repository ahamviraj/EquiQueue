# EquiQueue — Master Execution Plan
**Subtitle:** *AI Workload Balancer & Focus Coach for Student Teams* (`MG4`)  
**Target Completion:** Before **9:00 AM IST, 21 Dec 2026** *(build freeze; ~3-hour buffer before 11:59 AM IST submission deadline)*  
**Owner:** Project Manager Assistant + Specialist Subagents

---

## 1. Architecture & Implemented Data Contracts
* **Stack:** Next.js 15 (App Router) + React 19 + TypeScript 5.8 + Tailwind CSS 4 + `lucide-react` + `motion`, backed by server-side Gemini (`src/lib/gemini.ts`) and deterministic algorithmic fallback (`src/lib/fairness.ts`).
* **Implemented Types (`src/types/workload.ts`):**
  * `TaskStatus`: `'todo' | 'in_progress' | 'blocked' | 'pending_review' | 'done'`
  * `Complexity`: `'low' | 'medium' | 'high'`
  * `TeamMember`: `{ id, name, role, designation, weeklyFreeHours, busyDays, score, avatarColor? }`
  * `TaskItem`: `{ id, title, description, estimatedHours, complexity, requiredSkill?, dueDate, assigneeId, status, blockedReason?, locked?, points? }`
  * `RebalanceProposal`: `{ id, reason, moves, fairnessBefore, fairnessAfter, createdAt }`
  * `RoomState` & `FairnessSummary`

---

## 2. Sprint Status & Remaining Work

| Sprint | Status | Implemented Deliverables |
| :--- | :---: | :--- |
| **Sprint 1: Foundation & Fairness Math** | **Done** | Next.js 15 + TS + Tailwind 4 scaffold (`package.json`), `src/types/workload.ts`, `src/lib/fairness.ts` ($U_i$, Overload Flag, Fairness Score, deterministic rebalancer), `src/lib/demo-data.ts`. |
| **Sprint 2: AI Routes, Voice & Sync** | **Done** | `/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance` (with deterministic fallbacks), `src/lib/gemini.ts`, `src/lib/room-sync.ts` (6-char code + `localStorage` + `BroadcastChannel`), `src/components/VoiceOnboarding.tsx`, `src/lib/useRoom.tsx`. |
| **Sprint 3: Core UI & Multi-Page App** | **Done** | Landing page (`src/app/page.tsx` + `src/components/landing/*`), Global Chrome (`src/components/chrome/*`), Site pages (`/features`, `/pricing`, `/download`, `/login`, `/onboarding`, `/privacy`, `/terms`), and Dashboard suite (`/dashboard`, `/dashboard/tasks`, `/dashboard/projects`, `/dashboard/projects/[id]`, `/dashboard/team`, `/dashboard/files`, `/dashboard/billing`). |
| **Sprint 4: Final QA, Deploy & Submission** | **In Progress** | Fix/update stale UI tests (`tests/design-tokens.test.ts`, `tests/landing-components.test.ts`) [**Done**], verify zero-login incognito flow [**Done** in `DashboardShell.tsx`], wire live `GEMINI_API_KEY` (`.env` & Vercel) [**Configured**], implement/showcase Sprint 4 high-impact features (**Check-In/Check-Out**, **What-If Member Unavailable**, **Neutral Contribution Receipt**, **Scope-Shield**, **Free for Students via Student ID** PR note), deploy public URL, record **60–90s Pitch Video**, finalize **Submission PDF**, and complete Blind-Review Audit before **09:00 AM IST** (submission at **11:59 AM IST**). |

---

## 3. Verification & Definition of Done
1. **Automated:**
   * `npm run typecheck` (`tsc --noEmit`) — Passing
   * `npm run build` (`next build`) — Passing (20 routes)
   * `npm test` — `tests/fairness.test.ts` & `tests/sprint2.test.ts` passing; `tests/design-tokens.test.ts` & `tests/landing-components.test.ts` need alignment with the current dark-theme landing design.
2. **Manual (Incognito):** Public URL opens without mandatory auth wall and completes Demo → Swap → Leader Approve → MVP Score flow in <60 seconds.
3. **Submission Gate:** Pitch Video strictly `60–90s`; `AI_DEV_LOG.md` complete; zero personal names, schools, or cities in any scored artifact.
