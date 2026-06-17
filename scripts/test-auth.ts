/**
 * AutoCRM — Diagnóstico de Autenticação
 *
 * Testa signInWithPassword() contra o Supabase real e exibe
 * o objeto de erro completo (code, status, message, name).
 * Não altera nenhum dado.
 *
 * Execução:
 *   npx tsx scripts/test-auth.ts
 */

import { createClient } from '@supabase/supabase-js'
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
  } catch {
    // .env.local não encontrado
  }
}

loadEnv()

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const OK  = '\x1b[32m✓\x1b[0m'
const ERR = '\x1b[31m✗\x1b[0m'
const SEP = '\x1b[90m' + '─'.repeat(60) + '\x1b[0m'

function label(text: string) {
  console.log(`\n  \x1b[1m${text}\x1b[0m`)
  console.log('  ' + '·'.repeat(50))
}

// ---------------------------------------------------------------------------
// Usuários a testar
// ---------------------------------------------------------------------------

const TEST_CASES = [
  { email: 'super@autocrm.com.br',       password: '20181747', label: 'Super Admin' },
  { email: 'gerente@revenda-demo.com.br', password: '20181747', label: 'Admin (gerente)' },
]

// ---------------------------------------------------------------------------
// Testar um login
// ---------------------------------------------------------------------------

async function testLogin(
  supabase: ReturnType<typeof createClient>,
  email: string,
  password: string,
  displayLabel: string
) {
  label(`${displayLabel} — ${email}`)

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    console.log(`  ${ERR} LOGIN FALHOU\n`)
    console.log(`     error.message : \x1b[31m${error.message}\x1b[0m`)
    console.log(`     error.code    : \x1b[31m${(error as { code?: string }).code ?? '(ausente)'}\x1b[0m`)
    console.log(`     error.status  : \x1b[31m${(error as { status?: number }).status ?? '(ausente)'}\x1b[0m`)
    console.log(`     error.name    : \x1b[31m${error.name ?? '(ausente)'}\x1b[0m`)
    console.log(`     session       : \x1b[31mfalse\x1b[0m`)
    console.log(`     user.id       : \x1b[31m(nulo)\x1b[0m`)
  } else {
    console.log(`  ${OK} LOGIN OK\n`)
    console.log(`     user.id       : \x1b[32m${data.user?.id ?? '(nulo)'}\x1b[0m`)
    console.log(`     user.email    : \x1b[32m${data.user?.email ?? '(nulo)'}\x1b[0m`)
    console.log(`     role          : \x1b[32m${(data.user?.app_metadata?.role as string) ?? '(ausente)'}\x1b[0m`)
    console.log(`     company_id    : \x1b[32m${(data.user?.app_metadata?.company_id as string) ?? '(nulo — esperado para super_admin)'}\x1b[0m`)
    console.log(`     session       : \x1b[32mtrue\x1b[0m`)
    console.log(`     token expira  : \x1b[32m${data.session?.expires_at ? new Date(data.session.expires_at * 1000).toLocaleString('pt-BR') : '(nulo)'}\x1b[0m`)

    // Fazer signOut para limpar a sessão e não interferir nos próximos testes
    await supabase.auth.signOut()
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log('\x1b[1m  AutoCRM — Diagnóstico de Autenticação\x1b[0m')
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    console.error(`\n  ${ERR} Variáveis ausentes no .env.local:`)
    if (!url)     console.error('      NEXT_PUBLIC_SUPABASE_URL')
    if (!anonKey) console.error('      NEXT_PUBLIC_SUPABASE_ANON_KEY')
    process.exit(1)
  }

  console.log(`\n  Projeto : ${url}`)
  console.log(`  Senha   : 20181747`)

  // Cliente com anon key — é o mesmo cliente que o browser usa no login real
  const supabase = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  for (const tc of TEST_CASES) {
    await testLogin(supabase, tc.email, tc.password, tc.label)
  }

  console.log('\n' + SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
