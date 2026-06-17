# MASTER ROADMAP — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Execução  
**Metodologia:** Sprints de 1 semana, com ciclos de planejamento e retrospectiva

---

## SUMÁRIO

1. Visão Geral do Roadmap
2. Pré-Sprint: Configuração de Ambiente
3. Sprint 01: Fundação — Autenticação e Banco de Dados
4. Sprint 02: Multiempresa e Usuários
5. Sprint 03: Módulo de Leads
6. Sprint 04: Pipeline (Kanban)
7. Sprint 05: Tarefas
8. Sprint 06: Visitas
9. Sprint 07: Negociações
10. Sprint 08: Vendas e Relatórios Base
11. Sprint 09: Dashboard Completo e Relatórios Avançados
12. Sprint 10: Configurações e Ajustes Finais
13. Sprint 11: QA, Performance e Deploy Produção
14. Sprint 12: Beta Fechado e Estabilização
15. Dependências
16. Riscos e Mitigações
17. Critérios de Aceite Global

---

## 1. VISÃO GERAL DO ROADMAP

### 1.1 Fases do Projeto

| Fase | Sprints | Duração | Objetivo |
|---|---|---|---|
| **Fase 0** | Pré-Sprint | 3 dias | Setup de ambiente e infraestrutura |
| **Fase 1** | Sprint 01-04 | 4 semanas | Fundação (Auth, Banco, Leads, Pipeline) |
| **Fase 2** | Sprint 05-08 | 4 semanas | CRM Core (Tarefas, Visitas, Negociações, Vendas) |
| **Fase 3** | Sprint 09-10 | 2 semanas | Análise (Dashboard, Relatórios, Configurações) |
| **Fase 4** | Sprint 11-12 | 2 semanas | Qualidade e Lançamento (QA, Deploy, Beta) |

**Total:** 12 semanas + 3 dias de setup  
**Data de início prevista:** 2026-06-08 (após aprovação da documentação)  
**Data de lançamento beta prevista:** 2026-08-30

### 1.2 Convenções

**Prioridade de entrega:**
- 🔴 **P0 — Bloqueador:** Sem isso, o sprint não pode ser entregue
- 🟠 **P1 — Crítico:** Parte central do sprint, entregue na semana
- 🟡 **P2 — Importante:** Entregue na semana se P0 e P1 concluídos
- 🟢 **P3 — Desejável:** Bom ter, mas pode ir para próxima sprint

**Status de Aceite:**
- [ ] Não iniciado
- [~] Em progresso
- [✓] Concluído
- [✗] Cancelado / Movido

### 1.3 Velocity Estimado

Assumindo time de 1 desenvolvedor full-stack sênior:

| Tipo de Tarefa | Estimativa Média |
|---|---|
| Setup inicial e configuração | 0.5 dia |
| Tabela de banco + migrations | 1 dia |
| API/Server Action (CRUD básico) | 0.5 dia |
| Tela simples (lista + filtros) | 1 dia |
| Tela complexa (dashboard, pipeline) | 2-3 dias |
| Modal/formulário | 0.5 dia |
| Testes básicos | 0.5 dia por módulo |
| RLS e segurança | 0.5 dia por módulo |

---

## 2. PRÉ-SPRINT: CONFIGURAÇÃO DE AMBIENTE

**Período:** 3 dias (2026-06-08 a 2026-06-10)  
**Responsável:** Desenvolvedor principal  
**Objetivo:** Ambiente de desenvolvimento funcional, repositório configurado, Supabase provisionado

### Entregas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| PS-01 | Criar repositório GitHub com estrutura base | 🔴 P0 | 0.5h |
| PS-02 | Inicializar projeto Next.js 15 com TypeScript e App Router | 🔴 P0 | 1h |
| PS-03 | Configurar Tailwind CSS 4.x | 🔴 P0 | 0.5h |
| PS-04 | Instalar e configurar Shadcn UI (componentes base) | 🔴 P0 | 1h |
| PS-05 | Criar projeto Supabase (local + staging + prod) | 🔴 P0 | 1h |
| PS-06 | Configurar variáveis de ambiente (.env.local e .env.example) | 🔴 P0 | 0.5h |
| PS-07 | Configurar ESLint + Prettier + TypeScript strict | 🟠 P1 | 1h |
| PS-08 | Configurar Supabase CLI e migrations locais | 🟠 P1 | 1h |
| PS-09 | Configurar Vercel (projeto, env vars, domínio) | 🟠 P1 | 1h |
| PS-10 | Configurar GitHub Actions (CI pipeline básico) | 🟡 P2 | 2h |
| PS-11 | Instalar bibliotecas core: react-hook-form, zod, sonner, date-fns, lucide-react | 🟠 P1 | 0.5h |
| PS-12 | Criar estrutura de pastas conforme TECH_BIBLE.md | 🟠 P1 | 1h |
| PS-13 | Validar deploy em staging (Next.js + Supabase conectados) | 🔴 P0 | 1h |

### Critério de Aceite Pré-Sprint

- [ ] `npm run dev` inicia o projeto sem erros
- [ ] `npm run build` gera build de produção sem erros TypeScript
- [ ] Supabase local rodando e acessível via Supabase Studio
- [ ] Deploy automático na Vercel funcionando (push → staging)
- [ ] Estrutura de pastas criada conforme TECH_BIBLE

**Bloqueio:** Nenhuma sprint pode começar sem o Pré-Sprint concluído.

---

## 3. SPRINT 01: FUNDAÇÃO — AUTENTICAÇÃO E BANCO

**Período:** Semana 1 (2026-06-11 a 2026-06-17)  
**Objetivo:** Sistema de autenticação funcional, banco de dados base criado com segurança, tela de login completa

### 3.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S01-DB-01 | Criar migration: enums e tipos customizados | 🔴 P0 | 1h |
| S01-DB-02 | Criar migration: tabela `companies` | 🔴 P0 | 1h |
| S01-DB-03 | Criar migration: tabela `profiles` | 🔴 P0 | 1h |
| S01-DB-04 | Criar migration: tabela `user_companies` | 🔴 P0 | 0.5h |
| S01-DB-05 | Criar migration: tabela `audit_logs` | 🔴 P0 | 1h |
| S01-DB-06 | Criar trigger de auditoria (INSERT, UPDATE, DELETE) | 🟠 P1 | 2h |
| S01-DB-07 | Criar trigger de `updated_at` automático em todas as tabelas | 🟠 P1 | 0.5h |
| S01-DB-08 | Criar função `audit_trigger_function()` | 🟠 P1 | 1h |
| S01-DB-09 | Habilitar RLS em todas as tabelas criadas | 🔴 P0 | 0.5h |
| S01-DB-10 | Criar políticas RLS para `companies` | 🔴 P0 | 1h |
| S01-DB-11 | Criar políticas RLS para `profiles` | 🔴 P0 | 1.5h |
| S01-DB-12 | Criar helper functions: `auth_company_id()`, `auth_has_role()`, `auth_is_super_admin()` | 🟠 P1 | 1h |

