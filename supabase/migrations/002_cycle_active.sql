-- Add active flag to cycle_entries so disciplines can be toggled on/off
-- without being deleted from the table
ALTER TABLE cycle_entries ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT true;
