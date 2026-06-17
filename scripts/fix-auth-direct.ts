/**
 * AutoCRM — Correção direta via PostgreSQL
 *
 * Conecta diretamente ao banco Supabase via pg e:
 *   1. Recria auth.identities (provider='email') para os 5 usuários demo
 *   2. Define encrypted_password = '20181747' via pgcrypto (bcrypt)
 *
 * Por que este script e não a Admin API?
 *   A Supabase Admin API não expõe auth.identities nem encrypted_password.
 *   A única forma de corrigir via código é uma conexão PostgreSQL direta.
 *
 * Pré-requisito — adicione ao .env.local:
 *   SUPABASE_DB_PASSWORD=sua_senha_do_banco
 *
 * Onde encontrar a senha:
 *   Supabase Dashboard → Settings → Database → Database Password
 *   (botão "Reset database password" se não souber a atual)
 *
 * Execução:
 *   npx tsx scripts/fix-auth-direct.ts
 */

import { Client } from 'pg'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ---------------------------------------------------------------------------
// Carregar .env.local
// ---------------------------------------------------------------------------

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env.local')
  try {
    const content = readFileSync(envPath, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex === -1) continue
      const key = trimmed.slice(0, eqIndex).trim()
      const value = trimmed.slice(eqIndex + 1).trim()
      if (!process.env[key]) process.env[key] = value
    }
  } catch { /* .env.local não encontrado */ }
}

loadEnv()

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const OK   = '\x1b[32m✓\x1b[0m'
const ERR  = '\x1b[31m✗\x1b[0m'
const INFO = '\x1b[36mℹ\x1b[0m'
const SEP  = '\x1b[90m' + '─'.repeat(60) + '\x1b[0m'

// ---------------------------------------------------------------------------
// Configuração
// ---------------------------------------------------------------------------

const NEW_PASSWORD = '20181747'