### 3.2 Autenticação

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S01-AUTH-01 | Criar clientes Supabase: client.ts, server.ts, middleware.ts | 🔴 P0 | 1.5h |
| S01-AUTH-02 | Implementar Next.js Middleware para proteção de rotas | 🔴 P0 | 2h |
| S01-AUTH-03 | Criar Server Action: `signIn()` (login com e-mail/senha) | 🔴 P0 | 1h |
| S01-AUTH-04 | Criar Server Action: `signOut()` (logout seguro) | 🔴 P0 | 0.5h |
| S01-AUTH-05 | Criar Server Action: `resetPassword()` (recuperação de senha) | 🟠 P1 | 1h |
| S01-AUTH-06 | Criar hook `useCurrentUser()` (client-side) | 🟠 P1 | 1h |
| S01-AUTH-07 | Criar callback de auth para atualizar `profiles.last_login_at` | 🟡 P2 | 1h |

### 3.3 UI — Tela de Login

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S01-UI-01 | Criar layout `(auth)` (sem sidebar) | 🔴 P0 | 0.5h |
| S01-UI-02 | Criar página `/login` com formulário completo | 🔴 P0 | 2h |
| S01-UI-03 | Implementar validação Zod no formulário de login | 🔴 P0 | 0.5h |
| S01-UI-04 | Implementar estados: loading, erro de credenciais, conta desativada | 🟠 P1 | 1h |
| S01-UI-05 | Criar página `/reset-password` com formulário de recuperação | 🟠 P1 | 1.5h |
| S01-UI-06 | Criar página de confirmação de reset de senha | 🟡 P2 | 0.5h |
| S01-UI-07 | Responsividade completa do login (mobile, tablet, desktop) | 🟠 P1 | 1h |

### Critério de Aceite Sprint 01

- [ ] Usuário pode fazer login com e-mail e senha válidos
- [ ] Login inválido exibe mensagem de erro clara em português
- [ ] Usuário sem sessão é redirecionado para `/login` em qualquer rota protegida
- [ ] Usuário autenticado é redirecionado para `/dashboard` ao acessar `/login`
- [ ] Logout funciona e limpa a sessão completamente
- [ ] Recuperação de senha envia e-mail e permite troca
- [ ] Audit log registra eventos de LOGIN e LOGOUT
- [ ] RLS impede acesso não autenticado a qualquer tabela
- [ ] Tela de login responsiva em 375px, 768px e 1280px

**Dependências de entrada:** Pré-Sprint concluído  
**Dependências de saída:** Sprint 02 depende de auth funcionando

---

## 4. SPRINT 02: MULTIEMPRESA E USUÁRIOS

**Período:** Semana 2 (2026-06-18 a 2026-06-24)  
**Objetivo:** Sistema multiempresa funcional, gestão de usuários pelo ADMIN

### 4.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S02-DB-01 | Criar migration: tabela `notifications` | 🟡 P2 | 0.5h |
| S02-DB-02 | Criar trigger: criar `profiles` automaticamente ao criar `auth.users` | 🔴 P0 | 1.5h |
| S02-DB-03 | Criar políticas RLS para SUPER_ADMIN (acesso cross-tenant) | 🔴 P0 | 1h |
| S02-DB-04 | Criar políticas RLS granulares para ADMIN/SDR/SELLER em `profiles` | 🔴 P0 | 1.5h |
| S02-DB-05 | Criar funções SQL para criação de empresa + primeiro admin | 🟠 P1 | 2h |
| S02-DB-06 | Criar índices faltantes em `companies` e `profiles` | 🟠 P1 | 0.5h |

### 4.2 Server Actions — Empresas e Usuários

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S02-SA-01 | Server Action: `createCompany()` (SUPER_ADMIN) | 🔴 P0 | 1.5h |
| S02-SA-02 | Server Action: `updateCompany()` (ADMIN) | 🔴 P0 | 1h |
| S02-SA-03 | Server Action: `inviteUser()` — criar usuário na empresa | 🔴 P0 | 2h |
| S02-SA-04 | Server Action: `updateUserRole()` | 🟠 P1 | 1h |
| S02-SA-05 | Server Action: `deactivateUser()` | 🟠 P1 | 1h |
| S02-SA-06 | Server Action: `reactivateUser()` | 🟡 P2 | 0.5h |
| S02-SA-07 | Server Action: `resetUserPassword()` (ADMIN envia reset para usuário) | 🟠 P1 | 1h |

### 4.3 UI — Configurações de Empresa e Usuários

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S02-UI-01 | Criar layout `(app)` com sidebar e header | 🔴 P0 | 2h |
| S02-UI-02 | Criar componente `Sidebar.tsx` com navegação completa | 🔴 P0 | 2h |
| S02-UI-03 | Criar componente `Header.tsx` com notificações e avatar | 🟠 P1 | 1.5h |
| S02-UI-04 | Criar página `/settings/company` com formulário | 🔴 P0 | 2h |
| S02-UI-05 | Criar página `/settings/users` com tabela e convite | 🔴 P0 | 2.5h |
| S02-UI-06 | Criar modal de convite de usuário | 🔴 P0 | 1.5h |
| S02-UI-07 | Criar modal de edição de usuário (perfil, status) | 🟠 P1 | 1h |
| S02-UI-08 | Sidebar mobile (drawer com hamburguer) | 🟠 P1 | 1.5h |
| S02-UI-09 | Proteção de rotas `/settings/*` por perfil ADMIN no middleware | 🔴 P0 | 0.5h |
| S02-UI-10 | Upload de logo da empresa (Supabase Storage) | 🟡 P2 | 2h |

### Critério de Aceite Sprint 02

- [ ] SUPER_ADMIN pode criar empresas e primeiro ADMIN
- [ ] ADMIN pode convidar usuários (SDR, SELLER) por e-mail
- [ ] Usuário convidado recebe e-mail e define sua senha
- [ ] ADMIN pode ativar e desativar usuários
- [ ] Sidebar visível em todas as rotas protegidas
- [ ] Sidebar colapsa em mobile com drawer
- [ ] Proteção de rota `/settings` bloqueia SDR e SELLER
- [ ] Dados de uma empresa não são visíveis para usuários de outra empresa (testado manualmente)

