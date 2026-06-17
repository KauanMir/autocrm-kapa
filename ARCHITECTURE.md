# ARCHITECTURE — AutoCRM Frontend
**Versão:** 1.2.0  
**Data:** 2026-06-01  
**Stack:** Next.js 15 · TypeScript · Tailwind CSS v4 · Shadcn UI · Supabase

---

## Estrutura de Pastas

```
src/
├── app/                         # Next.js App Router
│   ├── layout.tsx               # Root layout (ThemeProvider + ToastProvider)
│   ├── page.tsx                 # Redireciona para /dashboard
│   ├── globals.css              # Tailwind v4 + CSS variables (tema)
│   ├── error.tsx                # Error boundary global
│   ├── not-found.tsx            # Página 404
│   │
│   ├── (auth)/                  # Route group — sem sidebar, fundo cinza
│   │   ├── layout.tsx           # Layout centralizado
│   │   ├── login/page.tsx       # Tela de login
│   │   ├── reset-password/page.tsx
│   │   └── update-password/page.tsx
│   │
│   ├── (app)/                   # Route group — requer autenticação + sidebar
│   │   ├── layout.tsx           # Carrega sessão + empresa server-side, monta AuthProvider
│   │   ├── dashboard/page.tsx
│   │   ├── leads/page.tsx       # Placeholder (Sprint 03)
│   │   ├── unauthorized/page.tsx
│   │   └── settings/
│   │       ├── page.tsx         # Redireciona para /settings/company
│   │       └── company/page.tsx # Placeholder (Sprint 10)
│   │
│   └── auth/callback/route.ts   # Supabase OAuth + recovery callback
│
├── actions/                     # Server Actions (mutações)
│   └── auth.ts                  # signIn, signOut, resetPassword, updatePassword
│
├── components/
│   ├── ui/                      # Shadcn UI (não editar diretamente)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── skeleton.tsx
│   │   ├── separator.tsx
│   │   ├── sheet.tsx
│   │   ├── dropdown-menu.tsx
│   │   └── tooltip.tsx
│   │
│   ├── layout/                  # Componentes estruturais do app
│   │   ├── sidebar.tsx          # Navegação lateral (desktop)
│   │   ├── header.tsx           # Barra superior
│   │   ├── mobile-nav.tsx       # Drawer de navegação (mobile)
│   │   └── user-menu.tsx        # Avatar + dropdown de conta
│   │
│   ├── auth/                    # Componentes de autenticação
│   │   ├── login-form.tsx
│   │   └── reset-password-form.tsx
│   │
│   └── shared/                  # Reutilizáveis entre módulos
│       ├── empty-state.tsx
│       ├── loading-spinner.tsx
│       └── error-boundary.tsx
│
├── contexts/
│   └── auth-context.tsx         # Contexto React para auth state
│
├── providers/
│   ├── auth-provider.tsx        # Hydration da sessão + listener onAuthStateChange
│   ├── theme-provider.tsx       # next-themes wrapper
│   └── toast-provider.tsx       # Sonner configurado com tema
│
├── hooks/
│   ├── use-auth.ts              # Acessa AuthContext
│   ├── use-permission.ts        # Verifica permissões e roles
│   ├── use-company.ts           # Acessa dados da empresa atual
│   └── use-debounce.ts          # Debounce para inputs de busca
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts            # Browser client (Client Components)
│   │   ├── server.ts            # Server client (Server Components + Actions)
│   │   └── middleware.ts        # Middleware client (Edge Runtime)
│   ├── utils.ts                 # cn(), formatters, getInitials, slugify
│   └── validations/
│       └── auth.ts              # Schemas Zod para login/reset/update
│
├── constants/
│   ├── roles.ts                 # ROLE_PERMISSIONS, helpers isAdmin(), hasRole(), etc.
│   ├── routes.ts                # ROUTES, PUBLIC_ROUTES, ROUTE_ROLES
│   └── nav.ts                   # NAV_GROUPS, getNavForRole()
│
├── types/
│   ├── index.ts                 # UserRole, Permission, AppSession, Company, etc.
│   └── database.types.ts        # Mirror do schema PostgreSQL (futuro: gerado via CLI)
│
└── middleware.ts                # Next.js middleware: auth check + role guard
```

---

## Auth Flow

```
Usuário → /login
  ↓
LoginForm (Client Component)
  ↓
signIn() Server Action
  ↓
supabase.auth.signInWithPassword()
  ↓ sucesso
Session cookie setado (HttpOnly, Secure)
  ↓
redirect('/dashboard')
  ↓
(app)/layout.tsx — Server Component
  ↓
supabase.auth.getUser() — verifica JWT
  ↓
buildSession() → AppSession
  ↓
AuthProvider (Client Component) recebe initialSession
  ↓
Monta layout com Sidebar + Header
  ↓
Página renderizada com sessão disponível via useAuth()
```

**Renovação automática:** O middleware (`src/middleware.ts`) chama `updateSession()` em cada requisição. O `@supabase/ssr` renova automaticamente o access token quando expirado usando o refresh token nos cookies.

---

## Permission Flow

```
Rota protegida acessada
  ↓
middleware.ts
  ├── usuário não autenticado → redirect /login
  ├── usuário inativo → redirect /login?error=account_disabled
  └── role sem permissão para a rota → redirect /unauthorized
  ↓
(app)/layout.tsx carrega sessão
  ↓
AuthProvider expõe session.role para todos os componentes filhos
  ↓
Componente usa usePermission()
  └── can('leads:write') → boolean
  └── isAdmin() → boolean
  └── hasRole('admin') → boolean
```

