# TECH BIBLE — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Desenvolvimento  
**Classificação:** Documento Técnico Confidencial

---

## SUMÁRIO

1. Visão Geral da Arquitetura
2. Stack Tecnológica Detalhada
3. Estrutura de Pastas
4. Convenções de Código
5. Estratégia Multiempresa
6. Banco de Dados
7. Row Level Security (RLS)
8. Autenticação e Autorização
9. Segurança
10. Auditoria
11. Storage
12. Deploy e Infraestrutura
13. Performance
14. Escalabilidade
15. Monitoramento e Observabilidade
16. Fluxo de Desenvolvimento

---

## 1. VISÃO GERAL DA ARQUITETURA

### 1.1 Arquitetura de Alto Nível

O AutoCRM adota uma arquitetura de três camadas clássica, modernizada com as práticas atuais de desenvolvimento SaaS:

```
┌─────────────────────────────────────────────────────────────┐
│                    CAMADA DE APRESENTAÇÃO                    │
│                                                             │
│   Browser/Mobile          Next.js 15 App Router             │
│   (React + TypeScript + Tailwind + Shadcn UI)               │
└─────────────────────────────┬───────────────────────────────┘
                              │ HTTPS / WebSocket
┌─────────────────────────────▼───────────────────────────────┐
│                    CAMADA DE APLICAÇÃO                       │
│                                                             │
│   Next.js API Routes        Supabase Edge Functions         │
│   Server Actions            Middleware de Autenticação      │
│   Server Components                                         │
└─────────────────────────────┬───────────────────────────────┘
                              │ Supabase Client
┌─────────────────────────────▼───────────────────────────────┐
│                    CAMADA DE DADOS                           │
│                                                             │
│   Supabase (Auth + Database + Storage + Realtime)           │
│   PostgreSQL + Row Level Security                           │
│   Supabase Storage (para logos e attachments)               │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Paradigma Arquitetural

**Server-First com Hidratação Inteligente:**  
O AutoCRM prioriza Server Components do Next.js 15 para todas as páginas que não precisam de interatividade imediata. Dados são buscados no servidor, eliminando waterfalls no cliente e melhorando o Time to First Byte (TTFB). Client Components são usados somente onde necessário: formulários interativos, drag-and-drop do pipeline, e componentes com estado local.

**Regra de Ouro do Client vs Server:**
- Render inicial de listas, tabelas, dashboards → **Server Component**
- Formulários, modais, drag-and-drop, filtros interativos → **Client Component**
- Ações de mutação (criar, atualizar, deletar) → **Server Actions**
- Operações em tempo real (notificações, atualizações de pipeline) → **Supabase Realtime + Client Component**

### 1.3 Padrão de Comunicação com o Supabase

```
Client Component
    └─► Server Action (validação, autorização, lógica de negócio)
              └─► Supabase Client (server-side, com service_role para operações críticas)
                        └─► PostgreSQL (com RLS)
                                  └─► Audit Log (trigger automático)
```

Para operações de leitura em Server Components:
```
Server Component
    └─► Supabase Client (server-side, com auth cookie)
              └─► PostgreSQL (RLS filtra automaticamente por company_id)
```

Para operações em tempo real:
```
Client Component
    └─► Supabase Realtime Client (anon key)
              └─► PostgreSQL LISTEN/NOTIFY (filtrado por RLS)
