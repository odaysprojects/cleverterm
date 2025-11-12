Below is the **“100% of the way”** blueprint for **Lumdeal** using your chosen core: **Railway + Supabase**, with **Google only for document processing (DocAI OCR + Cloud DLP)** and **OpenAI for clause reasoning**. This is a *production‑grade*, privacy‑first plan you can hand to a co‑founder, contractor, or your future SRE.

---

# Lumdeal — Production Blueprint

**Core**: Railway (runtime) + Supabase (Auth/DB/Storage)
**Doc Processing**: Google Document AI (OCR) + Google Cloud DLP (PII redaction)
**AI**: OpenAI (structured outputs) on **redacted excerpts only**

---

## 0) Non‑negotiable principles

* **Web‑first, PWA‑ready**; native wrappers later.
* **Redact before LLM**; never send whole docs.
* **Short‑lived access** everywhere (URLs, tokens, sessions).
* **Educational info, not legal advice** (UPL‑safe).
* **Default deletion** of user docs after 14 days (user can set 0‑day).
* **Idempotent jobs, retries, dead‑letter queues**.
* **Explainability**: show clause excerpts and confidence for every flag.
* **Data‑residency**: Google processing in **northamerica‑northeast1 (Montréal)**.

---

## 1) Component map (final choices)

| Layer              | Tech                                                                                  | Notes                                                                      |
| ------------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Frontend (SSR/PWA) | **Next.js (App Router)** on **Railway**                                               | Landing + app; static assets via Next; PWA manifest + SW.                  |
| API                | **Node/TS (Fastify)** on **Railway**                                                  | AuthZ via Supabase JWT; thin endpoints; heavy work delegated to workers.   |
| Workers            | **Node/TS Worker** on **Railway** + **BullMQ** + **Redis (Upstash or Railway Redis)** | Pipelines: OCR → DLP → Excerpts → LLM → Rules → Persist → Notify → Refund. |
| Auth               | **Supabase Auth**                                                                     | Magic link + OAuth; RLS enforced in DB.                                    |
| DB                 | **Supabase Postgres**                                                                 | RLS on all user‑data tables; migrations via Prisma or SQL.                 |
| Storage            | **Supabase Storage (private)**                                                        | Presigned URLs (≤5 min TTL); never public.                                 |
| OCR                | **Google Document AI (Enterprise OCR)**                                               | Location: `northamerica-northeast1`.                                       |
| PII Redaction      | **Google Cloud DLP** (text+image)                                                     | Same region; detectors tuned for CA/US.                                    |
| LLM                | **OpenAI GPT‑4‑class**                                                                | Server‑side only; JSON schema outputs; rate‑limited.                       |
| PDF Export         | **Puppeteer/Chromium** in Worker                                                      | Deterministic snapshot of report.                                          |
| Payments           | **Stripe Checkout + Webhooks**                                                        | Credit packs, Founder Pass; “Green Guarantee” logic.                       |
| Email              | **Postmark**                                                                          | Report ready, deletion, receipts.                                          |
| Anti‑abuse         | **Cloudflare Turnstile** or **hCaptcha**                                              | On upload and public forms.                                                |
| Observability      | **Sentry** + Railway logs                                                             | Trace API/Worker errors; redact PII.                                       |

---

## 2) Data model (DDL sketch + RLS)

### Tables (Postgres)

