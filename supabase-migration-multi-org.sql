-- ============================================
-- MIGRATION : MULTI-ORGANIZATION SUPPORT (FIXED)
-- ============================================

-- 1. MODIFY PROFILES TABLE STRUCTURE
-- ============================================

-- A. Add user_id column (will replace id as the link to auth.users)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- B. Migrate existing data: For current 1:1 mapping, user_id is the same as id
UPDATE profiles SET user_id = id WHERE user_id IS NULL;

-- C. Drop the Foreign Key constraint on 'id' that references auth.users
-- We DO NOT drop the Primary Key (profiles_pkey) because other tables depend on it.
-- We only want to decouple 'id' from 'auth.users'.

DO $$
DECLARE
    r RECORD;
BEGIN
    -- Find and drop any FK constraint on profiles.id referencing auth.users
    FOR r IN
        SELECT tc.constraint_name
        FROM information_schema.table_constraints AS tc 
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY' 
          AND tc.table_name = 'profiles'
          AND kcu.column_name = 'id'
          AND ccu.table_name = 'users' 
          AND ccu.table_schema = 'auth'
    LOOP
        EXECUTE 'ALTER TABLE profiles DROP CONSTRAINT ' || quote_ident(r.constraint_name);
    END LOOP;
END $$;

-- D. Ensure 'id' has a default value for new rows (Random UUID)
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- E. Add Unique Constraint on (user_id, organization_id) to prevent duplicate profiles in same org
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_user_org_unique') THEN
        ALTER TABLE profiles ADD CONSTRAINT profiles_user_org_unique UNIQUE (user_id, organization_id);
    END IF;
END $$;

-- F. Remove Unique Constraint on email (since a user can have same email in multiple orgs)
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_email_key;


-- 2. UPDATE RLS POLICIES
-- ============================================
-- Policies must now check 'user_id' instead of 'id'

-- Drop old policies
DROP POLICY IF EXISTS "clients_own_organization" ON organizations;
DROP POLICY IF EXISTS "clients_view_own_features" ON organization_features;
DROP POLICY IF EXISTS "clients_view_own_invoices" ON invoices;

-- Create new policies
CREATE POLICY "clients_own_organization" ON organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM profiles 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "clients_view_own_features" ON organization_features
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "clients_view_own_invoices" ON invoices
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE user_id = auth.uid()
    )
  );


-- 3. UPDATE RPC: CREATE_NEW_CLIENT
-- ============================================
-- Needs to handle the new schema

CREATE OR REPLACE FUNCTION create_new_client(
  p_name TEXT,
  p_slug TEXT,
  p_type TEXT,
  p_employee_count TEXT,
  p_plan TEXT,
  p_start_date DATE,
  p_duration_months INTEGER,
  p_payment_method TEXT,
  p_contact_name TEXT,
  p_contact_email TEXT,
  p_contact_phone TEXT,
  p_contact_role TEXT,
  p_admin_id UUID,
  p_custom_features JSONB DEFAULT '{}'::jsonb,
  p_is_beta_tester BOOLEAN DEFAULT false,
  p_beta_commitments JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB AS $$
DECLARE
  v_org_id UUID;
  v_mrr DECIMAL;
  v_feature RECORD;
  v_existing_user_id UUID;
BEGIN
  -- 1. Calculate MRR
  v_mrr := CASE p_plan
    WHEN 'trial' THEN 0
    WHEN 'starter' THEN 99
    WHEN 'pro' THEN 199
    WHEN 'enterprise' THEN 499
    WHEN 'beta' THEN 0
    ELSE 0
  END;

  -- 2. Insert Organization
  INSERT INTO organizations (
    name,
    slug,
    type,
    employee_count_range,
    subscription_plan,
    subscription_status,
    subscription_start_date,
    subscription_end_date,
    contract_duration_months,
    payment_method,
    mrr,
    billing_email,
    created_by_admin_id,
    created_at,
    is_beta_tester,
    beta_commitments
  ) VALUES (
    p_name,
    p_slug,
    p_type,
    p_employee_count,
    p_plan,
    'pending_activation',
    p_start_date,
    p_start_date + (p_duration_months || ' months')::INTERVAL,
    p_duration_months,
    p_payment_method,
    v_mrr,
    p_contact_email,
    p_admin_id,
    NOW(),
    p_is_beta_tester,
    p_beta_commitments
  ) RETURNING id INTO v_org_id;

  -- 3. Insert Default Features
  FOR v_feature IN SELECT * FROM subscription_features WHERE plan = p_plan LOOP
    INSERT INTO organization_features (organization_id, feature_key, is_enabled, custom_limit)
    VALUES (v_org_id, v_feature.feature_key, true, v_feature.feature_value)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- 4. Handle User & Profile
  -- Try to find an existing user_id from other profiles
  SELECT user_id INTO v_existing_user_id FROM profiles WHERE email = p_contact_email LIMIT 1;

  INSERT INTO profiles (
    id,
    user_id, -- Can be NULL or existing ID
    email,
    full_name,
    role,
    phone,
    job_title,
    organization_id,
    activation_token,
    activation_token_expires,
    is_activated
  ) VALUES (
    gen_random_uuid(), -- New Profile ID
    v_existing_user_id, -- Link if we found one, else NULL
    p_contact_email,
    p_contact_name,
    'admin',
    p_contact_phone,
    p_contact_role,
    v_org_id,
    encode(gen_random_bytes(32), 'hex'),
    NOW() + INTERVAL '7 days',
    CASE WHEN v_existing_user_id IS NOT NULL THEN true ELSE false END 
  );

  -- 6. Log History
  INSERT INTO subscription_history (
    organization_id, new_plan, new_status, change_reason, mrr_change, changed_by
  ) VALUES (
    v_org_id, p_plan, 'pending_activation', 'Creation client (Super Admin)', v_mrr, p_admin_id
  );

  -- 7. Audit Log
  INSERT INTO audit_logs (
    super_admin_id, organization_id, action, entity_type, details
  ) VALUES (
    p_admin_id, v_org_id, 'create_client', 'organization',
    jsonb_build_object('name', p_name, 'plan', p_plan, 'contact', p_contact_email)
  );

  RETURN jsonb_build_object('success', true, 'organization_id', v_org_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
