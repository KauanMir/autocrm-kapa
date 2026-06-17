# WIREFRAMES — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Desenvolvimento  
**Formato:** ASCII Art — Desktop (≥1024px) / Tablet (768-1023px) / Mobile (<768px)

---

## SUMÁRIO

1. Convenções de Notação
2. Login
3. Dashboard (ADMIN)
4. Dashboard (SELLER)
5. Leads — Lista
6. Lead — Detalhe
7. Pipeline (Kanban)
8. Tarefas
9. Visitas — Lista
10. Visitas — Calendário
11. Negociações — Lista
12. Negociação — Detalhe
13. Vendas
14. Relatórios
15. Configurações — Empresa
16. Configurações — Usuários
17. Configurações — Pipeline
18. Modais e Overlays

---

## 1. CONVENÇÕES DE NOTAÇÃO

```
╔═══╗  Borda externa do viewport/frame
║   ║

┌───┐  Container/Card/Panel
│   │

[   ]  Botão ou Input
[▼]    Dropdown/Select
[×]    Botão de fechar
[→]    Link ou ação de navegar
[✓]    Checkbox ou confirmar
[○]    Radio button (vazio)
[●]    Radio button (selecionado)

████   Barra de progresso/preenchimento
...    Conteúdo truncado ou repetido
⚠️     Alerta/Warning
●      Indicador de ponto/status

COLUNAS SIDEBAR: 14 chars de largura
ÁREA DE CONTEÚDO: largura restante
```

---

