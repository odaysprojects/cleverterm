import { z } from 'zod';

// ============================================
// Enums and Constants
// ============================================

export const PersonaEnum = z.enum(['EMPLOYEE', 'CONTRACTOR', 'ACTOR', 'FREELANCER']);
export type Persona = z.infer<typeof PersonaEnum>;

export const FlagStatusEnum = z.enum(['RED', 'YELLOW', 'GREEN']);
export type FlagStatus = z.infer<typeof FlagStatusEnum>;

export const ConfidenceLevelEnum = z.enum(['HIGH', 'MED', 'LOW']);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelEnum>;

export const TaxonomyEnum = z.enum([
  'IP_OWNERSHIP',
  'PAYMENT_TERMS',
  'TERMINATION',
  'AUTO_RENEWAL',
  'NON_COMPETE',
  'NON_SOLICIT',
  'EXCLUSIVITY',
  'LIABILITY',
  'PRIVACY_DATA',
  'ARBITRATION',
  'CONFIDENTIALITY',
  'INDEMNIFICATION',
]);
export type Taxonomy = z.infer<typeof TaxonomyEnum>;

export const ProcessingStateEnum = z.enum([
  'QUEUED',
  'OCR_STARTED',
  'OCR_DONE',
  'REDACTING',
  'REDACTED',
  'EXTRACTING',
  'EXTRACTED',
  'LLM_PROCESSING',
  'LLM_DONE',
  'RULES_APPLYING',
  'RULES_APPLIED',
  'REPORT_READY',
  'FAILED',
]);
export type ProcessingState = z.infer<typeof ProcessingStateEnum>;

export const CreditReasonEnum = z.enum([
  'STARTER_PACK',
  'BUILDER_PACK',
  'PRO_PACK',
  'FOUNDER_PASS',
  'REPORT_CHARGE',
  'GREEN_REFUND',
  'FAILED_REFUND',
  'MANUAL_ADJUSTMENT',
  'BETA_BONUS',
]);
export type CreditReason = z.infer<typeof CreditReasonEnum>;

export const PackTypeEnum = z.enum(['STARTER', 'BUILDER', 'PRO', 'FOUNDER_PASS']);
export type PackType = z.infer<typeof PackTypeEnum>;

export const RiderTypeEnum = z.enum([
  'IP_CARVEOUT',
  'NON_COMPETE_MODIFICATION',
  'PAYMENT_TERMS_ADJUSTMENT',
  'TERMINATION_NOTICE',
  'LIABILITY_CAP',
  'ARBITRATION_OPTOUT',
]);
export type RiderType = z.infer<typeof RiderTypeEnum>;

export const NegotiationToneEnum = z.enum(['FRIENDLY', 'FIRM', 'LAST_ASK']);
export type NegotiationTone = z.infer<typeof NegotiationToneEnum>;

export const ActionTypeEnum = z.enum([
  'VIEW_REPORT',
  'DOWNLOAD_PDF',
  'SHARE_LINK_CREATE',
  'SHARE_LINK_REVOKE',
  'DELETE_DOCUMENT',
  'GENERATE_RIDER',
  'GENERATE_NEGOTIATION',
  'VIEW_LAWYERS',
]);
export type ActionType = z.infer<typeof ActionTypeEnum>;

// ============================================
// Database Schemas
// ============================================

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.date(),
  region: z.string().optional(), // e.g., 'CA-BC', 'US-CA'
  personaDefaults: z.object({
    persona: PersonaEnum.optional(),
    jurisdiction: z.string().optional(),
  }).optional(),
});
export type User = z.infer<typeof UserSchema>;

export const DocumentSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  storagePath: z.string(),
  mimeType: z.string(),
  sha256: z.string(),
  pages: z.number().int(),
  fileName: z.string(),
  sizeBytes: z.number().int(),
  createdAt: z.date(),
  deletedAt: z.date().nullable().optional(),
});
export type Document = z.infer<typeof DocumentSchema>;