**Dependências de entrada:** Sprint 01 concluído (auth funcionando)  
**Dependências de saída:** Sprint 03+ depende de multiempresa

---

## 5. SPRINT 03: MÓDULO DE LEADS

**Período:** Semana 3 (2026-06-25 a 2026-07-01)  
**Objetivo:** CRUD completo de leads com lista filtrada, detalhe e timeline de atividades

### 5.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S03-DB-01 | Criar migration: tabela `leads` com todos os campos | 🔴 P0 | 1h |
| S03-DB-02 | Criar migration: tabela `lead_activities` | 🔴 P0 | 0.5h |
| S03-DB-03 | Criar todos os índices da tabela `leads` | 🔴 P0 | 0.5h |
| S03-DB-04 | Criar políticas RLS para `leads` (ADMIN, SDR, SELLER) | 🔴 P0 | 2h |
| S03-DB-05 | Criar políticas RLS para `lead_activities` | 🔴 P0 | 0.5h |
| S03-DB-06 | Criar trigger: atualizar `leads.last_activity_at` e `leads.updated_at` | 🟠 P1 | 1h |
| S03-DB-07 | Criar trigger: registrar em `lead_activities` ao mudar status do lead | 🟠 P1 | 1.5h |
| S03-DB-08 | Criar índice GIN para full-text search em leads | 🟠 P1 | 0.5h |
| S03-DB-09 | Criar migration: tabela `pipeline_stages` (vazia, usada no sprint 04) | 🟡 P2 | 0.5h |

### 5.2 Server Actions — Leads

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S03-SA-01 | Schema Zod: `CreateLeadInput`, `UpdateLeadInput` | 🔴 P0 | 1h |
| S03-SA-02 | Server Action: `createLead()` com detecção de duplicata | 🔴 P0 | 2h |
| S03-SA-03 | Server Action: `updateLead()` | 🔴 P0 | 1h |
| S03-SA-04 | Server Action: `assignLead()` (reatribuição de vendedor) | 🟠 P1 | 1h |
| S03-SA-05 | Server Action: `markLeadAsLost()` com motivo | 🟠 P1 | 1h |
| S03-SA-06 | Server Action: `reactivateLead()` (ADMIN only) | 🟡 P2 | 0.5h |
| S03-SA-07 | Server Action: `addLeadNote()` (adicionar nota à timeline) | 🟠 P1 | 1h |

### 5.3 Queries — Leads

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S03-QR-01 | Query: `getLeads()` com filtros (status, vendedor, origem, data) | 🔴 P0 | 2h |
| S03-QR-02 | Query: `getLeadById()` com dados completos | 🔴 P0 | 1h |
| S03-QR-03 | Query: `getLeadActivities()` para timeline | 🔴 P0 | 1h |
| S03-QR-04 | Query: `searchLeads()` via full-text search | 🟠 P1 | 1h |
| S03-QR-05 | Query: `checkLeadDuplicate()` por telefone | 🟠 P1 | 0.5h |

### 5.4 UI — Leads

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S03-UI-01 | Criar página `/leads` com tabela filtrada | 🔴 P0 | 3h |
| S03-UI-02 | Criar componente `LeadTable.tsx` | 🔴 P0 | 1.5h |
| S03-UI-03 | Criar componente `LeadStatusBadge.tsx` | 🔴 P0 | 0.5h |
| S03-UI-04 | Criar modal de criação de lead (`LeadForm.tsx`) | 🔴 P0 | 2h |
| S03-UI-05 | Implementar alerta de duplicata no modal | 🟠 P1 | 1h |
| S03-UI-06 | Criar filtros: status, vendedor, data, origem | 🟠 P1 | 1.5h |
| S03-UI-07 | Criar página `/leads/[id]` com detalhe completo | 🔴 P0 | 3h |
| S03-UI-08 | Criar componente `LeadTimeline.tsx` | 🟠 P1 | 2h |
| S03-UI-09 | Criar modal de edição de lead | 🟠 P1 | 1h |
| S03-UI-10 | Criar modal de marcação de lead como perdido | 🟠 P1 | 1h |
| S03-UI-11 | Criar componente `LeadCard.tsx` (mobile) | 🟡 P2 | 1h |
| S03-UI-12 | Paginação na lista de leads (cursor-based) | 🟠 P1 | 1.5h |
| S03-UI-13 | Estado vazio da lista de leads | 🟠 P1 | 0.5h |
| S03-UI-14 | Responsividade completa (mobile tabs no detalhe) | 🟠 P1 | 2h |

### Critério de Aceite Sprint 03

- [ ] Criar lead com dados mínimos (nome + telefone)
- [ ] Criar lead com todos os campos opcionais
- [ ] Sistema detecta e alerta duplicata por telefone
- [ ] Lista de leads filtrável por status, vendedor, data
- [ ] Busca por nome, telefone e e-mail funciona
- [ ] Detalhe do lead exibe todas as informações + timeline
- [ ] Nota pode ser adicionada na timeline
- [ ] Lead pode ser marcado como perdido com motivo
- [ ] SDR não pode ver leads de outros vendedores (apenas os atribuídos à empresa)
- [ ] SELLER vê apenas seus próprios leads
- [ ] Paginação funciona corretamente

---

## 6. SPRINT 04: PIPELINE (KANBAN)

**Período:** Semana 4 (2026-07-02 a 2026-07-08)  
**Objetivo:** Visualização kanban funcional com drag-and-drop, etapas configuráveis

### 6.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S04-DB-01 | Completar migration: `pipeline_stages` com todos os campos e constraints | 🔴 P0 | 1h |
| S04-DB-02 | Criar políticas RLS para `pipeline_stages` | 🔴 P0 | 1h |
| S04-DB-03 | Criar migration: seed de etapas padrão para novas empresas | 🔴 P0 | 0.5h |
| S04-DB-04 | Adicionar campo `current_stage_id` na tabela `leads` (migration additive) | 🔴 P0 | 0.5h |
| S04-DB-05 | Criar trigger: registrar mudança de etapa em `lead_activities` | 🟠 P1 | 1h |
| S04-DB-06 | Criar trigger: garantir apenas um `is_default_entry` por empresa | 🟠 P1 | 1h |

