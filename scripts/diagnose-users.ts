/**
 * AutoCRM — Diagnóstico Profundo de Usuários Auth
 *
 * Inspeciona o estado real de cada usuário demo via Admin API:
 *   - Existência em auth.users
 *   - Campos críticos (email_confirmed_at, encrypted_password, banned_until)
 *   - Identities (auth.identities) — ausência aqui = login impossível
 *   - app_metadata (provider, providers, role, company_id)
 *
 * Não altera nenhum dado.
 *
 * Execução:
 *   npx tsx scripts/diagnose-users.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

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

const OK   = '\x1b[32m✓\x1b[0m'
const ERR  = '\x1b[31m✗\x1b[0m'
const WARN = '\x1b[33m!\x1b[0m'
const SEP  = '\x1b[90m' + '─'.repeat(70) + '\x1b[0m'

const TARGET_EMAILS = [
  'super@autocrm.com.br',
  'gerente@revenda-demo.com.br',
  'amanda@revenda-demo.com.br',
  'marcos@revenda-demo.com.br',
  'joao@revenda-demo.com.br',
]

async function main() {
  console.log('\n' + SEP)
  console.log('\x1b[1m  AutoCRM — Diagnóstico Profundo de Usuários Auth\x1b[0m')
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    console.error(`\n  ${ERR} NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes.\n`)
    process.exit(1)
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // Listar todos os usuários (admin API retorna identities embutidas)
  const { data: listData, error: listError } = await admin.auth.admin.listUsers({ perPage: 1000 })

  if (listError || !listData) {
    console.error(`\n  ${ERR} Erro ao listar usuários: ${listError?.message}\n`)
    process.exit(1)
  }

  const allUsers = listData.users
  console.log(`\n  ${OK} Admin API respondeu — ${allUsers.length} usuário(s) total no projeto\n`)

  // Resumo geral de causas encontradas
  const issues: string[] = []

  for (const email of TARGET_EMAILS) {
    const user = allUsers.find((u) => u.email === email)

    console.log(SEP)
    console.log(`\x1b[1m  ${email}\x1b[0m`)
    console.log(SEP)

    if (!user) {
      console.log(`  ${ERR} NÃO EXISTE em auth.users`)
      console.log(`     → Usuário nunca foi criado no projeto Supabase configurado em .env.local`)
      issues.push(`${email}: não existe em auth.users`)
      continue
    }

    // --- Campos básicos ---
    const hasPassword    = !!(user as { encrypted_password?: string }).encrypted_password
    const emailConfirmed = !!user.email_confirmed_at
    const isBanned       = !!user.banned_until
    const createdAt      = user.created_at
      ? new Date(user.created_at).toLocaleString('pt-BR')
      : '(desconhecido)'
    const lastSignIn     = user.last_sign_in_at
      ? new Date(user.last_sign_in_at).toLocaleString('pt-BR')
      : 'nunca'

    console.log(`  id             : ${user.id}`)
    console.log(`  criado em      : ${createdAt}`)
    console.log(`  último login   : ${lastSignIn}`)

    // encrypted_password — a Admin API não expõe o hash, mas expõe se está definido
    // Verificamos via campo no objeto retornado
    if (hasPassword) {
      console.log(`  ${OK} encrypted_password : preenchida`)
    } else {
      console.log(`  ${ERR} encrypted_password : VAZIA (usuário nunca definiu senha)`)
      issues.push(`${email}: encrypted_password vazia`)
    }

    if (emailConfirmed) {
      console.log(`  ${OK} email_confirmed_at  : ${new Date(user.email_confirmed_at!).toLocaleString('pt-BR')}`)
    } else {
      console.log(`  ${ERR} email_confirmed_at  : NULL (e-mail não confirmado)`)
      issues.push(`${email}: email não confirmado`)
    }

    if (isBanned) {
      console.log(`  ${ERR} banned_until        : ${user.banned_until} (CONTA BANIDA)`)
      issues.push(`${email}: conta banida até ${user.banned_until}`)
    } else {
      console.log(`  ${OK} banned_until        : (não banido)`)
    }

    // --- Identities (CAUSA MAIS COMUM DO BUG) ---
    const identities = user.identities ?? []
    const emailIdentity = identities.find((i) => i.provider === 'email')

    console.log(`\n  --- auth.identities ---`)
    if (identities.length === 0) {
      console.log(`  ${ERR} NENHUMA IDENTITY ENCONTRADA`)
      console.log(`     → Causa provável do "Invalid login credentials"`)
      console.log(`     → signInWithPassword exige entrada em auth.identities com provider='email'`)
      issues.push(`${email}: sem identities (causa do login falhar)`)
    } else {
      for (const identity of identities) {
        if (identity.provider === 'email') {
          console.log(`  ${OK} provider='email'  id=${identity.id}`)
        } else {
          console.log(`  ${WARN} provider='${identity.provider}'  id=${identity.id}`)
        }
      }
      if (!emailIdentity) {
        console.log(`  ${ERR} Identity 'email' AUSENTE (só existem outras: ${identities.map(i => i.provider).join(', ')})`)
        issues.push(`${email}: identity 'email' ausente`)
      }
    }

    // --- app_metadata ---
    const meta = user.app_metadata ?? {}
    console.log(`\n  --- app_metadata ---`)
    console.log(`  provider  : ${(meta.provider  as string) ?? '\x1b[31m(AUSENTE — seed sobrescreveu)\x1b[0m'}`)
    console.log(`  providers : ${JSON.stringify(meta.providers ?? '\x1b[31m(AUSENTE)\x1b[0m')}`)
    console.log(`  role      : ${(meta.role as string) ?? '(ausente)'}`)
    console.log(`  company_id: ${(meta.company_id as string) ?? '(nulo)'}`)
    console.log(`  is_active : ${meta.is_active ?? '(ausente — assume true)'}`)

    if (!meta.provider) {
      console.log(`\n  ${WARN} 'provider' ausente do app_metadata`)
      console.log(`     → Seed-demo.sql sobrescreveu o campo inteiro sem preservar provider/providers`)
      issues.push(`${email}: app_metadata.provider ausente`)
    }

    console.log('')
  }

  // --- Sumário ---
  console.log(SEP)
  console.log('\x1b[1m  DIAGNÓSTICO FINAL\x1b[0m')
  console.log(SEP)

  if (issues.length === 0) {
    console.log(`\n  ${OK} Nenhum problema estrutural encontrado.`)
    console.log(`     O problema pode ser senha incorreta ou projeto pausado.\n`)
  } else {
    console.log(`\n  ${ERR} ${issues.length} problema(s) encontrado(s):\n`)
    for (const issue of issues) {
      console.log(`     • ${issue}`)
    }

    const hasNoIdentity = issues.some((i) => i.includes('sem identities') || i.includes("identity 'email' ausente"))
    const hasNoProvider = issues.some((i) => i.includes('provider ausente'))
    const hasNoPassword = issues.some((i) => i.includes('encrypted_password vazia'))

    console.log('\n  --- CAUSA RAIZ IDENTIFICADA ---\n')

    if (hasNoIdentity) {
      console.log(`  ${ERR} auth.identities vazia = causa direta do "Invalid login credentials"`)
      console.log(`     GoTrue requer uma entrada em auth.identities com provider='email'`)
      console.log(`     para validar logins email+senha, independente do encrypted_password.\n`)
      console.log(`  CORREÇÃO NECESSÁRIA:`)
      console.log(`     Execute o script scripts/recreate-users.ts (a ser criado)`)
      console.log(`     OU recrie os usuários manualmente no Supabase Dashboard.\n`)
    }

    if (hasNoPassword) {
      console.log(`  ${ERR} encrypted_password vazia = usuários criados via invite nunca aceitaram`)
      console.log(`     Precisam receber novo convite ou ter senha definida via admin API.\n`)
    }

    if (hasNoProvider) {
      console.log(`  ${WARN} app_metadata.provider ausente = seed sobrescreveu o campo`)
      console.log(`     Secundário se identities existir. Primário se identities estiver vazia.\n`)
    }
  }

  console.log(SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
