# EquiTask — Master Execution Plan
**Subtitle:** *AI Workload Balancer & Focus Coach for Student Teams* (`MG4`)  
**Target Completion:** Before **8:00 AM IST, 21 Dec 2026** *(2-hour buffer before 10:00 AM submission deadline)*  
**Owner:** Project Manager Assistant + 5 Specialist Subagents (`mg4-ai-architect`, `mg4-frontend-engineer`, `mg4-voice-state-specialist`, `mg4-qa-evidence-lead`, `mg4-pitch-submission-producer`)

---

## 1. Architecture & Shared Data Contracts
* **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS on Vercel/Netlify + server-side Gemini 2.5 Flash (`responseMimeType: "application/json"`) + deterministic algorithmic fallback.
* **Shared Types (`src/types/workload.ts`):**
  * `TeamMember`: `{ id, name, designation, weeklyFreeHours, busyDays, score }` (strictly synthetic names)
  * `TaskItem`: `{ id, title, description, estimatedHours, complexity, dueDate, assigneeId, status, blockedReason? }`
  * `RebalanceProposal`: `{ id, reason, moves, fairnessBefore, fairnessAfter }`

---

## 2. Timed Sprint Schedule

| Sprint | Time Window (IST) | Effort | Owners | Key Deliverables |
| :--- | :--- | :---: | :--- | :--- |
| **Sprint 1: Foundation & Fairness Math** | **19 Dec, 19:00 – 22:30** | ~3h | `mg4-ai-architect`, `mg4-frontend-engineer` | Next.js + TS + Tailwind scaffold, `src/types/workload.ts`, `src/lib/fairness.ts` ($U_i$, Overload Flag, Fairness Score, greedy rebalancer), `src/lib/demo-data.ts` (synthetic 4-member room). |
| **Sprint 2: AI Routes, Voice & Sync** | **20 Dec, 09:00 – 13:30** | ~4h | `mg4-ai-architect`, `mg4-voice-state-specialist` | `/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance` (with deterministic fallbacks), `src/lib/room-sync.ts` (6-char code + `localStorage` + `BroadcastChannel`), `VoiceOnboarding.tsx` (Web Speech API + `"Try Sample Voice Script"`). |
| **Sprint 3: Core UI & Workflows** | **20 Dec, 15:00 – 20:30** | ~5h | `mg4-frontend-engineer`, `mg4-voice-state-specialist` | Zero-login Landing + 1-Click Demo Mode, `RoleSwitcher.tsx`, `FocusTaskCard.tsx` ("One Task at a Time" + `"Request Help / Swap Task"`), `ProjectOverview.tsx` (Utilization Bars, Overload Flags, Before/After Diff Approve/Reject), `RoomChat.tsx`, `MvpLeaderboard.tsx` (Admin-gated scores). |
| **Sprint 4: Deploy, QA & Submission** | **20 Dec, 21:30 – 21 Dec, 07:30** | ~3–4h | `mg4-qa-evidence-lead`, `mg4-pitch-submission-producer` | Vercel/Netlify deploy, `tsc` + `next build`, incognito <60s smoke test, edge-case & Fairness benchmarks, **60–90s Pitch Video**, **Submission PDF**, Blind-Review Audit. **Freeze at 08:00 AM IST.** |

---

## 3. Verification & Definition of Done
1. **Automated:** `npx tsc --noEmit`, `npm run build`, and fairness/fallback edge-case checks (`weeklyFreeHours = 0`, empty brief, missing API key).
2. **Manual (Incognito):** Zero-login public URL opens and completes full Demo → Swap → Leader Approve → MVP Score flow in <60 seconds.
3. **Submission Gate:** Pitch Video strictly `60–90s`; `AI_DEV_LOG.md` complete; zero personal names, schools, or cities in any scored artifact.
