# EquiTask — Brand Identity & Color Palette

> **ATLAS Hackathon 2026: Prompt to Product** · Topic `MG4` — Management (*Team Workload Balancer*)

---

## 1. Title, Tagline & Pitch Copy

- **Primary Title:** `EquiTask`
- **Tagline:** *AI Workload Balancer & Focus Coach for Student Teams*
- **Alt Pitch Tagline:** *Fairer Workloads. Zero Overload. One Task at a Time.*
- **1-Line Description (README / Deck):**  
  *EquiTask decomposes student team projects into effort-weighted subtasks matched to weekly free hours, surfaces one priority task at a time in Focus Mode, and resolves overload in one click with an AI Before → After Rebalance Engine.*

---

## 2. Brand & Semantic Color Palette

EquiTask uses a high-trust, distraction-free modern SaaS palette where **color always encodes workload meaning**.

### Brand & AI Action Accents

| Token | Role | Hex | RGB | Tailwind CSS | WCAG AA Contrast Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Brand Indigo** | Primary CTA, AI Action, Active Role Pill | `#4F46E5` | `79, 70, 229` | `indigo-600` | **6.29:1** with `#FFFFFF` text (Passes AA/AAA) |
| **Brand Indigo Hover** | Primary CTA Hover / Pressed State | `#4338CA` | `67, 56, 202` | `indigo-700` | **7.86:1** with `#FFFFFF` text |
| **AI Violet** | AI Gradient Stop, Sparkle / Rebalance Accent | `#7C3AED` | `124, 58, 237` | `violet-600` | **5.70:1** with `#FFFFFF` text |
| **AI Tint Surface** | Subtle AI Suggestion Card / Pill Fill | `#EEF2FF` | `238, 242, 255` | `indigo-50` | Pair with `#3730A3` (`indigo-800`) text (**9.87:1**) |

### Semantic Workload & Fairness Tokens

| Token | Semantic Meaning | Hex | RGB | Tailwind CSS | Text / Badge Pairing (WCAG AA ≥ 4.5:1) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Balanced / Approved** | Utilization `< 80%`, Fairness `≥ 85%`, Leader Verified | `#10B981` | `16, 185, 129` | `emerald-500` | Use `#065F46` (`emerald-800`) text on `#ECFDF5` (`emerald-50`) pill; `#FFFFFF` on `#059669` (`emerald-600`) solid buttons |
| **Approaching Capacity** | Utilization `80% – 100%`, Caution Threshold | `#F59E0B` | `245, 158, 11` | `amber-500` | Use `#92400E` (`amber-800`) text on `#FFFBEB` (`amber-50`) pill (never put white text on `#F59E0B`) |
| **Overloaded / Blocker** | Utilization `> 100%`, Swap Requested, Blocker Alert | `#F43F5E` | `244, 63, 94` | `rose-500` | Use `#9F1239` (`rose-800`) text on `#FFF1F2` (`rose-50`) pill; `#FFFFFF` on `#E11D48` (`rose-600`) solid alerts (**4.70:1**) |

### Neutrals (Light Mode Primary + Dark Mode / README)

| Role | Light Mode Hex | Light Tailwind | Dark Mode / Banner Hex | Dark Tailwind |
| :--- | :--- | :--- | :--- | :--- |
| **App Background** | `#F8FAFC` | `slate-50` | `#0B1120` | `slate-950` |
| **Card / Surface** | `#FFFFFF` | `white` | `#0F172A` | `slate-900` |
| **Elevated / Sub-card** | `#F1F5F9` | `slate-100` | `#1E293B` | `slate-800` |
| **Border / Divider** | `#E2E8F0` | `slate-200` | `#334155` | `slate-700` |
| **Primary Text** | `#0F172A` | `slate-900` | `#F8FAFC` | `slate-50` |
| **Secondary Text** | `#475569` | `slate-600` | `#CBD5E1` | `slate-300` |
| **Muted / Caption** | `#64748B` | `slate-500` | `#94A3B8` | `slate-400` |

---

## 3. Typography & Asset Usage

### Recommended Font Stack
- **UI & Headings:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
  - Hero / Page Titles: `font-extrabold tracking-tight` (`-0.025em` to `-0.03em`)
  - Card Titles (Focus Mode): `font-bold text-slate-900`
  - Numeric Metrics (Hours, Fairness %, MVP Score): `tabular-nums font-semibold`
- **Monospace (Room Codes & API/Metrics):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`
  - 6-character Room Codes (e.g., `AT9X2K`): `font-mono tracking-widest uppercase`

### Brand Assets in `assets/`
- `assets/banner.png` (`1280×360`) — GitHub `README.md` hero banner (self-contained dark-slate surface, compatible with both GitHub Light and Dark themes).
- `assets/logo.png` (`512×512`, transparent RGBA) — High-resolution app & pitch-deck logo mark.
- `assets/logo.svg` & `assets/icon.svg` — Scalable vector sources.
- `assets/icon.ico` (`16×16`, `32×32`, `48×48`, `64×64`, `128×128`, `256×256`) — Multi-resolution Windows/favicon icon.

### Clear-Space & Sizing Guidelines
- Maintain a minimum clear-space of **25% of the logo width** around `logo.png` / `logo.svg`.
- Never place `logo.png` on a saturated violet/indigo background without a subtle border or drop shadow.
- Minimum display size for the full detail mark is `24×24 px`; use `icon.ico` / `icon.svg` for `16×16 px` favicons.

### README Embed Snippet

```markdown
<p align="center">
  <img src="./assets/banner.png" alt="EquiTask — AI Workload Balancer & Focus Coach for Student Teams" width="100%" />
</p>
```
