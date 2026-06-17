/**
 * AutoCRM — Comparação Detalhada de Usuários Auth
 *
 * Compara campo a campo dois usuários:
 *   - gerente@revenda-demo.com.br  (falha no login)
 *   - teste@teste.com               (login funcional)
 *
 * Não altera nenhum dado.
 *
 * Execução:
 *   npx tsx scripts/compare-users.ts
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
  } catch { /* .env.local não encontrado */ }
}

loadEnv()

// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

const DIFF  = '\x1b[33m≠\x1b[0m'  // amarelo — campos que diferem
const SAME  = '\x1b[90m=\x1b[0m'  // cinza   — campos iguais
const SEP   = '\x1b[90m' + '─'.repeat(80) + '\x1b[0m'
const THIN  = '\x1b[90m' + '·'.repeat(80) + '\x1b[0m'

const C_BROKEN  = '\x1b[31m'  // vermelho — usuário com falha
const C_OK      = '\x1b[32m'  // verde    — usuário funcional
const C_DIFF    = '\x1b[33m'  // amarelo  — valor que difere
const C_RESET   = '\x1b[0m'
const C_BOLD    = '\x1b[1m'
const C_DIM     = '\x1b[2m'

function fmt(value: unknown): string {
  if (value === null || value === undefined) return C_DIM + '(null)' + C_RESET
  if (typeof value === 'object') return JSON.stringify(value, null, 0)
  return String(value)
}

function printRow(
  fieldName: string,
  valBroken: unknown,
  valOk: unknown,
  isPassword = false
) {
  const fmtBroken = isPassword
    ? (valBroken ? C_OK + '[PREENCHIDO]' + C_RESET : C_BROKEN + '[VAZIO]' + C_RESET)
    : fmt(valBroken)
  const fmtOk = isPassword
    ? (valOk ? C_OK + '[PREENCHIDO]' + C_RESET : C_BROKEN + '[VAZIO]' + C_RESET)
    : fmt(valOk)

  const rawBroken = isPassword ? String(!!valBroken) : JSON.stringify(valBroken)
  const rawOk     = isPassword ? String(!!valOk)     : JSON.stringify(valOk)
  const differ    = rawBroken !== rawOk

  const icon   = differ ? DIFF : SAME
  const label  = fieldName.padEnd(28)

  if (differ) {
    console.log(`  ${icon} ${C_BOLD}${label}${C_RESET}`)
    console.log(`       ${C_BROKEN}BROKEN${C_RESET} : ${C_DIFF}${fmtBroken}${C_RESET}`)
    console.log(`       ${C_OK}OK    ${C_RESET} : ${fmtOk}`)
  } else {
    console.log(`  ${icon} ${label}  ${C_DIM}${fmtBroken}${C_RESET}`)
  }
}

