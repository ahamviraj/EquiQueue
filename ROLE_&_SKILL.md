# Roles & Skills Blueprint — EquiQueue (MG4)
**Subtitle:** *AI Workload Balancer & Focus Coach for Student Teams*  
**Perspective:** Expert Tech Project Manager  
**Inputs:** `PROJECT_SPEC.md` + `RESEARCH.md`  
**Goal:** Maximize 48-hour delivery velocity, eliminate integration bottlenecks, and protect the top 3 ATLAS 2026 tie-breaker criteria (*Use of AI*, *Prototype Quality*, *Innovation*).

---

## 1. Execution Roles & Ownership Matrix

### Role 1: Product & AI Systems Architect
* **Primary Ownership:** Core AI decision engine, prompt contracts, fairness math, and deterministic fallbacks.
* **Key Deliverables:**
  * Structured Gemini API routes (`/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance`) using `responseMimeType: "application/json"`.
  * Strict runtime JSON validation + **deterministic algorithmic fallback** (greedy bin-packing by `Utilization = Assigned Hours / Weekly Free Hours`) so the app never crashes if an API key is missing or rate-limited.
  * Mathematical **Fairness Score (`Avg(U) / Max(U) * 100%`)** and **Overload Flag (`U > 1.0`)** engine.
  * **Before → After Rebalance Diff** generator (reassigns *only* remaining uncompleted/unassigned tasks).
* **Required Skills:**
  * Prompt engineering & JSON Schema design (Gemini `gemini-2.5-flash`).
  * Constraint-based scheduling / load-balancing heuristics.
  * Server-side API route security (keeping keys out of client bundles).
  * Defensive TypeScript validation (Zod or strict type guards).

---

### Role 2: Frontend & UX Engineer
* **Primary Ownership:** Zero-login public interface, <1-minute first-time user flow, and visual clarity.
* **Key Deliverables:**
  * **1-Click Live Demo Mode** + **Role Switcher Bar** (`Leader` / `Member A / B / C`) with zero auth walls.
  * **Focus Mode ("One Task at a Time")** card for Members & Leader Home, including **"Request Help / Swap Task"** button.
  * **Leader Project View** (all tasks, timeline dates, member utilization bars, overload alerts, Approve/Reject rebalance diff card).
  * **Admin-Verified MVP Leaderboard** (points awarded only after Leader approves a "Done" task).
* **Required Skills:**
  * **Next.js (App Router / React) + TypeScript + Tailwind CSS**.
  * State-driven UI architecture (clean separation of Leader vs. Member views).
  * Data visualization (workload utilization bars, Fairness Score indicator, Before/After diff cards).
  * Responsive, high-contrast, low-clutter UX (first-time user succeeds within 60 seconds).

---

### Role 3: Voice & Real-Time State Specialist
* **Primary Ownership:** Voice-to-Onboarding pipeline, 6-char room sync, and room chat.
* **Key Deliverables:**
  * **Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)** integration with live transcript preview.
  * **Mic-less Reliability Fallbacks:** Full manual form editing + **"Try Sample Voice Script"** button for judges/browsers without microphone access.
  * **6-Character Alphanumeric Room Sync:** `localStorage` + `BroadcastChannel` (cross-tab instant sync) + clean synthetic room presets.
  * **Room Chat Panel:** Team discussion + inline AI blocker alerts and rebalance notifications.
* **Required Skills:**
  * Browser Web Speech API & graceful feature-detection (`typeof window !== 'undefined'`).
  * Client-side state persistence, `BroadcastChannel` / cross-tab synchronization.
  * Event-driven notification design (surfacing blockers without spamming users).

---

### Role 4: QA, Reliability & Evidence Lead
* **Primary Ownership:** Zero-bug Prototype Quality, edge-case resilience, and live documentation.
* **Key Deliverables:**
  * **Incognito Public URL Audit:** Verify zero-login access, zero console errors, and <60s end-to-end completion.
  * **Edge-Case Test Suite:** Empty briefs, 0 free hours, extreme deadlines, missing mic permission, malformed AI JSON, and task-swap deadlock prevention.
  * **Sample-Case Fairness Benchmarks:** Documented Before/After rebalance test runs for the *Research & Evidence* rubric criterion.
  * **Live `AI_DEV_LOG.md` Maintenance:** Continuous logging of prompts, iterations, checks, and fixes.
* **Required Skills:**
  * End-to-end exploratory & edge-case testing.
  * Error-boundary and fallback verification.
  * Technical documentation & reproducible test reporting.

---

### Role 5: Pitch & Submission Producer
* **Primary Ownership:** Final Round 1 submission package (PDF + 60–90s Pitch Video) and blind-review compliance.
* **Key Deliverables:**
  * **60–90 Second Pitch Video:** Crisp, clearly narrated script (optimized for Round 1 AI video transcript scoring) covering *Problem → Voice Onboarding → Overload & Before/After Rebalance Demo → Impact*.
  * **Submission PDF:** Problem understanding (with `ERIC EJ816378` & `KPI Tree` citations), solution architecture, public prototype link, and testing evidence.
  * **Blind-Review Audit:** Verify zero names, schools, or cities appear in the PDF, video, or prototype UI.
* **Required Skills:**
  * Concise product storytelling & script timing (strictly 60–90s).
  * Screen-capture demo choreography (showing live working features with zero dead air).
  * Rubric-aligned technical writing.

---

## 2. Productivity Multiplier Rules (How These Roles Work Together)
1. **Contract-First Parallelism:** Define shared TypeScript interfaces (`TeamMember`, `TaskItem`, `RoomState`, `RebalanceProposal`) *first* so AI routes and UI components never block each other.
2. **Deterministic Fallback First, AI Second:** Build the UI against clean TypeScript mock/algorithmic engines first, then wire Gemini structured JSON on top—guaranteeing a working prototype at every hour of the sprint.
3. **One-Tab Judge Test:** Every feature must be testable by a single person in one browser tab via the **Role Switcher** and **"Try Sample Voice Script"** button.
4. **Strict Timeboxing:** Cut any feature that does not directly raise one of the 7 rubric scores (no OAuth, no external calendar/Slack integrations, no audio/video calling).
