/**
 * Unit tests for each pipeline stage
 * Tests data flow and validation at each step
 */
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import * as fs from 'fs';
import * as crypto from 'crypto';

// ============ STAGE 1: PDF TO TEXT (OCR) ============
async function testOCR(pdfPath: string): Promise<string> {
  console.log('\n========== STAGE 1: OCR ==========');
  console.log('Input: PDF file at', pdfPath);

  const { DocumentProcessorServiceClient } = await import('@google-cloud/documentai');
  const client = new DocumentProcessorServiceClient();

  const pdfBuffer = fs.readFileSync(pdfPath);
  console.log('PDF size:', pdfBuffer.length, 'bytes');

  const processorName = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_DOCAI_LOCATION}/processors/${process.env.GOOGLE_DOCAI_PROCESSOR_ID}`;
  console.log('Processor:', processorName);

  const request = {
    name: processorName,
    rawDocument: {
      content: pdfBuffer.toString('base64'),
      mimeType: 'application/pdf',
    },
  };

  const [result] = await client.processDocument(request);
  const text = result.document?.text || '';

  console.log('\nOCR Output:');
  console.log('- Total characters:', text.length);
  console.log('- First 500 chars:', text.substring(0, 500));
  console.log('- Last 200 chars:', text.substring(text.length - 200));

  return text;
}

// ============ STAGE 2: CLAUSE EXTRACTION ============
interface ExtractedClause {
  excerpt: string;
  taxonomy: string;
  hash: string;
  offsets: { start: number; end: number };
}

function testClauseExtraction(text: string): ExtractedClause[] {
  console.log('\n========== STAGE 2: CLAUSE EXTRACTION ==========');
  console.log('Input: Text with', text.length, 'characters');

  const clauses: ExtractedClause[] = [];

  const patterns = [
    { regex: /intellectual property|IP|work.{0,20}hire|invention|copyright|power.{0,10}attorney|irrevocable|authorize/gi, taxonomy: 'IP_OWNERSHIP' },
    { regex: /payment|compensation|invoice|fee|salary|rate|commission|royalt|residual/gi, taxonomy: 'PAYMENT_TERMS' },
    { regex: /terminat|end|expir|cancel|notice period|sunset|post.{0,10}term/gi, taxonomy: 'TERMINATION' },
    { regex: /auto.{0,10}renew|evergreen|roll.{0,10}over/gi, taxonomy: 'AUTO_RENEWAL' },
    { regex: /non.{0,10}compet|restrain.{0,10}trade|compete/gi, taxonomy: 'NON_COMPETE' },
    { regex: /non.{0,10}solicit|poach|hire away/gi, taxonomy: 'NON_SOLICIT' },
    { regex: /exclusive|sole.{0,10}(represent|agent|right)|worldwide|territory/gi, taxonomy: 'EXCLUSIVITY' },
    { regex: /liability|damage|loss|responsible|limitation/gi, taxonomy: 'LIABILITY' },
    { regex: /confidential|proprietary|trade secret/gi, taxonomy: 'CONFIDENTIALITY' },
    { regex: /arbitrat|mediati|dispute|litigation/gi, taxonomy: 'ARBITRATION' },
    { regex: /indemnif|hold harmless|defend/gi, taxonomy: 'INDEMNIFICATION' },
    { regex: /privacy|personal.{0,10}data|GDPR|CCPA/gi, taxonomy: 'PRIVACY_DATA' },
  ];

  console.log('\nSearching for patterns...');

  for (const { regex, taxonomy } of patterns) {
    let match;
    let count = 0;
    // Reset regex state
    regex.lastIndex = 0;

    while ((match = regex.exec(text)) !== null) {
      count++;
      const start = Math.max(0, match.index - 150);
      const end = Math.min(text.length, match.index + match[0].length + 150);
      const excerpt = text.substring(start, end).trim();

      if (excerpt.length > 50) {
        const hash = crypto.createHash('sha256')
          .update(`${excerpt.toLowerCase()}|${taxonomy}`)
          .digest('hex');

        clauses.push({
          excerpt: excerpt.substring(0, 900),
          taxonomy,
          hash,
          offsets: { start: match.index, end: match.index + match[0].length },
        });
      }
    }
    if (count > 0) {
      console.log(`  ${taxonomy}: ${count} matches`);
    }
  }

  // Deduplicate by hash
  const uniqueClauses = Array.from(
    new Map(clauses.map((c) => [c.hash, c])).values()
  );

  console.log('\nExtracted clauses:');
  console.log('- Raw matches:', clauses.length);
  console.log('- After dedup:', uniqueClauses.length);

  // Show each clause
  const limited = uniqueClauses.slice(0, 12);
  limited.forEach((c, i) => {
    console.log(`\n[${i + 1}] ${c.taxonomy}`);
    console.log('    Excerpt:', c.excerpt.substring(0, 100) + '...');
  });

  return limited;
}

// ============ STAGE 3: LLM ANALYSIS ============
async function testLLMAnalysis(clauses: ExtractedClause[], persona: string, jurisdiction: string) {
  console.log('\n========== STAGE 3: LLM ANALYSIS ==========');
  console.log('Input:', clauses.length, 'clauses');
  console.log('Persona:', persona);
  console.log('Jurisdiction:', jurisdiction);

  const OpenAI = (await import('openai')).default;
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const flags: any[] = [];

  for (let i = 0; i < clauses.length; i++) {
    const clause = clauses[i];
    console.log(`\nAnalyzing clause ${i + 1}/${clauses.length}: ${clause.taxonomy}`);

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
- Output MUST be valid JSON matching this schema:
{
  "status": "RED" | "YELLOW" | "GREEN",
  "confidence": "HIGH" | "MED" | "LOW",
  "what_it_means": ["bullet1", "bullet2"],
  "why_it_matters": ["bullet1"],
  "suggested_rider_type": "TYPE" | null,
  "norm_hint": "short text",
  "rationale": "explanation"
}

RISK BIAS:
- Be conservative: avoid GREEN unless the language is clearly standard and balanced.
- Prefer YELLOW if there is any potential risk or asymmetry for the ${persona}.`;

    const userContent = JSON.stringify({
      taxonomy: clause.taxonomy,
      persona,
      jurisdiction,
      redactedExcerpt: clause.excerpt,
    });

    console.log('  User content length:', userContent.length);

    const requestedModel = process.env.OPENAI_MODEL || 'gpt-4o';
    console.log('  Model:', requestedModel);

    try {
      let result: any;

      if (requestedModel.includes('gpt-5')) {
        console.log('  Using Responses API...');
        const inputText = `${systemPrompt}\n\n${userContent}`;

        const response = await openai.responses.create({
          model: requestedModel,
          input: inputText,
          reasoning: { effort: 'low' },
          max_output_tokens: 1000,
          text: { format: { type: 'json_object' } },
        });

        console.log('  Response received, output_text length:', response.output_text?.length);
        result = JSON.parse(response.output_text || '{}');
      } else {
        console.log('  Using Chat Completions API...');
        const completion = await openai.chat.completions.create({
          model: requestedModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 1000,
          temperature: 0.3,
        });

        const content = completion.choices[0]?.message?.content || '{}';
        console.log('  Response received, content length:', content.length);
        result = JSON.parse(content);
      }

      console.log('  Status:', result.status);
      console.log('  Confidence:', result.confidence);
      console.log('  What it means:', result.what_it_means?.slice(0, 2));

      flags.push({
        taxonomy: clause.taxonomy,
        ...result,
        evidence_excerpt: clause.excerpt,
      });

    } catch (error: any) {
      console.error('  ERROR:', error.message);
      if (error.error) {
        console.error('  API Error:', JSON.stringify(error.error, null, 2));
      }
    }
  }

  return flags;
}

