import * as dotenv from 'dotenv';
import * as path from 'path';
// Load environment variables from root .env in development only
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(__dirname, '../../../.env') });
}

// API Version - triggers Railway redeploy
const API_VERSION = '1.5.2';

import fastify, { FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { createSupabaseServiceClient } from '@cleverterm/db';
import { z, ZodError } from 'zod';
import type { ProcessingJobData } from '@cleverterm/types';
import { PersonaEnum, TaxonomyEnum } from '@cleverterm/types';

// ============================================
// Types
// ============================================

interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: string;
    email: string;
  };
}

// ============================================
// Initialize Fastify
// ============================================

const app = fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty' }
      : undefined,
  },
});

// ============================================
// Initialize Redis and BullMQ
// ============================================

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const documentQueue = new Queue<ProcessingJobData>('documents', {
  connection: redis,
});

// Shared Supabase client (service role)
const supabase = createSupabaseServiceClient();

// ============================================
// Global Error Handler
// ============================================

app.setErrorHandler((error, request, reply) => {
  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return reply.code(400).send({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: error.flatten(),
    });
  }

  // Handle known errors
  if (error.statusCode) {
    return reply.code(error.statusCode).send({
      error: error.message,
      code: error.code || 'ERROR',
    });
  }

  // Log unexpected errors
  app.log.error({ err: error }, 'Unhandled error');

  // Don't expose internal errors in production
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : error.message;

  return reply.code(500).send({
    error: message,
    code: 'INTERNAL_ERROR',
  });
});

// ============================================
// Auth Middleware
// ============================================

async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return reply.code(401).send({
      error: 'Missing or invalid authorization header',
      code: 'UNAUTHORIZED',
    });
  }

  const token = authHeader.substring(7);

  try {
    const { data: authData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return reply.code(401).send({
        error: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      });
    }

    // Attach user to request
    (request as AuthenticatedRequest).user = {
      id: authData.user.id,
      email: authData.user.email || '',
    };
  } catch (err) {
    app.log.error({ err }, 'Auth error');
    return reply.code(401).send({
      error: 'Authentication failed',
      code: 'AUTH_ERROR',
    });
  }
}

// ============================================
// Register Plugins
// ============================================

// CORS configuration - use explicit origins array for reliability
const allowedOrigins = [
  'http://localhost:3000',
  'https://cleverterm.com',
  'https://www.cleverterm.com',
];

// Add env variable if set
if (process.env.NEXT_PUBLIC_APP_URL) {
  allowedOrigins.push(process.env.NEXT_PUBLIC_APP_URL);
}

app.register(cors, {
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  preflight: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
});

app.register(helmet, {
  contentSecurityPolicy: false,
});

app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// ============================================
// Public Endpoints
// ============================================

// Health check
app.get('/health', async () => ({
  status: 'ok',
  version: API_VERSION,
  timestamp: new Date().toISOString(),
  environment: process.env.NODE_ENV || 'development',
}));

// ============================================
// User Endpoints
// ============================================

// Get current user's credits
app.get('/users/credits', { preHandler: [authenticate] }, async (request) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const { data: credits } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', userId);

  const balance = credits?.reduce((sum: number, c: any) => sum + c.delta, 0) || 0;

  return { balance };
});

// Get user profile
app.get('/users/me', { preHandler: [authenticate] }, async (request) => {
  const { id: userId, email } = (request as AuthenticatedRequest).user;

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: credits } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', userId);

  const creditBalance = credits?.reduce((sum: number, c: any) => sum + c.delta, 0) || 0;

  return {
    id: userId,
    email,
    creditBalance,
    region: user?.region,
    createdAt: user?.created_at,
  };
});

