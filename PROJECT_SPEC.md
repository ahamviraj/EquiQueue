# EquiQueue — AI Workload Balancer & Focus Coach for Student Teams

**Hackathon:** ATLAS Hackathon 2026: Prompt to Product  
**Topic Code:** `MG4` — Management (*Team Workload Balancer*)  
**Target Window:** 48-Hour Online Build (Round 1)

---

## 1. Problem Statement
Student project teams (Grades 11–12) routinely split work unevenly and miss deadlines—not from laziness, but from **coordination math**:
* **Equal count ≠ equal effort:** Splitting by item count ignores task complexity, skill fit, and actual hours required.
* **Hidden schedule collisions:** Students juggle tuition, exams, and personal commitments; static task lists ignore changing weekly availability.
* **Vague project briefs:** Teams struggle to break a 1-paragraph prompt into concrete, dependency-aware subtasks.
* **Silent overload spirals:** When one member falls behind, they stay quiet until the last 24 hours, forcing one or two members to absorb the work.
* **Why existing tools fail:** Passive boards (Trello, Notion, Jira) assume someone already knows how to decompose tasks, estimate hours, and manually rebalance when things slip.

---

## 2. Core Design Principles (Rubric-First)
1. **Zero-Login Public Access:** Prototype must open immediately without a mandatory auth wall (avoids the `5/20` Prototype Quality cap).
2. **1-Minute First-Time Success:** A first-time judge can experience the full end-to-end journey in under 60 seconds via a **1-Click Live Demo Room** and **Role Switcher**.
3. **AI as the Central Engine:** AI handles brief-to-task decomposition, skill + capacity matching, overload detection, and dynamic rebalancing—not just surface chat.
4. **Synthetic Data Only:** All pre-loaded demo teams, chats, and sample scripts use made-up student names and scenarios (no personal data).
5. **Narrow, Bug-Free 48-Hour Scope:** Ship core workflows rock-solid with graceful fallbacks instead of fragile nice-to-haves.

---

## 3. Core Features & User Flows

### 3.1 Room Access, Demo Mode & Role Switcher
* **Create / Join Room:** Leader creates a room generating a unique **6-character alphanumeric code** (e.g., `AT9X2K`) via `src/lib/room-sync.ts` (`localStorage` + `BroadcastChannel`).
* **1-Click Live Demo Mode:** Accessible directly from the landing page (`/`, `useStartDemo.ts`)—seeds a pre-populated 4-member synthetic project room and routes into `/dashboard` without requiring external account signup.
* **Role Switcher & Multi-View Dashboard:** Workspace spans `/dashboard` (Overview), `/dashboard/tasks`, `/dashboard/projects`, `/dashboard/team`, `/dashboard/files`, and `/dashboard/settings` with instant role switching between Leader and Members.

### 3.2 AI Voice-to-Onboarding (with Fallbacks)
* **Onboarding Inputs:**
  * Project title & description ("What the project is")
  * Begin date & Deadline
  * Total team members, each member's **Designation / Skills** (e.g., Frontend, Research, Design, Presenter), and **Weekly Free Hours / Busy Days** (e.g., exam dates)
  * Extra notes / constraints
* **Voice Input:** Leader can speak the project brief, members, roles, availability, and deadline aloud; AI parses the speech and auto-fills the structured onboarding form.
* **Reliability Fallbacks:**
  * Full manual text/form input always available.
  * **"Try Sample Voice Script"** button that simulates a spoken brief for users/judges in browsers without microphone access.

### 3.3 AI Task Decomposition & Balanced Assignment
* AI breaks the project brief into **concrete tasks and subtasks** with:
  * Estimated effort (hours + complexity weight)
  * Target dates aligned to Begin Date → Deadline
  * Skill & availability matching
* **Mathematical Balance & Overload Flags:**
  * Uses each member's **Weekly Free Hours** to compute a **Workload Balance Meter** and **Fairness Score (%)**.
  * Explicitly flags overloaded members (e.g., `6.5h assigned / 5h available — OVERLOADED ⚠️`) and tight deadline risks.
* **Dynamic Updates:** Leader can update project details or deadline anytime to trigger a full schedule rebalance.

### 3.4 Focus Mode ("One Task at a Time") vs. Project View
* **Member Home & Leader Home (Focus Mode):** Displays **only one active priority task at a time** per member until it is marked done, preventing overwhelm and procrastination.
* **Leader Project View:** Dedicated full-project overview showing all tasks, timelines, member load bars, and task statuses.

### 3.5 Member Blocker Flow & Before/After AI Rebalancer
* **Progress Monitor Window:** Tracks live progress across all members, monitored by the Leader and AI.
* **"Request Help / Swap Task" Button:** Present on every member's active task card to prevent dependency deadlocks or silent stalls (e.g., *"Member B stuck on web hosting"*).
* **AI Rebalance Proposal (Before → After Diff Card):**
  * AI reassigns **only remaining uncompleted/unassigned tasks** (never disrupting already-completed or locked work) based on remaining member capacity and deadline.
  * Displays a clear **Before → After preview card** to the Leader (e.g., *"Move 'Deploy Web Hosting' (3h) from Member B → Member C. New Fairness Score: 94%"*) with **Approve** / **Reject** buttons.
  * Upon approval, the member's Focus Mode immediately surfaces the next unblocked task.

