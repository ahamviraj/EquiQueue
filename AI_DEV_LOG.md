# AI & Development Log — EquiTask (`MG4`)
**Subtitle:** *AI Workload Balancer & Focus Coach for Student Teams*  
**Hackathon:** ATLAS Hackathon 2026: Prompt to Product  
**Topic:** `MG4` — Management (*Team Workload Balancer*)  
**Log Policy:** Maintained live during development to document prompts, iterations, verification checks, human decisions, and error-handling improvements.

---

## Entry 1 — Problem Framing & Solution Approaches (`2026-12-19 13:57 IST`)
* **User Prompt / Intent:** Confirmed `MG4` (*Team Workload Balancer*) and asked for an analysis of the real-world student coordination problems and suggestive solution approaches.
* **AI Output:**
  * Identified 5 root causes: equal-count vs. equal-effort mismatch, hidden student schedule collisions (tuition/exams), vague project briefs, silent overload spirals, and why passive Kanban boards (Trello/Notion/Jira) fail students.
  * Proposed 3 approaches: (A) AI Brief-to-Plan + 1-Click Rebalancer, (B) Conversational Standup & Blocker Coach, and (C) Fairness Index & Contribution Tracker.
* **Verification & Decision:** Recommended combining Approach A with Approach C's live Fairness Score so AI serves as the central planning engine rather than a surface chatbot.

---

## Entry 2 — Core Concept Proposal & Rubric Stress-Test (`2026-12-19 14:23 IST`)
* **User Prompt / Intent:** Proposed the core product design:
  * 6-character alphanumeric room code for team sync.
  * Leader onboarding (members, designations, project details, begin date, deadline, notes) with **Voice-to-Onboarding** AI auto-fill.
  * AI task/subtask decomposition by date and member.
  * Member panel + room chat + AI/Admin-monitored Progress window (handling blockers like a member stuck on web hosting by rebalancing remaining tasks).
  * **Focus Mode** ("one task at a time" on Home for both members and leader) + full Project View for Leader.
  * Admin-verified task completion unlocking MVP scores.
  * Asked AI to identify missing pieces, test project strength, and flag current risks.
* **AI Verification & Risk Audit (against `ATLAS_SLIDES.pdf` rubric):**
  * **Risk 1 (Critical — Prototype Quality Cap):** A mandatory room-code/login wall violates the zero-login requirement (caps Prototype Quality at `5/20`) and risks failing the 1-minute first-time user test.
  * **Risk 2 (Scope vs. 48h Limit):** Full real-time multi-user infra + voice + chat + AI carries bug risk under a 48-hour deadline.
  * **Risk 3 (Browser Mic Failure):** Judges or headless/sandboxed browsers may lack microphone permissions for Voice Onboarding.
  * **Risk 4 (Focus Mode Deadlock):** Showing only 1 task can leave a member stuck if that task depends on another teammate.
  * **Missing Features Identified:** Weekly Free Hours / Busy Days per member (to mathematically prove balanced load), visual Overload Flags, and a Before/After Rebalance Preview diff card.

---

## Entry 3 — Scope Lock & Score-Cutter Fixes (`2026-12-19 14:35 IST`)
* **User Prompt / Intent:** Approved fixes for all rubric risks and missing features, and requested a project specification file in the working directory:
  * Keep 6-char room system **plus** 1-Click Live Demo Mode and Role Switcher (zero-login access).
  * Narrow scope to core features only to avoid 48-hour bugs.
  * Keep Voice Onboarding with text fallback + **"Try Sample Voice Script"** button.
  * Add **"Request Help / Swap Task"** button on every active task card to trigger AI rebalancing and surface the next unblocked task.
  * Add **Weekly Free Hours / Busy Days** per member for mathematical workload balancing.
  * Add **Before → After Rebalance Preview** card with Admin Approve/Reject buttons.
  * Use strictly synthetic/made-up data for pre-loaded demos.
