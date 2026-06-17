-- =============================================================================
-- AutoCRM — ROW LEVEL SECURITY (RLS)
-- Version: 1.0.0
-- PostgreSQL 15+ / Supabase
-- Execution order: 3 of 4 (database → triggers → rls → seed)
-- =============================================================================
-- Isolation model: Shared Database / Shared Schema with company_id tenancy.
-- Every data-bearing table is protected by three layers:
--   1. Middleware (Next.js) – redirects unauthenticated requests
--   2. Application layer   – explicit company_id filters in every query
--   3. Row Level Security  – database-enforced last line of defence
--
-- Role hierarchy (from JWT app_metadata.role):
--   super_admin  → cross-tenant platform admin (no company_id)
--   admin        → full CRUD within own company
--   sdr          → qualifies leads; cannot access negotiations/sales
--   seller       → manages own leads and negotiations
--
-- Helper functions are defined in triggers.sql and must run first.
-- =============================================================================

-- =============================================================================
-- Enable RLS on every public table
-- =============================================================================

ALTER TABLE public.companies             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_companies        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_stages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.negotiations          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.negotiation_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications         ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- UTILITY: drop all existing AutoCRM policies to allow idempotent re-run
-- =============================================================================

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname, tablename
    FROM   pg_policies
    WHERE  schemaname = 'public'
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON public.%I',
      pol.policyname, pol.tablename
    );
  END LOOP;
END;
$$;

-- =============================================================================
-- TABLE: companies
-- =============================================================================

-- SUPER_ADMIN: unrestricted read/write across all companies
CREATE POLICY "companies_super_admin_all"
  ON public.companies
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: read and update own company only
CREATE POLICY "companies_admin_select"
  ON public.companies
  FOR SELECT
  USING (
    NOT public.auth_is_super_admin()
    AND id = public.auth_company_id()
    AND deleted_at IS NULL
  );

CREATE POLICY "companies_admin_update"
  ON public.companies
  FOR UPDATE
  USING (
    public.auth_is_admin()
    AND id = public.auth_company_id()
    AND deleted_at IS NULL
  )
  WITH CHECK (
    public.auth_is_admin()
    AND id = public.auth_company_id()
  );

-- SDR / SELLER: read own company name + settings (needed for UI rendering)
CREATE POLICY "companies_member_select"
  ON public.companies
  FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND NOT public.auth_is_super_admin()
    AND NOT public.auth_is_admin()
    AND id = public.auth_company_id()
    AND deleted_at IS NULL
  );

-- =============================================================================
-- TABLE: profiles
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "profiles_super_admin_all"
  ON public.profiles
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD for own company
CREATE POLICY "profiles_admin_select"
  ON public.profiles
  FOR SELECT
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "profiles_admin_insert"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "profiles_admin_update"
  ON public.profiles
  FOR UPDATE
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR / SELLER: read all colleagues in same company (needed for task/visit UI);
--               write only own profile
CREATE POLICY "profiles_member_select"
  ON public.profiles
  FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND NOT public.auth_is_super_admin()
    AND NOT public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "profiles_member_update_own"
  ON public.profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    -- Members cannot promote themselves to admin/super_admin
    AND role NOT IN ('super_admin', 'admin')
  );

-- The handle_new_auth_user trigger inserts profiles as SECURITY DEFINER,
-- so no INSERT policy needed for members.

-- =============================================================================
-- TABLE: user_companies
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "user_companies_super_admin_all"
  ON public.user_companies
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: read own company memberships
CREATE POLICY "user_companies_admin_select"
  ON public.user_companies
  FOR SELECT
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- Members: read own record only
CREATE POLICY "user_companies_member_select"
  ON public.user_companies
  FOR SELECT
  USING (user_id = auth.uid());

-- =============================================================================
-- TABLE: pipeline_stages
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "pipeline_stages_super_admin_all"
  ON public.pipeline_stages
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD for own company
CREATE POLICY "pipeline_stages_admin_all"
  ON public.pipeline_stages
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR / SELLER: read-only for own company (needed to render pipeline)
CREATE POLICY "pipeline_stages_member_select"
  ON public.pipeline_stages
  FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND NOT public.auth_is_super_admin()
    AND NOT public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- =============================================================================
-- TABLE: leads
-- The most access-differentiated table in the system.
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "leads_super_admin_all"
  ON public.leads
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD on all non-deleted leads within company
CREATE POLICY "leads_admin_select"
  ON public.leads
  FOR SELECT
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
    AND deleted_at IS NULL
  );

CREATE POLICY "leads_admin_insert"
  ON public.leads
  FOR INSERT
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "leads_admin_update"
  ON public.leads
  FOR UPDATE
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR: can see and create/update all leads in company
--      (qualification, re-attribution are core SDR tasks)
CREATE POLICY "leads_sdr_select"
  ON public.leads
  FOR SELECT
  USING (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
    AND deleted_at IS NULL
  );

