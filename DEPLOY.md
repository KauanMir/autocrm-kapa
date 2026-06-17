# AutoCRM — Guia de Deploy

## Pré-requisitos

- Node.js >= 18
- Conta no [Supabase](https://supabase.com)
- Conta na [Vercel](https://vercel.com)
- Domínio configurado (opcional para go-live)

---

## 1. Supabase — Configuração do Banco

### 1.1 Executar migrations em ordem

No **Supabase SQL Editor**, execute os arquivos na seguinte ordem:

```
supabase/database.sql     ← tabelas, enums, funções auxiliares
supabase/triggers.sql     ← triggers automáticos
supabase/rls.sql          ← Row Level Security (políticas)
supabase/indexes.sql      ← índices de performance (NOVO)
```

> **Atenção:** `supabase/seed.sql` é apenas para ambiente de desenvolvimento. **NÃO execute em produção.**

### 1.2 Criar usuário Super Admin

Após executar as migrations, crie o primeiro usuário diretamente no Supabase:

1. **Supabase Dashboard → Authentication → Users → Add user**
   - Email: `admin@suaempresa.com.br`
   - Password: senha forte (mínimo 12 caracteres)
   - Auto-confirm email: ✅

2. No **SQL Editor**, configure o perfil:

```sql
INSERT INTO public.profiles (id, company_id, full_name, email, role, is_active)
VALUES (
  '<user-id-do-supabase>',
  NULL,
  'Super Admin',
  'admin@suaempresa.com.br',
  'super_admin',
  true
);

UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data ||
  '{"role": "super_admin", "is_active": true}'::jsonb
WHERE id = '<user-id-do-supabase>';
```

### 1.3 Configurar Auth URLs

**Supabase Dashboard → Authentication → URL Configuration:**

| Campo | Valor |
|---|---|
| Site URL | `https://seu-dominio.com.br` |
| Redirect URLs | `https://seu-dominio.com.br/auth/callback` |

---

## 2. Vercel — Deploy

### 2.1 Conectar repositório

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Importe o repositório GitHub
3. Framework: **Next.js** (detectado automaticamente)
4. Build command: `npm run build`
5. Output directory: `.next` (padrão)

### 2.2 Variáveis de ambiente

Configure em **Vercel Dashboard → Settings → Environment Variables:**

| Variável | Ambiente | Valor |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview | Anon key do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Production | Service role key (**não expor no cliente**) |
| `NEXT_PUBLIC_APP_URL` | Production | `https://seu-dominio.com.br` |
| `NEXT_PUBLIC_APP_URL` | Preview | `https://autocrm-git-main.vercel.app` |

> **Segurança:** O `SUPABASE_SERVICE_ROLE_KEY` NÃO deve ter o prefixo `NEXT_PUBLIC_`. Ele só é acessível no servidor.

### 2.3 Configuração de região

O `vercel.json` já configura a região `gru1` (São Paulo). Não é necessária configuração adicional.

### 2.4 Deploy

```bash
# Deploy de produção (via git push)
git push origin main

# Deploy manual
npx vercel --prod
```

---

## 3. Domínio personalizado

1. **Vercel Dashboard → Domains → Add**
2. Configure o DNS do seu domínio:
   - Tipo: `A` → IP fornecido pela Vercel
   - Ou tipo: `CNAME` → `cname.vercel-dns.com`
3. Aguarde propagação DNS (até 48h)
4. Atualize `NEXT_PUBLIC_APP_URL` no Vercel para o domínio final
5. Atualize **Supabase Auth URLs** com o domínio final

---

## 4. Monitoramento

### Logs de produção
```bash
npx vercel logs --follow
```

### Performance
- Vercel Analytics: ativar em **Vercel Dashboard → Analytics**
- Supabase Dashboard → Database → Query Performance

---

## 5. Checklist pós-deploy

- [ ] Acessar `https://seu-dominio.com.br` — retorna página de login
- [ ] Login com super_admin funciona
- [ ] Recovery de senha funciona (email com link correto)
- [ ] Criar uma empresa via super_admin dashboard
- [ ] Criar usuário admin na empresa
- [ ] Login como admin — dashboard carrega
- [ ] Criar lead, negociação e venda — fluxo completo
- [ ] Notificações realtime funcionando

---

## 6. Rollback

Se necessário reverter para versão anterior:

```bash
# Listar deployments
npx vercel ls

# Promover deployment anterior
npx vercel promote <deployment-url>
```
