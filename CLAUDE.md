# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## What is CleverTerm?

CleverTerm is a **privacy-first contract analysis platform** that gives everyday people plain-English insights into legal documents. Upload a contract (employment agreement, freelance contract, talent deal, etc.) and get:

- **Red/Yellow/Green flags** for concerning clauses
- **Deal score** (0-100) summarizing overall contract quality
- **Actionable next steps**: rider templates, negotiation scripts, lawyer referrals
- **~90 second turnaround** from upload to results

### Core Value Propositions

1. **"Don't sign in the dark"** - Understand contracts before signing
2. **Green Guarantee** - No charge if we find no issues (all flags green)
3. **Privacy-first** - Documents auto-delete, PII redacted before AI processing, no training on user files
4. **Educational, not legal advice** - UPL-compliant information delivery

### Target Users

- **Employees** - Non-competes, IP assignment, termination clauses
- **Contractors/Freelancers** - Payment terms, kill fees, scope creep
- **Actors/Creatives** - Agency agreements, usage rights, exclusivity

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Web Frontend | Next.js 16 (App Router), Tailwind CSS, Inter font |
| iOS App | SwiftUI, Vision framework, PDFKit |
| Backend API | Fastify (Node.js) |
| Job Queue | BullMQ + Redis |
| Database | PostgreSQL via Supabase (with RLS) |
| Auth | Supabase Auth (magic links, email/password) |
| Storage | Supabase Storage (presigned URLs) |
| OCR | Google Document AI (server), Vision framework (iOS) |
| PII Redaction | Google Cloud DLP |
| LLM Analysis | OpenAI GPT-4o |
| Email | Postmark |
| Payments | Stripe |

---

## Monorepo Structure

```
cleverterm/
├── apps/
│   ├── web/          # Next.js 16 frontend
│   ├── api/          # Fastify REST API
│   └── worker/       # BullMQ document processor
├── ios/
│   └── Clever/       # SwiftUI iOS app
├── packages/
│   ├── types/        # Shared TypeScript types + Zod schemas
│   ├── db/           # Supabase client utilities
│   └── ui/           # React component library
├── infra/
│   └── sql/          # Database migrations
└── docs/             # Documentation
```

### Package Dependencies

```
@cleverterm/types  ← (no deps)
@cleverterm/db     ← types
@cleverterm/ui     ← types
@cleverterm/api    ← types, db
@cleverterm/worker ← types, db
@cleverterm/web    ← types, ui
```

Build order: `types` → `db` → `ui` → apps

---

## Common Commands

```bash
# Install
pnpm install

# Development (all services)
pnpm dev

# Individual services
pnpm --filter @cleverterm/web dev    # localhost:3000
pnpm --filter @cleverterm/api dev    # localhost:4000
pnpm --filter @cleverterm/worker dev # connects to Redis

# Build
pnpm --filter @cleverterm/types build
pnpm --filter @cleverterm/db build
pnpm --filter @cleverterm/ui build
pnpm --filter @cleverterm/web build

# Type check
pnpm type-check
```

---

## iOS App

The iOS app (`ios/Clever/`) provides a native mobile experience with on-device OCR.

### Structure

```
ios/Clever/Clever/
├── CleverApp.swift          # App entry point
├── ContentView.swift        # Tab navigation
├── Theme/
│   └── Theme.swift          # Colors, fonts, button styles
├── Models/
│   └── Models.swift         # Data models, ProcessingState
├── Services/
│   ├── OCRService.swift     # Vision OCR + PDFKit extraction
│   ├── APIClient.swift      # REST API calls
│   └── AuthService.swift    # Supabase auth
└── Views/
    ├── ScannerView.swift    # Camera, photos, PDF picker
    ├── AnalysisView.swift   # Progress + pipeline stages
    ├── ReportView.swift     # Results display
    ├── HistoryView.swift    # Past reports
    ├── AuthView.swift       # Sign in/up
    └── SettingsView.swift   # Account settings
```

### Key Features

- **On-device OCR**: Uses Vision framework, bypasses server-side Google Document AI
- **PDF Support**: PDFKit for text extraction, falls back to OCR for scanned PDFs
- **3 Input Methods**: Camera scanner, photo library, file picker (PDFs)
- **Pipeline Tracking**: Real-time 5-stage progress matching web UI
- **Supabase Auth**: Native REST API auth with token persistence

### Mobile API Endpoint

The API has a dedicated `/analyze` endpoint for mobile:

```typescript
POST /analyze
{
  text: string,        // Pre-extracted text from on-device OCR
  persona: string,     // EMPLOYEE, CONTRACTOR, FREELANCER
  jurisdiction: string // US-CA, CA-ON, etc.
}
```

