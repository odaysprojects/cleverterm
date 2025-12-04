-- Migration: Expand norm_hint column to TEXT
-- The 180 character limit was truncating "What's typical" explanations

-- Alter flags table
ALTER TABLE flags
ALTER COLUMN norm_hint TYPE TEXT;

-- Alter sample_flags table (if exists)
ALTER TABLE sample_flags
ALTER COLUMN norm_hint TYPE TEXT;
