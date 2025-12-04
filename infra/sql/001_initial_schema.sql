-- ================================================
-- Clever Term Database Schema
-- Version: 1.0.0
-- Description: Initial database schema for Clever Term platform
-- ================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ================================================
-- Custom Types
-- ================================================

-- Persona enum
CREATE TYPE persona_type AS ENUM ('EMPLOYEE', 'CONTRACTOR', 'ACTOR', 'FREELANCER');

-- Flag status enum
CREATE TYPE flag_status AS ENUM ('RED', 'YELLOW', 'GREEN');

-- Confidence level enum
CREATE TYPE confidence_level AS ENUM ('HIGH', 'MED', 'LOW');

-- Taxonomy enum
CREATE TYPE taxonomy_type AS ENUM (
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
    'INDEMNIFICATION'
);

-- Processing state enum
CREATE TYPE processing_state AS ENUM (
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
    'FAILED'
);

-- Credit reason enum
CREATE TYPE credit_reason AS ENUM (
    'STARTER_PACK',
    'BUILDER_PACK',
    'PRO_PACK',
    'FOUNDER_PASS',
    'REPORT_CHARGE',
    'GREEN_REFUND',
    'MANUAL_ADJUSTMENT'
);

-- Pack type enum
CREATE TYPE pack_type AS ENUM ('STARTER', 'BUILDER', 'PRO', 'FOUNDER_PASS');

-- Rider type enum
CREATE TYPE rider_type AS ENUM (
    'IP_CARVEOUT',
    'NON_COMPETE_MODIFICATION',
    'PAYMENT_TERMS_ADJUSTMENT',
    'TERMINATION_NOTICE',
    'LIABILITY_CAP',
    'ARBITRATION_OPTOUT'
);

-- Negotiation tone enum
CREATE TYPE negotiation_tone AS ENUM ('FRIENDLY', 'FIRM', 'LAST_ASK');

-- Action type enum
CREATE TYPE action_type AS ENUM (
    'VIEW_REPORT',
    'DOWNLOAD_PDF',
    'SHARE_LINK_CREATE',
    'SHARE_LINK_REVOKE',
    'DELETE_DOCUMENT',
    'GENERATE_RIDER',
    'GENERATE_NEGOTIATION',
    'VIEW_LAWYERS'
);

-- ================================================
-- Tables
-- ================================================

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    region VARCHAR(50),
    persona_defaults JSONB DEFAULT '{}',
    CONSTRAINT email_valid CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Documents table
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    sha256 VARCHAR(64) NOT NULL,
    pages INTEGER NOT NULL CHECK (pages > 0 AND pages <= 80),
    file_name VARCHAR(255) NOT NULL,
    size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 20971520), -- 20MB max
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT unique_user_document UNIQUE (user_id, sha256)
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    persona persona_type NOT NULL,
    jurisdiction VARCHAR(50) NOT NULL,
    deal_score INTEGER NOT NULL CHECK (deal_score >= 0 AND deal_score <= 100),
    confidence_avg NUMERIC(3, 2) CHECK (confidence_avg >= 0 AND confidence_avg <= 1),
    processing_state processing_state NOT NULL DEFAULT 'QUEUED',
    all_green_flag BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    processing_started_at TIMESTAMP WITH TIME ZONE,
    processing_completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    CONSTRAINT unique_user_document_report UNIQUE (user_id, document_id)
);

-- Flags table
CREATE TABLE flags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    taxonomy taxonomy_type NOT NULL,
    status flag_status NOT NULL,
    confidence confidence_level NOT NULL,
    evidence_excerpt TEXT NOT NULL CHECK (char_length(evidence_excerpt) <= 900),
    evidence_offsets JSONB,
    rationale TEXT NOT NULL,
    norm_hint VARCHAR(180) NOT NULL,
    suggested_rider_type rider_type,
    what_it_means TEXT[] NOT NULL CHECK (array_length(what_it_means, 1) <= 3),
    why_it_matters TEXT[] NOT NULL CHECK (array_length(why_it_matters, 1) <= 2),
    CONSTRAINT unique_report_taxonomy UNIQUE (report_id, taxonomy)
);

-- Riders table
CREATE TABLE riders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    rider_type rider_type NOT NULL,
    text TEXT NOT NULL,
    jurisdiction VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Credits ledger table (immutable ledger)
CREATE TABLE credits_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    delta INTEGER NOT NULL,
    reason credit_reason NOT NULL,
    report_id UUID REFERENCES reports(id) ON DELETE SET NULL,
    stripe_payment_intent_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Payments table (immutable)
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_payment_intent_id VARCHAR(255) UNIQUE NOT NULL,
    stripe_checkout_session_id VARCHAR(255) UNIQUE NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
    pack_type pack_type NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Retention settings table
CREATE TABLE retention_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    days_default INTEGER DEFAULT 14 CHECK (days_default IN (0, 7, 14, 30)),
    delete_immediately_after_analysis BOOLEAN DEFAULT FALSE
);

-- Audit log table (immutable)
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action action_type NOT NULL,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Share tokens table
CREATE TABLE share_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    view_count INTEGER DEFAULT 0,
    CONSTRAINT valid_expiry CHECK (expires_at > created_at)
);

-- Clause cache table (for LLM results caching)
CREATE TABLE clause_cache (
    hash VARCHAR(64) PRIMARY KEY,
    taxonomy taxonomy_type NOT NULL,
    jurisdiction VARCHAR(50) NOT NULL,
    persona persona_type NOT NULL,
    status flag_status NOT NULL,
    confidence confidence_level NOT NULL,
    rationale TEXT NOT NULL,
    norm_hint VARCHAR(180) NOT NULL,
    suggested_rider_type rider_type,
    what_it_means TEXT[] NOT NULL,
    why_it_matters TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '180 days' NOT NULL
);

-- ================================================
-- Indexes for Performance
-- ================================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_region ON users(region);

-- Document indexes
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_deleted_at ON documents(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_documents_created_at ON documents(created_at);

-- Report indexes
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_document_id ON reports(document_id);
CREATE INDEX idx_reports_processing_state ON reports(processing_state);
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_reports_all_green ON reports(all_green_flag) WHERE all_green_flag = true;

-- Flag indexes
CREATE INDEX idx_flags_report_id ON flags(report_id);
CREATE INDEX idx_flags_taxonomy ON flags(taxonomy);
CREATE INDEX idx_flags_status ON flags(status);
CREATE INDEX idx_flags_confidence ON flags(confidence);

-- Credits ledger indexes
CREATE INDEX idx_credits_user_id ON credits_ledger(user_id);
CREATE INDEX idx_credits_created_at ON credits_ledger(created_at);
CREATE INDEX idx_credits_report_id ON credits_ledger(report_id) WHERE report_id IS NOT NULL;

-- Payments indexes
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_created_at ON payments(created_at);

-- Audit log indexes
CREATE INDEX idx_audit_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_action ON audit_log(action);
CREATE INDEX idx_audit_created_at ON audit_log(created_at);

-- Share token indexes
CREATE INDEX idx_share_tokens_report_id ON share_tokens(report_id);
CREATE INDEX idx_share_tokens_token ON share_tokens(token);
CREATE INDEX idx_share_tokens_expires_at ON share_tokens(expires_at);

-- Clause cache indexes
CREATE INDEX idx_clause_cache_expires_at ON clause_cache(expires_at);
CREATE INDEX idx_clause_cache_taxonomy_jurisdiction ON clause_cache(taxonomy, jurisdiction, persona);

-- ================================================
-- Row Level Security (RLS) Policies
-- ================================================

-- Enable RLS on all user-facing tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE credits_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE retention_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_tokens ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY users_select_own ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY users_update_own ON users
    FOR UPDATE USING (auth.uid() = id);

-- Documents table policies
CREATE POLICY documents_select_own ON documents
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY documents_insert_own ON documents
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY documents_update_own ON documents
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY documents_delete_own ON documents
    FOR DELETE USING (auth.uid() = user_id);

-- Reports table policies
CREATE POLICY reports_select_own ON reports
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY reports_insert_own ON reports
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY reports_update_own ON reports
    FOR UPDATE USING (auth.uid() = user_id);

-- Flags table policies (accessible via report ownership)
CREATE POLICY flags_select_own ON flags
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM reports
            WHERE reports.id = flags.report_id
            AND reports.user_id = auth.uid()
        )
    );

-- Riders table policies
CREATE POLICY riders_select_own ON riders
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM reports
            WHERE reports.id = riders.report_id
            AND reports.user_id = auth.uid()
        )
    );

CREATE POLICY riders_insert_own ON riders
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM reports
            WHERE reports.id = riders.report_id
            AND reports.user_id = auth.uid()
        )
    );

-- Credits ledger policies
CREATE POLICY credits_select_own ON credits_ledger
    FOR SELECT USING (auth.uid() = user_id);

-- Payments policies
CREATE POLICY payments_select_own ON payments
    FOR SELECT USING (auth.uid() = user_id);

-- Retention settings policies
CREATE POLICY retention_select_own ON retention_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY retention_insert_own ON retention_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY retention_update_own ON retention_settings
    FOR UPDATE USING (auth.uid() = user_id);

-- Audit log policies (read-only for users)
CREATE POLICY audit_select_own ON audit_log
    FOR SELECT USING (auth.uid() = user_id);

-- Share tokens policies
CREATE POLICY share_tokens_select_own ON share_tokens
    FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY share_tokens_insert_own ON share_tokens
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY share_tokens_update_own ON share_tokens
    FOR UPDATE USING (auth.uid() = created_by);

-- ================================================
-- Functions and Triggers
-- ================================================

-- Function to calculate user's credit balance
CREATE OR REPLACE FUNCTION get_user_credit_balance(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    v_balance INTEGER;
BEGIN
    SELECT COALESCE(SUM(delta), 0)
    INTO v_balance
    FROM credits_ledger
    WHERE user_id = p_user_id;

    RETURN v_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically set retention settings for new users
CREATE OR REPLACE FUNCTION create_default_retention_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO retention_settings (user_id, days_default, delete_immediately_after_analysis)
    VALUES (NEW.id, 14, FALSE);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_user_retention_settings
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_default_retention_settings();

-- Function to clean up expired clause cache entries
CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS void AS $$
BEGIN
    DELETE FROM clause_cache
    WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to automatically delete documents based on retention settings
CREATE OR REPLACE FUNCTION apply_retention_policy()
RETURNS void AS $$
BEGIN
    -- Mark documents for deletion based on retention settings
    UPDATE documents d
    SET deleted_at = NOW()
    FROM retention_settings rs
    WHERE d.user_id = rs.user_id
    AND d.deleted_at IS NULL
    AND (
        (rs.delete_immediately_after_analysis = true AND EXISTS (
            SELECT 1 FROM reports r
            WHERE r.document_id = d.id
            AND r.processing_state = 'REPORT_READY'
        ))
        OR
        (rs.days_default > 0 AND d.created_at < NOW() - (rs.days_default || ' days')::interval)
    );
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- Initial Data / Seed Data (optional)
-- ================================================

-- Add any initial data here if needed

-- ================================================
-- Permissions (for Supabase)
-- ================================================

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;