### 6.2 Server Actions — Pipeline

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S04-SA-01 | Server Action: `moveLeadToStage()` com validações | 🔴 P0 | 1.5h |
| S04-SA-02 | Server Action: `createPipelineStage()` | 🔴 P0 | 1h |
| S04-SA-03 | Server Action: `updatePipelineStage()` | 🔴 P0 | 1h |
| S04-SA-04 | Server Action: `deletePipelineStage()` (com verificação de leads) | 🟠 P1 | 1.5h |
| S04-SA-05 | Server Action: `reorderPipelineStages()` (drag-and-drop nas configs) | 🟠 P1 | 1h |
| S04-SA-06 | Server Action: `seedDefaultStages()` para nova empresa | 🔴 P0 | 0.5h |

### 6.3 Queries — Pipeline

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S04-QR-01 | Query: `getPipelineData()` — todas as etapas com leads agrupados | 🔴 P0 | 2h |
| S04-QR-02 | Query: `getPipelineStages()` para configurações | 🟠 P1 | 0.5h |

### 6.4 UI — Pipeline

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S04-UI-01 | Instalar e configurar `@dnd-kit/core` e `@dnd-kit/sortable` | 🔴 P0 | 0.5h |
| S04-UI-02 | Criar página `/pipeline` | 🔴 P0 | 0.5h |
| S04-UI-03 | Criar componente `PipelineBoard.tsx` (container do kanban) | 🔴 P0 | 2h |
| S04-UI-04 | Criar componente `PipelineColumn.tsx` com header de etapa | 🔴 P0 | 1.5h |
| S04-UI-05 | Criar componente `PipelineCard.tsx` com informações do lead | 🔴 P0 | 2h |
| S04-UI-06 | Implementar drag-and-drop entre colunas | 🔴 P0 | 3h |
| S04-UI-07 | Implementar feedback visual durante o drag (overlay, drop zone) | 🟠 P1 | 1.5h |
| S04-UI-08 | Implementar filtros no pipeline (meu pipeline / todos) | 🟠 P1 | 1h |
| S04-UI-09 | Criar página `/settings/pipeline` para configuração de etapas | 🟠 P1 | 2.5h |
| S04-UI-10 | Drag-and-drop para reordenar etapas nas configurações | 🟡 P2 | 1.5h |
| S04-UI-11 | Mobile: tabs de etapas + lista de leads (sem drag) | 🟠 P1 | 2h |
| S04-UI-12 | Estado vazio de coluna | 🟡 P2 | 0.5h |

### Critério de Aceite Sprint 04

- [ ] Pipeline exibe todas as etapas configuradas da empresa
- [ ] Leads aparecem na etapa correta
- [ ] Drag-and-drop move lead de uma etapa para outra
- [ ] Movimentação registra na timeline do lead
- [ ] Filtro "Meu Pipeline" exibe apenas leads do vendedor autenticado
- [ ] ADMIN pode adicionar, renomear e remover etapas nas configurações
- [ ] Remoção de etapa com leads ativa bloqueia e alerta usuário
- [ ] Mobile exibe pipeline em tabs horizontais

---

## 7. SPRINT 05: TAREFAS

**Período:** Semana 5 (2026-07-09 a 2026-07-15)  
**Objetivo:** Sistema de tarefas completo com criação automática em eventos-chave

### 7.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S05-DB-01 | Criar migration: tabela `tasks` | 🔴 P0 | 1h |
| S05-DB-02 | Criar todos os índices de `tasks` | 🔴 P0 | 0.5h |
| S05-DB-03 | Criar políticas RLS para `tasks` | 🔴 P0 | 1.5h |
| S05-DB-04 | Criar trigger: auto-criar tarefa "Primeiro Contato" ao atribuir lead | 🔴 P0 | 1.5h |
| S05-DB-05 | Criar trigger: atualizar status para `atrasada` por cron job | 🟡 P2 | 1.5h |

### 7.2 Server Actions — Tarefas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S05-SA-01 | Schema Zod: `CreateTaskInput`, `UpdateTaskInput` | 🔴 P0 | 0.5h |
| S05-SA-02 | Server Action: `createTask()` | 🔴 P0 | 1h |
| S05-SA-03 | Server Action: `completeTask()` com notas de conclusão | 🔴 P0 | 1h |
| S05-SA-04 | Server Action: `cancelTask()` | 🟠 P1 | 0.5h |
| S05-SA-05 | Server Action: `updateTask()` (editar prazo, prioridade) | 🟠 P1 | 1h |
| S05-SA-06 | Server Action: `createAutoTask()` (uso interno por outros módulos) | 🔴 P0 | 1h |

### 7.3 Queries — Tarefas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S05-QR-01 | Query: `getMyTasks()` com filtros de período e status | 🔴 P0 | 1.5h |
| S05-QR-02 | Query: `getTeamTasks()` para ADMIN (todas as tarefas da empresa) | 🟠 P1 | 1h |
| S05-QR-03 | Query: `getLeadTasks()` para exibição no detalhe do lead | 🟠 P1 | 0.5h |
| S05-QR-04 | Query: `getOverdueTasks()` para dashboard | 🟠 P1 | 0.5h |

### 7.4 UI — Tarefas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S05-UI-01 | Criar página `/tasks` com listagem por período | 🔴 P0 | 2.5h |
| S05-UI-02 | Criar componente `TaskList.tsx` com agrupamento | 🔴 P0 | 1.5h |
| S05-UI-03 | Criar componente `TaskItem.tsx` com ações inline | 🔴 P0 | 1.5h |
| S05-UI-04 | Criar modal `TaskForm.tsx` (criar/editar tarefa) | 🔴 P0 | 1.5h |
| S05-UI-05 | Integrar tarefas no detalhe do lead | 🔴 P0 | 1h |
| S05-UI-06 | Tabs de período (Hoje, Semana, Atrasadas) na lista | 🟠 P1 | 1h |
| S05-UI-07 | Badge de atrasadas com contador no menu e aba | 🟠 P1 | 0.5h |
| S05-UI-08 | Estado vazio "Você está em dia!" | 🟡 P2 | 0.5h |

### Critério de Aceite Sprint 05

- [ ] Criar tarefa manual vinculada a um lead
- [ ] Ao atribuir lead a vendedor, tarefa "Primeiro Contato" criada automaticamente
- [ ] Tarefa pode ser concluída com nota de conclusão
- [ ] Tarefas atrasadas (prazo vencido) aparecem com destaque
- [ ] ADMIN vê tarefas de todos os usuários
- [ ] SELLER vê apenas suas próprias tarefas
- [ ] Tarefas aparecem na seção de tarefas do detalhe do lead

