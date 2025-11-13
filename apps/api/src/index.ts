import * as dotenv from 'dotenv';
// Load environment variables from .env in development only
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { createSupabaseServiceClient } from '@lumdeal/db';
import { z } from 'zod';
import type { ProcessingJobData, UploadRequest, ProcessDocumentRequest } from '@lumdeal/types';
import { PersonaEnum, TaxonomyEnum } from '@lumdeal/types';

// Initialize Fastify
const app = fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty' }
      : undefined,
  },
});

// Initialize Redis and BullMQ
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});
const documentQueue = new Queue<ProcessingJobData>('documents', {
  connection: redis,
});

// Register plugins
app.register(cors, {
  origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  credentials: true,
});

app.register(helmet, {
  contentSecurityPolicy: false, // We'll handle CSP in Next.js
});

app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// Health check endpoint
app.get('/health', async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  };
});

// ============================================
// Document Processing Endpoints
// ============================================

// Start document processing
app.post('/documents/:documentId/process', async (request, reply) => {
  const params = z.object({
    documentId: z.string().uuid(),
  }).parse(request.params);

  const body = z.object({
    persona: PersonaEnum,
    jurisdiction: z.string(),
    userConcerns: z.array(TaxonomyEnum).optional(),
  }).parse(request.body);

  const { documentId } = params;
  const { persona, jurisdiction, userConcerns } = body;

  // Get authenticated user from header
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  const supabase = createSupabaseServiceClient();

  // Verify the user owns the document
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return reply.code(401).send({ error: 'Invalid token' });
  }

  const userId = authData.user.id;

  // Verify document ownership
  const { data: document, error: docError } = await supabase
    .from('documents')
    .select('id')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (docError || !document) {
    return reply.code(404).send({ error: 'Document not found' });
  }

  // Check user has credits
  const { data: credits } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', userId);

  const creditBalance = credits?.reduce((sum: number, c: any) => sum + c.delta, 0) || 0;

  if (creditBalance < 1) {
    return reply.code(402).send({ error: 'Insufficient credits' });
  }

  // Create report record
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .insert({
      user_id: userId,
      document_id: documentId,
      persona,
      jurisdiction,
      deal_score: 0,
      confidence_avg: 0,
      processing_state: 'QUEUED',
      all_green_flag: false,
    })
    .select()
    .single();

  if (reportError) {
    app.log.error({ error: reportError }, 'Failed to create report');
    return reply.code(500).send({ error: 'Failed to create report' });
  }

  // Queue the processing job
  try {
    await documentQueue.add('process-document', {
      documentId,
      userId,
      reportId: report.id,
      persona,
      jurisdiction,
      userConcerns,
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });

    // Charge the user (will be refunded if all green)
    await supabase
      .from('credits_ledger')
      .insert({
        user_id: userId,
        delta: -1,
        reason: 'REPORT_CHARGE',
        report_id: report.id,
      });

    return {
      reportId: report.id,
      status: 'processing',
      message: 'Document processing started',
    };
  } catch (error) {
    app.log.error({ error }, 'Failed to queue job');
    return reply.code(500).send({ error: 'Failed to start processing' });
  }
});

// Get processing status
app.get('/reports/:reportId/status', async (request, reply) => {
  const params = z.object({
    reportId: z.string().uuid(),
  }).parse(request.params);

  const { reportId } = params;

  // Get authenticated user from header
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  const supabase = createSupabaseServiceClient();

  // Verify the user
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return reply.code(401).send({ error: 'Invalid token' });
  }

  const userId = authData.user.id;

  // Get report status
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .select('processing_state, deal_score, all_green_flag, error_message')
    .eq('id', reportId)
    .eq('user_id', userId)
    .single();

  if (reportError || !report) {
    return reply.code(404).send({ error: 'Report not found' });
  }

  return {
    reportId,
    status: report.processing_state,
    dealScore: report.deal_score,
    allGreenFlag: report.all_green_flag,
    errorMessage: report.error_message,
  };
});

// ============================================
// Payment Endpoints
// ============================================

// Create Stripe checkout session
app.post('/payments/checkout', async (request, reply) => {
  const body = z.object({
    packType: z.enum(['STARTER', 'BUILDER', 'PRO', 'FOUNDER_PASS']),
  }).parse(request.body);
  // Get authenticated user from header
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  const supabase = createSupabaseServiceClient();

  // Verify the user
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return reply.code(401).send({ error: 'Invalid token' });
  }

  const userId = authData.user.id;
  const { packType } = body;

  // TODO: Implement Stripe checkout session creation
  // This would integrate with Stripe to create a payment session

  return {
    checkoutUrl: 'https://checkout.stripe.com/example',
    sessionId: 'cs_test_example',
  };
});

// Stripe webhook handler
app.post('/payments/webhook', {
  config: {
    rawBody: true, // Need raw body for Stripe signature verification
  },
}, async (request, reply) => {
  const sig = request.headers['stripe-signature'];

  if (!sig) {
    return reply.code(400).send({ error: 'No signature' });
  }

  // TODO: Implement Stripe webhook verification and processing
  // This would handle successful payments and add credits

  return { received: true };
});

// ============================================
// Start the server
// ============================================

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || process.env.API_PORT || '4000', 10);
    const host = process.env.API_HOST || '0.0.0.0';

    await app.listen({ port, host });

    app.log.info(`Server listening on http://${host}:${port}`);
    app.log.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  app.log.info('Shutting down gracefully...');

  await documentQueue.close();
  await redis.disconnect();
  await app.close();

  process.exit(0);
});

start();