// Get user settings
app.get('/users/settings', { preHandler: [authenticate] }, async (request) => {
  const { id: userId, email } = (request as AuthenticatedRequest).user;

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: credits } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', userId);

  const creditBalance = credits?.reduce((sum: number, c: any) => sum + c.delta, 0) || 0;

  // Default settings structure
  const defaultSettings = {
    profile: {
      name: '',
      company: '',
      role: '',
      defaultPersona: 'EMPLOYEE',
      defaultJurisdiction: 'US-CA',
    },
    privacy: {
      deleteAfterProcessing: true,
      allowAnalytics: true,
      shareAnonymousData: false,
    },
    notifications: {
      emailReports: true,
      marketingEmails: false,
      productUpdates: true,
      securityAlerts: true,
    },
  };

  // Merge stored settings with defaults
  const storedSettings = user?.persona_defaults || {};
  const settings = {
    ...defaultSettings,
    ...storedSettings,
    profile: {
      ...defaultSettings.profile,
      ...(storedSettings.profile || {}),
    },
    privacy: {
      ...defaultSettings.privacy,
      ...(storedSettings.privacy || {}),
    },
    notifications: {
      ...defaultSettings.notifications,
      ...(storedSettings.notifications || {}),
    },
  };

  return {
    id: userId,
    email,
    creditBalance,
    region: user?.region,
    createdAt: user?.created_at,
    settings,
  };
});

// Update user settings
app.put('/users/settings', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const body = z.object({
    profile: z.object({
      name: z.string().max(100).optional(),
      company: z.string().max(100).optional(),
      role: z.string().max(100).optional(),
      defaultPersona: z.enum(['EMPLOYEE', 'CONTRACTOR', 'FREELANCER', 'ACTOR']).optional(),
      defaultJurisdiction: z.string().max(20).optional(),
    }).optional(),
    privacy: z.object({
      deleteAfterProcessing: z.boolean().optional(),
      allowAnalytics: z.boolean().optional(),
      shareAnonymousData: z.boolean().optional(),
    }).optional(),
    notifications: z.object({
      emailReports: z.boolean().optional(),
      marketingEmails: z.boolean().optional(),
      productUpdates: z.boolean().optional(),
      securityAlerts: z.boolean().optional(),
    }).optional(),
  }).parse(request.body);

  // Get current settings
  const { data: user } = await supabase
    .from('users')
    .select('persona_defaults')
    .eq('id', userId)
    .single();

  const currentSettings = user?.persona_defaults || {};

  // Merge new settings with current
  const updatedSettings = {
    ...currentSettings,
    ...(body.profile && { profile: { ...(currentSettings.profile || {}), ...body.profile } }),
    ...(body.privacy && { privacy: { ...(currentSettings.privacy || {}), ...body.privacy } }),
    ...(body.notifications && { notifications: { ...(currentSettings.notifications || {}), ...body.notifications } }),
  };

  // Update in database
  const { error } = await supabase
    .from('users')
    .update({ persona_defaults: updatedSettings })
    .eq('id', userId);

  if (error) {
    app.log.error({ error }, 'Failed to update settings');
    return reply.code(500).send({
      error: 'Failed to save settings',
      code: 'DATABASE_ERROR',
    });
  }

  return { success: true, settings: updatedSettings };
});

// ============================================
// Document Endpoints
// ============================================

// Create document record (called before upload)
app.post('/documents', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const body = z.object({
    fileName: z.string().min(1).max(255),
    mimeType: z.string(),
    fileSize: z.number().positive().max(20 * 1024 * 1024), // 20MB max
    sha256: z.string().min(1),
  }).parse(request.body);

  const { fileName, mimeType, fileSize, sha256 } = body;

  // Duplicate check disabled for beta testing
  // const { data: existing } = await supabase
  //   .from('documents')
  //   .select('id')
  //   .eq('user_id', userId)
  //   .eq('sha256', sha256)
  //   .single();
  //
  // if (existing) {
  //   return reply.code(409).send({
  //     error: 'Document already uploaded',
  //     code: 'DUPLICATE_DOCUMENT',
  //     documentId: existing.id,
  //   });
  // }

  // Generate storage path
  const storagePath = `${userId}/${Date.now()}-${fileName}`;

  // Create document record
  const { data: document, error } = await supabase
    .from('documents')
    .insert({
      user_id: userId,
      file_name: fileName,
      storage_path: storagePath,
      mime_type: mimeType,
      size_bytes: fileSize,
      sha256,
      pages: 1, // Will be updated after OCR
    })
    .select()
    .single();

  if (error) {
    app.log.error({ error }, 'Failed to create document');
    return reply.code(500).send({
      error: 'Failed to create document',
      code: 'DATABASE_ERROR',
    });
  }

  // Generate presigned upload URL
  const { data: uploadUrl, error: urlError } = await supabase.storage
    .from('contracts')
    .createSignedUploadUrl(storagePath);

  if (urlError) {
    app.log.error({ error: urlError }, 'Failed to create upload URL');
    return reply.code(500).send({
      error: 'Failed to create upload URL',
      code: 'STORAGE_ERROR',
    });
  }

  return {
    documentId: document.id,
    uploadUrl: uploadUrl.signedUrl,
    storagePath,
  };
});