export const ReportSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  documentId: z.string().uuid(),
  persona: PersonaEnum,
  jurisdiction: z.string(),
  dealScore: z.number().int().min(0).max(100),
  confidenceAvg: z.number().min(0).max(1),
  processingState: ProcessingStateEnum,
  allGreenFlag: z.boolean(),
  createdAt: z.date(),
  processingStartedAt: z.date().optional(),
  processingCompletedAt: z.date().optional(),
  errorMessage: z.string().optional(),
});
export type Report = z.infer<typeof ReportSchema>;

export const FlagSchema = z.object({
  id: z.string().uuid(),
  reportId: z.string().uuid(),
  taxonomy: TaxonomyEnum,
  status: FlagStatusEnum,
  confidence: ConfidenceLevelEnum,
  evidenceExcerpt: z.string().max(900),
  evidenceOffsets: z.object({
    start: z.number().int(),
    end: z.number().int(),
  }).optional(),
  rationale: z.string(),
  normHint: z.string().max(180),
  suggestedRiderType: RiderTypeEnum.optional(),
  whatItMeans: z.array(z.string()).max(3),
  whyItMatters: z.array(z.string()).max(2),
  // Batch 2: Context & comparison
  missingProtections: z.array(z.string()).max(3).optional(),
  fairVersionWouldInclude: z.array(z.string()).max(3).optional(),
  industryComparison: z.string().max(200).optional(),
  // Batch 3: Action prioritization
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  negotiationLeverage: z.array(z.string()).max(2).optional(),
  isDealbreaker: z.boolean().optional(),
  actionRecommendation: z.string().max(150).optional(),
});
export type Flag = z.infer<typeof FlagSchema>;

export const RiderSchema = z.object({
  id: z.string().uuid(),
  reportId: z.string().uuid(),
  riderType: RiderTypeEnum,
  text: z.string(),
  jurisdiction: z.string(),
  createdAt: z.date(),
});
export type Rider = z.infer<typeof RiderSchema>;

export const CreditsLedgerSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  delta: z.number().int(), // +10 purchase, -1 consumed, +1 refund
  reason: CreditReasonEnum,
  reportId: z.string().uuid().optional(),
  stripePaymentIntentId: z.string().optional(),
  createdAt: z.date(),
});
export type CreditsLedger = z.infer<typeof CreditsLedgerSchema>;

export const PaymentSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  stripePaymentIntentId: z.string(),
  stripeCheckoutSessionId: z.string(),
  amountCents: z.number().int(),
  packType: PackTypeEnum,
  createdAt: z.date(),
});
export type Payment = z.infer<typeof PaymentSchema>;

export const RetentionSettingSchema = z.object({
  userId: z.string().uuid(),
  daysDefault: z.number().int().min(0).max(30),
  deleteImmediatelyAfterAnalysis: z.boolean(),
});
export type RetentionSetting = z.infer<typeof RetentionSettingSchema>;

export const AuditLogSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  action: ActionTypeEnum,
  metadata: z.record(z.any()).optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  createdAt: z.date(),
});
export type AuditLog = z.infer<typeof AuditLogSchema>;

// ============================================
// API Request/Response Schemas
// ============================================

export const UploadRequestSchema = z.object({
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().max(20 * 1024 * 1024), // 20MB max
});
export type UploadRequest = z.infer<typeof UploadRequestSchema>;

export const UploadResponseSchema = z.object({
  uploadUrl: z.string().url(),
  documentId: z.string().uuid(),
  expiresAt: z.string().datetime(),
});
export type UploadResponse = z.infer<typeof UploadResponseSchema>;

export const ProcessDocumentRequestSchema = z.object({
  persona: PersonaEnum,
  jurisdiction: z.string(),
  userConcerns: z.array(TaxonomyEnum).optional(),
});
export type ProcessDocumentRequest = z.infer<typeof ProcessDocumentRequestSchema>;

export const GenerateRiderRequestSchema = z.object({
  riderType: RiderTypeEnum,
  flagId: z.string().uuid(),
});
export type GenerateRiderRequest = z.infer<typeof GenerateRiderRequestSchema>;

export const GenerateNegotiationRequestSchema = z.object({
  tone: NegotiationToneEnum,
  flagIds: z.array(z.string().uuid()),
});
export type GenerateNegotiationRequest = z.infer<typeof GenerateNegotiationRequestSchema>;

