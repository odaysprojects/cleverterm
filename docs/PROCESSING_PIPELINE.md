# Document Processing Pipeline

This document describes the complete document processing pipeline that powers CleverTerm's contract analysis.

## Overview

When a user uploads a contract, it goes through a **7-step pipeline** that extracts text, identifies concerning clauses, and generates a comprehensive report with actionable insights.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DOCUMENT PROCESSING PIPELINE                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│   │  Upload  │──▶│   OCR    │──▶│   PII    │──▶│  Clause  │──▶│   LLM    │ │
│   │ & Store  │   │ (DocAI)  │   │ Redact   │   │ Extract  │   │ Analysis │ │
│   └──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘ │
│                                                                      │      │
│                                                                      ▼      │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │                                                                      │  │
│   │   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────────────┐ │  │
│   │   │  Rules   │──▶│  Score   │──▶│  Report  │──▶│  Email + Credit  │ │  │
│   │   │  Engine  │   │  Calc    │   │  Save    │   │  Processing      │ │  │
│   │   └──────────┘   └──────────┘   └──────────┘   └──────────────────┘ │  │
│   │                                                                      │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Target SLO:** ~90 seconds from upload to report ready

---

## Step 1: Upload & Storage

**Files:** `apps/api/src/index.ts`

When a user uploads a document:

1. **Validation** - Check file type (PDF, DOCX, images) and size (max 20MB)
2. **Storage** - Upload to Supabase Storage with presigned URL
3. **Database** - Create `documents` and `reports` records
4. **Credit Charge** - Deduct 1 credit from user's balance
5. **Queue Job** - Add processing job to BullMQ queue

```typescript
// Job data structure
interface ProcessingJobData {
  documentId: string;
  userId: string;
  reportId: string;
  persona: 'EMPLOYEE' | 'CONTRACTOR' | 'ACTOR' | 'FREELANCER';
  jurisdiction: string; // e.g., 'US-CA', 'CA-ON'
  userConcerns?: string[];
}
```

**Processing State:** `QUEUED`

---

## Step 2: OCR with Google Document AI

**Files:** `apps/worker/src/index.ts` → `performOCR()`

The worker downloads the document and extracts text using Google Document AI.

**Input:**
- Document buffer (PDF, DOCX, or image)
- MIME type

**Process:**
```typescript
const [result] = await docAI.processDocument({
  name: `projects/${projectId}/locations/${location}/processors/${processorId}`,
  rawDocument: {
    content: documentBuffer.toString('base64'),
    mimeType,
  },
});
```

**Output:**
- Extracted text (full document as string)
- Page count

**Side effects:**
- Updates document SHA256 hash
- Updates page count in database

**Processing States:** `OCR_STARTED` → `OCR_DONE`

---

## Step 3: PII Redaction with Google Cloud DLP

**Files:** `apps/worker/src/index.ts` → `redactPII()`

Before sending text to the LLM, we redact personally identifiable information.

**Redacted Info Types:**
- `PERSON_NAME`
- `EMAIL_ADDRESS`
- `PHONE_NUMBER`
- `STREET_ADDRESS`
- `CREDIT_CARD_NUMBER`

**Process:**
```typescript
const [response] = await dlp.deidentifyContent({
  parent: `projects/${projectId}/locations/${location}`,
  inspectConfig: { infoTypes },
  deidentifyConfig: {
    infoTypeTransformations: {
      transformations: [{
        infoTypes,
        primitiveTransformation: {
          replaceConfig: { newValue: { stringValue: '[REDACTED]' } },
        },
      }],
    },
  },
  item: { value: text },
});
```

**Output:** Redacted text with `[REDACTED]` placeholders

> **Note:** PII redaction is **skipped in development** for faster iteration. Only runs when `NODE_ENV === 'production'`.

**Processing States:** `REDACTING` → `REDACTED`

---

## Step 4: Clause Extraction

**Files:** `apps/worker/src/index.ts` → `extractClauses()`

We identify relevant contract clauses using regex patterns mapped to taxonomy categories.

### Taxonomy Categories

