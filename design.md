Short answer: **it aligns** with the production + functional blueprints. You nailed the core story (web‑first, “Deal Profile → Next steps,” Green Guarantee, privacy).

I’d only make a **tight set of surgical edits** so the design doc mirrors the exact behavior of your architecture (Railway + Supabase, DocAI/DLP, OpenAI on redacted excerpts, credits, retention, etc.). Below is a **cleaned version** with those tweaks baked in. You can paste this straight into your design brief.

---

# Lumdeal — Visual & UX Design Guide (Aligned to Prod/Func Specs)

## 1) Brand Style — “Calm Clarity”

**Pillars:** clarity, protection, fairness, humility, modern.
**Vibe:** bright, editorial, human. No gavels/scales. Show *documents with highlights*.

**Color**

* Ink (text): `#0E1116`
* Paper (bg): `#F8FAFC`
* Card: `#FFFFFF` + border `#E6E9EF`
* Primary (Lumen gradient, sparing): `linear-gradient(90deg, #4CC9F0 0%, #34D399 100%)`
* Status (AA contrast): Red `#DC2626`, Amber `#F59E0B`, Green `#16A34A` *(use dots/badges, not big fills)*

**Type**

* Headlines: **Newsreader** 600
* UI/body: **Inter** 400/600
* Sizes (8‑pt grid): H1 40/48, H2 28/36, H3 20/28, Body 16/24, Small 14/20
* Line length: 60–72 chars

**Components & Tokens**

* Radius 12px; light shadow `0 4px 16px rgba(14,17,22,0.06)`
* Icons: Feather/Phosphor (thin)
* Spacing: 8 / 12 / 16 / 24 / 32 / 48 / 64
* Buttons: Primary = solid with subtle gradient; Secondary = outline w/ gradient text

**Motion**

* Gentle “scan highlight” shimmer over a doc card (3s loop).
* Collapsible FAQs; **no** parallax or autoplay audio.

**Accessibility & Trust**

* WCAG AA, visible focus rings.
* Micro‑disclaimer everywhere analysis appears: *“Educational info, not legal advice.”*
* **Green Guarantee** badge placed near upload and pricing.

---

## 2) Single‑Page Landing (one scroll)

**Sticky nav:** Logo | How it works | Pricing | Trust | FAQ | **Get started**

### 2.1 HERO

**Headline:** **Don’t sign in the dark.**
**Subhead:** Lumdeal shines light on the fine print so you understand what you’re agreeing to *before* you sign—then gives you options: propose a rider, negotiate, or talk to a lawyer.

**CTAs:**

* **Upload a contract** *(opens sign‑in / magic link modal; requires account for RLS & credits)*
* **Try a sample** *(instant, no sign‑in)*

**Trust micro‑row:**

* **No training** on your files • **Auto‑delete** after **14 days** (or sooner) • **Green Guarantee**: no charge if we find no issues

**Right visual:** One document card with three status dots:

* IP & Ownership ● **RED** (with a “What this means” bullet)
* Auto‑renew ● **AMBER**
* Payment Terms ● **GREEN**

> **Copy lock:** Add tiny “Report ready in about **90 seconds**” under the CTAs (matches the TTF metric).

### 2.2 HOW IT WORKS (3 steps)

1. **Upload** — PDF, DOCX, images; we extract text even from scans.
2. **See the deal** — Plain‑English **Deal Profile** with flags, clause excerpts (“receipts”), and confidence.
3. **Act** — One‑click **riders**, **negotiation notes**, or **talk to a lawyer**.

Small caption: *Lumdeal provides educational information, not legal advice.*

### 2.3 LIVE DEMO / SAMPLE

Tabbed card: **Summary | Risk flags | Next steps**
Show sample **RED** (IP assignment):

* *What it says* (quoted excerpt)
* *What it means* (2 bullets)
* *Confidence:* High
  Buttons: **Add IP carve‑out** • **Send a note** • **Talk to a lawyer**
  Tiny link: **Open full sample report →**

> **Note:** This sample must be a **realistic sanitized doc** and demonstrate **clause excerpts** and **confidence chips** exactly as in product.

### 2.4 FEATURES (action‑first)

