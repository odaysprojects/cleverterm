-- Add enhanced flag fields for 3-batch LLM pipeline
-- Run this in Supabase SQL Editor

-- Batch 2: Context & comparison fields
ALTER TABLE flags ADD COLUMN IF NOT EXISTS missing_protections TEXT[] DEFAULT '{}';
ALTER TABLE flags ADD COLUMN IF NOT EXISTS fair_version_would_include TEXT[] DEFAULT '{}';
ALTER TABLE flags ADD COLUMN IF NOT EXISTS industry_comparison TEXT DEFAULT '';

-- Batch 3: Action prioritization fields
ALTER TABLE flags ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW'));
ALTER TABLE flags ADD COLUMN IF NOT EXISTS negotiation_leverage TEXT[] DEFAULT '{}';
ALTER TABLE flags ADD COLUMN IF NOT EXISTS is_dealbreaker BOOLEAN DEFAULT FALSE;
ALTER TABLE flags ADD COLUMN IF NOT EXISTS action_recommendation TEXT DEFAULT '';

-- Add index on priority for sorting
CREATE INDEX IF NOT EXISTS idx_flags_priority ON flags(priority);

-- Add index on is_dealbreaker for filtering
CREATE INDEX IF NOT EXISTS idx_flags_dealbreaker ON flags(is_dealbreaker) WHERE is_dealbreaker = TRUE;
