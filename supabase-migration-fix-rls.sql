-- ============================================
-- FIX RLS POLICIES FOR SUPER ADMIN
-- ============================================

-- 1. Allow Super Admins to INSERT into organizations
-- The previous policy only allowed SELECT and UPDATE
DROP POLICY IF EXISTS "superadmin_insert_orgs" ON organizations;
CREATE POLICY "superadmin_insert_orgs" ON organizations
  FOR INSERT
  WITH CHECK (is_super_admin(auth.jwt()->>'email'));

-- 2. Ensure Super Admins can DELETE organizations if needed (optional but good for cleanup)
DROP POLICY IF EXISTS "superadmin_delete_orgs" ON organizations;
CREATE POLICY "superadmin_delete_orgs" ON organizations
  FOR DELETE
  USING (is_super_admin(auth.jwt()->>'email'));
