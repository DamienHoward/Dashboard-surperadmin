-- ============================================
-- FIX CHECK CONSTRAINT FOR SUBSCRIPTION STATUS
-- ============================================

-- The previous check constraint did not include 'pending_activation' as a valid subscription status.
-- We need to drop the existing constraint and add a new one.

-- 1. Drop the existing constraint
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_subscription_status_check;

-- 2. Add the new constraint including 'pending_activation'
ALTER TABLE organizations ADD CONSTRAINT organizations_subscription_status_check 
CHECK (subscription_status IN ('active', 'suspended', 'cancelled', 'churned', 'pending_activation'));