```sql
-- USERS
create table users (
  id uuid primary key,
  email text unique not null,
  created_at timestamptz default now(),
  region text,                 -- e.g., CA-BC, US-CA
  persona_defaults jsonb
);

-- DOCUMENTS
create table documents (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  storage_path text not null,  -- Supabase Storage key
  mime text not null,
  sha256 text not null,
  pages int,
  created_at timestamptz default now(),
  deleted_at timestamptz
);

-- REPORTS
create table reports (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  document_id uuid not null references documents(id) on delete cascade,
  persona text not null,             -- Employee | Contractor | Actor
  jurisdiction text not null,        -- e.g., CA-BC
  deal_score int not null,
  confidence_avg numeric(3,2),
  created_at timestamptz default now()
);

-- FLAGS
create type flag_status as enum ('RED','YELLOW','GREEN');
create table flags (
  id uuid primary key,
  report_id uuid not null references reports(id) on delete cascade,
  taxonomy text not null,            -- e.g., IP, Termination, AutoRenew
  status flag_status not null,
  confidence text not null,          -- HIGH/MED/LOW
  evidence_excerpt text not null,
  evidence_offsets jsonb,            -- {start:..., end:...}
  rationale text,                    -- plain-language "why it matters"
  norm_hint text                     -- "what's typical"
);

-- RIDERS
create table riders (
  id uuid primary key,
  report_id uuid not null references reports(id) on delete cascade,
  rider_type text not null,          -- e.g., IP_CARVEOUT
  text text not null,
  jurisdiction text
);

-- ACTIONS (click telemetry)
create table actions (
  id uuid primary key,
  report_id uuid not null references reports(id) on delete cascade,
  type text not null,                -- RIDER | NEGOTIATE | LAWYER
  payload_json jsonb,
  created_at timestamptz default now()
);

-- CREDITS LEDGER
create table credits_ledger (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  delta int not null,                -- +10 (purchase), -1 (consumed), +1 (refund)
  reason text,                       -- STARTER_PACK | REPORT_CHARGE | GREEN_REFUND
  report_id uuid,
  created_at timestamptz default now()
);

-- PAYMENTS
create table payments (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  stripe_payment_intent text not null,
  amount_cents int not null,
  pack_type text not null,           -- STARTER | BUILDER | PRO | FOUNDER_PASS
  created_at timestamptz default now()
);

-- RETENTION
create table retention_settings (
  user_id uuid primary key references users(id) on delete cascade,
  days_default int not null default 14
);

-- AUDIT
create table audit_log (
  id uuid primary key,
  user_id uuid not null,
  action text not null,              -- VIEW_REPORT, DOWNLOAD_PDF, SHARE_LINK_CREATE...
  meta_json jsonb,
  created_at timestamptz default now()
);
```

### RLS (example policies)

```sql
-- Enable RLS
alter table users enable row level security;
alter table documents enable row level security;
alter table reports enable row level security;
alter table flags enable row level security;
alter table riders enable row level security;
alter table actions enable row level security;
alter table credits_ledger enable row level security;
alter table payments enable row level security;
alter table retention_settings enable row level security;
alter table audit_log enable row level security;

-- Only owner can read/write their rows
create policy users_is_self on users
  for select using (id = auth.uid());

create policy docs_owner on documents
  for all using (user_id = auth.uid());

create policy reports_owner on reports
  for all using (user_id = auth.uid());

create policy flags_owner on flags
  for all using (report_id in (select id from reports where user_id = auth.uid()));
-- Repeat pattern for riders, actions, credits_ledger, etc.
```

> **Invariant enforcement**: DB constraint that `reports.user_id = documents.user_id` (use trigger or FK via composite view if needed). All API queries must also check `user_id = auth.uid()`.

---

## 3) Job pipeline (idempotent, retry‑safe)

**States**: `QUEUED → OCR_DONE → REDACTED → EXTRACTED → LLM_DONE → RULES_APPLIED → REPORT_READY → FAILED`

**Job key**: `process:<document_id>:<revision>`
**Idempotency**: check DB for existing terminal state before re‑processing.

**Retries**: exponential backoff; max attempts per stage (e.g., 5).
**DLQ**: failed jobs pushed to `process:dlq` with cause.

**Timeouts**:

* OCR call: 60s/page (cap pages at 80)
* DLP call: 60s per chunk
* LLM call: 15–25s per excerpt (cap total excerpts per report)

**Backpressure**: BullMQ concurrency throttled; high‑water mark pauses ingestion.

---

## 4) Clause extraction & caching

* **Segmentation**: header heuristics (“Termination”, “Intellectual Property”), regex patterns (“work‑for‑hire”, “assign”, “exclusive”, “auto renew”, “injunctive relief”…).
* **Excerpting**: 1–2 sentences **around** the matched clause; **max 900 characters**.
* **Hashing**: `clause_hash = sha256(lowercase(excerpt) + taxonomy + jurisdiction)`

  * **Cache**: `verdict_cache[clause_hash][model_version] = {status, confidence, rationale, norm_hint, suggested_rider_type}` with TTL 180 days.
  * **Benefit**: repeated boilerplate costs you **0** tokens after first time.

---

## 5) LLM contract (schema, prompts, cost control)

**Model**: OpenAI GPT‑4‑class (JSON mode).
**Max tokens per call**: 800 in / 450 out.
**Budget per report**: hard cap (e.g., $0.25–$0.60/report at MVP volumes).

**Request (per excerpt)**:

```json
{
  "taxonomy": "IP_OWNERSHIP",
  "persona": "EMPLOYEE",
  "jurisdiction": "CA-BC",
  "user_concerns": ["IP", "NON_COMPETE", "AUTORENEW"],
  "redacted_excerpt": "All inventions, discoveries... [REDACTED_NAME] ... whether during or after employment..."
}
```