**Três camadas de proteção:**
1. **Middleware** — redireciona por rota antes do render
2. **Layout** — verifica sessão server-side antes de qualquer renderização
3. **RLS** — banco de dados rejeita queries sem permissão

---

## Multiempresa

- `company_id` vem do JWT `app_metadata.company_id`
- `(app)/layout.tsx` o extrai sem query adicional ao banco
- `companies` é consultada UMA VEZ no layout e repassada ao `AuthProvider`
- `useCompany()` expõe `companyId`, `companyName`, `settings`, etc. para todos os Client Components
- Toda Server Action inclui explicitamente `company_id` em queries (camada de aplicação)
- RLS no banco garante que queries sem `company_id` retornem vazias (camada de banco)

---

## Theme System

- `next-themes` com `attribute="class"` — adiciona/remove classe `.dark` no `<html>`
- CSS variables em `:root` e `.dark` definem os tokens de cor
- `@custom-variant dark (&:is(.dark *))` no Tailwind v4 habilita o prefixo `dark:`
- Preferência persiste em `localStorage` automaticamente pelo next-themes
- `ToastProvider` usa `useTheme()` para sincronizar o Sonner

---

## Convenções

| Tipo | Convenção | Exemplo |
|---|---|---|
| Componente | PascalCase | `LoginForm.tsx` |
| Hook | camelCase com `use` | `use-auth.ts` |
| Action | camelCase verbo+substantivo | `signIn`, `createLead` |
| Constante | UPPER_SNAKE_CASE | `ROUTES`, `ROLE_LABELS` |
| Path alias | `@/` para `src/` | `@/lib/utils` |

---

## Como adicionar um módulo novo

1. Criar página em `src/app/(app)/[modulo]/page.tsx`
2. Adicionar rota em `src/constants/routes.ts`
3. Adicionar item de nav em `src/constants/nav.ts` com roles permitidos
4. Se tiver restrição de role, adicionar em `ROUTE_ROLES` em `routes.ts`
5. Criar Server Actions em `src/actions/[modulo].ts`
6. Criar queries em `src/queries/[modulo].ts` (para Server Components)
7. Criar componentes em `src/components/[modulo]/`

---

---

## Módulo Leads (Sprint 03)

```
/leads                    → Lista com filtros, busca, paginação
/leads/new               → Formulário de criação
/leads/[id]              → Detalhe completo (tabs: dados, timeline, placeholders)
/leads/[id]/edit         → Formulário de edição
```

**Fluxo de dados:**
```
Page (Server) → busca leads filtrados → LeadTable/LeadCard (render)
                                      → LeadFilters (Client, URL params)
                                      → Pagination (Client, URL params)

Mutations via Server Actions (src/actions/leads.ts):
  createLead → valida (Zod) → detecta duplicata → insert → revalidate
  updateLead → valida → normaliza phones → recalcula quality_score → update
  assignLead → update assigned_to → insert lead_activity(type=assigned)
  addLeadNote → insert lead_activity(type=note_added) → update last_activity_at
  loseLead   → update status=perdido + lost_reason → insert lead_activity
  deleteLead → soft delete (deleted_at = now()) — admin only
```

---

## Módulo Pipeline (Sprint 04)

```
/pipeline    → Kanban board com drag-and-drop
```

**Fluxo do Pipeline:**
```
Page (Server)
  ├── getPipelineBoardData() → stages + leads agrupados por stage + métricas
  ├── getCompanySellers()    → lista de vendedores para filtros/atribuição
  └── PipelineBoard (Client) → gerencia estado DnD + Quick View

PipelineBoard (Client, DndContext)
  ├── PipelineMetrics  → contadores por etapa (atualizado otimisticamente)
  ├── PipelineFilters  → filtros URL-based (q, assigned_to, origin, urgency)
  ├── PipelineColumn[] → coluna por etapa (useDroppable)
  │   └── PipelineCard[]  → card por lead (useDraggable, click → Quick View)
  ├── DragOverlay      → ghost card durante drag
  └── LeadQuickView    → Sheet lateral (dados + timeline recente + ações)
```

**Fluxo de movimentação:**
```
Usuário arrasta card para nova coluna
  ↓
handleDragEnd() — PipelineBoard
  ↓
Atualização otimista do estado local (leadsByStage)
  ↓
moveLeadToStage() Server Action
  ↓
UPDATE leads SET current_stage_id = newStageId, last_activity_at = now()
  ├── Se is_won = true  → status = 'convertido', converted_at = now()
  └── Se is_lost = true → status = 'perdido', lost_at = now()
  ↓
INSERT lead_activities (type = 'stage_changed', metadata = {from, to})
  ↓
revalidatePath('/pipeline') + revalidatePath('/leads/[id]')
  ↓
Se erro → reverte atualização otimista + toast.error()
  Se sucesso → toast.success()
```

**Auditoria automática:**
- Toda movimentação gera registro em `lead_activities`
- `leads.last_activity_at` e `last_activity_type = 'stage_changed'` atualizados
- Triggers do banco (triggers.sql) registram em `audit_logs`

**Segurança:**
- `company_id` extraído do JWT (nunca do cliente)
- RLS garante que só leads da empresa são acessíveis
- Verificação dupla: application layer + database layer

**Performance:**
- Limite de 500 leads por carregamento (`LEADS_PER_BOARD_LIMIT`)
- Atualização otimista evita re-render completo após cada DnD
- `useMemo` para métricas derivadas do estado local
- `useCallback` nos handlers DnD para estabilidade de referências

---

*Documento atualizado em 2026-06-01 (Sprints 03 + 04 concluídos).*
