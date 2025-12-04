import * as dotenv from 'dotenv';
import * as path from 'path';
// Load environment variables from root .env in development only
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(__dirname, '../../../.env') });
}

// Worker Version - triggers Railway redeploy
const WORKER_VERSION = '2.0.0';

import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { DocumentProcessorServiceClient } from '@google-cloud/documentai';
import { DlpServiceClient } from '@google-cloud/dlp';
import { OpenAI } from 'openai';
import * as crypto from 'crypto';
import { ServerClient as PostmarkClient } from 'postmark';
import {
  createSupabaseServiceClient,
  getPresignedDownloadUrl,
} from '@cleverterm/db';
import type {
  ProcessingJobData,
  ExtractedClause,
  LLMAnalysisResponse,
  Flag,
  ProcessingState,
} from '@cleverterm/types';

// ============================================
// Initialize Services
// ============================================

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});
const supabase = createSupabaseServiceClient();

// Ensure Google credentials (support base64 env on Railway)
function ensureGoogleCredentialsFile(): string | undefined {
  const b64 = process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64;
  if (b64) {
    const filePath = '/tmp/gcp_sa.json';
    try {
      // Clean up base64 string (remove any newlines/spaces that might have been added)
      const cleanB64 = b64.replace(/[\s\n\r]/g, '');
      const buf = Buffer.from(cleanB64, 'base64');
      const jsonStr = buf.toString('utf-8');

      // Validate it's actually valid JSON before writing
      const parsed = JSON.parse(jsonStr);
      if (!parsed.type || parsed.type !== 'service_account') {
        throw new Error('Invalid service account JSON - missing or wrong type field');
      }

      require('fs').writeFileSync(filePath, jsonStr);
      process.env.GOOGLE_APPLICATION_CREDENTIALS = filePath;
      console.log('Google credentials file written successfully');
      return filePath;
    } catch (e) {
      console.error('Failed to parse/write Google credentials file:', e);
      console.error('Base64 length:', b64.length);
      console.error('First 50 chars:', b64.substring(0, 50));
      throw new Error('Invalid GOOGLE_APPLICATION_CREDENTIALS_BASE64 - check encoding');
    }
  }
  return process.env.GOOGLE_APPLICATION_CREDENTIALS;
}

ensureGoogleCredentialsFile();

// Google Document AI and DLP clients (will read GOOGLE_APPLICATION_CREDENTIALS)
const docAI = new DocumentProcessorServiceClient();
const dlp = new DlpServiceClient();

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Postmark email client
const postmark = new PostmarkClient(process.env.POSTMARK_SERVER_TOKEN!);

// ============================================
// Document Processing Worker
// ============================================