```

### 1.4 Estratégia de Cache

**Next.js Cache Layers:**

1. **Full Route Cache:** Apenas para páginas públicas (landing page, página de preços). Não usado para páginas do app autenticado.

2. **Data Cache:** `fetch()` com `cache: 'no-store'` para dados que mudam frequentemente (dashboard, pipeline). `revalidate: 60` para dados que mudam raramente (configurações de empresa, lista de usuários).

3. **Router Cache:** Mantido pelo Next.js automaticamente para navegação entre rotas já visitadas. Invalidado em Server Actions via `revalidatePath()`.

**Regra para invalidação de cache:**
Toda Server Action que muta dados deve chamar `revalidatePath()` para as rotas afetadas. Isso garante que o usuário sempre veja dados atualizados após uma ação.

---

## 2. STACK TECNOLÓGICA DETALHADA

### 2.1 Frontend

**Next.js 15 (App Router)**
- Versão: 15.x mais recente
- App Router como padrão (não Pages Router)
- Turbopack para desenvolvimento local (build mais rápido)
- Server Components como padrão, Client Components opt-in
- Server Actions para todas as mutações

**TypeScript**
- Versão: 5.x
- Modo strict habilitado (`"strict": true`)
- Path aliases configurados: `@/` aponta para `src/`
- Sem uso de `any` — toda exceção deve ter comentário justificando

**Tailwind CSS**
- Versão: 4.x
- Configuração de cores customizadas no `tailwind.config.ts`
- Sem CSS customizado adicional (usar apenas classes Tailwind)
- Plugin `@tailwindcss/forms` para estilização de formulários

**Shadcn UI**
- Componentes instalados individualmente (não toda a biblioteca)
- Customização via `className` e variantes, nunca editando o source do componente
- Componentes utilizados no MVP: Button, Input, Select, Dialog, Sheet, Table, Badge, Card, Tabs, DropdownMenu, Toast (Sonner), Command (para busca)

**Lucide React**
- Única biblioteca de ícones
- Import individual: `import { User } from 'lucide-react'` (não import de barril)

**Outras bibliotecas frontend confirmadas:**
- `@dnd-kit/core` + `@dnd-kit/sortable` — drag-and-drop do Pipeline
- `recharts` — gráficos do Dashboard e Relatórios
- `date-fns` — formatação de datas (locale pt-BR)
- `zod` — validação de schemas (frontend e backend)
- `react-hook-form` — gestão de formulários
- `@hookform/resolvers` — integração Zod + React Hook Form
- `sonner` — toast notifications

### 2.2 Backend

**Supabase**
- Versão: Supabase JS v2.x
- Auth: Supabase Auth (JWT-based, com refresh tokens)
- Database: PostgreSQL 15+
- Storage: Supabase Storage (S3-compatible)
- Realtime: Supabase Realtime (PostgreSQL CDC)
- Edge Functions: Deno-based (para webhooks futuros e jobs)

**Chaves do Supabase:**
- `NEXT_PUBLIC_SUPABASE_URL`: URL pública — usada no cliente
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Chave anônima — usada no cliente (com RLS)
- `SUPABASE_SERVICE_ROLE_KEY`: Chave de serviço — NUNCA exposta ao cliente, apenas em Server Actions e API Routes

### 2.3 Deploy

**Vercel**
- Deploy automático via push para branch `main` (produção) e `staging` (preview)
- Edge Middleware: verificação de autenticação e redirecionamentos
- Environment Variables: configuradas no painel Vercel por ambiente
- Analytics: Vercel Web Analytics habilitado
- Speed Insights: habilitado para monitoramento de Core Web Vitals

---

## 3. ESTRUTURA DE PASTAS

```
autocrm/
├── .env.local                    # Variáveis de ambiente locais (não commitado)
├── .env.example                  # Template de variáveis (commitado)
├── .eslintrc.json                # Configuração ESLint
├── .gitignore
├── next.config.ts                # Configuração Next.js
├── tailwind.config.ts            # Configuração Tailwind CSS
├── tsconfig.json                 # Configuração TypeScript
├── package.json
│
├── public/                       # Arquivos estáticos públicos
│   ├── favicon.ico
│   └── images/
│
└── src/
    ├── app/                      # Next.js App Router
    │   ├── layout.tsx            # Root layout (providers globais)
    │   ├── page.tsx              # Landing page (redireciona para /login ou /dashboard)
    │   ├── globals.css           # CSS global (apenas reset e variáveis CSS)
    │   │
    │   ├── (auth)/               # Route group: páginas sem sidebar
    │   │   ├── login/
    │   │   │   └── page.tsx
    │   │   └── reset-password/
    │   │       └── page.tsx
    │   │
    │   ├── (app)/                # Route group: páginas protegidas com sidebar
    │   │   ├── layout.tsx        # Layout com sidebar e header
    │   │   ├── dashboard/
    │   │   │   └── page.tsx
    │   │   ├── leads/
    │   │   │   ├── page.tsx      # Lista de leads
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Detalhe do lead
    │   │   ├── pipeline/
    │   │   │   └── page.tsx
    │   │   ├── tasks/
    │   │   │   └── page.tsx
    │   │   ├── visits/
    │   │   │   └── page.tsx
    │   │   ├── negotiations/
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/
    │   │   │       └── page.tsx
    │   │   ├── sales/
    │   │   │   └── page.tsx
    │   │   ├── reports/
    │   │   │   └── page.tsx
    │   │   └── settings/
    │   │       ├── page.tsx      # Redireciona para /settings/company
    │   │       ├── company/
    │   │       │   └── page.tsx
    │   │       ├── users/
    │   │       │   └── page.tsx
    │   │       ├── pipeline/
    │   │       │   └── page.tsx
    │   │       └── notifications/
    │   │           └── page.tsx
    │   │
    │   └── api/                  # API Routes (para webhooks e integrações futuras)
    │       └── webhooks/
    │           └── route.ts
    │
    ├── components/               # Componentes React
    │   ├── ui/                   # Componentes Shadcn UI (auto-gerados, não editar)
    │   │   ├── button.tsx
    │   │   ├── input.tsx
    │   │   └── ...
    │   │
    │   ├── layout/               # Componentes de layout
    │   │   ├── Sidebar.tsx
    │   │   ├── Header.tsx
    │   │   ├── MobileNav.tsx
    │   │   └── PageHeader.tsx
    │   │
    │   ├── dashboard/            # Componentes do Dashboard
    │   │   ├── KpiCard.tsx
    │   │   ├── FunnelChart.tsx
    │   │   ├── SellerRankingTable.tsx
    │   │   └── TodayAgenda.tsx
    │   │
    │   ├── leads/                # Componentes de Leads
    │   │   ├── LeadTable.tsx
    │   │   ├── LeadCard.tsx       # Versão mobile
    │   │   ├── LeadStatusBadge.tsx
    │   │   ├── LeadForm.tsx       # Modal de criação/edição
    │   │   ├── LeadTimeline.tsx
    │   │   └── LeadFilters.tsx
    │   │
    │   ├── pipeline/
    │   │   ├── PipelineBoard.tsx  # Kanban container
    │   │   ├── PipelineColumn.tsx # Coluna do kanban
    │   │   └── PipelineCard.tsx   # Card do lead no kanban
    │   │
    │   ├── tasks/
    │   │   ├── TaskList.tsx
    │   │   ├── TaskItem.tsx
    │   │   └── TaskForm.tsx
    │   │
    │   ├── visits/
    │   │   ├── VisitList.tsx
    │   │   ├── VisitCalendar.tsx
    │   │   ├── VisitForm.tsx
    │   │   └── VisitResultForm.tsx
    │   │
    │   ├── negotiations/
    │   │   ├── NegotiationList.tsx
    │   │   ├── NegotiationDetail.tsx
    │   │   ├── NegotiationForm.tsx
    │   │   └── ProposalHistory.tsx
    │   │
    │   ├── sales/
    │   │   ├── SaleList.tsx
    │   │   └── SaleDetail.tsx
    │   │
    │   ├── reports/
    │   │   ├── PerformanceReport.tsx
    │   │   ├── LeadsReport.tsx
    │   │   ├── ConversionChart.tsx
    │   │   └── LossReasonsChart.tsx
    │   │
    │   ├── settings/
    │   │   ├── CompanyForm.tsx
    │   │   ├── UserManagement.tsx
    │   │   ├── PipelineSettings.tsx
    │   │   └── NotificationSettings.tsx
    │   │
    │   └── shared/               # Componentes compartilhados (não específicos de módulo)
    │       ├── EmptyState.tsx
    │       ├── LoadingSpinner.tsx
    │       ├── ConfirmDialog.tsx
    │       ├── DataTable.tsx
    │       ├── SearchInput.tsx
    │       ├── StatusBadge.tsx
    │       ├── UserAvatar.tsx
    │       └── DateDisplay.tsx
    │
    ├── lib/                      # Utilitários e helpers
    │   ├── supabase/
    │   │   ├── client.ts         # Supabase client para Client Components
    │   │   ├── server.ts         # Supabase client para Server Components
    │   │   └── middleware.ts     # Supabase client para Middleware
    │   ├── utils.ts              # Utilitários gerais (cn(), formatters)
    │   ├── validations/          # Schemas Zod
    │   │   ├── lead.ts
    │   │   ├── visit.ts
    │   │   ├── negotiation.ts
    │   │   ├── task.ts
    │   │   └── sale.ts
    │   └── constants/            # Constantes do domínio
    │       ├── lead-status.ts
    │       ├── pipeline-stages.ts
    │       └── roles.ts
    │
    ├── actions/                  # Server Actions
    │   ├── auth.ts
    │   ├── leads.ts
    │   ├── pipeline.ts
    │   ├── tasks.ts
    │   ├── visits.ts
    │   ├── negotiations.ts
    │   ├── sales.ts
    │   ├── users.ts
    │   └── settings.ts
    │
    ├── queries/                  # Funções de busca de dados (para Server Components)
    │   ├── leads.ts
    │   ├── dashboard.ts
    │   ├── pipeline.ts
    │   ├── tasks.ts
    │   ├── visits.ts
    │   ├── negotiations.ts
    │   ├── sales.ts
    │   └── reports.ts
    │
    ├── types/                    # TypeScript types e interfaces
    │   ├── database.types.ts     # Gerado pelo Supabase CLI (não editar manualmente)
    │   ├── app.types.ts          # Types da aplicação
    │   └── supabase.ts           # Types auxiliares do Supabase
    │
    ├── hooks/                    # Custom React Hooks (somente Client)
    │   ├── useCurrentUser.ts
    │   ├── useCompany.ts
    │   ├── useRealtime.ts
    │   └── useDebounce.ts
    │
    └── middleware.ts             # Next.js Middleware (proteção de rotas)