---

## 8. SPRINT 06: VISITAS

**Período:** Semana 6 (2026-07-16 a 2026-07-22)  
**Objetivo:** Agendamento, gestão e registro de resultado de visitas

### 8.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S06-DB-01 | Criar migration: tabela `visits` | 🔴 P0 | 1h |
| S06-DB-02 | Criar todos os índices de `visits` | 🔴 P0 | 0.5h |
| S06-DB-03 | Criar políticas RLS para `visits` | 🔴 P0 | 1.5h |
| S06-DB-04 | Criar trigger: ao registrar resultado "Não compareceu", criar tarefa auto-reagendamento | 🟠 P1 | 1.5h |
| S06-DB-05 | Criar trigger: registrar visita em `lead_activities` | 🟠 P1 | 1h |
| S06-DB-06 | Criar constraint de conflito de agenda (verificação via função) | 🟠 P1 | 1.5h |

### 8.2 Server Actions — Visitas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S06-SA-01 | Schema Zod: `CreateVisitInput`, `UpdateVisitInput`, `RecordResultInput` | 🔴 P0 | 1h |
| S06-SA-02 | Server Action: `createVisit()` com verificação de conflito | 🔴 P0 | 2h |
| S06-SA-03 | Server Action: `confirmVisit()` | 🟠 P1 | 0.5h |
| S06-SA-04 | Server Action: `recordVisitResult()` (realizada/não compareceu/reagendou) | 🔴 P0 | 2h |
| S06-SA-05 | Server Action: `cancelVisit()` | 🟠 P1 | 0.5h |
| S06-SA-06 | Server Action: `rescheduleVisit()` (cria nova visita, marca atual como reagendada) | 🟠 P1 | 1.5h |

### 8.3 Queries — Visitas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S06-QR-01 | Query: `getVisits()` com filtros (data, vendedor, status) | 🔴 P0 | 1.5h |
| S06-QR-02 | Query: `getTodayVisits()` para dashboard e agenda do dia | 🔴 P0 | 0.5h |
| S06-QR-03 | Query: `getVisitsCalendarData()` — contagem por dia do mês | 🟠 P1 | 1h |
| S06-QR-04 | Query: `getPendingVisitResults()` — visitas passadas sem resultado | 🟠 P1 | 0.5h |
| S06-QR-05 | Query: `getLeadVisits()` para detalhe do lead | 🟠 P1 | 0.5h |

### 8.4 UI — Visitas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S06-UI-01 | Criar página `/visits` com lista cronológica | 🔴 P0 | 2h |
| S06-UI-02 | Criar componente `VisitList.tsx` com agrupamento por data | 🔴 P0 | 1.5h |
| S06-UI-03 | Criar modal `VisitForm.tsx` (agendar visita) | 🔴 P0 | 2h |
| S06-UI-04 | Criar modal `VisitResultForm.tsx` (registrar resultado) | 🔴 P0 | 1.5h |
| S06-UI-05 | Criar alerta de conflito de agenda no formulário | 🟠 P1 | 1h |
| S06-UI-06 | Criar seção de "Resultados Pendentes" com destaque | 🟠 P1 | 1h |
| S06-UI-07 | Integrar visitas no detalhe do lead | 🔴 P0 | 1h |
| S06-UI-08 | Criar componente `VisitCalendar.tsx` | 🟡 P2 | 3h |
| S06-UI-09 | Toggle Lista/Calendário | 🟡 P2 | 0.5h |
| S06-UI-10 | Responsividade completa | 🟠 P1 | 1.5h |

### Critério de Aceite Sprint 06

- [ ] Agendar visita vinculada a um lead e a um vendedor
- [ ] Sistema alerta conflito de agenda (mesmo vendedor, mesmo horário)
- [ ] Registrar resultado de visita (realizada, não compareceu, reagendou)
- [ ] Ao "Não compareceu", tarefa de reagendamento criada automaticamente
- [ ] Visitas passadas sem resultado aparecem em alerta
- [ ] ADMIN vê agenda de todos os vendedores
- [ ] SELLER vê apenas sua própria agenda
- [ ] Visitas integradas no detalhe do lead

---

## 9. SPRINT 07: NEGOCIAÇÕES

**Período:** Semana 7 (2026-07-23 a 2026-07-29)  
**Objetivo:** Módulo de negociações com histórico de propostas e fluxo de aprovação

### 9.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S07-DB-01 | Criar migration: tabela `negotiations` | 🔴 P0 | 1h |
| S07-DB-02 | Criar migration: tabela `negotiation_proposals` | 🔴 P0 | 0.5h |
| S07-DB-03 | Criar todos os índices | 🔴 P0 | 0.5h |
| S07-DB-04 | Criar políticas RLS para `negotiations` e `negotiation_proposals` | 🔴 P0 | 2h |
| S07-DB-05 | Criar trigger: registrar abertura/fechamento de negociação em `lead_activities` | 🟠 P1 | 1h |
| S07-DB-06 | Criar trigger: atualizar status do lead ao abrir negociação | 🟠 P1 | 1h |
| S07-DB-07 | Criar configuração de limite de desconto por empresa | 🟠 P1 | 1h |

### 9.2 Server Actions — Negociações

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S07-SA-01 | Schema Zod: `CreateNegotiationInput`, `AddProposalInput`, `CloseNegotiationInput` | 🔴 P0 | 1h |
| S07-SA-02 | Server Action: `createNegotiation()` | 🔴 P0 | 1.5h |
| S07-SA-03 | Server Action: `addProposal()` ao histórico | 🟠 P1 | 1h |
| S07-SA-04 | Server Action: `requestApproval()` — enviar para aprovação gerencial | 🟠 P1 | 1.5h |
| S07-SA-05 | Server Action: `approveNegotiation()` (ADMIN only) | 🟠 P1 | 1h |
| S07-SA-06 | Server Action: `rejectApproval()` (ADMIN only) | 🟠 P1 | 0.5h |
| S07-SA-07 | Server Action: `loseNegotiation()` com motivo | 🔴 P0 | 1h |

### 9.3 Queries — Negociações

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S07-QR-01 | Query: `getNegotiations()` com filtros | 🔴 P0 | 1.5h |
| S07-QR-02 | Query: `getNegotiationById()` com propostas | 🔴 P0 | 1h |
| S07-QR-03 | Query: `getPendingApprovals()` para ADMIN | 🟠 P1 | 0.5h |
| S07-QR-04 | Query: `getLeadNegotiations()` para detalhe do lead | 🟠 P1 | 0.5h |

