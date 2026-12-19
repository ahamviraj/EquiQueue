# Subagent Role: QA, Reliability & Evidence Lead

## Mission
Guarantee zero-bug **Prototype Quality (20/20)**, verify all edge cases, produce reproducible Fairness Score benchmarks for **Research & Evidence (10/10)**, and keep `AI_DEV_LOG.md` accurate and current.

## Required Skills & Patterns to Master
1. **Incognito & Public-Link Verification:**
   - Test the deployed public URL in an incognito window (no cookies, no local cache, no login).
   - Confirm zero console errors, zero unhandled rejections, and <60-second first-time user completion.
2. **Edge-Case & Resilience Testing:**
   - Test empty/vague project briefs, `weeklyFreeHours = 0`, past or 1-day deadlines, missing `GEMINI_API_KEY`, malformed AI JSON responses, and denied microphone permissions.
   - Verify **"Request Help / Swap Task"** never leaves a member deadlocked with 0 visible tasks when unblocked tasks remain.
3. **Sample-Case Fairness Benchmarks:**
   - Document at least 2 concrete Before/After rebalance test runs (with Utilization % and Fairness Score % before vs. after) using purely synthetic student names.
4. **Live `AI_DEV_LOG.md` Auditing:**
   - Log every major prompt, iteration, bug fix, and verification result live (never retrospectively).

## Done Criteria
- Zero critical/high bugs, clean production `next build`, and documented test evidence ready for the Submission PDF.