```

---

## 4. CONVENÇÕES DE CÓDIGO

### 4.1 Nomenclatura

**Arquivos e Pastas:**
- Componentes React: `PascalCase.tsx` (ex: `LeadTable.tsx`)
- Utilitários, actions, queries, hooks: `camelCase.ts` (ex: `createLead.ts`)
- Pastas: `kebab-case` (ex: `lead-detail/`)
- Constantes: `UPPER_SNAKE_CASE` para valores, `camelCase` para objetos

**Variáveis e Funções:**
- Variáveis: `camelCase`
- Funções de componente: `PascalCase`
- Hooks: `useNomeDoHook`
- Server Actions: verbo + substantivo (`createLead`, `updateLeadStatus`, `deleteTask`)
- Queries: `get` + substantivo (`getLeads`, `getDashboardMetrics`)

**Tipos e Interfaces:**
- Types: `PascalCase` com sufixo descritivo (`LeadRow`, `CreateLeadInput`, `LeadStatus`)
- Enums: `PascalCase` com valores `UPPER_SNAKE_CASE`

### 4.2 Estrutura de Componente

Ordem padrão dentro de um arquivo de componente:

```typescript
// 1. Imports externos
import { useState } from 'react'
import { Button } from '@/components/ui/button'

// 2. Imports internos
import { createLead } from '@/actions/leads'
import type { CreateLeadInput } from '@/types/app.types'

// 3. Types locais (somente se não reutilizados)
type Props = {
  companyId: string
  onSuccess: () => void
}

// 4. Componente
export function LeadForm({ companyId, onSuccess }: Props) {
  // 4.1 Hooks (ordem: estado, refs, context, custom hooks, effects)
  const [isLoading, setIsLoading] = useState(false)
  
  // 4.2 Handlers
  async function handleSubmit(data: CreateLeadInput) { ... }
  
  // 4.3 Render
  return ( ... )
}
```

### 4.3 Server Actions

Toda Server Action deve seguir o padrão:

```typescript
'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { CreateLeadSchema } from '@/lib/validations/lead'

