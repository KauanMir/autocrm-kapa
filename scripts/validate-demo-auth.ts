/**
 * AutoCRM — Validação Final de Autenticação
 *
 * Executa signInWithPassword() para cada um dos 5 usuários demo
 * e exibe um relatório mostrando quais autenticam com sucesso.
 *
 * Usa a anon key (mesmo cliente do browser — teste realista).
 *
 * Execução:
 *   npx tsx scripts/validate-demo-auth.ts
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
    // .env.local não encontrado — usará process.env diretamente
  }
}

loadEnv()

// ---------------------------------------------------------------------------
// Helpers de output
// ---------------------------------------------------------------------------

const C_OK    = '\x1b[32m'
const C_ERR   = '\x1b[31m'
const C_DIM   = '\x1b[90m'
const C_BOLD  = '\x1b[1m'
const C_RESET = '\x1b[0m'

const OK  = `${C_OK}✓${C_RESET}`
const ERR = `${C_ERR}✗${C_RESET}`
const SEP = C_DIM + '─'.repeat(64) + C_RESET

// ---------------------------------------------------------------------------
// Usuários a validar
// ---------------------------------------------------------------------------

const PASSWORD = '20181747'

const TEST_USERS = [
  { email: 'super@autocrm.com.br',       label: 'Super Admin AutoCRM', role: 'super_admin' },
  { email: 'gerente@revenda-demo.com.br', label: 'Roberto Gestão',      role: 'admin'       },
  { email: 'marcos@revenda-demo.com.br',  label: 'Marcos Silva',        role: 'seller'      },
  { email: 'joao@revenda-demo.com.br',    label: 'João Ferreira',       role: 'seller'      },
  { email: 'amanda@revenda-demo.com.br',  label: 'Amanda Rodrigues',    role: 'sdr'         },
]

interface ValidationResult {
  email:       string
  label:       string
  expectedRole: string
  success:     boolean
  id?:         string
  actualRole?: string
  companyId?:  string
  error?:      string
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log(`${C_BOLD}  AutoCRM — Validação de Autenticação Demo${C_RESET}`)
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  const url     = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    console.error('\n  Variáveis ausentes no .env.local:')
    if (!url)     console.error('    NEXT_PUBLIC_SUPABASE_URL')
    if (!anonKey) console.error('    NEXT_PUBLIC_SUPABASE_ANON_KEY')
    process.exit(1)
  }

  console.log(`\n  Projeto : ${url}`)
  console.log(`  Senha   : ${C_BOLD}${PASSWORD}${C_RESET}\n`)
  console.log(SEP)

  // Cliente com anon key — idêntico ao que o browser usa no login real
  const supabase = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const results: ValidationResult[] = []

  for (const user of TEST_USERS) {
    process.stdout.write(`\n  Testando ${C_BOLD}${user.email}${C_RESET} ... `)

    const { data, error } = await supabase.auth.signInWithPassword({
      email:    user.email,
      password: PASSWORD,
    })

    if (error || !data.user) {
      process.stdout.write(`${ERR}\n`)
      console.log(`    ${C_ERR}${error?.message ?? 'Sem dados de usuário'}${C_RESET}`)
      results.push({
        email:       user.email,
        label:       user.label,
        expectedRole: user.role,
        success:     false,
        error:       error?.message ?? 'Sem dados de usuário',
      })
    } else {
      const actualRole  = (data.user.app_metadata?.role as string) ?? '(ausente)'
      const companyId   = (data.user.app_metadata?.company_id as string) ?? null
      const roleMatch   = actualRole === user.role

      process.stdout.write(`${OK}\n`)
      console.log(`    id         : ${C_DIM}${data.user.id}${C_RESET}`)
      console.log(`    role       : ${roleMatch ? C_OK : C_ERR}${actualRole}${C_RESET}${roleMatch ? '' : `  ${C_ERR}(esperado: ${user.role})${C_RESET}`}`)
      console.log(`    company_id : ${C_DIM}${companyId ?? '(nulo — esperado para super_admin)'}${C_RESET}`)
      console.log(`    sessão     : ${C_OK}válida${C_RESET}`)

      results.push({
        email:        user.email,
        label:        user.label,
        expectedRole:  user.role,
        success:      true,
        id:           data.user.id,
        actualRole,
        companyId:    companyId ?? undefined,
      })

      // Limpar sessão para não interferir nos próximos testes
      await supabase.auth.signOut()
    }
  }

  // ── Relatório Final ─────────────────────────────────────────────────────
  console.log('\n\n' + SEP)
  console.log(`${C_BOLD}  RELATÓRIO FINAL — STATUS DE LOGIN${C_RESET}`)
  console.log(SEP)

  const colW = [36, 12, 9, 9]
  const header = [
    'EMAIL'.padEnd(colW[0]),
    'ROLE'.padEnd(colW[1]),
    'LOGIN'.padEnd(colW[2]),
    'METADATA',
  ]
  console.log(`  ${C_DIM}${header.join('')}${C_RESET}`)
  console.log(`  ${C_DIM}${'─'.repeat(colW.reduce((a, b) => a + b, 0))}${C_RESET}`)

  let allPassed = true

  for (const r of results) {
    if (!r.success) allPassed = false

    const loginCol    = r.success ? `${C_OK}OK${C_RESET}` : `${C_ERR}FALHOU${C_RESET}`
    const metaOk      = r.success && r.actualRole === r.expectedRole
    const metaCol     = metaOk ? `${C_OK}OK${C_RESET}` : `${C_ERR}ERRADO${C_RESET}`

    const row = [
      r.email.padEnd(colW[0]),
      r.expectedRole.padEnd(colW[1]),
      loginCol.padEnd(colW[2] + 10),
      metaCol,
    ]
    console.log('  ' + row.join(''))
  }

  console.log('\n' + SEP)

  const passed = results.filter((r) => r.success).length
  const total  = results.length

  if (allPassed) {
    console.log(`\n  ${C_OK}${C_BOLD}${passed}/${total} usuários autenticados com sucesso.${C_RESET}`)
    console.log(`  O sistema de autenticação está funcionando corretamente.\n`)
  } else {
    console.log(`\n  ${C_ERR}${C_BOLD}${passed}/${total} usuários autenticados.${C_RESET}`)
    console.log(`  Execute ${C_BOLD}npx tsx scripts/restore-demo-users.ts${C_RESET} para corrigir os falhos.\n`)
    process.exitCode = 1
  }

  console.log(SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
