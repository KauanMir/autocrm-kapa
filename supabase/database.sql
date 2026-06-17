-- =============================================================================
-- AutoCRM — DATABASE SCHEMA
-- Version: 1.0.0
-- PostgreSQL 15+ / Supabase
-- Execution order: 1 of 4 (database → triggers → rls → seed)
-- =============================================================================

-- =============================================================================
-- EXTENSIONS
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- =============================================================================
-- FULL-TEXT SEARCH CONFIGURATION (Portuguese + unaccent)
-- =============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_ts_config WHERE cfgname = 'portuguese_unaccent'
  ) THEN
    CREATE TEXT SEARCH CONFIGURATION portuguese_unaccent (COPY = pg_catalog.portuguese);
    ALTER TEXT SEARCH CONFIGURATION portuguese_unaccent
      ALTER MAPPING FOR hword, hword_part, word
      WITH unaccent, portuguese_stem;
  END IF;
END
$$;

-- =============================================================================
-- CUSTOM ENUM TYPES
-- =============================================================================

DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM (
    'super_admin',
    'admin',
    'sdr',
    'seller'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.lead_status AS ENUM (
    'novo',
    'qualificado',
    'em_negociacao',
    'convertido',
    'perdido'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.task_status AS ENUM (
    'pendente',
    'em_andamento',
    'concluida',
    'cancelada',
    'atrasada'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.task_priority AS ENUM (
    'alta',
    'media',
    'baixa'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.visit_status AS ENUM (
    'agendada',
    'confirmada',
    'realizada',
    'nao_compareceu',
    'cancelada',
    'reagendada'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.negotiation_status AS ENUM (
    'aberta',
    'aguardando_aprovacao',
    'aprovada',
    'recusada',
    'fechada',
    'perdida'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.sale_status AS ENUM (
    'pendente_entrega',
    'entregue',
    'cancelada'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_method AS ENUM (
    'a_vista',
    'financiamento',
    'consorcio',
    'leasing'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.loss_reason AS ENUM (
    'preco',
    'produto',
    'concorrente',
    'prazo',
    'credito_negado',
    'desistencia',
    'sem_contato',
    'outro'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.audit_action AS ENUM (
    'INSERT',
    'UPDATE',
    'DELETE',
    'SOFT_DELETE',
    'LOGIN',
    'LOGOUT',
    'ACCESS_DENIED',
    'EXPORT',
    'IMPORT'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================================================
-- TABLE: companies
-- Each row is a dealership (revenda) subscribed to the platform.
-- Created by SUPER_ADMIN; tenant isolation is keyed on this table.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.companies (
  id                uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text          NOT NULL CHECK (char_length(name) BETWEEN 2 AND 200),
  slug              text          NOT NULL UNIQUE,
  cnpj              text          UNIQUE CHECK (cnpj ~ '^[0-9]{14}$' OR cnpj IS NULL),
  phone             text,
  email             text,
  address           text,
  city              text,
  state             text          CHECK (char_length(state) = 2 OR state IS NULL),
  logo_url          text,
  timezone          text          NOT NULL DEFAULT 'America/Sao_Paulo',
  plan              text          NOT NULL DEFAULT 'trial'
                                    CHECK (plan IN ('trial', 'basic', 'pro', 'enterprise')),
  plan_expires_at   timestamptz,
  max_users         integer       NOT NULL DEFAULT 5 CHECK (max_users > 0),
  is_active         boolean       NOT NULL DEFAULT true,
  -- JSONB settings bucket: max_discount_percent, notification prefs, etc.
  settings          jsonb         NOT NULL DEFAULT '{}'::jsonb,
  created_at        timestamptz   NOT NULL DEFAULT now(),
  updated_at        timestamptz   NOT NULL DEFAULT now(),
  deleted_at        timestamptz
);

COMMENT ON TABLE  public.companies              IS 'Each dealership (tenant) on the platform.';
COMMENT ON COLUMN public.companies.slug         IS 'URL-friendly unique identifier generated from name.';
COMMENT ON COLUMN public.companies.settings     IS 'Flexible JSONB config: max_discount_percent, notification prefs, custom fields.';

-- =============================================================================
-- TABLE: profiles
-- Extension of auth.users. One row per authenticated user, linked by same UUID.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id                    uuid          PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id            uuid          REFERENCES public.companies(id) ON DELETE RESTRICT,
  full_name             text          NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 200),
  email                 text          NOT NULL UNIQUE,
  phone                 text,
  role                  public.user_role  NOT NULL DEFAULT 'seller',
  avatar_url            text,
  is_active             boolean       NOT NULL DEFAULT true,
  last_login_at         timestamptz,
  notification_settings jsonb         NOT NULL DEFAULT '{}'::jsonb,
  created_at            timestamptz   NOT NULL DEFAULT now(),
  updated_at            timestamptz   NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.profiles            IS 'App-level user profile, mirroring auth.users.';
COMMENT ON COLUMN public.profiles.company_id IS 'NULL only for SUPER_ADMIN.';
COMMENT ON COLUMN public.profiles.role       IS 'Stored here and mirrored to JWT app_metadata for RLS.';

-- =============================================================================
-- TABLE: user_companies
-- Allows a single user (e.g., ADMIN) to belong to multiple companies.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.user_companies (
  id          uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid          NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id  uuid          NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  role        public.user_role  NOT NULL,
  is_primary  boolean       NOT NULL DEFAULT false,
  created_at  timestamptz   NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id)
);

COMMENT ON TABLE public.user_companies IS 'Many-to-many: user can be admin/seller across multiple companies.';

-- =============================================================================
-- TABLE: pipeline_stages
-- Configurable kanban columns per company. 5 default stages seeded on creation.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.pipeline_stages (
  id                    uuid      PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id            uuid      NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  name                  text      NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  description           text,
  position              integer   NOT NULL CHECK (position > 0),
  color                 text      CHECK (color ~ '^#[0-9A-Fa-f]{6}$' OR color IS NULL),
  is_default_entry      boolean   NOT NULL DEFAULT false,
  is_won                boolean   NOT NULL DEFAULT false,
  is_lost               boolean   NOT NULL DEFAULT false,
  requires_negotiation  boolean   NOT NULL DEFAULT false,
  created_at            timestamptz   NOT NULL DEFAULT now(),
  updated_at            timestamptz   NOT NULL DEFAULT now(),
  UNIQUE (company_id, position),
  UNIQUE (company_id, name),
  -- A stage cannot be both won and lost
  CONSTRAINT pipeline_stages_won_xor_lost CHECK (NOT (is_won AND is_lost))
);

COMMENT ON TABLE  public.pipeline_stages                    IS 'Kanban pipeline stages, configurable per company.';
COMMENT ON COLUMN public.pipeline_stages.is_default_entry  IS 'Only one stage per company should be true. Enforced by trigger.';
COMMENT ON COLUMN public.pipeline_stages.is_won            IS 'Moving a lead here marks them as converted.';

-- =============================================================================
-- TABLE: leads
-- Core CRM entity. Every potential customer tracked from entry to conversion.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.leads (
  id                      uuid                  PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id              uuid                  NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  current_stage_id        uuid                  REFERENCES public.pipeline_stages(id) ON DELETE SET NULL,
  assigned_to             uuid                  REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by              uuid                  NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  name                    text                  NOT NULL CHECK (char_length(name) BETWEEN 2 AND 200),
  phone                   text                  NOT NULL CHECK (phone ~ '^[0-9]{10,11}$'),
  phone_secondary         text                  CHECK (phone_secondary ~ '^[0-9]{10,11}$' OR phone_secondary IS NULL),
  email                   text,
  cpf                     text                  CHECK (cpf ~ '^[0-9]{11}$' OR cpf IS NULL),
  status                  public.lead_status    NOT NULL DEFAULT 'novo',
  interest_vehicle        text,
  interest_year_from      smallint              CHECK (interest_year_from >= 1990 OR interest_year_from IS NULL),
  interest_year_to        smallint              CHECK (interest_year_to <= 2100 OR interest_year_to IS NULL),
  payment_method          public.payment_method,
  has_trade_in            boolean,
  trade_in_vehicle        text,
  trade_in_estimated_value  decimal(12,2)       CHECK (trade_in_estimated_value > 0 OR trade_in_estimated_value IS NULL),
  budget                  decimal(12,2)         CHECK (budget > 0 OR budget IS NULL),
  urgency                 text                  CHECK (urgency IN ('baixa', 'media', 'alta') OR urgency IS NULL),
  origin                  text                  CHECK (origin IN ('visita_fisica','telefone','indicacao','portal','site','outro') OR origin IS NULL),
  origin_detail           text,
  quality_score           smallint              CHECK (quality_score BETWEEN 0 AND 10 OR quality_score IS NULL),
  notes                   text,
  -- Denormalized for dashboard performance; updated by triggers
  last_activity_at        timestamptz,
  last_activity_type      text,
  -- Loss fields
  lost_reason             public.loss_reason,
  lost_reason_notes       text,
  lost_at                 timestamptz,
  -- Conversion
  converted_at            timestamptz,
  created_at              timestamptz           NOT NULL DEFAULT now(),
  updated_at              timestamptz           NOT NULL DEFAULT now(),
  deleted_at              timestamptz
);

COMMENT ON TABLE  public.leads                    IS 'Central CRM entity: every potential customer.';
COMMENT ON COLUMN public.leads.phone              IS 'Digits only (10 or 11 chars). Used for duplicate detection.';
COMMENT ON COLUMN public.leads.last_activity_at   IS 'Denormalized: updated via trigger on tasks/visits/negotiations.';
COMMENT ON COLUMN public.leads.quality_score      IS 'Calculated by application logic from qualification fields.';

-- =============================================================================
-- TABLE: lead_activities
-- Immutable event-log (timeline) for each lead. Insert-only via triggers.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.lead_activities (
  id          uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  uuid          NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  lead_id     uuid          NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id     uuid          REFERENCES public.profiles(id) ON DELETE SET NULL,
  type        text          NOT NULL
                              CHECK (type IN (
                                'lead_created','status_changed','assigned','note_added',
                                'task_created','visit_scheduled','visit_result',
                                'negotiation_opened','negotiation_closed','sale_created','stage_changed'
                              )),
  title       text          NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  content     text,
  metadata    jsonb,
  created_at  timestamptz   NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.lead_activities IS 'Immutable timeline of all events on a lead. Insert-only (triggers only).';

-- =============================================================================
-- TABLE: tasks
-- Action items linked to leads, with due dates and assignments.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.tasks (
  id                uuid                  PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id        uuid                  NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  lead_id           uuid                  REFERENCES public.leads(id) ON DELETE SET NULL,
  assigned_to       uuid                  NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_by        uuid                  NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title             text                  NOT NULL CHECK (char_length(title) BETWEEN 3 AND 200),
  description       text,
  type              text                  NOT NULL DEFAULT 'manual'
                                            CHECK (type IN (
                                              'manual','auto_first_contact',
                                              'auto_followup','auto_visit_confirm','auto_reschedule'
                                            )),
  status            public.task_status    NOT NULL DEFAULT 'pendente',
  priority          public.task_priority  NOT NULL DEFAULT 'media',
  due_date          date,
  due_time          time,
  completed_at      timestamptz,
  completed_by      uuid                  REFERENCES public.profiles(id) ON DELETE SET NULL,
  completion_notes  text,
  cancelled_at      timestamptz,
  created_at        timestamptz           NOT NULL DEFAULT now(),
  updated_at        timestamptz           NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.tasks IS 'Scheduled action items (manual or auto-created) linked to leads.';

-- =============================================================================
-- TABLE: visits
-- Scheduled in-person meetings between customers and sellers.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.visits (
  id                    uuid                PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id            uuid                NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  lead_id               uuid                NOT NULL REFERENCES public.leads(id) ON DELETE RESTRICT,
  seller_id             uuid                NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  scheduled_by          uuid                NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  scheduled_at          timestamptz         NOT NULL,
  duration_minutes      integer             NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  location              text,
  vehicles_to_show      text[],
  notes                 text,
  status                public.visit_status NOT NULL DEFAULT 'agendada',
  confirmation_notes    text,
  result_notes          text,
  result_recorded_at    timestamptz,
  result_recorded_by    uuid                REFERENCES public.profiles(id) ON DELETE SET NULL,
  no_show_reason        text,
  -- Self-reference: if rescheduled, points to the replacement visit
  rescheduled_to        uuid                REFERENCES public.visits(id) ON DELETE SET NULL,
  cancelled_at          timestamptz,
  cancelled_reason      text,
  created_at            timestamptz         NOT NULL DEFAULT now(),
  updated_at            timestamptz         NOT NULL DEFAULT now(),
  -- Result notes are mandatory when status = 'realizada' (min 20 chars)
  CONSTRAINT visits_result_notes_required
    CHECK (
      status != 'realizada'
      OR (result_notes IS NOT NULL AND char_length(result_notes) >= 20)
    )
);

COMMENT ON TABLE  public.visits                          IS 'Customer visits to the dealership.';
COMMENT ON COLUMN public.visits.rescheduled_to          IS 'If this visit was rescheduled, points to the new visit.';
COMMENT ON COLUMN public.visits.result_notes            IS 'Required (min 20 chars) when status = realizada.';

-- =============================================================================
-- TABLE: negotiations
-- Formal price/terms negotiation for a vehicle purchase.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.negotiations (
  id                      uuid                        PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id              uuid                        NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  lead_id                 uuid                        NOT NULL REFERENCES public.leads(id) ON DELETE RESTRICT,
  seller_id               uuid                        NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  visit_id                uuid                        REFERENCES public.visits(id) ON DELETE SET NULL,
  created_by              uuid                        NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  vehicle                 text                        NOT NULL CHECK (char_length(vehicle) >= 2),
  vehicle_year            smallint                    CHECK (vehicle_year BETWEEN 1990 AND 2100 OR vehicle_year IS NULL),
  vehicle_color           text,
  vehicle_plate           text,
  list_price              decimal(12,2)               CHECK (list_price > 0 OR list_price IS NULL),
  proposed_price          decimal(12,2)               NOT NULL CHECK (proposed_price > 0),
  final_price             decimal(12,2)               CHECK (final_price > 0 OR final_price IS NULL),
  discount_amount         decimal(12,2)               CHECK (discount_amount >= 0 OR discount_amount IS NULL),
  discount_percent        decimal(5,2)                CHECK (
                                                        discount_percent BETWEEN 0 AND 100
                                                        OR discount_percent IS NULL
                                                      ),
  payment_method          public.payment_method       NOT NULL,
  installments            smallint                    CHECK (installments > 0 OR installments IS NULL),
  down_payment            decimal(12,2)               CHECK (down_payment >= 0 OR down_payment IS NULL),
  trade_in_vehicle        text,
  trade_in_value          decimal(12,2)               CHECK (trade_in_value >= 0 OR trade_in_value IS NULL),
  extras_included         text,
  status                  public.negotiation_status   NOT NULL DEFAULT 'aberta',
  approval_requested_at   timestamptz,
  approved_by             uuid                        REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at             timestamptz,
  approval_notes          text,
  lost_reason             public.loss_reason,
  lost_reason_notes       text,
  lost_at                 timestamptz,
  closed_at               timestamptz,
  created_at              timestamptz                 NOT NULL DEFAULT now(),
  updated_at              timestamptz                 NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.negotiations IS 'Formal negotiation between a seller and a lead.';

-- =============================================================================
-- TABLE: negotiation_proposals
-- Chronological history of proposals/counter-proposals in a negotiation.
-- Append-only; no updates or deletes.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.negotiation_proposals (
  id              uuid                    PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id      uuid                    NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  negotiation_id  uuid                    NOT NULL REFERENCES public.negotiations(id) ON DELETE RESTRICT,
  proposed_by     uuid                    REFERENCES public.profiles(id) ON DELETE SET NULL,
  direction       text                    NOT NULL
                                            CHECK (direction IN ('seller_to_client','client_to_seller')),
  price           decimal(12,2)           NOT NULL CHECK (price > 0),
  payment_method  public.payment_method,
  down_payment    decimal(12,2)           CHECK (down_payment >= 0 OR down_payment IS NULL),
  installments    smallint                CHECK (installments > 0 OR installments IS NULL),
  extras          text,
  notes           text,
  created_at      timestamptz             NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.negotiation_proposals IS 'Append-only log of proposals/counter-proposals.';

-- =============================================================================
-- TABLE: sales
-- Closed deals. Created automatically when a negotiation is marked as 'fechada'.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.sales (
  id                    uuid                PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id            uuid                NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  -- 1:1 with negotiation (enforced by UNIQUE constraint)
  negotiation_id        uuid                NOT NULL UNIQUE REFERENCES public.negotiations(id) ON DELETE RESTRICT,
  lead_id               uuid                NOT NULL REFERENCES public.leads(id) ON DELETE RESTRICT,
  seller_id             uuid                NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  vehicle               text                NOT NULL,
  vehicle_year          smallint,
  vehicle_color         text,
  vehicle_plate         text,
  vehicle_chassis       text,
  final_price           decimal(12,2)       NOT NULL CHECK (final_price > 0),
  down_payment          decimal(12,2)       CHECK (down_payment >= 0 OR down_payment IS NULL),
  trade_in_value        decimal(12,2)       CHECK (trade_in_value >= 0 OR trade_in_value IS NULL),
  payment_method        public.payment_method   NOT NULL,
  installments          smallint            CHECK (installments > 0 OR installments IS NULL),
  extras_included       text,
  status                public.sale_status  NOT NULL DEFAULT 'pendente_entrega',
  closed_at             timestamptz         NOT NULL,
  expected_delivery_at  date,
  delivered_at          timestamptz,
  delivery_confirmed_by uuid                REFERENCES public.profiles(id) ON DELETE SET NULL,
  delivery_notes        text,
  cancelled_at          timestamptz,
  cancelled_reason      text,
  cancelled_by          uuid                REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at            timestamptz         NOT NULL DEFAULT now(),
  updated_at            timestamptz         NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.sales IS 'Closed sales. Auto-created when negotiation status = fechada.';

-- =============================================================================
-- TABLE: audit_logs
-- Immutable platform-wide audit trail. Populated exclusively by triggers.
-- Uses bigserial PK for efficient range/date queries.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id              bigserial     PRIMARY KEY,
  company_id      uuid          REFERENCES public.companies(id) ON DELETE SET NULL,
  table_name      text          NOT NULL,
  record_id       uuid,
  action          public.audit_action   NOT NULL,
  old_data        jsonb,
  new_data        jsonb,
  changed_fields  text[],
  changed_by      uuid          REFERENCES auth.users(id) ON DELETE SET NULL,
  changed_by_email    text,
  changed_by_role     text,
  ip_address      inet,
  user_agent      text,
  session_id      text,
  severity        text          NOT NULL DEFAULT 'INFO'
                                  CHECK (severity IN ('INFO','WARNING','ERROR')),
  notes           text,
  created_at      timestamptz   NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.audit_logs         IS 'Immutable audit trail. No UPDATE or DELETE policies.';
COMMENT ON COLUMN public.audit_logs.id      IS 'bigserial for efficient chronological range scans.';

-- =============================================================================
-- TABLE: notifications
-- In-app notification bell items per user.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id          uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  uuid          NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id     uuid          NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type        text          NOT NULL
                              CHECK (type IN (
                                'new_lead','task_overdue','visit_today','approval_needed',
                                'lead_assigned','visit_result','negotiation_lost',
                                'sale_closed','system'
                              )),
  title       text          NOT NULL,
  body        text,
  entity_type text          CHECK (entity_type IN ('lead','task','visit','negotiation','sale') OR entity_type IS NULL),
  entity_id   uuid,
  action_url  text,
  is_read     boolean       NOT NULL DEFAULT false,
  read_at     timestamptz,
  created_at  timestamptz   NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.notifications IS 'In-app notification items. Read > 30 days → auto-deleted by maintenance job.';

-- =============================================================================
-- INDEXES
-- =============================================================================

-- companies
CREATE INDEX IF NOT EXISTS companies_active_idx
  ON public.companies (is_active, deleted_at);

-- profiles
CREATE INDEX IF NOT EXISTS profiles_company_idx
  ON public.profiles (company_id);

CREATE INDEX IF NOT EXISTS profiles_company_role_idx
  ON public.profiles (company_id, role);

CREATE INDEX IF NOT EXISTS profiles_company_active_idx
  ON public.profiles (company_id, is_active);

-- user_companies
CREATE INDEX IF NOT EXISTS user_companies_user_idx
  ON public.user_companies (user_id);

CREATE INDEX IF NOT EXISTS user_companies_company_idx
  ON public.user_companies (company_id);

-- pipeline_stages
CREATE INDEX IF NOT EXISTS pipeline_stages_company_idx
  ON public.pipeline_stages (company_id);

-- leads (comprehensive — queries are highly varied)
CREATE INDEX IF NOT EXISTS leads_company_idx
  ON public.leads (company_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_company_status_idx
  ON public.leads (company_id, status)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_company_assigned_idx
  ON public.leads (company_id, assigned_to)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_company_stage_idx
  ON public.leads (company_id, current_stage_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_company_created_idx
  ON public.leads (company_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_phone_company_idx
  ON public.leads (phone, company_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS leads_activity_idx
  ON public.leads (company_id, last_activity_at DESC)
  WHERE deleted_at IS NULL;

-- Full-text search on leads (name + phone + email)
CREATE INDEX IF NOT EXISTS leads_search_idx
  ON public.leads
  USING GIN (
    to_tsvector(
      'portuguese_unaccent',
      coalesce(name, '')  || ' ' ||
      coalesce(phone, '') || ' ' ||
      coalesce(email, '')
    )
  )
  WHERE deleted_at IS NULL;

-- lead_activities
CREATE INDEX IF NOT EXISTS lead_activities_lead_idx
  ON public.lead_activities (lead_id, created_at DESC);

CREATE INDEX IF NOT EXISTS lead_activities_company_idx
  ON public.lead_activities (company_id, created_at DESC);

-- tasks
CREATE INDEX IF NOT EXISTS tasks_company_assigned_idx
  ON public.tasks (company_id, assigned_to);

CREATE INDEX IF NOT EXISTS tasks_company_due_idx
  ON public.tasks (company_id, due_date);

CREATE INDEX IF NOT EXISTS tasks_company_status_due_idx
  ON public.tasks (company_id, status, due_date);

CREATE INDEX IF NOT EXISTS tasks_lead_idx
  ON public.tasks (lead_id);

-- visits
CREATE INDEX IF NOT EXISTS visits_company_seller_date_idx
  ON public.visits (company_id, seller_id, scheduled_at);

CREATE INDEX IF NOT EXISTS visits_company_date_idx
  ON public.visits (company_id, scheduled_at);

CREATE INDEX IF NOT EXISTS visits_company_status_idx
  ON public.visits (company_id, status);

CREATE INDEX IF NOT EXISTS visits_lead_idx
  ON public.visits (lead_id);

-- Partial index for conflict detection: skip cancelled/no-show visits
CREATE INDEX IF NOT EXISTS visits_conflict_idx
  ON public.visits (seller_id, scheduled_at)
  WHERE status NOT IN ('cancelada', 'nao_compareceu', 'reagendada');

-- negotiations
CREATE INDEX IF NOT EXISTS negotiations_company_idx
  ON public.negotiations (company_id);

CREATE INDEX IF NOT EXISTS negotiations_lead_idx
  ON public.negotiations (lead_id);

CREATE INDEX IF NOT EXISTS negotiations_seller_status_idx
  ON public.negotiations (company_id, seller_id, status);

-- Partial index for pending approvals dashboard widget
CREATE INDEX IF NOT EXISTS negotiations_approval_idx
  ON public.negotiations (company_id, created_at DESC)
  WHERE status = 'aguardando_aprovacao';

-- negotiation_proposals
CREATE INDEX IF NOT EXISTS negotiation_proposals_negotiation_idx
  ON public.negotiation_proposals (negotiation_id, created_at);

-- sales
CREATE INDEX IF NOT EXISTS sales_company_seller_idx
  ON public.sales (company_id, seller_id);

CREATE INDEX IF NOT EXISTS sales_company_closed_idx
  ON public.sales (company_id, closed_at DESC);

CREATE INDEX IF NOT EXISTS sales_company_status_idx
  ON public.sales (company_id, status);

-- audit_logs
CREATE INDEX IF NOT EXISTS audit_logs_company_date_idx
  ON public.audit_logs (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS audit_logs_record_idx
  ON public.audit_logs (table_name, record_id);

CREATE INDEX IF NOT EXISTS audit_logs_user_idx
  ON public.audit_logs (changed_by, created_at DESC);

-- Partial index: non-INFO severity for security alert queries
CREATE INDEX IF NOT EXISTS audit_logs_severity_idx
  ON public.audit_logs (company_id, created_at DESC)
  WHERE severity != 'INFO';

-- notifications
CREATE INDEX IF NOT EXISTS notifications_user_unread_idx
  ON public.notifications (user_id, created_at DESC)
  WHERE is_read = false;

CREATE INDEX IF NOT EXISTS notifications_company_idx
  ON public.notifications (company_id, created_at DESC);

-- =============================================================================
-- END OF SCHEMA
-- =============================================================================
