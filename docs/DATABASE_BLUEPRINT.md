# DATABASE BLUEPRINT — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Desenvolvimento  
**Nota:** Este documento descreve a modelagem de dados. Nenhum SQL de criação é gerado aqui — apenas documentação da estrutura.

---

## SUMÁRIO

1. Visão Geral do Modelo
2. Diagrama de Relacionamentos
3. Tabelas de Plataforma
4. Tabelas de Empresa
5. Tabelas de CRM
6. Tabelas Auxiliares
7. Índices
8. Constraints
9. Estratégia de Auditoria
10. Enums e Tipos

---

## 1. VISÃO GERAL DO MODELO

### 1.1 Princípios da Modelagem

O banco de dados do AutoCRM segue os seguintes princípios:

**UUID como PK:** Todos os identificadores primários são UUIDs v4 gerados pelo PostgreSQL. Isso garante unicidade global, elimina colisões em cenários de inserção concorrente e evita ataques de enumeração via IDs sequenciais.

**company_id em todas as tabelas operacionais:** O isolamento multiempresa é implementado a nível de dado, com `company_id` como foreign key em toda tabela que contém dados de negócio. Isso permite tanto isolamento por RLS quanto queries diretas por tenant quando necessário.

**Timestamps completos:** Toda tabela possui `created_at` e `updated_at` com timezone. Tabelas principais têm adicionalmente `deleted_at` para soft delete.

**Soft delete para dados de negócio:** Registros críticos (leads, negociações, vendas, usuários) nunca são deletados fisicamente. O campo `deleted_at` indica exclusão lógica. Queries padrão sempre filtram `WHERE deleted_at IS NULL`.

**Imutabilidade de auditoria:** A tabela `audit_logs` não tem políticas de UPDATE ou DELETE. Registros são apenas inseridos, nunca modificados.

**Desnormalização estratégica:** Campos como `seller_name`, `lead_name` são desnormalizados em algumas tabelas de leitura frequente para evitar joins excessivos em relatórios.

### 1.2 Schemas Utilizados

O banco usa dois schemas principais:

**`public`:** Tabelas operacionais (empresas, usuários, leads, etc.)  
**`auth`:** Gerenciado pelo Supabase Auth — tabela `users` da plataforma de autenticação

---

## 2. DIAGRAMA DE RELACIONAMENTOS

```
┌─────────────┐
│  companies  │
│─────────────│
│ id (PK)     │◄──────────────────────────────────────────────────┐
│ name        │                                                   │
│ ...         │                                                   │
└─────────────┘                                                   │
       │                                                          │
       │ 1:N                                                      │
       ▼                                                          │
┌─────────────┐     ┌─────────────────┐                         │
│   profiles  │     │ pipeline_stages │                         │
│─────────────│     │─────────────────│                         │
│ id (PK)     │     │ id (PK)         │                         │
│ company_id  │     │ company_id (FK) │                         │
│ role        │     │ name            │                         │
│ ...         │     │ position        │                         │
└─────────────┘     └─────────────────┘                         │
       │                    │                                    │
       │ 1:N (assigned_to)  │ N:1 (current_stage)              │
       ▼                    ▼                                    │
┌─────────────────────────────────────────────┐                 │
│                   leads                      │                 │
│─────────────────────────────────────────────│                 │
│ id (PK)                                      │                 │
│ company_id (FK) ──────────────────────────────────────────────┘
│ assigned_to (FK → profiles.id)               │
│ current_stage_id (FK → pipeline_stages.id)   │
│ status                                        │
│ name, phone, email                           │
│ ...                                          │
└─────────────────────────────────────────────┘
       │
       │ 1:N (lead_id)          1:N (lead_id)         1:N (lead_id)
       │                             │                      │
       ▼                             ▼                      ▼
┌───────────┐              ┌──────────────┐        ┌─────────────┐
│   tasks   │              │   visits     │        │negotiations │
│───────────│              │──────────────│        │─────────────│
│ id (PK)   │              │ id (PK)      │        │ id (PK)     │
│ lead_id   │              │ lead_id (FK) │        │ lead_id(FK) │
│ company_id│              │ company_id   │        │ company_id  │
│ ...       │              │ ...          │        │ ...         │
└───────────┘              └──────────────┘        └─────────────┘
                                                          │
                                                          │ 1:1 (on close)
                                                          ▼
                                                   ┌─────────────┐
                                                   │    sales    │
                                                   │─────────────│
                                                   │ id (PK)     │
                                                   │neg_id (FK)  │
                                                   │ lead_id(FK) │
                                                   │ company_id  │
                                                   │ ...         │
                                                   └─────────────┘

Todas as tabelas acima → audit_logs (via trigger)
```

---

## 3. TABELAS DE PLATAFORMA

### 3.1 Tabela: `companies`

