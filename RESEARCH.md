# Research & Evidence — EquiQueue (MG4)
**Subtitle:** *AI Workload Balancer & Focus Coach for Student Teams*  
**Topic:** `MG4` — Management (*Team Workload Balancer*)  
**Purpose:** Documented real-world problems, academic & industry evidence, competitor/similar-project gap analysis, mathematical fairness modeling, and technical requirements gathered via Firecrawl web research.

---

## 1. Documented Problems Faced by Real Students & Teams

### 1.1 Academic Research on Student Group Projects & Social Loafing
* **Scope & Group Size Drive Free-Riding:** Aggarwal & O'Brien (2008), *"Social Loafing on Group Projects: Structural Antecedents and Effect on Student Satisfaction"* (*Journal of Marketing Education*, v30 n3, pp. 255–264; [ERIC EJ816378](https://eric.ed.gov/?id=EJ816378)) found that the incidence of social loafing **increases with project scope and group size**, directly reducing student satisfaction with teammates' contributions and perceived fairness of project grades.
  * **Key Finding Validating Our Design:** Having **multiple interim evaluations/checkpoints** during the course of a project significantly reduces social loafing (validates our **Leader-approved task verification gate** and **Progress Monitor Window**).
* **Structural Antecedents & Student Dissatisfaction:**
  * Perron (2011), *"Reducing Social Loafing in Group-Based Projects"* (*College Teaching*; [ERIC EJ948969](https://eric.ed.gov/?id=EJ948969)), documents social loafing as a persistent, widespread failure mode in student group assignments requiring explicit task-setup guardrails.
  * McQuade et al. (2020), *"Students' strategies for managing social loafers in PBL"* ([Enlighten / Univ. of Glasgow](https://eprints.gla.ac.uk/213475/7/213475.pdf)), confirms that unequal participation is a primary contributor to student dissatisfaction in project-based learning.
  * *Higher Education, Skills and Work-Based Learning* ([Emerald](https://www.emerald.com/heswbl/article-split/12/6/1122/79302/Not-another-team-assignment-Student-perceptions)) identifies **free-rider experiences** and **lack of transparent evaluation** as the two leading predictors of student teamwork dissatisfaction.
  * *SciTePress (2018)*, *"Group-work Evaluation Strategy to Reduce Free-rider Behavior on Project-based Learning"* ([PDF](https://www.scitepress.org/Papers/2018/94927/94927.pdf)), highlights the need for individual-level accountability within shared project deliverables.

### 1.2 Industry & Operations Evidence on Workload Imbalance & Burnout
* **Aggregate Totals Hide Individual Overload:** According to [KPI Tree — Team Workload Distribution](https://kpitree.co/glossary/operations-metrics/team-workload-distribution), a team can appear healthy at the aggregate level while one or two members are quietly overloaded and others sit underused—creating **burnout, bottlenecks, and single points of failure** well before deadlines visibly slip.
* **Raw Item Count ≠ Real Effort:** KPI Tree explicitly warns that *raw task counts hide large differences in effort*; work must be weighted by **complexity or estimated hours** and evaluated against each member's **availability variance** and **skill concentration**.
* **Unrealistic Deadlines & Burnout:**
  * [Moody at Work](https://moodyatwork.com/ar/the-hidden-crisis-at-work-why-unrealistic-deadlines-are-breaking-your-team/) notes that project management tools track deadlines, *but fail to show whether those deadlines are realistic* relative to team capacity.
  * [LinkedIn Project Management Insights](https://www.linkedin.com/top-content/project-management/lessons-learned-in-project-management/understanding-team-burnout-through-project-management/) highlights that burnout spikes when contributors carry accountability without clear visibility or authority to rebalance work.

---

## 2. Similar Projects & Tools — Gap Analysis

| Existing Tool / Category | What It Does Well | Why It Fails Student Teams (Our Opportunity) |
| :--- | :--- | :--- |
| **Trello / Notion / GitHub Projects** | Flexible Kanban boards & task lists | **Passive:** Expects students to already know how to decompose a vague brief, estimate hours, and manually reassign when someone is stuck or has exams. |
| **monday AI Workspace / Wrike / Epicflow** ([DPM 2026 Review](https://thedigitalprojectmanager.com/tools/best-ai-capacity-planning-software/)) | Enterprise AI capacity planning, color-coded workload views, skill-based matching | **Enterprise overhead:** Requires org setup, paid seats, logins, and complex onboarding—unusable for a 2-to-4-student school project or 48-hour hackathon. |
| **Taskade AI Workload Agent** ([Taskade](https://www.taskade.com/agents/human-resources/workload-balancing)) | AI agent workflows for task lists | **No Focus Mode or Admin-gated MVP scoring:** Exposes full backlogs (causing student overwhelm) and lacks capacity-aware Before/After rebalance diffs. |
| **Planisware / Enterprise PPM** ([Planisware](https://planisware.com/ai-work-management-bottlenecks)) | Detects capacity threshold bottlenecks | Built for corporate portfolios, not fast student voice-to-plan onboarding. |

### How Our `MG4` Design Beats Existing Options
1. **Zero-Login, 60-Second Onboarding:** Voice-to-Onboarding (with text + sample-script fallbacks) turns a spoken project idea + team availability into a balanced schedule in seconds.
2. **Capacity-Weighted Fairness Math:** Uses **Weekly Free Hours** + **Complexity/Hour Estimates** rather than naive task counts.
3. **Focus Mode ("One Task at a Time"):** Eliminates backlog overwhelm while preventing deadlocks via **"Request Help / Swap Task"**.
4. **Human-in-the-Loop Before/After Rebalancer:** Reassigns *only remaining uncompleted tasks* with a transparent Fairness Score diff for Leader approval.
5. **Admin-Gated MVP Scoring:** Directly counters the academic "social loafing" problem documented in ERIC `EJ816378` by tying score rewards to Leader-verified task completion.

---

## 3. Mathematical Model for Fairness & Overload Detection
Adapted from [KPI Tree's Workload Balance Index](https://kpitree.co/glossary/operations-metrics/team-workload-distribution) and weighted by each student's **Weekly Free Hours**:

1. **Member Utilization ($U_i$):**
   $$U_i = \frac{\text{Assigned Remaining Hours}_i}{\text{Weekly Free Hours}_i}$$
2. **Overload Flag:** Triggered when $U_i > 1.0$ (assigned hours exceed available hours) or when total remaining hours exceed remaining days $\times$ team daily capacity.
3. **Team Fairness Score ($0\text{–}100\%$):**
   $$\text{Fairness Score} = \left(\frac{\text{Average } U_i}{\max(U_i)}\right) \times 100\%$$
   * $100\%$ = perfectly proportional load relative to each student's available hours.
   * $< 70\%$ = sharply uneven distribution (triggers AI Rebalance recommendation).

---

## 4. Tech Stack & Implementation Skills Needed

| Layer | Technology / API | Key Implementation Notes & Fallbacks (from Docs) |
| :--- | :--- | :--- |
| **Frontend & Hosting** | **Next.js (React + TypeScript) + Tailwind CSS** on **Vercel / Netlify** | Zero-login public SPA/App Router experience; API Routes (`pages/api` or `app/api`) keep AI API keys hidden server-side ([Next.js API Routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes)). |
| **AI Structured Engine** | **Google Gemini API (`gemini-2.5-flash`)** | Use `generationConfig.responseMimeType: "application/json"` with strict JSON schema validation on the server ([Gemini Structured Output](https://aistudio.google.com/docs/structured-output), [Apigo Example](https://docs.apigo.ai/en/api-reference/examples/structured-output-gemini)). Always include deterministic algorithmic fallback if API key is missing or rate-limited. |
| **Voice-to-Onboarding** | **Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)** | Zero-cost client-side speech-to-text; **must** pair with manual text input + **"Try Sample Voice Script"** button for browsers without mic permissions. |
| **Room Sync & State** | **6-char Room Code + `localStorage` / `BroadcastChannel` (optional Supabase sync)** | Ensures instant zero-latency Demo Mode and multi-tab role switching without mandatory login walls. |
| **UI Feedback & Charts** | **Custom Tailwind Progress Bars / SVG Charts** | Visualizes Utilization ($U_i$), Overload Flags, and Before/After Fairness Score diffs cleanly in <1 minute. |

---

## 5. Cited Sources
1. Aggarwal, P., & O'Brien, C. L. (2008). *Social Loafing on Group Projects: Structural Antecedents and Effect on Student Satisfaction*. Journal of Marketing Education. https://eric.ed.gov/?id=EJ816378
2. Perron, B. E. (2011). *Reducing Social Loafing in Group-Based Projects*. College Teaching. https://eric.ed.gov/?id=EJ948969
3. McQuade, R., et al. (2020). *Students' strategies for managing social loafers in PBL*. University of Glasgow. https://eprints.gla.ac.uk/213475/7/213475.pdf
4. Emerald Insight. *Not another team assignment! Student perceptions towards teamwork*. https://www.emerald.com/heswbl/article-split/12/6/1122/79302/Not-another-team-assignment-Student-perceptions
5. KPI Tree. *Team Workload Distribution: Definition & Balance Index*. https://kpitree.co/glossary/operations-metrics/team-workload-distribution
6. Digital Project Manager (2026). *10 Best AI Capacity Planning Software Reviewed*. https://thedigitalprojectmanager.com/tools/best-ai-capacity-planning-software/
7. Google AI Studio. *Structured Outputs — Gemini API*. https://aistudio.google.com/docs/structured-output
8. Next.js Docs. *API Routes & Server-Side Validation*. https://nextjs.org/docs/pages/building-your-application/routing/api-routes

---

## 6. Community & Forum Pain Points (Reddit & Hacker News, `2026-12-21`)
* **80/20 Group Project Carry (`r/ASU`):** Students report carrying ~80% of 4-person group projects with no neutral proof of effort → motivates our **Neutral Contribution Receipt**.
* **Top-Performer Burnout & Uneven Skills (`r/managers`, `r/projectmanagement`):** Reliable members absorb spillover until burnout → motivates our **"What-If Member Unavailable?" Simulator** and **Check-In / Check-Out Presence**.
* **Paywalled Capacity Tools (`r/productivity`):** Students cannot afford paid workload tiers → motivates our **Free for Students (Student ID)** policy.
* **AI Intensifying Work (`Hacker News` `item?id=46955703`):** AI tools often increase output quotas instead of protecting capacity → motivates our **Scope-Shield** guardrail.
