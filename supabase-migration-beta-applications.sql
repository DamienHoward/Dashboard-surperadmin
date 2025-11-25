-- ============================================
-- MIGRATION : BETA APPLICATION FLOW
-- ============================================

-- 1. TABLE : beta_applications (candidatures)
-- ============================================
CREATE TABLE IF NOT EXISTS beta_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Informations basiques du formulaire
  restaurant_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  restaurant_type TEXT, -- pizzeria, bistro, gastronomique, etc.
  employee_count_range TEXT, -- 1-5, 5-10, 10-25, etc.
  
  -- Motivation (optionnel)
  why_beta TEXT,
  current_tools TEXT, -- Outils actuels utilisés
  
  -- Source de la candidature
  source TEXT CHECK (source IN ('website', 'outreach', 'referral', 'social')),
  referral_code TEXT, -- Si invitation par code
  
  -- Statut de la candidature
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  
  -- Workflow
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES super_admins(id),
  rejection_reason TEXT,
  
  -- Si approuvé → devient organisation
  organization_id UUID REFERENCES organizations(id),
  
  -- Metadata
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX IF NOT EXISTS idx_beta_applications_status ON beta_applications(status);
CREATE INDEX IF NOT EXISTS idx_beta_applications_email ON beta_applications(email);
CREATE INDEX IF NOT EXISTS idx_beta_applications_submitted ON beta_applications(submitted_at DESC);

-- ============================================
-- TABLE : beta_modules_selection
-- (Modules activés pour chaque beta testeur)
-- ============================================
CREATE TABLE IF NOT EXISTS beta_modules_selection (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- 10 modules principaux
  module_todo BOOLEAN DEFAULT true,
  module_skills BOOLEAN DEFAULT true,
  module_recipes BOOLEAN DEFAULT true,
  module_audit BOOLEAN DEFAULT false,
  module_mystery_client BOOLEAN DEFAULT false,
  module_briefing BOOLEAN DEFAULT true,
  module_eos BOOLEAN DEFAULT false,
  module_cash_register BOOLEAN DEFAULT false,
  module_operations_manual BOOLEAN DEFAULT true,
  module_equipment BOOLEAN DEFAULT false,
  
  -- Modules avancés
  module_ai_video BOOLEAN DEFAULT true,
  module_planning_integration BOOLEAN DEFAULT false,
  module_gamification BOOLEAN DEFAULT true,
  
  -- Metadata
  selected_by UUID REFERENCES super_admins(id),
  selected_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  
  UNIQUE(organization_id)
);

-- ============================================
-- ENRICHIR TABLE organizations pour beta
-- ============================================
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS is_beta_tester BOOLEAN DEFAULT false;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_start_date TIMESTAMPTZ;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_end_date TIMESTAMPTZ; -- Note: Already added in previous migration, but safe with IF NOT EXISTS (though type might differ, previous was DATE)
-- Check type compatibility if needed. Previous was DATE. TIMESTAMPTZ is compatible for assignment but let's see.
-- ALTER TABLE organizations ALTER COLUMN beta_end_date TYPE TIMESTAMPTZ; -- Optional if we want to be strict
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_duration_months INTEGER;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS beta_application_id UUID REFERENCES beta_applications(id);
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS setup_completed BOOLEAN DEFAULT false;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS setup_completed_at TIMESTAMPTZ;

-- ============================================
-- TRIGGER : Notifier Super-Admin nouvelle candidature
-- ============================================
CREATE OR REPLACE FUNCTION notify_new_beta_application()
RETURNS TRIGGER AS $$
BEGIN
  -- Log dans audit
  INSERT INTO audit_logs (action, entity_type, entity_id, details)
  VALUES (
    'new_beta_application',
    'beta_application',
    NEW.id,
    jsonb_build_object(
      'restaurant_name', NEW.restaurant_name,
      'email', NEW.email,
      'source', NEW.source
    )
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_new_beta_application ON beta_applications;
CREATE TRIGGER trigger_new_beta_application
  AFTER INSERT ON beta_applications
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_beta_application();

-- ============================================
-- RLS POLICIES
-- ============================================

-- beta_applications
ALTER TABLE beta_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "superadmin_manage_beta_applications" ON beta_applications;
CREATE POLICY "superadmin_manage_beta_applications" ON beta_applications
  FOR ALL
  USING (is_super_admin(auth.jwt()->>'email'));

-- Allow public insertion (for the public form) - assuming anon key usage
DROP POLICY IF EXISTS "public_insert_beta_applications" ON beta_applications;
CREATE POLICY "public_insert_beta_applications" ON beta_applications
  FOR INSERT
  WITH CHECK (true);

-- beta_modules_selection
ALTER TABLE beta_modules_selection ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "superadmin_manage_beta_modules" ON beta_modules_selection;
CREATE POLICY "superadmin_manage_beta_modules" ON beta_modules_selection
  FOR ALL
  USING (is_super_admin(auth.jwt()->>'email'));

DROP POLICY IF EXISTS "org_view_own_modules" ON beta_modules_selection;
CREATE POLICY "org_view_own_modules" ON beta_modules_selection
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );
