import * as dotenv from 'dotenv';
// Load environment variables from .env in development only
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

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
} from '@lumdeal/db';
import type {
  ProcessingJobData,
  ExtractedClause,
  LLMAnalysisResponse,
  Flag,
  ProcessingState,
} from '@lumdeal/types';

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
      const buf = Buffer.from(b64, 'base64');
      require('fs').writeFileSync(filePath, buf);
      process.env.GOOGLE_APPLICATION_CREDENTIALS = filePath;
      return filePath;
    } catch (e) {
      console.error('Failed to write Google credentials file:', e);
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
    const { documentId, userId, reportId, persona, jurisdiction, userConcerns } = job.data;

    console.log(`Processing document ${documentId} for user ${userId}`);

    try {
      // Update processing state
      await updateProcessingState(reportId, 'OCR_STARTED');

      // Step 1: Download document from storage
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

      // Step 2: OCR with Google Document AI
      await updateProcessingState(reportId, 'OCR_DONE');
      const extractedText = await performOCR(documentBuffer, document.mime_type);

      // Step 3: PII Redaction with Google DLP
      await updateProcessingState(reportId, 'REDACTING');
      const redactedText = await redactPII(extractedText);
      await updateProcessingState(reportId, 'REDACTED');

      // Step 4: Extract clauses
      await updateProcessingState(reportId, 'EXTRACTING');
      const clauses = await extractClauses(redactedText);
      await updateProcessingState(reportId, 'EXTRACTED');

      // Step 5: Analyze clauses with OpenAI
      await updateProcessingState(reportId, 'LLM_PROCESSING');
      const flags = await analyzeClauses(clauses, persona, jurisdiction, userConcerns);
      await updateProcessingState(reportId, 'LLM_DONE');

      // Step 6: Apply jurisdiction-specific rules
      await updateProcessingState(reportId, 'RULES_APPLYING');
      const finalFlags = await applyJurisdictionRules(flags, jurisdiction, persona);
      await updateProcessingState(reportId, 'RULES_APPLIED');

      // Step 7: Calculate deal score and save results
      const { dealScore, confidenceAvg, allGreen } = calculateScores(finalFlags);

      // Save flags to database
      for (const flag of finalFlags) {
        await supabase.from('flags').insert({
          report_id: reportId,
          taxonomy: flag.taxonomy,
          status: flag.status,
          confidence: flag.confidence,
          evidence_excerpt: flag.evidenceExcerpt,
          evidence_offsets: flag.evidenceOffsets,
          rationale: flag.rationale,
          norm_hint: flag.normHint,
          suggested_rider_type: flag.suggestedRiderType,
          what_it_means: flag.whatItMeans,
          why_it_matters: flag.whyItMatters,
        });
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

      console.log(`Completed processing document ${documentId}`);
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

async function performOCR(documentBuffer: Buffer, mimeType: string): Promise<string> {
  const name = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_DOCAI_LOCATION}/processors/${process.env.GOOGLE_DOCAI_PROCESSOR_ID}`;

  const request = {
    name,
    rawDocument: {
      content: documentBuffer.toString('base64'),
      mimeType,
    },
  };

  const [result] = await docAI.processDocument(request);
  return result.document?.text || '';
}

async function redactPII(text: string): Promise<string> {
  const projectId = process.env.GOOGLE_PROJECT_ID;
  const location = process.env.GOOGLE_DLP_LOCATION;

  const request = {
    parent: `projects/${projectId}/locations/${location}`,
    deidentifyConfig: {
      infoTypeTransformations: {
        transformations: [
          {
            infoTypes: [
              { name: 'PERSON_NAME' },
              { name: 'EMAIL_ADDRESS' },
              { name: 'PHONE_NUMBER' },
              { name: 'STREET_ADDRESS' },
              { name: 'CREDIT_CARD_NUMBER' },
            ],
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
  const clauses: ExtractedClause[] = [];

  // Common contract patterns
  const patterns = [
    { regex: /intellectual property|IP|work.{0,20}hire|invention|copyright/gi, taxonomy: 'IP_OWNERSHIP' },
    { regex: /payment|compensation|invoice|fee|salary|rate/gi, taxonomy: 'PAYMENT_TERMS' },
    { regex: /terminat|end|expir|cancel|notice period/gi, taxonomy: 'TERMINATION' },
    { regex: /auto.{0,10}renew|evergreen|roll.{0,10}over/gi, taxonomy: 'AUTO_RENEWAL' },
    { regex: /non.{0,10}compet|restrain.{0,10}trade|compete/gi, taxonomy: 'NON_COMPETE' },
    { regex: /non.{0,10}solicit|poach|hire away/gi, taxonomy: 'NON_SOLICIT' },
    { regex: /exclusive|sole|only/gi, taxonomy: 'EXCLUSIVITY' },
    { regex: /liability|damage|loss|responsible/gi, taxonomy: 'LIABILITY' },
    { regex: /confidential|proprietary|trade secret/gi, taxonomy: 'CONFIDENTIALITY' },
    { regex: /arbitrat|mediati|dispute|litigation/gi, taxonomy: 'ARBITRATION' },
    { regex: /indemnif|hold harmless|defend/gi, taxonomy: 'INDEMNIFICATION' },
    { regex: /privacy|personal.{0,10}data|GDPR|CCPA/gi, taxonomy: 'PRIVACY_DATA' },
  ];

  for (const { regex, taxonomy } of patterns) {
    let match;
    while ((match = regex.exec(text)) !== null) {
      const start = Math.max(0, match.index - 150);
      const end = Math.min(text.length, match.index + match[0].length + 150);
      const excerpt = text.substring(start, end).trim();

      if (excerpt.length > 50) {
        const hash = crypto.createHash('sha256')
          .update(excerpt.toLowerCase() + taxonomy + 'US-CA' + 'EMPLOYEE')
          .digest('hex');

        clauses.push({
          excerpt: excerpt.substring(0, 900),
          taxonomy: taxonomy as any,
          hash,
          offsets: { start: match.index, end: match.index + match[0].length },
        });
      }
    }
  }

  // Deduplicate by hash
  const uniqueClauses = Array.from(
    new Map(clauses.map((c) => [c.hash, c])).values()
  );

  return uniqueClauses.slice(0, 12); // Limit to 12 most relevant clauses
}

async function analyzeClauses(
  clauses: ExtractedClause[],
  persona: string,
  jurisdiction: string,
  userConcerns?: string[]
): Promise<Partial<Flag>[]> {
  const flags: Partial<Flag>[] = [];

  for (const clause of clauses) {
    try {
      // Check cache first
      const cacheKey = `clause:${clause.hash}`;
      const cached = await redis.get(cacheKey);

      if (cached) {
        flags.push(JSON.parse(cached));
        continue;
      }

      // Analyze with OpenAI
      const systemPrompt = `You are a contract analysis assistant. Analyze the clause excerpt and provide:
- Status: RED (significant concern), YELLOW (minor concern), GREEN (standard/no concern)
- Confidence: HIGH (clear pattern), MED (some ambiguity), LOW (unclear/complex)
- What it means: 2-3 bullets in plain English for ${persona} in ${jurisdiction}
- Why it matters: Practical implications
- Suggested rider type (if applicable): IP_CARVEOUT, NON_COMPETE_MODIFICATION, etc.
- Norm hint: Short context on what's typical (<180 chars)

CRITICAL:
- You provide educational information, NOT legal advice
- If unsure, choose LOW confidence and suggest talking to a lawyer
- Never invent legal rules; focus on plain-language explanation
- Output MUST be valid JSON matching the schema`;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: JSON.stringify({
              taxonomy: clause.taxonomy,
              persona,
              jurisdiction,
              userConcerns,
              redactedExcerpt: clause.excerpt,
            }),
          },
        ],
        response_format: { type: 'json_object' },
        max_completion_tokens: parseInt(process.env.OPENAI_MAX_TOKENS_OUTPUT || '450'),
        temperature: 0.3,
      });

      const analysis = JSON.parse(
        completion.choices[0].message.content || '{}'
      ) as LLMAnalysisResponse;

      const flag: Partial<Flag> = {
        taxonomy: clause.taxonomy,
        status: analysis.status,
        confidence: analysis.confidence,
        evidenceExcerpt: clause.excerpt,
        evidenceOffsets: clause.offsets,
        rationale: analysis.normHint,
        normHint: analysis.normHint,
        suggestedRiderType: analysis.suggestedRiderType || undefined,
        whatItMeans: analysis.whatItMeans,
        whyItMatters: analysis.whyItMatters,
      };

      flags.push(flag);

      // Cache the result
      await redis.set(cacheKey, JSON.stringify(flag), 'EX', 86400 * 180); // 180 days
    } catch (error) {
      console.error(`Failed to analyze clause:`, error);
      // Continue with other clauses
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
    return { dealScore: 100, confidenceAvg: 1, allGreen: true };
  }

  const allGreen = flags.every((f) => f.status === 'GREEN');

  // Calculate deal score (0-100)
  const statusScores = { GREEN: 100, YELLOW: 60, RED: 20 };
  const dealScore = Math.round(
    flags.reduce((sum, f) => sum + statusScores[f.status!], 0) / flags.length
  );

  // Calculate average confidence
  const confidenceScores = { HIGH: 1, MED: 0.6, LOW: 0.3 };
  const confidenceAvg =
    flags.reduce((sum, f) => sum + confidenceScores[f.confidence!], 0) / flags.length;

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
      <h2>Your Lumdeal report is ready</h2>
      ${
        allGreen
          ? '<p><strong>Great news!</strong> We found no issues in your contract. The Green Guarantee has been applied - no charge for this report!</p>'
          : '<p>We\'ve completed analyzing your contract. View your full report to see our findings.</p>'
      }
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/report/${reportId}">View Your Report</a></p>
      <p>Questions? Reply to this email or visit our FAQ.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        Lumdeal provides educational information, not legal advice. Always consult with a qualified attorney for legal matters.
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
