-- =============================================================================
-- AutoCRM — SEED DATA
-- Version: 1.0.0
-- PostgreSQL 15+ / Supabase
-- Execution order: 4 of 4 (database → triggers → rls → seed)
-- =============================================================================
-- Creates:
--   • 1 SUPER_ADMIN user (platform administrator)
--   • 1 Demo company  (Revenda Demo Automóveis)
--   • 1 ADMIN user    (gerente@revenda-demo.com.br)
--   • 2 SELLER users  (marcos@revenda-demo.com.br, joao@revenda-demo.com.br)
--   • 1 SDR user      (amanda@revenda-demo.com.br)
--   • 5 default pipeline stages for the demo company
--   • 3 sample leads (to validate the full funnel)
--   • 1 sample visit + 1 sample negotiation
--
-- PASSWORDS (change before going to production!):
--   super_admin  →  AutoCRM@Super2026!
--   admin        →  AutoCRM@Admin2026!
--   sellers/sdr  →  AutoCRM@Demo2026!
--
-- NOTE: Passwords are hashed with pgcrypto's crypt().
--       Requires pgcrypto extension (enabled in database.sql).
-- =============================================================================

BEGIN;

-- =============================================================================
-- KNOWN UUIDs (fixed so seed is idempotent across environments)
-- =============================================================================

DO $$ BEGIN

-- ─── UUID Constants ──────────────────────────────────────────────────────────
-- We use DO block variables to keep UUIDs consistent throughout.

-- Users (auth.users)
DECLARE
  uid_super_admin   uuid := '00000000-0000-0000-0000-000000000001';
  uid_admin         uuid := '00000000-0000-0000-0000-000000000002';
  uid_seller_marcos uuid := '00000000-0000-0000-0000-000000000003';
  uid_seller_joao   uuid := '00000000-0000-0000-0000-000000000004';
  uid_sdr_amanda    uuid := '00000000-0000-0000-0000-000000000005';

-- Company
  uid_company       uuid := '10000000-0000-0000-0000-000000000001';

-- Pipeline stages
  uid_stage_novo    uuid := '20000000-0000-0000-0000-000000000001';
  uid_stage_qual    uuid := '20000000-0000-0000-0000-000000000002';
  uid_stage_visit   uuid := '20000000-0000-0000-0000-000000000003';
  uid_stage_neg     uuid := '20000000-0000-0000-0000-000000000004';
  uid_stage_fech    uuid := '20000000-0000-0000-0000-000000000005';

-- Sample leads
  uid_lead_carlos   uuid := '30000000-0000-0000-0000-000000000001';
  uid_lead_pedro    uuid := '30000000-0000-0000-0000-000000000002';
  uid_lead_ana      uuid := '30000000-0000-0000-0000-000000000003';

-- Sample visit
  uid_visit_1       uuid := '40000000-0000-0000-0000-000000000001';

-- Sample negotiation
  uid_neg_1         uuid := '50000000-0000-0000-0000-000000000001';

BEGIN

-- =============================================================================
-- SECTION 1: AUTH USERS
-- Insert directly into auth.users so Supabase Auth recognises them.
-- Password hashes are computed at seed time via pgcrypto.
-- =============================================================================

INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at
)
VALUES

-- SUPER_ADMIN
(
  uid_super_admin,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'super@autocrm.com.br',
  crypt('AutoCRM@Super2026!', gen_salt('bf', 10)),
  now(),
  jsonb_build_object('role', 'super_admin', 'company_id', null),
  jsonb_build_object('full_name', 'Super Admin AutoCRM'),
  false,
  now(),
  now()
),

-- ADMIN (gerente da Revenda Demo)
(
  uid_admin,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'gerente@revenda-demo.com.br',
  crypt('AutoCRM@Admin2026!', gen_salt('bf', 10)),
  now(),
  jsonb_build_object('role', 'admin', 'company_id', uid_company::text),
  jsonb_build_object('full_name', 'Roberto Gestão'),
  false,
  now(),
  now()
),

-- SELLER: Marcos
(
  uid_seller_marcos,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'marcos@revenda-demo.com.br',
  crypt('AutoCRM@Demo2026!', gen_salt('bf', 10)),
  now(),
  jsonb_build_object('role', 'seller', 'company_id', uid_company::text),
  jsonb_build_object('full_name', 'Marcos Silva'),
  false,
  now(),
  now()
),

