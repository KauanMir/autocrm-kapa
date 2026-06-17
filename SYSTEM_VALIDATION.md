# AutoCRM — Checklist de Validação do Sistema

Execute este checklist após concluir o setup (SUPABASE_SETUP.md).
Marque cada item após validar manualmente no navegador.

**Ambiente:** `http://localhost:3000`
**Data de validação:** _______________

---

## PRÉ-REQUISITOS

Antes de iniciar os testes, confirme:

- [ ] `npm run dev` iniciou sem erros no terminal
- [ ] `npx tsx scripts/health-check.ts` retornou todos os itens `✓`
- [ ] `.env.local` preenchido com credenciais reais (não placeholders)
- [ ] 5 usuários criados no Supabase Dashboard
- [ ] `seed-demo.sql` executado com sucesso
- [ ] `app_metadata` dos usuários contém `role` e `company_id`

---

## MÓDULO: AUTENTICAÇÃO

### Login

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 1 | Acessar `/login` sem estar autenticado | Página de login exibida | [ ] |
| 2 | Tentar login com senha errada | Mensagem "E-mail ou senha incorretos" | [ ] |
| 3 | Login como **Admin** (`gerente@revenda-demo.com.br` / `AutoCRM@Admin2026!`) | Redirect para `/dashboard`, nome "Roberto Gestão" no menu | [ ] |
| 4 | Login como **Seller** (`marcos@revenda-demo.com.br` / `AutoCRM@Demo2026!`) | Redirect para `/dashboard` | [ ] |
| 5 | Login como **SDR** (`amanda@revenda-demo.com.br` / `AutoCRM@Demo2026!`) | Redirect para `/dashboard` | [ ] |

### Sessão e proteção de rotas

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 6 | Acessar `/dashboard` sem estar logado | Redirect para `/login` | [ ] |
| 7 | Acessar `/leads` sem estar logado | Redirect para `/login` | [ ] |
| 8 | Fazer logout (menu do usuário → Sair) | Redirect para `/login`, sessão encerrada | [ ] |
| 9 | Como **Seller**, acessar `/settings` | Redirect para `/unauthorized` | [ ] |
| 10 | Como **Admin**, acessar `/settings` | Página de configurações acessível | [ ] |
| 11 | Recarregar página com sessão ativa | Permanece logado, sem flash de loading | [ ] |

---

## MÓDULO: LEADS

### Listagem

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 12 | Acessar `/leads` como Admin | Lista com 3 leads demo (Carlos, Pedro, Ana) | [ ] |
| 13 | Acessar `/leads` como Seller (Marcos) | Apenas leads atribuídos a Marcos | [ ] |
| 14 | Buscar por "Carlos" no campo de pesquisa | Apenas Carlos Silva exibido | [ ] |
| 15 | Filtrar por status "Qualificado" | Apenas Pedro Santos exibido | [ ] |
| 16 | Filtrar por origem "Indicação" | Apenas Carlos Silva exibido | [ ] |
| 17 | Limpar filtros | Lista volta a exibir todos os leads | [ ] |

### Criar lead

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 18 | Clicar em "Novo Lead" → acessar `/leads/new` | Formulário exibido | [ ] |
| 19 | Submeter formulário vazio | Erros de validação exibidos | [ ] |
| 20 | Criar lead com telefone duplicado | Aviso de duplicidade exibido | [ ] |
| 21 | Criar lead com dados válidos | Lead criado, redirect para lista | [ ] |

### Editar lead

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 22 | Clicar em um lead na lista | Abre detalhes / página de edição | [ ] |
| 23 | Editar nome e salvar | Nome atualizado na lista | [ ] |
| 24 | Adicionar nota ao lead | Nota aparece na timeline | [ ] |
| 25 | Atribuir lead a um vendedor | Campo "Responsável" atualizado | [ ] |

### Marcar como perdido

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 26 | Marcar lead como perdido com motivo | Status muda para "Perdido", motivo registrado | [ ] |

