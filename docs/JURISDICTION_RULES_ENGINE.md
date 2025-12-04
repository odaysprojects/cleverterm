# Jurisdiction Rules Engine - Implementation Plan

## Overview

The Jurisdiction Rules Engine applies post-LLM overrides to flag statuses based on local laws. This is a key differentiator - raw GPT analysis doesn't know that California non-competes are void.

## Architecture

```
LLM Analysis (GPT-4o)
        │
        ▼
┌───────────────────┐
│  Rules Engine     │
│                   │
│  jurisdiction +   │──▶ Override status
│  taxonomy         │──▶ Append legal rationale
│  flag.status      │──▶ Add citation
└───────────────────┘
        │
        ▼
   Final Flag
```

## Phase 1: Foundation (Week 1-2)

### 1.1 Rule Schema

```typescript
interface JurisdictionRule {
  id: string;                        // US-CA-NON_COMPETE-001
  jurisdiction: string | string[];   // US-CA, US-NY, CA-ON
  taxonomy: string;                  // NON_COMPETE, ARBITRATION
  condition: RuleCondition;          // When to apply
  override: RuleOverride;            // What to change
  citation: string;                  // Legal citation
  sourceUrl?: string;                // Link to law text
  effectiveDate?: string;            // When law took effect
  expirationDate?: string;           // If law sunsets
  lastVerified: string;              // Date last checked
  verifiedBy: string;                // Who verified (AI or human)
  confidence: 'HIGH' | 'MEDIUM';     // HIGH = human verified
}
```

### 1.2 Initial Rule Set (AI-Generated, Human-Verified)

| Priority | Jurisdiction | Taxonomy | Notes |
|----------|--------------|----------|-------|
| P0 | US-CA | NON_COMPETE | Void - most common |
| P0 | US-CA | NON_SOLICIT | Recent case law |
| P0 | US-MN | NON_COMPETE | Banned 2023 |
| P0 | US-CO | NON_COMPETE | Income threshold |
| P0 | CA-ON | NON_COMPETE | Banned 2021 |
| P1 | US-NY | NON_COMPETE | Strict scrutiny |
| P1 | US-WA | NON_COMPETE | Income threshold |
| P1 | US-IL | NON_COMPETE | Freedom to Work Act |
| P1 | US-OR | NON_COMPETE | 18 month max |
| P2 | All US | ARBITRATION | FAA preemption notes |
| P2 | US-MT | TERMINATION | No at-will |

### 1.3 File Structure

```
packages/types/src/
├── jurisdiction-rules.ts      # Rule definitions
├── jurisdiction-engine.ts     # Apply logic
└── jurisdictions/
    ├── us-ca.ts              # California rules
    ├── us-ny.ts              # New York rules
    ├── ca-on.ts              # Ontario rules
    └── index.ts              # Aggregates all
```

## Phase 2: AI Rule Generation (Week 3-4)

### 2.1 Rule Generation Prompt

```
You are a legal research assistant. Generate a jurisdiction rule for CleverTerm's contract analysis engine.

Input:
- Jurisdiction: {state/province}
- Topic: {non-compete, arbitration, termination, etc.}

Output JSON:
{
  "id": "US-XX-TOPIC-001",
  "jurisdiction": "US-XX",
  "taxonomy": "TOPIC",
  "condition": "always" | { "currentStatus": ["RED", "YELLOW"] },
  "override": {
    "status": "GREEN" | "YELLOW" | "RED",
    "appendRationale": "Clear explanation of the law..."
  },
  "citation": "Statute or case citation",
  "sourceUrl": "Link to official law text",
  "effectiveDate": "YYYY-MM-DD",
  "confidence": "MEDIUM"
}

Requirements:
1. Citation MUST be real and verifiable
2. Include statute number or case name
3. Note any income thresholds or exceptions
4. Flag if law is contested or has pending changes
```

### 2.2 Batch Generation Script

```typescript
// scripts/generate-jurisdiction-rules.ts

const JURISDICTIONS = [
  'US-AL', 'US-AK', 'US-AZ', /* ... all 50 states */
  'CA-ON', 'CA-BC', 'CA-AB', /* ... Canadian provinces */
];

const TOPICS = [
  'NON_COMPETE',
  'NON_SOLICIT_EMPLOYEE',
  'NON_SOLICIT_CUSTOMER',
  'ARBITRATION',
  'TERMINATION',
  'IP_OWNERSHIP',
  'WAGE_PAYMENT',
];

async function generateRules() {
  for (const jurisdiction of JURISDICTIONS) {
    for (const topic of TOPICS) {
      const rule = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: PROMPT(jurisdiction, topic) }],
        response_format: { type: 'json_object' },
      });

      // Save to pending review queue
      await saveToReviewQueue(rule, jurisdiction, topic);
    }
  }
}
```