CREATE POLICY "leads_sdr_insert"
  ON public.leads
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "leads_sdr_update"
  ON public.leads
  FOR UPDATE
  USING (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
    AND deleted_at IS NULL
  )
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

-- SELLER: sees and manages only leads assigned to them
CREATE POLICY "leads_seller_select"
  ON public.leads
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id    = public.auth_company_id()
    AND assigned_to   = auth.uid()
    AND deleted_at    IS NULL
  );

CREATE POLICY "leads_seller_insert"
  ON public.leads
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    -- Seller can only create leads assigned to themselves
    AND (assigned_to = auth.uid() OR assigned_to IS NULL)
  );

CREATE POLICY "leads_seller_update"
  ON public.leads
  FOR UPDATE
  USING (
    public.auth_has_role('seller')
    AND company_id  = public.auth_company_id()
    AND assigned_to = auth.uid()
    AND deleted_at  IS NULL
  )
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
  );

-- =============================================================================
-- TABLE: lead_activities
-- Insert is handled exclusively by SECURITY DEFINER trigger functions.
-- No INSERT policy = inserts blocked via API (trigger bypasses RLS).
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "lead_activities_super_admin_all"
  ON public.lead_activities
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: read all activities in own company
CREATE POLICY "lead_activities_admin_select"
  ON public.lead_activities
  FOR SELECT
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR: read all activities in own company
CREATE POLICY "lead_activities_sdr_select"
  ON public.lead_activities
  FOR SELECT
  USING (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

-- SELLER: read only activities on their own leads
CREATE POLICY "lead_activities_seller_select"
  ON public.lead_activities
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND lead_id IN (
      SELECT id FROM public.leads
      WHERE assigned_to = auth.uid()
      AND   company_id  = public.auth_company_id()
    )
  );

-- =============================================================================
-- TABLE: tasks
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "tasks_super_admin_all"
  ON public.tasks
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD for own company
CREATE POLICY "tasks_admin_all"
  ON public.tasks
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR: CRUD on tasks assigned to them or that they created
CREATE POLICY "tasks_sdr_select"
  ON public.tasks
  FOR SELECT
  USING (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "tasks_sdr_insert"
  ON public.tasks
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "tasks_sdr_update"
  ON public.tasks
  FOR UPDATE
  USING (
    public.auth_has_role('sdr')
    AND company_id  = public.auth_company_id()
    AND (assigned_to = auth.uid() OR created_by = auth.uid())
  )
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

-- SELLER: CRUD on own tasks only
CREATE POLICY "tasks_seller_select"
  ON public.tasks
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id   = public.auth_company_id()
    AND assigned_to  = auth.uid()
  );

CREATE POLICY "tasks_seller_insert"
  ON public.tasks
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND assigned_to = auth.uid()
  );

CREATE POLICY "tasks_seller_update"
  ON public.tasks
  FOR UPDATE
  USING (
    public.auth_has_role('seller')
    AND company_id  = public.auth_company_id()
    AND assigned_to = auth.uid()
  )
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
  );

-- =============================================================================
-- TABLE: visits
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "visits_super_admin_all"
  ON public.visits
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD for own company
CREATE POLICY "visits_admin_all"
  ON public.visits
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SDR: read all company visits (needs to schedule for any seller),
--      create and update visits
CREATE POLICY "visits_sdr_select"
  ON public.visits
  FOR SELECT
  USING (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "visits_sdr_insert"
  ON public.visits
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "visits_sdr_update"
  ON public.visits
  FOR UPDATE
  USING (
    public.auth_has_role('sdr')
    AND company_id    = public.auth_company_id()
    AND scheduled_by  = auth.uid()
  )
  WITH CHECK (
    public.auth_has_role('sdr')
    AND company_id = public.auth_company_id()
  );

-- SELLER: CRUD on own visits (seller_id = self or scheduled_by = self)
CREATE POLICY "visits_seller_select"
  ON public.visits
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

CREATE POLICY "visits_seller_insert"
  ON public.visits
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

CREATE POLICY "visits_seller_update"
  ON public.visits
  FOR UPDATE
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  )
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
  );

-- =============================================================================
-- TABLE: negotiations
-- SDR has NO access. Seller accesses own negotiations only.
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "negotiations_super_admin_all"
  ON public.negotiations
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: full CRUD for own company (including approval workflow)
CREATE POLICY "negotiations_admin_all"
  ON public.negotiations
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SELLER: CRUD on own negotiations only
CREATE POLICY "negotiations_seller_select"
  ON public.negotiations
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

CREATE POLICY "negotiations_seller_insert"
  ON public.negotiations
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

CREATE POLICY "negotiations_seller_update"
  ON public.negotiations
  FOR UPDATE
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
    -- Seller cannot approve their own negotiation
    AND status NOT IN ('aprovada', 'fechada')
  )
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

-- SDR: intentionally NO policies → access denied by default

