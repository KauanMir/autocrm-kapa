-- =============================================================================
-- AutoCRM — TRIGGERS & FUNCTIONS
-- Version: 1.0.0
-- PostgreSQL 15+ / Supabase
-- Execution order: 2 of 4 (database → triggers → rls → seed)
-- =============================================================================
-- Covers:
--   1. updated_at auto-maintenance
--   2. Profile auto-creation from auth.users
--   3. Audit logging (INSERT / UPDATE / DELETE) on critical tables
--   4. Lead activity timeline recording
--   5. Lead.last_activity_at denormalization
--   6. Lead status transitions driven by negotiation/sale events
--   7. Single is_default_entry enforcement per company
--   8. Auto-task creation on lead assignment
--   9. Auto-task creation on visit no-show
--  10. Sale auto-creation when negotiation is closed
--  11. Notification creation for key business events
-- =============================================================================

-- =============================================================================
-- SECTION 1 — updated_at MAINTENANCE
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Apply to every table that has updated_at
DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY[
    'companies',
    'profiles',
    'pipeline_stages',
    'leads',
    'tasks',
    'visits',
    'negotiations',
    'sales'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_set_updated_at ON public.%I;
       CREATE TRIGGER trg_set_updated_at
         BEFORE UPDATE ON public.%I
         FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- =============================================================================
-- SECTION 2 — PROFILE AUTO-CREATION
-- Creates a profiles row whenever a new auth.users row is inserted.
-- Reads full_name, role, company_id from raw_user_meta_data / raw_app_meta_data.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    company_id
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data  ->> 'full_name',
      NEW.raw_user_meta_data  ->> 'name',
      split_part(NEW.email, '@', 1)
    ),
    COALESCE(
      (NEW.raw_app_meta_data ->> 'role')::public.user_role,
      'seller'::public.user_role
    ),
    NULLIF(NEW.raw_app_meta_data ->> 'company_id', '')::uuid
  )
  ON CONFLICT (id) DO NOTHING; -- idempotent in case of replay

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_handle_new_auth_user();

-- Sync email on auth.users email change
CREATE OR REPLACE FUNCTION public.fn_sync_profile_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    UPDATE public.profiles
    SET email = NEW.email, updated_at = now()
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_on_auth_user_email_updated ON auth.users;
CREATE TRIGGER trg_on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_sync_profile_email();

-- =============================================================================
-- SECTION 3 — AUDIT LOGGING
-- Captures INSERT / UPDATE / DELETE on critical tables into audit_logs.
-- Runs as SECURITY DEFINER → bypasses RLS → always succeeds.
-- Sensitive fields (encrypted_password, tokens) are never in public schema,
-- so no additional masking is required here.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_audit_log()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old_data        jsonb;
  v_new_data        jsonb;
  v_changed_fields  text[];
  v_record_id       uuid;
  v_company_id      uuid;
  v_action          public.audit_action;
  v_severity        text := 'INFO';