function section(title: string) {
  console.log(`\n${THIN}`)
  console.log(`  ${C_BOLD}${title}${C_RESET}`)
  console.log(THIN)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('\n' + SEP)
  console.log(`${C_BOLD}  AutoCRM — Comparação Detalhada de Usuários Auth${C_RESET}`)
  console.log(`  ${new Date().toLocaleString('pt-BR')}`)
  console.log(SEP)

  const url        = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    console.error('\n  NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes.\n')
    process.exit(1)
  }

  console.log(`\n  Projeto  : ${url}`)
  console.log(`  ${C_BROKEN}BROKEN${C_RESET}   : gerente@revenda-demo.com.br`)
  console.log(`  ${C_OK}OK${C_RESET}       : teste@teste.com\n`)

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // Buscar todos os usuários para localizar os dois alvos
  const { data: listData, error: listError } = await admin.auth.admin.listUsers({ perPage: 1000 })

  if (listError || !listData) {
    console.error(`  Erro ao listar usuários: ${listError?.message}\n`)
    process.exit(1)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type RawUser = Record<string, any>

  const broken = listData.users.find((u) => u.email === 'gerente@revenda-demo.com.br') as RawUser | undefined
  const ok     = listData.users.find((u) => u.email === 'teste@teste.com')             as RawUser | undefined

  if (!broken) {
    console.error('  gerente@revenda-demo.com.br NÃO encontrado em auth.users\n')
    process.exit(1)
  }
  if (!ok) {
    console.error('  teste@teste.com NÃO encontrado em auth.users\n')
    process.exit(1)
  }

  // ---------------------------------------------------------------------------
  // BLOCO 1: auth.users — campos escalares
  // ---------------------------------------------------------------------------
  section('auth.users — campos principais')

  printRow('id',                    broken.id,                    ok.id)
  printRow('aud',                   broken.aud,                   ok.aud)
  printRow('role',                  broken.role,                  ok.role)
  printRow('email',                 broken.email,                 ok.email)
  printRow('instance_id',           broken.instance_id,           ok.instance_id)
  printRow('email_confirmed_at',    broken.email_confirmed_at,    ok.email_confirmed_at)
  printRow('phone',                 broken.phone,                 ok.phone)
  printRow('phone_confirmed_at',    broken.phone_confirmed_at,    ok.phone_confirmed_at)
  printRow('confirmed_at',          broken.confirmed_at,          ok.confirmed_at)
  printRow('last_sign_in_at',       broken.last_sign_in_at,       ok.last_sign_in_at)
  printRow('banned_until',          broken.banned_until,          ok.banned_until)
  printRow('deleted_at',            broken.deleted_at,            ok.deleted_at)
  printRow('is_anonymous',          broken.is_anonymous,          ok.is_anonymous)
  printRow('created_at',            broken.created_at,            ok.created_at)
  printRow('updated_at',            broken.updated_at,            ok.updated_at)
  printRow('encrypted_password',    broken.encrypted_password,    ok.encrypted_password, true)

  // ---------------------------------------------------------------------------
  // BLOCO 2: raw_app_meta_data (app_metadata na Admin API)
  // ---------------------------------------------------------------------------
  section('raw_app_meta_data  (app_metadata)')

  const bMeta: RawUser = broken.app_metadata ?? {}
  const oMeta: RawUser = ok.app_metadata     ?? {}
  const metaKeys = new Set([...Object.keys(bMeta), ...Object.keys(oMeta)])

  for (const key of metaKeys) {
    printRow(`  app_metadata.${key}`, bMeta[key], oMeta[key])
  }

  // Objeto completo para garantir que nenhum campo oculto escape
  console.log(`\n  ${C_DIM}[raw completo — BROKEN]${C_RESET}  ${JSON.stringify(broken.app_metadata)}`)
  console.log(`  ${C_DIM}[raw completo — OK]    ${C_RESET}  ${JSON.stringify(ok.app_metadata)}`)

  // ---------------------------------------------------------------------------
  // BLOCO 3: raw_user_meta_data (user_metadata na Admin API)
  // ---------------------------------------------------------------------------
  section('raw_user_meta_data  (user_metadata)')

  const bUMeta: RawUser = broken.user_metadata ?? {}
  const oUMeta: RawUser = ok.user_metadata     ?? {}
  const uMetaKeys = new Set([...Object.keys(bUMeta), ...Object.keys(oUMeta)])

  for (const key of uMetaKeys) {
    printRow(`  user_metadata.${key}`, bUMeta[key], oUMeta[key])
  }

  console.log(`\n  ${C_DIM}[raw completo — BROKEN]${C_RESET}  ${JSON.stringify(broken.user_metadata)}`)
  console.log(`  ${C_DIM}[raw completo — OK]    ${C_RESET}  ${JSON.stringify(ok.user_metadata)}`)

  // ---------------------------------------------------------------------------
  // BLOCO 4: auth.identities
  // ---------------------------------------------------------------------------
  section('auth.identities')

  const bIdentities: RawUser[] = broken.identities ?? []
  const oIdentities: RawUser[] = ok.identities     ?? []

  console.log(`  BROKEN  — ${bIdentities.length} identit(ies)`)
  console.log(`  OK      — ${oIdentities.length} identit(ies)`)

  if (bIdentities.length === 0) {
    console.log(`\n  ${C_BROKEN}[BROKEN] NENHUMA IDENTITY — causa direta do invalid_credentials${C_RESET}`)
  }

  // Imprimir todas as identities do BROKEN
  if (bIdentities.length > 0) {
    console.log(`\n  ${C_BROKEN}--- Identities de BROKEN ---${C_RESET}`)
    for (const [idx, identity] of bIdentities.entries()) {
      console.log(`\n  Identity #${idx + 1}`)
      const identityKeys = Object.keys(identity).filter((k) => k !== 'identity_data')
      for (const key of identityKeys) {
        const val = key === 'identity_data' ? '[ver abaixo]' : identity[key]
        console.log(`    ${key.padEnd(22)} : ${fmt(val)}`)
      }
      // identity_data separado
      console.log(`    identity_data          : ${JSON.stringify(identity.identity_data)}`)
    }
  }

  // Imprimir todas as identities do OK
  console.log(`\n  ${C_OK}--- Identities de OK ---${C_RESET}`)
  for (const [idx, identity] of oIdentities.entries()) {
    console.log(`\n  Identity #${idx + 1}`)
    const identityKeys = Object.keys(identity).filter((k) => k !== 'identity_data')
    for (const key of identityKeys) {
      const val = key === 'identity_data' ? '[ver abaixo]' : identity[key]
      console.log(`    ${key.padEnd(22)} : ${fmt(val)}`)
    }
    console.log(`    identity_data          : ${JSON.stringify(identity.identity_data)}`)
  }

  // Comparação campo a campo dentro da identity 'email' de cada um
  section('auth.identities — comparação da identity email')

  const bEmailId = bIdentities.find((i) => i.provider === 'email')
  const oEmailId = oIdentities.find((i) => i.provider === 'email')

  if (!bEmailId && !oEmailId) {
    console.log('  Nenhum dos dois tem identity email.')
  } else if (!bEmailId) {
    console.log(`  ${C_BROKEN}BROKEN não tem identity email${C_RESET} — OK tem.`)
  } else if (!oEmailId) {
    console.log(`  ${C_OK}OK não tem identity email${C_RESET} — BROKEN tem.`)
  } else {
    const allIdKeys = new Set([...Object.keys(bEmailId), ...Object.keys(oEmailId)])
    for (const key of allIdKeys) {
      if (key === 'identity_data') {
        // Expandir os sub-campos de identity_data
        const bData: RawUser = bEmailId.identity_data ?? {}
        const oData: RawUser = oEmailId.identity_data ?? {}
        const dataKeys = new Set([...Object.keys(bData), ...Object.keys(oData)])
        for (const dk of dataKeys) {
          printRow(`identity_data.${dk}`, bData[dk], oData[dk])
        }
      } else {
        printRow(`identity.${key}`, bEmailId[key], oEmailId[key])
      }
    }
  }

  // ---------------------------------------------------------------------------
  // BLOCO 5: dump completo dos objetos brutos (JSON)
  // ---------------------------------------------------------------------------
  section('Dump JSON bruto — BROKEN  (gerente@revenda-demo.com.br)')
  const brokenSafe = { ...broken }
  if (brokenSafe.encrypted_password) brokenSafe.encrypted_password = '[HASH OCULTADO]'
  console.log(JSON.stringify(brokenSafe, null, 2)
    .split('\n')
    .map((l) => '  ' + l)
    .join('\n'))

  section('Dump JSON bruto — OK  (teste@teste.com)')
  const okSafe = { ...ok }
  if (okSafe.encrypted_password) okSafe.encrypted_password = '[HASH OCULTADO]'
  console.log(JSON.stringify(okSafe, null, 2)
    .split('\n')
    .map((l) => '  ' + l)
    .join('\n'))

  console.log('\n' + SEP)
  console.log(`${C_BOLD}  FIM DO DIAGNÓSTICO${C_RESET}`)
  console.log(`  Campos marcados com ${DIFF} diferem entre os dois usuários.`)
  console.log(SEP + '\n')
}

main().catch((err) => {
  console.error('\x1b[31mErro fatal:\x1b[0m', err)
  process.exit(1)
})
