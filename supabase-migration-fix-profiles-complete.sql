-- Add all potentially missing columns to profiles table
-- This ensures the table structure matches what create_new_client RPC expects

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'admin';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS job_title TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS activation_token TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS activation_token_expires TIMESTAMPTZ;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_activated BOOLEAN DEFAULT false;

-- Re-run full_name just in case
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS full_name TEXT;