Armazena cada empresa (revenda de veículos) cadastrada na plataforma. Criada pelo SUPER_ADMIN.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK, DEFAULT gen_random_uuid() | Identificador único |
| `name` | text | NOT NULL, LENGTH(2, 200) | Nome da empresa |
| `slug` | text | UNIQUE, NOT NULL | URL-friendly identifier (ex: "revenda-xyz") |
| `cnpj` | text | UNIQUE, NULL | CNPJ (somente dígitos) |
| `phone` | text | NULL | Telefone principal |
| `email` | text | NULL | E-mail de contato |
| `address` | text | NULL | Endereço completo |
| `city` | text | NULL | Cidade |
| `state` | text | NULL, LENGTH(2, 2) | Estado (UF) |
| `logo_url` | text | NULL | URL do logo no Supabase Storage |
| `timezone` | text | NOT NULL, DEFAULT 'America/Sao_Paulo' | Fuso horário |
| `plan` | text | NOT NULL, DEFAULT 'trial' | Plano ativo: 'trial', 'basic', 'pro', 'enterprise' |
| `plan_expires_at` | timestamptz | NULL | Data de expiração do plano (NULL = ativo indefinidamente) |
| `max_users` | integer | NOT NULL, DEFAULT 5 | Limite de usuários por empresa no plano |
| `is_active` | boolean | NOT NULL, DEFAULT true | Se a empresa está ativa na plataforma |
| `settings` | jsonb | NOT NULL, DEFAULT '{}' | Configurações extras (notificações, etc.) |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | Criação |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | Última atualização |
| `deleted_at` | timestamptz | NULL | Soft delete |

**Observações:**
- `slug` é gerado automaticamente a partir do nome na criação, pode ser editado manualmente
- `settings` armazena configurações em JSONB para evitar schema migrations em customizações menores
- `plan_expires_at` nulo em combinação com `is_active = true` = empresa ativa sem expiração

---

### 3.2 Tabela: `profiles`

Extensão da tabela `auth.users` do Supabase Auth. Armazena dados adicionais do usuário específicos da aplicação.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK, FK → auth.users(id) ON DELETE CASCADE | Mesmo ID do Supabase Auth |
| `company_id` | uuid | FK → companies(id), NULL | Empresa do usuário (NULL apenas para SUPER_ADMIN) |
| `full_name` | text | NOT NULL | Nome completo |
| `email` | text | NOT NULL | E-mail (espelho do auth.users.email) |
| `phone` | text | NULL | Telefone de contato |
| `role` | user_role | NOT NULL | Perfil: 'super_admin', 'admin', 'sdr', 'seller' |
| `avatar_url` | text | NULL | URL do avatar no Storage |
| `is_active` | boolean | NOT NULL, DEFAULT true | Se o usuário pode fazer login |
| `last_login_at` | timestamptz | NULL | Último login bem-sucedido |
| `notification_settings` | jsonb | NOT NULL, DEFAULT '{}' | Preferências de notificação |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | Criação |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | Última atualização |

**Observações:**
- `id` é o mesmo UUID do `auth.users` — não é gerado aqui
- Quando `auth.users` é deletado, `profiles` também é deletado (CASCADE)
- Para desativar um usuário, usa-se `is_active = false` (nunca deletar)
- `role` e `company_id` são espelhados no JWT `app_metadata` para acesso rápido

---

### 3.3 Tabela: `user_companies` (Múltiplas Empresas)

Permite que um usuário esteja vinculado a múltiplas empresas (ex: ADMIN de rede de concessionárias).

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `user_id` | uuid | FK → profiles(id) ON DELETE CASCADE | |
| `company_id` | uuid | FK → companies(id) ON DELETE CASCADE | |
| `role` | user_role | NOT NULL | Perfil específico nesta empresa |
| `is_primary` | boolean | NOT NULL, DEFAULT false | Empresa principal do usuário |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |

**Unique constraint:** `(user_id, company_id)` — usuário só pode estar uma vez em cada empresa.

---

## 4. TABELAS DE CONFIGURAÇÃO POR EMPRESA

### 4.1 Tabela: `pipeline_stages`

Etapas configuráveis do pipeline de cada empresa.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK → companies(id) NOT NULL | |
| `name` | text | NOT NULL, LENGTH(2, 100) | Nome da etapa |
| `description` | text | NULL | Descrição opcional |
| `position` | integer | NOT NULL | Ordem da etapa (começa em 1) |
| `color` | text | NULL | Cor hex para a etapa no kanban |
| `is_default_entry` | boolean | NOT NULL, DEFAULT false | Etapa inicial ao criar um lead |
| `is_won` | boolean | NOT NULL, DEFAULT false | Etapa de lead ganho/convertido |
| `is_lost` | boolean | NOT NULL, DEFAULT false | Etapa de lead perdido |
| `requires_negotiation` | boolean | NOT NULL, DEFAULT false | Exige negociação ativa para entrar |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |

**Unique constraint:** `(company_id, position)` — sem duas etapas na mesma posição.  
**Unique constraint:** `(company_id, name)` — sem duas etapas com mesmo nome.  
**Check constraint:** Apenas um `is_default_entry = true` por `company_id` (implementado via trigger).

---

## 5. TABELAS DE CRM

### 5.1 Tabela: `leads`

Tabela central do CRM. Armazena todos os potenciais clientes.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK → companies(id) NOT NULL | |
| `current_stage_id` | uuid | FK → pipeline_stages(id) NULL | Etapa atual no pipeline |
| `assigned_to` | uuid | FK → profiles(id) NULL | Vendedor responsável |
| `created_by` | uuid | FK → profiles(id) NOT NULL | Quem criou o lead |
| `name` | text | NOT NULL, LENGTH(2, 200) | Nome do cliente |
| `phone` | text | NOT NULL | Telefone principal (somente dígitos) |
| `phone_secondary` | text | NULL | Telefone secundário |
| `email` | text | NULL | E-mail |
| `cpf` | text | NULL | CPF (somente dígitos) |
| `status` | lead_status | NOT NULL, DEFAULT 'novo' | Status atual |
| `interest_vehicle` | text | NULL | Veículo de interesse |
| `interest_year_from` | smallint | NULL | Ano mínimo do veículo desejado |
| `interest_year_to` | smallint | NULL | Ano máximo do veículo desejado |
| `payment_method` | payment_method | NULL | Forma de pagamento preferida |
| `has_trade_in` | boolean | NULL | Possui veículo para troca |
| `trade_in_vehicle` | text | NULL | Descrição do veículo para troca |
| `trade_in_estimated_value` | decimal(12,2) | NULL | Valor estimado da troca |
| `budget` | decimal(12,2) | NULL | Budget/faixa de preço informada |
| `urgency` | text | NULL | Urgência percebida ('baixa', 'media', 'alta') |
| `origin` | text | NULL | Origem do lead ('visita_fisica', 'telefone', 'indicacao', 'portal', 'site', 'outro') |
| `origin_detail` | text | NULL | Detalhe da origem (ex: nome de quem indicou) |
| `quality_score` | smallint | NULL, CHECK(0-10) | Score de qualificação calculado (0-10) |
| `notes` | text | NULL | Observações iniciais |
| `last_activity_at` | timestamptz | NULL | Timestamp da última atividade (desnormalizado) |
| `last_activity_type` | text | NULL | Tipo da última atividade (desnormalizado) |
| `lost_reason` | loss_reason | NULL | Motivo de perda (quando status = 'perdido') |
| `lost_reason_notes` | text | NULL | Observações sobre a perda |
| `lost_at` | timestamptz | NULL | Quando foi marcado como perdido |
| `converted_at` | timestamptz | NULL | Quando foi convertido em venda |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `deleted_at` | timestamptz | NULL | Soft delete |

**Observações:**
- `phone` é indexado para detecção de duplicatas
- `last_activity_at` e `last_activity_type` são atualizados por trigger quando tarefas, visitas ou negociações são criadas/atualizadas
- `quality_score` é calculado na aplicação baseado nos campos de qualificação preenchidos

---

### 5.2 Tabela: `lead_activities`

Log de todas as atividades de um lead (timeline). Imutável após inserção.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `lead_id` | uuid | FK → leads(id) ON DELETE CASCADE NOT NULL | |
| `user_id` | uuid | FK → profiles(id) NULL | Quem executou a ação |
| `type` | text | NOT NULL | Tipo: 'lead_created', 'status_changed', 'assigned', 'note_added', 'task_created', 'visit_scheduled', 'visit_result', 'negotiation_opened', 'negotiation_closed', 'sale_created', 'stage_changed' |
| `title` | text | NOT NULL | Título resumido da atividade |
| `content` | text | NULL | Conteúdo detalhado (nota, observação) |
| `metadata` | jsonb | NULL | Dados extras (ex: stage anterior → atual, valor da negociação) |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |

---

### 5.3 Tabela: `tasks`

Tarefas e compromissos vinculados a leads.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `lead_id` | uuid | FK → leads(id) NULL | Lead vinculado (pode ser tarefa sem lead em v2) |
| `assigned_to` | uuid | FK → profiles(id) NOT NULL | Responsável |
| `created_by` | uuid | FK → profiles(id) NOT NULL | Criador |
| `title` | text | NOT NULL, LENGTH(3, 200) | Título da tarefa |
| `description` | text | NULL | Descrição detalhada |
| `type` | text | NOT NULL, DEFAULT 'manual' | 'manual', 'auto_first_contact', 'auto_followup', 'auto_visit_confirm', 'auto_reschedule' |
| `status` | task_status | NOT NULL, DEFAULT 'pendente' | Status atual |
| `priority` | task_priority | NOT NULL, DEFAULT 'media' | Prioridade |
| `due_date` | date | NULL | Data de vencimento |
| `due_time` | time | NULL | Hora de vencimento |
| `completed_at` | timestamptz | NULL | Quando foi concluída |
| `completed_by` | uuid | FK → profiles(id) NULL | Quem concluiu |
| `completion_notes` | text | NULL | Observações ao concluir |
| `cancelled_at` | timestamptz | NULL | Quando foi cancelada |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |

---

### 5.4 Tabela: `visits`

Visitas agendadas e realizadas de clientes à revenda.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `lead_id` | uuid | FK → leads(id) NOT NULL | Lead da visita |
| `seller_id` | uuid | FK → profiles(id) NOT NULL | Vendedor responsável |
| `scheduled_by` | uuid | FK → profiles(id) NOT NULL | Quem agendou |
| `scheduled_at` | timestamptz | NOT NULL | Data e hora agendada |
| `duration_minutes` | integer | NOT NULL, DEFAULT 60 | Duração estimada em minutos |
| `location` | text | NULL | Local (ex: "Loja Unidade Centro") |
| `vehicles_to_show` | text[] | NULL | Lista de veículos a mostrar |
| `notes` | text | NULL | Observações de preparação |
| `status` | visit_status | NOT NULL, DEFAULT 'agendada' | Status atual |
| `confirmation_notes` | text | NULL | Notas de confirmação (pré-visita) |
| `result_notes` | text | NULL | Resultado da visita (mínimo 20 chars se 'realizada') |
| `result_recorded_at` | timestamptz | NULL | Quando resultado foi registrado |
| `result_recorded_by` | uuid | FK → profiles(id) NULL | Quem registrou o resultado |
| `no_show_reason` | text | NULL | Motivo de não comparecimento |
| `rescheduled_to` | uuid | FK → visits(id) NULL | Se reagendada, aponta para nova visita |
| `cancelled_at` | timestamptz | NULL | Quando cancelada |
| `cancelled_reason` | text | NULL | Motivo do cancelamento |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |

**Observações:**
- `rescheduled_to` cria um grafo de visitas reagendadas, permitindo rastrear histórico completo
- Check constraint: se `status = 'realizada'`, `result_notes` deve ter pelo menos 20 caracteres

---

### 5.5 Tabela: `negotiations`

Negociações formais de compra de veículos com o cliente.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `lead_id` | uuid | FK → leads(id) NOT NULL | Lead da negociação |
| `seller_id` | uuid | FK → profiles(id) NOT NULL | Vendedor responsável |
| `visit_id` | uuid | FK → visits(id) NULL | Visita que originou a negociação |
| `created_by` | uuid | FK → profiles(id) NOT NULL | Quem criou |
| `vehicle` | text | NOT NULL | Veículo em negociação |
| `vehicle_year` | smallint | NULL | Ano do veículo |
| `vehicle_color` | text | NULL | Cor do veículo |
| `vehicle_plate` | text | NULL | Placa (se semi-novo identificado) |
| `list_price` | decimal(12,2) | NULL | Preço de tabela |
| `proposed_price` | decimal(12,2) | NOT NULL | Valor proposto pelo vendedor |
| `final_price` | decimal(12,2) | NULL | Valor final acordado (preenchido ao fechar) |
| `discount_amount` | decimal(12,2) | NULL | Desconto em reais |
| `discount_percent` | decimal(5,2) | NULL | Desconto em percentual |
| `payment_method` | payment_method | NOT NULL | Forma de pagamento |
| `installments` | smallint | NULL | Número de parcelas (se financiamento) |
| `down_payment` | decimal(12,2) | NULL | Valor de entrada |
| `trade_in_vehicle` | text | NULL | Veículo de troca (se houver) |
| `trade_in_value` | decimal(12,2) | NULL | Valor aceito na troca |
| `extras_included` | text | NULL | Extras incluídos (ex: "IPVA 2027, tanque cheio") |
| `status` | negotiation_status | NOT NULL, DEFAULT 'aberta' | Status atual |
| `approval_requested_at` | timestamptz | NULL | Quando aprovação gerencial foi solicitada |
| `approved_by` | uuid | FK → profiles(id) NULL | Gestor que aprovou |
| `approved_at` | timestamptz | NULL | Quando aprovado |
| `approval_notes` | text | NULL | Notas de aprovação/recusa |
| `lost_reason` | loss_reason | NULL | Motivo de perda |
| `lost_reason_notes` | text | NULL | Observações sobre a perda |
| `lost_at` | timestamptz | NULL | Quando marcada como perdida |
| `closed_at` | timestamptz | NULL | Quando fechada (ganho) |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |

---

### 5.6 Tabela: `negotiation_proposals`

