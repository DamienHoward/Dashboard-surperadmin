-- ============================================
-- SUPER-ADMIN : TABLES & SÉCURITÉ
-- ============================================

-- 1. TABLE SUPER-ADMINS
-- ============================================
CREATE TABLE IF NOT EXISTS super_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT DEFAULT 'super_admin' CHECK (role IN ('super_admin', 'support', 'billing')),
  permissions JSONB DEFAULT '{"manage_clients": true, "manage_billing": true, "view_analytics": true, "manage_features": true}',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- Créer le premier super-admin (MODIFIEZ L'EMAIL SI NÉCESSAIRE)
INSERT INTO super_admins (email, full_name, role) 
VALUES ('hireldamien@gmail.com', 'Damien Hirel', 'super_admin')
ON CONFLICT (email) DO NOTHING;


-- 2. ENRICHIR TABLE ORGANIZATIONS
-- ============================================
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  subscription_plan TEXT DEFAULT 'trial' CHECK (subscription_plan IN ('trial', 'starter', 'pro', 'enterprise'));
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'suspended', 'cancelled', 'churned'));
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  trial_end_date TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days');
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  mrr DECIMAL(10,2) DEFAULT 0;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  billing_email TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  billing_address JSONB;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  payment_method TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  stripe_customer_id TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  onboarded_at TIMESTAMPTZ;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  churned_at TIMESTAMPTZ;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS
  last_activity TIMESTAMPTZ DEFAULT NOW();

-- 3. TABLE SUBSCRIPTION_FEATURES (Limites par plan)
-- ============================================
CREATE TABLE IF NOT EXISTS subscription_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan TEXT NOT NULL,
  feature_key TEXT NOT NULL,
  feature_value JSONB NOT NULL,
  description TEXT,
  UNIQUE(plan, feature_key)
);

-- Insérer les features par plan
INSERT INTO subscription_features (plan, feature_key, feature_value, description) VALUES
  -- TRIAL
  ('trial', 'max_users', '{"limit": 5}', 'Maximum 5 utilisateurs'),
  ('trial', 'max_videos_ai', '{"limit": 3}', 'Maximum 3 vidéos IA'),
  ('trial', 'integrations_planning', '{"enabled": false}', 'Combo/Skello désactivé'),
  ('trial', 'client_mystere', '{"enabled": false}', 'Module Client Mystère'),
  ('trial', 'multi_etablissements', '{"enabled": false}', 'Gestion multi-sites'),
  
  -- STARTER
  ('starter', 'max_users', '{"limit": 20}', 'Maximum 20 utilisateurs'),
  ('starter', 'max_videos_ai', '{"limit": 10}', 'Maximum 10 vidéos IA/mois'),
  ('starter', 'integrations_planning', '{"enabled": false}', 'Combo/Skello désactivé'),
  ('starter', 'client_mystere', '{"enabled": true}', 'Module Client Mystère'),
  ('starter', 'multi_etablissements', '{"enabled": false}', 'Gestion multi-sites'),
  
  -- PRO
  ('pro', 'max_users', '{"limit": 100}', 'Maximum 100 utilisateurs'),
  ('pro', 'max_videos_ai', '{"limit": 50}', 'Maximum 50 vidéos IA/mois'),
  ('pro', 'integrations_planning', '{"enabled": true}', 'Combo/Skello activé'),
  ('pro', 'client_mystere', '{"enabled": true}', 'Module Client Mystère'),
  ('pro', 'multi_etablissements', '{"enabled": true}', 'Gestion multi-sites'),
  
  -- ENTERPRISE
  ('enterprise', 'max_users', '{"limit": null}', 'Utilisateurs illimités'),
  ('enterprise', 'max_videos_ai', '{"limit": null}', 'Vidéos IA illimitées'),
  ('enterprise', 'integrations_planning', '{"enabled": true}', 'Toutes intégrations'),
  ('enterprise', 'client_mystere', '{"enabled": true}', 'Module Client Mystère'),
  ('enterprise', 'multi_etablissements', '{"enabled": true}', 'Gestion multi-sites')
ON CONFLICT (plan, feature_key) DO NOTHING;

-- 4. TABLE ORGANIZATION_FEATURES (Override par client)
-- ============================================
CREATE TABLE IF NOT EXISTS organization_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  feature_key TEXT NOT NULL,
  is_enabled BOOLEAN DEFAULT true,
  custom_limit JSONB,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES super_admins(id),
  UNIQUE(organization_id, feature_key)
);

-- 5. TABLE INVOICES
-- ============================================
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  invoice_number TEXT UNIQUE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  due_date DATE NOT NULL,
  paid_at TIMESTAMPTZ,
  stripe_invoice_id TEXT,
  pdf_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fonction auto-génération numéro facture
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TEXT AS $$
DECLARE
  year TEXT := TO_CHAR(NOW(), 'YYYY');
  month TEXT := TO_CHAR(NOW(), 'MM');
  count INT;