This skips server-side OCR and goes directly to: `Redaction → Extraction → LLM → Scoring`

### Configuration

Update these values in the iOS app before building:

- `APIClient.swift`: Set `baseURL` to your API server URL
- `AuthService.swift`: Set Supabase URL and anon key

---

## Document Processing Pipeline

See [`docs/PROCESSING_PIPELINE.md`](./docs/PROCESSING_PIPELINE.md) for the detailed 7-step pipeline:

```
Upload → OCR → PII Redaction → Clause Extraction → LLM Analysis → Rules Engine → Scoring
```

**Key files:**
- `apps/worker/src/index.ts` - Main pipeline implementation
- `apps/api/src/index.ts` - Job queue entry point
- `packages/types/src/index.ts` - Processing types and enums

---

## Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts, preferences, default persona |
| `documents` | Uploaded files (storage_path, mime_type, sha256) |
| `reports` | Analysis results (deal_score, processing_state) |
| `flags` | Individual findings (taxonomy, status, evidence) |
| `credits_ledger` | Credit transactions (+purchases, -charges, +refunds) |
| `riders` | Generated contract addendums |
| `retention_settings` | Per-user document retention preferences |

### Key Enums

```sql
persona_type: EMPLOYEE, CONTRACTOR, ACTOR, FREELANCER
flag_status: RED, YELLOW, GREEN
taxonomy_type: IP_OWNERSHIP, PAYMENT_TERMS, TERMINATION, NON_COMPETE,
               EXCLUSIVITY, LIABILITY, CONFIDENTIALITY, ARBITRATION, etc.
processing_state: QUEUED → OCR_STARTED → OCR_DONE → REDACTING → REDACTED →
                  EXTRACTING → EXTRACTED → LLM_PROCESSING → LLM_DONE →
                  RULES_APPLYING → RULES_APPLIED → REPORT_READY | FAILED
```

---

## Environment Variables

Required in `.env`:

```bash
# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google Cloud
GOOGLE_PROJECT_ID=
GOOGLE_APPLICATION_CREDENTIALS=  # or GOOGLE_APPLICATION_CREDENTIALS_BASE64
GOOGLE_DOCAI_LOCATION=
GOOGLE_DOCAI_PROCESSOR_ID=
GOOGLE_DLP_LOCATION=

# OpenAI
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o

# Redis
REDIS_URL=

# Email
POSTMARK_SERVER_TOKEN=
POSTMARK_FROM_EMAIL=

# App
NEXT_PUBLIC_APP_URL=
API_URL=
```

---

## Key Implementation Patterns

### 1. Type Safety
All data flows through Zod schemas in `@cleverterm/types`. API boundaries validate at runtime.

### 2. Processing States
Worker updates `reports.processing_state` at each pipeline step. Frontend polls this for progress UI.

### 3. Credit System
```
Upload job starts → Charge 1 credit
Pipeline fails   → Refund 1 credit (FAILED_REFUND)
All flags green  → Refund 1 credit (GREEN_REFUND)
```

### 4. LLM Caching
Clause analysis results are cached in Redis (180 days) keyed by `clause:${hash}:${persona}:${jurisdiction}`.

### 5. Jurisdiction Rules
Post-LLM rules engine overrides flag status based on jurisdiction (e.g., CA non-competes → always RED).

---

## Security Considerations

- **RLS**: All user tables have Row Level Security policies
- **PII Redaction**: Google DLP runs before any LLM processing (production only)
- **Presigned URLs**: Storage URLs expire in 5 minutes
- **No Training**: OpenAI API calls explicitly disable training on inputs
- **Auto-delete**: Documents deleted per user retention settings

---

## Current Status

### Working ✅
- Landing page, auth flow, dashboard
- Full processing pipeline (OCR → LLM → scoring)
- Report display with flags
- Credit system with Green Guarantee
- Sample report (demo mode)
- iOS app with on-device OCR
- Mobile `/analyze` endpoint (skips server OCR)

### Stubbed 🟡
- PDF export (alert placeholder)
- Rider/negotiation modals (alert placeholder)
- Settings persistence (local state only)
- iOS history view (needs API endpoint)

### Missing ❌
- Stripe payment integration
- Share links with tokens
- Document auto-deletion cron
- E2E tests
- iOS App Store deployment

---

## Debugging Tips

| Issue | Check |
|-------|-------|
| Jobs not processing | Redis connection, queue name = `documents` |
| Google Cloud errors | Credentials file path, project ID |
| Type errors | Rebuild `@cleverterm/types` |
| RLS blocking queries | Use service role key in backend |
| CORS errors | Verify `API_URL` and `NEXT_PUBLIC_APP_URL` match |
