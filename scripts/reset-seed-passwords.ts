/**
 * AutoCRM — Reset de Senhas dos Usuários Demo
 *
 * Redefine a senha dos 5 usuários seed sem alterar roles,
 * app_metadata, company_id nem profiles.
 *
 * Execução:
 *   npx tsx scripts/reset-seed-passwords.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ---------------------------------------------------------------------------
// Carregar .env.local (mesmo padrão do health-check.ts)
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

const OK   = '\x1b[32m✓\x1b[0m'
const ERR  = '\x1b[31m✗\x1b[0m'
const INFO = '\x1b[36mℹ\x1b[0m'
const SEP  = '\x1b[90m' + '─'.repeat(60) + '\x1b[0m'

// ---------------------------------------------------------------------------
// Configuração
// ---------------------------------------------------------------------------

const NEW_PASSWORD = '20181747'

const TARGET_USERS = [
  { email: 'super@autocrm.com.br',        label: 'Super Admin AutoCRM'  },
  { email: 'gerente@revenda-demo.com.br',  label: 'Roberto Gestão'       },
  { email: 'amanda@revenda-demo.com.br',   label: 'Amanda Rodrigues'     },
  { email: 'marcos@revenda-demo.com.br',   label: 'Marcos Silva'         },
  { email: 'joao@revenda-demo.com.br',     label: 'João Ferreira'        },
]

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log('\x1b[1m  AutoCRM — Reset de Senhas Demo\x1b[0m')
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  // Validar variáveis de ambiente
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    console.error(`\n  ${ERR} Variáveis ausentes:`)
    if (!url)        console.error(`      NEXT_PUBLIC_SUPABASE_URL não definida`)
    if (!serviceKey) console.error(`      SUPABASE_SERVICE_ROLE_KEY não definida`)
    console.error('\n  Configure o .env.local e tente novamente.\n')
    process.exit(1)
  }

  // Admin client — mesmo padrão do health-check.ts
  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // Listar todos os usuários auth para resolver email → UUID
  const { data: listData, error: listError } = await admin.auth.admin.listUsers({
    perPage: 1000,
  })

  if (listError || !listData) {
    console.error(`\n  ${ERR} Não foi possível listar usuários: ${listError?.message}\n`)
    process.exit(1)
  }

  const userMap = new Map(listData.users.map((u) => [u.email, u.id]))

  console.log(`\n  ${INFO} ${listData.users.length} usuário(s) encontrado(s) no projeto`)
  console.log(`  ${INFO} Nova senha: ${'*'.repeat(NEW_PASSWORD.length)} (${NEW_PASSWORD.length} caracteres)\n`)
  console.log(SEP)

  let updated = 0
  let failed  = 0

  for (const target of TARGET_USERS) {
    const userId = userMap.get(target.email)

    if (!userId) {
      console.log(`  ${ERR} ${target.email}`)
      console.log(`     \x1b[31m→ Usuário não encontrado em auth.users\x1b[0m`)
      console.log(`       Crie-o no Supabase Dashboard antes de rodar este script.\n`)
      failed++
      continue
    }

    const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
      password: NEW_PASSWORD,
    })

    if (updateError) {
      console.log(`  ${ERR} ${target.email}  \x1b[90m(${target.label})\x1b[0m`)
      console.log(`     \x1b[31m→ ${updateError.message}\x1b[0m\n`)
      failed++
      continue
    }

    console.log(`  ${OK} ${target.email}  \x1b[90m(${target.label})\x1b[0m`)
    console.log(`     \x1b[90mid: ${userId}\x1b[0m\n`)
    updated++
  }

  // Sumário
  console.log(SEP)
  console.log('\x1b[1m  RESULTADO\x1b[0m')
  console.log(SEP)
  console.log(`  ${OK} Atualizados: ${updated}`)
  if (failed > 0) {
    console.log(`  ${ERR} Com erro:    ${failed}`)
  }

  if (updated === TARGET_USERS.length) {
    console.log('\n  \x1b[32mTodos os usuários tiveram a senha redefinida com sucesso.\x1b[0m')
    console.log(`  Use a senha \x1b[1m${NEW_PASSWORD}\x1b[0m para fazer login.\n`)
  } else if (updated > 0) {
    console.log('\n  \x1b[33mAlguns usuários não foram encontrados. Verifique o log acima.\x1b[0m\n')
    process.exitCode = 1
  } else {
    console.log('\n  \x1b[31mNenhum usuário foi atualizado.\x1b[0m\n')
    process.exitCode = 1
  }

  console.log(SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
