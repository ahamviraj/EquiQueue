# EquiTask

**AI Workload Balancer & Focus Coach for Student Teams**

> **ATLAS Hackathon 2026: Prompt to Product**  
> **Topic:** `MG4` — Management (*Team Workload Balancer*)

---

## Why EquiTask?

Student project teams (Grades 11–12) rarely miss deadlines from laziness—they miss them because of **coordination math**:

* **Equal count ≠ equal effort:** Splitting tasks by item count ignores complexity, skill fit, and actual hours required.
* **Hidden schedule collisions:** Static task lists ignore each student's changing weekly free hours, tuition, and exam dates.
* **Vague project briefs:** Teams struggle to turn a short prompt into concrete, dependency-aware subtasks.
* **Silent overload spirals:** When one member gets stuck, they stay quiet until the final 24 hours—forcing teammates to absorb the rush.

Passive Kanban boards (Trello, Notion, Jira) assume someone already knows how to decompose work, estimate hours, and manually rebalance. **EquiTask** uses AI as the central planning and rebalancing engine.

---

## Core Features

1. **Zero-Login Access & 1-Click Live Demo**
   * Opens immediately with a **1-Click Live Demo Room** and **Role Switcher** (`Leader` ↔ `Member A/B/C`) so first-time users can test the full workflow in under 60 seconds.
   * Supports **6-character alphanumeric room codes** (e.g., `AT9X2K`) for lightweight team sync.
2. **AI Voice-to-Onboarding (with Fallbacks)**
   * Speak your project brief, deadline, team designations, and weekly free hours aloud; AI parses the speech and auto-fills the onboarding form.
   * Includes full manual form input and a **"Try Sample Voice Script"** button for environments without microphone access.
3. **AI Task Decomposition & Fairness Engine**
   * Breaks briefs into effort-weighted subtasks matched to skills and **Weekly Free Hours**.
   * Computes per-member utilization ($U_i = \text{Assigned Hours}_i / \text{Free Hours}_i$), **Overload Flags**, and a live **Fairness Score (%)**.
4. **Focus Mode ("One Task at a Time") vs. Project View**
   * **Focus Mode:** Surfaces only the single highest-priority active task per member to prevent overwhelm.
   * **Leader Project View:** Full overview of timelines, member utilization bars, overload alerts, and task statuses.
5. **Blocker Flow & Before/After AI Rebalancer**
   * Every active task card includes a **"Request Help / Swap Task"** button.
   * AI proposes a **Before → After Rebalance Diff** across remaining uncompleted tasks, which the Leader can **Approve** or **Reject** in one click.
6. **Room Chat & Admin-Verified MVP Leaderboard**
   * Built-in room chat surfaces AI blocker alerts and rebalance updates inline.
   * Points/scores are awarded **only after Leader verification**, driving a fair MVP Leaderboard.

---

## Planned Tech Stack

* **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
* **AI Engine:** Server-side Gemini 2.5 Flash (`responseMimeType: "application/json"`) paired with deterministic algorithmic fallbacks
* **Voice Input:** Browser Web Speech API with text & sample-script fallbacks
* **Sync:** Lightweight 6-character room state (`localStorage` + `BroadcastChannel`)

---

## Repository Documents

* [PROJECT_SPEC.md](./PROJECT_SPEC.md) — Problem statement, core flows, 48-hour scope guardrails, and rubric mapping
* [RESEARCH.md](./RESEARCH.md) — Academic evidence, competitor gap analysis, and fairness math model
* [PLAN.md](./PLAN.md) — Timed 4-sprint execution roadmap and verification gates
* [ROLE_&_SKILL.md](./ROLE_&_SKILL.md) — Execution roles, skills, and engineering rules
* [AI_DEV_LOG.md](./AI_DEV_LOG.md) — Live log of prompts, decisions, iterations, and verification checks

---

## Status

Initial planning, research, and repository setup complete. Implementation begins in **Sprint 1: Foundation & Fairness Math**.