**Response schema (strict JSON)**

```json
{
  "status": "RED|YELLOW|GREEN",
  "confidence": "HIGH|MED|LOW",
  "what_it_means": ["...", "..."],
  "why_it_matters": ["...", "..."],
  "suggested_rider_type": "IP_CARVEOUT|null",
  "norm_hint": "Short hint under 180 chars"
}
```

**Prompt guardrails**:

* Instruction to **never** give legal advice; only educational info.
* If unsure → choose **LOW** confidence and suggest “Talk to a lawyer.”
* Keep output to schema; reject free‑text spills.

**Fallbacks**:

* If OpenAI fails or times out, requeue once; if still failing → mark `LOW` confidence and show “Talk to a lawyer.”

---

## 6) Jurisdiction overlays (rules table)

A small, explicit rules DB (versioned):

| key                | jurisdiction | applies_to | rule_type | message                                                           | severity |
| ------------------ | ------------ | ---------- | --------- | ----------------------------------------------------------------- | -------- |
| `ON_NONCOMP_EMP`   | CA‑ON        | EMPLOYEE   | BAN       | “Employment non‑competes are generally banned in Ontario (2021).” | RED      |
| `BC_NONCOMP_SCOPE` | CA‑BC        | ANY        | NOTE      | “Non‑competes are often unenforceable unless narrowly tailored.”  | YELLOW   |
| `US_STATE_NC`      | US‑CA        | ANY        | BAN       | “Non‑competes largely void under CA law.”                         | RED      |
| `AUTORENEW_NOTICE` | ALL          | CONSUMER   | HINT      | “Auto‑renew often requires clear notice and opt‑out window.”      | YELLOW   |

> Keep this explicit; **do not** let the model invent law. When in doubt, show a neutral hint and a lawyer CTA.

---

## 7) Security & privacy posture (final)

* **Supabase Storage**: private bucket; **no public URLs**; presigned GET/PUT (≤5 min TTL).
* **Presigned URLs** **never** logged.
* **Google APIs**: region set to `northamerica-northeast1`; service account key stored in Railway secrets → mounted as a file; rotate every 90 days.
* **PII handling**: DLP mask types like `PERSON_NAME, EMAIL_ADDRESS, PHONE_NUMBER, STREET_ADDRESS, IP_ADDRESS, CREDIT_CARD_NUMBER, BANK_ACCOUNT, IBAN, US_SSN, CA_SIN, PASSPORT` (choose subset).
* **Logs**: structured; redact PII; include correlation IDs; store 30 days.
* **Audit**: every read/write of documents/reports; include IP + user agent.
* **Deletion**: background job removes Supabase object, then nulls sensitive DB columns; job idempotent; retries; emits audit event.
* **Vuln scanning**: CI runs `npm audit`, `snyk test`; container minimal base image; non‑root user.

---

## 8) Payments & Green Guarantee (precise)

* **Credit packs** via Stripe Checkout. Webhook (`checkout.session.completed`) → +credits in `credits_ledger`.
* **Report completion**:

  * If **any** Yellow/Red: `-1 credit`.
  * If **all Green**: **no decrement** (user sees “Green Guarantee: no charge”).
* **Founder Pass**: grant `unlimited_until` (2 years).
* **Edge case**: if user has **0 credits**, still allow processing and charge **post‑analysis** only if Yellow/Red (authorize → capture pattern) *or* block and ask to buy a pack before running (simpler finance control).

---

## 9) App surfaces & sharing

* **Share links**: `/share/:token` where token is a signed, short‑TTL JWT (e.g., 72h) scoping to `report_id` and `view_only`.
* **Export**: Puppeteer renders `/report/:id?print=1` into PDF; apply **redaction toggle** for names/IDs.

---

## 10) Environment & secrets

**ENV (Railway variables)**

