-- ============================================
-- FIX CHECK CONSTRAINT FOR SUBSCRIPTION PLAN
-- ============================================

-- The previous check constraint did not include 'beta' as a valid subscription plan.
-- We need to drop the existing constraint and add a new one.

-- 1. Drop the existing constraint
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_subscription_plan_check;

-- 2. Add the new constraint including 'beta'
ALTER TABLE organizations ADD CONSTRAINT organizations_subscription_plan_check 
CHECK (subscription_plan IN ('trial', 'starter', 'pro', 'enterprise', 'beta'));