// ============ MAIN TEST RUNNER ============
async function main() {
  console.log('='.repeat(60));
  console.log('PIPELINE STAGE TESTS');
  console.log('='.repeat(60));

  const pdfPath = '/Users/odaybrahem/Desktop/TALENT AGENCY AGREEMENT-template 2024.pdf';

  // Stage 1: OCR
  const text = await testOCR(pdfPath);

  // Stage 2: Clause Extraction
  const clauses = testClauseExtraction(text);

  // Stage 3: LLM Analysis (test with first 3 clauses to save time/cost)
  const testClauses = clauses.slice(0, 3);
  const flags = await testLLMAnalysis(testClauses, 'CONTRACTOR', 'US-CA');

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log('OCR: Extracted', text.length, 'characters');
  console.log('Clauses: Found', clauses.length, 'unique clauses');
  console.log('Flags analyzed:', flags.length);

  flags.forEach((f, i) => {
    const icon = f.status === 'RED' ? 'RED' : f.status === 'YELLOW' ? 'YEL' : 'GRN';
    console.log(`  [${icon}] ${f.taxonomy}: ${f.what_it_means?.[0] || 'N/A'}`);
  });

  // Compare with expected flags
  console.log('\n' + '='.repeat(60));
  console.log('EXPECTED FLAGS (Manual Analysis)');
  console.log('='.repeat(60));
  console.log('[RED] Power of Attorney (3.4) - Agency can request POA');
  console.log('[RED] Sole/Exclusive worldwide (1.1) - Very broad exclusivity');
  console.log('[RED] Commission regardless of effort (4.1) - Pay even if they didnt get the work');
  console.log('[RED] Irrevocable authority (3.2) - Cannot revoke during term');
  console.log('[YEL] Payment control (3.1) - They collect/endorse your checks');
  console.log('[RED] Post-termination commission (7.3) - Vague sunset clause');
  console.log('[RED] Spin-off commission forever (8.2b) - Commission on all sequels');
}

main().catch(console.error);