* **AI Output & Artifact Created:**
  * Created `PROJECT_SPEC.md` capturing the problem statement, core flows, 48-hour scope guardrails, ATLAS 2026 rubric mapping, and submission checklist.
* **Verification Check:** Confirmed all 7 rubric criteria and tie-breaker requirements (zero-login, <1-min UX, synthetic data, AI error handling) are explicitly addressed in `PROJECT_SPEC.md`.

---

## Entry 4 — Live AI & Dev Log Initialization (`2026-12-19 14:39 IST`)
* **User Prompt / Intent:** Instructed to start maintaining the live AI & Development Log from the `MG4` selection and initial idea discussion onward.
* **AI Output & Artifact Created:**
  * Created `AI_DEV_LOG.md` with structured, timestamped entries covering prompts, AI reasoning, rubric verification checks, and scope decisions.
* **Next Planned Step:** Select tech stack, scaffold the application, and log every implementation prompt, test case, and bug/error-handling iteration here.

---

## Entry 5 — Firecrawl Research & Evidence Synthesis (`2026-12-19 18:38 IST`)
* **User Prompt / Intent:** Reviewed `PROJECT_SPEC.md` and ran live web research via Firecrawl (`firecrawl search` and `firecrawl scrape`) covering documented student/team workload problems, existing competing tools, mathematical fairness formulas, and technical implementation patterns; compiled findings into `RESEARCH.md`.
* **Key Findings & Decisions:**
  * **Academic Evidence:** Cited Aggarwal & O'Brien (2008, ERIC `EJ816378`), Perron (2011, ERIC `EJ948969`), and McQuade et al. (2020) confirming that social loafing rises with project scope/team size and is mitigated by interim checkpoints—directly validating our Admin-verified task completion gate.
  * **Mathematical Fairness Model:** Adopted KPI Tree's Workload Balance Index adapted for student **Weekly Free Hours** ($U_i = \text{Assigned Hours}_i / \text{Free Hours}_i$, $\text{Fairness} = \text{Avg}(U) / \max(U) \times 100\%$).
  * **Competitor Gap:** Passive boards (Trello/Notion) lack decomposition & rebalancing; enterprise AI planners (monday AI, Wrike, Planisware) require logins and heavy setup.
  * **Tech Stack Confirmed:** Next.js + TypeScript + Tailwind CSS + server-side Gemini API (`responseMimeType: "application/json"`) + Web Speech API (with text & sample-script fallbacks) + deterministic algorithmic fallback.
* **Verification Check:** Confirmed all cited URLs were directly retrieved via Firecrawl and added `.firecrawl/` to `.gitignore`.

---

## Entry 6 — Execution Roles & Skills Blueprint (`2026-12-19 18:43 IST`)
* **User Prompt / Intent:** Acted as Tech Project Manager to derive the execution roles, technical skills, and productivity rules needed for `MG4` based on `PROJECT_SPEC.md` and `RESEARCH.md`, and documented them in `ROLE_&_SKILL.md`.
* **Key Decisions:**
  * Defined 5 focused roles: **Product & AI Systems Architect**, **Frontend & UX Engineer**, **Voice & Real-Time State Specialist**, **QA, Reliability & Evidence Lead**, and **Pitch & Submission Producer**.
  * Established 4 productivity rules: Contract-First TypeScript interfaces, Deterministic Fallback before live AI wiring, One-Tab Judge Testability, and strict rubric-driven timeboxing.
* **Artifact Created:** `ROLE_&_SKILL.md`.

---

## Entry 7 — Master Execution Plan (`2026-12-19 18:54 IST`)
* **User Prompt / Intent:** Created a timed 4-sprint implementation plan (`PLAN.md` and interactive `/plan` artifact) targeting full completion, deployment, QA, and submission packaging before **8:00 AM IST on 21 Dec 2026**.
* **Key Decisions:**
  * Locked contract-first architecture (`src/types/workload.ts`) and 4 timed sprints fitting a ~15h active solo build across 19–21 Dec with a 2-hour submission buffer.
  * Assigned clear ownership across the 5 specialist roles (`mg4-ai-architect`, `mg4-frontend-engineer`, `mg4-voice-state-specialist`, `mg4-qa-evidence-lead`, `mg4-pitch-submission-producer`).
