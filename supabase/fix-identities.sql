-- =============================================================================
-- AutoCRM — Correção Completa: Identities + Senha dos usuários demo
-- Version: 2.0 (resolve ambos os problemas de uma vez)
-- =============================================================================
-- PROBLEMAS IDENTIFICADOS (diagnose-users.ts + test-auth.ts):
--   1. auth.identities vazia para todos os 5 usuários
--      → GoTrue rejeita signInWithPassword com "Invalid login credentials"
--        mesmo com senha e email_confirmed_at preenchidos
--   2. encrypted_password possivelmente nula
--      → admin.auth.admin.updateUserById({ password }) pode falhar
--        silenciosamente quando não há identity associada
--
-- CAUSA RAIZ:
--   UPDATE direto em auth.users.raw_app_meta_data via SQL (seed-demo.sql)
--   corrompeu o estado interno do GoTrue, excluindo as identities.
--
-- COMO EXECUTAR:
--   Supabase Dashboard → SQL Editor → cole este script → Run
--
-- EFEITO:
--   1. Recria auth.identities (provider='email') para os 5 usuários
--   2. Define encrypted_password = '20181747' via pgcrypto (bcrypt)
--   3. Não altera: role, company_id, app_metadata, profiles, leads
--   4. Idempotente: pode ser executado mais de uma vez com segurança
-- =============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- PASSO 1: Restaurar auth.identities
-- ---------------------------------------------------------------------------

INSERT INTO auth.identities (
  id,
  user_id,
  provider,
  identity_data,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid()                     AS id,
  u.id                                  AS user_id,
  'email'                               AS provider,
  jsonb_build_object(
    'sub',            u.id::text,
    'email',          u.email,
    'email_verified', true,
    'provider',       'email'
  )                                     AS identity_data,
  u.email                               AS provider_id,
  now()                                 AS last_sign_in_at,
  now()                                 AS created_at,
  now()                                 AS updated_at
FROM auth.users u
WHERE u.email IN (
  'super@autocrm.com.br',
  'gerente@revenda-demo.com.br',
  'amanda@revenda-demo.com.br',
  'marcos@revenda-demo.com.br',
  'joao@revenda-demo.com.br'
)
ON CONFLICT (provider, provider_id) DO UPDATE SET
  identity_data   = EXCLUDED.identity_data,
  updated_at      = now();

-- ---------------------------------------------------------------------------
-- PASSO 2: Definir senha via pgcrypto (bcrypt, custo 10)
-- Confiável independentemente do estado das identities.
-- ---------------------------------------------------------------------------

UPDATE auth.users
SET
  encrypted_password = crypt('20181747', gen_salt('bf', 10)),
  updated_at         = now()
WHERE email IN (
  'super@autocrm.com.br',
  'gerente@revenda-demo.com.br',
  'amanda@revenda-demo.com.br',
  'marcos@revenda-demo.com.br',
  'joao@revenda-demo.com.br'
);

-- ---------------------------------------------------------------------------
-- PASSO 3: Verificação — resultado esperado:
--   email_confirmed = true, provider = email, has_password = true
--   para todos os 5 usuários
-- ---------------------------------------------------------------------------

SELECT
  u.email,
  u.email_confirmed_at IS NOT NULL            AS email_confirmed,
  u.encrypted_password IS NOT NULL            AS has_password,
  i.provider,
  i.created_at                                AS identity_at,
  u.raw_app_meta_data ->> 'role'              AS role,
  u.raw_app_meta_data ->> 'company_id'        AS company_id
FROM auth.users u
LEFT JOIN auth.identities i
  ON i.user_id = u.id AND i.provider = 'email'
WHERE u.email IN (
  'super@autocrm.com.br',
  'gerente@revenda-demo.com.br',
  'amanda@revenda-demo.com.br',
  'marcos@revenda-demo.com.br',
  'joao@revenda-demo.com.br'
)
ORDER BY u.email;

COMMIT;