-- =============================================================================
-- TABLE: negotiation_proposals
-- Append-only for sellers. Admins can read all.
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "negotiation_proposals_super_admin_all"
  ON public.negotiation_proposals
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: read all for own company
CREATE POLICY "negotiation_proposals_admin_all"
  ON public.negotiation_proposals
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SELLER: read + insert on proposals for own negotiations
CREATE POLICY "negotiation_proposals_seller_select"
  ON public.negotiation_proposals
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id       = public.auth_company_id()
    AND negotiation_id IN (
      SELECT id FROM public.negotiations
      WHERE seller_id   = auth.uid()
      AND   company_id  = public.auth_company_id()
    )
  );

CREATE POLICY "negotiation_proposals_seller_insert"
  ON public.negotiation_proposals
  FOR INSERT
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id       = public.auth_company_id()
    AND negotiation_id IN (
      SELECT id FROM public.negotiations
      WHERE seller_id  = auth.uid()
      AND   company_id = public.auth_company_id()
    )
  );

-- No UPDATE / DELETE on proposals for anyone (append-only by design)

-- =============================================================================
-- TABLE: sales
-- SDR has NO access. Seller: read own. Admin: read all + confirm delivery.
-- Sales are created only by the negotiation trigger (SECURITY DEFINER).
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "sales_super_admin_all"
  ON public.sales
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- ADMIN: read all + update (delivery confirmation, cancellation)
CREATE POLICY "sales_admin_all"
  ON public.sales
  FOR ALL
  USING (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    public.auth_is_admin()
    AND company_id = public.auth_company_id()
  );

-- SELLER: read own sales only (no write via API — created by trigger)
CREATE POLICY "sales_seller_select"
  ON public.sales
  FOR SELECT
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

-- Allow seller to update delivery confirmation on own sales
CREATE POLICY "sales_seller_delivery_update"
  ON public.sales
  FOR UPDATE
  USING (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
    AND status     = 'pendente_entrega'
  )
  WITH CHECK (
    public.auth_has_role('seller')
    AND company_id = public.auth_company_id()
    AND seller_id  = auth.uid()
  );

-- SDR: intentionally NO policies

-- =============================================================================
-- TABLE: audit_logs
-- Read-only via API. Inserts exclusively via SECURITY DEFINER triggers.
-- No UPDATE or DELETE policies intentionally → immutable.
-- =============================================================================

-- SUPER_ADMIN: read all
CREATE POLICY "audit_logs_super_admin_select"
  ON public.audit_logs
  FOR SELECT
  USING (public.auth_is_super_admin());

-- ADMIN: read own company logs only
CREATE POLICY "audit_logs_admin_select"
  ON public.audit_logs
  FOR SELECT
  USING (
    public.auth_is_admin()
    AND (
      company_id = public.auth_company_id()
      OR company_id IS NULL
    )
  );

-- No INSERT / UPDATE / DELETE policies → blocked for all roles via API.
-- The fn_audit_log() trigger runs as SECURITY DEFINER and bypasses RLS.

-- =============================================================================
-- TABLE: notifications
-- Users can only see and manage their own notifications.
-- Inserts happen via SECURITY DEFINER trigger functions only.
-- =============================================================================

-- SUPER_ADMIN: unrestricted
CREATE POLICY "notifications_super_admin_all"
  ON public.notifications
  FOR ALL
  USING (public.auth_is_super_admin())
  WITH CHECK (public.auth_is_super_admin());

-- Any authenticated user: read and update (mark as read) own notifications
CREATE POLICY "notifications_owner_select"
  ON public.notifications
  FOR SELECT
  USING (
    user_id     = auth.uid()
    AND company_id = public.auth_company_id()
  );

CREATE POLICY "notifications_owner_update"
  ON public.notifications
  FOR UPDATE
  USING (
    user_id     = auth.uid()
    AND company_id = public.auth_company_id()
  )
  WITH CHECK (
    user_id    = auth.uid()
    AND company_id = public.auth_company_id()
    -- Only allowed update: marking as read
    AND is_read = true
  );

-- =============================================================================
-- GRANT PERMISSIONS
-- Grant usage on public schema to authenticated role so RLS can evaluate.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- authenticated role: read/write on operational tables (RLS further restricts)
GRANT SELECT, INSERT, UPDATE ON TABLE public.companies             TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles              TO authenticated;
GRANT SELECT                 ON TABLE public.user_companies        TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.pipeline_stages       TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.leads                 TO authenticated;
GRANT SELECT                 ON TABLE public.lead_activities       TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.tasks                 TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.visits                TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.negotiations          TO authenticated;
GRANT SELECT, INSERT         ON TABLE public.negotiation_proposals TO authenticated;
GRANT SELECT, UPDATE         ON TABLE public.sales                 TO authenticated;
GRANT SELECT                 ON TABLE public.audit_logs            TO authenticated;
GRANT SELECT, UPDATE         ON TABLE public.notifications         TO authenticated;

-- service_role bypasses RLS entirely (used for admin operations + triggers)
GRANT ALL ON ALL TABLES    IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- =============================================================================
-- END OF RLS
-- =============================================================================