* **Artifact Created:** `PLAN.md`.

---

## Entry 8 — Project Naming & Reference Alignment (`2026-12-19 19:02 IST`)
* **User Prompt / Intent:** Selected the official project name (**EquiTask**) and subtitle (*"AI Workload Balancer & Focus Coach for Student Teams"*) and updated all project reference documents (`PROJECT_SPEC.md`, `RESEARCH.md`, `ROLE_&_SKILL.md`, `PLAN.md`, `AI_DEV_LOG.md`).
* **Verification Check:** Confirmed naming adheres to blind-review rules (no personal names, schools, or cities).

---

## Entry 9 — GitHub Repository & Initial README Setup (`2026-12-19 19:10 IST`)
* **User Prompt / Intent:** Initialized Git and created the public GitHub repository `ahamviraj/EquiTask`, then authored the initial `README.md` and logged the milestone.
* **AI Output & Artifacts:**
  * Initialized local `main` branch and pushed initial project specs/plans (`4a8fecf`) to `https://github.com/ahamviraj/EquiTask`.
  * Created `README.md` summarizing the problem, core features, planned stack, repository docs, and current sprint status.
* **Verification Check:** Confirmed `.gitignore` excludes `.env`, `.firecrawl/`, and `my-team/`, and verified `README.md` contains no personal names, schools, or cities per blind-review rules.

---

## Entry 10 — Brand Assets & Semantic Color Palette (`2026-12-19 19:22 IST`)
* **User Prompt / Intent:** Invoked `06-creative-uiux-designer.md` subagent to design and generate the complete **EquiTask** brand identity and semantic color tokens in `assets/`.
* **AI Output & Artifacts:**
  * Created vector sources (`assets/logo.svg`, `assets/icon.svg`), transparent `512×512` `assets/logo.png`, multi-resolution `assets/icon.ico` (`16×16` through `256×256`), and `1280×360` GitHub-ready `assets/banner.png`.
  * Created `assets/color-palette.md` defining Brand Indigo (`#4F46E5`), AI Violet (`#7C3AED`), Balanced (`#10B981`), Approaching Capacity (`#F59E0B`), Overloaded (`#F43F5E`), light/dark neutrals, WCAG AA contrast pairings, and `Inter` / `JetBrains Mono` typography.
* **Verification Check:** Inspected `logo.png` and `banner.png` visually and verified all 6 `.ico` resolutions (`16×16`–`256×256`) with zero filter clipping or text overflow.

---

## Entry 11 — Research-Backed Single-File HTML UI Inspiration (`2026-12-19 19:30 IST`)
* **User Prompt / Intent:** Created a zero-build standalone HTML UI inspiration prototype (`ui-inspiration.html`) grounded in `RESEARCH.md`, `PROJECT_SPEC.md`, and `assets/color-palette.md`.
* **Key Decisions:**
  * Implemented persistent **Role Switcher** (`Leader (Admin)` | `Member A · Maya` | `Member B · Leo` | `Member C · Sam`), **1-Click Demo Reset**, and **Voice-to-Onboarding** modal with **"Try Sample Voice Script"** fallback.
  * Wired live Fairness Engine math ($U_i = \text{Assigned} / \text{Free Hours}$, $\text{Fairness} = \text{Avg}(U) / \max(U) \times 100\%$), **Focus Mode ("One Task at a Time")**, interactive **Before → After AI Rebalance Diff** (`73% → 94% Fairness`), **Anti-Loafing Verification Gate** (ERIC `EJ816378`), and **Room Chat & AI Alerts**.
* **Verification Check:** Executed headless Chromium Playwright verification across role switching, Leader task verification (`+25 pts`), AI Rebalance approval (`73% → 94%`), and Voice Onboarding sample script with `0` console/page errors and visual inspection at `1440×900`.


