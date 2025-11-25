-- ============================================
-- MIGRATION : BETA TESTER FLOW
-- ============================================

-- 1. ADD MISSING COLUMNS TO ORGANIZATIONS
-- ============================================
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS is_beta_tester BOOLEAN DEFAULT false;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_end_date DATE;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_commitments JSONB DEFAULT '{}'::jsonb;

-- 2. UPDATE RPC FUNCTION: CREATE NEW CLIENT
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
  p_custom_features JSONB DEFAULT '{}'::jsonb,
  -- New parameters for Beta
  p_is_beta_tester BOOLEAN DEFAULT false,
  p_beta_commitments JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB AS $$
DECLARE
  v_org_id UUID;
  v_mrr DECIMAL;
  v_feature RECORD;
  v_beta_end_date DATE;
BEGIN
  -- 1. Calculate MRR
  v_mrr := CASE p_plan
    WHEN 'trial' THEN 0
    WHEN 'starter' THEN 99
    WHEN 'pro' THEN 199
    WHEN 'enterprise' THEN 499
    WHEN 'beta' THEN 0 -- Beta is free
    ELSE 0
  END;

  -- Calculate Beta End Date if applicable
  IF p_is_beta_tester THEN
    v_beta_end_date := p_start_date + (p_duration_months || ' months')::INTERVAL;
  ELSE
    v_beta_end_date := NULL;
  END IF;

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
    beta_end_date,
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
    v_beta_end_date,
    p_beta_commitments
  ) RETURNING id INTO v_org_id;

  -- 3. Insert Default Features for Plan
  -- If Beta, enable ALL features
  IF p_is_beta_tester THEN
     -- Insert all features with unlimited limits where applicable
     -- This is a simplified approach, ideally we'd have a 'beta' plan in subscription_features
     -- For now, we'll manually insert key features as requested
     INSERT INTO organization_features (organization_id, feature_key, is_enabled, custom_limit) VALUES
     (v_org_id, 'max_users', true, '{"limit": null}'),
     (v_org_id, 'max_videos_ai', true, '{"limit": null}'),
     (v_org_id, 'integrations_planning', true, NULL),
     (v_org_id, 'client_mystere', true, NULL),
     (v_org_id, 'multi_etablissements', true, '{"limit": null}'),
     (v_org_id, 'api_access', true, NULL),
     (v_org_id, 'early_features', true, NULL);
  ELSE
      FOR v_feature IN SELECT * FROM subscription_features WHERE plan = p_plan LOOP
        INSERT INTO organization_features (organization_id, feature_key, is_enabled, custom_limit)
        VALUES (v_org_id, v_feature.feature_key, true, v_feature.feature_value)
        ON CONFLICT DO NOTHING;
      END LOOP;
  END IF;

  -- 4. Insert Profile (Manager)
  INSERT INTO profiles (
    id,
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
    gen_random_uuid(),
    p_contact_email,
    p_contact_name,
    'admin',
    p_contact_phone,
    p_contact_role,
    v_org_id,
    encode(gen_random_bytes(32), 'hex'),
    NOW() + INTERVAL '7 days',
    false
  );

  -- 5. Log History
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
    CASE WHEN p_is_beta_tester THEN 'Creation Beta Testeur' ELSE 'Creation client (Super Admin)' END,
    v_mrr,
    p_admin_id
  );

  -- 6. Audit Log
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
      'contact', p_contact_email,
      'is_beta', p_is_beta_tester
    )
  );

  RETURN jsonb_build_object('success', true, 'organization_id', v_org_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
