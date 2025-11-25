-- Add full_name column to profiles if it doesn't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS full_name TEXT;

-- Update create_new_client to ensure it uses the correct columns
-- (The previous definition was correct assuming full_name exists, so just adding the column is enough)