const worker = new Worker<ProcessingJobData>(
  'documents',
  async (job) => {
    const { documentId, userId, reportId, persona, jurisdiction, userConcerns, extractedText: preExtractedText } = job.data;

    console.log(`\n${'='.repeat(60)}`);
    console.log(`[PIPELINE START] Document ${documentId}`);
    console.log(`  User: ${userId}`);
    console.log(`  Report: ${reportId}`);
    console.log(`  Persona: ${persona}, Jurisdiction: ${jurisdiction}`);
    console.log(`  Pre-extracted text: ${preExtractedText ? 'YES (mobile OCR)' : 'NO (needs server OCR)'}`);
    console.log(`${'='.repeat(60)}\n`);

    const pipelineStartTime = Date.now();
    let extractedText: string;

    try {
      // Check if text was pre-extracted (mobile on-device OCR)
      if (preExtractedText && preExtractedText.length > 0) {
        console.log(`[STEP 1-2] SKIPPING OCR - Using pre-extracted text from mobile`);
        console.log(`[STEP 1-2]   - Text length: ${preExtractedText.length} characters`);
        console.log(`[STEP 1-2]   - First 200 chars: "${preExtractedText.substring(0, 200)}..."`);
        extractedText = preExtractedText;
        await updateProcessingState(reportId, 'OCR_DONE');
      } else {
        // Update processing state
        await updateProcessingState(reportId, 'OCR_STARTED');

        // Step 1: Download document from storage
        console.log(`[STEP 1] Downloading document from storage...`);
        const stepStartTime = Date.now();
        const { data: document } = await supabase
          .from('documents')
          .select('storage_path, mime_type')
          .eq('id', documentId)
          .single();

        if (!document) {
          throw new Error('Document not found');
        }

        const downloadUrl = await getPresignedDownloadUrl(supabase, document.storage_path);
        const documentBuffer = await downloadDocument(downloadUrl);
        console.log(`[STEP 1] Downloaded ${documentBuffer.length} bytes in ${Date.now() - stepStartTime}ms`);

        // Step 2: OCR with Google Document AI
        console.log(`\n[STEP 2] Performing OCR with Google Document AI...`);
        const ocrStartTime = Date.now();
        const ocrResult = await performOCR(documentBuffer, document.mime_type);
        extractedText = ocrResult.text;
        const pages = ocrResult.pages;
        await updateProcessingState(reportId, 'OCR_DONE');
        console.log(`[STEP 2] OCR complete in ${Date.now() - ocrStartTime}ms`);
        console.log(`[STEP 2]   - Extracted ${extractedText.length} characters`);
        console.log(`[STEP 2]   - Pages: ${pages || 'unknown'}`);
        console.log(`[STEP 2]   - First 200 chars: "${extractedText.substring(0, 200)}..."`);

        // Update document metadata (sha256 + pages) if available
        try {
          const sha256 = crypto.createHash('sha256').update(documentBuffer).digest('hex');
          const update: any = { sha256 };
          if (typeof pages === 'number' && pages > 0) update.pages = pages;
          await supabase.from('documents').update(update).eq('id', documentId);
        } catch (metaErr) {
          console.warn('Failed to update document metadata (sha256/pages):', metaErr);
        }
      }

      // Step 3: PII Redaction with Google DLP
      console.log(`\n[STEP 3] PII Redaction...`);
      await updateProcessingState(reportId, 'REDACTING');
      const piiStartTime = Date.now();
      const redactedText = process.env.NODE_ENV === 'production'
        ? await redactPII(extractedText)
        : extractedText;
      await updateProcessingState(reportId, 'REDACTED');
      if (process.env.NODE_ENV === 'production') {
        console.log(`[STEP 3] PII redacted in ${Date.now() - piiStartTime}ms`);
      } else {
        console.log(`[STEP 3] Skipped in development mode`);
      }

      // Step 4: Extract clauses
      console.log(`\n[STEP 4] Extracting clauses...`);
      await updateProcessingState(reportId, 'EXTRACTING');
      const extractStartTime = Date.now();
      const clauses = await extractClauses(redactedText);
      await updateProcessingState(reportId, 'EXTRACTED');
      console.log(`[STEP 4] Extracted ${clauses.length} clauses in ${Date.now() - extractStartTime}ms`);

      if (clauses.length === 0) {
        console.warn(`[STEP 4] WARNING: No clauses extracted! Check regex patterns.`);
      }

      // Step 5: Analyze clauses with OpenAI
      console.log(`\n[STEP 5] Analyzing clauses with LLM (${process.env.OPENAI_MODEL || 'gpt-4o'})...`);
      await updateProcessingState(reportId, 'LLM_PROCESSING');
      const llmStartTime = Date.now();
      const flags = await analyzeClauses(clauses, persona, jurisdiction, userConcerns);
      await updateProcessingState(reportId, 'LLM_DONE');
      console.log(`[STEP 5] LLM analysis complete in ${Date.now() - llmStartTime}ms`);
      console.log(`[STEP 5]   - Analyzed ${clauses.length} clauses → ${flags.length} flags`);

      // Step 6: Apply jurisdiction-specific rules
      console.log(`\n[STEP 6] Applying jurisdiction rules (${jurisdiction})...`);
      await updateProcessingState(reportId, 'RULES_APPLYING');
      const rulesStartTime = Date.now();
      const finalFlags = await applyJurisdictionRules(flags, jurisdiction, persona);
      await updateProcessingState(reportId, 'RULES_APPLIED');
      console.log(`[STEP 6] Rules applied in ${Date.now() - rulesStartTime}ms`);

      // Step 7: Calculate deal score and save results
      console.log(`\n[STEP 7] Calculating scores...`);
      const { dealScore, confidenceAvg, allGreen } = calculateScores(finalFlags);
      console.log(`[STEP 7]   - Deal Score: ${dealScore}`);
      console.log(`[STEP 7]   - Confidence Avg: ${confidenceAvg.toFixed(2)}`);
      console.log(`[STEP 7]   - All Green: ${allGreen}`);

      // Save flags to database - aggregate by taxonomy (take most severe per taxonomy)
      console.log(`Processing ${finalFlags.length} flags for database insertion...`);
      if (finalFlags.length > 0) {
        // Group flags by taxonomy and keep the most severe (RED > YELLOW > GREEN)
        const severityOrder: Record<string, number> = { RED: 3, YELLOW: 2, GREEN: 1 };
        const flagsByTaxonomy = new Map<string, typeof finalFlags[0]>();

        for (const flag of finalFlags) {
          const existing = flagsByTaxonomy.get(flag.taxonomy!);
          const existingSeverity = existing ? severityOrder[existing.status || 'GREEN'] : 0;
          const newSeverity = severityOrder[flag.status || 'GREEN'];

          if (newSeverity > existingSeverity) {
            flagsByTaxonomy.set(flag.taxonomy!, flag);
          }
        }

        const aggregatedFlags = Array.from(flagsByTaxonomy.values());
        console.log(`Aggregated to ${aggregatedFlags.length} unique taxonomy flags`);

        const rows = aggregatedFlags.map((flag) => {
          // norm_hint is now TEXT (no length limit)
          const normHint = flag.normHint || flag.rationale || 'See evidence excerpt for details.';

          // Limit what_it_means to 3 items max (DB constraint)
          let whatItMeans = flag.whatItMeans || ['See evidence excerpt for details.'];
          if (Array.isArray(whatItMeans)) {
            whatItMeans = whatItMeans.slice(0, 3);
          }

          // Limit why_it_matters to 2 items max (DB constraint)
          let whyItMatters = flag.whyItMatters || ['Review this clause carefully.'];
          if (Array.isArray(whyItMatters)) {
            whyItMatters = whyItMatters.slice(0, 2);
          }

          return {
            report_id: reportId,
            taxonomy: flag.taxonomy,
            status: flag.status,
            confidence: flag.confidence,
            evidence_excerpt: typeof flag.evidenceExcerpt === 'string' ? flag.evidenceExcerpt.substring(0, 900) : flag.evidenceExcerpt,
            evidence_offsets: flag.evidenceOffsets,
            rationale: typeof flag.rationale === 'string' ? flag.rationale.substring(0, 500) : (flag.rationale || 'See evidence excerpt.'),
            norm_hint: normHint,
            suggested_rider_type: flag.suggestedRiderType || null,
            what_it_means: whatItMeans,
            why_it_matters: whyItMatters,
          };
        });

        const { error: bulkError } = await supabase.from('flags').insert(rows);
        if (bulkError) {
          console.error('Failed to bulk insert flags:', bulkError);
        } else {
          console.log(`✓ Inserted ${rows.length} flags`);
        }
      }

      // Update report
      await supabase
        .from('reports')
        .update({
          deal_score: dealScore,
          confidence_avg: confidenceAvg,
          all_green_flag: allGreen,
          processing_state: 'REPORT_READY',
          processing_completed_at: new Date().toISOString(),
        })
        .eq('id', reportId);

      // Apply Green Guarantee if applicable
      if (allGreen) {
    await supabase
          .from('credits_ledger')
          .insert({
            user_id: userId,
            delta: 1,
            reason: 'GREEN_REFUND',
            report_id: reportId,
          });
      }

      // Send notification email
      await sendCompletionEmail(userId, reportId, allGreen);

      // Final summary
      const totalTime = Date.now() - pipelineStartTime;
      console.log(`\n${'='.repeat(60)}`);
      console.log(`[PIPELINE COMPLETE] Document ${documentId}`);
      console.log(`  Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}s)`);
      console.log(`  Deal Score: ${dealScore}`);
      console.log(`  Flags: ${finalFlags.length} (RED: ${finalFlags.filter(f => f.status === 'RED').length}, YELLOW: ${finalFlags.filter(f => f.status === 'YELLOW').length}, GREEN: ${finalFlags.filter(f => f.status === 'GREEN').length})`);
      console.log(`  Green Guarantee: ${allGreen ? 'APPLIED (credit refunded)' : 'NOT applied'}`);
      console.log(`${'='.repeat(60)}\n`);
    } catch (error) {
      console.error(`Failed to process document ${documentId}:`, error);

      // Update report with error
      await supabase
        .from('reports')
        .update({
          processing_state: 'FAILED',
          error_message: error instanceof Error ? error.message : 'Unknown error',
        })
        .eq('id', reportId);

      // Refund credit on failure
      try {
        await supabase
          .from('credits_ledger')
          .insert({
            user_id: userId,
            delta: 1,
            reason: 'FAILED_REFUND',
            report_id: reportId,
          });
      } catch (refundErr) {
        console.warn('Failed to record FAILED_REFUND credit:', refundErr);
      }

      throw error;
    }
  },
  { connection: redis }
);