---

## MÓDULO: PIPELINE

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 27 | Acessar `/pipeline` | Kanban com 5 colunas e cards dos leads demo | [ ] |
| 28 | Arrastar card de "Novo" para "Qualificado" | Card muda de coluna, stage atualizado | [ ] |
| 29 | Recarregar página após arrastar | Card permanece na nova coluna | [ ] |
| 30 | Verificar contadores por coluna | Números refletem qtd correta de leads | [ ] |

---

## MÓDULO: TASKS

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 31 | Acessar `/tasks` | Lista com tasks demo (vencidas, pendentes, concluídas) | [ ] |
| 32 | Criar nova task manualmente | Task aparece na lista | [ ] |
| 33 | Marcar task como concluída | Status muda para "Concluída" | [ ] |
| 34 | Reagendar task vencida | Nova data salva corretamente | [ ] |
| 35 | Filtrar tasks por responsável | Apenas tasks do usuário selecionado | [ ] |

---

## MÓDULO: VISITAS

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 36 | Acessar `/visits` | Lista com visita demo (Carlos Silva) | [ ] |
| 37 | Criar nova visita para um lead | Visita aparece na lista e na timeline do lead | [ ] |
| 38 | Confirmar visita agendada | Status muda para "Confirmada" | [ ] |
| 39 | Registrar resultado da visita | Campo de resultado salvo, stage do lead atualizado | [ ] |
| 40 | Marcar visita como no-show | Status "Não Compareceu", task de follow-up criada automaticamente | [ ] |

---

## MÓDULO: NEGOCIAÇÕES

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 41 | Acessar `/negotiations` | Lista com negociação demo (Golf GTI) | [ ] |
| 42 | Abrir detalhes da negociação | Propostas, veículo e status exibidos | [ ] |
| 43 | Adicionar nova proposta | Proposta aparece no histórico | [ ] |
| 44 | Como Seller, tentar desconto > 5% | Aviso de aprovação necessária | [ ] |
| 45 | Como Admin, aprovar negociação | Status muda para "Aprovada" | [ ] |
| 46 | Fechar negociação como venda | Status "Fechada", sale criada automaticamente | [ ] |

---

## MÓDULO: CONFIGURAÇÕES (Admin only)

| # | Ação | Resultado Esperado | Status |
|---|---|---|---|
| 47 | Acessar `/settings` como Admin | Página de configurações | [ ] |
| 48 | Editar dados da empresa | Alterações salvas com sucesso | [ ] |
| 49 | Acessar `/settings/users` | Lista de usuários da empresa | [ ] |
| 50 | Acessar `/settings/pipeline` | Etapas do pipeline editáveis | [ ] |

---

## VALIDAÇÕES DE SEGURANÇA (RLS)

| # | Cenário | Resultado Esperado | Status |
|---|---|---|---|
| 51 | Seller acessa lead de outra empresa via URL direta | 404 ou lista vazia | [ ] |
| 52 | SDR tenta criar negociação (sem permissão) | Acesso negado | [ ] |
| 53 | Anon key não retorna dados de companies | Resultado vazio ou erro RLS | [ ] |

---

## RESULTADO FINAL

| Módulo | Total | Passou | Pendente |
|---|---|---|---|
| Autenticação | 11 | | |
| Leads | 15 | | |
| Pipeline | 4 | | |
| Tasks | 5 | | |
| Visitas | 5 | | |
| Negociações | 6 | | |
| Configurações | 4 | | |
| Segurança (RLS) | 3 | | |
| **Total** | **53** | | |

**Sistema aprovado para iniciar ETAPA 09:** [ ] Sim / [ ] Não

**Observações:**

```
(anote aqui problemas encontrados durante a validação)
```

---

*Checklist criado para a validação pré-produção do AutoCRM. Somente após aprovação total iniciar ETAPA 09 (Vendas).*