## 2. WIREFRAME: LOGIN

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║                                                                                  ║
║                                                                                  ║
║                                                                                  ║
║                          ┌────────────────────────────────────┐                 ║
║                          │                                    │                 ║
║                          │         [AutoCRM LOGO]             │                 ║
║                          │                                    │                 ║
║                          │    CRM para Revendas de Veículos   │                 ║
║                          │                                    │                 ║
║                          │  ─────────────────────────────     │                 ║
║                          │                                    │                 ║
║                          │  E-mail                            │                 ║
║                          │  ┌──────────────────────────────┐  │                 ║
║                          │  │ seu@email.com                │  │                 ║
║                          │  └──────────────────────────────┘  │                 ║
║                          │                                    │                 ║
║                          │  Senha           [Esqueci a senha] │                 ║
║                          │  ┌──────────────────────────────┐  │                 ║
║                          │  │ ••••••••••••           [👁]   │  │                 ║
║                          │  └──────────────────────────────┘  │                 ║
║                          │                                    │                 ║
║                          │  ┌──────────────────────────────┐  │                 ║
║                          │  │        Entrar na conta       │  │                 ║
║                          │  └──────────────────────────────┘  │                 ║
║                          │                                    │                 ║
║                          │  Não tem conta? Fale com o gestor  │                 ║
║                          │                                    │                 ║
║                          └────────────────────────────────────┘                 ║
║                                                                                  ║
║                   © 2026 AutoCRM · Todos os direitos reservados                  ║
║                                                                                  ║
╚══════════════════════════════════════════════════════════════════════════════════╝
```

### Tablet (768px)

```
╔══════════════════════════════════════════════╗
║                                              ║
║         ┌────────────────────────────────┐   ║
║         │        [AutoCRM LOGO]          │   ║
║         │  CRM para Revendas             │   ║
║         │                                │   ║
║         │  E-mail                        │   ║
║         │  ┌──────────────────────────┐  │   ║
║         │  │ seu@email.com            │  │   ║
║         │  └──────────────────────────┘  │   ║
║         │                                │   ║
║         │  Senha      [Esqueci a senha]  │   ║
║         │  ┌──────────────────────────┐  │   ║
║         │  │ ••••••••••••       [👁]   │  │   ║
║         │  └──────────────────────────┘  │   ║
║         │                                │   ║
║         │  ┌──────────────────────────┐  │   ║
║         │  │     Entrar na conta      │  │   ║
║         │  └──────────────────────────┘  │   ║
║         └────────────────────────────────┘   ║
║                                              ║
╚══════════════════════════════════════════════╝
```

### Mobile (375px)

```
╔════════════════════════════╗
║                            ║
║    [AutoCRM LOGO]          ║
║    CRM para Revendas       ║
║                            ║
║  E-mail                    ║
║  ┌────────────────────┐    ║
║  │ seu@email.com      │    ║
║  └────────────────────┘    ║
║                            ║
║  Senha                     ║
║  ┌────────────────────┐    ║
║  │ ••••••••••   [👁]  │    ║
║  └────────────────────┘    ║
║  [Esqueci a senha]         ║
║                            ║
║  ┌────────────────────┐    ║
║  │   Entrar na conta  │    ║
║  └────────────────────┘    ║
║                            ║
║  Sem conta? Fale c/ gestor ║
║                            ║
╚════════════════════════════╝
```

---

## 3. WIREFRAME: DASHBOARD (ADMIN)

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM      [Revenda XYZ ▼]                    [🔔 3]  [● Roberto G. ▼] ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║              ║                                                                  ║
║  📊 Dashboard║  Bom dia, Roberto!  📅 Segunda-feira, 1 de Junho de 2026        ║
║              ║  ─────────────────────────────────────────────────────────────  ║
║  👥 Leads    ║                                                                  ║
║              ║  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────┐║
║  📋 Pipeline ║  │ 👥            │ │ 📅            │ │ 💰            │ │ 🏆   │║
║              ║  │ Leads Hoje    │ │ Visitas Hoje  │ │ Vendas Mês    │ │Negoc.│║
║  ✅ Tarefas  ║  │               │ │               │ │               │ │Abert.│║
║              ║  │      5        │ │      8        │ │     23        │ │  21  │║
║  📅 Visitas  ║  │  ▲ +25% sem  │ │  3 confirmad. │ │  R$ 1.38M     │ │ 8 ap.│║
║              ║  └───────────────┘ └───────────────┘ └───────────────┘ └──────┘║
║  💰 Negoc.   ║                                                                  ║
║              ║  ┌───────────────────────────────────┐ ┌───────────────────────┐║
║  🏆 Vendas   ║  │  FUNIL DE VENDAS — Junho 2026      │ │  ⚠️ TAREFAS ATRASADAS │║
║              ║  │                                    │ │                       │║
║  📈 Relat.   ║  │  Novo         [█████████████] 124  │ │  João S.  · Ligar Lui │║
║              ║  │  Qualificado  [██████████   ]  89  │ │  2 dias atraso    [→] │║
║  ─────────── ║  │  Visita Ag.  [███████      ]  43  │ │                       │║
║              ║  │  Negociação  [████         ]  21  │ │  Ana R.   · Follow-up  │║
║  ⚙️  Config.  ║  │  Fechamento  [██           ]   8  │ │  1 dia atraso     [→] │║
║              ║  │                                    │ │                       │║
║              ║  │  Conversão total: 6.5%             │ │  Marcos · Neg. Maria  │║
║              ║  │             [Ver pipeline]          │ │  3 dias atraso    [→] │║
║              ║  └───────────────────────────────────┘ │                       │║
║              ║                                         │  [Ver todas tarefas]  │║
║              ║                                         └───────────────────────┘║
║              ║                                                                  ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │  RANKING VENDEDORES — Junho 2026              [Ver detalhes]│║
║              ║  │                                                              │║
║              ║  │  #   Vendedor     Leads  Visitas  Negs.  Vendas  Valor      │║
║              ║  │  ─────────────────────────────────────────────────────────  │║
║              ║  │  1   Marcos S.    34     12        7       8     R$480k     │║
║              ║  │  2   João F.      28      9        5       6     R$360k     │║
║              ║  │  3   Ana R.       22      7        4       5     R$300k     │║
║              ║  │  4   Lucas M.     18      5        3       4     R$240k     │║
║              ║  └─────────────────────────────────────────────────────────────┘║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Tablet (768px)

```
╔══════════════════════════════════════════════════╗
║  [≡] AutoCRM                     [🔔] [👤]       ║
╠══════════════════════════════════════════════════╣
║  Bom dia, Roberto! · Dom, 1 Jun 2026             ║
║  ───────────────────────────────────────────     ║
║                                                  ║
║  ┌──────────────────┐ ┌──────────────────┐       ║
║  │ Leads Hoje       │ │ Visitas Hoje     │       ║
║  │       5          │ │       8          │       ║
║  └──────────────────┘ └──────────────────┘       ║
║  ┌──────────────────┐ ┌──────────────────┐       ║
║  │ Vendas Mês       │ │ Negoc. Abertas   │       ║
║  │      23          │ │      21          │       ║
║  └──────────────────┘ └──────────────────┘       ║
║                                                  ║
║  FUNIL DE VENDAS                                 ║
║  ┌──────────────────────────────────────────┐    ║
║  │ Novo         124  [█████████████████]    │    ║
║  │ Qualificado   89  [██████████████   ]    │    ║
║  │ Visita Ag.    43  [███████          ]    │    ║
║  │ Negociação    21  [████             ]    │    ║
║  │ Fechamento     8  [██               ]    │    ║
║  └──────────────────────────────────────────┘    ║
║                                                  ║
║  ⚠️ TAREFAS ATRASADAS (3)                         ║
║  ┌──────────────────────────────────────────┐    ║
║  │ João · Ligar Luis · 2 dias         [→]   │    ║
║  │ Ana  · Follow-up  · 1 dia          [→]   │    ║
║  └──────────────────────────────────────────┘    ║
║                                                  ║
╚══════════════════════════════════════════════════╝
```

### Mobile (375px)

```
╔════════════════════════════╗
║  [≡] AutoCRM    [🔔] [👤]  ║
╠════════════════════════════╣
║  Bom dia, Roberto!         ║
║  Dom, 1 Jun 2026           ║
║  ─────────────────────     ║
║                            ║
║  ┌──────────┐ ┌──────────┐ ║
║  │ Leads    │ │ Visitas  │ ║
║  │ Hoje     │ │ Hoje     │ ║
║  │   5      │ │   8      │ ║
║  └──────────┘ └──────────┘ ║
║  ┌──────────┐ ┌──────────┐ ║
║  │ Vendas   │ │ Negoc.   │ ║
║  │ Mês      │ │ Abertas  │ ║
║  │   23     │ │   21     │ ║
║  └──────────┘ └──────────┘ ║
║                            ║
║  FUNIL                     ║
║  Novo       124            ║
║  Qualif.     89            ║
║  Visita Ag.  43            ║
║  Negociação  21            ║
║  Fechamento   8            ║
║                            ║
║  ⚠️ 3 tarefas atrasadas    ║
║  [Ver tarefas]             ║
║                            ║
╚════════════════════════════╝
```

---

## 4. WIREFRAME: DASHBOARD (SELLER)

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                         [🔔 1]  [● Marcos S. ▼] ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Bom dia, Marcos! Você tem 3 tarefas para hoje.                ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────┐║
║  📅 Visitas  ║  │ Meus Leads   │ │ Visitas       │ │ Negs. Abertas │ │Vend. │║
║  💰 Negoc.   ║  │ Ativos       │ │ Esta Semana   │ │               │ │ Mês  │║
║  🏆 Vendas   ║  │              │ │               │ │               │ │      │║
║  📈 Relat.   ║  │     34       │ │       4       │ │       7       │ │   8  │║
║  ─────────── ║  └───────────────┘ └───────────────┘ └───────────────┘ └──────┘║
║  ⚙️  Config.  ║                                                                  ║
║              ║  ┌──────────────────────────────────────────────────────────────┐║
║              ║  │  AGENDA DE HOJE — Segunda, 1 Jun                             │║
║              ║  │                                                              │║
║              ║  │  09:00  ● Visita   Carlos Silva  [Confirmada]  [Ver]        │║
║              ║  │  11:00  ○ Ligar    Pedro Santos  [Pendente]    [Ver]        │║
║              ║  │  14:00  ● Visita   Ana Costa     [Confirmada]  [Ver]        │║
║              ║  │  16:00  ○ Follow-up Maria Luz    [Pendente]    [Ver]        │║
║              ║  │                                                              │║
║              ║  │                                     [Ver toda minha agenda] │║
║              ║  └──────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  ┌──────────────────────────────────────────────────────────────┐║
║              ║  │  MEUS LEADS RECENTES                         [Ver todos]    │║
║              ║  │                                                              │║
║              ║  │  Carlos Silva   Golf GTI    [Em Negoc.]  Ontem 14:32   [→]  │║
║              ║  │  Pedro Santos   Honda HRV   [Qualific.]  Hoje 09:15    [→]  │║
║              ║  │  Ana Costa      VW Polo     [Novo]       Hoje 08:00    [→]  │║
║              ║  │  Maria Luz      Corolla     [Perdido]    15 dias atr.  [→]  │║
║              ║  └──────────────────────────────────────────────────────────────┘║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Mobile (375px)

```
╔════════════════════════════╗
║  [≡] AutoCRM    [🔔] [👤]  ║
╠════════════════════════════╣
║  Bom dia, Marcos!          ║
║  3 tarefas para hoje       ║
║  ─────────────────────     ║
║  ┌──────────┐ ┌──────────┐ ║
║  │ Meus     │ │ Visitas  │ ║
║  │ Leads    │ │ Semana   │ ║
║  │   34     │ │    4     │ ║
║  └──────────┘ └──────────┘ ║
║  ┌──────────┐ ┌──────────┐ ║
║  │ Negs.    │ │ Vendas   │ ║
║  │ Abertas  │ │ Mês      │ ║
║  │    7     │ │    8     │ ║
║  └──────────┘ └──────────┘ ║
║                            ║
║  AGENDA HOJE               ║
║  09:00 Visita Carlos [→]   ║
║  11:00 Ligar Pedro   [→]   ║
║  14:00 Visita Ana    [→]   ║
║  16:00 Follow Maria  [→]   ║
║                            ║
║  LEADS RECENTES            ║
║  Carlos Silva        [→]   ║
║  Pedro Santos        [→]   ║
║  Ana Costa           [→]   ║
║  [Ver todos]               ║
╚════════════════════════════╝
```

---

## 5. WIREFRAME: LEADS — LISTA

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Leads                                      [+ Novo Lead]       ║
║  👥 Leads ←  ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  🔍 [Buscar por nome, telefone ou e-mail...                  ] ║
║  📅 Visitas  ║                                                                  ║
║  💰 Negoc.   ║  Filtros ativos: [Status: Todos ×] [Vendedor: Todos ×]         ║
║  🏆 Vendas   ║  [+ Adicionar filtro ▼]                           [Limpar]     ║
║  📈 Relat.   ║  ─────────────────────────────────────────────────────────────  ║
║  ─────────── ║  234 leads encontrados  ·  Página 1 de 10                      ║
║  ⚙️  Config.  ║                                                                  ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │  Nome              Tel.          Veículo       Status  Vend.│║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ [CA] Carlos Silva  (11)9999-1111  Golf GTI     [Neg.] MarcosS║
║              ║  │      2 dias · Última: Visita realizada              [→ Ver] │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ [PE] Pedro Santos  (11)8888-2222  Honda HRV    [Qual] JoãoF. ║
║              ║  │      Hoje · Última: Ligação registrada              [→ Ver] │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ ⚠️ [AN] Ana Costa   (11)7777-3333  VW Polo      [Novo] AnaSR ║
║              ║  │      Hoje · Sem atividade · Tarefa atrasada         [→ Ver] │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ [MA] Maria Luz     (11)6666-4444  Toyota Corolla[Per.] Lucas║
║              ║  │      15 dias · Perdido: Preço                       [→ Ver] │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ [JO] João Ferreira (11)5555-5555  Honda Civic   [Conv] MarcosS║
║              ║  │      28 mai · Venda fechada em 28/05               [→ Ver] │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  [< Anterior]    1  2  3  4  5 ... 10    [Próxima >]           ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Tablet (768px)

```
╔══════════════════════════════════════════════════╗
║  [≡] AutoCRM · Leads              [+ Novo Lead] ║
╠══════════════════════════════════════════════════╣
║  🔍 [Buscar...                               ]   ║
║  [Filtros ▼]  234 leads                          ║
║  ───────────────────────────────────────────     ║
║                                                  ║
║  ┌────────────────────────────────────────────┐  ║
║  │[CA] Carlos Silva  (11)9999-1111      [→]   │  ║
║  │     Golf GTI  [Neg.]  Marcos  2 dias       │  ║
║  ├────────────────────────────────────────────┤  ║
║  │[PE] Pedro Santos  (11)8888-2222      [→]   │  ║
║  │     Honda HRV  [Qual]  João  Hoje          │  ║
║  ├────────────────────────────────────────────┤  ║
║  │⚠️[AN] Ana Costa  (11)7777-3333        [→]   │  ║
║  │     VW Polo  [Novo]  Ana  Tarefa atrasada  │  ║
║  └────────────────────────────────────────────┘  ║
║                                                  ║
║  [< 1  2  3  4  5  >]                           ║
╚══════════════════════════════════════════════════╝
```

### Mobile (375px)

```
╔════════════════════════════╗
║  [≡] Leads       [+ Novo] ║
╠════════════════════════════╣
║  🔍 [Buscar...          ]  ║
║  [Filtros ▼]  234 leads    ║
║  ─────────────────────     ║
║                            ║
║  ┌──────────────────────┐  ║
║  │ [CA] Carlos Silva    │  ║
║  │ (11) 9999-1111       │  ║
║  │ Golf GTI  [Neg.]     │  ║
║  │ Marcos · 2 dias  [→] │  ║
║  ├──────────────────────┤  ║
║  │ [PE] Pedro Santos    │  ║
║  │ (11) 8888-2222       │  ║
║  │ Honda HRV  [Qual]    │  ║
║  │ João · Hoje      [→] │  ║
║  ├──────────────────────┤  ║
║  │⚠️ [AN] Ana Costa     │  ║
║  │ (11) 7777-3333       │  ║
║  │ VW Polo  [Novo]      │  ║
║  │ Ana · Tarefa at. [→] │  ║
║  └──────────────────────┘  ║
║  [< Anterior] [Próxima >]  ║
╚════════════════════════════╝
```

---

## 6. WIREFRAME: LEAD DETALHE

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  ← Leads    Carlos Silva                [Editar] [+ Ação ▼]    ║
║  👥 Leads ←  ║  [Em Negociação]  ·  Marcos Silva  ·  Criado 28 mai por Amanda  ║
║  📋 Pipeline ║  ─────────────────────────────────────────────────────────────  ║
║  ✅ Tarefas  ║                                                                  ║
║  📅 Visitas  ║  ┌───────────────────────────────────┐ ┌──────────────────────┐ ║
║  💰 Negoc.   ║  │  INFORMAÇÕES DO LEAD               │ │  ATIVIDADES          │ ║
║  🏆 Vendas   ║  │                                   │ │                      │ ║
║  📈 Relat.   ║  │  📞 (11) 99999-1111          [📋] │ │  [Nota] [Tarefa]     │ ║
║  ─────────── ║  │  ✉  carlos@email.com         [📋] │ │  ─────────────────   │ ║
║  ⚙️  Config.  ║  │  🚗 Golf GTI 2022                  │ │                      │ ║
║              ║  │  💰 Financiamento                  │ │  Hoje, 14:32         │ ║
║              ║  │  🔄 Tem troca: Palio 2018 ~R$18k   │ │  👤 Marcos S.        │ ║
║              ║  │  💵 Budget: R$ 120.000              │ │  Visita realizada    │ ║
║              ║  │  📌 Origem: Indicação (João Pereira)│ │  "Cliente adorou o   │ ║
║              ║  │  ⚡ Urgência: Alta                  │ │   GTI. Vai consultar │ ║
║              ║  │                                   │ │   financiamento"     │ ║
║              ║  │  ─────────────────────────────    │ │                      │ ║
║              ║  │  PIPELINE                          │ │  ─────────────────   │ ║
║              ║  │  [Novo]→[Qualif.]→[Neg.●]→[Fech.] │ │                      │ ║
║              ║  │                   ↑ Atual          │ │  Ontem, 09:15        │ ║
║              ║  │                                   │ │  👤 Amanda R.        │ ║
║              ║  │  ─────────────────────────────    │ │  Visita agendada     │ ║
║              ║  │  ▼ VISITAS (2)           [+ Agendar│ │  Para: hoje 14:00    │ ║
║              ║  │    1 Jun 14:00  Realizada      [→] │ │                      │ ║
║              ║  │    3 Jun 10:00  Agendada       [→] │ │  ─────────────────   │ ║
║              ║  │                                   │ │                      │ ║
║              ║  │  ─────────────────────────────    │ │  28 mai, 10:42       │ ║
║              ║  │  ▼ NEGOCIAÇÕES (1)      [+ Nova]  │ │  👤 Amanda R.        │ ║
║              ║  │    Golf GTI  R$120k  Aberta   [→] │ │  Lead criado         │ ║
║              ║  │                                   │ │  Atribuído: Marcos   │ ║
║              ║  │  ─────────────────────────────    │ │                      │ ║
║              ║  │  ▼ TAREFAS (3)           [+ Nova] │ │                      │ ║
║              ║  │  ✅ Primeiro contato (concluída)   │ │                      │ ║
║              ║  │  ○  Confirmar financiamento · hj  │ │                      │ ║
║              ║  │  ○  Follow-up pós visita · amanhã │ │                      │ ║
║              ║  └───────────────────────────────────┘ └──────────────────────┘ ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Mobile (375px) — Com Tabs

```
╔════════════════════════════╗
║  ← Leads                  ║
║  Carlos Silva   [+ Ação ▼] ║
║  [Em Negociação]  Marcos   ║
╠════════════════════════════╣
║  [Info] [Timeline][Tarefas]║
╠════════════════════════════╣
║  (Tab Info ativa)          ║
║                            ║
║  📞 (11) 99999-1111        ║
║  ✉  carlos@email.com       ║
║  🚗 Golf GTI 2022          ║
║  💰 Financiamento          ║
║  🔄 Tem troca              ║
║                            ║
║  PIPELINE                  ║
║  Novo > Qualif > [Neg.] >  ║
║                            ║
║  VISITAS (2)               ║
║  1 Jun 14:00 Realizada [→] ║
║  3 Jun 10:00 Agendada  [→] ║
║  [+ Agendar]               ║
║                            ║
║  NEGOCIAÇÕES (1)           ║
║  Golf GTI R$120k Abert [→] ║
║  [+ Nova Negociação]       ║
╚════════════════════════════╝
```

---

## 7. WIREFRAME: PIPELINE (KANBAN)

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Pipeline           [Todos ▼] [Meu Pipeline] [Vendedor: Todos▼]║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline←║                                                                  ║
║  ✅ Tarefas  ║  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐  ║
║  📅 Visitas  ║  │ NOVO       │ │QUALIFICADO │ │VISITA AGEND│ │NEGOCIAÇÃO  │  ║
║  💰 Negoc.   ║  │ 124 leads  │ │ 89 leads   │ │ 43 leads   │ │ 21 leads   │  ║
║  🏆 Vendas   ║  │            │ │            │ │            │ │ R$ 1.98M   │  ║
║  📈 Relat.   ║  │ ┌────────┐ │ │ ┌────────┐ │ │ ┌────────┐ │ │ ┌────────┐ │  ║
║  ─────────── ║  │ │  [CA]  │ │ │ │  [PE]  │ │ │ │  [AN]  │ │ │ │  [MA]  │ │  ║
║  ⚙️  Config.  ║  │ │ Carlos │ │ │ │ Pedro  │ │ │ │  Ana   │ │ │ │ Maria  │ │  ║
║              ║  │ │ Silva  │ │ │ │ Santos │ │ │ │ Costa  │ │ │ │  Luz   │ │  ║
║              ║  │ │Golf GTI│ │ │ │ HRV    │ │ │ │ Polo   │ │ │ │Corolla │ │  ║
║              ║  │ │ Marcos │ │ │ │ João   │ │ │ │ Ana S. │ │ │ │ Lucas  │ │  ║
║              ║  │ │ 2 dias │ │ │ │ Hoje   │ │ │ │ Amanhã │ │ │ │R$95k   │ │  ║
║              ║  │ └────────┘ │ │ └────────┘ │ │ └────────┘ │ │ └────────┘ │  ║
║              ║  │            │ │            │ │            │ │            │  ║
║              ║  │ ┌────────┐ │ │ ┌────────┐ │ │ ┌────────┐ │ │ ┌────────┐ │  ║
║              ║  │ │ ⚠️ [JO]│ │ │ │  ...   │ │ │ │  ...   │ │ │ │  [CA]  │ │  ║
║              ║  │ │  João  │ │ │ └────────┘ │ │ └────────┘ │ │ │ Carlos │ │  ║
║              ║  │ │Ferreira│ │ │            │ │            │ │ │ Alves  │ │  ║
║              ║  │ │ Civic  │ │ │            │ │            │ │ │R$120k  │ │  ║
║              ║  │ │ Marcos │ │ │            │ │            │ │ └────────┘ │  ║
║              ║  │ │ Hoje   │ │ │            │ │            │ │            │  ║
║              ║  │ └────────┘ │ │            │ │            │ │ [+ Lead]   │  ║
║              ║  │            │ │            │ │            │ │            │  ║
║              ║  │ [+ Lead]   │ │            │ │            │ │            │  ║
║              ║  └────────────┘ └────────────┘ └────────────┘ └────────────┘  ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Mobile (375px) — Com Tabs

```
╔════════════════════════════╗
║  [≡] Pipeline    [Filtros] ║
╠════════════════════════════╣
║  [Nov][Qual][Visit][Neg][Fec]  ║
║  ← scroll horizontal →     ║
╠════════════════════════════╣
║  NEGOCIAÇÃO  ·  21 leads   ║
║  R$ 1.98M potencial        ║
║  ─────────────────────     ║
║  ┌──────────────────────┐  ║
║  │  [MA] Maria Luz      │  ║
║  │  Toyota Corolla      │  ║
║  │  Lucas M. · R$95k    │  ║
║  │  Ontem           [→] │  ║
║  ├──────────────────────┤  ║
║  │  [CA] Carlos Alves   │  ║
║  │  VW Polo 2023        │  ║
║  │  Marcos · R$120k     │  ║
║  │  2 dias          [→] │  ║
║  └──────────────────────┘  ║
║                            ║
║  [+ Novo Lead nesta etapa] ║
╚════════════════════════════╝
```

---

## 8. WIREFRAME: TAREFAS

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Tarefas                                      [+ Nova Tarefa]   ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas ←║  [Hoje 5] [Esta Semana] [Próx. Semana] [Todas] [Atrasadas ⚠️3] ║
║  📅 Visitas  ║  Vendedor: [Todos ▼]   Status: [Pendente ▼]                    ║
║  💰 Negoc.   ║  ─────────────────────────────────────────────────────────────  ║
║  🏆 Vendas   ║                                                                  ║
║  📈 Relat.   ║  ⚠️ ATRASADAS (3)                                                ║
║  ─────────── ║  ┌─────────────────────────────────────────────────────────────┐║
║  ⚙️  Config.  ║  │ ○ [Alta] Ligar Carlos Silva             29 mai · Marcos S. │║
║              ║  │   Primeiro contato pós qualificação  Lead: Carlos Silva [→] │║
║              ║  │                                               [✓ Concluir]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ ○ [Alta] Follow-up Ana Costa           30 mai · João F.     │║
║              ║  │   Verificar obtenção de financiamento Lead: Ana Costa  [→]  │║
║              ║  │                                               [✓ Concluir]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ ○ [Méd] Reagendar visita Pedro Santos   31 mai · Marcos S.  │║
║              ║  │   Cliente não compareceu             Lead: Pedro Santos [→] │║
║              ║  │                                               [✓ Concluir]  │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  HOJE (5)                                                        ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │ ○ [Méd] Confirmar visita Pedro Santos  14:00 · Marcos   [✓] │║
║              ║  │   Confirmar presença na visita de amanhã  Lead: Pedro    [→] │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ ○ [Bai] Enviar info financiamento Maria 17:00 · Ana S.  [✓] │║
║              ║  │   Cliente pediu simulação de parcelas     Lead: Maria    [→] │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  CONCLUÍDAS HOJE (8)                   [Ver todas concluídas]  ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

### Mobile (375px)

```
╔════════════════════════════╗
║  [≡] Tarefas    [+ Nova]  ║
╠════════════════════════════╣
║  [Hoje][Sem.][Atr. ⚠️3]   ║
╠════════════════════════════╣
║  ⚠️ ATRASADAS (3)          ║
║  ┌──────────────────────┐  ║
║  │○[Alta] Ligar Carlos  │  ║
║  │  29 mai · Marcos     │  ║
║  │  Lead: Carlos S. [→] │  ║
║  │           [✓ Concluir]│  ║
║  ├──────────────────────┤  ║
║  │○[Alta] Follow Ana    │  ║
║  │  30 mai · João       │  ║
║  │  Lead: Ana Costa [→] │  ║
║  │           [✓ Concluir]│  ║
║  └──────────────────────┘  ║
║                            ║
║  HOJE (5)                  ║
║  ┌──────────────────────┐  ║
║  │○[Méd] Confirmar visit│  ║
║  │  14:00 · Marcos      │  ║
║  │  Lead: Pedro S.  [→] │  ║
║  │           [✓ Concluir]│  ║
║  └──────────────────────┘  ║
╚════════════════════════════╝
```

---

## 9. WIREFRAME: VISITAS — LISTA

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Visitas                                    [+ Agendar Visita]  ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  [Lista ●] [Calendário ○]    Vendedor: [Todos ▼] Status: [▼]  ║
║  📅 Visitas ←║  ─────────────────────────────────────────────────────────────  ║
║  💰 Negoc.   ║                                                                  ║
║  🏆 Vendas   ║  ⚠️ RESULTADOS PENDENTES (2)                                     ║
║  📈 Relat.   ║  ┌─────────────────────────────────────────────────────────────┐║
║  ─────────── ║  │ ⚠️ 28 mai · Bruno Costa / João / Honda Civic               │║
║  ⚙️  Config.  ║  │    Visita sem resultado registrado         [Registrar]     │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  HOJE — Segunda, 1 Jun 2026  (4 visitas)                       ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │ 09:00  Carlos Silva   / Marcos S. / Golf GTI [Confirmada] ✎ │║
║              ║  │ 11:00  Pedro Santos   / João F.  / Honda HRV [Realizada]  → │║
║              ║  │ 14:00  Ana Costa      / Marcos S./ VW Polo   [Confirmada] ✎ │║
║              ║  │ 16:00  Maria Luz      / Ana S.  / Corolla    [Agendada]   ✎ │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  AMANHÃ — Terça, 2 Jun 2026  (2 visitas)                       ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │ 10:00  João Ferreira  / Lucas M./ Honda Civic [Agendada]  ✎ │║
║              ║  │ 15:00  Sandra Lima    / Marcos S./ VW Creta   [Agendada]  ✎ │║
║              ║  └─────────────────────────────────────────────────────────────┘║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 10. WIREFRAME: VISITAS — CALENDÁRIO

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║              ║  Visitas                                    [+ Agendar Visita]  ║
║              ║  [Lista ○] [Calendário ●]    Vendedor: [Todos ▼]               ║
║              ║  ─────────────────────────────────────────────────────────────  ║
║              ║                                                                  ║
║              ║  ◄ Junho 2026 ►                                                 ║
║              ║                                                                  ║
║              ║  Dom   Seg   Ter   Qua   Qui   Sex   Sáb                       ║
║              ║  ─────────────────────────────────────────────────────────────  ║
║              ║          [1]   [2]   [3]   [4]   [5]   6                       ║
║              ║          [4]   [2]   [3]   [1]   [2]                           ║
║              ║                                                                  ║
║              ║  7      [8]   [9]  [10]  [11]  [12]  13                        ║
║              ║         [1]   [3]   [2]   [1]                                  ║
║              ║                                                                  ║
║              ║  14    [15]  [16]  [17]  [18]  [19]  20                        ║
║              ║         [2]         [1]                                         ║
║              ║                                                                  ║
║              ║  ─────────────────────────────────────────────────────────────  ║
║              ║  Número entre [] = visitas naquele dia                          ║
║              ║  Clique no dia para ver lista detalhada                         ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 11. WIREFRAME: NEGOCIAÇÕES — LISTA

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Negociações                             [+ Nova Negociação]    ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  Status: [Todas ▼]  Vendedor: [Todos ▼]  Período: [Mês ▼]     ║
║  📅 Visitas  ║  ─────────────────────────────────────────────────────────────  ║
║  💰 Negoc. ← ║                                                                  ║
║  🏆 Vendas   ║  ⏳ AGUARDANDO APROVAÇÃO (2)                                    ║
║  📈 Relat.   ║  ┌─────────────────────────────────────────────────────────────┐║
║  ─────────── ║  │ Pedro Santos · Honda HRV 2022 · R$105.000 · Marcos · 30 mai │║
║  ⚙️  Config.  ║  │ Desconto 8% (acima limite de 5%)       [Aprovar] [Recusar] │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  ABERTAS (21)                                                    ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │ Carlos Silva · Golf GTI 2022 · R$120.000 · Marcos · Aberta  │║
║              ║  │ Criada: 28 mai  ·  Última ativ: hoje 14:32            [→]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ Ana Costa · VW Polo 2023 · R$89.000 · João · Aberta         │║
║              ║  │ Criada: 30 mai  ·  Última ativ: ontem 10:15           [→]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │ João Ferreira · Honda Civic · R$75.000 · Lucas · Aberta     │║
║              ║  │ Criada: 25 mai  ·  Última ativ: 3 dias atrás          [→]  │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  FECHADAS ESTE MÊS (8)            Total: R$ 720.000            ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 12. WIREFRAME: NEGOCIAÇÃO — DETALHE

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║              ║  ← Negociações    Carlos Silva · Golf GTI 2022                 ║
║              ║  [Aberta]  · Marcos Silva  · Criada 28 mai                     ║
║              ║  ─────────────────────────────────────────────────────────────  ║
║              ║  ┌────────────────────────────────────────┐ ┌─────────────────┐ ║
║              ║  │  DETALHES DA NEGOCIAÇÃO                 │ │  HISTÓRICO      │ ║
║              ║  │                                         │ │  DE PROPOSTAS   │ ║
║              ║  │  Lead: Carlos Silva               [→]  │ │                 │ ║
║              ║  │  Visita: 1 Jun 14:00  Realizada   [→]  │ │ 28 mai · Marcos │ ║
║              ║  │                                         │ │ Proposta vendedor│ ║
║              ║  │  Veículo: Golf GTI 2022                 │ │ R$ 125.000      │ ║
║              ║  │  Cor: Prata  ·  Placa: —               │ │ Financ. 48x     │ ║
║              ║  │  Preço de tabela: R$ 125.000            │ │                 │ ║
║              ║  │  Valor proposto: R$ 120.000             │ │ ─────────────── │ ║
║              ║  │  Desconto: R$ 5.000 (4%)               │ │                 │ ║
║              ║  │                                         │ │ 30 mai · cliente│ ║
║              ║  │  Forma de pagamento: Financiamento      │ │ Contra-proposta │ ║
║              ║  │  Parcelas: 48x                          │ │ R$ 115.000      │ ║
║              ║  │  Entrada: R$ 20.000                     │ │ "Tenho proposta  │ ║
║              ║  │                                         │ │  concorrente"   │ ║
║              ║  │  Troca: Palio 2018 → R$ 18.000         │ │                 │ ║
║              ║  │                                         │ │ ─────────────── │ ║
║              ║  │  Extras: IPVA 2027 pago                 │ │                 │ ║
║              ║  │                                         │ │ 1 jun · Marcos  │ ║
║              ║  │  ─────────────────────────────────────  │ │ Contra-proposta │ ║
║              ║  │  Vendedor: Marcos Silva                 │ │ R$ 120.000 +    │ ║
║              ║  │  Status: Aberta                         │ │ IPVA 2027 pago  │ ║
║              ║  │                                         │ │                 │ ║
║              ║  │  ─────────────────────────────────────  │ │[+ Nova Proposta]│ ║
║              ║  │                                         │ └─────────────────┘ ║
║              ║  │  [Fechar Venda]  [Marcar Perdida]       │                     ║
║              ║  │  [Solicitar Aprovação]                  │                     ║
║              ║  └─────────────────────────────────────────┘                     ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 13. WIREFRAME: VENDAS

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Vendas              Período: [Junho 2026 ▼]  [Exportar CSV]   ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  ┌────────────────┐ ┌────────────────┐ ┌──────────┐ ┌────────┐ ║
║  📅 Visitas  ║  │ 23 vendas      │ │ R$ 1.380.000   │ │ R$60.000 │ │ 8 ag.  │ ║
║  💰 Negoc.   ║  │ este mês       │ │ volume total   │ │ t. médio │ │ entreg.│ ║
║  🏆 Vendas ← ║  └────────────────┘ └────────────────┘ └──────────┘ └────────┘ ║
║  📈 Relat.   ║  ─────────────────────────────────────────────────────────────  ║
║  ─────────── ║                                                                  ║
║  ⚙️  Config.  ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │  Cliente         Veículo         Valor     Vendedor  Status │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │  Carlos Silva    Golf GTI 2022   R$120.000  Marcos  Entregue│║
║              ║  │  28 mai  ·  Financiamento 48x  ·  Entregue 3 jun      [→]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │  Ana Costa       VW Polo 2023    R$ 89.000  João    Ag. Entr│║
║              ║  │  30 mai  ·  À vista  ·  Entrega prevista: 5 jun       [→]  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │  João Ferreira   Honda Civic 22   R$ 75.000  Lucas   Ag. Entr║
║              ║  │  25 mai  ·  Consórcio  ·  Entrega prevista: 7 jun    [→]  │║
║              ║  └─────────────────────────────────────────────────────────────┘║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 14. WIREFRAME: RELATÓRIOS

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Relatórios                                                     ║
║  👥 Leads    ║  ─────────────────────────────────────────────────────────────  ║
║  📋 Pipeline ║                                                                  ║
║  ✅ Tarefas  ║  ┌──────────────────────────────────────────────────────────┐   ║
║  📅 Visitas  ║  │ [Leads] [Conversão] [Visitas] [Vendas] [Performance ●]  │   ║
║  💰 Negoc.   ║  └──────────────────────────────────────────────────────────┘   ║
║  🏆 Vendas   ║                                                                  ║
║  📈 Relat. ← ║  Período: [Junho 2026 ▼]  Vendedor: [Todos ▼]  [Exportar CSV] ║
║  ─────────── ║  ─────────────────────────────────────────────────────────────  ║
║  ⚙️  Config.  ║                                                                  ║
║              ║  ┌─────────────────────────────────────────────────────────────┐║
║              ║  │  Vendedor    Leads  Qualif.  Visitas  Negs.  Vendas  Valor  │║
║              ║  │             Receb.  Leads    Realiz.  Ab.    Fech.   Total  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │  Marcos S.   34    24(71%)    12        7      8    R$480k  │║
║              ║  │  João F.     28    18(64%)     9        5      6    R$360k  │║
║              ║  │  Ana R.      22    15(68%)     7        4      5    R$300k  │║
║              ║  │  Lucas M.    18    11(61%)     5        3      4    R$240k  │║
║              ║  ├─────────────────────────────────────────────────────────────┤║
║              ║  │  TOTAL      102    68(67%)    33       19     23   R$1.38M  │║
║              ║  └─────────────────────────────────────────────────────────────┘║
║              ║                                                                  ║
║              ║  ┌─────────────────────────────────┐ ┌────────────────────────┐ ║
║              ║  │  TAXA CONVERSÃO POR ETAPA        │ │  MOTIVOS DE PERDA      │ ║
║              ║  │                                  │ │                        │ ║
║              ║  │  Lead → Qualif.  67% [████████] │ │  Preço     40% [████]  │ ║
║              ║  │  Qualif.→ Visita 49% [██████  ] │ │  Produto   25% [███ ]  │ ║
║              ║  │  Visita → Neg.   58% [███████ ] │ │  Concorr.  20% [██  ]  │ ║
║              ║  │  Neg. → Venda    34% [████    ] │ │  Prazo     10% [█   ]  │ ║
║              ║  │  Conv. geral: 6.5%               │ │  Outros     5% [    ]  │ ║
║              ║  └─────────────────────────────────┘ └────────────────────────┘ ║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 15. WIREFRAME: CONFIGURAÇÕES — EMPRESA

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  [≡]  AutoCRM                                                  [🔔]  [👤]      ║
╠══════════════╦═════════════════════════════════════════════════════════════════╣
║  📊 Dashboard║  Configurações                                                  ║
║  ...         ║  ─────────────────────────────────────────────────────────────  ║
║  ─────────── ║                                                                  ║
║  ⚙️  Config. ←║  ┌────────────────────┐ ┌─────────────────────────────────────┐║
║              ║  │  ● Empresa          │ │  INFORMAÇÕES DA EMPRESA             │║
║              ║  │  ○ Usuários         │ │                                     │║
║              ║  │  ○ Pipeline         │ │  Logo atual:                        │║
║              ║  │  ○ Notificações     │ │  [  Logo AutoCRM ]  [Trocar Logo]  │║
║              ║  │  ○ Minha Conta      │ │                                     │║
║              ║  └────────────────────┘ │  Nome da Empresa *                  │║
║              ║                         │  ┌─────────────────────────────────┐ │║
║              ║                         │  │ Revenda XYZ Automóveis          │ │║
║              ║                         │  └─────────────────────────────────┘ │║
║              ║                         │                                     │║
║              ║                         │  CNPJ                 Telefone      │║
║              ║                         │  ┌──────────────────┐ ┌──────────┐  │║
║              ║                         │  │ 00.000.000/0001-00│ │(11)3000..│  │║
║              ║                         │  └──────────────────┘ └──────────┘  │║
║              ║                         │                                     │║
║              ║                         │  E-mail de Contato                  │║
║              ║                         │  ┌─────────────────────────────────┐ │║
║              ║                         │  │ contato@revendaxyz.com.br       │ │║
║              ║                         │  └─────────────────────────────────┘ │║
║              ║                         │                                     │║
║              ║                         │  Cidade               Estado        │║
║              ║                         │  ┌──────────────────┐ ┌──────────┐  │║
║              ║                         │  │ São Paulo         │ │ SP  [▼]  │  │║
║              ║                         │  └──────────────────┘ └──────────┘  │║
║              ║                         │                                     │║
║              ║                         │  Fuso Horário                       │║
║              ║                         │  ┌─────────────────────────────────┐ │║
║              ║                         │  │ America/Sao_Paulo (GMT-3)  [▼] │ │║
║              ║                         │  └─────────────────────────────────┘ │║
║              ║                         │                                     │║
║              ║                         │          [  Salvar Alterações  ]    │║
║              ║                         └─────────────────────────────────────┘║
╚══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 16. WIREFRAME: CONFIGURAÇÕES — USUÁRIOS

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  ...Sidebar...║  Configurações → Usuários             [+ Convidar Usuário]     ║
║               ║  ─────────────────────────────────────────────────────────────  ║
║               ║                                                                  ║
║               ║  ┌──────────────────────┐ ┌────────────────────────────────────┐║
║               ║  │  ● Empresa           │ │  USUÁRIOS DA EMPRESA (8)           │║
║               ║  │  ● Usuários ←        │ │                                    │║
║               ║  │  ○ Pipeline          │ │  Nome         Perfil   Status Ações│║
║               ║  │  ○ Notificações      │ │  ─────────────────────────────── │║
║               ║  │  ○ Minha Conta       │ │  Roberto G.   ADMIN    ✅Ativo  [⋮]│║
║               ║  └──────────────────────┘ │  Marcos S.    SELLER   ✅Ativo  [⋮]│║
║               ║                           │  João F.      SELLER   ✅Ativo  [⋮]│║
║               ║                           │  Ana R.       SELLER   ✅Ativo  [⋮]│║
║               ║                           │  Lucas M.     SELLER   ✅Ativo  [⋮]│║
║               ║                           │  Amanda R.    SDR      ✅Ativo  [⋮]│║
║               ║                           │  Pedro L.     SDR      ✅Ativo  [⋮]│║
║               ║                           │  Sandra K.    SELLER   ❌Inativo[⋮]│║
║               ║                           │                                    │║
║               ║                           │  [⋮] = Editar | Desativar | Reset senha║
║               ║                           └────────────────────────────────────┘║
╚═══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 17. WIREFRAME: CONFIGURAÇÕES — PIPELINE

### Desktop (1280px)

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║  ...Sidebar...║  Configurações → Pipeline                                       ║
║               ║  ─────────────────────────────────────────────────────────────  ║
║               ║                                                                  ║
║               ║  ┌──────────────────────┐ ┌────────────────────────────────────┐║
║               ║  │  ○ Empresa           │ │  ETAPAS DO PIPELINE                │║
║               ║  │  ○ Usuários          │ │  Arraste para reordenar            │║
║               ║  │  ● Pipeline ←        │ │                                    │║
║               ║  │  ○ Notificações      │ │  [⠿] 1. Novo         [Padrão] [⋯] │║
║               ║  │  ○ Minha Conta       │ │  [⠿] 2. Qualificado         [⋯]   │║
║               ║  └──────────────────────┘ │  [⠿] 3. Visita Agendada     [⋯]   │║
║               ║                           │  [⠿] 4. Negociação          [⋯]   │║
║               ║                           │  [⠿] 5. Fechamento          [⋯]   │║
║               ║                           │                                    │║
║               ║                           │         [+ Adicionar Etapa]        │║
║               ║                           │                                    │║
║               ║                           │  ─────────────────────────────     │║
║               ║                           │  Preview do Kanban:                │║
║               ║                           │  [Novo][Qual.][Visit.][Neg.][Fech.]│║
║               ║                           │                                    │║
║               ║                           │            [Salvar Pipeline]       │║
║               ║                           └────────────────────────────────────┘║
╚═══════════════╩═════════════════════════════════════════════════════════════════╝
```