BEGIN
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    v_action    := 'INSERT';
    v_new_data  := to_jsonb(NEW);
    v_old_data  := NULL;
    v_record_id := (to_jsonb(NEW) ->> 'id')::uuid;
    v_company_id := (to_jsonb(NEW) ->> 'company_id')::uuid;

  ELSIF TG_OP = 'UPDATE' THEN
    v_new_data := to_jsonb(NEW);
    v_old_data := to_jsonb(OLD);
    v_record_id := (to_jsonb(NEW) ->> 'id')::uuid;
    v_company_id := (to_jsonb(NEW) ->> 'company_id')::uuid;

    -- Detect soft-delete (deleted_at going from NULL to a value)
    IF (to_jsonb(OLD) ->> 'deleted_at') IS NULL
       AND (to_jsonb(NEW) ->> 'deleted_at') IS NOT NULL THEN
      v_action := 'SOFT_DELETE';
    ELSE
      v_action := 'UPDATE';
    END IF;

    -- Compute which fields actually changed
    SELECT array_agg(key ORDER BY key)
    INTO v_changed_fields
    FROM (
      SELECT key
      FROM   jsonb_each_text(v_new_data) AS n(key, val)
      WHERE  n.val IS DISTINCT FROM (v_old_data ->> n.key)
    ) AS diff;

    -- No real change → skip the log entry
    IF v_changed_fields IS NULL OR array_length(v_changed_fields, 1) = 0 THEN
      RETURN COALESCE(NEW, OLD);
    END IF;

  ELSIF TG_OP = 'DELETE' THEN
    v_action     := 'DELETE';
    v_old_data   := to_jsonb(OLD);
    v_new_data   := NULL;
    v_record_id  := (to_jsonb(OLD) ->> 'id')::uuid;
    v_company_id := (to_jsonb(OLD) ->> 'company_id')::uuid;
    v_severity   := 'WARNING'; -- Hard deletes are always at least WARNING
  END IF;

  INSERT INTO public.audit_logs (
    company_id,
    table_name,
    record_id,
    action,
    old_data,
    new_data,
    changed_fields,
    changed_by,
    severity,
    created_at
  ) VALUES (
    v_company_id,
    TG_TABLE_NAME,
    v_record_id,
    v_action,
    v_old_data,
    v_new_data,
    v_changed_fields,
    auth.uid(),
    v_severity,
    now()
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Apply audit trigger to critical tables
DO $$
DECLARE
  tbl text;
  audited_tables text[] := ARRAY[
    'companies',
    'profiles',
    'pipeline_stages',
    'leads',
    'negotiations',
    'sales'
  ];
BEGIN
  FOREACH tbl IN ARRAY audited_tables LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_audit ON public.%I;
       CREATE TRIGGER trg_audit
         AFTER INSERT OR UPDATE OR DELETE ON public.%I
         FOR EACH ROW EXECUTE FUNCTION public.fn_audit_log();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- =============================================================================
-- SECTION 4 — LEAD ACTIVITY TIMELINE
-- Records events in lead_activities when key things happen on a lead.
-- =============================================================================

-- 4a. Record lead creation
CREATE OR REPLACE FUNCTION public.fn_lead_on_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.lead_activities (
    company_id, lead_id, user_id,
    type, title, metadata
  ) VALUES (
    NEW.company_id,
    NEW.id,
    NEW.created_by,
    'lead_created',
    'Lead criado',
    jsonb_build_object(
      'origin',        NEW.origin,
      'assigned_to',   NEW.assigned_to
    )
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lead_on_insert ON public.leads;
CREATE TRIGGER trg_lead_on_insert
  AFTER INSERT ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_lead_on_insert();

-- 4b. Record status changes and assignment changes on leads
CREATE OR REPLACE FUNCTION public.fn_lead_on_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Status changed
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, metadata
    ) VALUES (
      NEW.company_id,
      NEW.id,
      auth.uid(),
      'status_changed',
      'Status alterado: ' || OLD.status::text || ' → ' || NEW.status::text,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );
  END IF;

  -- Pipeline stage changed
  IF NEW.current_stage_id IS DISTINCT FROM OLD.current_stage_id THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, metadata
    ) VALUES (
      NEW.company_id,
      NEW.id,
      auth.uid(),
      'stage_changed',
      'Etapa do pipeline alterada',
      jsonb_build_object(
        'old_stage_id', OLD.current_stage_id,
        'new_stage_id', NEW.current_stage_id
      )
    );
  END IF;

  -- Seller assignment changed
  IF NEW.assigned_to IS DISTINCT FROM OLD.assigned_to THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, metadata
    ) VALUES (
      NEW.company_id,
      NEW.id,
      auth.uid(),
      'assigned',
      CASE
        WHEN NEW.assigned_to IS NULL THEN 'Lead removido da carteira'
        WHEN OLD.assigned_to IS NULL THEN 'Lead atribuído ao vendedor'
        ELSE 'Lead reatribuído'
      END,
      jsonb_build_object(
        'old_assigned_to', OLD.assigned_to,
        'new_assigned_to', NEW.assigned_to
      )
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lead_on_update ON public.leads;
CREATE TRIGGER trg_lead_on_update
  AFTER UPDATE ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_lead_on_update();

-- =============================================================================
-- SECTION 5 — LEAD last_activity_at DENORMALIZATION
-- Keeps leads.last_activity_at current whenever tasks, visits, or
-- negotiations related to a lead are inserted or updated.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_update_lead_last_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead_id     uuid;
  v_type_label  text;
BEGIN
  -- Resolve lead_id and a descriptive label per source table
  IF TG_TABLE_NAME = 'tasks' THEN
    v_lead_id    := COALESCE(NEW.lead_id, OLD.lead_id);
    v_type_label := 'task';
  ELSIF TG_TABLE_NAME = 'visits' THEN
    v_lead_id    := COALESCE(NEW.lead_id, OLD.lead_id);
    v_type_label := 'visit';
  ELSIF TG_TABLE_NAME = 'negotiations' THEN
    v_lead_id    := COALESCE(NEW.lead_id, OLD.lead_id);
    v_type_label := 'negotiation';
  ELSIF TG_TABLE_NAME = 'lead_activities' THEN
    v_lead_id    := COALESCE(NEW.lead_id, OLD.lead_id);
    v_type_label := COALESCE(NEW.type, 'activity');
  END IF;

  IF v_lead_id IS NOT NULL THEN
    UPDATE public.leads
    SET
      last_activity_at   = now(),
      last_activity_type = v_type_label
    WHERE id = v_lead_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Apply to tables that generate lead activity
DO $$
DECLARE
  tbl text;
  activity_tables text[] := ARRAY[
    'tasks',
    'visits',
    'negotiations',
    'lead_activities'
  ];
BEGIN
  FOREACH tbl IN ARRAY activity_tables LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_update_lead_last_activity ON public.%I;
       CREATE TRIGGER trg_update_lead_last_activity
         AFTER INSERT OR UPDATE ON public.%I
         FOR EACH ROW EXECUTE FUNCTION public.fn_update_lead_last_activity();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- =============================================================================
-- SECTION 6 — PIPELINE_STAGES: ENFORCE SINGLE DEFAULT ENTRY
-- If a new/updated stage sets is_default_entry = true, reset all others
-- in the same company to false. Uses BEFORE trigger to stay atomic.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_enforce_single_default_stage()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_default_entry = true THEN
    UPDATE public.pipeline_stages
    SET    is_default_entry = false
    WHERE  company_id       = NEW.company_id
    AND    id              != NEW.id
    AND    is_default_entry  = true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_single_default_stage ON public.pipeline_stages;
CREATE TRIGGER trg_enforce_single_default_stage
  BEFORE INSERT OR UPDATE OF is_default_entry ON public.pipeline_stages
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_enforce_single_default_stage();

-- =============================================================================
-- SECTION 7 — AUTO-TASK ON LEAD ASSIGNMENT
-- When a lead gets assigned to a seller (assigned_to becomes non-null),
-- create a high-priority "Primeiro Contato" task due same day.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_auto_task_on_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only fire when assignment changes to a real user
  IF NEW.assigned_to IS NOT NULL
     AND NEW.assigned_to IS DISTINCT FROM OLD.assigned_to THEN

    INSERT INTO public.tasks (
      company_id,
      lead_id,
      assigned_to,
      created_by,
      title,
      type,
      status,
      priority,
      due_date,
      due_time
    ) VALUES (
      NEW.company_id,
      NEW.id,
      NEW.assigned_to,
      COALESCE(auth.uid(), NEW.assigned_to),
      'Primeiro Contato',
      'auto_first_contact',
      'pendente',
      'alta',
      CURRENT_DATE,
      -- Due 2 business hours from now (simplified: current time + 2h)
      (now() AT TIME ZONE 'America/Sao_Paulo' + interval '2 hours')::time
    );

    -- Notify the seller
    INSERT INTO public.notifications (
      company_id, user_id, type, title, body,
      entity_type, entity_id, action_url
    ) VALUES (
      NEW.company_id,
      NEW.assigned_to,
      'lead_assigned',
      'Novo lead atribuído a você',
      'O lead ' || NEW.name || ' foi atribuído à sua carteira.',
      'lead',
      NEW.id,
      '/leads/' || NEW.id::text
    );

  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_task_on_assignment ON public.leads;
CREATE TRIGGER trg_auto_task_on_assignment
  AFTER UPDATE OF assigned_to ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_auto_task_on_assignment();

-- Also trigger on INSERT when assigned_to is already set
CREATE OR REPLACE FUNCTION public.fn_auto_task_on_lead_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.assigned_to IS NOT NULL THEN
    INSERT INTO public.tasks (
      company_id,
      lead_id,
      assigned_to,
      created_by,
      title,
      type,
      status,
      priority,
      due_date,
      due_time
    ) VALUES (
      NEW.company_id,
      NEW.id,
      NEW.assigned_to,
      NEW.created_by,
      'Primeiro Contato',
      'auto_first_contact',
      'pendente',
      'alta',
      CURRENT_DATE,
      (now() AT TIME ZONE 'America/Sao_Paulo' + interval '2 hours')::time
    );

    INSERT INTO public.notifications (
      company_id, user_id, type, title, body,
      entity_type, entity_id, action_url
    ) VALUES (
      NEW.company_id,
      NEW.assigned_to,
      'lead_assigned',
      'Novo lead atribuído a você',
      'O lead ' || NEW.name || ' foi atribuído à sua carteira.',
      'lead',
      NEW.id,
      '/leads/' || NEW.id::text
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_task_on_lead_insert ON public.leads;
CREATE TRIGGER trg_auto_task_on_lead_insert
  AFTER INSERT ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_auto_task_on_lead_insert();

-- =============================================================================
-- SECTION 8 — AUTO-TASK ON VISIT NO-SHOW
-- When a visit is set to 'nao_compareceu', create a reschedule task.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_auto_task_on_no_show()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead_name text;
BEGIN
  -- Only act on status transition TO nao_compareceu
  IF NEW.status = 'nao_compareceu'
     AND OLD.status IS DISTINCT FROM 'nao_compareceu' THEN

    SELECT name INTO v_lead_name
    FROM public.leads
    WHERE id = NEW.lead_id;

    INSERT INTO public.tasks (
      company_id,
      lead_id,
      assigned_to,
      created_by,
      title,
      description,
      type,
      status,
      priority,
      due_date
    ) VALUES (
      NEW.company_id,
      NEW.lead_id,
      NEW.seller_id,
      NEW.seller_id,
      'Reagendar visita — ' || coalesce(v_lead_name, 'cliente'),
      'Cliente não compareceu à visita de ' ||
        to_char(NEW.scheduled_at AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI') ||
        '. Entrar em contato para reagendar.',
      'auto_reschedule',
      'pendente',
      'alta',
      CURRENT_DATE + 1
    );

    -- Record in lead timeline
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, content, metadata
    ) VALUES (
      NEW.company_id,
      NEW.lead_id,
      auth.uid(),
      'visit_result',
      'Visita: cliente não compareceu',
      NEW.no_show_reason,
      jsonb_build_object('visit_id', NEW.id, 'scheduled_at', NEW.scheduled_at)
    );

  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_task_on_no_show ON public.visits;
CREATE TRIGGER trg_auto_task_on_no_show
  AFTER UPDATE OF status ON public.visits
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_auto_task_on_no_show();

-- =============================================================================
-- SECTION 9 — VISIT ACTIVITY RECORDING
-- Records key visit events in the lead timeline.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_visit_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- New visit scheduled
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, metadata
    ) VALUES (
      NEW.company_id,
      NEW.lead_id,
      NEW.scheduled_by,
      'visit_scheduled',
      'Visita agendada para ' ||
        to_char(NEW.scheduled_at AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
      jsonb_build_object('visit_id', NEW.id, 'scheduled_at', NEW.scheduled_at)
    );
    RETURN NEW;
  END IF;

  -- Visit completed with result
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'realizada'
     AND OLD.status IS DISTINCT FROM 'realizada' THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, content, metadata
    ) VALUES (
      NEW.company_id,
      NEW.lead_id,
      NEW.result_recorded_by,
      'visit_result',
      'Visita realizada',
      NEW.result_notes,
      jsonb_build_object('visit_id', NEW.id)
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_visit_activity ON public.visits;
CREATE TRIGGER trg_visit_activity
  AFTER INSERT OR UPDATE OF status ON public.visits
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_visit_activity();

-- =============================================================================
-- SECTION 10 — NEGOTIATION: ACTIVITY RECORDING + LEAD STATUS SYNC
-- Opens and closes negotiations, syncs lead status accordingly.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_negotiation_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Negotiation opened (INSERT)
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.lead_activities (
      company_id, lead_id, user_id,
      type, title, metadata
    ) VALUES (
      NEW.company_id,
      NEW.lead_id,
      NEW.created_by,
      'negotiation_opened',
      'Negociação aberta — ' || NEW.vehicle,
      jsonb_build_object(
        'negotiation_id',  NEW.id,
        'vehicle',         NEW.vehicle,
        'proposed_price',  NEW.proposed_price,
        'payment_method',  NEW.payment_method
      )
    );

    -- Move lead to em_negociacao if not already
    UPDATE public.leads
    SET status = 'em_negociacao'
    WHERE id = NEW.lead_id
    AND   status NOT IN ('em_negociacao', 'convertido');

    RETURN NEW;
  END IF;

  -- Status changes on existing negotiation
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN

    -- Negotiation won → create sale, update lead
    IF NEW.status = 'fechada' AND OLD.status != 'fechada' THEN

      INSERT INTO public.lead_activities (
        company_id, lead_id, user_id,
        type, title, metadata
      ) VALUES (
        NEW.company_id,
        NEW.lead_id,
        auth.uid(),
        'negotiation_closed',
        'Negociação fechada — ' || NEW.vehicle,
        jsonb_build_object(
          'negotiation_id', NEW.id,
          'final_price',    NEW.final_price,
          'payment_method', NEW.payment_method
        )
      );

      -- Auto-create sale from negotiation
      INSERT INTO public.sales (
        company_id,
        negotiation_id,
        lead_id,
        seller_id,
        vehicle,
        vehicle_year,
        vehicle_color,
        vehicle_plate,
        final_price,
        down_payment,
        trade_in_value,
        payment_method,
        installments,
        extras_included,
        status,
        closed_at
      ) VALUES (
        NEW.company_id,
        NEW.id,
        NEW.lead_id,
        NEW.seller_id,
        NEW.vehicle,
        NEW.vehicle_year,
        NEW.vehicle_color,
        NEW.vehicle_plate,
        COALESCE(NEW.final_price, NEW.proposed_price),
        NEW.down_payment,
        NEW.trade_in_value,
        NEW.payment_method,
        NEW.installments,
        NEW.extras_included,
        'pendente_entrega',
        COALESCE(NEW.closed_at, now())
      );

    -- Negotiation lost
    ELSIF NEW.status = 'perdida' AND OLD.status != 'perdida' THEN

      INSERT INTO public.lead_activities (
        company_id, lead_id, user_id,
        type, title, content, metadata
      ) VALUES (
        NEW.company_id,
        NEW.lead_id,
        auth.uid(),
        'negotiation_closed',
        'Negociação perdida — ' || NEW.vehicle,
        NEW.lost_reason_notes,
        jsonb_build_object(
          'negotiation_id', NEW.id,
          'lost_reason',    NEW.lost_reason
        )
      );

    -- Approval requested
    ELSIF NEW.status = 'aguardando_aprovacao' THEN

      -- Notify ADMIN
      INSERT INTO public.notifications (
        company_id, user_id, type, title, body,
        entity_type, entity_id, action_url
      )
      SELECT
        NEW.company_id,
        p.id,
        'approval_needed',
        'Negociação aguarda aprovação',
        'Desconto acima do limite foi solicitado por ' ||
          (SELECT full_name FROM public.profiles WHERE id = NEW.seller_id LIMIT 1),
        'negotiation',
        NEW.id,
        '/negotiations/' || NEW.id::text
      FROM public.profiles p
      WHERE p.company_id = NEW.company_id
      AND   p.role       = 'admin'
      AND   p.is_active  = true;

    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_negotiation_events ON public.negotiations;
CREATE TRIGGER trg_negotiation_events
  AFTER INSERT OR UPDATE OF status ON public.negotiations
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_negotiation_events();

-- =============================================================================
-- SECTION 11 — SALE: LEAD CONVERSION + ACTIVITY RECORDING
-- When a sale is created, mark the lead as converted.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_sale_on_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Mark the lead as definitively converted
  UPDATE public.leads
  SET
    status       = 'convertido',
    converted_at = now()
  WHERE id = NEW.lead_id;

  -- Record in lead timeline
  INSERT INTO public.lead_activities (
    company_id, lead_id, user_id,
    type, title, metadata
  ) VALUES (
    NEW.company_id,
    NEW.lead_id,
    auth.uid(),
    'sale_created',
    'Venda registrada — ' || NEW.vehicle,
    jsonb_build_object(
      'sale_id',        NEW.id,
      'final_price',    NEW.final_price,
      'payment_method', NEW.payment_method
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sale_on_insert ON public.sales;
CREATE TRIGGER trg_sale_on_insert
  AFTER INSERT ON public.sales
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_sale_on_insert();

-- =============================================================================
-- SECTION 12 — HELPER FUNCTIONS (used by application layer + RLS)
-- =============================================================================

-- Returns the company_id of the currently authenticated user from JWT
CREATE OR REPLACE FUNCTION public.auth_company_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NULLIF(
    (auth.jwt() -> 'app_metadata' ->> 'company_id'),
    ''
  )::uuid;
$$;

-- Checks whether the current user has a specific role (from JWT app_metadata)
CREATE OR REPLACE FUNCTION public.auth_has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'role') = required_role;
$$;

-- True if the current user is SUPER_ADMIN
CREATE OR REPLACE FUNCTION public.auth_is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin';
$$;

-- True if the current user is ADMIN
CREATE OR REPLACE FUNCTION public.auth_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin';
$$;

-- True if the current user belongs to a given company
CREATE OR REPLACE FUNCTION public.auth_owns_company(cid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.auth_company_id() = cid;
$$;

-- Returns the user's role string (null if unauthenticated)
CREATE OR REPLACE FUNCTION public.auth_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'role';
$$;

-- =============================================================================
-- SECTION 13 — TASK OVERDUE MAINTENANCE
-- Marks tasks as 'atrasada' when due_date has passed and status is still
-- 'pendente' or 'em_andamento'. Called by a scheduled job (pg_cron or
-- Supabase Edge Function cron).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_mark_overdue_tasks()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  UPDATE public.tasks
  SET
    status     = 'atrasada',
    updated_at = now()
  WHERE status IN ('pendente', 'em_andamento')
  AND   due_date < CURRENT_DATE;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

COMMENT ON FUNCTION public.fn_mark_overdue_tasks IS
  'Called by scheduled job (daily). Returns count of tasks marked overdue.';

-- =============================================================================
-- SECTION 14 — NOTIFICATION CLEANUP
-- Deletes read notifications older than 30 days. Called by a scheduled job.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_cleanup_old_notifications()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.notifications
  WHERE is_read = true
  AND   read_at < now() - interval '30 days';

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

COMMENT ON FUNCTION public.fn_cleanup_old_notifications IS
  'Called by scheduled job (weekly). Returns count of deleted notifications.';

-- =============================================================================
-- SECTION 15 — AUDIT LOG RETENTION CLEANUP
-- Removes INFO-level audit logs older than 12 months.
-- WARNING+ logs have their own longer retention handled externally.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.fn_cleanup_old_audit_logs()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.audit_logs
  WHERE severity = 'INFO'
  AND   created_at < now() - interval '12 months';

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

COMMENT ON FUNCTION public.fn_cleanup_old_audit_logs IS
  'Called monthly. Deletes INFO-severity audit logs older than 12 months.';

-- =============================================================================
-- END OF TRIGGERS & FUNCTIONS
-- =============================================================================
