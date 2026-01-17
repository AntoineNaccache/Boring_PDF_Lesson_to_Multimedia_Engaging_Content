-- Migration to add audiobook support to conversion_results table
-- Run this SQL script to add new columns for audiobook functionality

-- Add audio_path column
ALTER TABLE conversion_results
ADD COLUMN IF NOT EXISTS audio_path VARCHAR(500);

-- Add audio_script column
ALTER TABLE conversion_results
ADD COLUMN IF NOT EXISTS audio_script TEXT;

-- Add comment for documentation
COMMENT ON COLUMN conversion_results.audio_path IS 'Path to generated audiobook MP3 file';
COMMENT ON COLUMN conversion_results.audio_script IS 'Generated audiobook script text with pause markers';
