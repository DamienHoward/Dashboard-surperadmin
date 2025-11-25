-- ============================================
-- MIGRATION : CLIENT CREATION FLOW
-- ============================================

-- 1. ADD MISSING COLUMNS TO ORGANIZATIONS
-- ============================================
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS type TEXT; -- Restaurant, Pizzeria, etc.
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS employee_count_range TEXT; -- 10-25, etc.
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS subscription_start_date DATE;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS subscription_end_date DATE;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS contract_duration_months INTEGER;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS created_by_admin_id UUID REFERENCES super_admins(id);

-- 2. ADD MISSING COLUMNS TO PROFILES
-- ============================================
-- Note: Assuming 'profiles' table exists from the client app schema. 
-- If not, we create a basic version for the Super Admin context.
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'admin',
  organization_id UUID REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS job_title TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS activation_token TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS activation_token_expires TIMESTAMPTZ;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_activated BOOLEAN DEFAULT false;

-- 3. RPC FUNCTION: CREATE NEW CLIENT (TRANSACTION)
-- ============================================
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
  p_custom_features JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB AS $$
DECLARE
  v_org_id UUID;
  v_mrr DECIMAL;
  v_feature RECORD;
BEGIN
  -- 1. Calculate MRR
  v_mrr := CASE p_plan
    WHEN 'trial' THEN 0
    WHEN 'starter' THEN 99
    WHEN 'pro' THEN 199
    WHEN 'enterprise' THEN 499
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
    created_at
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
    NOW()
  ) RETURNING id INTO v_org_id;

  -- 3. Insert Default Features for Plan
  FOR v_feature IN SELECT * FROM subscription_features WHERE plan = p_plan LOOP
    INSERT INTO organization_features (organization_id, feature_key, is_enabled, custom_limit)
    VALUES (v_org_id, v_feature.feature_key, true, v_feature.feature_value)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- 4. Apply Custom Features (Overrides)
  -- Logic to handle p_custom_features JSONB would go here if needed
  -- For now, we assume standard plan features are sufficient for MVP

  -- 5. Insert Profile (Manager)
  -- Note: We insert into profiles even without auth.users entry yet. 
  -- The activation flow will handle the auth.users creation/linking.
  -- Ideally, we should use a separate 'invitations' table, but adhering to user spec:
  INSERT INTO profiles (
    id, -- We generate a placeholder UUID since no auth user exists yet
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
    gen_random_uuid(), -- Placeholder, will need update on activation
    p_contact_email,
    p_contact_name,
    'admin',
    p_contact_phone,
    p_contact_role,
    v_org_id,
    encode(gen_random_bytes(32), 'hex'), -- Random token
    NOW() + INTERVAL '7 days',
    false
  );

  -- 6. Log History
  INSERT INTO subscription_history (
    organization_id,
    new_plan,
    new_status,
    change_reason,
    mrr_change,
    changed_by
  ) VALUES (
    v_org_id,
    p_plan,
    'pending_activation',
    'Creation client (Super Admin)',
    v_mrr,
    p_admin_id
  );

  -- 7. Audit Log
  INSERT INTO audit_logs (
    super_admin_id,
    organization_id,
    action,
    entity_type,
    details
  ) VALUES (
    p_admin_id,
    v_org_id,
    'create_client',
    'organization',
    jsonb_build_object(
      'name', p_name,
      'plan', p_plan,
      'contact', p_contact_email
    )
  );

  RETURN jsonb_build_object('success', true, 'organization_id', v_org_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