| Taxonomy | Pattern Examples |
|----------|------------------|
| `IP_OWNERSHIP` | intellectual property, work for hire, copyright, assign |
| `PAYMENT_TERMS` | payment, compensation, invoice, royalty, residual |
| `TERMINATION` | terminate, end agreement, cancel, notice period |
| `AUTO_RENEWAL` | auto-renew, evergreen, automatic renewal |
| `NON_COMPETE` | non-compete, restrain trade, competitive activity |
| `NON_SOLICIT` | non-solicit, poach, hire away |
| `EXCLUSIVITY` | exclusive, sole represent, worldwide, first refusal |
| `LIABILITY` | liability, damage, limitation, cap on liability |
| `CONFIDENTIALITY` | confidential, trade secret, NDA, disparagement |
| `ARBITRATION` | arbitration, mediation, dispute, governing law |
| `INDEMNIFICATION` | indemnify, hold harmless, defend |
| `PRIVACY_DATA` | privacy, GDPR, CCPA, data protection |

### Extraction Algorithm

1. **Pattern Matching** - Run each taxonomy's regex against full text
2. **Context Extraction** - Capture 300 characters before/after each match
3. **Deduplication** - Remove overlapping matches (within 200 chars)
4. **Selection** - Take top 3 most specific matches per taxonomy
5. **Hashing** - Generate unique hash for caching

```typescript
interface ExtractedClause {
  excerpt: string;      // 600-900 char context around match
  taxonomy: TaxonomyType;
  hash: string;         // SHA256 for caching
  offsets: { start: number; end: number };
}
```

**Processing States:** `EXTRACTING` → `EXTRACTED`

---

## Step 5: LLM Analysis with OpenAI

**Files:** `apps/worker/src/index.ts` → `analyzeClauses()`

Each extracted clause is analyzed by OpenAI to determine risk level and generate insights.

### Caching Strategy

Before calling OpenAI, we check Redis for cached results:
```
Key: clause:${hash}:${persona}:${jurisdiction}
TTL: 180 days
```

This significantly reduces costs for common contract patterns.

### Batch Processing

All uncached clauses are sent in a **single API call** for efficiency:

```typescript
// GPT-5.1 Responses API (preferred)
const response = await openai.responses.create({
  model: 'gpt-5.1',
  input: systemPrompt + clausesJson,
  reasoning: { effort: 'none' }, // 'none' for reliable JSON
  max_output_tokens: 8000,
  text: { format: { type: 'json_object' } },
});

// Fallback: GPT-4o Chat Completions API
const completion = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: clausesJson }],
  response_format: { type: 'json_object' },
});
```

### LLM Output Structure

For each clause, the LLM returns:

```typescript
interface LLMAnalysisResponse {
  taxonomy: string;
  status: 'RED' | 'YELLOW' | 'GREEN';
  confidence: 'HIGH' | 'MED' | 'LOW';
  whatItMeans: string[];    // 2-3 plain English bullets
  whyItMatters: string[];   // 1-2 practical implications
  suggestedRiderType?: string;
  normHint: string;         // What's typical (max 150 chars)
}
```

### Risk Bias

The system prompt instructs conservative analysis:
- Avoid `GREEN` unless clearly standard language
- Prefer `YELLOW`/`RED` for any potential risk
- Extra scrutiny for: EXCLUSIVITY, IP_OWNERSHIP, TERMINATION, LIABILITY

**Processing States:** `LLM_PROCESSING` → `LLM_DONE`

---

## Step 6: Jurisdiction Rules Engine

**Files:** `apps/worker/src/index.ts` → `applyJurisdictionRules()`

After LLM analysis, we apply jurisdiction-specific legal rules that may override the LLM's assessment.

### Example Rules

| Jurisdiction | Persona | Taxonomy | Override |
|--------------|---------|----------|----------|
| `CA-ON` (Ontario) | EMPLOYEE | NON_COMPETE | → RED (banned since 2021) |
| `US-CA` (California) | Any | NON_COMPETE | → RED (largely void) |
| `US-CA` | EMPLOYEE | IP_OWNERSHIP | → YELLOW (seek carve-outs) |
| `US-CA` | EMPLOYEE | EXCLUSIVITY | → YELLOW (limits opportunities) |

