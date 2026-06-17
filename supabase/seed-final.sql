-- =============================================================================
-- AutoCRM — SEED FINAL
-- Version: 3.0.0  |  PostgreSQL 15+ / Supabase
-- Execução: cole e rode no Supabase SQL Editor (postgres / service_role)
--
-- ESTRATÉGIA:
--   1. Self-check: aborta se qualquer UUID não existir em auth.users
--   2. DROP das 2 FKs que referenciam auth.users (evita audit_logs_changed_by_fkey
--      e profiles_id_fkey — ambas falham por falta de REFERENCES sobre auth schema)
--   3. DISABLE TRIGGER USER em todas as tabelas (sem nomear triggers individualmente
--      — evita erro por trigger inexistente; não requer superuser)
--   4. Inserts em ordem de dependência FK (public-to-public FKs continuam ativas)
--   5. ENABLE TRIGGER USER em todas as tabelas
--   6. Recriação das FKs como NOT VALID (garante integridade futura sem revalidar
--      linhas existentes — evita nova falha de privilege em auth.users)
--   7. UPDATE de app_metadata nos 5 usuários (necessário para JWT e middleware)
--   8. Self-check pós-insert com RAISE EXCEPTION em caso de contagem errada
-- =============================================================================

BEGIN;

DO $$
DECLARE
  -- =========================================================================
  -- CONFIGURE AQUI: UUIDs dos usuários existentes em auth.users
  -- =========================================================================
  uid_super_admin   uuid := '8e23d41d-acaa-48e2-b6e3-a8dbe9a9da68';
  uid_admin         uuid := 'aad8ef97-c949-43f3-a42f-3e0b7cc874e8';
  uid_seller_marcos uuid := '73793be6-8f4c-432a-b41b-9dc2b99d0af5';
  uid_seller_joao   uuid := 'f7fd940c-98a6-4178-9e39-d8f63236f58d';
  uid_sdr_amanda    uuid := '1745a64e-64d3-46c9-8473-06344c03726b';

  -- =========================================================================
  -- UUIDs fixos para todos os registros de demo — não alterar
  -- Usar prefixos sequenciais facilita leitura e evita colisões
  -- =========================================================================
  uid_company       uuid := '10000000-0000-0000-0000-000000000001';

  uid_stage_novo    uuid := '20000000-0000-0000-0000-000000000001';
  uid_stage_qual    uuid := '20000000-0000-0000-0000-000000000002';
  uid_stage_visit   uuid := '20000000-0000-0000-0000-000000000003';
  uid_stage_neg     uuid := '20000000-0000-0000-0000-000000000004';
  uid_stage_fech    uuid := '20000000-0000-0000-0000-000000000005';

  uid_lead_carlos   uuid := '30000000-0000-0000-0000-000000000001';
  uid_lead_pedro    uuid := '30000000-0000-0000-0000-000000000002';
  uid_lead_ana      uuid := '30000000-0000-0000-0000-000000000003';

  -- lead_activities: IDs explícitos para idempotência (sem unique natural além do PK)
  uid_act_01        uuid := '60000000-0000-0000-0000-000000000001';
  uid_act_02        uuid := '60000000-0000-0000-0000-000000000002';
  uid_act_03        uuid := '60000000-0000-0000-0000-000000000003';
  uid_act_04        uuid := '60000000-0000-0000-0000-000000000004';
  uid_act_05        uuid := '60000000-0000-0000-0000-000000000005';
  uid_act_06        uuid := '60000000-0000-0000-0000-000000000006';
  uid_act_07        uuid := '60000000-0000-0000-0000-000000000007';
  uid_act_08        uuid := '60000000-0000-0000-0000-000000000008';
  uid_act_09        uuid := '60000000-0000-0000-0000-000000000009';
  uid_act_10        uuid := '60000000-0000-0000-0000-000000000010';
  uid_act_11        uuid := '60000000-0000-0000-0000-000000000011';

  uid_visit_1       uuid := '40000000-0000-0000-0000-000000000001';
  uid_neg_1         uuid := '50000000-0000-0000-0000-000000000001';

  -- negotiation_proposals: IDs explícitos
  uid_prop_01       uuid := '70000000-0000-0000-0000-000000000001';
  uid_prop_02       uuid := '70000000-0000-0000-0000-000000000002';
  uid_prop_03       uuid := '70000000-0000-0000-0000-000000000003';

  -- tasks: IDs explícitos
  uid_task_01       uuid := '80000000-0000-0000-0000-000000000001';
  uid_task_02       uuid := '80000000-0000-0000-0000-000000000002';
  uid_task_03       uuid := '80000000-0000-0000-0000-000000000003';
  uid_task_04       uuid := '80000000-0000-0000-0000-000000000004';
  uid_task_05       uuid := '80000000-0000-0000-0000-000000000005';

  -- notifications: IDs explícitos
  uid_notif_01      uuid := '90000000-0000-0000-0000-000000000001';
  uid_notif_02      uuid := '90000000-0000-0000-0000-000000000002';

  -- variáveis de controle
  v_found           integer;
  v_report          text;
  v_ok              boolean;
  v_actual          uuid;