* **Deal Profile in ~90s** — Summary + R/Y/G flags across money, termination, IP, exclusivity, liability, privacy, etc.
* **Next‑step engine** — Instant **riders**, **negotiation scripts** (3 tones), **lawyer routing** (public/pro‑bono directories).
* **Receipts, not vibes** — Exact clause excerpts + confidence for every flag.
* **“What’s typical?”** — Short, cautious hints by persona/jurisdiction.
* **Privacy by default** — Encrypted, **not used for training**, **auto‑delete** after 14 days (or immediately via Settings).

### 2.5 PRICING (credits + Guarantee)

**Green Guarantee™** — If your report has **no Yellow/Red**, it’s **free**.
**Credits (no subscription):**

* **Starter** — **$12** → **3** reports (never expire)
* **Builder** — **$35** → **10** reports
* **Pro** — **$99** → **35** reports
  **Free tier:** 1 report/month, **top 3 flags**, **1 rider**
  **Founder Pass (limited):** **$149** one‑time → **2 years unlimited**

CTA: **Get started — don’t sign in the dark**
Footnote: *We don’t take referral fees from lawyers. Ever.*

> **UI detail:** When a completed report is **all green**, show a **success state**: confetti tick + “Green: no issues found — you weren’t charged.”

### 2.6 TRUST & PRIVACY

**We protect your documents and your decisions.**

* **No training** on your files
* **Delete** after **14 days** (or immediately)
* Clause **excerpts** shown for every flag
* **Educational info, not legal advice**
* **No fee‑splits** with lawyers
  Link: **Read our Trust & Safety page →**

> **Region note:** Add “Processing in **Canada (Montréal)** where possible” to reflect DocAI/DLP region setting.

### 2.7 WHO IT’S FOR (personas)

* **Employees & Contractors** — IP assignment, non‑compete/solicit, arbitration, auto‑renew
* **Actors & Creatives** — agency/manager agreements, usage rights, commission tails
* **Freelancers** — payment terms, kill fees, portfolio rights
  Mini‑CTA: **View a sample for me →** *(pre‑filters sample by persona)*

### 2.8 FAQ (crisp)

* Does Lumdeal replace a lawyer? **No**—we give plain‑English analysis and options; we help you talk to a lawyer when needed.
* Will my contract be private? **Yes**—encrypted, not used for training, auto‑deleted.
* What if Lumdeal finds nothing? **You don’t pay** (Green Guarantee).
* Which files can I upload? **PDF, DOCX, images** (we OCR scans).
* Which regions? **Canada & US** to start.
* Can I export? **Yes**—PDF or share link (short‑lived).

### 2.9 FOOTER

Tagline: *See your deal clearly before you sign.*
Links: Pricing • Trust & Safety • Legal/Disclaimers • Contact
Region selector (Canada/US) • Social (optional)

---

## 3) App UX Guidance (ties to system behavior)

**Global layout:** 2‑column

* **Left rail:** taxonomy with **R/Y/G** dots
* **Main pane:** current section content

**Report (Deal Profile) header:** doc name • persona • region • **Deal Score** • **Export PDF** • **Share**

* If **all green**: show **Green Guarantee: no charge** pill.
* If any **LOW** confidence flags: show banner: *“Some findings are low confidence; consider talking to a lawyer.”*

**Section layout:**

* Status pill (**RED/AMBER/GREEN**) + **Confidence** chip (High/Med/Low)
* **What it says** (highlighted excerpt)
* **What it means for you** (≤3 bullets)
* **What’s typical** (short hint)
* **Actions**: **Add Rider** (primary) • **Negotiate** • **Talk to a lawyer**

**Processing state:**

* Progress meter + 3 trust bullets cycling:

  1. *“We’re extracting text (OCR)”*
  2. *“We’re masking personal details”*
  3. *“We’re analyzing key clauses”*
* Target TTF (time‑to‑first‑flag) copy: *“First findings in ~90 seconds.”*

**Rider Composer:**

* Left: editable rider text; Right: 1‑line explainer “Why this is reasonable”
* Buttons: **Copy**, **Download .docx**

**Negotiation Composer:**

* Toggle tone: **Friendly / Firm / Last‑ask**
* Auto‑insert clause quote + ask + rationale • **Copy**

**Lawyer Directory:**

* Jurisdiction‑aware cards (public directories & pro‑bono)
* “What to ask” checklist (5 bullets)

**Export & Share:**