// ============================================
// Helper Functions
// ============================================

async function updateProcessingState(reportId: string, state: ProcessingState) {
  await supabase
    .from('reports')
    .update({ processing_state: state })
    .eq('id', reportId);
}

async function downloadDocument(url: string): Promise<Buffer> {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function performOCR(documentBuffer: Buffer, mimeType: string): Promise<{ text: string; pages: number | null }> {
  const name = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_DOCAI_LOCATION}/processors/${process.env.GOOGLE_DOCAI_PROCESSOR_ID}`;

  const request = {
    name,
    rawDocument: {
      content: documentBuffer.toString('base64'),
      mimeType,
    },
  };

  const [result] = await docAI.processDocument(request);
  const text = (result as any).document?.text || '';
  const pages = ((result as any).document?.pages && (result as any).document?.pages.length) || null;
  return { text, pages };
}

async function redactPII(text: string): Promise<string> {
  const projectId = process.env.GOOGLE_PROJECT_ID;
  const location = process.env.GOOGLE_DLP_LOCATION;

  const infoTypes = [
    { name: 'PERSON_NAME' },
    { name: 'EMAIL_ADDRESS' },
    { name: 'PHONE_NUMBER' },
    { name: 'STREET_ADDRESS' },
    { name: 'CREDIT_CARD_NUMBER' },
  ];

  const request = {
    parent: `projects/${projectId}/locations/${location}`,
    inspectConfig: {
      infoTypes: infoTypes,
    },
    deidentifyConfig: {
      infoTypeTransformations: {
        transformations: [
          {
            infoTypes: infoTypes,
            primitiveTransformation: {
              replaceConfig: {
                newValue: { stringValue: '[REDACTED]' },
              },
            },
          },
        ],
      },
    },
    item: { value: text },
  };

  const [response] = await dlp.deidentifyContent(request);
  return response.item?.value || text;
}

async function extractClauses(text: string): Promise<ExtractedClause[]> {
  // Group matches by taxonomy to ensure all categories get representation
  const clausesByTaxonomy: Map<string, Array<{
    excerpt: string;
    taxonomy: string;
    matchedTerm: string;
    position: number;
    contextSize: number;
  }>> = new Map();

  // Common contract patterns - expanded for better coverage
  const patterns = [
    { regex: /intellectual property|IP|work.{0,20}hire|invention|copyright|power.{0,10}attorney|irrevocable|authorize|assign.{0,20}(right|work|creation)/gi, taxonomy: 'IP_OWNERSHIP' },
    { regex: /payment|compensation|invoice|fee|salary|rate|commission|royalt|residual|remuneration|gross.{0,10}(receipt|earning|income)|net.{0,10}(receipt|earning|income)/gi, taxonomy: 'PAYMENT_TERMS' },
    { regex: /terminat|end.{0,10}(agreement|contract|term)|expir|cancel|notice period|sunset|post.{0,10}term|upon.{0,20}terminat/gi, taxonomy: 'TERMINATION' },
    { regex: /auto.{0,10}renew|evergreen|roll.{0,10}over|automatic.{0,10}(renewal|extension)/gi, taxonomy: 'AUTO_RENEWAL' },
    { regex: /non.{0,10}compet|restrain.{0,10}trade|compete|competitive.{0,10}(activit|business)/gi, taxonomy: 'NON_COMPETE' },
    { regex: /non.{0,10}solicit|poach|hire away|recruit.{0,10}(employee|client|customer)/gi, taxonomy: 'NON_SOLICIT' },
    { regex: /exclusive|sole.{0,10}(represent|agent|right)|worldwide|territory|first.{0,10}refusal|right.{0,10}(of|to).{0,10}(first|last)/gi, taxonomy: 'EXCLUSIVITY' },
    { regex: /liability|damage|loss|responsible|limitation|cap.{0,10}(on|of).{0,10}(liab|damage)|maximum.{0,10}(liab|damage)/gi, taxonomy: 'LIABILITY' },
    { regex: /confidential|proprietary|trade secret|non.{0,10}disclosure|NDA|disparag/gi, taxonomy: 'CONFIDENTIALITY' },
    { regex: /arbitrat|mediati|dispute|litigation|court|jurisdiction|governing.{0,10}law/gi, taxonomy: 'ARBITRATION' },
    { regex: /indemnif|hold.{0,10}harmless|defend|make.{0,10}whole/gi, taxonomy: 'INDEMNIFICATION' },
    { regex: /privacy|personal.{0,10}data|GDPR|CCPA|data.{0,10}protection/gi, taxonomy: 'PRIVACY_DATA' },
  ];

  console.log(`[extractClauses] Analyzing ${text.length} characters...`);

  for (const { regex, taxonomy } of patterns) {
    // Reset regex state for each pattern
    regex.lastIndex = 0;
    let match;
    let matchCount = 0;

    while ((match = regex.exec(text)) !== null) {
      matchCount++;
      // Get larger context (300 chars each side for better understanding)
      const start = Math.max(0, match.index - 300);
      const end = Math.min(text.length, match.index + match[0].length + 300);
      const excerpt = text.substring(start, end).trim();

      if (excerpt.length > 50) {
        if (!clausesByTaxonomy.has(taxonomy)) {
          clausesByTaxonomy.set(taxonomy, []);
        }

        clausesByTaxonomy.get(taxonomy)!.push({
          excerpt: excerpt.substring(0, 900),
          taxonomy,
          matchedTerm: match[0],
          position: match.index,
          contextSize: excerpt.length,
        });
      }
    }

    if (matchCount > 0) {
      console.log(`[extractClauses]   ${taxonomy}: ${matchCount} matches`);
    }
  }

  // Select best clauses from each taxonomy to ensure comprehensive coverage
  const selectedClauses: ExtractedClause[] = [];
  const MAX_PER_TAXONOMY = 3; // Take top 3 from each taxonomy that has matches

  for (const [taxonomy, matches] of clausesByTaxonomy) {
    // Sort by: 1) longer matched term (more specific), 2) larger context
    matches.sort((a, b) => {
      // Prefer longer/more specific matches
      if (b.matchedTerm.length !== a.matchedTerm.length) {
        return b.matchedTerm.length - a.matchedTerm.length;
      }
      // Then prefer larger context
      return b.contextSize - a.contextSize;
    });

    // Deduplicate within taxonomy by checking for overlapping positions
    const uniqueMatches: typeof matches = [];
    for (const match of matches) {
      const overlaps = uniqueMatches.some(
        existing => Math.abs(existing.position - match.position) < 200
      );
      if (!overlaps) {
        uniqueMatches.push(match);
      }
      if (uniqueMatches.length >= MAX_PER_TAXONOMY) break;
    }

    // Add to selected clauses
    for (const match of uniqueMatches) {
      const hash = crypto.createHash('sha256')
        .update(`${match.taxonomy}|${match.matchedTerm}|${match.position}`)
        .digest('hex');

      selectedClauses.push({
        excerpt: match.excerpt,
        taxonomy: match.taxonomy as any,
        hash,
        offsets: { start: match.position, end: match.position + match.matchedTerm.length },
      });
    }
  }

  console.log(`[extractClauses] Selected ${selectedClauses.length} clauses from ${clausesByTaxonomy.size} taxonomies`);

  // Log which taxonomies are represented
  const taxonomyCounts: Record<string, number> = {};
  for (const clause of selectedClauses) {
    taxonomyCounts[clause.taxonomy] = (taxonomyCounts[clause.taxonomy] || 0) + 1;
  }
  console.log(`[extractClauses] Taxonomy distribution:`, taxonomyCounts);

  return selectedClauses;
}

// Simple timeout wrapper to prevent hangs on external API calls
async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

// Helper to make LLM API calls with proper error handling
async function callLLM(
  systemPrompt: string,
  userContent: string,
  label: string
): Promise<any> {
  const requestedModel = process.env.OPENAI_MODEL || 'gpt-5.1';
  const model = requestedModel === 'gpt-5' ? 'gpt-5.1' : requestedModel;
  const isGpt5 = model.includes('gpt-5');
  const reasoningEffort = process.env.OPENAI_REASONING_EFFORT || 'none';
  const maxTokens = isGpt5 ? 32000 : model.includes('gpt-4o') ? 8000 : 4000;

  const requestOptions: any = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    ...(isGpt5 ? { max_completion_tokens: maxTokens } : { max_tokens: maxTokens }),
  };

  if (isGpt5) {
    requestOptions.reasoning_effort = reasoningEffort;
  } else {
    requestOptions.temperature = 0.3;
  }

  console.log(`[LLM] ${label}: Calling ${model}...`);

  const completion = await withTimeout(
    openai.chat.completions.create(requestOptions),
    180000,
    label
  );

  const responseText = completion.choices[0]?.message?.content || '{}';
  let cleanedResponse = responseText.trim();

  // Extract JSON from markdown code blocks if present
  const jsonMatch = cleanedResponse.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) cleanedResponse = jsonMatch[1].trim();

  // Find JSON object boundaries
  const firstBrace = cleanedResponse.indexOf('{');
  const lastBrace = cleanedResponse.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleanedResponse = cleanedResponse.substring(firstBrace, lastBrace + 1);
  }

  return JSON.parse(cleanedResponse);
}

async function analyzeClauses(
  clauses: ExtractedClause[],
  persona: string,
  jurisdiction: string,
  userConcerns?: string[]
): Promise<Partial<Flag>[]> {
  const flags: Partial<Flag>[] = [];
  const VALID_RIDER_TYPES = ['IP_CARVEOUT', 'NON_COMPETE_MODIFICATION', 'PAYMENT_TERMS_ADJUSTMENT', 'TERMINATION_NOTICE', 'LIABILITY_CAP', 'ARBITRATION_OPTOUT'] as const;
  const VALID_PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

  // Check cache for all clauses first
  const uncachedClauses: ExtractedClause[] = [];
  for (const clause of clauses) {
    const cacheKey = `clause:${clause.hash}:${persona}:${jurisdiction}:v4`; // v4 - removed all normHint truncation
    const cached = await redis.get(cacheKey);
    if (cached) {
      flags.push(JSON.parse(cached));
      console.log(`[LLM] ${clause.taxonomy} → CACHED`);
    } else {
      uncachedClauses.push(clause);
    }
  }

  if (uncachedClauses.length === 0) {
    console.log('[LLM] All clauses found in cache!');
    return flags;
  }

  console.log(`[LLM] Analyzing ${uncachedClauses.length} clauses with 3-batch pipeline...`);

  const clausesInput = uncachedClauses.map((c, i) => ({
    index: i,
    taxonomy: c.taxonomy,
    excerpt: c.excerpt.substring(0, 800),
  }));

  try {
    // ========================================
    // BATCH 1: Risk Identification
    // ========================================
    console.log('[LLM] BATCH 1/3: Risk identification...');

    const batch1Prompt = `You are a CONTRACT RISK ANALYST protecting ${persona}s from unfair terms. Your job is to ADVOCATE for the person signing, NOT explain away risks.

CONTEXT: ${persona} in ${jurisdiction} reviewing a contract. Be HONEST about risks.

For EACH clause, provide:
- taxonomy: Copy from input
- status: RED (major risk), YELLOW (concerning), GREEN (fair/balanced)
- confidence: HIGH, MED, or LOW
- whatItMeans: 2-3 bullets explaining what this ACTUALLY means. Be direct about downsides.
- whyItMatters: 1-2 bullets on REAL practical consequences. What could go wrong?
- suggestedRiderType: One of ${VALID_RIDER_TYPES.join(', ')} or null

RISK RULES - Be aggressive:
1. "Common in industry" ≠ acceptable. Many common practices are exploitative.
2. One-sided terms = YELLOW minimum, usually RED
3. Vague language that could be interpreted against ${persona} = RED
4. Missing protections = YELLOW or RED
5. GREEN only if: balanced, mutual obligations, reasonable limits

RED FLAGS (always RED or YELLOW):
- Exclusive worldwide representation without time limits
- IP assignment of pre-existing work
- Payment routed through agent with no audit rights
- Non-competes without limits
- Liability disclaimers without reciprocal protection
- Power of attorney grants
- "Sole and exclusive" without carve-outs
- Tail commissions on pre-termination work

Output JSON: { "flags": [{ "taxonomy": "...", "status": "...", "confidence": "...", "whatItMeans": [...], "whyItMatters": [...], "suggestedRiderType": ... }, ...] }`;

    const batch1Result = await callLLM(batch1Prompt, JSON.stringify({ persona, jurisdiction, clauses: clausesInput }), 'Batch 1 - Risk');
    const batch1Flags = batch1Result.flags || [];
    console.log(`[LLM] Batch 1 complete: ${batch1Flags.length} flags analyzed`);

    // ========================================
    // BATCH 2: Context & Comparison
    // ========================================
    console.log('[LLM] BATCH 2/3: Context & comparison...');

    const batch2Input = batch1Flags.map((f: any, i: number) => ({
      index: i,
      taxonomy: f.taxonomy,
      status: f.status,
      excerpt: clausesInput[i]?.excerpt || '',
    }));

    const batch2Prompt = `You're reviewing contract analysis for a ${persona} in ${jurisdiction}. For each flagged clause, provide CONTEXT about what's wrong and what fair terms look like.

DO NOT normalize bad practices. Explain what's MISSING or WRONG compared to balanced contracts.

For EACH clause:
- taxonomy: Copy from input
- missingProtections: 1-3 specific protections this clause LACKS (e.g., "no audit rights", "no time limit on exclusivity", "no mutual termination")
- fairVersionWouldInclude: 1-3 things a FAIR version would have (e.g., "30-day payment terms", "carve-out for pre-existing IP", "mutual termination with 30 days notice")
- industryComparison: 1 sentence on how this compares to fair industry standards. NOT "this is common" - say what's WRONG.

Examples of good industryComparison:
- "Standard talent agreements cap exclusivity at 1-3 years with performance requirements; this has neither"
- "Fair payment terms include 30-day timelines and audit rights; this routes all money through agent indefinitely"
- "Balanced IP clauses exclude pre-existing work; this captures everything you've ever created"

Output JSON: { "context": [{ "taxonomy": "...", "missingProtections": [...], "fairVersionWouldInclude": [...], "industryComparison": "..." }, ...] }`;

    const batch2Result = await callLLM(batch2Prompt, JSON.stringify({ persona, jurisdiction, clauses: batch2Input }), 'Batch 2 - Context');
    const batch2Context = batch2Result.context || [];
    console.log(`[LLM] Batch 2 complete: ${batch2Context.length} context items`);

    // ========================================
    // BATCH 3: Action Prioritization
    // ========================================
    console.log('[LLM] BATCH 3/3: Action prioritization...');

    const batch3Input = batch1Flags.map((f: any, i: number) => ({
      index: i,
      taxonomy: f.taxonomy,
      status: f.status,
      whatItMeans: f.whatItMeans,
      missingProtections: batch2Context[i]?.missingProtections || [],
    }));

    const batch3Prompt = `You're helping a ${persona} in ${jurisdiction} prioritize what to negotiate in their contract. Given the risks identified, provide ACTION guidance.

For EACH clause:
- taxonomy: Copy from input
- priority: CRITICAL (must fix before signing), HIGH (strongly push back), MEDIUM (try to negotiate), LOW (accept if needed)
- negotiationLeverage: 1-2 specific things they can say or do to negotiate this (e.g., "Ask for 2-year term limit", "Request audit rights clause")
- isDealbreaker: true/false - would you recommend walking away if they won't budge?
- actionRecommendation: 1 sentence - what should they DO about this clause?

Priority guidance:
- CRITICAL: Power of attorney, unlimited IP assignment, no payment protections
- HIGH: Broad exclusivity, one-sided termination, tail commissions
- MEDIUM: Confidentiality scope, liability caps
- LOW: Standard boilerplate, balanced terms

Output JSON: { "actions": [{ "taxonomy": "...", "priority": "...", "negotiationLeverage": [...], "isDealbreaker": true/false, "actionRecommendation": "..." }, ...] }`;

    const batch3Result = await callLLM(batch3Prompt, JSON.stringify({ persona, jurisdiction, clauses: batch3Input }), 'Batch 3 - Actions');
    const batch3Actions = batch3Result.actions || [];
    console.log(`[LLM] Batch 3 complete: ${batch3Actions.length} action items`);

    // ========================================
    // Merge all batches into final flags
    // ========================================
    console.log('[LLM] Merging batch results...');

    for (let i = 0; i < uncachedClauses.length; i++) {
      const clause = uncachedClauses[i];
      const b1 = batch1Flags[i] || {};
      const b2 = batch2Context[i] || {};
      const b3 = batch3Actions[i] || {};

      // Validate fields
      const validStatuses = ['RED', 'YELLOW', 'GREEN'];
      const status = validStatuses.includes(b1.status) ? b1.status : 'YELLOW';

      const validConfidences = ['HIGH', 'MED', 'LOW'];
      const confidence = validConfidences.includes(b1.confidence) ? b1.confidence : 'MED';

      type RiderType = typeof VALID_RIDER_TYPES[number];
      const riderTypeValue = b1.suggestedRiderType as string | null | undefined;
      const validRiderType: RiderType | undefined =
        riderTypeValue && (VALID_RIDER_TYPES as readonly string[]).includes(riderTypeValue)
          ? (riderTypeValue as RiderType)
          : undefined;

      const priority = VALID_PRIORITIES.includes(b3.priority) ? b3.priority : 'MEDIUM';

      // Build normHint from batch 2 industryComparison
      const normHint = b2.industryComparison || 'Review this clause with a lawyer';

      const flag: Partial<Flag> = {
        taxonomy: clause.taxonomy,
        status,
        confidence,
        evidenceExcerpt: clause.excerpt,
        evidenceOffsets: clause.offsets,
        rationale: normHint,
        normHint: normHint,
        suggestedRiderType: validRiderType,
        // Batch 1
        whatItMeans: b1.whatItMeans || ['Review this clause carefully.'],
        whyItMatters: b1.whyItMatters || ['Consult a lawyer if unsure.'],
        // Batch 2
        missingProtections: b2.missingProtections || [],
        fairVersionWouldInclude: b2.fairVersionWouldInclude || [],
        industryComparison: b2.industryComparison || '',
        // Batch 3
        priority,
        negotiationLeverage: b3.negotiationLeverage || [],
        isDealbreaker: b3.isDealbreaker === true,
        actionRecommendation: b3.actionRecommendation || '',
      };

      console.log(`[LLM] ${clause.taxonomy} → ${status} (${confidence}) | Priority: ${priority}${b3.isDealbreaker ? ' ⚠️ DEALBREAKER' : ''}`);
      flags.push(flag);

      // Cache with v4 key (no normHint truncation)
      const cacheKey = `clause:${clause.hash}:${persona}:${jurisdiction}:v4`;
      await redis.set(cacheKey, JSON.stringify(flag), 'EX', 86400 * 180);
    }

    console.log('[LLM] 3-batch pipeline complete!');

  } catch (error: any) {
    console.error(`[LLM] Multi-batch analysis failed:`, error.message);

    // Fallback: return YELLOW flags for all uncached clauses
    for (const clause of uncachedClauses) {
      flags.push({
        taxonomy: clause.taxonomy,
        status: 'YELLOW',
        confidence: 'LOW',
        evidenceExcerpt: clause.excerpt,
        evidenceOffsets: clause.offsets,
        rationale: 'Analysis unavailable - review manually',
        normHint: 'Analysis unavailable - review manually',
        whatItMeans: ['Could not analyze this clause automatically.', 'Please review the excerpt manually.'],
        whyItMatters: ['Manual review recommended.'],
        priority: 'MEDIUM',
        isDealbreaker: false,
      });
    }
  }

  return flags;
}

async function applyJurisdictionRules(
  flags: Partial<Flag>[],
  jurisdiction: string,
  persona: string
): Promise<Partial<Flag>[]> {
  // Apply jurisdiction-specific rules
  const rules = [
    {
      jurisdiction: 'CA-ON',
      persona: 'EMPLOYEE',
      taxonomy: 'NON_COMPETE',
      override: {
        status: 'RED' as const,
        normHint: 'Employment non-competes generally banned in Ontario (2021)',
      },
    },
    {
      jurisdiction: 'US-CA',
      taxonomy: 'NON_COMPETE',
      override: {
        status: 'RED' as const,
        normHint: 'Non-competes largely void under CA law',
      },
    },
    {
      jurisdiction: 'US-CA',
      persona: 'EMPLOYEE',
      taxonomy: 'EXCLUSIVITY',
      override: {
        status: 'YELLOW' as const,
        normHint: 'Exclusive employment/representation can limit opportunities; scrutinize scope/duration',
      },
    },
    {
      jurisdiction: 'US-CA',
      persona: 'EMPLOYEE',
      taxonomy: 'IP_OWNERSHIP',
      override: {
        status: 'YELLOW' as const,
        normHint: 'Broad IP assignment may capture preexisting work; seek carve-outs',
      },
    },
    {
      jurisdiction: 'US-CA',
      persona: 'EMPLOYEE',
      taxonomy: 'AUTO_RENEWAL',
      override: {
        status: 'YELLOW' as const,
        normHint: 'Auto-renewal terms require clear opt-out; watch notice windows',
      },
    },
  ];

  for (const flag of flags) {
    const applicableRule = rules.find(
      (r) =>
        r.jurisdiction === jurisdiction &&
        (!r.persona || r.persona === persona) &&
        r.taxonomy === flag.taxonomy
    );

    if (applicableRule) {
      Object.assign(flag, applicableRule.override);
    }
  }

  return flags;
}

function calculateScores(flags: Partial<Flag>[]): {
  dealScore: number;
  confidenceAvg: number;
  allGreen: boolean;
} {
  if (flags.length === 0) {
    // No extracted clauses/flags; treat as unknown quality rather than perfect
    return { dealScore: 85, confidenceAvg: 0.6, allGreen: false };
  }

  const allGreen = flags.every((f) => f.status === 'GREEN');

  // Calculate deal score (0-100) - default to YELLOW score if status invalid
  const statusScores: Record<string, number> = { GREEN: 100, YELLOW: 60, RED: 20 };
  const dealScore = Math.round(
    flags.reduce((sum, f) => sum + (statusScores[f.status || 'YELLOW'] || 60), 0) / flags.length
  );

  // Calculate average confidence - default to MED if confidence invalid
  const confidenceScores: Record<string, number> = { HIGH: 1, MED: 0.6, LOW: 0.3 };
  const confidenceAvg =
    flags.reduce((sum, f) => sum + (confidenceScores[f.confidence || 'MED'] || 0.6), 0) / flags.length;

  return { dealScore, confidenceAvg, allGreen };
}

async function sendCompletionEmail(userId: string, reportId: string, allGreen: boolean) {
  try {
    // Get user email
    const { data: user } = await supabase
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();

    if (!user) return;

    const subject = allGreen
      ? '✅ Your contract looks good - No issues found!'
      : '📋 Your contract analysis is ready';

    const htmlBody = `
      <h2>Your Clever Term report is ready</h2>
      ${
        allGreen
          ? '<p><strong>Great news!</strong> We found no issues in your contract. The Green Guarantee has been applied - no charge for this report!</p>'
          : '<p>We\'ve completed analyzing your contract. View your full report to see our findings.</p>'
      }
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/report/${reportId}">View Your Report</a></p>
      <p>Questions? Reply to this email or visit our FAQ.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        Clever Term provides educational information, not legal advice. Always consult with a qualified attorney for legal matters.
      </p>
    `;

    await postmark.sendEmail({
      From: process.env.POSTMARK_FROM_EMAIL!,
      To: user.email,
      Subject: subject,
      HtmlBody: htmlBody,
    });
  } catch (error) {
    console.error('Failed to send completion email:', error);
    // Don't throw - email failure shouldn't break processing
  }
}

// ============================================
// Start Worker
// ============================================

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log('Worker started and listening for jobs...');

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing worker...');
  await worker.close();
  await redis.disconnect();
  process.exit(0);
});
