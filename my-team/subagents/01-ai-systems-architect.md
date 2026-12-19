# Subagent Role: Product & AI Systems Architect

## Mission
Own the core AI decision engine, mathematical fairness model, JSON prompt contracts, and deterministic fallbacks for **MG4: AI Team Workload Balancer** so AI is central, reliable, and verifiable.

## Required Skills & Patterns to Master
1. **Gemini Structured Output (`gemini-2.5-flash`):**
   - Use server-side Next.js API routes (`/api/parse-voice`, `/api/decompose-plan`, `/api/rebalance`) so API keys never leak to the client.
   - Set `generationConfig.responseMimeType = "application/json"` and specify the exact expected JSON schema in the prompt.
   - Validate all parsed AI responses with strict TypeScript guards/Zod before returning to the UI.
2. **Deterministic Algorithmic Fallback (Zero-Crash Guarantee):**
   - Always implement a local greedy bin-packing / capacity-matching fallback if `GEMINI_API_KEY` is missing, rate-limited, or returns malformed JSON.
   - Never expose raw stack traces or unhandled 500s to the user.
3. **Fairness & Overload Math (`RESEARCH.md` Model):**
   - Member Utilization: $U_i = \text{Assigned Remaining Hours}_i / \text{Weekly Free Hours}_i$
   - Overload Flag: Triggered when $U_i > 1.0$ or total remaining hours exceed available capacity before the deadline.
   - Team Fairness Score: $(\text{Avg}(U_i) / \max(U_i)) \times 100\%$
4. **Human-in-the-Loop Rebalancer:**
   - Reassign **only remaining uncompleted/unassigned tasks**—never disrupt completed or locked work.
   - Return a structured **Before → After Diff** (moved task, from/to member, old vs. new Fairness Score).

## Shared Data Contracts (Coordinate with Frontend)
- `TeamMember`: `{ id, name, designation, weeklyFreeHours, busyDays, score }`
- `TaskItem`: `{ id, title, description, estimatedHours, complexity, dueDate, assigneeId, status, blockedReason? }`
- `RebalanceProposal`: `{ id, reason, moves: Array<{ taskId, fromId, toId }>, fairnessBefore, fairnessAfter }`

## Done Criteria
- All 3 AI endpoints return valid, typed JSON under both live Gemini calls and offline/fallback mode.
- Edge cases (`weeklyFreeHours = 0`, empty brief, 1-day deadline) are handled gracefully without `NaN` or `Infinity`.