### 9.4 UI — Negociações

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S07-UI-01 | Criar página `/negotiations` com lista agrupada | 🔴 P0 | 2h |
| S07-UI-02 | Criar seção "Aguardando Aprovação" com ação inline | 🟠 P1 | 1.5h |
| S07-UI-03 | Criar página `/negotiations/[id]` com detalhe + propostas | 🔴 P0 | 3h |
| S07-UI-04 | Criar componente `ProposalHistory.tsx` | 🔴 P0 | 1.5h |
| S07-UI-05 | Criar modal `NegotiationForm.tsx` (criar negociação) | 🔴 P0 | 2h |
| S07-UI-06 | Criar modal para adicionar proposta/contra-proposta | 🟠 P1 | 1h |
| S07-UI-07 | Criar modal de marcação como perdida (com motivo) | 🟠 P1 | 1h |
| S07-UI-08 | Integrar negociações no detalhe do lead | 🔴 P0 | 1h |
| S07-UI-09 | Botão "Fechar Venda" no detalhe da negociação (direciona para Sprint 08) | 🔴 P0 | 0.5h |

### Critério de Aceite Sprint 07

- [ ] Criar negociação vinculada a lead e visita
- [ ] Adicionar propostas ao histórico com direção (vendedor/cliente)
- [ ] Negociação com desconto acima do limite requer aprovação
- [ ] ADMIN aprova ou rejeita negociações pendentes
- [ ] Marcar negociação como perdida com motivo
- [ ] Histórico de propostas cronológico visível
- [ ] Negociações integradas no detalhe do lead

---

## 10. SPRINT 08: VENDAS E RELATÓRIOS BASE

**Período:** Semana 8 (2026-07-30 a 2026-08-05)  
**Objetivo:** Fechamento de vendas a partir de negociações, relatórios essenciais

### 10.1 Banco de Dados

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S08-DB-01 | Criar migration: tabela `sales` | 🔴 P0 | 1h |
| S08-DB-02 | Criar todos os índices de `sales` | 🔴 P0 | 0.5h |
| S08-DB-03 | Criar políticas RLS para `sales` | 🔴 P0 | 1.5h |
| S08-DB-04 | Criar trigger: ao fechar negociação, criar venda automaticamente | 🔴 P0 | 2h |
| S08-DB-05 | Criar trigger: ao criar venda, atualizar lead para "Convertido" | 🔴 P0 | 1h |
| S08-DB-06 | Criar trigger: registrar venda em `lead_activities` | 🟠 P1 | 0.5h |
| S08-DB-07 | Criar views/functions para agregação de relatórios básicos | 🟠 P1 | 2h |

### 10.2 Server Actions — Vendas

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S08-SA-01 | Server Action: `closeSaleFromNegotiation()` — fechar negociação e criar venda | 🔴 P0 | 2h |
| S08-SA-02 | Server Action: `confirmDelivery()` — confirmar entrega do veículo | 🟠 P1 | 1h |
| S08-SA-03 | Server Action: `cancelSale()` (ADMIN only) | 🟡 P2 | 1h |

### 10.3 UI — Vendas e Relatórios Base

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S08-UI-01 | Criar modal `CloseSaleForm.tsx` no detalhe da negociação | 🔴 P0 | 2.5h |
| S08-UI-02 | Criar página `/sales` com lista e KPIs básicos | 🔴 P0 | 2.5h |
| S08-UI-03 | Criar detalhe da venda (modal ou página expandida) | 🟠 P1 | 1.5h |
| S08-UI-04 | Botão "Confirmar Entrega" na venda | 🟠 P1 | 1h |
| S08-UI-05 | Criar estrutura da página `/reports` com tabs de relatórios | 🔴 P0 | 1h |
| S08-UI-06 | Criar relatório básico de Vendas (tabela + KPIs) | 🟠 P1 | 2h |
| S08-UI-07 | Criar relatório básico de Leads | 🟠 P1 | 1.5h |

### Critério de Aceite Sprint 08

- [ ] Botão "Fechar Venda" no detalhe da negociação abre modal com campos
- [ ] Ao fechar venda: negociação → "Fechada", venda criada, lead → "Convertido"
- [ ] Lead convertido é imutável (somente leitura)
- [ ] Lista de vendas exibe KPIs: total, volume, ticket médio
- [ ] ADMIN pode confirmar entrega de veículo
- [ ] Exportação CSV da lista de vendas funciona

---

## 11. SPRINT 09: DASHBOARD COMPLETO E RELATÓRIOS AVANÇADOS

**Período:** Semana 9 (2026-08-06 a 2026-08-12)  
**Objetivo:** Dashboard executivo completo, relatórios avançados com gráficos

### 11.1 Queries — Dashboard e Relatórios

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S09-QR-01 | Query: `getDashboardMetrics()` — todos os KPIs | 🔴 P0 | 2h |
| S09-QR-02 | Query: `getFunnelData()` — dados para gráfico de funil | 🔴 P0 | 1.5h |
| S09-QR-03 | Query: `getSellerRanking()` — ranking de vendedores | 🔴 P0 | 1h |
| S09-QR-04 | Query: `getOverdueTasks()` para dashboard | 🟠 P1 | 0.5h |
| S09-QR-05 | Query: `getPerformanceReport()` — tabela completa de performance | 🔴 P0 | 2h |
| S09-QR-06 | Query: `getConversionReport()` — taxa por etapa | 🟠 P1 | 1.5h |
| S09-QR-07 | Query: `getVisitsReport()` — taxa de comparecimento | 🟠 P1 | 1h |
| S09-QR-08 | Query: `getLossReasonsReport()` | 🟡 P2 | 1h |

### 11.2 UI — Dashboard

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S09-UI-01 | Instalar e configurar `recharts` | 🔴 P0 | 0.5h |
| S09-UI-02 | Criar página `/dashboard` completa — visão ADMIN | 🔴 P0 | 4h |
| S09-UI-03 | Criar visão de dashboard para SELLER | 🔴 P0 | 2h |
| S09-UI-04 | Criar componente `KpiCard.tsx` com variação vs período anterior | 🔴 P0 | 1h |
| S09-UI-05 | Criar componente `FunnelChart.tsx` | 🔴 P0 | 2h |
| S09-UI-06 | Criar componente `SellerRankingTable.tsx` | 🟠 P1 | 1.5h |
| S09-UI-07 | Criar componente `TodayAgenda.tsx` (visitas + tarefas do dia) | 🟠 P1 | 1.5h |
| S09-UI-08 | Criar painel de tarefas atrasadas no dashboard ADMIN | 🟠 P1 | 1h |

