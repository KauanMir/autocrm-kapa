-- =============================================================================
-- AutoCRM — Índices de Performance
-- Executar no Supabase SQL Editor antes do go-live.
-- Todos os índices são CONCURRENT — não bloqueiam escrita durante criação.
-- =============================================================================

-- Listagem e filtro de negociações (company + status + ordenação por data)
CREATE INDEX IF NOT EXISTS idx_negotiations_company_status_created
  ON public.negotiations (company_id, status, created_at DESC);

-- Calendário e filtros de visitas (company + status + data)
CREATE INDEX IF NOT EXISTS idx_visits_company_status_scheduled
  ON public.visits (company_id, status, scheduled_at DESC);

-- Tarefas atrasadas no dashboard (company + status + prazo)
CREATE INDEX IF NOT EXISTS idx_tasks_company_status_due
  ON public.tasks (company_id, status, due_date ASC)
  WHERE due_date IS NOT NULL;

-- Busca de leads por email (dedup e pesquisa)
CREATE INDEX IF NOT EXISTS idx_leads_company_email
  ON public.leads (company_id, email)
  WHERE deleted_at IS NULL AND email IS NOT NULL;

-- Vendas por empresa + status (listagem /sales)
CREATE INDEX IF NOT EXISTS idx_sales_company_status_created
  ON public.sales (company_id, status, created_at DESC);