* `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`
* `REDIS_URL`
* `OPENAI_API_KEY`
* `GCP_SERVICE_ACCOUNT_JSON` (large var) or mount file path `GOOGLE_APPLICATION_CREDENTIALS=/app/keys/gcp.json`
* `GCP_LOCATION=northamerica-northeast1`
* `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
* `POSTMARK_API_KEY`
* `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`

**Rotation**: every 90 days; invalidate old keys; monitor 401 spikes after rotate.

---

## 11) CI/CD, testing, and quality gates

**Repo structure**

```
/apps/web        # Next.js (landing + app)
/apps/api        # Fastify API (thin)
/apps/worker     # Workers (BullMQ pipelines)
/packages/ui     # Shared UI components
/packages/types  # Shared TS types (schemas)
/infra/sql       # Migrations (Prisma or SQL)
/infra/scripts   # Seed/rules
```

**CI (GitHub Actions)**

* Lint + typecheck + unit tests.
* Build Docker images; push to registry; deploy to Railway.
* Run DB migrations (idempotent).

**Testing**

* **Unit**: clause extractor, rules overlay, credit logic.
* **Contract tests**: OpenAI JSON schema validation on a *golden set* of 50 common clauses.
* **Integration**: end‑to‑end “upload → PDF” using fixture PDFs (native & scanned).
* **Security**: fuzz upload; ensure PII never appears in logs.

---

## 12) Observability & SLOs

**SLOs**

* **Report success rate** ≥ 98%
* **Time‑to‑first‑flag** ≤ 90s p95
* **LLM error rate** < 2%/hour (alert if >5% for 10 min)

**Key dashboards**

* Jobs queued/active/failed; DLQ backlog
* OCR time/page, DLP time/chunk, tokens/report, cost/report
* % Green Guarantee (target 15–35% depending on cohort)
* Credits purchased vs consumed; repeat purchase rate

**Alerts**

* DLQ > 20 items
* TTF flag > 180s p95
* LLM failures > 5% (10‑min window)
* Stripe webhook failures

---

## 13) Trust & legal (copy + policy checklist)

* **UPL**: Every page includes light disclaimer: *“Lumdeal provides educational information, not legal advice.”*
* **Privacy**: Policy states: no training on user docs; deletion defaults; processors (Supabase, Google, OpenAI, Stripe, Postmark).
* **Referrals**: Link to **public directories** and **Access Pro Bono** (BC) / **CBA** / **Avvo**; **no fee‑splits**.
* **CASL/Email**: Only send transactional emails unless explicit marketing opt‑in.

---

## 14) Limits & governors (cost safety)

* Max file size: **20 MB**; pages: **≤80**.
* Excerpts: **≤12** per report; **≤900 chars** each.
* LLM calls/report: **≤15**; tokens cap & budget cap.
* Concurrency: start `worker.concurrency = 5`; autoscale cautiously.
* Hard stop if daily token spend > budget (env var).

---

## 15) Rollout plan (14‑day hardened timeline)

* **D1–2**: Schema + RLS; Supabase buckets; Next.js shell; Auth.
* **D3**: Upload → queue → storage; Turnstile on upload.
* **D4–5**: DocAI OCR + DLP redaction; fixtures + tests.
* **D6**: Clause extractor + hashing cache; golden set prepared.
* **D7**: OpenAI JSON mode; implement schema guards; per‑excerpt pipeline.
* **D8**: Rules overlay; confidence & receipts in UI.
* **D9**: Riders + negotiation composers; PDF export.
* **D10**: Stripe packs + ledger; Green Guarantee.
* **D11–12**: Observability; deletion job; audit events; Sentry.
* **D13**: Beta (20–30 real docs); tune thresholds.
* **D14**: Launch (Starter, Builder, Pro, Founder Pass); marketing page live.

---

## 16) Threat model → mitigations

* **Token/URL leakage** → never log presigned URLs; redact in error interceptors.
* **Privilege escalation** → RLS + API user_id checks + invariant constraints.
* **Prompt injection** (via doc text) → strip control characters; prefix prompts with system rule; cap excerpt length; JSON schema validation.
* **PII exfil** → DLP masks before LLM; no logs with raw text; short retention.
* **Denial of wallet** → backpressure + spend caps + caching by clause hash.
* **Phishing (share links)** → short‑TTL signed JWT; allow revoke; watermark PDFs.

---

## 17) What makes this “100%”

* **Idempotent, retry‑safe pipeline** with DLQ.
* **Strict schemas** for LLM outputs; cached verdicts by **clause hash**.
* **Redaction before AI** with regional processing.
* **RLS + DB invariants**; short‑TTL presigned URLs; audit logging.
* **Clear SLOs, dashboards, alerts**, and spend governors.
* **UPL‑safe copy** and referral model (no fee‑split).
* **Deletion defaults** and user‑controlled retention.
* **Concrete limits** (pages, excerpts, tokens, concurrency).

You can ship this, sleep at night, and scale it without re‑platforming. It keeps **Railway + Supabase** at the core, uses **Google** only where it shines (OCR/DLP), and treats **OpenAI** as a tightly‑controlled reasoning layer.