Histórico de propostas e contra-propostas durante uma negociação.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `negotiation_id` | uuid | FK → negotiations(id) NOT NULL | |
| `proposed_by` | uuid | FK → profiles(id) NULL | Usuário que registrou (null = proposta do cliente) |
| `direction` | text | NOT NULL | 'seller_to_client' ou 'client_to_seller' |
| `price` | decimal(12,2) | NOT NULL | Valor proposto |
| `payment_method` | payment_method | NULL | Forma de pagamento proposta |
| `down_payment` | decimal(12,2) | NULL | Entrada proposta |
| `installments` | smallint | NULL | Parcelas propostas |
| `extras` | text | NULL | Extras propostos |
| `notes` | text | NULL | Observações livres |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |

---

### 5.7 Tabela: `sales`

Vendas concretizadas. Geradas automaticamente ao fechar uma negociação.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `negotiation_id` | uuid | FK → negotiations(id) UNIQUE NOT NULL | Negociação que originou (1:1) |
| `lead_id` | uuid | FK → leads(id) NOT NULL | Lead do cliente |
| `seller_id` | uuid | FK → profiles(id) NOT NULL | Vendedor |
| `vehicle` | text | NOT NULL | Veículo vendido |
| `vehicle_year` | smallint | NULL | Ano |
| `vehicle_color` | text | NULL | Cor |
| `vehicle_plate` | text | NULL | Placa |
| `vehicle_chassis` | text | NULL | Chassi |
| `final_price` | decimal(12,2) | NOT NULL | Valor final da venda |
| `down_payment` | decimal(12,2) | NULL | Entrada |
| `trade_in_value` | decimal(12,2) | NULL | Valor da troca |
| `payment_method` | payment_method | NOT NULL | Forma de pagamento |
| `installments` | smallint | NULL | Parcelas |
| `extras_included` | text | NULL | Extras incluídos |
| `status` | sale_status | NOT NULL, DEFAULT 'pendente_entrega' | Status |
| `closed_at` | timestamptz | NOT NULL | Data de fechamento (da negociação) |
| `expected_delivery_at` | date | NULL | Data prevista de entrega |
| `delivered_at` | timestamptz | NULL | Data real de entrega |
| `delivery_confirmed_by` | uuid | FK → profiles(id) NULL | Quem confirmou entrega |
| `delivery_notes` | text | NULL | Observações de entrega |
| `cancelled_at` | timestamptz | NULL | Quando cancelada |
| `cancelled_reason` | text | NULL | Motivo do cancelamento |
| `cancelled_by` | uuid | FK → profiles(id) NULL | Quem cancelou |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |
| `updated_at` | timestamptz | NOT NULL, DEFAULT now() | |

---

## 6. TABELAS AUXILIARES

### 6.1 Tabela: `audit_logs`

Registro imutável de todas as operações no sistema. Populada via triggers PostgreSQL.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | bigserial | PK | ID sequencial para ordenação cronológica |
| `company_id` | uuid | NULL, FK → companies(id) | Empresa (NULL para operações de plataforma) |
| `table_name` | text | NOT NULL | Nome da tabela afetada |
| `record_id` | uuid | NULL | ID do registro afetado |
| `action` | audit_action | NOT NULL | Tipo de ação: INSERT, UPDATE, DELETE, LOGIN, etc. |
| `old_data` | jsonb | NULL | Dados antes da mudança (NULL para INSERT) |
| `new_data` | jsonb | NULL | Dados após a mudança (NULL para DELETE) |
| `changed_fields` | text[] | NULL | Lista de campos que mudaram (para UPDATE) |
| `changed_by` | uuid | NULL, FK → auth.users(id) | Usuário que executou a ação |
| `changed_by_email` | text | NULL | E-mail do usuário (desnormalizado) |
| `changed_by_role` | text | NULL | Perfil do usuário no momento da ação |
| `ip_address` | inet | NULL | IP da requisição |
| `user_agent` | text | NULL | User agent do browser |
| `session_id` | text | NULL | ID da sessão do Supabase |
| `severity` | text | NOT NULL, DEFAULT 'INFO' | 'INFO', 'WARNING', 'ERROR' |
| `notes` | text | NULL | Notas adicionais (ex: razão de operação administrativa) |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | Timestamp da ação |

**Observações:**
- Usa `bigserial` em vez de UUID como PK para melhor performance em queries de range (WHERE created_at BETWEEN ...)
- `changed_fields` é calculado automaticamente no trigger comparando `old_data` e `new_data`
- Não há `updated_at` — registros de auditoria são imutáveis
- Não há soft delete — registros de auditoria nunca são "deletados" logicamente
- Particionamento por data pode ser necessário em escala (ver TECH_BIBLE.md § 14.3)

---

### 6.2 Tabela: `notifications`

Notificações in-app para usuários.

