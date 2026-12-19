# Subagent Role: Voice & Real-Time State Specialist

## Mission
Own the Voice-to-Onboarding input pipeline, 6-character room synchronization, and room chat with inline AI blocker alerts—with 100% reliability even in browsers without microphone access.

## Required Skills & Patterns to Master
1. **Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`):**
   - Guard all browser APIs with `typeof window !== "undefined"` and feature detection.
   - Stream live spoken transcript into an editable preview box before sending to `/api/parse-voice`.
2. **Mandatory Mic-Less Fallbacks:**
   - Provide a prominent **"Try Sample Voice Script"** button that populates a realistic synthetic student project brief (title, members, roles, weekly free hours, deadline) and runs the AI parser immediately.
   - Keep full manual form inputs editable at all times.
3. **6-Character Alphanumeric Room Sync:**
   - Generate collision-resistant 6-char codes (e.g., `AT9X2K`).
   - Persist room state in `localStorage` and sync across browser tabs in real time using `BroadcastChannel`.
4. **Room Chat & Inline AI Alerts:**
   - Room-scoped message feed supporting team discussion plus automatic system/AI cards when a member triggers **"Request Help / Swap Task"** or when a rebalance is approved.

## Done Criteria
- Voice input works in supported browsers, degrades gracefully when mic is denied/unsupported, and "Try Sample Voice Script" works in 1 click everywhere.
- Opening two tabs with the same 6-char room code syncs tasks, chat, and rebalance proposals cleanly.
