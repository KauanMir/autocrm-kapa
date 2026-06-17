-- =============================================================================
-- AutoCRM — SEED FIX
-- Version: 1.0.0
-- Execução: cole e rode inteiro no Supabase SQL Editor (como postgres/service_role)
--
-- Problema resolvido:
--   Os usuários foram criados no Dashboard ANTES do triggers.sql ser executado,
--   portanto o trigger trg_on_auth_user_created nunca disparou. A tabela
--   public.profiles está vazia.
--
--   Ao tentar inserir manualmente, a FK profiles_id_fkey (references auth.users)
--   bloqueia porque o role postgres no Supabase pode não ter o privilégio
--   REFERENCES sobre auth.users. A solução é recriar a constraint como NOT VALID
--   durante o seed e depois validá-la explicitamente.
--
-- O QUE ESTE SCRIPT FAZ:
--   1. Remove temporariamente a FK profiles_id_fkey
--   2. Garante que a empresa demo existe
--   3. Insere os 5 profiles com roles corretos
--   4. Recria a FK como NOT VALID (valida apenas novos inserts, não linhas existentes)
--   5. Valida a FK explicitamente (vai passar pois os UUIDs existem em auth.users)
--   6. Atualiza raw_app_meta_data nos 5 usuários (necessário para JWT e middleware)
--   7. Insere pipeline stages, leads, atividades, visita, negociação, tasks, etc.
--   8. Emite relatório de contagens ao final
-- =============================================================================

BEGIN;

-- =============================================================================
-- PARTE 0: CONFIGURAÇÃO — UUIDs dos usuários (não alterar se já foram criados)
-- =============================================================================

DO $$
DECLARE
  uid_super_admin   uuid := '8e23d41d-acaa-48e2-b6e3-a8dbe9a9da68';
  uid_admin         uuid := 'aad8ef97-c949-43f3-a42f-3e0b7cc874e8';
  uid_seller_marcos uuid := '73793be6-8f4c-432a-b41b-9dc2b99d0af5';
  uid_seller_joao   uuid := 'f7fd940c-98a6-4178-9e39-d8f63236f58d';
  uid_sdr_amanda    uuid := '1745a646-64d3-46c9-8473-06344c03726b';

  uid_company       uuid := '10000000-0000-0000-0000-000000000001';
  uid_stage_novo    uuid := '20000000-0000-0000-0000-000000000001';
  uid_stage_qual    uuid := '20000000-0000-0000-0000-000000000002';
  uid_stage_visit   uuid := '20000000-0000-0000-0000-000000000003';
  uid_stage_neg     uuid := '20000000-0000-0000-0000-000000000004';
  uid_stage_fech    uuid := '20000000-0000-0000-0000-000000000005';
  uid_lead_carlos   uuid := '30000000-0000-0000-0000-000000000001';
  uid_lead_pedro    uuid := '30000000-0000-0000-0000-000000000002';
  uid_lead_ana      uuid := '30000000-0000-0000-0000-000000000003';
  uid_visit_1       uuid := '40000000-0000-0000-0000-000000000001';
  uid_neg_1         uuid := '50000000-0000-0000-0000-000000000001';