```typescript
const rules = [
  {
    jurisdiction: 'CA-ON',
    persona: 'EMPLOYEE',
    taxonomy: 'NON_COMPETE',
    override: {
      status: 'RED',
      normHint: 'Employment non-competes generally banned in Ontario (2021)',
    },
  },
  // ... more rules
];
```

**Processing States:** `RULES_APPLYING` → `RULES_APPLIED`

---

## Step 7: Scoring & Report Generation

**Files:** `apps/worker/src/index.ts` → `calculateScores()`

### Deal Score Calculation

The deal score (0-100) is a weighted average of all flag statuses:

| Status | Score |
|--------|-------|
| GREEN | 100 |
| YELLOW | 60 |
| RED | 20 |

```typescript
const dealScore = Math.round(
  flags.reduce((sum, f) => sum + statusScores[f.status], 0) / flags.length
);
```

### Confidence Average

```typescript
const confidenceScores = { HIGH: 1.0, MED: 0.6, LOW: 0.3 };
const confidenceAvg = flags.reduce((sum, f) => sum + confidenceScores[f.confidence], 0) / flags.length;
```

### Green Guarantee Check

```typescript
const allGreen = flags.every(f => f.status === 'GREEN');
```

If `allGreen === true`, the user receives a credit refund.

### Database Updates

1. **Aggregate flags** - Group by taxonomy, keep most severe per category
2. **Insert flags** - Bulk insert into `flags` table
3. **Update report** - Set deal_score, confidence_avg, all_green_flag, processing_state
4. **Credit refund** - If all green, insert +1 credit with reason `GREEN_REFUND`
5. **Send email** - Notify user via Postmark

**Processing State:** `REPORT_READY` (or `FAILED` on error)

---

## Error Handling

If any step fails:

1. **Catch error** - Log with full stack trace
2. **Update report** - Set `processing_state = 'FAILED'`, store error message
3. **Refund credit** - Insert +1 credit with reason `FAILED_REFUND`
4. **Re-throw** - Let BullMQ handle retry logic

---

## Performance Metrics

Typical processing times (per step):

| Step | Time |
|------|------|
| Download | 100-500ms |
| OCR | 2-8s |
| PII Redaction | 500-1500ms |
| Clause Extraction | 50-200ms |
| LLM Analysis | 5-30s (varies by model) |
| Rules Engine | 10-50ms |
| Scoring + Save | 100-300ms |
| **Total** | **10-45 seconds** |

> Note: LLM caching can reduce total time to ~5-10 seconds for common contract types.

---

## File References

| File | Purpose |
|------|---------|
| `apps/worker/src/index.ts` | Main pipeline implementation |
| `apps/api/src/index.ts` | Upload endpoint, job queuing |
| `packages/types/src/index.ts` | TypeScript types, Zod schemas |
| `packages/db/src/index.ts` | Supabase client, storage helpers |
| `infra/sql/001_initial_schema.sql` | Database schema |

---

## Monitoring & Debugging

### Console Logs

The worker outputs detailed logs at each step:

```
============================================================
[PIPELINE START] Document abc123
  User: user_xyz
  Report: report_456
  Persona: EMPLOYEE, Jurisdiction: US-CA
============================================================

[STEP 1] Downloading document from storage...
[STEP 1] Downloaded 1234567 bytes in 234ms

[STEP 2] Performing OCR with Google Document AI...
[STEP 2] OCR complete in 4523ms
[STEP 2]   - Extracted 15234 characters
[STEP 2]   - Pages: 12

...

============================================================
[PIPELINE COMPLETE] Document abc123
  Total time: 23456ms (23.5s)
  Deal Score: 72
  Flags: 8 (RED: 2, YELLOW: 4, GREEN: 2)
  Green Guarantee: NOT applied
============================================================
```

### Redis Monitoring

Check cached clauses:
```bash
redis-cli KEYS "clause:*"
redis-cli GET "clause:<hash>:EMPLOYEE:US-CA"
```

### Database Queries

Check processing state:
```sql
SELECT id, processing_state, error_message, deal_score
FROM reports
WHERE id = 'report_id';
```

View flags:
```sql
SELECT taxonomy, status, confidence, evidence_excerpt
FROM flags
WHERE report_id = 'report_id'
ORDER BY status DESC;
```