export const CreateShareLinkResponseSchema = z.object({
  shareUrl: z.string().url(),
  token: z.string(),
  expiresAt: z.string().datetime(),
});
export type CreateShareLinkResponse = z.infer<typeof CreateShareLinkResponseSchema>;

// ============================================
// LLM Schemas
// ============================================

export const LLMAnalysisRequestSchema = z.object({
  taxonomy: TaxonomyEnum,
  persona: PersonaEnum,
  jurisdiction: z.string(),
  userConcerns: z.array(TaxonomyEnum).optional(),
  redactedExcerpt: z.string().max(900),
});
export type LLMAnalysisRequest = z.infer<typeof LLMAnalysisRequestSchema>;

export const LLMAnalysisResponseSchema = z.object({
  status: FlagStatusEnum,
  confidence: ConfidenceLevelEnum,
  whatItMeans: z.array(z.string()).max(3),
  whyItMatters: z.array(z.string()).max(2),
  suggestedRiderType: RiderTypeEnum.nullable(),
  normHint: z.string().max(180),
});
export type LLMAnalysisResponse = z.infer<typeof LLMAnalysisResponseSchema>;

// ============================================
// Job Queue Schemas
// ============================================

export const ProcessingJobDataSchema = z.object({
  documentId: z.string().uuid(),
  userId: z.string().uuid(),
  reportId: z.string().uuid(),
  persona: PersonaEnum,
  jurisdiction: z.string(),
  userConcerns: z.array(TaxonomyEnum).optional(),
  // For mobile: pre-extracted text from on-device OCR (skips server-side OCR)
  extractedText: z.string().optional(),
});
export type ProcessingJobData = z.infer<typeof ProcessingJobDataSchema>;

export const OCRResultSchema = z.object({
  text: z.string(),
  pages: z.array(z.object({
    pageNumber: z.number().int(),
    text: z.string(),
    confidence: z.number(),
  })),
});
export type OCRResult = z.infer<typeof OCRResultSchema>;

export const RedactionResultSchema = z.object({
  redactedText: z.string(),
  redactionCount: z.number().int(),
  redactionTypes: z.array(z.string()),
});
export type RedactionResult = z.infer<typeof RedactionResultSchema>;

export const ExtractedClauseSchema = z.object({
  excerpt: z.string().max(900),
  taxonomy: TaxonomyEnum,
  hash: z.string(),
  offsets: z.object({
    start: z.number().int(),
    end: z.number().int(),
  }).optional(),
});
export type ExtractedClause = z.infer<typeof ExtractedClauseSchema>;

// ============================================
// Configuration Schemas
// ============================================

export const ConfigSchema = z.object({
  supabase: z.object({
    url: z.string().url(),
    anonKey: z.string(),
    serviceRoleKey: z.string(),
  }),
  google: z.object({
    projectId: z.string(),
    region: z.string(),
    docAI: z.object({
      processorId: z.string(),
      location: z.string(),
    }),
    dlp: z.object({
      location: z.string(),
    }),
    serviceAccountKey: z.string(), // JSON string
  }),
  openai: z.object({
    apiKey: z.string(),
    model: z.string(),
    maxTokensInput: z.number().int(),
    maxTokensOutput: z.number().int(),
  }),
  stripe: z.object({
    secretKey: z.string(),
    webhookSecret: z.string(),
    prices: z.object({
      starter: z.string(),
      builder: z.string(),
      pro: z.string(),
      founderPass: z.string(),
    }),
  }),
  postmark: z.object({
    serverToken: z.string(),
    fromEmail: z.string(),
  }),
  redis: z.object({
    url: z.string(),
  }),
  app: z.object({
    env: z.enum(['development', 'production', 'test']),
    baseUrl: z.string().url(),
    port: z.number().int(),
  }),
});
export type Config = z.infer<typeof ConfigSchema>;

// ============================================
// Utility Types
// ============================================

export type ClauseHash = string;
export type JWTToken = string;

export interface CachedVerdict {
  status: FlagStatus;
  confidence: ConfidenceLevel;
  rationale: string;
  normHint: string;
  suggestedRiderType?: RiderType;
  whatItMeans: string[];
  whyItMatters: string[];
  cachedAt: Date;
}