export async function createLead(input: z.infer<typeof CreateLeadSchema>) {
  // 1. Validar input
  const validated = CreateLeadSchema.safeParse(input)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten() }
  }

  // 2. Obter cliente Supabase autenticado
  const supabase = await createServerClient()
  
  // 3. Verificar autenticação
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // 4. Verificar autorização (perfil + company)
  // (RLS também protege, mas verificação explícita é mais clara)
  
  // 5. Executar operação
  const { data, error } = await supabase
    .from('leads')
    .insert({ ...validated.data, company_id: user.app_metadata.company_id })
    .select()
    .single()

  if (error) return { error: 'Erro ao criar lead' }

  // 6. Invalidar cache
  revalidatePath('/leads')
  revalidatePath('/pipeline')
  revalidatePath('/dashboard')

  return { data }
}
```

### 4.4 Tratamento de Erros

**Nunca** expor mensagens de erro técnicas do Supabase/PostgreSQL para o usuário. Sempre mapear para mensagens amigáveis em português.

```typescript
// ERRADO
return { error: error.message } // pode expor "duplicate key value violates unique constraint"

// CORRETO
const userMessage = mapSupabaseError(error.code) // "Este telefone já está cadastrado"
return { error: userMessage }
```

**Mapeamento de códigos de erro PostgreSQL:**
- `23505` (unique violation): "Este registro já existe"
- `23503` (foreign key violation): "Referência inválida"
- `42501` (RLS violation): "Você não tem permissão para esta ação"
- Outros: "Ocorreu um erro inesperado. Tente novamente."

### 4.5 Importações

- Usar path aliases `@/` em todas as importações internas (nunca `../../`)
- Imports de terceiros antes de imports internos (separados por linha em branco)
- Import de tipos com `import type` quando possível (melhor tree-shaking)

---

## 5. ESTRATÉGIA MULTIEMPRESA

### 5.1 Modelo de Isolamento

O AutoCRM utiliza o modelo **Shared Database, Shared Schema** com isolamento por `company_id`. Este modelo foi escolhido por:

- Simplicidade operacional (um banco, um schema)
- Custo menor (sem overhead de databases separados)
- Facilidade de manutenção e migrations
- Viabilidade para escala inicial até ~10.000 empresas

O isolamento é garantido em **três camadas**:

**Camada 1 — Aplicação:** Toda query explicitamente inclui `.eq('company_id', companyId)`. Nenhuma query acessa dados sem esse filtro.

**Camada 2 — Row Level Security:** Políticas PostgreSQL garantem que mesmo se houver bug na aplicação, o banco recusará acesso a dados de outra empresa.

**Camada 3 — Auditoria:** Toda tentativa de acesso cross-tenant é logada com nível WARNING.

### 5.2 Estrutura de company_id

O `company_id` é um UUID gerado pelo Supabase. Está presente em todas as tabelas principais como foreign key obrigatória com índice.

```
companies (id: uuid PK)
    │
    ├── users (company_id FK)
    ├── leads (company_id FK)
    ├── pipeline_stages (company_id FK)
    ├── tasks (company_id FK)
    ├── visits (company_id FK)
    ├── negotiations (company_id FK)
    ├── sales (company_id FK)
    └── audit_logs (company_id FK)
```

### 5.3 Propagação do company_id

O `company_id` do usuário autenticado é armazenado no JWT como `app_metadata.company_id`. Isso permite que:

1. Server Actions o obtenham diretamente do token sem query adicional
2. RLS o utilize via `auth.jwt()->>'app_metadata'->>'company_id'`
3. Não seja necessário consultar a tabela de usuários para cada operação

**Atualização do app_metadata:** Quando um ADMIN atribui um usuário a uma empresa, o `app_metadata.company_id` é atualizado via Supabase Admin API (service_role). Isso requer que o usuário faça um novo login para obter o token atualizado, ou que o token seja revogado e renovado.

### 5.4 SUPER_ADMIN sem company_id

O perfil SUPER_ADMIN não tem `company_id` no JWT. Suas políticas RLS são separadas e permitem acesso a qualquer empresa quando necessário para suporte. O SUPER_ADMIN acessa dados de empresa específica via painel administrativo que inclui explicitamente o `company_id` nas queries.

### 5.5 Usuário em Múltiplas Empresas

Um usuário pode ser ADMIN em múltiplas empresas (ex: rede de concessionárias). Neste caso:
- O JWT contém um array de `company_ids` no `app_metadata`
- Ao fazer login, o usuário é redirecionado para seleção de empresa
- A empresa selecionada é armazenada em cookie de sessão (`selected_company_id`)
- Todas as queries usam o `selected_company_id` da sessão

---

## 6. BANCO DE DADOS

### 6.1 Princípios de Modelagem

**UUIDs como Primary Keys:** Todas as tabelas usam `uuid` gerado pelo PostgreSQL (`gen_random_uuid()`) como PK. Isso permite geração de IDs no cliente, simplifica merges e evita enumeration attacks.

**Timestamps em UTC:** Todos os campos de timestamp são armazenados em UTC com `timestamptz`. A conversão para o fuso horário local é feita na camada de aplicação.

**Soft Delete:** Dados principais (leads, negociações, vendas) nunca são deletados fisicamente. Utilizam campo `deleted_at timestamptz` para soft delete. Dados auxiliares (tarefas concluídas, logs) podem ter TTL e serem deletados após período configurável.

**Normalização Pragmática:** O banco segue 3FN (Terceira Forma Normal) na maioria das tabelas, com exceções documentadas onde desnormalização melhora performance de queries críticas.

### 6.2 Extensões PostgreSQL Habilitadas

```sql
-- Geração de UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Funções de criptografia (para hashing seguro)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Full-text search em português
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE TEXT SEARCH CONFIGURATION portuguese_unaccent (COPY = portuguese);
ALTER TEXT SEARCH CONFIGURATION portuguese_unaccent
  ALTER MAPPING FOR hword, hword_part, word WITH unaccent, portuguese_stem;