const TARGET_EMAILS = [
  'super@autocrm.com.br',
  'gerente@revenda-demo.com.br',
  'amanda@revenda-demo.com.br',
  'marcos@revenda-demo.com.br',
  'joao@revenda-demo.com.br',
]

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log('\x1b[1m  AutoCRM — Correção Direta (PostgreSQL)\x1b[0m')
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  // Validar variáveis
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const dbPassword  = process.env.SUPABASE_DB_PASSWORD

  if (!supabaseUrl) {
    console.error(`\n  ${ERR} NEXT_PUBLIC_SUPABASE_URL não encontrada no .env.local\n`)
    process.exit(1)
  }

  if (!dbPassword) {
    console.error(`\n  ${ERR} SUPABASE_DB_PASSWORD não encontrada no .env.local`)
    console.error(`\n  Como obter:`)
    console.error(`     Supabase Dashboard → Settings → Database → Database Password`)
    console.error(`\n  Adicione ao .env.local:`)
    console.error(`     SUPABASE_DB_PASSWORD=sua_senha_aqui\n`)
    process.exit(1)
  }

  // Extrair project ref da URL (https://[ref].supabase.co)
  const projectRef = supabaseUrl.replace('https://', '').split('.')[0]
  const host = `db.${projectRef}.supabase.co`

  console.log(`\n  ${INFO} Projeto  : ${projectRef}`)
  console.log(`  ${INFO} Host DB  : ${host}:5432`)
  console.log(`  ${INFO} Usuários : ${TARGET_EMAILS.length}`)
  console.log(`  ${INFO} Senha    : ${'*'.repeat(NEW_PASSWORD.length)}\n`)

  const client = new Client({
    host,
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: dbPassword,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  })

  try {
    console.log(`  Conectando ao banco...`)
    await client.connect()
    console.log(`  ${OK} Conexão estabelecida\n`)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`  ${ERR} Falha na conexão: ${msg}`)
    console.error(`\n  Verifique se SUPABASE_DB_PASSWORD está correta.`)
    console.error(`  Dashboard → Settings → Database → Database Password\n`)
    process.exit(1)
  }

  try {
    await client.query('BEGIN')

    // ------------------------------------------------------------------
    // PASSO 1: Recriar auth.identities
    // ------------------------------------------------------------------
    console.log(SEP)
    console.log('  PASSO 1 — Restaurar auth.identities')
    console.log(SEP)

    const identityResult = await client.query(`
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
        gen_random_uuid()                       AS id,
        u.id                                    AS user_id,
        'email'                                 AS provider,
        jsonb_build_object(
          'sub',            u.id::text,
          'email',          u.email,
          'email_verified', true,
          'provider',       'email'
        )                                       AS identity_data,
        u.email                                 AS provider_id,
        now()                                   AS last_sign_in_at,
        now()                                   AS created_at,
        now()                                   AS updated_at
      FROM auth.users u
      WHERE u.email = ANY($1::text[])
      ON CONFLICT (provider, provider_id) DO UPDATE SET
        identity_data = EXCLUDED.identity_data,
        updated_at    = now()
      RETURNING user_id, provider_id AS email
    `, [TARGET_EMAILS])

    if (identityResult.rows.length === 0) {
      console.log(`\n  ${ERR} Nenhum usuário encontrado em auth.users com os e-mails fornecidos.`)
      console.log(`     Verifique se os usuários foram criados no projeto correto.\n`)
    } else {
      for (const row of identityResult.rows) {
        console.log(`  ${OK} identity criada: ${row.email}`)
      }

      const missing = TARGET_EMAILS.filter(
        e => !identityResult.rows.some(r => r.email === e)
      )
      for (const m of missing) {
        console.log(`  ${ERR} não encontrado em auth.users: ${m}`)
      }
    }

    // ------------------------------------------------------------------
    // PASSO 2: Definir senha via pgcrypto
    // ------------------------------------------------------------------
    console.log(`\n` + SEP)
    console.log('  PASSO 2 — Definir encrypted_password (bcrypt)')
    console.log(SEP)

    const passwordResult = await client.query(`
      UPDATE auth.users
      SET
        encrypted_password = crypt($1, gen_salt('bf', 10)),
        updated_at         = now()
      WHERE email = ANY($2::text[])
      RETURNING email
    `, [NEW_PASSWORD, TARGET_EMAILS])

    if (passwordResult.rows.length === 0) {
      console.log(`\n  ${ERR} Nenhuma senha atualizada.\n`)
    } else {
      for (const row of passwordResult.rows) {
        console.log(`  ${OK} senha definida: ${row.email}`)
      }
    }

    await client.query('COMMIT')

    // ------------------------------------------------------------------
    // PASSO 3: Verificação final
    // ------------------------------------------------------------------
    console.log(`\n` + SEP)
    console.log('  PASSO 3 — Verificação final')
    console.log(SEP)

    const verifyResult = await client.query(`
      SELECT
        u.email,
        u.email_confirmed_at IS NOT NULL            AS email_confirmed,
        u.encrypted_password IS NOT NULL            AS has_password,
        i.provider,
        u.raw_app_meta_data ->> 'role'              AS role
      FROM auth.users u
      LEFT JOIN auth.identities i
        ON i.user_id = u.id AND i.provider = 'email'
      WHERE u.email = ANY($1::text[])
      ORDER BY u.email
    `, [TARGET_EMAILS])

    let allOk = true
    for (const row of verifyResult.rows) {
      const ok = row.email_confirmed && row.has_password && row.provider === 'email'
      const status = ok ? OK : ERR
      if (!ok) allOk = false
      console.log(
        `  ${status} ${row.email.padEnd(35)} ` +
        `confirmed=${row.email_confirmed} ` +
        `password=${row.has_password} ` +
        `identity=${row.provider ?? 'AUSENTE'} ` +
        `role=${row.role ?? '?'}`
      )
    }

    console.log('\n' + SEP)
    if (allOk && verifyResult.rows.length === TARGET_EMAILS.length) {
      console.log(`\n  \x1b[32m${OK} Correção aplicada com sucesso.\x1b[0m`)
      console.log(`  Rode: npx tsx scripts/test-auth.ts\n`)
    } else {
      console.log(`\n  \x1b[33m! Correção aplicada parcialmente. Verifique os erros acima.\x1b[0m\n`)
      process.exitCode = 1
    }

  } catch (err: unknown) {
    await client.query('ROLLBACK').catch(() => {})
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`\n  ${ERR} Erro durante a execução: ${msg}\n`)
    process.exitCode = 1
  } finally {
    await client.end()
    console.log(SEP + '\n')
  }
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