BEGIN
  SELECT COUNT(*) INTO count FROM invoices 
  WHERE invoice_number LIKE year || month || '%';
  RETURN year || month || LPAD((count + 1)::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- 6. TABLE SUBSCRIPTION_HISTORY
-- ============================================
CREATE TABLE IF NOT EXISTS subscription_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  previous_plan TEXT,
  new_plan TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  change_reason TEXT,
  mrr_change DECIMAL(10,2),
  changed_by UUID REFERENCES super_admins(id),
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABLE AUDIT_LOGS
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  super_admin_id UUID REFERENCES super_admins(id),
  organization_id UUID REFERENCES organizations(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_date ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin ON audit_logs(super_admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_org ON audit_logs(organization_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Fonction helper : vérifier si email est super-admin
CREATE OR REPLACE FUNCTION is_super_admin(user_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM super_admins 
    WHERE email = user_email AND role IN ('super_admin', 'support', 'billing')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS sur organizations
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Policy : Clients voient leur org
DROP POLICY IF EXISTS "clients_own_organization" ON organizations;
CREATE POLICY "clients_own_organization" ON organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid()
    )
  );

-- Policy : Super-admins voient tout
DROP POLICY IF EXISTS "superadmin_view_all_orgs" ON organizations;
CREATE POLICY "superadmin_view_all_orgs" ON organizations
  FOR SELECT
  USING (is_super_admin(auth.jwt()->>'email'));

DROP POLICY IF EXISTS "superadmin_update_orgs" ON organizations;
CREATE POLICY "superadmin_update_orgs" ON organizations
  FOR UPDATE
  USING (is_super_admin(auth.jwt()->>'email'));

-- RLS sur super_admins (ultra-strict)
ALTER TABLE super_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "no_client_access_superadmins" ON super_admins;
CREATE POLICY "no_client_access_superadmins" ON super_admins
  FOR ALL
  USING (false); -- Bloque TOUT par défaut

DROP POLICY IF EXISTS "superadmin_view_self" ON super_admins;
CREATE POLICY "superadmin_view_self" ON super_admins
  FOR SELECT
  USING (email = auth.jwt()->>'email');

-- RLS sur organization_features
ALTER TABLE organization_features ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_view_own_features" ON organization_features;
CREATE POLICY "clients_view_own_features" ON organization_features
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "superadmin_manage_features" ON organization_features;
CREATE POLICY "superadmin_manage_features" ON organization_features
  FOR ALL
  USING (is_super_admin(auth.jwt()->>'email'));

-- RLS sur invoices
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_view_own_invoices" ON invoices;
CREATE POLICY "clients_view_own_invoices" ON invoices
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "superadmin_manage_invoices" ON invoices;
CREATE POLICY "superadmin_manage_invoices" ON invoices
  FOR ALL
  USING (is_super_admin(auth.jwt()->>'email'));

-- RLS sur subscription_history
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "superadmin_view_history" ON subscription_history;
CREATE POLICY "superadmin_view_history" ON subscription_history
  FOR SELECT
  USING (is_super_admin(auth.jwt()->>'email'));

-- RLS sur audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "superadmin_view_audit" ON audit_logs;
CREATE POLICY "superadmin_view_audit" ON audit_logs
  FOR ALL
  USING (is_super_admin(auth.jwt()->>'email'));

-- ============================================
-- FONCTIONS UTILITAIRES
-- ============================================

-- Fonction : Calculer statistiques usage d'un client
CREATE OR REPLACE FUNCTION get_organization_stats(org_id UUID)
RETURNS JSONB AS $$
DECLARE
  stats JSONB;
BEGIN
  SELECT jsonb_build_object(
    'active_users', (SELECT COUNT(*) FROM profiles WHERE organization_id = org_id AND deleted_at IS NULL),
    'total_todos', (SELECT COUNT(*) FROM todos WHERE organization_id = org_id),
    'completed_todos', (SELECT COUNT(*) FROM todos WHERE organization_id = org_id AND completed = true),
    'ai_videos_used', (SELECT COUNT(*) FROM recipes WHERE organization_id = org_id AND is_ai_generated = true),
    'last_activity', (SELECT MAX(updated_at) FROM profiles WHERE organization_id = org_id)
  ) INTO stats;
  
  RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction : Changer plan d'un client
CREATE OR REPLACE FUNCTION change_subscription_plan(
  org_id UUID,
  new_plan TEXT,
  changed_by_id UUID,
  reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  old_plan TEXT;
  old_mrr DECIMAL;
  new_mrr DECIMAL;
BEGIN
  -- Récupérer ancien plan
  SELECT subscription_plan, mrr INTO old_plan, old_mrr
  FROM organizations WHERE id = org_id;
  
  -- Calculer nouveau MRR
  new_mrr := CASE new_plan
    WHEN 'trial' THEN 0
    WHEN 'starter' THEN 99
    WHEN 'pro' THEN 199
    WHEN 'enterprise' THEN 499
  END;
  
  -- Update organisation
  UPDATE organizations 
  SET 
    subscription_plan = new_plan,
    mrr = new_mrr,
    trial_end_date = CASE WHEN new_plan != 'trial' THEN NULL ELSE trial_end_date END
  WHERE id = org_id;
  
  -- Enregistrer dans historique
  INSERT INTO subscription_history (
    organization_id, previous_plan, new_plan, 
    change_reason, mrr_change, changed_by
  ) VALUES (
    org_id, old_plan, new_plan,
    reason, new_mrr - old_mrr, changed_by_id
  );
  
  -- Log audit
  INSERT INTO audit_logs (super_admin_id, organization_id, action, details)
  VALUES (changed_by_id, org_id, 'change_plan', 
    jsonb_build_object('old_plan', old_plan, 'new_plan', new_plan, 'reason', reason)
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction : Toggle feature pour un client
CREATE OR REPLACE FUNCTION toggle_organization_feature(
  org_id UUID,
  feature TEXT,
  enabled BOOLEAN,
  admin_id UUID,
  note TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
  INSERT INTO organization_features (organization_id, feature_key, is_enabled, notes, updated_by)
  VALUES (org_id, feature, enabled, note, admin_id)
  ON CONFLICT (organization_id, feature_key) 
  DO UPDATE SET 
    is_enabled = enabled,
    notes = note,
    updated_by = admin_id,
    updated_at = NOW();
  
  -- Log audit
  INSERT INTO audit_logs (super_admin_id, organization_id, action, details)
  VALUES (admin_id, org_id, 'toggle_feature', 
    jsonb_build_object('feature', feature, 'enabled', enabled, 'note', note)
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