BEGIN

  -- =========================================================================
  -- SEÇÃO 1: SELF-CHECK PRÉ-INSERT
  -- Aborta imediatamente se qualquer UUID não existir em auth.users.
  -- Isso evita inserir dados inconsistentes silenciosamente.
  -- =========================================================================

  -- Verificação por email (WHERE email = '...' funciona em auth.users mesmo quando
  -- WHERE id = uuid falha — auth.users é uma security-barrier view no Supabase e
  -- predicados uuid não são considerados leakproof, causando EXISTS retornar false).
  -- Para cada usuário: busca o id real pelo email e compara com o UUID declarado.
  v_report := '';
  v_found  := 0;

  SELECT id INTO v_actual FROM auth.users WHERE email = 'super@autocrm.com.br';
  v_ok := (v_actual IS NOT DISTINCT FROM uid_super_admin);
  IF v_ok THEN v_found := v_found + 1; END IF;
  v_report := v_report
    || CASE WHEN v_actual IS NULL  THEN '[NOT FOUND] '
            WHEN NOT v_ok          THEN '[UUID MISMATCH esperado=' || uid_super_admin::text || ' encontrado=' || v_actual::text || '] '
            ELSE                        '[OK]    ' END
    || 'super_admin    (super@autocrm.com.br)' || chr(10);

  SELECT id INTO v_actual FROM auth.users WHERE email = 'gerente@revenda-demo.com.br';
  v_ok := (v_actual IS NOT DISTINCT FROM uid_admin);
  IF v_ok THEN v_found := v_found + 1; END IF;
  v_report := v_report
    || CASE WHEN v_actual IS NULL  THEN '[NOT FOUND] '
            WHEN NOT v_ok          THEN '[UUID MISMATCH esperado=' || uid_admin::text || ' encontrado=' || v_actual::text || '] '
            ELSE                        '[OK]    ' END
    || 'admin          (gerente@revenda-demo.com.br)' || chr(10);

  SELECT id INTO v_actual FROM auth.users WHERE email = 'marcos@revenda-demo.com.br';
  v_ok := (v_actual IS NOT DISTINCT FROM uid_seller_marcos);
  IF v_ok THEN v_found := v_found + 1; END IF;
  v_report := v_report
    || CASE WHEN v_actual IS NULL  THEN '[NOT FOUND] '
            WHEN NOT v_ok          THEN '[UUID MISMATCH esperado=' || uid_seller_marcos::text || ' encontrado=' || v_actual::text || '] '
            ELSE                        '[OK]    ' END
    || 'seller_marcos  (marcos@revenda-demo.com.br)' || chr(10);

  SELECT id INTO v_actual FROM auth.users WHERE email = 'joao@revenda-demo.com.br';
  v_ok := (v_actual IS NOT DISTINCT FROM uid_seller_joao);
  IF v_ok THEN v_found := v_found + 1; END IF;
  v_report := v_report
    || CASE WHEN v_actual IS NULL  THEN '[NOT FOUND] '
            WHEN NOT v_ok          THEN '[UUID MISMATCH esperado=' || uid_seller_joao::text || ' encontrado=' || v_actual::text || '] '
            ELSE                        '[OK]    ' END
    || 'seller_joao    (joao@revenda-demo.com.br)' || chr(10);

  SELECT id INTO v_actual FROM auth.users WHERE email = 'amanda@revenda-demo.com.br';
  v_ok := (v_actual IS NOT DISTINCT FROM uid_sdr_amanda);
  IF v_ok THEN v_found := v_found + 1; END IF;
  v_report := v_report
    || CASE WHEN v_actual IS NULL  THEN '[NOT FOUND] '
            WHEN NOT v_ok          THEN '[UUID MISMATCH esperado=' || uid_sdr_amanda::text || ' encontrado=' || v_actual::text || '] '
            ELSE                        '[OK]    ' END
    || 'sdr_amanda     (amanda@revenda-demo.com.br)';

  IF v_found <> 5 THEN
    RAISE EXCEPTION E'ABORT: apenas % de 5 usuários validados.\n\nDiagnóstico:\n%\n\nAção: corrija o UUID no bloco CONFIGURE AQUI para o usuário marcado acima.', v_found, v_report;
  END IF;

  RAISE NOTICE 'CHECK 1/3 — auth.users: todos os 5 UUIDs confirmados.';
  RAISE NOTICE E'%', v_report;

  -- =========================================================================
  -- SEÇÃO 2: DROP DAS FKs QUE REFERENCIAM auth.users
  --
  -- profiles_id_fkey      → profiles.id REFERENCES auth.users(id)
  -- audit_logs_changed_by_fkey → audit_logs.changed_by REFERENCES auth.users(id)
  --
  -- Ambas falham durante INSERT porque o role postgres no Supabase não tem
  -- o privilégio REFERENCES sobre auth.users (schema gerenciado internamente).
  -- Serão recriadas como NOT VALID após os inserts (veja Seção 6).
  -- =========================================================================

  ALTER TABLE public.profiles   DROP CONSTRAINT IF EXISTS profiles_id_fkey;
  ALTER TABLE public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_changed_by_fkey;

  RAISE NOTICE 'CHECK 2/3 — FKs auth.users: removidas temporariamente.';

  -- =========================================================================
  -- SEÇÃO 3: DISABLE TRIGGER USER EM TODAS AS TABELAS AFETADAS
  --
  -- "TRIGGER USER" = somente triggers criados por usuário.
  -- Não desabilita constraint triggers (FKs public-to-public continuam ativas).
  -- Não nomeia triggers individualmente → imune a divergências de nome.
  -- Não requer superuser → funciona com o role postgres do Supabase.
  -- =========================================================================

  ALTER TABLE public.companies              DISABLE TRIGGER USER;
  ALTER TABLE public.profiles               DISABLE TRIGGER USER;
  ALTER TABLE public.pipeline_stages        DISABLE TRIGGER USER;
  ALTER TABLE public.leads                  DISABLE TRIGGER USER;
  ALTER TABLE public.lead_activities        DISABLE TRIGGER USER;
  ALTER TABLE public.tasks                  DISABLE TRIGGER USER;
  ALTER TABLE public.visits                 DISABLE TRIGGER USER;
  ALTER TABLE public.negotiations           DISABLE TRIGGER USER;
  ALTER TABLE public.negotiation_proposals  DISABLE TRIGGER USER;
  ALTER TABLE public.audit_logs             DISABLE TRIGGER USER;
  ALTER TABLE public.notifications          DISABLE TRIGGER USER;

  -- =========================================================================
  -- SEÇÃO 4: INSERTS EM ORDEM DE DEPENDÊNCIA FK
  -- Cada tabela referencia apenas tabelas já inseridas acima dela.
  -- Todas as inserções são idempotentes via ON CONFLICT.
  -- =========================================================================

  -- -----------------------------------------------------------------------
  -- 4.1 COMPANIES
  -- FK: nenhuma (raiz do grafo)
  -- -----------------------------------------------------------------------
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
      'max_discount_percent',     5,
      'require_approval_above',   5,
      'first_contact_hours',      2,
      'inactive_lead_alert_days', 7,
      'notifications', jsonb_build_object(
        'new_lead_assigned', true,
        'task_overdue',      true,
        'visit_today',       true,
        'approval_needed',   true,
        'sale_closed',       true
      )
    )
  )
  ON CONFLICT DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.2 PROFILES
  -- FK: company_id → companies (active); id → auth.users (dropped)
  -- -----------------------------------------------------------------------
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

  -- -----------------------------------------------------------------------
  -- 4.3 PIPELINE STAGES
  -- FK: company_id → companies
  -- -----------------------------------------------------------------------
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

  -- -----------------------------------------------------------------------
  -- 4.4 LEADS
  -- FK: company_id → companies, current_stage_id → pipeline_stages,
  --     assigned_to → profiles (nullable), created_by → profiles
  -- -----------------------------------------------------------------------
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
    -- Lead 3: Ana Costa — Novo (sem vendedor ainda)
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

  -- -----------------------------------------------------------------------
  -- 4.5 LEAD ACTIVITIES
  -- FK: company_id → companies, lead_id → leads, user_id → profiles (nullable)
  -- IDs explícitos: sem unique constraint natural além do PK
  -- -----------------------------------------------------------------------
  INSERT INTO public.lead_activities (
    id, company_id, lead_id, user_id, type, title, content, metadata, created_at
  )
  VALUES
    (uid_act_01, uid_company, uid_lead_carlos, uid_sdr_amanda,    'lead_created',       'Lead criado',                         NULL,                           '{"origin":"indicacao"}',    now() - interval '5 days'),
    (uid_act_02, uid_company, uid_lead_carlos, uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',          NULL,                           '{}',                        now() - interval '5 days'),
    (uid_act_03, uid_company, uid_lead_carlos, uid_seller_marcos, 'status_changed',     'Status: novo → qualificado',          NULL,                           '{}',                        now() - interval '4 days'),
    (uid_act_04, uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_scheduled',    'Visita agendada',                     NULL,                           '{}',                        now() - interval '4 days'),
    (uid_act_05, uid_company, uid_lead_carlos, uid_seller_marcos, 'visit_result',       'Visita realizada',                    'Cliente adorou o Golf GTI.',   '{}',                        now() - interval '2 hours'),
    (uid_act_06, uid_company, uid_lead_carlos, uid_seller_marcos, 'negotiation_opened', 'Negociação aberta — Golf GTI',        NULL,                           '{"proposed_price":120000}', now() - interval '1 hour'),
    (uid_act_07, uid_company, uid_lead_pedro,  uid_sdr_amanda,    'lead_created',       'Lead criado',                         NULL,                           '{"origin":"telefone"}',     now() - interval '3 days'),
    (uid_act_08, uid_company, uid_lead_pedro,  uid_sdr_amanda,    'assigned',           'Lead atribuído ao vendedor',          NULL,                           '{}',                        now() - interval '3 days'),
    (uid_act_09, uid_company, uid_lead_pedro,  uid_seller_joao,   'note_added',         'Nota adicionada',                     'Busca SUV para família.',      '{}',                        now() - interval '1 day'),
    (uid_act_10, uid_company, uid_lead_pedro,  uid_seller_joao,   'status_changed',     'Status: novo → qualificado',          NULL,                           '{}',                        now() - interval '1 day'),
    (uid_act_11, uid_company, uid_lead_ana,    uid_sdr_amanda,    'lead_created',       'Lead criado',                         NULL,                           '{"origin":"visita_fisica"}', now())
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.6 VISITS
  -- FK: company_id → companies, lead_id → leads,
  --     seller_id → profiles, scheduled_by → profiles,
  --     result_recorded_by → profiles (nullable)
  -- Constraint: result_notes obrigatório (≥20 chars) quando status='realizada'
  -- -----------------------------------------------------------------------
  INSERT INTO public.visits (
    id, company_id, lead_id, seller_id, scheduled_by,
    scheduled_at, duration_minutes, location,
    vehicles_to_show, notes, status,
    result_notes, result_recorded_at, result_recorded_by,
    created_at, updated_at
  )
  VALUES (
    uid_visit_1, uid_company, uid_lead_carlos, uid_seller_marcos, uid_sdr_amanda,
    now() - interval '2 hours',
    90,
    'Loja Sede — Av. Paulista, 1000',
    ARRAY['Volkswagen Golf GTI 2023', 'Volkswagen Golf GTI 2024'],
    'Cliente quer ver Golf GTI. Possível troca do Palio.',
    'realizada',
    -- mínimo 20 chars exigido pelo CHECK: visits_result_notes_required
    'Cliente adorou o Golf GTI 2023. Demonstrou real intenção de compra.',
    now() - interval '1 hour',
    uid_seller_marcos,
    now() - interval '4 days',
    now() - interval '1 hour'
  )
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.7 NEGOTIATIONS
  -- FK: company_id → companies, lead_id → leads, seller_id → profiles,
  --     visit_id → visits (nullable), created_by → profiles
  -- -----------------------------------------------------------------------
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
    now() - interval '1 hour',
    now() - interval '1 hour'
  )
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.8 NEGOTIATION PROPOSALS
  -- FK: company_id → companies, negotiation_id → negotiations,
  --     proposed_by → profiles (nullable)
  -- IDs explícitos para idempotência
  -- -----------------------------------------------------------------------
  INSERT INTO public.negotiation_proposals (
    id, company_id, negotiation_id, proposed_by, direction,
    price, payment_method, down_payment, installments, extras, notes, created_at
  )
  VALUES
    (
      uid_prop_01, uid_company, uid_neg_1, uid_seller_marcos,
      'seller_to_client', 125000.00, 'financiamento', 20000.00, 48,
      NULL,
      'Proposta inicial com valor de tabela.',
      now() - interval '1 hour 30 minutes'
    ),
    (
      uid_prop_02, uid_company, uid_neg_1, uid_seller_marcos,
      'client_to_seller', 115000.00, 'financiamento', 20000.00, 48,
      NULL,
      'Cliente diz ter proposta da concorrência por R$115k.',
      now() - interval '1 hour 15 minutes'
    ),
    (
      uid_prop_03, uid_company, uid_neg_1, uid_seller_marcos,
      'seller_to_client', 120000.00, 'financiamento', 20000.00, 48,
      'IPVA 2027 pago + tanque cheio na entrega',
      'Melhor proposta possível incluindo IPVA e tanque.',
      now() - interval '1 hour'
    )
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.9 TASKS
  -- FK: company_id → companies, lead_id → leads (nullable),
  --     assigned_to → profiles, created_by → profiles
  -- IDs explícitos para idempotência
  -- -----------------------------------------------------------------------
  INSERT INTO public.tasks (
    id, company_id, lead_id, assigned_to, created_by,
    title, description, type, status, priority,
    due_date, due_time, created_at, updated_at
  )
  VALUES
    (
      uid_task_01, uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos,
      'Primeiro Contato', 'Contato inicial com Carlos Silva.',
      'auto_first_contact', 'concluida', 'alta',
      (now() - interval '4 days')::date, '09:00:00',
      now() - interval '5 days', now() - interval '4 days'
    ),
    (
      uid_task_02, uid_company, uid_lead_carlos, uid_seller_marcos, uid_seller_marcos,
      'Follow-up pós negociação', 'Verificar se Carlos conseguiu aprovação de crédito.',
      'auto_followup', 'pendente', 'alta',
      CURRENT_DATE + 1, '10:00:00',
      now() - interval '1 hour', now() - interval '1 hour'
    ),
    (
      uid_task_03, uid_company, uid_lead_pedro, uid_seller_joao, uid_sdr_amanda,
      'Primeiro Contato', 'Ligar para Pedro Santos sobre opções de SUV.',
      'auto_first_contact', 'pendente', 'alta',
      CURRENT_DATE, '14:00:00',
      now() - interval '3 days', now() - interval '3 days'
    ),
    (
      uid_task_04, uid_company, uid_lead_pedro, uid_seller_joao, uid_seller_joao,
      'Agendar visita', 'Propor visita para mostrar HR-V e Creta.',
      'manual', 'pendente', 'media',
      CURRENT_DATE + 3, NULL,
      now() - interval '1 day', now() - interval '1 day'
    ),
    (
      uid_task_05, uid_company, uid_lead_ana, uid_sdr_amanda, uid_sdr_amanda,
      'Qualificar e atribuir', 'Contatar Ana Costa e atribuir ao vendedor.',
      'manual', 'pendente', 'media',
      CURRENT_DATE, '11:00:00',
      now(), now()
    )
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.10 NOTIFICATIONS
  -- FK: company_id → companies, user_id → profiles
  -- IDs explícitos para idempotência
  -- -----------------------------------------------------------------------
  INSERT INTO public.notifications (
    id, company_id, user_id, type, title, body,
    entity_type, entity_id, action_url, is_read, created_at
  )
  VALUES
    (
      uid_notif_01, uid_company, uid_admin,
      'approval_needed',
      'Negociação aguarda aprovação',
      'Marcos Silva solicitou aprovação para desconto de 4% com Carlos Silva.',
      'negotiation', uid_neg_1,
      '/negotiations/' || uid_neg_1::text,
      false, now() - interval '1 hour'
    ),
    (
      uid_notif_02, uid_company, uid_seller_marcos,
      'lead_assigned',
      'Novo lead atribuído a você',
      'O lead Carlos Silva foi atribuído à sua carteira.',
      'lead', uid_lead_carlos,
      '/leads/' || uid_lead_carlos::text,
      true, now() - interval '5 days'
    )
  ON CONFLICT (id) DO NOTHING;

  -- -----------------------------------------------------------------------
  -- 4.11 AUDIT LOGS
  -- FK: company_id → companies (ON DELETE SET NULL),
  --     changed_by → auth.users (dropped — recriada em Seção 6)
  -- PK: bigserial — sem controle de conflito por id.
  -- Guard: só insere se a tabela estiver vazia para este company_id.
  -- -----------------------------------------------------------------------
  INSERT INTO public.audit_logs (
    company_id, table_name, record_id, action,
    new_data, changed_by, changed_by_email, changed_by_role, severity, notes, created_at
  )
  SELECT col.* FROM (
    VALUES
      (uid_company, 'companies',    uid_company,     'INSERT'::public.audit_action,
       jsonb_build_object('id', uid_company,    'name', 'Revenda Demo Automóveis', 'plan', 'pro'),
       uid_super_admin, 'super@autocrm.com.br',        'super_admin', 'INFO', 'Empresa criada no seed.', now() - interval '7 days'),

      (uid_company, 'leads',        uid_lead_carlos, 'INSERT'::public.audit_action,
       jsonb_build_object('id', uid_lead_carlos, 'name', 'Carlos Silva',  'status', 'novo'),
       uid_sdr_amanda,   'amanda@revenda-demo.com.br', 'sdr',         'INFO', NULL,                      now() - interval '5 days'),

      (uid_company, 'leads',        uid_lead_pedro,  'INSERT'::public.audit_action,
       jsonb_build_object('id', uid_lead_pedro,  'name', 'Pedro Santos',  'status', 'novo'),
       uid_sdr_amanda,   'amanda@revenda-demo.com.br', 'sdr',         'INFO', NULL,                      now() - interval '3 days'),

      (uid_company, 'leads',        uid_lead_ana,    'INSERT'::public.audit_action,
       jsonb_build_object('id', uid_lead_ana,    'name', 'Ana Costa',     'status', 'novo'),
       uid_sdr_amanda,   'amanda@revenda-demo.com.br', 'sdr',         'INFO', NULL,                      now()),

      (uid_company, 'negotiations', uid_neg_1,       'INSERT'::public.audit_action,
       jsonb_build_object('id', uid_neg_1, 'vehicle', 'Volkswagen Golf GTI 2023', 'proposed_price', 120000),
       uid_seller_marcos,'marcos@revenda-demo.com.br', 'seller',      'INFO', NULL,                      now() - interval '1 hour')

  ) AS col(company_id, table_name, record_id, action, new_data,
           changed_by, changed_by_email, changed_by_role, severity, notes, created_at)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.audit_logs
    WHERE table_name = 'companies' AND record_id = uid_company AND action = 'INSERT'
  );

  -- =========================================================================
  -- SEÇÃO 5: RE-ENABLE TRIGGER USER EM TODAS AS TABELAS
  -- =========================================================================

  ALTER TABLE public.companies              ENABLE TRIGGER USER;
  ALTER TABLE public.profiles               ENABLE TRIGGER USER;
  ALTER TABLE public.pipeline_stages        ENABLE TRIGGER USER;
  ALTER TABLE public.leads                  ENABLE TRIGGER USER;
  ALTER TABLE public.lead_activities        ENABLE TRIGGER USER;
  ALTER TABLE public.tasks                  ENABLE TRIGGER USER;
  ALTER TABLE public.visits                 ENABLE TRIGGER USER;
  ALTER TABLE public.negotiations           ENABLE TRIGGER USER;
  ALTER TABLE public.negotiation_proposals  ENABLE TRIGGER USER;
  ALTER TABLE public.audit_logs             ENABLE TRIGGER USER;
  ALTER TABLE public.notifications          ENABLE TRIGGER USER;

  -- =========================================================================
  -- SEÇÃO 6: RECRIAR FKs COMO NOT VALID
  --
  -- NOT VALID significa:
  --   - Novos inserts/updates passarão pela verificação da FK normalmente
  --   - As linhas já existentes NÃO são revalidadas (evita falha de privilege)
  --
  -- Isso é suficiente para garantir integridade referencial futura.
  -- O banco garante que, ao inserir um novo profile, seu id deve existir em auth.users.
  -- =========================================================================

  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_id_fkey
    FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
    NOT VALID;

  ALTER TABLE public.audit_logs
    ADD CONSTRAINT audit_logs_changed_by_fkey
    FOREIGN KEY (changed_by) REFERENCES auth.users(id) ON DELETE SET NULL
    NOT VALID;

  -- =========================================================================
  -- SEÇÃO 7: UPDATE DE app_metadata NOS 5 USUÁRIOS
  --
  -- Necessário para que o JWT inclua role e company_id corretos.
  -- O middleware Next.js (src/middleware.ts) lê user.app_metadata.role
  -- para controle de acesso baseado em papel.
  -- =========================================================================

  UPDATE auth.users
  SET raw_app_meta_data = jsonb_build_object(
    'role',       'super_admin',
    'company_id', null,
    'is_active',  true,
    'provider',   'email',
    'providers',  ARRAY['email']::text[]
  )
  WHERE id = uid_super_admin;

  UPDATE auth.users
  SET raw_app_meta_data = jsonb_build_object(
    'role',       'admin',
    'company_id', uid_company::text,
    'is_active',  true,
    'provider',   'email',
    'providers',  ARRAY['email']::text[]
  )
  WHERE id = uid_admin;

  UPDATE auth.users
  SET raw_app_meta_data = jsonb_build_object(
    'role',       'seller',
    'company_id', uid_company::text,
    'is_active',  true,
    'provider',   'email',
    'providers',  ARRAY['email']::text[]
  )
  WHERE id = uid_seller_marcos;

  UPDATE auth.users
  SET raw_app_meta_data = jsonb_build_object(
    'role',       'seller',
    'company_id', uid_company::text,
    'is_active',  true,
    'provider',   'email',
    'providers',  ARRAY['email']::text[]
  )
  WHERE id = uid_seller_joao;

  UPDATE auth.users
  SET raw_app_meta_data = jsonb_build_object(
    'role',       'sdr',
    'company_id', uid_company::text,
    'is_active',  true,
    'provider',   'email',
    'providers',  ARRAY['email']::text[]
  )
  WHERE id = uid_sdr_amanda;

  -- =========================================================================
  -- SEÇÃO 8: SELF-CHECK PÓS-INSERT
  -- Aborta com ROLLBACK se qualquer contagem não bater com o esperado.
  -- =========================================================================

  SELECT count(*) INTO v_found FROM public.profiles WHERE company_id = uid_company OR id = uid_super_admin;
  IF v_found <> 5 THEN
    RAISE EXCEPTION 'ABORT pós-insert: profiles = % (esperado 5)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.pipeline_stages WHERE company_id = uid_company;
  IF v_found <> 5 THEN
    RAISE EXCEPTION 'ABORT pós-insert: pipeline_stages = % (esperado 5)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.leads WHERE company_id = uid_company;
  IF v_found <> 3 THEN
    RAISE EXCEPTION 'ABORT pós-insert: leads = % (esperado 3)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.lead_activities WHERE company_id = uid_company;
  IF v_found <> 11 THEN
    RAISE EXCEPTION 'ABORT pós-insert: lead_activities = % (esperado 11)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.tasks WHERE company_id = uid_company;
  IF v_found <> 5 THEN
    RAISE EXCEPTION 'ABORT pós-insert: tasks = % (esperado 5)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.visits WHERE company_id = uid_company;
  IF v_found <> 1 THEN
    RAISE EXCEPTION 'ABORT pós-insert: visits = % (esperado 1)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.negotiations WHERE company_id = uid_company;
  IF v_found <> 1 THEN
    RAISE EXCEPTION 'ABORT pós-insert: negotiations = % (esperado 1)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.negotiation_proposals WHERE company_id = uid_company;
  IF v_found <> 3 THEN
    RAISE EXCEPTION 'ABORT pós-insert: negotiation_proposals = % (esperado 3)', v_found;
  END IF;

  SELECT count(*) INTO v_found FROM public.notifications WHERE company_id = uid_company;
  IF v_found <> 2 THEN
    RAISE EXCEPTION 'ABORT pós-insert: notifications = % (esperado 2)', v_found;
  END IF;

  RAISE NOTICE 'CHECK 3/3 — pós-insert: todos os counts confirmados.';
  RAISE NOTICE '==================================================';
  RAISE NOTICE 'SEED CONCLUÍDO COM SUCESSO. Login disponível para:';
  RAISE NOTICE '  super@autocrm.com.br       → super_admin';
  RAISE NOTICE '  gerente@revenda-demo.com.br → admin';
  RAISE NOTICE '  marcos@revenda-demo.com.br  → seller';
  RAISE NOTICE '  joao@revenda-demo.com.br    → seller';
  RAISE NOTICE '  amanda@revenda-demo.com.br  → sdr';
  RAISE NOTICE '==================================================';

