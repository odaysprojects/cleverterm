import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  User,
  Document,
  Report,
  Flag,
  Rider,
  CreditsLedger,
  Payment,
  RetentionSetting,
  AuditLog,
} from '@cleverterm/types';

// ============================================
// Database Types
// ============================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'createdAt'> & { id?: string };
        Update: Partial<Omit<User, 'id' | 'createdAt'>>;
      };
      documents: {
        Row: Document;
        Insert: Omit<Document, 'id' | 'createdAt'> & { id?: string };
        Update: Partial<Omit<Document, 'id' | 'createdAt' | 'userId'>>;
      };
      reports: {
        Row: Report;
        Insert: Omit<Report, 'id' | 'createdAt'> & { id?: string };
        Update: Partial<Omit<Report, 'id' | 'createdAt' | 'userId' | 'documentId'>>;
      };
      flags: {
        Row: Flag;
        Insert: Omit<Flag, 'id'> & { id?: string };
        Update: Partial<Omit<Flag, 'id' | 'reportId'>>;
      };
      riders: {
        Row: Rider;
        Insert: Omit<Rider, 'id' | 'createdAt'> & { id?: string };
        Update: Partial<Omit<Rider, 'id' | 'createdAt' | 'reportId'>>;
      };
      credits_ledger: {
        Row: CreditsLedger;
        Insert: Omit<CreditsLedger, 'id' | 'createdAt'> & { id?: string };
        Update: never; // Ledger entries are immutable
      };
      payments: {
        Row: Payment;
        Insert: Omit<Payment, 'id' | 'createdAt'> & { id?: string };
        Update: never; // Payment records are immutable
      };
      retention_settings: {
        Row: RetentionSetting;
        Insert: RetentionSetting;
        Update: Partial<Omit<RetentionSetting, 'userId'>>;
      };
      audit_log: {
        Row: AuditLog;
        Insert: Omit<AuditLog, 'id' | 'createdAt'> & { id?: string };
        Update: never; // Audit logs are immutable
      };
    };
  };
}

// ============================================
// Supabase Client Factory
// ============================================

let supabaseClient: SupabaseClient<any> | null = null;
let supabaseServiceClient: SupabaseClient<any> | null = null;

