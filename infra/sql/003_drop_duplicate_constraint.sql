-- Drop the unique constraint on documents table that prevents re-uploading same file
-- Run this in Supabase SQL Editor to allow duplicate uploads during beta testing

ALTER TABLE documents DROP CONSTRAINT IF EXISTS unique_user_document;

-- Optional: If you also want to clear existing test data, uncomment these:
-- DELETE FROM flags WHERE report_id IN (SELECT id FROM reports);
-- DELETE FROM riders WHERE report_id IN (SELECT id FROM reports);
-- DELETE FROM reports;
-- DELETE FROM documents;