## Phase 3: Verification System (Week 5-6)

### 3.1 Verification Workflow

```
AI generates rule
        │
        ▼
┌───────────────────┐
│  Pending Review   │ ◀── confidence: MEDIUM
│  Queue            │
└───────────────────┘
        │
        ▼ (Human reviews)
┌───────────────────┐
│  Verification     │
│  Checklist        │
│  □ Citation real? │
│  □ Law current?   │
│  □ Logic correct? │
└───────────────────┘
        │
        ▼
┌───────────────────┐
│  Production       │ ◀── confidence: HIGH
│  Rules            │     verifiedBy: "legal@cleverterm.com"
└───────────────────┘
```

### 3.2 Citation Verification (Automated)

```typescript
// scripts/verify-citations.ts

async function verifyCitation(rule: JurisdictionRule): Promise<VerificationResult> {
  // 1. Check if sourceUrl is accessible
  const urlValid = await checkUrl(rule.sourceUrl);

  // 2. Search for citation in legal databases
  const citationFound = await searchLegalDB(rule.citation);

  // 3. Check effective date against known law databases
  const dateValid = await verifyEffectiveDate(rule);

  // 4. Cross-reference with other sources
  const crossRef = await crossReference(rule);

  return {
    urlValid,
    citationFound,
    dateValid,
    crossRefScore: crossRef.confidence,
    suggestedFixes: crossRef.suggestions,
  };
}
```

### 3.3 Freshness Monitoring

```typescript
// Cron job: weekly
async function checkRuleFreshness() {
  for (const rule of JURISDICTION_RULES) {
    // Check if law has been updated
    const updates = await searchForLawUpdates(rule.citation, rule.lastVerified);

    if (updates.found) {
      await notifyForReview(rule, updates);
      await markAsStale(rule);
    }
  }
}
```

### 3.4 Legal News Monitoring

```typescript
// Daily scan for legislative changes
const LEGAL_NEWS_SOURCES = [
  'https://www.lexology.com/rss',
  'https://www.jdsupra.com/rss/employment',
  'https://www.natlawreview.com/rss',
];

async function scanLegalNews() {
  for (const source of LEGAL_NEWS_SOURCES) {
    const articles = await fetchRSS(source);

    for (const article of articles) {
      // Check if article mentions any jurisdiction we track
      const relevantJurisdictions = extractJurisdictions(article);
      const relevantTopics = extractTopics(article);

      if (relevantJurisdictions.length && relevantTopics.length) {
        await queueForReview({
          article,
          jurisdictions: relevantJurisdictions,
          topics: relevantTopics,
          urgency: article.mentions('enacted') ? 'HIGH' : 'NORMAL',
        });
      }
    }
  }
}
```

## Phase 4: Admin Interface (Week 7-8)

### 4.1 Rule Management Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  Jurisdiction Rules Engine                    [+ Add Rule]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Filter: [All States ▼] [All Topics ▼] [Status ▼]          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ US-CA-NON_COMPETE-001                    ● ACTIVE   │   │
│  │ California Non-Compete Ban                          │   │
│  │ Citation: Cal. Bus. & Prof. Code § 16600           │   │
│  │ Last verified: 2024-01-15 by legal@cleverterm.com  │   │
│  │ [Edit] [Verify] [Disable]                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ US-MN-NON_COMPETE-001                    ● ACTIVE   │   │
│  │ Minnesota Non-Compete Ban (2023)                    │   │
│  │ Citation: Minn. Stat. § 181.988                    │   │
│  │ Last verified: 2024-02-01 by AI (needs review)     │   │
│  │ [Edit] [Verify] [Disable]                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ⚠️ PENDING REVIEW (3)                               │   │
│  │                                                     │   │
│  │ • US-TX-NON_COMPETE-001 - AI generated 2 days ago  │   │
│  │ • US-FL-ARBITRATION-001 - Citation check failed    │   │
│  │ • CA-BC-NON_COMPETE-001 - Law may have changed     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Rule Editor