### 3.6 Room Chat & Alerts
* Dedicated room-scoped chat panel for team discussion.
* Automatically surfaces **AI blocker alerts** and **rebalance notifications** inline so coordination stays in one place.

### 3.7 Admin-Verified Scoring & MVP Leaderboard
* Members mark their active task as **Done**.
* **Verification Gate:** Scores/points are **only awarded after the Leader (Admin) reviews and approves** the completed task.
* Displays a live **MVP Leaderboard** recognizing fair, verified contributions.

### 3.8 Planned High-Impact Additions (Reddit/HN Gap-Driven)
* **Check-In / Check-Out Presence (All Users Including Admin):** Every member and the Leader can check in when starting a work block and check out when stepping away (surfacing live availability in Room Chat and informing AI rebalancing).
* **"What-If Member Unavailable?" Simulator:** 1-click toggle to simulate a member having an exam or absence, previewing the AI rebalance diff *before* a crisis hits.
* **Neutral Contribution Receipt:** 1-click exportable/printable proof card showing each member's Verified Hours, Tasks Approved, Swaps Helped, and Final Fairness Score.
* **Scope-Shield (Anti-Overwork Guardrail):** When total task hours exceed combined Weekly Free Hours before the deadline, AI flags the deficit and suggests trimming `low`-complexity tasks instead of silently overloading students.
* **Free for Students (Student ID Policy):** Product & PR commitment that EquiQueue is **100% free for students** upon showing a valid student ID (removing the enterprise paywall barrier).
* **Live Gemini AI Wiring:** Configured via `GEMINI_API_KEY` in `.env` (local) and Vercel environment variables, consumed server-side by `src/lib/gemini.ts` (`gemini-2.5-flash`) across `/api/parse-voice`, `/api/decompose-plan`, and `/api/rebalance`.

---

## 4. 48-Hour Scope Guardrails (What We Deliberately Cut)
To guarantee zero bugs and high Prototype Quality within 48 hours:
* **No OAuth / Email / Password Auth:** Replaced by 6-char room codes + instant Demo Mode + Role Switcher.
* **No Heavy Real-Time Video/Audio Calling:** Text chat + AI alerts only.
* **No External Paid Integrations (Jira/Slack/Google Calendar):** Self-contained data model with synthetic presets and clean JSON/local + lightweight sync state.
* **Graceful AI Error Handling:** Every AI action (voice parse, task breakdown, rebalance) validates JSON output and falls back cleanly if an API call fails or receives unexpected input.

---

## 5. ATLAS 2026 Rubric Alignment

| Criterion | Weight | Tie-Break | How This Design Scores High |
| :--- | :---: | :---: | :--- |
| **Use of AI and Technology** | 20% | #1 | AI is the core engine (voice parsing, task decomposition, skill+time matching, Before/After rebalancing). All prompts, iterations, and error handling documented live in the AI & Dev Log. |
| **Prototype Quality** | 20% | #2 | Zero-login public URL, instant Demo Mode, works end-to-end, handles empty/invalid inputs and missing mic permissions gracefully. |
| **Innovation and Originality** | 20% | #3 | Voice-to-onboarding + "One Task at a Time" Focus Mode + Before/After AI Rebalance Diff + Admin-verified MVP scoring directly outperforms passive Kanban boards. |
| **Problem Understanding** | 15% | — | Narrowed to Grade 11–12 student project teams; addresses effort-vs-count mismatch, exam/tuition availability, and silent overload. |
| **Design and User Experience** | 10% | — | 1-click Demo Mode + Role Switcher lets a first-time user succeed in <60 seconds; clean Focus Mode reduces clutter. |
| **Research and Evidence** | 10% | — | Synthetic student project scenarios + transparent Fairness Score math + documented sample-case tests and iteration changes. |
| **Pitch and Communication** | 5% | — | Strictly **60–90 seconds**, scripted clearly (for AI video transcript) showing problem → voice onboarding → overload/rebalance demo → impact. |

---

## 6. Submission Deliverables Checklist
- [x] **Core Prototype Built** (Next.js 15 App Router, `/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance`, `src/lib/fairness.ts`, `tests/fairness.test.ts`, `tests/sprint2.test.ts`)
- [ ] **Public Prototype Link** (deploy to Vercel/Netlify, verify zero-login access in incognito)
- [ ] **PDF Document** (problem understanding, solution, prototype link, research/tests)
- [x] **AI & Development Log** (`AI_DEV_LOG.md` maintained live; final QA/deploy entries pending)
- [ ] **Pitch Video** (strictly **60–90 seconds**, clear spoken narration + live demo)
