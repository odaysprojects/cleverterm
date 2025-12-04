/**
 * End-to-end test script for Clever Term
 * Tests the worker pipeline directly (bypasses auth)
 */
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import { randomUUID } from 'crypto';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const API_URL = process.env.API_URL || 'http://localhost:4000';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function main() {
  console.log('🧪 Starting E2E test (direct worker test)...\n');

  // 1. Create a test user directly in the users table (bypass auth)
  console.log('1️⃣ Setting up test user...');
  const testUserId = randomUUID();
  const testEmail = `test-${Date.now()}@cleverterm.local`;

  const { error: userError } = await supabase
    .from('users')
    .insert({
      id: testUserId,
      email: testEmail,
      region: 'US-CA',
      persona_defaults: { persona: 'CONTRACTOR' },
    });

  if (userError) {
    console.error('   ❌ User creation failed:', userError.message);
    throw userError;
  }
  console.log(`   Created user: ${testUserId}`);

  // 2. Add credits for the user
  console.log('\n2️⃣ Adding test credits...');
  const { error: creditError } = await supabase
    .from('credits_ledger')
    .insert({
      user_id: testUserId,
      delta: 10,
      reason: 'STARTER_PACK',
    });

  if (creditError) {
    console.error('   ⚠️ Credit error:', creditError.message);
  } else {
    console.log('   Added 10 credits');
  }

  // 3. Upload PDF to storage
  console.log('\n3️⃣ Uploading PDF to storage...');
  const pdfPath = '/Users/odaybrahem/Desktop/TALENT AGENCY AGREEMENT-template 2024.pdf';
  const pdfBuffer = fs.readFileSync(pdfPath);
  const fileName = `${testUserId}/${Date.now()}-talent-agency-agreement.pdf`;

  // Ensure bucket exists (worker uses 'documents' bucket)
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(b => b.name === 'documents');
  if (!bucketExists) {
    console.log('   Creating documents bucket...');
    const { error: bucketError } = await supabase.storage.createBucket('documents', {
      public: false,
      fileSizeLimit: 20971520, // 20MB
      allowedMimeTypes: ['application/pdf'],
    });
    if (bucketError && !bucketError.message.includes('already exists')) {
      console.error('   ❌ Bucket creation failed:', bucketError.message);
      throw bucketError;
    }
  }

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true,
    });

  if (uploadError) {
    console.error('   ❌ Upload failed:', uploadError.message);
    throw uploadError;
  }
  console.log(`   Uploaded: ${uploadData.path}`);

  // 4. Create document record
  console.log('\n4️⃣ Creating document record...');
  const { data: doc, error: docError } = await supabase
    .from('documents')
    .insert({
      user_id: testUserId,
      file_name: 'TALENT AGENCY AGREEMENT-template 2024.pdf',
      size_bytes: pdfBuffer.length,
      mime_type: 'application/pdf',
      storage_path: fileName,
      sha256: `test${Date.now()}${Math.random().toString(36).substring(7)}`.substring(0, 64),
      pages: 10, // Estimated - will be updated by worker
    })
    .select()
    .single();

  if (docError) {
    console.error('   ❌ Document creation failed:', docError.message);
    throw docError;
  }
  console.log(`   Document ID: ${doc.id}`);

  // 5. Create report and queue job directly
  console.log('\n5️⃣ Creating report and queueing job...');

  const { data: report, error: reportError } = await supabase
    .from('reports')
    .insert({
      document_id: doc.id,
      user_id: testUserId,
      persona: 'CONTRACTOR',
      jurisdiction: 'US-CA',
      processing_state: 'QUEUED',
      deal_score: 0, // Will be calculated by worker
    })
    .select()
    .single();

  if (reportError) {
    console.error('   ❌ Report creation failed:', reportError.message);
    throw reportError;
  }
  console.log(`   Report ID: ${report.id}`);

  // Charge credit
  await supabase
    .from('credits_ledger')
    .insert({
      user_id: testUserId,
      delta: -1,
      reason: 'REPORT_CHARGE',
      report_id: report.id,
    });
  console.log('   Charged 1 credit');

  // Queue job via Redis directly
  const Redis = require('ioredis');
  const redis = new Redis(process.env.REDIS_URL);

  const jobData = {
    name: 'processDocument',
    data: {
      reportId: report.id,
      documentId: doc.id,
      userId: testUserId,
      storagePath: fileName,
      persona: 'CONTRACTOR',
      jurisdiction: 'US-CA',
    },
    opts: {
      jobId: `job-${report.id}`,
      removeOnComplete: true,
      removeOnFail: false,
    },
  };

  // Use BullMQ properly
  const { Queue } = require('bullmq');
  const queue = new Queue('documents', { connection: redis });

  await queue.add('processDocument', jobData.data, jobData.opts);
  console.log('   Job queued for processing');

  // 6. Poll for completion
  console.log('\n6️⃣ Waiting for processing...');
  const reportId = report.id;
  let attempts = 0;
  const maxAttempts = 180; // 6 minutes max (19 clauses × ~15s each = ~5 min)

  while (attempts < maxAttempts) {
    const { data: updatedReport } = await supabase
      .from('reports')
      .select('processing_state, deal_score, all_green_flag, error_message')
      .eq('id', reportId)
      .single();

    if (!updatedReport) {
      console.log('   Report not found...');
      await sleep(2000);
      attempts++;
      continue;
    }

    const state = updatedReport.processing_state;
    process.stdout.write(`\r   Status: ${state}                              `);

    if (state === 'REPORT_READY') {
      console.log('\n\n✅ Processing complete!');
      console.log(`   Deal Score: ${updatedReport.deal_score}`);
      console.log(`   All Green: ${updatedReport.all_green_flag}`);

      // Get flags
      const { data: flags } = await supabase
        .from('flags')
        .select('taxonomy, status, confidence, what_it_means')
        .eq('report_id', reportId);

      console.log(`\n   Flags found: ${flags?.length || 0}`);
      flags?.forEach((f: any) => {
        const icon = f.status === 'RED' ? '🔴' : f.status === 'YELLOW' ? '🟡' : '🟢';
        console.log(`   ${icon} ${f.taxonomy} (${f.confidence})`);
      });

      break;
    }

    if (state === 'FAILED') {
      console.log('\n\n❌ Processing failed!');
      console.log(`   Error: ${updatedReport.error_message}`);
      break;
    }

    await sleep(2000);
    attempts++;
  }

  if (attempts >= maxAttempts) {
    console.log('\n\n⚠️ Timeout waiting for processing');
  }

  // Final balance
  const { data: finalLedger } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', testUserId);

  const finalBalance = finalLedger?.reduce((sum: number, row: any) => sum + row.delta, 0) || 0;
  console.log(`\n💰 Final credit balance: ${finalBalance}`);

  // Cleanup
  await redis.quit();
  await queue.close();

  console.log('\n🏁 Test complete!');
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(console.error);
