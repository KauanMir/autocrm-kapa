/**
 * AutoCRM — Health Check de Infraestrutura
 *
 * Verifica: variáveis de ambiente, conexão Supabase, tabelas principais,
 * autenticação e integridade dos dados demo.
 *
 * Execução:
 *   npx tsx scripts/health-check.ts
 *
 * Pré-requisito:
 *   npm install -D tsx   (se ainda não instalado)
 *
 * O script lê o .env.local automaticamente via Node 20+:
 *   node --env-file=.env.local --import tsx/esm scripts/health-check.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ---------------------------------------------------------------------------
// Carregar .env.local manualmente (compatível com Node 18+)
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
  } catch {
    // .env.local não encontrado — usará process.env diretamente
  }
}

loadEnv()

// ---------------------------------------------------------------------------
// Helpers de output
// ---------------------------------------------------------------------------

const PASS = '\x1b[32m✓\x1b[0m'
const FAIL = '\x1b[31m✗\x1b[0m'
const WARN = '\x1b[33m!\x1b[0m'
const SEP  = '\x1b[90m' + '─'.repeat(60) + '\x1b[0m'

function section(title: string) {
  console.log('\n' + SEP)
  console.log(`\x1b[1m  ${title}\x1b[0m`)
  console.log(SEP)
}

function ok(label: string, detail?: string) {
  console.log(`  ${PASS} ${label}${detail ? `  \x1b[90m(${detail})\x1b[0m` : ''}`)
}

function fail(label: string, detail?: string) {
  console.log(`  ${FAIL} ${label}${detail ? `  \x1b[31m→ ${detail}\x1b[0m` : ''}`)
}

function warn(label: string, detail?: string) {
  console.log(`  ${WARN} ${label}${detail ? `  \x1b[33m→ ${detail}\x1b[0m` : ''}`)
}

// ---------------------------------------------------------------------------
// Estado do relatório
// ---------------------------------------------------------------------------

const results: { label: string; status: 'pass' | 'fail' | 'warn' }[] = []

function record(label: string, status: 'pass' | 'fail' | 'warn') {
  results.push({ label, status })
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 1: Variáveis de ambiente
// ---------------------------------------------------------------------------

async function checkEnvVars() {
  section('1. Variáveis de Ambiente')

  const vars = [
    { key: 'NEXT_PUBLIC_SUPABASE_URL',    required: true,  pattern: /^https:\/\/.+\.supabase\.co$/ },
    { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', required: true, pattern: /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/ },
    { key: 'SUPABASE_SERVICE_ROLE_KEY',   required: true,  pattern: /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/ },
    { key: 'NEXT_PUBLIC_APP_URL',         required: false, pattern: /^https?:\/\// },
  ]

  for (const v of vars) {
    const value = process.env[v.key]

    if (!value || value.includes('xxxxxxxxx') || value.endsWith('...')) {
      v.required
        ? (fail(v.key, 'não definida ou contém placeholder'), record(v.key, 'fail'))
        : (warn(v.key, 'não definida'), record(v.key, 'warn'))
      continue
    }

    if (v.pattern && !v.pattern.test(value)) {
      fail(v.key, `formato inválido: ${value.slice(0, 40)}...`)
      record(v.key, 'fail')
      continue
    }

    ok(v.key, value.slice(0, 40) + (value.length > 40 ? '...' : ''))
    record(v.key, 'pass')
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 2: Conexão Supabase (anon key)
// ---------------------------------------------------------------------------

async function checkConnection() {
  section('2. Conexão Supabase')

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    fail('Conexão ignorada', 'variáveis de ambiente ausentes')
    record('conexao_supabase', 'fail')
    return null
  }

  try {
    const supabase = createClient(url, key)
    const { error } = await supabase.from('companies').select('id').limit(1)

    if (error) {
      if (error.code === 'PGRST301' || error.message.includes('RLS')) {
        warn('Conexão OK, mas RLS bloqueou select anon', error.message)
        record('conexao_supabase', 'warn')
      } else {
        fail('Erro ao conectar', error.message)
        record('conexao_supabase', 'fail')
      }
      return supabase
    }

    ok('Conexão com Supabase estabelecida')
    record('conexao_supabase', 'pass')
    return supabase
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    fail('Exceção ao conectar', msg)
    record('conexao_supabase', 'fail')
    return null
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 3: Conexão Admin (service role)
// ---------------------------------------------------------------------------

async function checkAdminConnection() {
  section('3. Conexão Admin (service_role)')

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    fail('Admin client ignorado', 'variáveis ausentes')
    record('conexao_admin', 'fail')
    return null
  }

  try {
    const admin = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data, error } = await admin.from('companies').select('id, name').limit(1)

    if (error) {
      fail('Erro com service_role', error.message)
      record('conexao_admin', 'fail')
      return admin
    }

    if (data && data.length > 0) {
      ok('Admin client funcionando', `empresa encontrada: ${data[0].name}`)
    } else {
      warn('Admin client OK, mas nenhuma empresa encontrada', 'execute seed-demo.sql')
    }
    record('conexao_admin', 'pass')
    return admin
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    fail('Exceção com admin client', msg)
    record('conexao_admin', 'fail')
    return null
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 4: Tabelas principais
// ---------------------------------------------------------------------------

async function checkTables(admin: ReturnType<typeof createClient>) {
  section('4. Tabelas Principais')

  const tables = [
    'companies', 'profiles', 'pipeline_stages', 'leads',
    'lead_activities', 'tasks', 'visits', 'negotiations',
    'negotiation_proposals', 'notifications', 'audit_logs',
  ]

  for (const table of tables) {
    try {
      const { count, error } = await admin
        .from(table)
        .select('*', { count: 'exact', head: true })

      if (error) {
        fail(table, error.message)
        record(`tabela_${table}`, 'fail')
      } else {
        ok(table, `${count ?? 0} registro(s)`)
        record(`tabela_${table}`, 'pass')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      fail(table, msg)
      record(`tabela_${table}`, 'fail')
    }
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 5: Auth — usuários demo
// ---------------------------------------------------------------------------

async function checkAuthUsers(admin: ReturnType<typeof createClient>) {
  section('5. Usuários Auth (demo)')

  const emails = [
    'super@autocrm.com.br',
    'gerente@revenda-demo.com.br',
    'marcos@revenda-demo.com.br',
    'joao@revenda-demo.com.br',
    'amanda@revenda-demo.com.br',
  ]

  try {
    const { data, error } = await admin.auth.admin.listUsers()

    if (error) {
      fail('Não foi possível listar usuários auth', error.message)
      record('auth_users', 'fail')
      return
    }

    const existingEmails = new Set(data.users.map((u) => u.email))

    for (const email of emails) {
      if (existingEmails.has(email)) {
        const user = data.users.find((u) => u.email === email)!
        const confirmed = !!user.email_confirmed_at
        const role = user.app_metadata?.role as string | undefined

        if (!confirmed) {
          warn(email, 'e-mail NÃO confirmado — marque "Auto Confirm" no Dashboard')
          record(`auth_${email}`, 'warn')
        } else if (!role) {
          warn(email, 'sem role em app_metadata — execute a Seção 3 do seed-demo.sql')
          record(`auth_${email}`, 'warn')
        } else {
          ok(email, `role=${role}, confirmado`)
          record(`auth_${email}`, 'pass')
        }
      } else {
        fail(email, 'usuário não existe — crie no Dashboard')
        record(`auth_${email}`, 'fail')
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    fail('Exceção ao verificar auth', msg)
    record('auth_users', 'fail')
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 6: Profiles vinculados
// ---------------------------------------------------------------------------

async function checkProfiles(admin: ReturnType<typeof createClient>) {
  section('6. Profiles (vínculo com auth.users)')

  try {
    const { data, error } = await admin
      .from('profiles')
      .select('id, full_name, email, role, company_id, is_active')

    if (error) {
      fail('Erro ao ler profiles', error.message)
      record('profiles', 'fail')
      return
    }

    if (!data || data.length === 0) {
      fail('Nenhum profile encontrado', 'execute seed-demo.sql (Seção 2)')
      record('profiles', 'fail')
      return
    }

    for (const p of data) {
      const issues: string[] = []
      if (!p.role) issues.push('sem role')
      if (p.role !== 'super_admin' && !p.company_id) issues.push('sem company_id')
      if (!p.is_active) issues.push('inativo')

      if (issues.length > 0) {
        warn(`${p.email}`, issues.join(', '))
        record(`profile_${p.email}`, 'warn')
      } else {
        ok(`${p.email}`, `role=${p.role}`)
        record(`profile_${p.email}`, 'pass')
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    fail('Exceção ao verificar profiles', msg)
    record('profiles', 'fail')
  }
}

// ---------------------------------------------------------------------------
// VERIFICAÇÃO 7: Empresa demo
// ---------------------------------------------------------------------------

async function checkCompany(admin: ReturnType<typeof createClient>) {
  section('7. Empresa Demo')

  try {
    const { data, error } = await admin
      .from('companies')
      .select('id, name, slug, plan, is_active, max_users')
      .eq('slug', 'revenda-demo')
      .single()

    if (error || !data) {
      fail('Empresa "revenda-demo" não encontrada', 'execute seed-demo.sql (Seção 1)')
      record('empresa_demo', 'fail')
      return
    }

    ok(`${data.name}`, `plan=${data.plan}, max_users=${data.max_users}, ativo=${data.is_active}`)
    record('empresa_demo', 'pass')

    const { count } = await admin
      .from('pipeline_stages')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', data.id)

    if ((count ?? 0) === 0) {
      fail('Pipeline stages não encontradas', 'execute seed-demo.sql (Seção 4)')
      record('pipeline_stages', 'fail')
    } else {
      ok(`Pipeline stages`, `${count} etapas configuradas`)
      record('pipeline_stages', 'pass')
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    fail('Exceção ao verificar empresa', msg)
    record('empresa_demo', 'fail')
  }
}

// ---------------------------------------------------------------------------
// SUMÁRIO FINAL
// ---------------------------------------------------------------------------

function printSummary() {
  const passed = results.filter((r) => r.status === 'pass').length
  const failed = results.filter((r) => r.status === 'fail').length
  const warned = results.filter((r) => r.status === 'warn').length

  console.log('\n' + SEP)
  console.log('\x1b[1m  SUMÁRIO\x1b[0m')
  console.log(SEP)
  console.log(`  ${PASS} Passaram: ${passed}`)
  console.log(`  ${WARN} Avisos:   ${warned}`)
  console.log(`  ${FAIL} Falharam: ${failed}`)

  if (failed > 0) {
    console.log('\n\x1b[31m  Sistema NÃO está pronto para uso.\x1b[0m')
    console.log('  Corrija os itens marcados com ✗ antes de testar o login.\n')
    process.exitCode = 1
  } else if (warned > 0) {
    console.log('\n\x1b[33m  Sistema parcialmente configurado.\x1b[0m')
    console.log('  Resolva os avisos (!) para garantir funcionamento completo.\n')
  } else {
    console.log('\n\x1b[32m  Sistema pronto para uso.\x1b[0m')
    console.log('  Todos os checks passaram. Pode testar o login.\n')
  }

  console.log(SEP + '\n')
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n\x1b[1m  AutoCRM — Health Check de Infraestrutura\x1b[0m')
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)

  await checkEnvVars()

  const supabase = await checkConnection()
  const admin = await checkAdminConnection()

  if (admin) {
    await checkTables(admin)
    await checkAuthUsers(admin)
    await checkProfiles(admin)
    await checkCompany(admin)
  } else {
    section('Verificações adicionais ignoradas')
    warn('Admin client não disponível', 'configure SUPABASE_SERVICE_ROLE_KEY corretamente')
  }

  printSummary()
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal no health check:\x1b[0m', err)
  process.exit(1)
})