### 11.3 UI — Relatórios

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S09-UI-09 | Criar relatório completo de Performance | 🔴 P0 | 3h |
| S09-UI-10 | Criar relatório de Conversão com gráfico | 🟠 P1 | 2h |
| S09-UI-11 | Criar relatório de Visitas | 🟠 P1 | 1.5h |
| S09-UI-12 | Criar gráfico de Motivos de Perda | 🟡 P2 | 1.5h |
| S09-UI-13 | Implementar exportação CSV em todos os relatórios | 🟠 P1 | 2h |
| S09-UI-14 | Filtros de período e vendedor nos relatórios | 🟠 P1 | 1.5h |

### Critério de Aceite Sprint 09

- [ ] Dashboard ADMIN exibe todos os KPIs em tempo real
- [ ] Gráfico de funil de vendas funcional e interativo
- [ ] Ranking de vendedores com métricas completas
- [ ] Dashboard SELLER exibe agenda e métricas pessoais
- [ ] Relatório de Performance completo com exportação CSV
- [ ] Relatório de Conversão com gráficos
- [ ] Filtros de período funcionam em todos os relatórios

---

## 12. SPRINT 10: CONFIGURAÇÕES COMPLETAS E POLIMENTO

**Período:** Semana 10 (2026-08-13 a 2026-08-19)  
**Objetivo:** Configurações completas, notificações, polish geral da UI

### 12.1 Configurações

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S10-01 | Completar `/settings/notifications` com checkboxes de preferência | 🟠 P1 | 2h |
| S10-02 | Criar `/settings/account` (minha conta: nome, foto, senha) | 🟠 P1 | 2h |
| S10-03 | Upload de avatar de usuário (Storage) | 🟡 P2 | 1.5h |
| S10-04 | Configuração de limite de desconto para aprovação | 🟠 P1 | 1.5h |

### 12.2 Sistema de Notificações

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S10-05 | Criar Server Action: `createNotification()` (uso interno) | 🟠 P1 | 1h |
| S10-06 | Integrar notificações em eventos: novo lead atribuído, tarefa atrasada, aprovação pendente | 🟠 P1 | 3h |
| S10-07 | Criar componente de sino de notificações no header | 🟠 P1 | 2h |
| S10-08 | Marcar notificações como lidas | 🟡 P2 | 1h |
| S10-09 | Supabase Realtime para notificações em tempo real | 🟡 P2 | 2h |

### 12.3 Polish e UX

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S10-10 | Revisar todos os estados vazios (empty states) da aplicação | 🟠 P1 | 2h |
| S10-11 | Revisar todos os estados de erro e loading | 🟠 P1 | 2h |
| S10-12 | Implementar skeleton loaders nas páginas principais | 🟡 P2 | 2h |
| S10-13 | Verificar responsividade de todas as telas em 375px, 768px, 1280px | 🔴 P0 | 4h |
| S10-14 | Verificar acessibilidade básica (contrast, focus, aria-labels) | 🟠 P1 | 2h |
| S10-15 | Corrigir todos os erros TypeScript | 🔴 P0 | 2h |

### Critério de Aceite Sprint 10

- [ ] Todas as configurações (empresa, usuários, pipeline, notificações, conta) funcionais
- [ ] Notificações aparecem em tempo real no sino do header
- [ ] Todos os estados vazios têm UI adequada
- [ ] Aplicação funcional em mobile (375px) em todos os módulos principais
- [ ] Zero erros TypeScript no build

---

## 13. SPRINT 11: QA, PERFORMANCE E DEPLOY PRODUÇÃO

**Período:** Semana 11 (2026-08-20 a 2026-08-26)  
**Objetivo:** Qualidade de código, performance, segurança e deploy em produção

### 13.1 Qualidade e Testes

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S11-QA-01 | Testes das Server Actions críticas (createLead, closeSale, moveStage) | 🔴 P0 | 4h |
| S11-QA-02 | Testar todas as políticas RLS com usuários de diferentes perfis | 🔴 P0 | 4h |
| S11-QA-03 | Testar isolamento multiempresa (dados entre empresas) | 🔴 P0 | 2h |
| S11-QA-04 | Testar fluxo completo Lead → Visita → Negociação → Venda | 🔴 P0 | 3h |
| S11-QA-05 | Testar edge cases: lead duplicado, conflito de visita, desconto acima do limite | 🟠 P1 | 3h |
| S11-QA-06 | Instalar e configurar Sentry para monitoramento de erros | 🟠 P1 | 2h |

### 13.2 Performance

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S11-PERF-01 | Auditoria Lighthouse em todas as páginas principais | 🟠 P1 | 2h |
| S11-PERF-02 | Analisar e otimizar bundle size (dynamic imports) | 🟠 P1 | 2h |
| S11-PERF-03 | Verificar queries N+1 no dashboard e pipeline | 🔴 P0 | 2h |
| S11-PERF-04 | Verificar e otimizar índices do banco com EXPLAIN ANALYZE | 🟠 P1 | 3h |
| S11-PERF-05 | Implementar loading states e Suspense boundaries | 🟠 P1 | 2h |

### 13.3 Segurança

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S11-SEC-01 | Verificar headers de segurança HTTP configurados | 🔴 P0 | 1h |
| S11-SEC-02 | Executar `npm audit` e corrigir vulnerabilidades críticas | 🔴 P0 | 2h |
| S11-SEC-03 | Verificar que `SUPABASE_SERVICE_ROLE_KEY` nunca exposta ao cliente | 🔴 P0 | 1h |
| S11-SEC-04 | Revisar todas as Server Actions com validação Zod | 🔴 P0 | 3h |
| S11-SEC-05 | Testar acesso com usuário desativado (deve ser bloqueado) | 🔴 P0 | 1h |

### 13.4 Deploy Produção

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S11-DEPLOY-01 | Criar projeto Supabase produção e aplicar todas as migrations | 🔴 P0 | 2h |
| S11-DEPLOY-02 | Configurar variáveis de ambiente em produção (Vercel) | 🔴 P0 | 1h |
| S11-DEPLOY-03 | Deploy inicial em produção e smoke test | 🔴 P0 | 2h |
| S11-DEPLOY-04 | Configurar domínio customizado (app.autocrm.com.br) | 🟠 P1 | 1h |
| S11-DEPLOY-05 | Configurar monitoramento de uptime (Uptime Robot) | 🟠 P1 | 1h |
| S11-DEPLOY-06 | Criar empresa de teste em produção e validar fluxo completo | 🔴 P0 | 2h |