export function createSupabaseClient(
  url?: string,
  key?: string
): SupabaseClient<any> {
  const supabaseUrl = url || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = key || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  if (!supabaseClient) {
    supabaseClient = createClient<any>(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  return supabaseClient;
}

export function createSupabaseServiceClient(): SupabaseClient<any> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase service configuration');
  }

  if (!supabaseServiceClient) {
    supabaseServiceClient = createClient<any>(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return supabaseServiceClient;
}

// ============================================
// Database Utilities
// ============================================

export class DatabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export async function getUserCreditBalance(
  supabase: SupabaseClient<any>,
  userId: string
): Promise<number> {
  const { data, error } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', userId);

  if (error) {
    throw new DatabaseError('Failed to fetch credit balance', error.code, error);
  }

  return data.reduce((sum, entry) => sum + entry.delta, 0);
}

export async function chargeCredits(
  supabase: SupabaseClient<any>,
  userId: string,
  reportId: string
): Promise<boolean> {
  const balance = await getUserCreditBalance(supabase, userId);

  if (balance < 1) {
    return false;
  }

  const { error } = await supabase.from('credits_ledger').insert({
    user_id: userId,
    delta: -1,
    reason: 'REPORT_CHARGE',
    report_id: reportId,
  });

  if (error) {
    throw new DatabaseError('Failed to charge credits', error.code, error);
  }

  return true;
}

export async function refundCredits(
  supabase: SupabaseClient<any>,
  userId: string,
  reportId: string
): Promise<void> {
  const { error } = await supabase.from('credits_ledger').insert({
    user_id: userId,
    delta: 1,
    reason: 'GREEN_REFUND',
    report_id: reportId,
  });

  if (error) {
    throw new DatabaseError('Failed to refund credits', error.code, error);
  }
}

export async function createAuditLog(
  supabase: SupabaseClient<any>,
  entry: Omit<AuditLog, 'id' | 'createdAt'>
): Promise<void> {
  const { error } = await supabase.from('audit_log').insert({
    user_id: entry.userId,
    action: entry.action,
    metadata: entry.metadata,
    ip_address: entry.ipAddress,
    user_agent: entry.userAgent,
  } as any);

  if (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw - audit logs should not break the main flow
  }
}

export async function getReportWithFlags(
  supabase: SupabaseClient<any>,
  reportId: string,
  userId: string
): Promise<{ report: Report; flags: Flag[] } | null> {
  // Get report
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .select('*')
    .eq('id', reportId)
    .eq('user_id', userId)
    .single();

  if (reportError || !report) {
    return null;
  }

  // Get flags
  const { data: flags, error: flagsError } = await supabase
    .from('flags')
    .select('*')
    .eq('report_id', reportId)
    .order('taxonomy');

  if (flagsError) {
    throw new DatabaseError('Failed to fetch flags', flagsError.code, flagsError);
  }

  return { report, flags: flags || [] };
}

export async function deleteDocumentAndRelatedData(
  supabase: SupabaseClient<any>,
  documentId: string,
  userId: string
): Promise<void> {
  // Start a transaction-like operation
  // Note: Supabase doesn't support true transactions via the client library
  // So we'll do this in order and handle errors appropriately

  // 1. First verify the document belongs to the user
  const { data: document, error: docCheckError } = await supabase
    .from('documents')
    .select('id')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (docCheckError || !document) {
    throw new DatabaseError('Document not found or access denied', docCheckError?.code);
  }

  // 2. Get associated report(s)
  const { data: reports, error: reportsError } = await supabase
    .from('reports')
    .select('id')
    .eq('document_id', documentId)
    .eq('user_id', userId);

  if (reportsError) {
    throw new DatabaseError('Failed to fetch reports', reportsError.code, reportsError);
  }

  const reportIds = reports?.map(r => r.id) || [];

  // 3. Delete flags for all reports
  if (reportIds.length > 0) {
    const { error: flagsError } = await supabase
      .from('flags')
      .delete()
      .in('report_id', reportIds);

    if (flagsError) {
      throw new DatabaseError('Failed to delete flags', flagsError.code, flagsError);
    }

    // 4. Delete riders for all reports
    const { error: ridersError } = await supabase
      .from('riders')
      .delete()
      .in('report_id', reportIds);

    if (ridersError) {
      throw new DatabaseError('Failed to delete riders', ridersError.code, ridersError);
    }

    // 5. Delete reports
    const { error: reportsDeleteError } = await supabase
      .from('reports')
      .delete()
      .in('id', reportIds);

    if (reportsDeleteError) {
      throw new DatabaseError('Failed to delete reports', reportsDeleteError.code, reportsDeleteError);
    }
  }

  // 6. Soft delete the document (set deletedAt)
  const { error: docDeleteError } = await supabase
    .from('documents')
    .update({ deleted_at: new Date().toISOString() } as any)
    .eq('id', documentId)
    .eq('user_id', userId);

  if (docDeleteError) {
    throw new DatabaseError('Failed to delete document', docDeleteError.code, docDeleteError);
  }

  // 7. Create audit log entry
  await createAuditLog(supabase, {
    userId,
    action: 'DELETE_DOCUMENT',
    metadata: { documentId, reportIds },
  });
}

// ============================================
// Storage Utilities
// ============================================

export async function getPresignedUploadUrl(
  supabase: SupabaseClient<any>,
  userId: string,
  fileName: string,
  mimeType: string
): Promise<{ url: string; path: string }> {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `${userId}/${timestamp}-${sanitizedFileName}`;

  const { data, error } = await supabase.storage
    .from('contracts')
    .createSignedUploadUrl(path);

  if (error || !data) {
    throw new DatabaseError('Failed to create upload URL', error?.message);
  }

  return { url: data.signedUrl, path };
}

export async function getPresignedDownloadUrl(
  supabase: SupabaseClient<any>,
  storagePath: string,
  expiresIn = 300 // 5 minutes default
): Promise<string> {
  const { data, error } = await supabase.storage
    .from('contracts')
    .createSignedUrl(storagePath, expiresIn);

  if (error || !data) {
    throw new DatabaseError('Failed to create download URL', error?.message);
  }

  return data.signedUrl;
}

// ============================================
// Export utilities
// ============================================

export { createClient } from '@supabase/supabase-js';
export type { SupabaseClient } from '@supabase/supabase-js';
