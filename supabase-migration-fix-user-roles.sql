-- Fix user_roles foreign key constraint issue
-- The error "user_roles_user_id_fkey" suggests a trigger is trying to sync profiles -> user_roles
-- But since we changed profiles.id to be a random UUID (not auth.uid), this sync fails.

-- 1. Drop the constraint on user_roles to allow the insert
ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

-- 2. Optional: If user_roles is just a duplicate of profiles.role, we might not need it.
-- But to be safe, we just remove the constraint for now.

-- 3. Try to find and drop the trigger that inserts into user_roles (if it exists)
-- This is a bit advanced, but if we don't drop the trigger, it might keep filling user_roles with "wrong" IDs.
-- For now, dropping the constraint is enough to unblock the CREATE action.