-- SELLER: João
(
  uid_seller_joao,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'joao@revenda-demo.com.br',
  crypt('AutoCRM@Demo2026!', gen_salt('bf', 10)),
  now(),
  jsonb_build_object('role', 'seller', 'company_id', uid_company::text),
  jsonb_build_object('full_name', 'João Ferreira'),
  false,
  now(),
  now()
),

-- SDR: Amanda
(
  uid_sdr_amanda,
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'amanda@revenda-demo.com.br',
  crypt('AutoCRM@Demo2026!', gen_salt('bf', 10)),
  now(),
  jsonb_build_object('role', 'sdr', 'company_id', uid_company::text),
  jsonb_build_object('full_name', 'Amanda Rodrigues'),
  false,
  now(),
  now()
)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SECTION 2: COMPANY
-- =============================================================================

INSERT INTO public.companies (
  id,
  name,
  slug,
  cnpj,
  phone,
  email,
  address,
  city,
  state,
  timezone,
  plan,
  max_users,
  is_active,
  settings
)
VALUES (
  uid_company,
  'Revenda Demo Automóveis',
  'revenda-demo',
  '12345678000195',
  '1130001234',
  'contato@revenda-demo.com.br',
  'Av. Paulista, 1000 - Bela Vista',
  'São Paulo',
  'SP',
  'America/Sao_Paulo',
  'pro',
  20,
  true,
  jsonb_build_object(
    'max_discount_percent',      5,
    'require_approval_above',    5,
    'first_contact_hours',       2,
    'inactive_lead_alert_days',  7,
    'notifications', jsonb_build_object(
      'new_lead_assigned',       true,
      'task_overdue',            true,
      'visit_today',             true,
      'approval_needed',         true,
      'sale_closed',             true
    )
  )
)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SECTION 3: PROFILES
-- The fn_handle_new_auth_user trigger creates profiles automatically,
-- but we insert explicitly here to guarantee the seed is idempotent
-- even when running against a fresh DB where the trigger may not have fired.
-- =============================================================================

INSERT INTO public.profiles (
  id, company_id, full_name, email, role, is_active
)
VALUES
  (uid_super_admin,   NULL,        'Super Admin AutoCRM',  'super@autocrm.com.br',           'super_admin', true),
  (uid_admin,         uid_company, 'Roberto Gestão',       'gerente@revenda-demo.com.br',     'admin',       true),
  (uid_seller_marcos, uid_company, 'Marcos Silva',         'marcos@revenda-demo.com.br',      'seller',      true),
  (uid_seller_joao,   uid_company, 'João Ferreira',        'joao@revenda-demo.com.br',        'seller',      true),
  (uid_sdr_amanda,    uid_company, 'Amanda Rodrigues',     'amanda@revenda-demo.com.br',      'sdr',         true)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SECTION 4: PIPELINE STAGES (5 default stages for the demo company)
-- =============================================================================