---

## 18. MODAIS E OVERLAYS

### Modal: Novo Lead

```
╔════════════════════════════════════════════════════════╗
║  Novo Lead                                      [×]   ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  Nome completo *                                       ║
║  ┌──────────────────────────────────────────────────┐  ║
║  │ Ex: Carlos Eduardo da Silva                      │  ║
║  └──────────────────────────────────────────────────┘  ║
║                                                        ║
║  Telefone *                           E-mail           ║
║  ┌─────────────────────────┐ ┌──────────────────────┐  ║
║  │ (00) 00000-0000         │ │ email@exemplo.com    │  ║
║  └─────────────────────────┘ └──────────────────────┘  ║
║                                                        ║
║  ⚠️  Duplicata detectada: "(11) 99999-1111 já existe  ║
║  como Carlos Silva. Ver lead existente? [Ver]          ║
║                                                        ║
║  Veículo de Interesse          Forma de Pagamento      ║
║  ┌─────────────────────────┐ ┌──────────────────────┐  ║
║  │ Ex: Golf GTI 2022       │ │ Selecione       [▼]  │  ║
║  └─────────────────────────┘ └──────────────────────┘  ║
║                                                        ║
║  Possui veículo para troca?    Urgência                ║
║  [○ Sim]  [● Não]             ┌──────────────────────┐ ║
║                                │ Selecione       [▼] │ ║
║                                └──────────────────────┘ ║
║  Vendedor Responsável                                  ║
║  ┌──────────────────────────────────────────────────┐  ║
║  │ Selecione o vendedor                        [▼]  │  ║
║  └──────────────────────────────────────────────────┘  ║
║                                                        ║
║  Origem do Lead                                        ║
║  ┌──────────────────────────────────────────────────┐  ║
║  │ Selecione a origem                          [▼]  │  ║
║  └──────────────────────────────────────────────────┘  ║
║                                                        ║
║  Observações iniciais                                  ║
║  ┌──────────────────────────────────────────────────┐  ║
║  │                                                  │  ║
║  │                                                  │  ║
║  └──────────────────────────────────────────────────┘  ║
║                                                        ║
║  [      Cancelar      ]         [   Salvar Lead   ]   ║
╚════════════════════════════════════════════════════════╝
```