END;
$$;

COMMIT;

-- =============================================================================
-- VERIFICAÇÃO FINAL — execute separado após o commit para confirmar
-- =============================================================================

SELECT
  (SELECT count(*) FROM public.profiles)               AS profiles,               -- 5
  (SELECT count(*) FROM public.companies)               AS companies,              -- 1
  (SELECT count(*) FROM public.pipeline_stages)         AS pipeline_stages,        -- 5
  (SELECT count(*) FROM public.leads)                   AS leads,                  -- 3
  (SELECT count(*) FROM public.lead_activities)         AS lead_activities,        -- 11
  (SELECT count(*) FROM public.tasks)                   AS tasks,                  -- 5
  (SELECT count(*) FROM public.visits)                  AS visits,                 -- 1
  (SELECT count(*) FROM public.negotiations)            AS negotiations,           -- 1
  (SELECT count(*) FROM public.negotiation_proposals)   AS negotiation_proposals,  -- 3
  (SELECT count(*) FROM public.notifications)           AS notifications,          -- 2
  (SELECT count(*) FROM public.audit_logs)              AS audit_logs;             -- 5

-- Confirma app_metadata atualizado (role e company_id no JWT)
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
  '1745a64e-64d3-46c9-8473-06344c03726b'
)
ORDER BY email;
