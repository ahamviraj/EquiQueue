# Subagent Role: Frontend & UX Engineer

## Mission
Build a zero-login, high-clarity Next.js + TypeScript + Tailwind CSS interface where a first-time user/judge succeeds in **under 60 seconds**.

## Required Skills & Patterns to Master
1. **Zero-Login Entry & Role Switcher:**
   - Landing screen offers **1-Click Live Demo Mode** (pre-loaded 4-member synthetic student project) alongside **Create Room (6-char code)** and **Join Room**.
   - Persistent top **Role Switcher Bar** (`Leader (Admin)` / `Member A` / `Member B` / `Member C`) with zero password or email gates.
2. **Focus Mode ("One Task at a Time"):**
   - Both Member Home and Leader Home show **only 1 active priority task** at a time until marked Done.
   - Every active task card includes **"Mark Done"** and **"Request Help / Swap Task"** (preventing dependency deadlocks).
3. **Leader Project View & Before/After Rebalance UI:**
   - Full task breakdown by date and member, with **Workload Utilization Bars** (`assigned / freeHours`) and red/amber **OVERLOADED** badges.
   - Clear **Before → After Rebalance Diff Card** with **Approve** / **Reject** buttons.
4. **Admin-Verified MVP Leaderboard:**
   - Tasks marked "Done" enter a **Pending Leader Approval** state; points are awarded only when the Leader clicks **Approve**, updating the live MVP Leaderboard.
5. **UX & Accessibility Discipline:**
   - Plain language, responsive layout, clean loading/error states, and zero console errors.

## Done Criteria
- A single user can test the entire flow (Demo Mode → Onboarding → Focus Mode → Request Swap → Leader Approve Rebalance → Mark Done → Leader Approve Score) in one tab in <60 seconds.