### Modal: Registrar Resultado de Visita

```
╔═════════════════════════════════════════════════╗
║  Registrar Resultado da Visita            [×]  ║
╠═════════════════════════════════════════════════╣
║  Carlos Silva · 1 Jun 2026 14:00               ║
║  ─────────────────────────────────────          ║
║                                                 ║
║  Resultado da visita:                           ║
║  [● Realizada  ]                                ║
║  [○ Não compareceu ]                            ║
║  [○ Reagendou      ]                            ║
║                                                 ║
║  Observações sobre a visita * (mín. 20 chars)  ║
║  ┌─────────────────────────────────────────┐   ║
║  │ Cliente adorou o Golf GTI. Muito        │   ║
║  │ interessado mas quer consultar banco.   │   ║
║  │                                         │   ║
║  └─────────────────────────────────────────┘   ║
║  ✅ 63 caracteres (mínimo 20)                   ║
║                                                 ║
║  [○] Criar negociação agora                     ║
║                                                 ║
║  [     Cancelar      ]  [ Salvar Resultado ]    ║
╚═════════════════════════════════════════════════╝
```

### Modal: Fechar Venda

```
╔═════════════════════════════════════════════════════╗
║  Fechar Venda                                 [×]  ║
╠═════════════════════════════════════════════════════╣
║  Carlos Silva · Golf GTI 2022                       ║
║  ───────────────────────────────────────────        ║
║                                                     ║
║  Valor Final da Venda *                             ║
║  ┌───────────────────────────────────────────────┐  ║
║  │ R$ 120.000,00                                 │  ║
║  └───────────────────────────────────────────────┘  ║
║                                                     ║
║  Forma de Pagamento *    Parcelas                   ║
║  ┌────────────────────┐  ┌──────────────────────┐   ║
║  │ Financiamento [▼]  │  │ 48x             [▼]  │   ║
║  └────────────────────┘  └──────────────────────┘   ║
║                                                     ║
║  Entrada                  Valor de Troca            ║
║  ┌────────────────────┐  ┌──────────────────────┐   ║
║  │ R$ 20.000,00       │  │ R$ 18.000,00         │   ║
║  └────────────────────┘  └──────────────────────┘   ║
║                                                     ║
║  Data Prevista de Entrega                           ║
║  ┌───────────────────────────────────────────────┐  ║
║  │ 10/06/2026                              [📅]  │  ║
║  └───────────────────────────────────────────────┘  ║
║                                                     ║
║  Extras Incluídos                                   ║
║  ┌───────────────────────────────────────────────┐  ║
║  │ IPVA 2027 pago, tanque cheio                  │  ║
║  └───────────────────────────────────────────────┘  ║
║                                                     ║
║  RESUMO: R$120k · Financ. 48x · Entrada R$20k      ║
║  Troca: Palio 2018 (R$18k) · Entrega: 10/jun       ║
║                                                     ║
║  [      Cancelar       ]    [ ✓ Confirmar Venda ]   ║
╚═════════════════════════════════════════════════════╝
```

### Modal: Confirmação Destrutiva

```
╔════════════════════════════════════════╗
║  Marcar Lead como Perdido        [×]  ║
╠════════════════════════════════════════╣
║                                        ║
║  Tem certeza que deseja marcar         ║
║  Carlos Silva como perdido?            ║
║                                        ║
║  Esta ação pode ser desfeita           ║
║  pelo gestor, mas o lead sairá         ║
║  do seu pipeline ativo.                ║
║                                        ║
║  Motivo de Perda *                     ║
║  ┌────────────────────────────────┐    ║
║  │ Selecione o motivo        [▼] │    ║
║  └────────────────────────────────┘    ║
║                                        ║
║  Observações (opcional)                ║
║  ┌────────────────────────────────┐    ║
║  │                                │    ║
║  └────────────────────────────────┘    ║
║                                        ║
║  [  Cancelar  ]  [Marcar como Perdido] ║
╚════════════════════════════════════════╝
```

---

*Documento aprovado pelo time de UX em 2026-06-01. Wireframes são representações de baixa fidelidade — detalhes visuais finais seguem o UX_BIBLE.md.*
