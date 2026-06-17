# AutoCRM — Go-Live Checklist

> Marque cada item com `[x]` antes de liberar para usuários reais.
> Execute este checklist em ordem. Não pule etapas.

---

## FASE 1 — Banco de Dados

- [ ] `supabase/database.sql` executado sem erros
- [ ] `supabase/triggers.sql` executado sem erros
- [ ] `supabase/rls.sql` executado sem erros
- [ ] `supabase/indexes.sql` executado sem erros (novos índices de performance)
- [ ] `supabase/seed.sql` **NÃO** executado em produção
- [ ] RLS habilitado em todas as tabelas (verificar em Supabase → Table Editor → cada tabela → RLS enabled)
- [ ] Verificar que triggers `trg_*` estão ativos: `SELECT * FROM pg_trigger WHERE tgname LIKE 'trg_%'`
- [ ] Usuário Super Admin criado e com `raw_app_meta_data` configurado
- [ ] Pelo menos 1 empresa criada na tabela `companies`

---

## FASE 2 — Supabase Auth

- [ ] **Site URL** configurada: `https://seu-dominio.com.br`
- [ ] **Redirect URLs** configurada: `https://seu-dominio.com.br/auth/callback`
- [ ] Email de recuperação de senha testado — link redireciona corretamente
- [ ] SMTP configurado (opcional: usar Supabase SMTP padrão para teste, configurar SMTP real para produção)
- [ ] Confirmação de email desabilitada (ou habilitada, conforme configuração do produto)

---

## FASE 3 — Variáveis de Ambiente (Vercel)

- [ ] `NEXT_PUBLIC_SUPABASE_URL` configurada com URL de produção
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurada com anon key de produção
- [ ] `SUPABASE_SERVICE_ROLE_KEY` configurada (sem prefixo NEXT_PUBLIC_)
- [ ] `NEXT_PUBLIC_APP_URL` configurada com URL definitiva (`https://seu-dominio.com.br`)
- [ ] Nenhuma variável apontando para `localhost`

---

## FASE 4 — Build e Deploy

- [ ] `npm run build` local sem erros e sem warnings
- [ ] `npm run type-check` local sem erros
- [ ] `npm run lint` local sem erros
- [ ] Deploy no Vercel concluído sem erros
- [ ] Vercel mostra status **Ready** (não Error)
- [ ] Região do deploy: **gru1** (São Paulo) — verificar em Vercel → Deployments → Functions

---

## FASE 5 — Segurança

- [ ] Headers de segurança ativos — testar em [securityheaders.com](https://securityheaders.com)
  - [ ] X-Frame-Options: DENY
  - [ ] X-Content-Type-Options: nosniff
  - [ ] Referrer-Policy: strict-origin-when-cross-origin
  - [ ] Content-Security-Policy presente
- [ ] `error.tsx` não exibe stack trace (verificar com DevTools aberto ao forçar erro)
- [ ] `.env.local` **não** commitado no repositório (`git log --all -- .env.local` deve retornar vazio)
- [ ] Chaves do Supabase não aparecem no bundle client-side (verificar no Network tab → source maps)

---

## FASE 6 — QA Manual — Fluxos Críticos

### Autenticação
- [ ] Login com credenciais de admin funciona
- [ ] Login com credenciais de seller funciona
- [ ] Login com credenciais de SDR funciona
- [ ] Recuperação de senha envia email e redireciona corretamente
- [ ] Logout encerra sessão e redireciona para /login

### Controle de acesso
- [ ] SDR tenta acessar `/sales` → redirecionado para `/unauthorized`
- [ ] SDR tenta acessar `/negotiations` → redirecionado para `/unauthorized`
- [ ] SDR tenta acessar `/reports` → redirecionado para `/unauthorized`
- [ ] Seller acessa `/sales` → vê apenas as próprias vendas
- [ ] Seller acessa `/negotiations` → vê apenas as próprias negociações
- [ ] Seller **não** vê filtro de vendedor nas listagens
- [ ] Admin acessa todas as rotas sem restrição
- [ ] Admin vê filtro de vendedor nas listagens

### Fluxo principal (lead → venda)
- [ ] Criar novo lead (admin ou SDR)
- [ ] Atribuir lead a um seller
- [ ] Mover lead no pipeline (drag & drop)
- [ ] Criar visita para o lead
- [ ] Registrar resultado da visita
- [ ] Criar negociação a partir do lead
- [ ] Adicionar proposta à negociação
- [ ] Fechar negociação (definir preço final)
- [ ] Verificar que venda aparece automaticamente em `/sales`
- [ ] Confirmar entrega da venda

### Outros fluxos
- [ ] Criar tarefa manualmente e marcar como concluída
- [ ] Notificações aparecem no header (ícone de sino)
- [ ] Notificação realtime chega ao abrir segunda aba (ação em aba 1 notifica aba 2)
- [ ] Dashboard admin exibe KPIs e ranking de vendedores
- [ ] Relatórios exibem dados reais (não zeros)
- [ ] Configurações de empresa são salvas corretamente
- [ ] Adicionar novo usuário via Configurações → Usuários

---

## FASE 7 — Performance

- [ ] Dashboard carrega em < 3 segundos (verificar com Network tab)
- [ ] Listagem de leads carrega em < 2 segundos
- [ ] Nenhum timeout (504) nos primeiros acessos
- [ ] Imagens de avatar carregam (domínio Supabase na CSP)

---

## FASE 8 — Testes Automatizados

- [ ] `npm test` (vitest) — todos os testes unitários passando
- [ ] `npm run test:e2e` (Playwright) — todos os testes E2E passando contra produção

---

## FASE 9 — Polimento Final

- [ ] Favicon aparece na aba do browser
- [ ] Título das páginas correto (ex: "Leads — AutoCRM")
- [ ] Nenhum erro no console do browser (F12 → Console)
- [ ] Mobile: layout responsivo em iPhone/Android
- [ ] Dark mode: todas as páginas funcionam em modo escuro

---

## FASE 10 — Comunicação

- [ ] URL de produção comunicada para os primeiros usuários
- [ ] Credenciais iniciais entregues com instrução para trocar senha
- [ ] Suporte técnico disponível no primeiro dia de uso

---

## Assinatura de aprovação

| Responsável | Data | Status |
|---|---|---|
| Desenvolvedor | | ⬜ Aprovado |
| QA | | ⬜ Aprovado |
| Cliente | | ⬜ Aprovado |