```
┌─────────────────────────────────────────────────────────────┐
│  Edit Rule: US-CA-NON_COMPETE-001                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Jurisdiction: [US-CA ▼]                                   │
│  Taxonomy:     [NON_COMPETE ▼]                             │
│                                                             │
│  Condition:                                                 │
│  ○ Always apply                                            │
│  ● Apply when status is: [✓ RED] [✓ YELLOW] [ ] GREEN     │
│                                                             │
│  Override Status: [GREEN ▼]                                │
│                                                             │
│  Rationale (shown to user):                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Non-compete clauses are void and unenforceable in   │   │
│  │ California under Business & Professions Code §16600 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Citation: [Cal. Bus. & Prof. Code § 16600            ]   │
│  Source URL: [https://leginfo.legislature.ca.gov/...  ]   │
│  Effective Date: [1872-01-01]                              │
│  Expiration Date: [                ] (leave blank if none) │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│  Verification:                                              │
│  Last verified: 2024-01-15                                 │
│  Verified by: legal@cleverterm.com                         │
│  [✓] Citation URL accessible                               │
│  [✓] Cross-referenced with Westlaw                         │
│  [✓] No pending legislation found                          │
│                                                             │
│                            [Cancel] [Save as Draft] [Save] │
└─────────────────────────────────────────────────────────────┘
```

## Phase 5: Quality Assurance (Ongoing)

### 5.1 Test Cases

For each rule, maintain test cases:

```typescript
// tests/jurisdiction-rules.test.ts

describe('US-CA-NON_COMPETE-001', () => {
  it('should override RED non-compete to GREEN in California', () => {
    const flag = {
      taxonomy: 'NON_COMPETE',
      status: 'RED',
      rationale: 'This non-compete restricts employment for 2 years.',
    };

    const result = applyJurisdictionRules(flag, 'US-CA');

    expect(result.status).toBe('GREEN');
    expect(result.rationale).toContain('§ 16600');
    expect(result.ruleApplied).toBe('US-CA-NON_COMPETE-001');
  });

  it('should not apply California rules to Texas', () => {
    const flag = {
      taxonomy: 'NON_COMPETE',
      status: 'RED',
      rationale: 'This non-compete restricts employment for 2 years.',
    };

    const result = applyJurisdictionRules(flag, 'US-TX');

    expect(result.status).toBe('RED'); // No change
  });
});
```

### 5.2 Coverage Metrics

Track:
- % of US states with rules
- % of Canadian provinces with rules
- % of rules human-verified
- % of rules verified in last 90 days
- # of rules triggered per month (usage data)

### 5.3 User Feedback Loop

```typescript
// When user disputes a jurisdiction override
interface RuleDispute {
  ruleId: string;
  reportId: string;
  userComment: string;
  timestamp: Date;
}

// Queue for legal review
async function handleDispute(dispute: RuleDispute) {
  await notifyLegalTeam(dispute);
  await markRuleForReview(dispute.ruleId);
}
```

## Data Sources for Rules

### Primary (Most Reliable)
1. **State legislature websites** - Official statute text
2. **Westlaw/LexisNexis** - Legal database (paid)
3. **Cornell LII** - Free legal information institute

### Secondary (For Discovery)
1. **SHRM** - HR/employment law summaries
2. **Littler Mendelson** - Employment law firm updates
3. **Fisher Phillips** - Non-compete tracker
4. **Beck Reed Riden** - Non-compete law blog

### Automated Monitoring
1. **Google Alerts** - "[state] non-compete law"
2. **RSS feeds** - Legal news sites
3. **State legislature RSS** - Bill tracking

## Cost Estimate

| Item | Cost |
|------|------|
| AI generation (one-time, 50 states × 7 topics) | ~$50 |
| Legal database subscription (optional) | $200-500/mo |
| Legal review (contractor, 10 hrs/mo) | $500-1000/mo |
| Monitoring tools | ~$50/mo |

**MVP approach:** AI-generate all rules, manually verify top 10 states (CA, NY, TX, FL, IL, WA, CO, MA, GA, NC), add disclaimer for others.

## Timeline

| Week | Milestone |
|------|-----------|
| 1-2 | Rule schema, engine integration, 10 manual rules |
| 3-4 | AI generation script, generate all US states |
| 5-6 | Verification workflow, citation checker |
| 7-8 | Admin UI for rule management |
| 9+ | Monitoring, ongoing verification |

## Legal Disclaimer

All jurisdiction rules should be accompanied by:

> "This information is for educational purposes only and does not constitute legal advice. Laws change frequently. Consult a licensed attorney in your jurisdiction for advice specific to your situation."

This disclaimer is already in the product, but rules should reinforce it.