* **PDF** renders a print layout of the report; **redaction toggle** for names/IDs.
* **Share link**: short‑TTL token (e.g., 72h), revocable; watermark “Shared via Lumdeal.”

**Settings → Privacy:**

* **Delete immediately after analysis** (toggle)
* **Auto‑delete after** [ slider: 0 / 7 / **14** / 30 days ] (default = 14)
* Analytics opt‑in (off by default)

---

## 4) Microcopy (paste‑ready)

* **Primary CTA:** *Get started — don’t sign in the dark*
* **Empty state:** *Upload a contract to see a Deal Profile in under two minutes.*
* **Confidence tooltip:** *High = strong pattern match. Always review before signing.*
* **Green badge:** *Green Guarantee: no issues found, no charge.*
* **Disclaimer:** *Lumdeal provides educational information, not legal advice.*

---

## 5) Visual Do/Don’t (unchanged, plus two adds)

**Do**

* Show **realistic** clause text with a clean yellow highlight.
* Keep “one idea per section,” generous whitespace.
* Show **confidence chips** and **receipts** (excerpts) up front.

**Don’t**

* Don’t bury **Next steps** below the fold.
* Don’t color entire sections red; use dots/badges.
* Don’t auto‑play video or noisy animations.

**New “Do”**

* Add a **success state** for Green Guarantee (positive reinforcement).
* Surface **retention** control in Settings and a “Delete now” link on the report.

---

## 6) Updated one‑screen wireframe (ASCII)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ LUMDEAL        How it works  Pricing  Trust  FAQ              Get started │
├───────────────────────────────────────────────────────────────────────────┤
│ Don’t sign in the dark.                                                   │
│ Lumdeal shines light on the fine print…                                   │
│ [ Upload a contract ] (sign in)   [ Try a sample ]                        │
│ • No training on files  • Auto-delete (14 days)  • Green Guarantee        │
│                           ┌───────────── Document (sample) ────────────┐  │
│                           │ • IP & Ownership   ● RED   – Why           │  │
│                           │ • Auto-renew       ● AMBER – Why           │  │
│                           │ • Payment Terms    ● GREEN – Why           │  │
│                           └────────────────────────────────────────────┘  │
├───────────────────────────────────────────────────────────────────────────┤
│ How it works: Upload → See the deal → Act (rider / negotiate / lawyer)    │
├───────────────────────────────────────────────────────────────────────────┤
│ Live sample: [Summary] [Risk flags] [Next steps]                           │
│ IP Assignment – RED | What it says… | What it means…  [Add IP rider]      │
├───────────────────────────────────────────────────────────────────────────┤
│ Features: Deal Profile • Next-step engine • Receipts • “What’s typical?”  │
├───────────────────────────────────────────────────────────────────────────┤
│ Pricing (Green Guarantee): Starter $12/3 • Builder $35/10 • Pro $99/35    │
│ Free: 1 report/mo (top 3 flags). Founder Pass $149 → 2 yrs unlimited.     │
│ [ Get started — don’t sign in the dark ]                                   │
├───────────────────────────────────────────────────────────────────────────┤
│ Trust & Privacy: No training • Auto-delete • Clause excerpts • No fee-split│
│ Processing in Canada (Montréal) where possible                              │
├───────────────────────────────────────────────────────────────────────────┤
│ Who it’s for: Employees/Contractors • Actors/Creatives • Freelancers       │
├───────────────────────────────────────────────────────────────────────────┤
│ FAQ • Footer links • Region selector                                       │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## Why these edits matter (and match your stack)

* **Sign‑in on Upload** mirrors **Supabase Auth + RLS** (credits & ownership are per‑user).
* **TTF “~90s”** sets a concrete expectation that matches pipeline SLO.
* **Green Guarantee success UI** reflects the **credit logic** (no decrement if all green).
* **Clause excerpts + confidence** are the transparency core of your **OpenAI‑on‑excerpts** approach.
* **Retention controls** reflect the **deletion jobs** and default 14‑day window.
* **Region note** mirrors **DocAI/DLP Montréal** processing.
* **Share link TTL/watermark** matches the **short‑lived token** behavior.

If you implement the landing and app screens with this doc, you’ll be pixel‑aligned with the functional spec and the production blueprint—no surprises for engineering, and no trust gaps for users.