INSERT INTO public.pipeline_stages (
  id, company_id, name, description, position, color,
  is_default_entry, is_won, is_lost, requires_negotiation
)
VALUES
  (
    uid_stage_novo, uid_company,
    'Novo', 'Lead recém-recebido, aguardando primeiro contato.',
    1, '#3B82F6',
    true,  false, false, false
  ),
  (
    uid_stage_qual, uid_company,
    'Qualificado', 'Lead qualificado pelo SDR, pronto para o vendedor.',
    2, '#8B5CF6',
    false, false, false, false
  ),
  (
    uid_stage_visit, uid_company,
    'Visita Agendada', 'Visita à revenda confirmada com o cliente.',
    3, '#F59E0B',
    false, false, false, false
  ),
  (
    uid_stage_neg, uid_company,
    'Negociação', 'Proposta formal em andamento.',
    4, '#EF4444',
    false, false, false, true
  ),
  (
    uid_stage_fech, uid_company,
    'Fechamento', 'Negociação aprovada, aguardando assinatura/entrega.',
    5, '#10B981',
    false, true,  false, true
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SECTION 5: SAMPLE LEADS
-- Three leads at different funnel stages.
-- Triggers are SECURITY DEFINER, so they fire correctly during seed.
-- =============================================================================

-- Disable the auto-task trigger temporarily to avoid creating tasks
-- without a valid auth.uid() during seeding.
-- Tasks will be inserted explicitly below.
ALTER TABLE public.leads DISABLE TRIGGER trg_auto_task_on_lead_insert;
ALTER TABLE public.leads DISABLE TRIGGER trg_auto_task_on_assignment;
ALTER TABLE public.leads DISABLE TRIGGER trg_lead_on_insert;
ALTER TABLE public.leads DISABLE TRIGGER trg_lead_on_update;

INSERT INTO public.leads (
  id, company_id, current_stage_id, assigned_to, created_by,
  name, phone, email, status,
  interest_vehicle, interest_year_from, interest_year_to,
  payment_method, has_trade_in, trade_in_vehicle, trade_in_estimated_value,
  budget, urgency, origin, quality_score, notes,
  last_activity_at, last_activity_type,
  created_at, updated_at
)
VALUES

-- Lead 1: Carlos Silva — Em Negociação (Marcos)
(
  uid_lead_carlos,
  uid_company,
  uid_stage_neg,
  uid_seller_marcos,
  uid_sdr_amanda,
  'Carlos Silva',
  '11999990001',
  'carlos.silva@email.com',
  'em_negociacao',
  'Volkswagen Golf GTI',
  2021, 2024,
  'financiamento',
  true,
  'Fiat Palio 2018',
  18000.00,
  130000.00,
  'alta',
  'indicacao',
  8,
  'Cliente indicado por João Pereira. Muito interessado no Golf GTI.',
  now() - interval '2 hours',
  'visit',
  now() - interval '5 days',
  now() - interval '2 hours'
),

-- Lead 2: Pedro Santos — Qualificado (João)
(
  uid_lead_pedro,
  uid_company,
  uid_stage_qual,
  uid_seller_joao,
  uid_sdr_amanda,
  'Pedro Santos',
  '11888880002',
  'pedro.santos@email.com',
  'qualificado',
  'Honda HR-V',
  2022, 2024,
  'financiamento',
  false,
  NULL, NULL,
  100000.00,
  'media',
  'telefone',
  6,
  'Ligou via 0800. Busca SUV para família.',
  now() - interval '1 day',
  'task',
  now() - interval '3 days',
  now() - interval '1 day'
),

-- Lead 3: Ana Costa — Novo (sem vendedor ainda)
(
  uid_lead_ana,
  uid_company,
  uid_stage_novo,
  NULL,
  uid_sdr_amanda,
  'Ana Costa',
  '11777770003',
  'ana.costa@email.com',
  'novo',
  'Volkswagen Polo',
  2023, 2024,
  'a_vista',
  false,
  NULL, NULL,
  95000.00,
  'baixa',
  'visita_fisica',
  4,
  'Passou na loja pessoalmente. Quer comparar preços.',
  now(),
  'lead',
  now(),
  now()
)
ON CONFLICT (id) DO NOTHING;

-- Re-enable triggers
ALTER TABLE public.leads ENABLE TRIGGER trg_auto_task_on_lead_insert;
ALTER TABLE public.leads ENABLE TRIGGER trg_auto_task_on_assignment;
ALTER TABLE public.leads ENABLE TRIGGER trg_lead_on_insert;
ALTER TABLE public.leads ENABLE TRIGGER trg_lead_on_update;

-- =============================================================================
-- SECTION 6: LEAD ACTIVITIES (manual seed of timeline)
-- =============================================================================

INSERT INTO public.lead_activities (
  company_id, lead_id, user_id, type, title, content, metadata, created_at
)
VALUES

-- Carlos Silva timeline
(uid_company, uid_lead_carlos, uid_sdr_amanda,    'lead_created',       'Lead criado',                          NULL,                                    '{"origin":"indicacao"}',                                                     now() - interval '5 days'),
(uid_company, uid_lead_carlos, uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',           NULL,                                    '{"new_assigned_to":"00000000-0000-0000-0000-000000000003"}',                   now() - interval '5 days'),
(uid_company, uid_lead_carlos, uid_seller_marcos, 'status_changed',     'Status alterado: novo → qualificado',  NULL,                                    '{"old_status":"novo","new_status":"qualificado"}',                            now() - interval '4 days'),
(uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_scheduled',    'Visita agendada',                      NULL,                                    '{"visit_id":"40000000-0000-0000-0000-000000000001"}',                         now() - interval '4 days'),
(uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_result',       'Visita realizada',                     'Cliente adorou o Golf GTI. Quer consultar banco para financiamento.', '{}',                                          now() - interval '2 hours'),
(uid_company, uid_lead_carlos, uid_seller_marcos, 'negotiation_opened', 'Negociação aberta — Golf GTI',         NULL,                                    '{"proposed_price":120000}',                                                   now() - interval '1 hour'),

-- Pedro Santos timeline
(uid_company, uid_lead_pedro,  uid_sdr_amanda,    'lead_created',       'Lead criado',                          NULL,                                    '{"origin":"telefone"}',                                                      now() - interval '3 days'),
(uid_company, uid_lead_pedro,  uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',           NULL,                                    '{"new_assigned_to":"00000000-0000-0000-0000-000000000004"}',                   now() - interval '3 days'),
(uid_company, uid_lead_pedro,  uid_seller_joao,   'note_added',         'Nota adicionada',                      'Falei com cliente. Busca SUV para família com 3 filhos. Prioridade: espaço interno.', '{}',                         now() - interval '1 day'),
(uid_company, uid_lead_pedro,  uid_seller_joao,   'status_changed',     'Status alterado: novo → qualificado',  NULL,                                    '{"old_status":"novo","new_status":"qualificado"}',                            now() - interval '1 day'),

-- Ana Costa timeline
(uid_company, uid_lead_ana,    uid_sdr_amanda,    'lead_created',       'Lead criado',                          NULL,                                    '{"origin":"visita_fisica"}',                                                  now())

ON CONFLICT DO NOTHING;

-- =============================================================================
-- SECTION 7: SAMPLE VISIT
-- Carlos Silva visited the store (linked to Lead 1)
-- =============================================================================

ALTER TABLE public.visits DISABLE TRIGGER trg_visit_activity;
ALTER TABLE public.visits DISABLE TRIGGER trg_auto_task_on_no_show;
ALTER TABLE public.visits DISABLE TRIGGER trg_update_lead_last_activity;

INSERT INTO public.visits (
  id, company_id, lead_id, seller_id, scheduled_by,
  scheduled_at, duration_minutes, location,
  vehicles_to_show, notes, status,
  result_notes, result_recorded_at, result_recorded_by,
  created_at, updated_at
)
VALUES (
  uid_visit_1,
  uid_company,
  uid_lead_carlos,
  uid_seller_marcos,
  uid_sdr_amanda,
  now() - interval '2 hours',
  90,
  'Loja Sede — Av. Paulista, 1000',
  ARRAY['Volkswagen Golf GTI 2023', 'Volkswagen Golf GTI 2024'],
  'Cliente quer ver Golf GTI. Possível troca do Palio.',
  'realizada',
  'Cliente adorou o Golf GTI 2023. Muito interessado, mas quer consultar financiamento no banco antes de fechar. Demonstrou real intenção de compra.',
  now() - interval '1 hour',
  uid_seller_marcos,
  now() - interval '4 days',
  now() - interval '1 hour'
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.visits ENABLE TRIGGER trg_visit_activity;
ALTER TABLE public.visits ENABLE TRIGGER trg_auto_task_on_no_show;
ALTER TABLE public.visits ENABLE TRIGGER trg_update_lead_last_activity;

-- =============================================================================
-- SECTION 8: SAMPLE NEGOTIATION
-- Carlos Silva negotiating Golf GTI (linked to Lead 1 and Visit 1)
-- =============================================================================

ALTER TABLE public.negotiations DISABLE TRIGGER trg_negotiation_events;
ALTER TABLE public.negotiations DISABLE TRIGGER trg_update_lead_last_activity;
ALTER TABLE public.negotiations DISABLE TRIGGER trg_audit;

INSERT INTO public.negotiations (
  id, company_id, lead_id, seller_id, visit_id, created_by,
  vehicle, vehicle_year, vehicle_color,
  list_price, proposed_price,
  discount_amount, discount_percent,
  payment_method, installments, down_payment,
  trade_in_vehicle, trade_in_value,
  extras_included, status,
  created_at, updated_at
)
VALUES (
  uid_neg_1,
  uid_company,
  uid_lead_carlos,
  uid_seller_marcos,
  uid_visit_1,
  uid_seller_marcos,
  'Volkswagen Golf GTI 2023',
  2023,
  'Prata',
  125000.00,
  120000.00,
  5000.00,
  4.00,
  'financiamento',
  48,
  20000.00,
  'Fiat Palio Weekend 2018',
  18000.00,
  'IPVA 2027 pago + tanque cheio na entrega',
  'aberta',
  now() - interval '1 hour',
  now() - interval '1 hour'
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.negotiations ENABLE TRIGGER trg_negotiation_events;
ALTER TABLE public.negotiations ENABLE TRIGGER trg_update_lead_last_activity;
ALTER TABLE public.negotiations ENABLE TRIGGER trg_audit;

-- =============================================================================
-- SECTION 9: NEGOTIATION PROPOSALS (history for the sample negotiation)
-- =============================================================================

INSERT INTO public.negotiation_proposals (
  company_id, negotiation_id, proposed_by, direction,
  price, payment_method, down_payment, installments, extras, notes, created_at
)
VALUES
-- Seller's opening proposal
(
  uid_company, uid_neg_1, uid_seller_marcos, 'seller_to_client',
  125000.00, 'financiamento', 20000.00, 48,
  NULL,
  'Proposta inicial com valor de tabela.',
  now() - interval '1 hour 30 minutes'
),
-- Client counter-proposal (registered by seller on behalf of client)
(
  uid_company, uid_neg_1, uid_seller_marcos, 'client_to_seller',
  115000.00, 'financiamento', 20000.00, 48,
  NULL,
  'Cliente diz ter proposta da concorrência por R$115k.',
  now() - interval '1 hour 15 minutes'
),
-- Seller adjusted proposal
(
  uid_company, uid_neg_1, uid_seller_marcos, 'seller_to_client',
  120000.00, 'financiamento', 20000.00, 48,
  'IPVA 2027 pago + tanque cheio na entrega',
  'Melhor proposta possível incluindo IPVA e tanque.',
  now() - interval '1 hour'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- SECTION 10: SAMPLE TASKS
-- =============================================================================

INSERT INTO public.tasks (
  company_id, lead_id, assigned_to, created_by,
  title, description, type, status, priority,
  due_date, due_time, created_at, updated_at
)
VALUES

-- Task for Carlos Silva (completed: first contact)
(
  uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos,
  'Primeiro Contato',
  'Entrar em contato com Carlos Silva para apresentação inicial.',
  'auto_first_contact', 'concluida', 'alta',
  (now() - interval '4 days')::date,
  '09:00:00',
  now() - interval '5 days',
  now() - interval '4 days'
),

-- Task for Carlos Silva (pending: follow-up post-negotiation)
(
  uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos,
  'Follow-up pós negociação',
  'Verificar se Carlos conseguiu aprovação de crédito no banco.',
  'auto_followup', 'pendente', 'alta',
  CURRENT_DATE + 1,
  '10:00:00',
  now() - interval '1 hour',
  now() - interval '1 hour'
),

-- Task for Pedro Santos (pending: first contact)
(
  uid_company, uid_lead_pedro, uid_seller_joao, uid_sdr_amanda,
  'Primeiro Contato',
  'Ligar para Pedro Santos e apresentar opções de SUV disponíveis.',
  'auto_first_contact', 'pendente', 'alta',
  CURRENT_DATE,
  '14:00:00',
  now() - interval '3 days',
  now() - interval '3 days'
),

-- Task for Pedro Santos (pending: schedule visit)
(
  uid_company, uid_lead_pedro, uid_seller_joao, uid_seller_joao,
  'Agendar visita',
  'Propor visita na segunda semana para mostrar HR-V e Creta.',
  'manual', 'pendente', 'media',
  CURRENT_DATE + 3,
  NULL,
  now() - interval '1 day',
  now() - interval '1 day'
),

-- Task for Ana Costa (overdue: first contact — no seller assigned yet)
(
  uid_company, uid_lead_ana, uid_sdr_amanda, uid_sdr_amanda,
  'Qualificar e atribuir lead',
  'Contatar Ana Costa para qualificar interesse e atribuir ao vendedor correto.',
  'manual', 'pendente', 'media',
  CURRENT_DATE,
  '11:00:00',
  now(),
  now()
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- SECTION 11: NOTIFICATIONS (sample notification for admin)
-- =============================================================================

INSERT INTO public.notifications (
  company_id, user_id, type, title, body,
  entity_type, entity_id, action_url, is_read, created_at
)
VALUES
(
  uid_company,
  uid_admin,
  'approval_needed',
  'Negociação aguarda aprovação',
  'Marcos Silva solicitou aprovação para desconto de 4% na negociação com Carlos Silva.',
  'negotiation',
  uid_neg_1,
  '/negotiations/' || uid_neg_1::text,
  false,
  now() - interval '1 hour'
),
(
  uid_company,
  uid_seller_marcos,
  'lead_assigned',
  'Novo lead atribuído a você',
  'O lead Carlos Silva foi atribuído à sua carteira.',
  'lead',
  uid_lead_carlos,
  '/leads/' || uid_lead_carlos::text,
  true,
  now() - interval '5 days'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- SECTION 12: INITIAL AUDIT LOG ENTRIES (for demo history)
-- =============================================================================

INSERT INTO public.audit_logs (
  company_id, table_name, record_id, action,
  new_data, changed_by, changed_by_email, changed_by_role,
  severity, notes, created_at
)
VALUES
(
  uid_company, 'companies', uid_company, 'INSERT',
  jsonb_build_object('id', uid_company, 'name', 'Revenda Demo Automóveis', 'plan', 'pro'),
  uid_super_admin, 'super@autocrm.com.br', 'super_admin',
  'INFO', 'Empresa criada durante seed inicial.',
  now() - interval '7 days'
),
(
  uid_company, 'leads', uid_lead_carlos, 'INSERT',
  jsonb_build_object('id', uid_lead_carlos, 'name', 'Carlos Silva', 'status', 'novo'),
  uid_sdr_amanda, 'amanda@revenda-demo.com.br', 'sdr',
  'INFO', NULL,
  now() - interval '5 days'
),
(
  uid_company, 'negotiations', uid_neg_1, 'INSERT',
  jsonb_build_object('id', uid_neg_1, 'vehicle', 'Volkswagen Golf GTI 2023', 'proposed_price', 120000),
  uid_seller_marcos, 'marcos@revenda-demo.com.br', 'seller',
  'INFO', NULL,
  now() - interval '1 hour'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- END OF SEED VARIABLES BLOCK
-- =============================================================================

END; -- inner BEGIN/END for DECLARE block
END $$;

COMMIT;

-- =============================================================================
-- VERIFICATION QUERIES
-- Run these to confirm the seed completed successfully.
-- =============================================================================

-- SELECT count(*) AS auth_users           FROM auth.users           WHERE email LIKE '%@revenda-demo.com.br' OR email = 'super@autocrm.com.br';
-- SELECT count(*) AS profiles             FROM public.profiles;
-- SELECT count(*) AS companies            FROM public.companies;
-- SELECT count(*) AS pipeline_stages      FROM public.pipeline_stages;
-- SELECT count(*) AS leads                FROM public.leads;
-- SELECT count(*) AS lead_activities      FROM public.lead_activities;
-- SELECT count(*) AS tasks                FROM public.tasks;
-- SELECT count(*) AS visits               FROM public.visits;
-- SELECT count(*) AS negotiations         FROM public.negotiations;
-- SELECT count(*) AS negotiation_proposals FROM public.negotiation_proposals;
-- SELECT count(*) AS notifications        FROM public.notifications;
-- SELECT count(*) AS audit_logs           FROM public.audit_logs;

-- Expected: 5, 5, 1, 5, 3, 11, 5, 1, 1, 3, 2, 3

-- =============================================================================
-- CREDENTIALS REMINDER
-- =============================================================================
-- super@autocrm.com.br           → AutoCRM@Super2026!  (SUPER_ADMIN)
-- gerente@revenda-demo.com.br    → AutoCRM@Admin2026!  (ADMIN)
-- marcos@revenda-demo.com.br     → AutoCRM@Demo2026!   (SELLER)
-- joao@revenda-demo.com.br       → AutoCRM@Demo2026!   (SELLER)
-- amanda@revenda-demo.com.br     → AutoCRM@Demo2026!   (SDR)
--
-- ⚠️  CHANGE ALL PASSWORDS before deploying to production!
-- =============================================================================