```

### 6.3 Tipos Customizados (Enums)

```
lead_status: 'novo' | 'qualificado' | 'em_negociacao' | 'convertido' | 'perdido'
task_status: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada' | 'atrasada'
task_priority: 'alta' | 'media' | 'baixa'
visit_status: 'agendada' | 'confirmada' | 'realizada' | 'nao_compareceu' | 'cancelada' | 'reagendada'
negotiation_status: 'aberta' | 'aguardando_aprovacao' | 'aprovada' | 'recusada' | 'fechada' | 'perdida'
sale_status: 'pendente_entrega' | 'entregue' | 'cancelada'
user_role: 'super_admin' | 'admin' | 'sdr' | 'seller'
payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
loss_reason: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'outro'
audit_action: 'INSERT' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'ACCESS_DENIED'
```

### 6.4 Indexação

**Índices criados por padrão (além das PKs):**

- `leads`: `(company_id)`, `(company_id, status)`, `(company_id, assigned_to)`, `(company_id, created_at DESC)`, GIN index em `(name, phone, email)` para full-text search
- `tasks`: `(company_id, assigned_to)`, `(company_id, due_date)`, `(company_id, status, due_date)` para queries de "tarefas atrasadas"
- `visits`: `(company_id, seller_id, scheduled_at)`, `(company_id, status, scheduled_at)` para calendário
- `negotiations`: `(company_id, lead_id)`, `(company_id, seller_id, status)`
- `sales`: `(company_id, seller_id)`, `(company_id, closed_at DESC)` para relatórios
- `audit_logs`: `(company_id, created_at DESC)`, `(table_name, record_id)` para consulta de histórico

**Índice de busca de leads (full-text search):**
```
CREATE INDEX leads_search_idx ON leads 
USING GIN (to_tsvector('portuguese_unaccent', 
  coalesce(name, '') || ' ' || 
  coalesce(phone, '') || ' ' || 
  coalesce(email, '')
));
```

---

## 7. ROW LEVEL SECURITY (RLS)

### 7.1 Princípios

1. **RLS habilitada em todas as tabelas** sem exceção.
2. **Política de deny-all por padrão:** Sem política explícita, nenhum acesso é concedido.
3. **Políticas separadas por operação:** SELECT, INSERT, UPDATE, DELETE têm políticas independentes.
4. **Performance primeiro:** Políticas usam `auth.jwt()` (sem query ao banco) sempre que possível.

### 7.2 Política Base (Tenant Isolation)

Aplicada em todas as tabelas com `company_id`:

```sql
-- Política de SELECT: Usuário só vê dados da sua empresa
CREATE POLICY "tenant_isolation_select" ON leads
  FOR SELECT
  USING (
    company_id = (auth.jwt() -> 'app_metadata' ->> 'company_id')::uuid
    OR
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
  );