### Critério de Aceite Sprint 11

- [ ] Fluxo completo testado em produção sem erros
- [ ] RLS validado: usuário de empresa A não acessa dados de empresa B
- [ ] Score Lighthouse > 80 em Performance
- [ ] Zero vulnerabilidades críticas (npm audit)
- [ ] Sentry configurado e capturando erros
- [ ] Uptime monitor ativo com alertas configurados

---

## 14. SPRINT 12: BETA FECHADO E ESTABILIZAÇÃO

**Período:** Semana 12 (2026-08-27 a 2026-09-02)  
**Objetivo:** Onboarding de 5-10 empresas beta, coleta de feedback, correção de bugs

### 14.1 Onboarding

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S12-01 | Criar wizard de configuração inicial para nova empresa | 🔴 P0 | 4h |
| S12-02 | Criar tela de onboarding com tutorial interativo básico | 🟡 P2 | 3h |
| S12-03 | Criar documentação de usuário básica (FAQ interno) | 🟠 P1 | 4h |
| S12-04 | Criar conta SUPER_ADMIN e testar criação de empresas beta | 🔴 P0 | 1h |
| S12-05 | Onboarding das 5-10 primeiras empresas beta manualmente | 🔴 P0 | 4h |

### 14.2 Monitoramento e Correção

| # | Tarefa | Prioridade | Estimativa |
|---|---|---|---|
| S12-06 | Monitoramento ativo dos primeiros dias de uso real | 🔴 P0 | Contínuo |
| S12-07 | Correção de bugs críticos reportados pelos beta testers | 🔴 P0 | 8h |
| S12-08 | Correção de bugs importantes (P1) reportados | 🟠 P1 | 4h |
| S12-09 | Coleta de feedback estruturado (formulário NPS) | 🟠 P1 | 2h |

### Critério de Aceite Sprint 12 (= Critério de Lançamento)

- [ ] 5 empresas beta ativas usando o sistema
- [ ] Nenhum bug bloqueador conhecido
- [ ] NPS inicial acima de 30
- [ ] Uptime de 99.9% nos primeiros 7 dias
- [ ] Todas as funcionalidades do MVP operacionais

---

## 15. DEPENDÊNCIAS

### 15.1 Grafo de Dependências entre Sprints

```
Pré-Sprint
    │
    ▼
Sprint 01 (Auth + DB Base)
    │
    ▼
Sprint 02 (Multiempresa + Usuários)
    │
    ├──► Sprint 03 (Leads) ──► Sprint 04 (Pipeline)
    │                                   │
    │                                   ▼
    │                          Sprint 05 (Tarefas) ──► Sprint 06 (Visitas)
    │                                                          │
    │                                                          ▼
    │                                                 Sprint 07 (Negociações)
    │                                                          │
    │                                                          ▼
    │                                                 Sprint 08 (Vendas)
    │                                                          │
    └──────────────────────────────────────────────────────────┤
                                                               ▼
                                                      Sprint 09 (Dashboard)
                                                               │
                                                               ▼
                                                      Sprint 10 (Config + Polish)
                                                               │
                                                               ▼
                                                      Sprint 11 (QA + Deploy)
                                                               │
                                                               ▼
                                                      Sprint 12 (Beta)
```

### 15.2 Dependências Externas

| Dependência | Tipo | Sprint Afetada | Mitigação |
|---|---|---|---|
| Conta Supabase Pro | Serviço pago | Pré-Sprint | Contratar antes do início |
| Conta Vercel Pro | Serviço pago | Pré-Sprint | Contratar antes do início |
| Domínio customizado | DNS | Sprint 11 | Registrar no início do projeto |
| Certificado SSL | Automático (Vercel) | Sprint 11 | Incluso na Vercel |

---

## 16. RISCOS E MITIGAÇÕES

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| RLS com bug permitindo acesso cross-tenant | Baixa | Crítico | Testes dedicados S11-QA-03; revisão em pares das políticas |
| Performance lenta no pipeline com muitos leads | Média | Alto | Paginação virtual no kanban; índices corretos desde S04 |
| Drag-and-drop com comportamento inconsistente em mobile | Alta | Médio | Implementar fallback (botão "Mover para") antes do drag |
| Supabase Realtime com latência alta | Baixa | Médio | Feature de notificações degrada graciosamente sem realtime |
| Migrations com erros em produção | Baixa | Alto | Testar todas as migrations em staging antes de aplicar em prod |
| Sprint atrasa por complexidade técnica | Média | Médio | Buffer de 3 dias ao final do projeto (semana 12 tem capacidade) |
| Feedback beta exige mudanças arquiteturais | Baixa | Alto | Documentação completa garante decisões corretas desde o início |

---

## 17. CRITÉRIOS DE ACEITE GLOBAL (LAUNCH CHECKLIST)

### Funcionalidade
- [ ] Todos os 12 módulos do MVP funcionando em produção
- [ ] Fluxo completo Lead → Pipeline → Visita → Negociação → Venda funcionando sem perda de dados
- [ ] Criação automática de tarefas em eventos-chave (atribuição, não comparecimento)
- [ ] Dashboard exibe dados corretos para ADMIN e SELLER
- [ ] Relatórios com exportação CSV funcionando

### Segurança
- [ ] Isolamento de dados entre empresas validado
- [ ] Nenhuma rota acessível sem autenticação
- [ ] RLS testada em todos os perfis
- [ ] Headers de segurança HTTP configurados
- [ ] Zero segredos expostos no código (verificado com git-secrets)

### Performance
- [ ] FCP < 2s em conexão 4G simulada
- [ ] API responses < 500ms em P95
- [ ] Bundle JS < 500KB gzipped na página de dashboard

### Qualidade
- [ ] Zero erros TypeScript no build de produção
- [ ] ESLint sem warnings críticos
- [ ] Sem erros no console do browser em fluxo normal

### Operacional
- [ ] Deploy automático funcionando (push → produção)
- [ ] Monitoramento de uptime ativo
- [ ] Sentry capturando erros
- [ ] Backup de banco configurado no Supabase
- [ ] Runbook de incidentes documentado

---

*Roadmap aprovado em 2026-06-01. Revisões de escopo requerem aprovação do Product Owner. Velocidade real pode variar — ajustar cronograma após Sprint 01 com dados reais de velocity.*