// Start document processing
app.post('/documents/:documentId/process', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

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

  // Verify document ownership
  const { data: document, error: docError } = await supabase
    .from('documents')
    .select('id')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (docError || !document) {
    return reply.code(404).send({
      error: 'Document not found',
      code: 'NOT_FOUND',
    });
  }

  // Check credits (disabled for beta - free unlimited)
  // const { data: credits } = await supabase
  //   .from('credits_ledger')
  //   .select('delta')
  //   .eq('user_id', userId);
  // const creditBalance = credits?.reduce((sum: number, c: any) => sum + c.delta, 0) || 0;
  // if (creditBalance < 1) {
  //   return reply.code(402).send({ error: 'Insufficient credits', code: 'NO_CREDITS' });
  // }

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
    return reply.code(500).send({
      error: 'Failed to create report',
      code: 'DATABASE_ERROR',
    });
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
      backoff: { type: 'exponential', delay: 2000 },
    });

    // Note: Credit charge disabled for beta
    // await supabase.from('credits_ledger').insert({
    //   user_id: userId,
    //   delta: -1,
    //   reason: 'REPORT_CHARGE',
    //   report_id: report.id,
    // });

    return {
      reportId: report.id,
      status: 'processing',
    };
  } catch (error) {
    app.log.error({ error }, 'Failed to queue job');
    return reply.code(500).send({
      error: 'Failed to start processing',
      code: 'QUEUE_ERROR',
    });
  }
});

// ============================================
// Mobile Text Analysis Endpoint
// ============================================

// Analyze pre-extracted text (from mobile on-device OCR)
app.post('/analyze', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const body = z.object({
    text: z.string().min(100).max(500000), // At least 100 chars, max 500KB
    persona: PersonaEnum,
    jurisdiction: z.string(),
    fileName: z.string().max(255).optional(),
    userConcerns: z.array(TaxonomyEnum).optional(),
  }).parse(request.body);

  const { text, persona, jurisdiction, fileName, userConcerns } = body;

  // Create a virtual document record (no file, just metadata)
  const virtualFileName = fileName || `Mobile Scan ${new Date().toISOString().split('T')[0]}`;
  const textHash = require('crypto').createHash('sha256').update(text).digest('hex');

  const { data: document, error: docError } = await supabase
    .from('documents')
    .insert({
      user_id: userId,
      file_name: virtualFileName,
      storage_path: `mobile/${userId}/${textHash.substring(0, 16)}`, // Virtual path
      mime_type: 'text/plain',
      size_bytes: Buffer.byteLength(text, 'utf8'),
      sha256: textHash,
      pages: 1,
    })
    .select()
    .single();

  if (docError) {
    app.log.error({ error: docError }, 'Failed to create document');
    return reply.code(500).send({
      error: 'Failed to create document',
      code: 'DATABASE_ERROR',
    });
  }

  // Create report record
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .insert({
      user_id: userId,
      document_id: document.id,
      persona,
      jurisdiction,
      deal_score: 0,
      confidence_avg: 0,
      processing_state: 'OCR_DONE', // Skip OCR since text is already extracted
      all_green_flag: false,
    })
    .select()
    .single();

  if (reportError) {
    app.log.error({ error: reportError }, 'Failed to create report');
    return reply.code(500).send({
      error: 'Failed to create report',
      code: 'DATABASE_ERROR',
    });
  }

  // Queue the processing job with pre-extracted text
  try {
    await documentQueue.add('process-document', {
      documentId: document.id,
      userId,
      reportId: report.id,
      persona,
      jurisdiction,
      userConcerns,
      extractedText: text, // Pass the text directly - worker will skip OCR
    }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });

    return {
      reportId: report.id,
      status: 'processing',
    };
  } catch (error) {
    app.log.error({ error }, 'Failed to queue job');
    return reply.code(500).send({
      error: 'Failed to start processing',
      code: 'QUEUE_ERROR',
    });
  }
});

