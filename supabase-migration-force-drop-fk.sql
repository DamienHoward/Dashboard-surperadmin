-- Force drop the constraint that links profiles.id to auth.users.id
-- This is what prevents creating a profile with a random UUID (which is needed for multi-org)

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Just in case it has another name but same definition, let's try to be thorough
-- But the error message explicitly said "profiles_id_fkey", so this should be enough.
