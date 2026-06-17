# AutoCRM — Guia de Setup do Supabase

Passo a passo completo para colocar o ambiente em funcionamento pela primeira vez.

---

## Pré-requisitos

- Conta no [Supabase](https://supabase.com) (free tier é suficiente)
- Node.js 18+
- Repositório clonado e `npm install` executado

---

## PASSO 1 — Criar o projeto no Supabase

1. Acesse [supabase.com/dashboard](https://supabase.com/dashboard)
2. Clique em **New Project**
3. Escolha um nome (ex: `autocrm-dev`)
4. Defina uma senha segura para o banco (guarde — será necessária para conexões diretas)
5. Selecione a região mais próxima (ex: `South America (São Paulo)`)
6. Clique em **Create new project** e aguarde o provisionamento (~2 min)

---

## PASSO 2 — Configurar o `.env.local`

1. No Supabase Dashboard, acesse **Settings → API**
2. Copie os seguintes valores:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role / secret** → `SUPABASE_SERVICE_ROLE_KEY`
3. Abra o arquivo `.env.local` na raiz do projeto e preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> A `service_role` key é secreta — nunca a exponha no client side ou no git.

---

## PASSO 3 — Executar o schema do banco

No Supabase Dashboard, acesse **SQL Editor** e execute os arquivos na ordem abaixo.

### 3.1 — `supabase/database.sql`

Cria todas as tabelas, enums, extensões e índices.

```sql
-- Cole o conteúdo completo de supabase/database.sql
-- e clique em RUN
```

Verifique: sem erros na saída. As tabelas devem aparecer em **Table Editor**.

### 3.2 — `supabase/triggers.sql`

Cria triggers para automação de tarefas, atividades e auditoria.

```sql
-- Cole o conteúdo completo de supabase/triggers.sql
-- e clique em RUN
```

### 3.3 — `supabase/rls.sql`

Habilita Row Level Security e define as políticas de acesso.

```sql
-- Cole o conteúdo completo de supabase/rls.sql
-- e clique em RUN
```

---

## PASSO 4 — Criar os usuários demo no Dashboard

> Não execute `seed.sql` original — ele usa `crypt()` incompatível com o Supabase Auth.
> Use `seed-demo.sql` após criar os usuários aqui.

1. Acesse **Authentication → Users** no Dashboard
2. Clique em **Add user → Create new user**
3. Crie os 5 usuários abaixo, marcando **"Auto Confirm User"** em cada um:

| E-mail | Nome | Senha |
|---|---|---|
| `super@autocrm.com.br` | Super Admin AutoCRM | `AutoCRM@Super2026!` |
| `gerente@revenda-demo.com.br` | Roberto Gestão | `AutoCRM@Admin2026!` |
| `marcos@revenda-demo.com.br` | Marcos Silva | `AutoCRM@Demo2026!` |
| `joao@revenda-demo.com.br` | João Ferreira | `AutoCRM@Demo2026!` |
| `amanda@revenda-demo.com.br` | Amanda Rodrigues | `AutoCRM@Demo2026!` |

4. Após criar cada usuário, **copie o UUID** exibido na coluna "User UID" da lista de usuários.

---

## PASSO 5 — Executar o `seed-demo.sql`

1. Abra o arquivo `supabase/seed-demo.sql`
2. No topo do arquivo, localize o bloco **"CONFIGURE AQUI"**:

```sql
DECLARE
  uid_super_admin   uuid := 'COLE-UUID-DO-SUPER-ADMIN-AQUI';
  uid_admin         uuid := 'COLE-UUID-DO-ADMIN-AQUI';
  uid_seller_marcos uuid := 'COLE-UUID-DO-MARCOS-AQUI';
  uid_seller_joao   uuid := 'COLE-UUID-DO-JOAO-AQUI';
  uid_sdr_amanda    uuid := 'COLE-UUID-DA-AMANDA-AQUI';
```

3. Substitua cada placeholder pelo UUID real copiado no Passo 4
4. Cole o conteúdo completo no **SQL Editor** do Supabase e execute

O seed cria:
- Empresa demo "Revenda Demo Automóveis"
- Profiles vinculados aos auth.users
- 5 etapas de pipeline
- 3 leads de exemplo (Carlos Silva, Pedro Santos, Ana Costa)
- 1 visita e 1 negociação de exemplo
- Tasks, atividades, notificações e audit logs

---

## PASSO 6 — Vincular usuários aos profiles (app_metadata)

O `seed-demo.sql` já executa os `UPDATE auth.users SET raw_app_meta_data = ...`
na Seção 3. Isso define `role` e `company_id` no token JWT de cada usuário,
o que o middleware usa para controle de acesso.

**Verificação:** após o seed, cada usuário deve ter em **Authentication → Users → (usuário) → User Metadata**:
```json
{
  "role": "admin",
  "company_id": "10000000-0000-0000-0000-000000000001"
}
```

Se os valores não aparecerem, execute manualmente no SQL Editor:

```sql
-- Substitua <UUID-DO-USUARIO> pelo UUID real
UPDATE auth.users
SET raw_app_meta_data = '{"role": "admin", "company_id": "10000000-0000-0000-0000-000000000001"}'
WHERE email = 'gerente@revenda-demo.com.br';
```

---

## PASSO 7 — Validar o setup com o health check

```bash
# Instale o runner TypeScript (uma vez)
npm install -D tsx

# Execute o diagnóstico
npx tsx scripts/health-check.ts
```

O script verifica:
- Variáveis de ambiente
- Conexão Supabase (anon + service_role)
- Todas as tabelas principais
- Usuários auth e confirmação de e-mail
- Profiles com role e company_id corretos
- Empresa demo e pipeline stages

Todos os itens devem aparecer com `✓` antes de testar o login.

---

## PASSO 8 — Testar o login

1. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

2. Acesse [http://localhost:3000/login](http://localhost:3000/login)

3. Faça login com cada perfil para validar o acesso:

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | `gerente@revenda-demo.com.br` | `AutoCRM@Admin2026!` |
| Seller | `marcos@revenda-demo.com.br` | `AutoCRM@Demo2026!` |
| SDR | `amanda@revenda-demo.com.br` | `AutoCRM@Demo2026!` |

4. Após login bem-sucedido, você será redirecionado para `/dashboard`.

---

## Troubleshooting

### "Invalid login credentials"

- O usuário existe em **Authentication → Users**?
- O e-mail está confirmado (`email_confirmed_at` preenchido)?
- A senha está correta? (case-sensitive)
- O `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estão corretos?

### "E-mail ou senha incorretos" mas credenciais são corretas

- Confirme que o usuário foi criado via Dashboard (não via seed.sql antigo)
- Verifique se "Auto Confirm User" estava marcado ao criar

### Login bem-sucedido mas acesso negado / redireciona para `/unauthorized`

- Verifique `raw_app_meta_data` do usuário no Dashboard
- O campo `role` deve conter um valor válido: `super_admin`, `admin`, `seller`, `sdr`
- Execute o Passo 6 para corrigir

### Leads não aparecem após login

- Verifique se o seed-demo.sql foi executado
- Verifique se `company_id` no `app_metadata` do usuário corresponde ao UUID da empresa no banco
- Confira as políticas RLS em **Database → Policies**

### Health check retorna erro de conexão

- Confirme que `.env.local` tem os valores corretos (não os placeholders)
- Reinicie o servidor após alterar `.env.local`

---

## Referência rápida de UUIDs fixos

| Entidade | UUID |
|---|---|
| Empresa "Revenda Demo" | `10000000-0000-0000-0000-000000000001` |
| Stage: Novo | `20000000-0000-0000-0000-000000000001` |
| Stage: Qualificado | `20000000-0000-0000-0000-000000000002` |
| Stage: Visita Agendada | `20000000-0000-0000-0000-000000000003` |
| Stage: Negociação | `20000000-0000-0000-0000-000000000004` |
| Stage: Fechamento | `20000000-0000-0000-0000-000000000005` |
| Lead: Carlos Silva | `30000000-0000-0000-0000-000000000001` |
| Lead: Pedro Santos | `30000000-0000-0000-0000-000000000002` |
| Lead: Ana Costa | `30000000-0000-0000-0000-000000000003` |

Os UUIDs dos usuários são gerados pelo Supabase e variam por projeto.
