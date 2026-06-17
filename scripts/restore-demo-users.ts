/**
 * AutoCRM — Restauração Completa dos Usuários Demo
 *
 * Execução:
 *   npx tsx scripts/restore-demo-users.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ---------------------------------------------------------------------------
// .env.local
// ---------------------------------------------------------------------------

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env.local')
  try {
    const content = readFileSync(envPath, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const idx = trimmed.indexOf('=')
      if (idx === -1) continue
      const key = trimmed.slice(0, idx).trim()
      const val = trimmed.slice(idx + 1).trim()
      if (!process.env[key]) process.env[key] = val
    }
  } catch {
    // silencia — usará process.env diretamente
  }
}

loadEnv()

// ---------------------------------------------------------------------------
// Cores
// ---------------------------------------------------------------------------

const C = {
  ok:    '\x1b[32m',
  err:   '\x1b[31m',
  warn:  '\x1b[33m',
  info:  '\x1b[36m',
  dim:   '\x1b[90m',
  bold:  '\x1b[1m',
  reset: '\x1b[0m',
}

const OK   = `${C.ok}✓${C.reset}`
const ERR  = `${C.err}✗${C.reset}`
const WARN = `${C.warn}!${C.reset}`
const INFO = `${C.info}ℹ${C.reset}`
const SEP  = C.dim + '─'.repeat(64) + C.reset

// ---------------------------------------------------------------------------
// Definição dos usuários demo
// company_id será resolvido em runtime a partir de public.companies
// ---------------------------------------------------------------------------

const PASSWORD = '20181747'

interface DemoUser {
  email:    string
  fullName: string
  role:     string
  hasCompany: boolean // false = super_admin
}

const DEMO_USERS: DemoUser[] = [
  { email: 'super@autocrm.com.br',        fullName: 'Super Admin AutoCRM', role: 'super_admin', hasCompany: false },
  { email: 'gerente@revenda-demo.com.br',  fullName: 'Roberto Gestão',      role: 'admin',       hasCompany: true  },
  { email: 'marcos@revenda-demo.com.br',   fullName: 'Marcos Silva',         role: 'seller',      hasCompany: true  },
  { email: 'joao@revenda-demo.com.br',     fullName: 'João Ferreira',        role: 'seller',      hasCompany: true  },
  { email: 'amanda@revenda-demo.com.br',   fullName: 'Amanda Rodrigues',     role: 'sdr',         hasCompany: true  },
]

// ---------------------------------------------------------------------------
// Resultado por usuário
// ---------------------------------------------------------------------------

interface UserResult {
  email:         string
  id:            string | null
  role:          string
  action:        'created' | 'updated' | 'failed'
  profileOk:     boolean
  userCompanyOk: boolean
  error?:        string
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log(`${C.bold}  AutoCRM — Restauração dos Usuários Demo${C.reset}`)
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  const url        = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    console.error(`\n  ${ERR} Variáveis ausentes no .env.local:`)
    if (!url)        console.error('      NEXT_PUBLIC_SUPABASE_URL')
    if (!serviceKey) console.error('      SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // ── Resolver company_id da revenda demo ──────────────────────────────────
  console.log(`\n  ${INFO} Buscando empresa demo em public.companies...`)

  const { data: companyRow, error: companyErr } = await admin
    .from('companies')
    .select('id, name')
    .eq('slug', 'revenda-demo')
    .single()

  if (companyErr || !companyRow) {
    console.error(`\n  ${ERR} Empresa "revenda-demo" não encontrada: ${companyErr?.message}`)
    console.error('      Execute o seed da empresa antes de rodar este script.\n')
    process.exit(1)
  }

  const companyId: string = companyRow.id
  console.log(`  ${OK} Empresa: ${companyRow.name}`)
  console.log(`  ${C.dim}  id: ${companyId}${C.reset}\n`)

  // ── Listar usuários existentes em auth ───────────────────────────────────
  const { data: listData, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 })

  if (listErr || !listData) {
    console.error(`\n  ${ERR} Não foi possível listar auth.users: ${listErr?.message}\n`)
    process.exit(1)
  }

  const existingByEmail = new Map(listData.users.map((u) => [u.email ?? '', u.id]))

  console.log(`  ${INFO} ${listData.users.length} usuário(s) em auth.users`)
  console.log(`  ${INFO} Senha: ${C.bold}${PASSWORD}${C.reset}\n`)
  console.log(SEP)

  const results: UserResult[] = []

  // ── Processar cada usuário demo ──────────────────────────────────────────
  for (const user of DEMO_USERS) {
    console.log(`\n  ${C.bold}${user.email}${C.reset}  ${C.dim}(${user.role})${C.reset}`)

    const result: UserResult = {
      email:         user.email,
      id:            null,
      role:          user.role,
      action:        'failed',
      profileOk:     false,
      userCompanyOk: !user.hasCompany, // super_admin não precisa de user_companies
    }

    const appMeta = {
      role:       user.role,
      company_id: user.hasCompany ? companyId : null,
      is_active:  true,
    }

    // ── auth.users: atualizar ou criar ──────────────────────────────────
    const existingId = existingByEmail.get(user.email)

    if (existingId) {
      const { error: updErr } = await admin.auth.admin.updateUserById(existingId, {
        password:      PASSWORD,
        email_confirm: true,
        app_metadata:  appMeta,
        user_metadata: { full_name: user.fullName },
      })

      if (updErr) {
        console.log(`     ${ERR} Falha ao atualizar: ${updErr.message}`)
        result.error = updErr.message
        results.push(result)
        continue
      }

      result.id     = existingId
      result.action = 'updated'
      console.log(`     ${OK} Atualizado  ${C.dim}id: ${existingId}${C.reset}`)

    } else {
      const { data: crtData, error: crtErr } = await admin.auth.admin.createUser({
        email:         user.email,
        password:      PASSWORD,
        email_confirm: true,
        app_metadata:  appMeta,
        user_metadata: { full_name: user.fullName },
      })

      if (crtErr || !crtData.user) {
        console.log(`     ${ERR} Falha ao criar: ${crtErr?.message}`)
        result.error = crtErr?.message
        results.push(result)
        continue
      }

      result.id     = crtData.user.id
      result.action = 'created'
      console.log(`     ${OK} Criado  ${C.dim}id: ${crtData.user.id}${C.reset}`)
    }

    const userId = result.id!

    // ── public.profiles: upsert ──────────────────────────────────────────
    const { error: profErr } = await admin
      .from('profiles')
      .upsert(
        {
          id:         userId,
          company_id: user.hasCompany ? companyId : null,
          full_name:  user.fullName,
          email:      user.email,
          role:       user.role,
          is_active:  true,
        },
        { onConflict: 'id' }
      )

    if (profErr) {
      console.log(`     ${WARN} profiles falhou: ${profErr.message}`)
    } else {
      result.profileOk = true
      console.log(`     ${OK} profiles sincronizado`)
    }

    // ── public.user_companies: upsert (apenas usuários com empresa) ───────
    if (user.hasCompany) {
      const { error: ucErr } = await admin
        .from('user_companies')
        .upsert(
          {
            user_id:    userId,
            company_id: companyId,
            role:       user.role,
            is_primary: true,
          },
          { onConflict: 'user_id,company_id' }
        )

      if (ucErr) {
        console.log(`     ${WARN} user_companies falhou: ${ucErr.message}`)
      } else {
        result.userCompanyOk = true
        console.log(`     ${OK} user_companies sincronizado`)
      }
    } else {
      console.log(`     ${INFO} user_companies: ignorado (super_admin sem empresa)`)
      result.userCompanyOk = true
    }

    results.push(result)
  }

  // ── Relatório Final ──────────────────────────────────────────────────────
  console.log('\n\n' + SEP)
  console.log(`${C.bold}  RELATÓRIO FINAL${C.reset}`)
  console.log(SEP)

  // cabeçalho
  const w = { email: 36, id: 38, role: 12, action: 9, profile: 10, uc: 0 }
  console.log(
    `  ${C.dim}` +
    'EMAIL'.padEnd(w.email) +
    'ID'.padEnd(w.id) +
    'ROLE'.padEnd(w.role) +
    'AÇÃO'.padEnd(w.action) +
    'PROFILE'.padEnd(w.profile) +
    'USER_COMPANY' +
    C.reset
  )
  console.log(`  ${C.dim}${'─'.repeat(w.email + w.id + w.role + w.action + w.profile + 12)}${C.reset}`)

  let allOk = true

  for (const r of results) {
    if (r.action === 'failed' || !r.profileOk || !r.userCompanyOk) allOk = false

    const actionStr = r.action === 'created'
      ? `${C.ok}criado${C.reset}`
      : r.action === 'updated'
        ? `${C.info}atualiz${C.reset}`
        : `${C.err}falhou${C.reset}`

    const profStr = r.profileOk     ? `${C.ok}OK${C.reset}` : `${C.err}FALHOU${C.reset}`
    const ucStr   = r.userCompanyOk ? `${C.ok}OK${C.reset}` : `${C.err}FALHOU${C.reset}`

    console.log(
      '  ' +
      r.email.padEnd(w.email) +
      (r.id ?? '(sem id)').padEnd(w.id) +
      r.role.padEnd(w.role) +
      (actionStr + '        ').slice(0, w.action + 10) +
      (profStr + '          ').slice(0, w.profile + 10) +
      ucStr
    )

    if (r.error) {
      console.log(`  ${C.err}  → ${r.error}${C.reset}`)
    }
  }

  console.log('\n' + SEP)

  const created = results.filter((r) => r.action === 'created').length
  const updated = results.filter((r) => r.action === 'updated').length
  const failed  = results.filter((r) => r.action === 'failed').length

  console.log(`  ${INFO} Criados:     ${created}`)
  console.log(`  ${INFO} Atualizados: ${updated}`)
  if (failed > 0) console.log(`  ${ERR} Falhas:      ${failed}`)

  if (allOk) {
    console.log(`\n  ${C.ok}${C.bold}Restauração concluída com sucesso.${C.reset}`)
    console.log(`  Login disponível com senha: ${C.bold}${PASSWORD}${C.reset}`)
    console.log(`\n  Próximo passo: ${C.bold}npx tsx scripts/validate-demo-auth.ts${C.reset}\n`)
  } else {
    console.log(`\n  ${C.warn}${C.bold}Restauração parcial — verifique os erros acima.${C.reset}\n`)
    process.exitCode = 1
  }

  console.log(SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