// Delete document
app.delete('/documents/:documentId', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const params = z.object({
    documentId: z.string().uuid(),
  }).parse(request.params);

  const { documentId } = params;

  // Verify ownership and get storage path
  const { data: document, error: docError } = await supabase
    .from('documents')
    .select('id, storage_path')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (docError || !document) {
    return reply.code(404).send({
      error: 'Document not found',
      code: 'NOT_FOUND',
    });
  }

  // Delete from storage
  if (document.storage_path) {
    await supabase.storage.from('contracts').remove([document.storage_path]);
  }

  // Soft delete document
  await supabase
    .from('documents')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', documentId);

  return { success: true };
});

// ============================================
// Report Endpoints
// ============================================

// Get report status
app.get('/reports/:reportId/status', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const params = z.object({
    reportId: z.string().uuid(),
  }).parse(request.params);

  const { reportId } = params;

  const { data: report, error } = await supabase
    .from('reports')
    .select('processing_state, deal_score, all_green_flag, error_message')
    .eq('id', reportId)
    .eq('user_id', userId)
    .single();

  if (error || !report) {
    return reply.code(404).send({
      error: 'Report not found',
      code: 'NOT_FOUND',
    });
  }

  return {
    reportId,
    status: report.processing_state,
    dealScore: report.deal_score,
    allGreenFlag: report.all_green_flag,
    errorMessage: report.error_message,
  };
});

// Get full report with flags
app.get('/reports/:reportId', { preHandler: [authenticate] }, async (request, reply) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const params = z.object({
    reportId: z.string().uuid(),
  }).parse(request.params);

  const { reportId } = params;

  const { data: report, error } = await supabase
    .from('reports')
    .select(`
      *,
      documents (id, file_name, pages, created_at),
      flags (*)
    `)
    .eq('id', reportId)
    .eq('user_id', userId)
    .single();

  if (error || !report) {
    return reply.code(404).send({
      error: 'Report not found',
      code: 'NOT_FOUND',
    });
  }

  return report;
});

// List user's reports
app.get('/reports', { preHandler: [authenticate] }, async (request) => {
  const { id: userId } = (request as AuthenticatedRequest).user;

  const query = z.object({
    limit: z.coerce.number().min(1).max(100).default(20),
    offset: z.coerce.number().min(0).default(0),
  }).parse(request.query);

  const { data: reports, error } = await supabase
    .from('reports')
    .select(`
      id,
      persona,
      jurisdiction,
      deal_score,
      processing_state,
      all_green_flag,
      created_at,
      documents (id, file_name)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(query.offset, query.offset + query.limit - 1);

  if (error) {
    app.log.error({ error }, 'Failed to fetch reports');
    return { reports: [], total: 0 };
  }

  return { reports: reports || [], total: reports?.length || 0 };
});

// ============================================
// Stripe Webhook (no auth - uses signature)
// ============================================

app.post('/payments/webhook', {
  config: { rawBody: true },
}, async (request, reply) => {
  const sig = request.headers['stripe-signature'];

  if (!sig) {
    return reply.code(400).send({ error: 'No signature', code: 'NO_SIGNATURE' });
  }

  // TODO: Implement Stripe webhook when payments are needed
  app.log.info('Stripe webhook received (not implemented for beta)');

  return { received: true };
});

// ============================================
// Start Server
// ============================================

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || process.env.API_PORT || '4000', 10);
    const host = process.env.API_HOST || '0.0.0.0';

    await app.listen({ port, host });

    app.log.info(`API v${API_VERSION} listening on http://${host}:${port}`);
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