| Campo | Tipo | Constraints | Descrição |
|---|---|---|---|
| `id` | uuid | PK | |
| `company_id` | uuid | FK NOT NULL | |
| `user_id` | uuid | FK → profiles(id) NOT NULL | Destinatário |
| `type` | text | NOT NULL | 'new_lead', 'task_overdue', 'visit_today', 'approval_needed', 'lead_assigned', etc. |
| `title` | text | NOT NULL | Título curto |
| `body` | text | NULL | Corpo da mensagem |
| `entity_type` | text | NULL | Tipo da entidade relacionada: 'lead', 'task', 'visit', 'negotiation' |
| `entity_id` | uuid | NULL | ID da entidade relacionada |
| `action_url` | text | NULL | Rota relativa para ação (ex: '/leads/uuid') |
| `is_read` | boolean | NOT NULL, DEFAULT false | Se foi lida |
| `read_at` | timestamptz | NULL | Quando foi lida |
| `created_at` | timestamptz | NOT NULL, DEFAULT now() | |

**Retenção:** Notificações lidas há mais de 30 dias são deletadas por job de manutenção.

---

## 7. ÍNDICES

### 7.1 Índices da Tabela `companies`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `companies_pkey` | `id` | BTREE (PK) | PK padrão |
| `companies_slug_idx` | `slug` | BTREE UNIQUE | Lookup por slug na URL |
| `companies_cnpj_idx` | `cnpj` | BTREE UNIQUE (partial WHERE cnpj IS NOT NULL) | Verificação de CNPJ único |
| `companies_active_idx` | `is_active, deleted_at` | BTREE | Listagem de empresas ativas |

### 7.2 Índices da Tabela `profiles`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `profiles_pkey` | `id` | BTREE (PK) | |
| `profiles_company_idx` | `company_id` | BTREE | Listagem de usuários por empresa |
| `profiles_email_idx` | `email` | BTREE UNIQUE | Busca por e-mail |
| `profiles_company_role_idx` | `company_id, role` | BTREE | Filtro de usuários por perfil |
| `profiles_company_active_idx` | `company_id, is_active` | BTREE | Listagem de usuários ativos |

### 7.3 Índices da Tabela `pipeline_stages`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `pipeline_stages_pkey` | `id` | BTREE (PK) | |
| `pipeline_stages_company_pos_idx` | `company_id, position` | BTREE UNIQUE | Garante unicidade de posição por empresa |
| `pipeline_stages_company_idx` | `company_id` | BTREE | Carregar pipeline da empresa |

### 7.4 Índices da Tabela `leads`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `leads_pkey` | `id` | BTREE (PK) | |
| `leads_company_idx` | `company_id` | BTREE | Base de todos os queries |
| `leads_company_status_idx` | `company_id, status` | BTREE | Filtro por status |
| `leads_company_assigned_idx` | `company_id, assigned_to` | BTREE | Meus leads (por vendedor) |
| `leads_company_stage_idx` | `company_id, current_stage_id` | BTREE | Leads por etapa (pipeline) |
| `leads_company_created_idx` | `company_id, created_at DESC` | BTREE | Ordenação cronológica |
| `leads_phone_company_idx` | `phone, company_id` | BTREE | Detecção de duplicatas |
| `leads_search_idx` | `company_id, to_tsvector(...)` | GIN | Full-text search |
| `leads_activity_idx` | `company_id, last_activity_at DESC` | BTREE | Dashboard: leads inativos |
| `leads_soft_delete_idx` | `company_id` WHERE `deleted_at IS NULL` | BTREE PARTIAL | Excluir deletados em todas as queries |

### 7.5 Índices da Tabela `tasks`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `tasks_pkey` | `id` | BTREE (PK) | |
| `tasks_company_assigned_idx` | `company_id, assigned_to` | BTREE | Minhas tarefas |
| `tasks_company_due_idx` | `company_id, due_date` | BTREE | Tarefas por data |
| `tasks_company_status_due_idx` | `company_id, status, due_date` | BTREE | Tarefas atrasadas (WHERE status = 'pendente' AND due_date < now()) |
| `tasks_lead_idx` | `lead_id` | BTREE | Tarefas de um lead específico |

### 7.6 Índices da Tabela `visits`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `visits_pkey` | `id` | BTREE (PK) | |
| `visits_company_seller_date_idx` | `company_id, seller_id, scheduled_at` | BTREE | Agenda por vendedor |
| `visits_company_date_idx` | `company_id, scheduled_at` | BTREE | Agenda da empresa |
| `visits_company_status_idx` | `company_id, status` | BTREE | Filtro por status |
| `visits_lead_idx` | `lead_id` | BTREE | Visitas de um lead |
| `visits_conflict_idx` | `seller_id, scheduled_at` WHERE `status NOT IN ('cancelada', 'nao_compareceu')` | BTREE PARTIAL | Verificação de conflito de agenda |