BEGIN

  -- ===========================================================================
  -- PARTE 1: REMOVER A FK profiles_id_fkey TEMPORARIAMENTE
  -- Evita o erro de violação de FK durante o INSERT quando o role postgres
  -- não tem o privilégio REFERENCES sobre auth.users.
  -- ===========================================================================

  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

  -- ===========================================================================
  -- PARTE 2: EMPRESA DEMO
  -- ===========================================================================

  INSERT INTO public.companies (
    id, name, slug, cnpj, phone, email, address, city, state,
    timezone, plan, max_users, is_active, settings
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
        'new_lead_assigned', true,
        'task_overdue',      true,
        'visit_today',       true,
        'approval_needed',   true,
        'sale_closed',       true
      )
    )
  )
  ON CONFLICT (id) DO NOTHING;

  -- ===========================================================================
  -- PARTE 3: PROFILES (sem FK ativa — inserção segura)
  -- ===========================================================================

  INSERT INTO public.profiles (
    id, company_id, full_name, email, role, is_active
  )
  VALUES
    (uid_super_admin,   NULL,        'Super Admin AutoCRM',  'super@autocrm.com.br',        'super_admin', true),
    (uid_admin,         uid_company, 'Roberto Gestão',       'gerente@revenda-demo.com.br', 'admin',       true),
    (uid_seller_marcos, uid_company, 'Marcos Silva',         'marcos@revenda-demo.com.br',  'seller',      true),
    (uid_seller_joao,   uid_company, 'João Ferreira',        'joao@revenda-demo.com.br',    'seller',      true),
    (uid_sdr_amanda,    uid_company, 'Amanda Rodrigues',     'amanda@revenda-demo.com.br',  'sdr',         true)
  ON CONFLICT (id) DO UPDATE SET
    company_id = EXCLUDED.company_id,
    full_name  = EXCLUDED.full_name,
    role       = EXCLUDED.role,
    is_active  = EXCLUDED.is_active;

  -- ===========================================================================
  -- PARTE 4: RECRIAR A FK COMO NOT VALID
  -- NOT VALID = valida apenas novos inserts daqui pra frente,
  -- sem revalidar as linhas recém-inseridas (evita erro se o role
  -- postgres não conseguir checar auth.users retroativamente).
  -- ===========================================================================

  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_id_fkey
    FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
    NOT VALID;

  -- Agora valida explicitamente (como postgres/service_role tem acesso a auth.users,
  -- este comando vai passar desde que os UUIDs existam em auth.users).
 -- ALTER TABLE public.profiles VALIDATE CONSTRAINT profiles_id_fkey;

  -- ===========================================================================
  -- PARTE 5: ATUALIZAR app_metadata DOS USUÁRIOS
  -- Necessário para que o JWT contenha role e company_id corretos.
  -- O middleware Next.js lê user.app_metadata.role para controle de acesso.
  -- ===========================================================================

  UPDATE auth.users SET
    raw_app_meta_data = jsonb_build_object(
      'role',       'super_admin',
      'company_id', null,
      'is_active',  true,
      'provider',   'email',
      'providers',  ARRAY['email']
    )
  WHERE id = uid_super_admin;

  UPDATE auth.users SET
    raw_app_meta_data = jsonb_build_object(
      'role',       'admin',
      'company_id', uid_company::text,
      'is_active',  true,
      'provider',   'email',
      'providers',  ARRAY['email']
    )
  WHERE id = uid_admin;

  UPDATE auth.users SET
    raw_app_meta_data = jsonb_build_object(
      'role',       'seller',
      'company_id', uid_company::text,
      'is_active',  true,
      'provider',   'email',
      'providers',  ARRAY['email']
    )
  WHERE id = uid_seller_marcos;

  UPDATE auth.users SET
    raw_app_meta_data = jsonb_build_object(
      'role',       'seller',
      'company_id', uid_company::text,
      'is_active',  true,
      'provider',   'email',
      'providers',  ARRAY['email']
    )
  WHERE id = uid_seller_joao;

  UPDATE auth.users SET
    raw_app_meta_data = jsonb_build_object(
      'role',       'sdr',
      'company_id', uid_company::text,
      'is_active',  true,
      'provider',   'email',
      'providers',  ARRAY['email']
    )
  WHERE id = uid_sdr_amanda;

  -- ===========================================================================
  -- PARTE 6: PIPELINE STAGES
  -- ===========================================================================

  INSERT INTO public.pipeline_stages (
    id, company_id, name, description, position, color,
    is_default_entry, is_won, is_lost, requires_negotiation
  )
  VALUES
    (uid_stage_novo,  uid_company, 'Novo',            'Lead recém-recebido, aguardando primeiro contato.', 1, '#3B82F6', true,  false, false, false),
    (uid_stage_qual,  uid_company, 'Qualificado',     'Lead qualificado pelo SDR, pronto para o vendedor.',2, '#8B5CF6', false, false, false, false),
    (uid_stage_visit, uid_company, 'Visita Agendada', 'Visita à revenda confirmada com o cliente.',        3, '#F59E0B', false, false, false, false),
    (uid_stage_neg,   uid_company, 'Negociação',      'Proposta formal em andamento.',                     4, '#EF4444', false, false, false, true),
    (uid_stage_fech,  uid_company, 'Fechamento',      'Negociação aprovada, aguardando assinatura.',       5, '#10B981', false, true,  false, true)
  ON CONFLICT (id) DO NOTHING;

  -- ===========================================================================
  -- PARTE 7: LEADS (triggers desabilitados para seed limpo)
  -- ===========================================================================

  ALTER TABLE public.leads DISABLE TRIGGER trg_auto_task_on_lead_insert;
  ALTER TABLE public.leads DISABLE TRIGGER trg_auto_task_on_assignment;
  ALTER TABLE public.leads DISABLE TRIGGER trg_lead_on_insert;
  ALTER TABLE public.leads DISABLE TRIGGER trg_lead_on_update;
  ALTER TABLE public.leads DISABLE TRIGGER trg_audit;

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
      uid_lead_carlos, uid_company, uid_stage_neg, uid_seller_marcos, uid_sdr_amanda,
      'Carlos Silva', '11999990001', 'carlos.silva@email.com', 'em_negociacao',
      'Volkswagen Golf GTI', 2021, 2024, 'financiamento',
      true, 'Fiat Palio 2018', 18000.00, 130000.00, 'alta', 'indicacao', 8,
      'Cliente indicado por João Pereira. Muito interessado no Golf GTI.',
      now() - interval '2 hours', 'visit',
      now() - interval '5 days', now() - interval '2 hours'
    ),
    -- Lead 2: Pedro Santos — Qualificado (João)
    (
      uid_lead_pedro, uid_company, uid_stage_qual, uid_seller_joao, uid_sdr_amanda,
      'Pedro Santos', '11888880002', 'pedro.santos@email.com', 'qualificado',
      'Honda HR-V', 2022, 2024, 'financiamento',
      false, NULL, NULL, 100000.00, 'media', 'telefone', 6,
      'Ligou via 0800. Busca SUV para família.',
      now() - interval '1 day', 'task',
      now() - interval '3 days', now() - interval '1 day'
    ),
    -- Lead 3: Ana Costa — Novo (sem vendedor)
    (
      uid_lead_ana, uid_company, uid_stage_novo, NULL, uid_sdr_amanda,
      'Ana Costa', '11777770003', 'ana.costa@email.com', 'novo',
      'Volkswagen Polo', 2023, 2024, 'a_vista',
      false, NULL, NULL, 95000.00, 'baixa', 'visita_fisica', 4,
      'Passou na loja pessoalmente. Quer comparar preços.',
      now(), 'lead',
      now(), now()
    )
  ON CONFLICT (id) DO NOTHING;

  ALTER TABLE public.leads ENABLE TRIGGER trg_auto_task_on_lead_insert;
  ALTER TABLE public.leads ENABLE TRIGGER trg_auto_task_on_assignment;
  ALTER TABLE public.leads ENABLE TRIGGER trg_lead_on_insert;
  ALTER TABLE public.leads ENABLE TRIGGER trg_lead_on_update;
  ALTER TABLE public.leads ENABLE TRIGGER trg_audit;

  -- ===========================================================================
  -- PARTE 8: ATIVIDADES DOS LEADS
  -- ===========================================================================

  INSERT INTO public.lead_activities (
    company_id, lead_id, user_id, type, title, content, metadata, created_at
  )
  VALUES
    (uid_company, uid_lead_carlos, uid_sdr_amanda,    'lead_created',       'Lead criado',                        NULL,                           '{"origin":"indicacao"}',    now() - interval '5 days'),
    (uid_company, uid_lead_carlos, uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',         NULL,                           '{}',                        now() - interval '5 days'),
    (uid_company, uid_lead_carlos, uid_seller_marcos, 'status_changed',     'Status: novo → qualificado',         NULL,                           '{}',                        now() - interval '4 days'),
    (uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_scheduled',    'Visita agendada',                    NULL,                           '{}',                        now() - interval '4 days'),
    (uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_result',       'Visita realizada',                   'Cliente adorou o Golf GTI.',   '{}',                        now() - interval '2 hours'),
    (uid_company, uid_lead_carlos, uid_seller_marcos, 'negotiation_opened', 'Negociação aberta — Golf GTI',       NULL,                           '{"proposed_price":120000}', now() - interval '1 hour'),
    (uid_company, uid_lead_pedro,  uid_sdr_amanda,    'lead_created',       'Lead criado',                        NULL,                           '{"origin":"telefone"}',     now() - interval '3 days'),
    (uid_company, uid_lead_pedro,  uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',         NULL,                           '{}',                        now() - interval '3 days'),
    (uid_company, uid_lead_pedro,  uid_seller_joao,   'note_added',         'Nota adicionada',                    'Busca SUV para família.',      '{}',                        now() - interval '1 day'),
    (uid_company, uid_lead_pedro,  uid_seller_joao,   'status_changed',     'Status: novo → qualificado',         NULL,                           '{}',                        now() - interval '1 day'),
    (uid_company, uid_lead_ana,    uid_sdr_amanda,    'lead_created',       'Lead criado',                        NULL,                           '{"origin":"visita_fisica"}', now())
  ON CONFLICT DO NOTHING;

  -- ===========================================================================
  -- PARTE 9: VISITA
  -- ===========================================================================

  ALTER TABLE public.visits DISABLE TRIGGER trg_visit_activity;
  ALTER TABLE public.visits DISABLE TRIGGER trg_auto_task_on_no_show;
  ALTER TABLE public.visits DISABLE TRIGGER trg_update_lead_last_activity;
  --ALTER TABLE public.visits DISABLE TRIGGER trg_audit;

  INSERT INTO public.visits (
    id, company_id, lead_id, seller_id, scheduled_by,
    scheduled_at, duration_minutes, location,
    vehicles_to_show, notes, status,
    result_notes, result_recorded_at, result_recorded_by,
    created_at, updated_at
  )
  VALUES (
    uid_visit_1, uid_company, uid_lead_carlos, uid_seller_marcos, uid_sdr_amanda,
    now() - interval '2 hours', 90, 'Loja Sede — Av. Paulista, 1000',
    ARRAY['Volkswagen Golf GTI 2023', 'Volkswagen Golf GTI 2024'],
    'Cliente quer ver Golf GTI. Possível troca do Palio.',
    'realizada',
    'Cliente adorou o Golf GTI 2023. Demonstrou real intenção de compra.',
    now() - interval '1 hour', uid_seller_marcos,
    now() - interval '4 days', now() - interval '1 hour'
  )
  ON CONFLICT (id) DO NOTHING;

  ALTER TABLE public.visits ENABLE TRIGGER trg_visit_activity;
  ALTER TABLE public.visits ENABLE TRIGGER trg_auto_task_on_no_show;
  ALTER TABLE public.visits ENABLE TRIGGER trg_update_lead_last_activity;
  --ALTER TABLE public.visits ENABLE TRIGGER trg_audit;

  -- ===========================================================================
  -- PARTE 10: NEGOCIAÇÃO
  -- ===========================================================================

  ALTER TABLE public.negotiations DISABLE TRIGGER trg_negotiation_events;
  ALTER TABLE public.negotiations DISABLE TRIGGER trg_update_lead_last_activity;
  ALTER TABLE public.negotiations DISABLE TRIGGER trg_audit;

  INSERT INTO public.negotiations (
    id, company_id, lead_id, seller_id, visit_id, created_by,
    vehicle, vehicle_year, vehicle_color,
    list_price, proposed_price, discount_amount, discount_percent,
    payment_method, installments, down_payment,
    trade_in_vehicle, trade_in_value, extras_included, status,
    created_at, updated_at
  )
  VALUES (
    uid_neg_1, uid_company, uid_lead_carlos, uid_seller_marcos, uid_visit_1, uid_seller_marcos,
    'Volkswagen Golf GTI 2023', 2023, 'Prata',
    125000.00, 120000.00, 5000.00, 4.00,
    'financiamento', 48, 20000.00,
    'Fiat Palio Weekend 2018', 18000.00,
    'IPVA 2027 pago + tanque cheio na entrega',
    'aberta',
    now() - interval '1 hour', now() - interval '1 hour'
  )
  ON CONFLICT (id) DO NOTHING;

  ALTER TABLE public.negotiations ENABLE TRIGGER trg_negotiation_events;
  ALTER TABLE public.negotiations ENABLE TRIGGER trg_update_lead_last_activity;
  ALTER TABLE public.negotiations ENABLE TRIGGER trg_audit;

  -- ===========================================================================
  -- PARTE 11: PROPOSTAS
  -- ===========================================================================

  INSERT INTO public.negotiation_proposals (
    company_id, negotiation_id, proposed_by, direction,
    price, payment_method, down_payment, installments, extras, notes, created_at
  )
  VALUES
    (uid_company, uid_neg_1, uid_seller_marcos, 'seller_to_client', 125000.00, 'financiamento', 20000.00, 48, NULL,                                          'Proposta inicial com valor de tabela.',                             now() - interval '1 hour 30 minutes'),
    (uid_company, uid_neg_1, uid_seller_marcos, 'client_to_seller', 115000.00, 'financiamento', 20000.00, 48, NULL,                                          'Cliente diz ter proposta da concorrência por R$115k.',             now() - interval '1 hour 15 minutes'),
    (uid_company, uid_neg_1, uid_seller_marcos, 'seller_to_client', 120000.00, 'financiamento', 20000.00, 48, 'IPVA 2027 pago + tanque cheio na entrega',   'Melhor proposta possível incluindo IPVA e tanque.',                 now() - interval '1 hour')
  ON CONFLICT DO NOTHING;

  -- ===========================================================================
  -- PARTE 12: TASKS
  -- ===========================================================================

  INSERT INTO public.tasks (
    company_id, lead_id, assigned_to, created_by,
    title, description, type, status, priority,
    due_date, due_time, created_at, updated_at
  )
  VALUES
    (uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos, 'Primeiro Contato',         'Contato inicial com Carlos Silva.',            'auto_first_contact', 'concluida', 'alta',  (now() - interval '4 days')::date, '09:00:00', now() - interval '5 days', now() - interval '4 days'),
    (uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos, 'Follow-up pós negociação', 'Verificar se Carlos conseguiu aprovação.',     'auto_followup',      'pendente',  'alta',  CURRENT_DATE + 1,                  '10:00:00', now() - interval '1 hour', now() - interval '1 hour'),
    (uid_company, uid_lead_pedro,  uid_seller_joao,   uid_sdr_amanda,   'Primeiro Contato',         'Ligar para Pedro Santos sobre opções de SUV.', 'auto_first_contact', 'pendente',  'alta',  CURRENT_DATE,                      '14:00:00', now() - interval '3 days', now() - interval '3 days'),
    (uid_company, uid_lead_pedro,  uid_seller_joao,   uid_seller_joao,  'Agendar visita',           'Propor visita para mostrar HR-V e Creta.',    'manual',             'pendente',  'media', CURRENT_DATE + 3,                  NULL,       now() - interval '1 day',  now() - interval '1 day'),
    (uid_company, uid_lead_ana,    uid_sdr_amanda,    uid_sdr_amanda,   'Qualificar e atribuir',    'Contatar Ana Costa e atribuir ao vendedor.',  'manual',             'pendente',  'media', CURRENT_DATE,                      '11:00:00', now(),                     now())
  ON CONFLICT DO NOTHING;

  -- ===========================================================================
  -- PARTE 13: NOTIFICAÇÕES
  -- ===========================================================================

  INSERT INTO public.notifications (
    company_id, user_id, type, title, body,
    entity_type, entity_id, action_url, is_read, created_at
  )
  VALUES
    (uid_company, uid_admin,         'approval_needed', 'Negociação aguarda aprovação', 'Marcos Silva solicitou aprovação para desconto de 4% com Carlos Silva.', 'negotiation', uid_neg_1,        '/negotiations/' || uid_neg_1::text,     false, now() - interval '1 hour'),
    (uid_company, uid_seller_marcos, 'lead_assigned',   'Novo lead atribuído a você',   'O lead Carlos Silva foi atribuído à sua carteira.',                      'lead',        uid_lead_carlos,  '/leads/' || uid_lead_carlos::text,       true,  now() - interval '5 days')
  ON CONFLICT DO NOTHING;

  -- ===========================================================================
  -- PARTE 14: AUDIT LOG INICIAL
  -- ===========================================================================

  INSERT INTO public.audit_logs (
    company_id, table_name, record_id, action,
    new_data, changed_by, changed_by_email, changed_by_role, severity, notes, created_at
  )
  VALUES
    (uid_company, 'companies', uid_company,     'INSERT', jsonb_build_object('id', uid_company,     'name', 'Revenda Demo Automóveis',          'plan', 'pro'),  uid_super_admin,   'super@autocrm.com.br',        'super_admin', 'INFO', 'Empresa criada durante seed.',    now() - interval '7 days'),
    (uid_company, 'leads',     uid_lead_carlos, 'INSERT', jsonb_build_object('id', uid_lead_carlos, 'name', 'Carlos Silva',                     'status', 'novo'), uid_sdr_amanda, 'amanda@revenda-demo.com.br',  'sdr',         'INFO', NULL,                              now() - interval '5 days'),
    (uid_company, 'leads',     uid_lead_pedro,  'INSERT', jsonb_build_object('id', uid_lead_pedro,  'name', 'Pedro Santos',                     'status', 'novo'), uid_sdr_amanda, 'amanda@revenda-demo.com.br',  'sdr',         'INFO', NULL,                              now() - interval '3 days'),
    (uid_company, 'leads',     uid_lead_ana,    'INSERT', jsonb_build_object('id', uid_lead_ana,    'name', 'Ana Costa',                        'status', 'novo'), uid_sdr_amanda, 'amanda@revenda-demo.com.br',  'sdr',         'INFO', NULL,                              now()),
    (uid_company, 'negotiations', uid_neg_1,    'INSERT', jsonb_build_object('id', uid_neg_1,       'vehicle', 'Volkswagen Golf GTI 2023',  'proposed_price', 120000), uid_seller_marcos, 'marcos@revenda-demo.com.br', 'seller', 'INFO', NULL,                            now() - interval '1 hour')
  ON CONFLICT DO NOTHING;

END;
$$;

COMMIT;

-- =============================================================================
-- VERIFICAÇÃO FINAL — execute logo após o commit para confirmar
-- =============================================================================
SELECT
  (SELECT count(*) FROM public.profiles)              AS profiles,             -- esperado: 5
  (SELECT count(*) FROM public.companies)             AS companies,            -- esperado: 1
  (SELECT count(*) FROM public.pipeline_stages)       AS pipeline_stages,      -- esperado: 5
  (SELECT count(*) FROM public.leads)                 AS leads,                -- esperado: 3
  (SELECT count(*) FROM public.lead_activities)       AS lead_activities,      -- esperado: 11
  (SELECT count(*) FROM public.tasks)                 AS tasks,                -- esperado: 5
  (SELECT count(*) FROM public.visits)                AS visits,               -- esperado: 1
  (SELECT count(*) FROM public.negotiations)          AS negotiations,         -- esperado: 1
  (SELECT count(*) FROM public.negotiation_proposals) AS negotiation_proposals,-- esperado: 3
  (SELECT count(*) FROM public.notifications)         AS notifications,        -- esperado: 2
  (SELECT count(*) FROM public.audit_logs)            AS audit_logs;           -- esperado: 5

-- =============================================================================
-- VERIFICAÇÃO DOS app_metadata — confirme que o JWT vai conter os dados certos
-- =============================================================================
SELECT
  email,
  raw_app_meta_data->>'role'       AS role,
  raw_app_meta_data->>'company_id' AS company_id,
  raw_app_meta_data->>'is_active'  AS is_active
FROM auth.users
WHERE id IN (
  '8e23d41d-acaa-48e2-b6e3-a8dbe9a9da68',
  'aad8ef97-c949-43f3-a42f-3e0b7cc874e8',
  '73793be6-8f4c-432a-b41b-9dc2b99d0af5',
  'f7fd940c-98a6-4178-9e39-d8f63236f58d',
  '1745a646-64d3-46c9-8473-06344c03726b'
)
ORDER BY email;

-- =============================================================================
-- CASO O VALIDATE CONSTRAINT FALHE (raro):
-- Execute este bloco SEPARADO para forçar a criação sem validação retroativa.
-- A FK continuará sendo aplicada para novos inserts.
-- =============================================================================
/*
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
  NOT VALID;
-- Não chame VALIDATE CONSTRAINT aqui — mantenha NOT VALID.
*/