```

### 7.3 Políticas por Perfil

**Leads — Regras de acesso:**

```
SUPER_ADMIN: leitura total (qualquer company_id)
ADMIN:       CRUD total na sua empresa
SDR:         CREATE, READ todos da empresa, UPDATE apenas leads atribuídos a si
SELLER:      CREATE (novos leads para si), READ apenas leads atribuídos a si, UPDATE próprios leads
```

**Negociações — Regras de acesso:**

```
SUPER_ADMIN: leitura total
ADMIN:       CRUD total na sua empresa
SDR:         Sem acesso a negociações
SELLER:      CREATE e UPDATE apenas negociações próprias; READ apenas próprias
```

**Vendas — Regras de acesso:**

```
SUPER_ADMIN: leitura total
ADMIN:       READ total na empresa; UPDATE para confirmar entrega
SDR:         Sem acesso
SELLER:      CREATE (gerado ao fechar negociação), READ apenas próprias vendas
```

**Usuários — Regras de acesso:**

```
SUPER_ADMIN: CRUD total (todas as empresas)
ADMIN:       CRUD usuários da sua empresa apenas
SDR/SELLER:  READ apenas próprio perfil, UPDATE campos limitados (nome, foto)
```

**Audit Logs — Regras de acesso:**

```
SUPER_ADMIN: leitura total
ADMIN:       SELECT somente (não pode inserir, atualizar ou deletar)
SDR/SELLER:  Sem acesso direto
```

### 7.4 Helper Functions

Para evitar repetição nas políticas, criar funções helper:

```sql
-- Retorna o company_id do usuário autenticado
CREATE OR REPLACE FUNCTION auth_company_id() 
RETURNS uuid AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'company_id')::uuid;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Verifica se o usuário autenticado tem um determinado role
CREATE OR REPLACE FUNCTION auth_has_role(required_role text) 
RETURNS boolean AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'role') = required_role;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Verifica se é super_admin
CREATE OR REPLACE FUNCTION auth_is_super_admin() 
RETURNS boolean AS $$
  SELECT auth_has_role('super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

---

## 8. AUTENTICAÇÃO E AUTORIZAÇÃO

### 8.1 Fluxo de Autenticação

```
1. Usuário submete login form
2. Server Action chama supabase.auth.signInWithPassword()
3. Supabase valida credenciais e retorna session (access_token + refresh_token)
4. Access token: JWT com 1 hora de duração
5. Refresh token: Token opaco, duração de 7 dias
6. Tokens armazenados em cookies HttpOnly (gerenciado pelo @supabase/ssr)
7. Middleware Next.js verifica token em cada requisição
8. Se access token expirado: middleware usa refresh token automaticamente
9. Se refresh token expirado: redireciona para login
```

### 8.2 Middleware de Proteção de Rotas

```
Rota /           → Pública (landing page)
Rota /login      → Pública; se autenticado, redireciona para /dashboard
Rota /reset-*    → Pública
Rota /dashboard  → Protegida; todos os perfis
Rota /leads      → Protegida; ADMIN, SDR, SELLER
Rota /pipeline   → Protegida; ADMIN, SDR, SELLER
Rota /settings/* → Protegida; ADMIN e SUPER_ADMIN apenas
Rota /reports    → Protegida; ADMIN apenas
```

O middleware verifica:
1. Existência e validade do token de sessão
2. Perfil do usuário para rotas restritas por perfil
3. `company_id` para usuários que devem estar vinculados a uma empresa

### 8.3 JWT Claims (app_metadata)

O JWT do Supabase carrega metadados adicionais no campo `app_metadata` (definido apenas pelo service_role, não pelo usuário):

```json
{
  "company_id": "uuid-da-empresa",
  "role": "seller",
  "companies": ["uuid1", "uuid2"],
  "is_active": true
}
```

**Regra crítica:** `app_metadata` só pode ser modificado pelo service_role (backend). Nunca pelo usuário ou pelo anon_key. Isso garante que o usuário não pode alterar seu próprio perfil ou company_id.

### 8.4 Controle de Acesso na Camada de Aplicação

Além do RLS no banco, a camada de aplicação implementa verificações adicionais:

**Em Server Actions:** Verificar o perfil antes de executar operações críticas.

**Em componentes de UI:** Renderizar condicionalmente botões de ação baseado no perfil (ex: botão "Configurações" aparece apenas para ADMIN).

**Em rotas:** Middleware redireciona usuários sem permissão para a página adequada (não retorna 403, pois expõe informação sobre a rota).

---

## 9. SEGURANÇA

### 9.1 Princípios de Segurança

**Defense in Depth:** Múltiplas camadas de segurança — autenticação, autorização, validação de input, RLS, auditoria. Um bypass em uma camada não compromete o sistema.

**Least Privilege:** Cada componente e usuário tem apenas as permissões mínimas necessárias. O anon_key do Supabase não tem acesso a tabelas que exigem autenticação.

**Trust Nothing, Verify Everything:** Todo input é validado antes de qualquer operação. Nenhum dado do cliente é confiado sem validação server-side.

### 9.2 Proteção contra OWASP Top 10

**A01 — Broken Access Control:**
- RLS como camada primária
- Verificação de company_id em todas as queries
- Middleware de proteção de rotas
- Políticas separadas por operação e perfil

**A02 — Cryptographic Failures:**
- HTTPS obrigatório (Vercel fornece TLS automaticamente)
- Senhas hasheadas pelo Supabase Auth (bcrypt)
- Tokens JWT assinados com HS256
- Cookies com HttpOnly, Secure, SameSite=Lax

**A03 — Injection:**
- Uso exclusivo do Supabase client (queries parametrizadas automaticamente)
- Nunca interpolação de strings em queries SQL
- Validação Zod de todos os inputs antes de qualquer operação

**A04 — Insecure Design:**
- Revisão de design de segurança nesta documentação antes do código
- Threat modeling dos fluxos críticos (login, criação de empresa, transferência de leads)

**A05 — Security Misconfiguration:**
- `SUPABASE_SERVICE_ROLE_KEY` nunca exposta ao cliente
- CSP (Content Security Policy) configurado no Next.js
- Headers de segurança via `next.config.ts`

**A06 — Vulnerable Components:**
- Dependências auditadas com `npm audit` no CI/CD
- Dependabot habilitado no repositório

**A07 — Authentication Failures:**
- Rate limiting no endpoint de login (Supabase possui nativamente)
- Bloqueio temporário após N tentativas falhas (configurável no Supabase)
- Tokens de curta duração (1 hora)

**A08 — Software Integrity:**
- CI/CD com verificação de hash das dependências
- Sem eval() ou execução dinâmica de código

**A09 — Logging Failures:**
- Audit log de todas as operações críticas
- Logs de tentativas de acesso negado
- Alertas para padrões suspeitos

**A10 — SSRF:**
- Todas as requisições externas via allowlist
- Sem funcionalidades que fazem fetch de URLs fornecidas pelo usuário (no MVP)

### 9.3 Headers de Segurança HTTP

Configurados no `next.config.ts`:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

### 9.4 Validação de Dados

Todo input do usuário passa por validação Zod antes de qualquer operação:

```
Cliente (formulário) → Schema Zod frontend (feedback instantâneo)
Server Action → Schema Zod backend (validação autoritativa)
Banco de dados → Constraints PostgreSQL (última defesa)
```

Campos de telefone são normalizados (apenas dígitos) antes de salvar.  
Campos de texto são sanitizados com trim() e limitados em comprimento.  
Nenhum campo aceita HTML ou Markdown — são armazenados e exibidos como texto puro.

---

## 10. AUDITORIA

### 10.1 Estratégia de Auditoria

O AutoCRM implementa auditoria completa de todas as operações em dados críticos. A auditoria é implementada via **trigger PostgreSQL**, garantindo que nenhuma operação escape do log, mesmo que feita diretamente no banco.

### 10.2 Tabela de Audit Log

```
audit_logs:
  id: uuid PK
  company_id: uuid (pode ser null para operações de plataforma)
  table_name: text (tabela afetada)
  record_id: uuid (ID do registro afetado)
  action: audit_action (INSERT | UPDATE | DELETE | LOGIN | LOGOUT | ACCESS_DENIED)
  old_data: jsonb (dados antes da mudança, null para INSERT)
  new_data: jsonb (dados após a mudança, null para DELETE)
  changed_by: uuid FK → auth.users (usuário que fez a ação)
  changed_by_email: text (desnormalizado para facilitar consulta)
  ip_address: inet (IP do usuário)
  user_agent: text
  created_at: timestamptz DEFAULT now()
```

### 10.3 Trigger de Auditoria

A função trigger captura automaticamente INSERT, UPDATE e DELETE em tabelas auditadas:

```sql
-- Função que grava no audit_log
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (
    company_id, table_name, record_id, action, old_data, new_data, changed_by
  ) VALUES (
    COALESCE(NEW.company_id, OLD.company_id),
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    TG_OP::audit_action,
    CASE WHEN TG_OP != 'INSERT' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
    auth.uid()
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

Tabelas com auditoria ativa: `leads`, `negotiations`, `sales`, `users`, `pipeline_stages`, `company_settings`.

### 10.4 Retenção de Logs

- Audit logs são retidos por **12 meses** para planos standard
- Logs de acesso negado são retidos por **24 meses**
- Logs podem ser exportados pelo ADMIN a qualquer momento via painel de configurações
- Nenhum log pode ser deletado via interface — apenas via policy de retenção automática

---

## 11. STORAGE

### 11.1 Uso do Supabase Storage

O Supabase Storage é usado para:
- **Logos de empresa:** PNG/SVG, max 2MB, bucket `company-logos`
- **Avatares de usuário:** PNG/JPG, max 1MB, bucket `user-avatars`
- **Documentos de negociação (fase 2):** PDF, max 10MB, bucket `negotiation-docs`

### 11.2 Organização dos Buckets

```
company-logos/
  └── {company_id}/logo.{ext}

user-avatars/
  └── {user_id}/avatar.{ext}
```

### 11.3 Políticas de Storage

Buckets são **privados** por padrão. Imagens de logos e avatares são acessíveis via URL assinada com TTL de 1 hora. Alternativamente, logos de empresa podem ser públicos (leitura) pois são exibidos no header.

**Política de upload:**
- Usuário só pode fazer upload para o path correspondente ao seu `company_id` ou `user_id`
- Tamanho máximo verificado no servidor antes do upload
- Tipos de arquivo verificados (magic bytes, não apenas extensão)

---

## 12. DEPLOY E INFRAESTRUTURA

### 12.1 Ambientes

| Ambiente | Branch | URL | Banco |
|---|---|---|---|
| Development | `feature/*` | localhost:3000 | Supabase local |
| Staging | `staging` | staging.autocrm.com.br | Supabase staging project |
| Production | `main` | app.autocrm.com.br | Supabase prod project |

### 12.2 Pipeline de CI/CD (GitHub Actions)

**On Pull Request → main ou staging:**
1. Lint (ESLint + TypeScript check)
2. Unit tests (Jest)
3. Build de produção (Next.js)
4. Preview deploy na Vercel (automático)

**On Push → staging:**
1. Todos os checks do PR
2. Deploy automático para ambiente staging
3. Smoke tests (Playwright, fluxos críticos)

**On Push → main:**
1. Todos os checks do staging
2. Deploy automático para produção (Vercel)
3. Health check pós-deploy
4. Notificação no Slack/Discord

### 12.3 Variáveis de Ambiente

**Variáveis obrigatórias em produção:**
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
```

**Variáveis opcionais (monitoramento):**
```
SENTRY_DSN=
NEXT_PUBLIC_VERCEL_ENV=
```

### 12.4 Configuração Vercel

**Framework Preset:** Next.js  
**Build Command:** `npm run build`  
**Output Directory:** `.next`  
**Install Command:** `npm ci`  
**Node.js Version:** 20.x  

**Otimizações:**
- Edge Runtime para o middleware (latência mínima)
- Image Optimization habilitado
- Bundle Analyzer habilitado em staging

### 12.5 Configuração Supabase

**Region:** sa-east-1 (São Paulo) — menor latência para usuários brasileiros  
**Plan:** Pro (para produção) — com PITR (Point In Time Recovery)  
**Connection Pool:** Supavisor habilitado para escalar conexões  
**Backups:** Diários automáticos, PITR por 7 dias (Pro) ou 30 dias (Team)

---

## 13. PERFORMANCE

### 13.1 Metas de Performance

| Métrica | Meta | Crítico |
|---|---|---|
| First Contentful Paint (FCP) | < 1.5s | < 2.5s |
| Largest Contentful Paint (LCP) | < 2.5s | < 4.0s |
| Time to Interactive (TTI) | < 3.5s | < 5.0s |
| Cumulative Layout Shift (CLS) | < 0.1 | < 0.25 |
| API Response (P50) | < 100ms | < 200ms |
| API Response (P95) | < 500ms | < 1000ms |

### 13.2 Estratégias de Performance Frontend

**Server Components por padrão:** A maior parte do DOM é gerado no servidor, eliminando waterfalls de dados no cliente.

**Streaming com Suspense:** Componentes lentos (gráficos de relatório) são renderizados com React Suspense para não bloquear o restante da página.

**Paginação:** Listas longas (leads, tarefas) são paginadas com cursor-based pagination para evitar queries lentas em tabelas grandes.

**Imagens otimizadas:** Next.js Image component com `sizes` configurado para cada uso, evitando download de imagens maiores que o necessário.

**Bundle splitting:** Importações dinâmicas (`dynamic()`) para componentes pesados (calendário, gráficos) que não estão no caminho crítico de renderização.

### 13.3 Estratégias de Performance Backend

**Índices:** Todos os índices documentados no DATABASE_BLUEPRINT implementados antes do lançamento.

**Query optimization:** Usar `select()` com campos específicos em vez de `select('*')`. Nunca buscar campos não utilizados.

**N+1 prevention:** Usar joins (`.select('*, lead:leads(*)')`) em vez de múltiplas queries sequenciais.

**Connection pooling:** Supavisor configurado para pooling de transações, evitando overhead de conexão em funções serverless.

**Materialized Views para relatórios:** Relatórios de performance que agregam dados históricos usam materialized views atualizadas periodicamente, em vez de queries em tempo real sobre tabelas grandes.

---

## 14. ESCALABILIDADE

### 14.1 Projeção de Crescimento

| Fase | Empresas | Usuários | Leads/mês | Transactions/dia |
|---|---|---|---|---|
| MVP (mês 1-3) | 10 | 100 | 1.000 | 5.000 |
| Crescimento (mês 4-12) | 100 | 1.000 | 10.000 | 50.000 |
| Escala (ano 2) | 1.000 | 10.000 | 100.000 | 500.000 |
| Maturidade (ano 3+) | 5.000 | 50.000 | 500.000 | 2.500.000 |

### 14.2 Plano de Escalabilidade por Fase

**Fase MVP (até 100 empresas):**
- Supabase Pro sem customizações especiais
- Vercel Pro com Edge functions
- Sem necessidade de otimizações adicionais

**Fase Crescimento (100-500 empresas):**
- Implementar materialized views para relatórios
- Supabase com connection pooling (Supavisor)
- CDN para assets estáticos (Vercel Edge Network já inclui)
- Implementar queue para operações assíncronas (ex: geração de relatórios pesados)

**Fase Escala (500-5.000 empresas):**
- Migrar para Supabase Team plan com réplica de leitura
- Read replicas para queries de relatório
- Considerar separação de tabelas de auditoria em schema separado
- Implementar Redis para cache de sessions e dados frequentemente acessados

### 14.3 Arquitetura para Escala Futura

**Separação de leitura e escrita:** Supabase permite adicionar réplicas de leitura que podem ser direcionadas para queries de relatório (queries pesadas mas não precisam de dados em tempo real).

**Particionamento de tabelas:** Tabelas de audit_log e leads podem ser particionadas por `company_id` e por mês quando atingirem dezenas de milhões de linhas.

**Event-driven para operações assíncronas:** Operações que não precisam ser síncronas (envio de notificações, geração de relatórios, automações) migram para filas via Supabase Edge Functions e Queues (quando disponível).

---

## 15. MONITORAMENTO E OBSERVABILIDADE

### 15.1 Stack de Monitoramento

- **Vercel Analytics:** Core Web Vitals, performance de páginas
- **Supabase Dashboard:** Métricas de banco (queries lentas, connections, uso de disco)
- **Sentry:** Rastreamento de erros JavaScript (frontend) e erros de Server Actions (backend)
- **Uptime Robot:** Monitoramento de disponibilidade externo, alertas por e-mail/SMS

### 15.2 Alertas Configurados

| Evento | Canal | SLA de Resposta |
|---|---|---|
| Uptime < 99% | SMS + E-mail | 15 minutos |
| Erro crítico (5xx) > 1% | E-mail | 30 minutos |
| Tempo de resposta P95 > 2s | E-mail | 1 hora |
| Banco de dados > 80% de storage | E-mail | 4 horas |
| Deploy falhou | Slack | 30 minutos |

### 15.3 Logging

**Client-side:** Erros capturados pelo Sentry com contexto (usuário, empresa, ação).

**Server-side:** Logs estruturados em JSON com campos: `level`, `message`, `company_id`, `user_id`, `action`, `duration_ms`, `timestamp`.

**Banco de dados:** Query logs de queries > 1000ms via Supabase dashboard.

---

## 16. FLUXO DE DESENVOLVIMENTO

### 16.1 Gitflow Simplificado

```
main (produção)
  └── staging (ambiente de teste)
        └── feature/nome-da-feature (desenvolvimento)
        └── fix/nome-do-bug (correções)
        └── hotfix/nome-do-hotfix (emergências em produção)
```

### 16.2 Convenção de Commits

Seguir Conventional Commits:

```
feat: adicionar cadastro de leads
fix: corrigir validação de telefone duplicado
refactor: extrair componente LeadStatusBadge
docs: atualizar documentação de RLS
test: adicionar testes da Server Action createLead
chore: atualizar dependências
```

### 16.3 Code Review Checklist

Antes de aprovar qualquer PR:
- [ ] Nenhum `any` no TypeScript sem justificativa
- [ ] Todas as Server Actions validam input com Zod
- [ ] Todas as queries incluem filtro por `company_id`
- [ ] Nenhuma nova query sem índice adequado documentado
- [ ] `revalidatePath()` chamado após mutações
- [ ] Estados vazios e de erro tratados no componente
- [ ] Responsividade testada em mobile
- [ ] Sem segredos hardcoded no código

### 16.4 Migrations de Banco

Todas as migrations são gerenciadas pelo Supabase CLI:

```
supabase/
  └── migrations/
        ├── 20260601000001_create_companies.sql
        ├── 20260601000002_create_users.sql
        ├── 20260601000003_create_leads.sql
        └── ...
```

**Regras para migrations:**
1. Nunca deletar uma coluna que ainda tem dados sem migration de limpeza prévia
2. Sempre criar índices com `CREATE INDEX CONCURRENTLY` para não bloquear tabelas em produção
3. Backfill de dados em migration separada da alteração de schema
4. Migrations são imutáveis após aplicadas em produção — bugs em migrations geram nova migration de correção

---

*Documento aprovado pelo time de engenharia em 2026-06-01. Versão revisada a cada sprint major.*