### 7.7 Índices da Tabela `negotiations`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `negotiations_pkey` | `id` | BTREE (PK) | |
| `negotiations_company_idx` | `company_id` | BTREE | |
| `negotiations_lead_idx` | `lead_id` | BTREE | Negociações de um lead |
| `negotiations_seller_status_idx` | `company_id, seller_id, status` | BTREE | Minhas negociações abertas |
| `negotiations_approval_idx` | `company_id, status` WHERE `status = 'aguardando_aprovacao'` | BTREE PARTIAL | Pendências de aprovação |

### 7.8 Índices da Tabela `sales`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `sales_pkey` | `id` | BTREE (PK) | |
| `sales_negotiation_idx` | `negotiation_id` | BTREE UNIQUE | Garantia de 1:1 com negociação |
| `sales_company_seller_idx` | `company_id, seller_id` | BTREE | Vendas por vendedor |
| `sales_company_closed_idx` | `company_id, closed_at DESC` | BTREE | Relatórios temporais |
| `sales_company_status_idx` | `company_id, status` | BTREE | Filtro por status |

### 7.9 Índices da Tabela `audit_logs`

| Nome | Campos | Tipo | Motivo |
|---|---|---|---|
| `audit_logs_pkey` | `id` | BTREE (PK) | |
| `audit_logs_company_date_idx` | `company_id, created_at DESC` | BTREE | Auditoria por empresa |
| `audit_logs_record_idx` | `table_name, record_id` | BTREE | Histórico de um registro específico |
| `audit_logs_user_idx` | `changed_by, created_at DESC` | BTREE | Ações de um usuário |
| `audit_logs_severity_idx` | `company_id, severity` WHERE `severity != 'INFO'` | BTREE PARTIAL | Alertas de segurança |

---

## 8. CONSTRAINTS

### 8.1 Constraints de Integridade Referencial (FK)

Todas as foreign keys são `ON DELETE RESTRICT` por padrão, exceto:
- `profiles.id → auth.users.id`: `ON DELETE CASCADE` (se usuário auth deletado, perfil também)
- `lead_activities.lead_id → leads.id`: `ON DELETE CASCADE` (atividades são intrínsecas ao lead)
- `tasks.lead_id → leads.id`: `ON DELETE SET NULL` (tarefa persiste mesmo se lead deletado)
- `user_companies.user_id → profiles.id`: `ON DELETE CASCADE`
- `user_companies.company_id → companies.id`: `ON DELETE CASCADE`

### 8.2 Constraints de Check

**leads:**
- `CHECK(quality_score BETWEEN 0 AND 10)`
- `CHECK(budget > 0 OR budget IS NULL)`
- `CHECK(phone ~ '^[0-9]{10,11}$')` — apenas dígitos, 10 ou 11 caracteres

**visits:**
- `CHECK(duration_minutes > 0)`
- `CHECK(scheduled_at > created_at - interval '1 hour')` — não agendar no passado distante

**negotiations:**
- `CHECK(proposed_price > 0)`
- `CHECK(final_price > 0 OR final_price IS NULL)`
- `CHECK(discount_percent BETWEEN 0 AND 100 OR discount_percent IS NULL)`
- `CHECK(installments > 0 OR installments IS NULL)`

**pipeline_stages:**
- `CHECK(position > 0)`
- `CHECK(NOT (is_won AND is_lost))` — não pode ser ganho e perdido ao mesmo tempo

**sales:**
- `CHECK(final_price > 0)`

### 8.3 Constraints de Unicidade

| Tabela | Campos | Descrição |
|---|---|---|
| `companies` | `slug` | Slug único na plataforma |
| `companies` | `cnpj` WHERE not null | CNPJ único |
| `profiles` | `email` | E-mail único na plataforma |
| `user_companies` | `(user_id, company_id)` | Usuário uma vez por empresa |
| `pipeline_stages` | `(company_id, position)` | Posição única por empresa |
| `pipeline_stages` | `(company_id, name)` | Nome único por empresa |
| `sales` | `negotiation_id` | Uma venda por negociação |

---

## 9. ESTRATÉGIA DE AUDITORIA

### 9.1 O Que é Auditado

**Nível CRÍTICO (toda operação INSERT/UPDATE/DELETE):**
- `leads` — qualquer mudança em leads
- `negotiations` — qualquer mudança em negociações
- `sales` — qualquer mudança em vendas
- `profiles` — mudanças em dados de usuários
- `companies` — mudanças em configurações da empresa
- `pipeline_stages` — mudanças no pipeline

**Nível INFORMATIVO (apenas eventos relevantes):**
- `tasks` — apenas criação e conclusão (não cada atualização)
- `visits` — criação e mudança de status
- Login bem-sucedido e logout
- Tentativas de acesso negado (RLS violation)

**Não auditado (volume alto, baixo valor):**
- `notifications` — geradas e lidas automaticamente
- `lead_activities` — já são um log por natureza

### 9.2 Campos Excluídos do Auditoria

