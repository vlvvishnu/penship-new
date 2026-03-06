-- ============================================
-- PENSHIP: SHARED SCRIPTS RLS POLICY
-- ============================================
-- This policy allows anonymous users (incognito mode) to view 
-- publicly shared scripts without authentication.
--
-- Run this in your Supabase SQL Editor to enable share functionality.
-- ============================================

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Enable read access for publicly shared scripts" ON scripts;

-- Create new policy for anonymous read access to shared scripts
CREATE POLICY "Enable read access for publicly shared scripts"
ON scripts FOR SELECT
USING (sharing_public = true);

-- Verify the policy was created
SELECT * FROM pg_policies WHERE tablename = 'scripts' AND policyname = 'Enable read access for publicly shared scripts';

-- ============================================
-- EXPECTED RESULT:
-- You should see one row with:
-- - policyname: "Enable read access for publicly shared scripts"
-- - cmd: SELECT
-- - qual: (sharing_public = true)
-- ============================================