Para proteger dados sensíveis e reduzir volume, os seguintes campos são mascarados no `old_data` e `new_data` da auditoria:
- Senhas (hash) — nunca devem aparecer em logs
- Tokens de sessão
- Chaves de API

### 9.3 Retenção de Dados de Auditoria

| Tipo de Log | Retenção | Ação após Retenção |
|---|---|---|
| Logs INFO | 12 meses | Deletados por job mensal |
| Logs WARNING | 24 meses | Arquivados em cold storage |
| Logs de acesso negado | 24 meses | Arquivados em cold storage |
| Logs de vendas | 60 meses | Mantidos (compliance fiscal) |
| Logs de usuários | 36 meses | Mantidos |

### 9.4 Consulta de Auditoria

Interface disponível no painel de Configurações → Auditoria (apenas ADMIN):
- Filtro por período, tabela, ação, usuário
- Visualização de diff (antes/depois) formatado
- Exportação em JSON
- Pesquisa full-text nas notas e dados modificados

---

## 10. ENUMS E TIPOS CUSTOMIZADOS

### 10.1 `user_role`

| Valor | Descrição |
|---|---|
| `super_admin` | Administrador da plataforma (Anthropic/dono do SaaS) |
| `admin` | Gerente/proprietário de uma empresa |
| `sdr` | Sales Development Representative |
| `seller` | Vendedor |

### 10.2 `lead_status`

| Valor | Descrição | Transições Permitidas |
|---|---|---|
| `novo` | Lead recém-criado | → qualificado, perdido |
| `qualificado` | Lead qualificado pelo SDR | → em_negociacao, perdido |
| `em_negociacao` | Negociação ativa | → convertido, perdido |
| `convertido` | Venda fechada | — (imutável) |
| `perdido` | Oportunidade perdida | → novo (reativação, somente ADMIN) |

### 10.3 `task_status`

| Valor | Descrição |
|---|---|
| `pendente` | Aguardando execução |
| `em_andamento` | Em execução |
| `concluida` | Concluída com sucesso |
| `cancelada` | Cancelada (não será executada) |
| `atrasada` | Prazo vencido sem conclusão (calculado) |

### 10.4 `task_priority`

| Valor | Cor | Descrição |
|---|---|---|
| `alta` | Vermelho | Urgente |
| `media` | Âmbar | Normal |
| `baixa` | Verde | Pode aguardar |

### 10.5 `visit_status`

| Valor | Descrição | Transições |
|---|---|---|
| `agendada` | Confirmação pendente | → confirmada, cancelada |
| `confirmada` | Cliente confirmou presença | → realizada, nao_compareceu, cancelada |
| `realizada` | Visita ocorreu | — (imutável) |
| `nao_compareceu` | Cliente não apareceu | — |
| `cancelada` | Visita cancelada | — (imutável) |
| `reagendada` | Foi substituída por nova visita | — |

### 10.6 `negotiation_status`

| Valor | Descrição |
|---|---|
| `aberta` | Negociação em andamento |
| `aguardando_aprovacao` | Enviada para aprovação gerencial |
| `aprovada` | Aprovação gerencial concedida |
| `recusada` | Aprovação negada |
| `fechada` | Negociação fechada com sucesso (gera venda) |
| `perdida` | Negociação perdida |

### 10.7 `sale_status`

| Valor | Descrição |
|---|---|
| `pendente_entrega` | Venda fechada, aguardando entrega do veículo |
| `entregue` | Veículo entregue ao cliente |
| `cancelada` | Venda cancelada após fechamento |

### 10.8 `payment_method`

| Valor | Descrição |
|---|---|
| `a_vista` | Pagamento à vista |
| `financiamento` | Financiamento bancário |
| `consorcio` | Consórcio |
| `leasing` | Leasing |

### 10.9 `loss_reason`

| Valor | Descrição |
|---|---|
| `preco` | Preço fora da expectativa do cliente |
| `produto` | Produto não atendeu às necessidades |
| `concorrente` | Perdeu para concorrente |
| `prazo` | Prazo de entrega incompatível |
| `credito_negado` | Crédito negado pela financeira |
| `desistencia` | Cliente desistiu da compra |
| `sem_contato` | Impossível contatar o cliente |
| `outro` | Outro motivo (especificar em notes) |

### 10.10 `audit_action`

| Valor | Descrição |
|---|---|
| `INSERT` | Criação de registro |
| `UPDATE` | Atualização de registro |
| `DELETE` | Exclusão de registro |
| `SOFT_DELETE` | Exclusão lógica (deleted_at preenchido) |
| `LOGIN` | Login bem-sucedido |
| `LOGOUT` | Logout |
| `ACCESS_DENIED` | Acesso negado (RLS ou middleware) |
| `EXPORT` | Exportação de dados |
| `IMPORT` | Importação de dados (fase 2) |

---

*Documento aprovado pelo time de engenharia em 2026-06-01. Este documento é a fonte da verdade para todas as migrations de banco de dados.*
