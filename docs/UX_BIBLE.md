# UX BIBLE — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Desenvolvimento  
**Classificação:** Documento de Design Confidencial

---

## SUMÁRIO

1. Sistema de Design
2. Princípios de UX
3. Tela: Login
4. Tela: Dashboard
5. Tela: Leads (Lista)
6. Tela: Lead Detail
7. Tela: Pipeline
8. Tela: Tarefas
9. Tela: Visitas
10. Tela: Negociações
11. Tela: Vendas
12. Tela: Relatórios
13. Tela: Configurações
14. Componentes Globais
15. Padrões de Responsividade

---

## 1. SISTEMA DE DESIGN

### 1.1 Paleta de Cores

**Cores Primárias:**
- `primary-600`: #2563EB — Azul principal (botões, links, ações primárias)
- `primary-700`: #1D4ED8 — Azul hover
- `primary-50`: #EFF6FF — Azul ultra-claro (backgrounds de destaque)

**Cores Semânticas:**
- `success-500`: #22C55E — Verde (venda fechada, status positivo)
- `success-50`: #F0FDF4 — Verde claro (fundo de badge de sucesso)
- `warning-500`: #F59E0B — Âmbar (tarefas atrasadas, atenção)
- `warning-50`: #FFFBEB — Âmbar claro (fundo de alerta)
- `danger-500`: #EF4444 — Vermelho (erros, perda, cancelamento)
- `danger-50`: #FEF2F2 — Vermelho claro (fundo de badge de erro)
- `info-500`: #3B82F6 — Azul info (informações neutras)

**Cores Neutras:**
- `gray-900`: #111827 — Texto principal
- `gray-700`: #374151 — Texto secundário
- `gray-500`: #6B7280 — Texto terciário / placeholders
- `gray-300`: #D1D5DB — Borders
- `gray-100`: #F3F4F6 — Backgrounds de cards
- `gray-50`: #F9FAFB — Background de página
- `white`: #FFFFFF — Cards, modais

**Cores de Status de Lead:**
- Novo: `blue-100 / blue-700`
- Qualificado: `indigo-100 / indigo-700`
- Em Negociação: `yellow-100 / yellow-700`
- Convertido: `green-100 / green-700`
- Perdido: `red-100 / red-700`

### 1.2 Tipografia

**Família:** Inter (Google Fonts — sem custo, excelente legibilidade)

**Escala:**
- `text-xs`: 12px / line-height 16px — Labels, meta informações
- `text-sm`: 14px / line-height 20px — Corpo de texto, formulários
- `text-base`: 16px / line-height 24px — Texto principal
- `text-lg`: 18px / line-height 28px — Subtítulos de seção
- `text-xl`: 20px / line-height 28px — Títulos de página
- `text-2xl`: 24px / line-height 32px — Títulos de dashboard
- `text-3xl`: 30px / line-height 36px — Números de KPI

**Pesos:**
- `font-normal` (400): Corpo de texto
- `font-medium` (500): Labels de formulário, meta informações importantes
- `font-semibold` (600): Títulos de seção, valores importantes
- `font-bold` (700): KPIs principais, títulos de página

### 1.3 Espaçamento

Sistema baseado em múltiplos de 4px (Tailwind padrão):
- `space-1`: 4px
- `space-2`: 8px
- `space-3`: 12px
- `space-4`: 16px
- `space-6`: 24px
- `space-8`: 32px
- `space-12`: 48px
- `space-16`: 64px

**Padding de Cards:** `p-6` (24px)
**Gap entre Cards:** `gap-6` (24px)
**Padding de Formulários:** `p-4` (16px) para campos, `p-6` para containers
**Padding de Botões:** `px-4 py-2` (botão padrão), `px-6 py-3` (botão primário grande)

### 1.4 Raio de Borda (Border Radius)

- `rounded`: 4px — Inputs, campos de texto
- `rounded-md`: 6px — Cards secundários
- `rounded-lg`: 8px — Cards principais, modais
- `rounded-xl`: 12px — Cards de KPI no dashboard
- `rounded-full`: 9999px — Badges, avatares, tags de status

### 1.5 Sombras

- `shadow-sm`: Inputs com foco, cards em hover sutil
- `shadow`: Cards padrão
- `shadow-md`: Dropdowns, tooltips
- `shadow-lg`: Modais, drawers laterais
- `shadow-xl`: Sidebars fixas

### 1.6 Ícones

**Biblioteca:** Lucide React (MIT, moderno, consistente)

**Tamanhos padrão:**
- `size-4` (16px): Ícones em badges, dentro de inputs
- `size-5` (20px): Ícones em botões, listas
- `size-6` (24px): Ícones de navegação, títulos de seção
- `size-8` (32px): Ícones em estados vazios

---

## 2. PRINCÍPIOS DE UX

### 2.1 Velocidade Acima de Tudo
Cada ação crítica (cadastrar lead, atualizar status, registrar resultado) deve ser completada em no máximo 3 cliques a partir do ponto de entrada natural. Informações essenciais devem estar visíveis sem scroll na viewport principal.

### 2.2 Contexto Sempre Visível
Ao trabalhar em um lead, o usuário deve sempre ver: nome do cliente, telefone, status atual, última atividade. Não é aceitável que o usuário precise navegar para outra tela para encontrar informação básica do contexto atual.

### 2.3 Feedback Imediato
Toda ação do usuário deve ter feedback visual em menos de 100ms: estado de loading no botão, skeleton durante carregamento de dados, toast de confirmação ou erro após operações. O usuário nunca deve ficar sem saber se sua ação foi processada.

### 2.4 Progressive Disclosure
Mostrar o essencial primeiro. Detalhes e configurações avançadas ficam em seções expansíveis, modais ou páginas secundárias. A tela principal não deve sobrecarregar o usuário com opções que 80% das vezes não são necessárias.

### 2.5 Mobile-First Mindset
Vendedores usam principalmente celular. Qualquer funcionalidade que um vendedor precisa em campo deve funcionar perfeitamente em 375px de largura, com alvos de toque de pelo menos 44x44px e sem necessidade de precisão de cursor de mouse.

### 2.6 Consistência de Padrões
O mesmo tipo de ação sempre tem o mesmo comportamento visual. Botões de confirmação sempre à direita. Botões de cancelamento sempre à esquerda. Ações destrutivas sempre em vermelho com confirmação. Nunca surpreender o usuário com comportamento inesperado.

---

## 3. TELA: LOGIN

### 3.1 Objetivo
Autenticar o usuário de forma segura e rápida, com mínima fricção.

### 3.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║                    [LOGO AutoCRM]                            ║
║               CRM para Revendas de Veículos                  ║
║                                                              ║
║  ┌──────────────────────────────────────────────────────┐   ║
║  │                    Entrar                            │   ║
║  │                                                      │   ║
║  │  E-mail                                              │   ║
║  │  ┌────────────────────────────────────────────────┐  │   ║
║  │  │ seu@email.com                                  │  │   ║
║  │  └────────────────────────────────────────────────┘  │   ║
║  │                                                      │   ║
║  │  Senha                          [Esqueci minha senha]│   ║
║  │  ┌────────────────────────────────────────────────┐  │   ║
║  │  │ ••••••••••••                             [👁]   │  │   ║
║  │  └────────────────────────────────────────────────┘  │   ║
║  │                                                      │   ║
║  │  ┌────────────────────────────────────────────────┐  │   ║
║  │  │              Entrar na conta                   │  │   ║
║  │  └────────────────────────────────────────────────┘  │   ║
║  │                                                      │   ║
║  │  Não tem conta? Fale com seu gestor.                 │   ║
║  └──────────────────────────────────────────────────────┘   ║
║                                                              ║
║              © 2026 AutoCRM · Todos os direitos reservados   ║
╚══════════════════════════════════════════════════════════════╝
```

### 3.3 Componentes
- Logo centralizada no topo
- Card central com sombra suave (`shadow-lg`)
- Campo de e-mail com validação inline
- Campo de senha com toggle de visibilidade
- Link "Esqueci minha senha" alinhado à direita, sobre o campo de senha
- Botão primário full-width
- Texto informativo (usuário não pode se auto-cadastrar — precisa ser convidado)

### 3.4 Estados
- **Loading:** Botão exibe spinner e texto "Entrando..."
- **Erro de credenciais:** Banner vermelho acima dos campos: "E-mail ou senha incorretos. Tente novamente."
- **Erro de rede:** Banner laranja: "Sem conexão com o servidor. Verifique sua internet."
- **Conta desativada:** Banner vermelho: "Sua conta foi desativada. Entre em contato com seu gestor."
- **Sessão expirada:** Banner amarelo: "Sua sessão expirou. Faça login novamente."

### 3.5 Responsividade
- Desktop: card com max-width de 400px centralizado
- Mobile: card ocupa toda a largura com padding lateral de 16px

---

## 4. TELA: DASHBOARD

### 4.1 Objetivo
Oferecer visão executiva em tempo real do estado do negócio para gestores, e uma lista clara de prioridades do dia para vendedores e SDRs.

### 4.2 Wireframe Desktop — Visão ADMIN

```
╔══════════════════════════════════════════════════════════════════════╗
║  [≡] AutoCRM    [Revenda XYZ ▼]                   [🔔] [👤 Roberto] ║
╠══════════╦═══════════════════════════════════════════════════════════╣
║          ║  Bom dia, Roberto! 📅 Segunda, 1 Jun 2026               ║
║  MENU    ║  ─────────────────────────────────────────────────────── ║
║          ║                                                          ║
║ 📊 Dash  ║  HOJE          ┌─────────┐ ┌─────────┐ ┌─────────┐     ║
║ 👥 Leads ║  ┌──────────┐  │  Leads  │ │ Visitas │ │ Vendas  │     ║
║ 📋 Pipe  ║  │  Leads   │  │ semana  │ │  hoje   │ │  mês    │     ║
║ ✅ Taref ║  │ novos    │  │   47    │ │    8    │ │   23    │     ║
║ 📅 Visit ║  │  hoje: 5 │  │ +12%    │ │ 3 conf. │ │ R$1.2M  │     ║
║ 💰 Neg   ║  └──────────┘  └─────────┘ └─────────┘ └─────────┘     ║
║ 🏆 Vend  ║                                                          ║
║ 📈 Rel   ║  ┌──────────────────────────┐ ┌────────────────────────┐ ║
║ ⚙️  Conf  ║  │    FUNIL DE VENDAS       │ │  TAREFAS ATRASADAS     │ ║
║          ║  │                          │ │                        │ ║
║          ║  │ Novo        [████] 124   │ │ • João: Ligar Lucas   3│ ║
║          ║  │ Qualificado [███ ] 89    │ │ • Ana: Follow-up      1│ ║
║          ║  │ Visita Ag.  [██  ] 43    │ │ • Marcos: Neg. Maria  2│ ║
║          ║  │ Negociação  [█   ] 21    │ │                        │ ║
║          ║  │ Fechamento  [    ] 8     │ │ [Ver todas tarefas]    │ ║
║          ║  │                          │ └────────────────────────┘ ║
║          ║  │ Conversão Geral: 6.5%    │                            ║
║          ║  └──────────────────────────┘                            ║
║          ║                                                          ║
║          ║  ┌──────────────────────────────────────────────────┐   ║
║          ║  │          RANKING VENDEDORES — JUNHO               │   ║
║          ║  │                                                    │   ║
║          ║  │  #  Vendedor    Leads  Visitas  Vendas  Valor      │   ║
║          ║  │  1  Marcos      34     12       8       R$480k     │   ║
║          ║  │  2  João        28     9        6       R$360k     │   ║
║          ║  │  3  Ana         22     7        5       R$300k     │   ║
║          ║  │  4  Lucas       18     5        4       R$240k     │   ║
║          ║  └──────────────────────────────────────────────────┘   ║
╚══════════╩═══════════════════════════════════════════════════════════╝
```

### 4.3 Wireframe Desktop — Visão SELLER

```
╔══════════════════════════════════════════════════════════════════════╗
║  [≡] AutoCRM                                      [🔔] [👤 Marcos] ║
╠══════════╦═══════════════════════════════════════════════════════════╣
║          ║  Bom dia, Marcos! Você tem 3 tarefas pendentes hoje.    ║
║  MENU    ║  ─────────────────────────────────────────────────────── ║
║          ║                                                          ║
║ 📊 Dash  ║  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  ║
║ 👥 Leads ║  │ Meus     │ │ Visitas  │ │ Negs.    │ │ Vendas   │  ║
║ 📋 Pipe  ║  │ Leads    │ │ Esta     │ │ Abertas  │ │ Mês      │  ║
║ ✅ Taref ║  │ Ativos   │ │ Semana   │ │          │ │          │  ║
║ 📅 Visit ║  │   34     │ │    4     │ │    7     │ │    8     │  ║
║ 💰 Neg   ║  └──────────┘ └──────────┘ └──────────┘ └──────────┘  ║
║ 🏆 Vend  ║                                                          ║
║ 📈 Rel   ║  ┌──────────────────────────────────────────────────┐   ║
║ ⚙️  Conf  ║  │           AGENDA DO DIA — Hoje, 1 Jun             │   ║
║          ║  │                                                    │   ║
║          ║  │ 09:00  Visita: Carlos Silva  [Confirmada] [→]     │   ║
║          ║  │ 11:00  Ligar: Pedro Santos  [Pendente]   [→]     │   ║
║          ║  │ 14:00  Visita: Ana Costa    [Confirmada] [→]     │   ║
║          ║  │ 16:00  Follow-up: Maria Luz [Pendente]   [→]     │   ║
║          ║  └──────────────────────────────────────────────────┘   ║
║          ║                                                          ║
║          ║  ┌──────────────────────────────────────────────────┐   ║
║          ║  │              MEUS LEADS RECENTES                  │   ║
║          ║  │  Carlos Silva   Golf GTI   Em Negoc.  Ontem      │   ║
║          ║  │  Pedro Santos   HRV        Qualific.  2 dias     │   ║
║          ║  │  Ana Costa      Polo       Novo       Hoje       │   ║
║          ║  └──────────────────────────────────────────────────┘   ║
╚══════════╩═══════════════════════════════════════════════════════════╝
```

### 4.4 Componentes

**KPI Cards:**
- Cada card tem: ícone, número principal em `text-3xl font-bold`, label em `text-sm text-gray-500`, indicador de variação (vs período anterior) com cor verde/vermelho
- Hover: sombra ligeiramente maior, cursor pointer (navega para o módulo correspondente)

**Gráfico de Funil:**
- Barras horizontais com porcentagem de preenchimento proporcional ao volume
- Número absoluto ao final de cada barra
- Clique em cada linha navega para o pipeline filtrado naquela etapa

**Tabela de Ranking:**
- Máximo 5 linhas visíveis, com link "Ver todos"
- Linha 1 com fundo levemente destacado (ouro sutil)
- Células clicáveis navegam para o perfil do vendedor

**Agenda do Dia:**
- Lista cronológica de visitas e tarefas do dia
- Badge de status colorido
- Botão de ação rápida ao lado direito de cada item

### 4.5 Estados Vazios

**Novo usuário (sem dados):**
```
┌──────────────────────────────────────────┐
│                                          │
│         🚀  Bem-vindo ao AutoCRM!        │
│                                          │
│  Comece cadastrando seu primeiro lead.   │
│                                          │
│         [  + Cadastrar Lead  ]           │
│                                          │
└──────────────────────────────────────────┘
```

**Sem dados no período selecionado:**
Cards mostram "0" com ícone neutro e sem indicador de variação.

### 4.6 Responsividade

- **Mobile:** Cards empilhados em 1 coluna, gráfico de funil em formato simplificado (apenas números, sem barra), agenda do dia como lista compacta
- **Tablet:** Grid 2x2 para KPI cards, funil e ranking em colunas separadas
- **Desktop:** Layout completo conforme wireframe

---

## 5. TELA: LEADS (LISTA)

### 5.1 Objetivo
Oferecer acesso rápido e filtrado à base de leads, com capacidade de criação imediata de novos leads.

### 5.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  LEADS                                           [+ Novo Lead]      ║
║  ─────────────────────────────────────────────────────────────────  ║
║  🔍 [Buscar por nome, telefone, e-mail...              ]            ║
║                                                                      ║
║  Filtros: [Status ▼] [Vendedor ▼] [Origem ▼] [Data ▼] [Limpar]    ║
║  ─────────────────────────────────────────────────────────────────  ║
║  234 leads encontrados  · Exibindo 1-25                             ║
║                                                                      ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ Nome              Telefone     Veículo Interes.  Status  Vend. │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Carlos Silva      (11)99999-1  Golf GTI 2022    [Neg.]  Marcos │ ║
║  │ 2 dias · Última: Visita realiz.                   [→]          │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Pedro Santos      (11)88888-2  Honda HRV         [Qual] João   │ ║
║  │ Hoje · Última: Ligação realizada                  [→]          │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Ana Costa         (11)77777-3  VW Polo            [Novo] Ana   │ ║
║  │ Hoje · Sem atividade                              [→]          │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Maria Luz         (11)66666-4  Toyota Corolla     [Per.] Lucas │ ║
║  │ 15 dias · Motivo: Preço                           [→]          │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  [< Anterior]  Página 1 de 10  [Próxima >]                         ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 5.3 Componentes

**Barra de Busca:**
- Campo de busca full-text com debounce de 300ms
- Busca simultânea em: nome, telefone, e-mail
- Ícone de lupa à esquerda, X para limpar à direita quando há texto

**Filtros em Chip:**
- Cada filtro ativo aparece como chip com X para remover
- Botão "Limpar todos" remove todos os filtros
- Filtros persistem durante a sessão (não entre sessões)

**Tabela de Leads:**
- Cada linha tem: avatar gerado por iniciais, nome (clicável), telefone, veículo de interesse (truncado), badge de status, nome do vendedor
- Segunda linha de cada item: tempo desde criação, última atividade
- Hover: fundo cinza suave, botão [→] de ação rápida aparece
- Lead com tarefa atrasada: borda esquerda em âmbar

**Badge de Status:**
Cada status tem cor específica (ver paleta em Sistema de Design).

### 5.4 Estados Vazios

**Sem leads cadastrados:**
```
┌──────────────────────────────────────────┐
│                                          │
│    👥  Nenhum lead cadastrado ainda.     │
│                                          │
│    Cadastre o primeiro lead da           │
│    sua equipe agora.                     │
│                                          │
│         [  + Cadastrar Lead  ]           │
│                                          │
└──────────────────────────────────────────┘
```

**Nenhum resultado para o filtro aplicado:**
```
┌──────────────────────────────────────────┐
│                                          │
│    🔍  Nenhum lead encontrado.           │
│                                          │
│    Tente ajustar os filtros ou           │
│    a busca realizada.                    │
│                                          │
│         [  Limpar filtros  ]             │
│                                          │
└──────────────────────────────────────────┘
```

### 5.5 Modal de Novo Lead

```
╔═══════════════════════════════════════════════╗
║  Novo Lead                              [×]  ║
╠═══════════════════════════════════════════════╣
║                                               ║
║  Nome *                                       ║
║  ┌─────────────────────────────────────────┐  ║
║  │ Nome completo do cliente                │  ║
║  └─────────────────────────────────────────┘  ║
║                                               ║
║  Telefone *                                   ║
║  ┌─────────────────────────────────────────┐  ║
║  │ (00) 00000-0000                         │  ║
║  └─────────────────────────────────────────┘  ║
║                                               ║
║  E-mail                                       ║
║  ┌─────────────────────────────────────────┐  ║
║  │ email@exemplo.com                       │  ║
║  └─────────────────────────────────────────┘  ║
║                                               ║
║  Veículo de Interesse                         ║
║  ┌─────────────────────────────────────────┐  ║
║  │ Ex: Golf GTI 2022                       │  ║
║  └─────────────────────────────────────────┘  ║
║                                               ║
║  Forma de Pagamento          Vendedor         ║
║  ┌───────────────────┐  ┌──────────────────┐  ║
║  │ Selecione    [▼]  │  │ Selecione   [▼]  │  ║
║  └───────────────────┘  └──────────────────┘  ║
║                                               ║
║  Observações                                  ║
║  ┌─────────────────────────────────────────┐  ║
║  │                                         │  ║
║  │                                         │  ║
║  └─────────────────────────────────────────┘  ║
║                                               ║
║  [   Cancelar   ]         [  Salvar Lead  ]  ║
╚═══════════════════════════════════════════════╝
```

### 5.6 Responsividade

- **Mobile:** Tabela substituída por cards compactos empilhados, botão de filtro abre drawer lateral de baixo para cima
- **Tablet:** Tabela com menos colunas visíveis (nome, status, vendedor), demais dados no card expandido

---

## 6. TELA: LEAD DETAIL

### 6.1 Objetivo
Central de informações e ações para um lead específico. Deve permitir visualizar todo o histórico e executar qualquer ação sem precisar navegar para outra tela.

### 6.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  ← Leads    Carlos Silva                     [Editar] [+ Ação ▼]  ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌──────────────────────────────┐ ┌───────────────────────────────┐ ║
║  │  INFORMAÇÕES DO LEAD         │ │  TIMELINE DE ATIVIDADES       │ ║
║  │                              │ │                               │ ║
║  │  Carlos Silva                │ │ [Nota] [Tarefa] [Visita]      │ ║
║  │  [Em Negociação]             │ │ ─────────────────────────     │ ║
║  │                              │ │ Hoje, 14:32                   │ ║
║  │  📞 (11) 99999-1111          │ │ Visita realizada              │ ║
║  │  ✉  carlos@email.com         │ │ "Cliente adorou o GTI.        │ ║
║  │  🚗 Golf GTI 2022            │ │  Vai consultar financiamento" │ ║
║  │  💰 Financiamento            │ │ Marcos S.                     │ ║
║  │  🔄 Tem veículo p/ troca     │ │                               │ ║
║  │                              │ │ ─────────────────────────     │ ║
║  │  Vendedor: Marcos Silva      │ │ Ontem, 09:15                  │ ║
║  │  Origem: Indicação           │ │ Visita agendada               │ ║
║  │  Criado: 28 mai · SDR Amanda │ │ Para: Hoje 14:00              │ ║
║  │                              │ │ Amanda R.                     │ ║
║  │  ─────────────────────────   │ │                               │ ║
║  │  PIPELINE                    │ │ ─────────────────────────     │ ║
║  │  Novo > Qualif. > [Negocia.] │ │ 28 mai, 10:42                 │ ║
║  │                              │ │ Lead criado                   │ ║
║  │  ─────────────────────────   │ │ Atribuído a Marcos Silva      │ ║
║  │  VISITAS (2)                 │ │ Amanda R.                     │ ║
║  │  1 Jun 14:00  Realizada  [→] │ │                               │ ║
║  │  3 Jun 10:00  Agendada   [→] │ │                               │ ║
║  │                              │ │                               │ ║
║  │  ─────────────────────────   │ │                               │ ║
║  │  NEGOCIAÇÕES (1)             │ │                               │ ║
║  │  Golf GTI  R$120k  Aberta[→] │ │                               │ ║
║  │                              │ │                               │ ║
║  │  ─────────────────────────   │ │                               │ ║
║  │  TAREFAS (3)                 │ │                               │ ║
║  │  ✅ Primeiro contato         │ │                               │ ║
║  │  ⏳ Confirmar financiamento  │ │                               │ ║
║  │  📅 Follow-up pós visita     │ │                               │ ║
║  └──────────────────────────────┘ └───────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 6.3 Componentes

**Header da Página:**
- Nome do lead em destaque, badge de status colorido
- Botão "Editar" abre modal de edição dos dados básicos
- Dropdown "+ Ação" com: Nova Tarefa, Agendar Visita, Nova Negociação, Adicionar Nota, Marcar como Perdido, Reatribuir

**Painel Esquerdo — Informações:**
- Dados de contato clicáveis (telefone abre discador, e-mail abre cliente de e-mail)
- Dados do veículo e forma de pagamento
- Visualização do pipeline como breadcrumb visual de etapas
- Seções colapsáveis de Visitas, Negociações, Tarefas

**Painel Direito — Timeline:**
- Feed cronológico de todas as atividades
- Cada entrada tem: tipo de atividade, timestamp, conteúdo, autor
- Área fixa de nova nota/tarefa no topo do feed
- Scroll independente do painel esquerdo

### 6.4 Estados

**Lead Perdido:** Header tem fundo vermelho suave. Ações destrutivas são substituídas por "Reativar Lead".

**Lead Convertido:** Header tem fundo verde suave. Todas as ações são desabilitadas (lead em modo somente leitura).

**Lead sem histórico:** Timeline exibe estado vazio: "Nenhuma atividade registrada. Use os botões acima para começar."

### 6.5 Responsividade

- **Mobile:** Tabs no lugar de painel dividido: "Info" | "Timeline" | "Tarefas" | "Visitas"
- **Tablet:** Layout de coluna única mas mais espaçado, timeline embaixo das informações

---

## 7. TELA: PIPELINE

### 7.1 Objetivo
Visualização kanban do funil de vendas, permitindo gestão visual de todos os leads e movimentação por drag-and-drop.

### 7.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  PIPELINE                    [Filtrar: Todos ▼]  [Meu Pipeline]    ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  ║
║  │ NOVO        │ │ QUALIFICADO │ │ VISITA AGEND│ │ NEGOCIAÇÃO  │  ║
║  │ 124 leads   │ │ 89 leads    │ │ 43 leads    │ │ 21 leads    │  ║
║  │             │ │             │ │             │ │             │  ║
║  │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │  ║
║  │ │ Carlos  │ │ │ │ Pedro   │ │ │ │ Ana     │ │ │ │ Maria   │ │  ║
║  │ │ Silva   │ │ │ │ Santos  │ │ │ │ Costa   │ │ │ │ Luz     │ │  ║
║  │ │ Golf GTI│ │ │ │ HRV     │ │ │ │ Polo    │ │ │ │ Corolla │ │  ║
║  │ │ Marcos  │ │ │ │ João    │ │ │ │ Ana S.  │ │ │ │ Lucas   │ │  ║
║  │ │ 2 dias  │ │ │ │ Hoje    │ │ │ │ Amanhã  │ │ │ │ R$95k   │ │  ║
║  │ └─────────┘ │ │ └─────────┘ │ │ └─────────┘ │ │ └─────────┘ │  ║
║  │             │ │             │ │             │ │             │  ║
║  │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │  ║
║  │ │ João    │ │ │ │ ...     │ │ │ │ ...     │ │ │ │ ...     │ │  ║
║  │ │ Ferreira│ │ │ └─────────┘ │ │ └─────────┘ │ │ └─────────┘ │  ║
║  │ │ Civic   │ │ │             │ │             │ │             │  ║
║  │ │ Marcos  │ │ │             │ │             │ │             │  ║
║  │ │ Hoje    │ │ │             │ │             │ │             │  ║
║  │ └─────────┘ │ │             │ │             │ │             │  ║
║  │             │ │             │ │             │ │             │  ║
║  │ [+ Lead]    │ │             │ │             │ │             │  ║
║  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 7.3 Componentes

**Cabeçalho de Coluna:**
- Nome da etapa em maiúsculas, contagem de leads, botão de colapsar coluna
- Soma de valor potencial das negociações ativas (para etapas avançadas)

**Card de Lead:**
- Nome do cliente (clicável, navega para detalhe)
- Veículo de interesse
- Avatar do vendedor responsável + nome truncado
- Tempo desde a última atividade
- Badge de alerta se houver tarefa atrasada (ícone âmbar)
- Valor da negociação (se em etapa de negociação)
- Borda esquerda colorida por urgência (verde = ok, âmbar = atenção, vermelho = crítico)

**Drag-and-Drop:**
- Ao iniciar o drag: card fica semi-transparente, drop zones das outras colunas ficam com borda tracejada
- Drop zone com lead sobre ela: fundo azul suave
- Ao soltar em coluna inválida: card retorna à posição original com animação

**Filtros:**
- Filtro "Todos" / "Meu Pipeline" — toggle rápido
- Dropdown com filtros adicionais: vendedor, data de criação, veículo

### 7.4 Estados

**Coluna Vazia:**
```
┌──────────────────┐
│  Nenhum lead     │
│  nesta etapa     │
│                  │
│  Arraste um card │
│  ou clique em +  │
└──────────────────┘
```

**Card com Tarefa Atrasada:**
- Ícone âmbar no canto superior direito do card
- Tooltip: "2 tarefas atrasadas"

### 7.5 Responsividade

- **Mobile:** Scroll horizontal entre colunas (uma coluna por vez visível), botão de etapa como tab no topo
- **Tablet:** Máximo 3 colunas visíveis, scroll horizontal para mais
- **Desktop:** Todas as colunas visíveis com scroll horizontal se necessário

---

## 8. TELA: TAREFAS

### 8.1 Objetivo
Centralizar todas as tarefas do usuário (ou da equipe, para ADMIN) com foco em produtividade e zero perda de compromissos.

### 8.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  TAREFAS                                      [+ Nova Tarefa]       ║
║  ─────────────────────────────────────────────────────────────────  ║
║  [Hoje] [Esta Semana] [Próxima Semana] [Todas] [Atrasadas]         ║
║  Vendedor: [Todos ▼]  Status: [Pendente ▼]                         ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ATRASADAS (3)                                                       ║
║  ┌─────────────────────────────────────────────────────────────────┐ ║
║  │ ⚠️ [Alta] Ligar Carlos Silva              29 mai · Marcos    [✓]│ ║
║  │    Primeiro contato pós qualificação      Lead: Carlos Silva [→]│ ║
║  ├─────────────────────────────────────────────────────────────────┤ ║
║  │ ⚠️ [Alta] Follow-up Ana Costa             30 mai · João     [✓]│ ║
║  │    Verificar se obteve financiamento      Lead: Ana Costa   [→]│ ║
║  └─────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  HOJE (5)                                                            ║
║  ┌─────────────────────────────────────────────────────────────────┐ ║
║  │ ○ [Méd] Confirmar visita Pedro Santos      14:00 · Marcos    [✓]│ ║
║  │    Confirmar presença na visita de amanhã  Lead: Pedro S.   [→]│ ║
║  ├─────────────────────────────────────────────────────────────────┤ ║
║  │ ○ [Bai] Enviar informações Maria Luz       17:00 · Ana S.   [✓]│ ║
║  │    Cliente pediu detalhes do financiamento Lead: Maria Luz  [→]│ ║
║  └─────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  CONCLUÍDAS HOJE (8)                         [Ver todas concluídas] ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 8.3 Componentes

**Tabs de Período:** Filtros rápidos por tempo. Aba "Atrasadas" tem badge vermelho com contador.

**Agrupamento:** Tarefas agrupadas por status (Atrasadas, Hoje, Amanhã, Esta Semana, Próxima Semana).

**Item de Tarefa:**
- Checkbox de conclusão à esquerda
- Badge de prioridade (Alta/Média/Baixa) com cor
- Título da tarefa
- Data e hora de vencimento
- Avatar + nome do responsável
- Link para o lead vinculado
- Botão de ação rápida [✓] para marcar como concluída

**Modal de Nova Tarefa:**
- Título (obrigatório)
- Lead vinculado (busca por nome)
- Responsável
- Data e hora
- Prioridade
- Descrição

### 8.4 Estados

**Sem tarefas para hoje:**
```
┌──────────────────────────────────────────┐
│                                          │
│    ✅  Você está em dia!                 │
│                                          │
│    Nenhuma tarefa pendente para hoje.    │
│    Ótimo trabalho.                       │
│                                          │
└──────────────────────────────────────────┘
```

---

## 9. TELA: VISITAS

### 9.1 Objetivo
Gerenciar o calendário de visitas da equipe, controlar confirmações e registrar resultados.

### 9.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  VISITAS                                   [+ Agendar Visita]      ║
║  ─────────────────────────────────────────────────────────────────  ║
║  [Lista] [Calendário]           Vendedor: [Todos ▼] Status: [▼]   ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  HOJE — Segunda, 1 Jun 2026  (4 visitas)                           ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ 09:00  Carlos Silva  /  Marcos  /  Golf GTI  [Confirmada]  [✎] │ ║
║  │ 11:00  Pedro Santos  /  João    /  HRV       [Realizada]   [→] │ ║
║  │ 14:00  Ana Costa     /  Marcos  /  Polo      [Confirmada]  [✎] │ ║
║  │ 16:00  Maria Luz     /  Ana S.  /  Corolla   [Agendada]    [✎] │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  AMANHÃ — Terça, 2 Jun 2026  (2 visitas)                           ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ 10:00  João Ferreira  /  Lucas  /  Civic     [Agendada]    [✎] │ ║
║  │ 15:00  Sandra Lima    /  Marcos /  Creta     [Agendada]    [✎] │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  SEMANA PASSADA — Resultados Pendentes (2) ⚠️                      ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ ⚠️ 28 mai · Bruno Costa / João / Civic — Sem resultado        │ ║
║  │    [Registrar Resultado]                                       │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 9.3 Componentes

**Toggle Lista/Calendário:** Alterna entre visão de lista cronológica e calendário mensal.

**Agrupamento por Data:** Seções colapsáveis agrupadas por dia.

**Item de Visita:**
- Horário
- Nome do cliente (clicável → lead)
- Vendedor responsável
- Veículo de interesse
- Badge de status
- Botão de ação contextual: [✎] Editar (visitas futuras), [→] Ver detalhes (visitas passadas), [!] Registrar resultado (visitas sem resultado)

**Alerta de Resultados Pendentes:** Seção destacada em âmbar para visitas passadas sem resultado registrado.

**Visão de Calendário:**
```
╔══════════════════════════════════════════════╗
║  < Junho 2026 >                              ║
║  Dom  Seg  Ter  Qua  Qui  Sex  Sáb           ║
║   -    1    2    3    4    5    6             ║
║       [4]  [2]  [3]                          ║
║   7    8    9   10   11   12   13            ║
║       [1]  [3]                               ║
╚══════════════════════════════════════════════╝
Número entre colchetes = total de visitas naquele dia.
Clique no dia: expande lista de visitas.
```

---

## 10. TELA: NEGOCIAÇÕES

### 10.1 Objetivo
Gerenciar o processo de negociação com cada cliente, registrando propostas e movendo para fechamento ou perda.

### 10.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  NEGOCIAÇÕES                              [+ Nova Negociação]       ║
║  ─────────────────────────────────────────────────────────────────  ║
║  Status: [Todas ▼] Vendedor: [Todos ▼] Período: [Este mês ▼]      ║
║                                                                      ║
║  ABERTAS (21)                                                        ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ Carlos Silva     Golf GTI 2022      R$ 120.000   Marcos  Aberta│ ║
║  │ Criada: 28 mai   Visita: 1 jun      Última atv: hoje      [→]  │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Ana Costa        VW Polo 2023       R$ 89.000    João    Abert.│ ║
║  │ Criada: 30 mai   Visita: 2 jun      Última atv: ontem     [→]  │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  AGUARDANDO APROVAÇÃO (2)  ⏳                                       ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ Pedro Santos     Honda HRV 2022     R$ 105.000   Marcos Aprov.│ ║
║  │ Desconto: 8% (acima do limite de 5%)               [Aprovar]  │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  FECHADAS ESTE MÊS (8)                      Total: R$ 720.000      ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 10.3 Detalhe da Negociação

```
╔══════════════════════════════════════════════════════════════════════╗
║  ← Negociações   Carlos Silva · Golf GTI    [Fechar Venda] [Perder]║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌───────────────────────────┐ ┌────────────────────────────────┐  ║
║  │ DETALHES                  │ │ HISTÓRICO DE PROPOSTAS         │  ║
║  │                           │ │                                │  ║
║  │ Lead: Carlos Silva    [→] │ │ 28 mai · Marcos                │  ║
║  │ Veículo: Golf GTI 2022    │ │ Proposta inicial: R$ 125.000   │  ║
║  │ Valor tabela: R$ 125.000  │ │ Financiamento em 48x           │  ║
║  │ Valor pedido: R$ 120.000  │ │                                │  ║
║  │ Desconto: R$ 5.000 (4%)   │ │ ────────────────────────────   │  ║
║  │                           │ │ 30 mai · Carlos Silva          │  ║
║  │ Forma Pagamento:          │ │ Contra-proposta: R$ 115.000    │  ║
║  │ Financiamento 48x         │ │ "Tem proposta do concorrente"  │  ║
║  │                           │ │                                │  ║
║  │ Entrada: R$ 20.000        │ │ ────────────────────────────   │  ║
║  │ Troca: Palio 2018 (R$18k) │ │ 1 jun · Marcos                 │  ║
║  │                           │ │ Contra-proposta: R$ 120.000    │  ║
║  │ Visita vinculada:         │ │ + IPVA pago 2027               │  ║
║  │ 1 Jun 14:00 Realizada [→] │ │                                │  ║
║  │                           │ │ [+ Registrar nova proposta]    │  ║
║  │ Vendedor: Marcos Silva    │ │                                │  ║
║  │ Status: Aberta            │ │                                │  ║
║  └───────────────────────────┘ └────────────────────────────────┘  ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

## 11. TELA: VENDAS

### 11.1 Objetivo
Registrar e visualizar vendas concluídas, com foco em análise de resultados.

### 11.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  VENDAS                         Período: [Este mês ▼] [Exportar]   ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────────┐ ║
║  │  23 vendas   │ │ R$ 1.380.000 │ │ R$ 60.000    │ │ 8 entregas │ ║
║  │  este mês    │ │ volume total │ │ ticket médio │ │ pendentes  │ ║
║  └──────────────┘ └──────────────┘ └──────────────┘ └────────────┘ ║
║                                                                      ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ Cliente         Veículo          Valor      Vendedor  Status   │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Carlos Silva    Golf GTI 2022    R$120.000  Marcos   Entregue  │ ║
║  │ 28 mai          Financiamento 48x                         [→]  │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Ana Costa       VW Polo 2023     R$ 89.000  João     Ag. Entr. │ ║
║  │ 30 mai          À vista          Entrega: 5 jun         [→]   │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

## 12. TELA: RELATÓRIOS

### 12.1 Objetivo
Fornecer análises de performance acionáveis para tomada de decisão gerencial.

### 12.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  RELATÓRIOS                                                          ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌──────────────────────────────────────────────────────────────┐  ║
║  │  [Leads]  [Conversão]  [Visitas]  [Vendas]  [Performance]   │  ║
║  └──────────────────────────────────────────────────────────────┘  ║
║                                                                      ║
║  RELATÓRIO DE PERFORMANCE — Período: [Junho 2026 ▼] [Exportar CSV]  ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌────────────────────────────────────────────────────────────────┐ ║
║  │ Vendedor   Leads  Qualif.  Visitas  Negs.  Vendas  Valor     │ ║
║  │            Receb  idos     Realiz.  Abertas Fech.   Total    │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ Marcos S.  34     24 (71%) 12       7       8       R$480k   │ ║
║  │ João F.    28     18 (64%) 9        5       6       R$360k   │ ║
║  │ Ana S.     22     15 (68%) 7        4       5       R$300k   │ ║
║  │ Lucas M.   18     11 (61%) 5        3       4       R$240k   │ ║
║  ├────────────────────────────────────────────────────────────────┤ ║
║  │ TOTAL      102    68 (67%) 33       19      23      R$1.38M  │ ║
║  └────────────────────────────────────────────────────────────────┘ ║
║                                                                      ║
║  ┌──────────────────────────────┐ ┌──────────────────────────────┐ ║
║  │ TAXA DE CONVERSÃO POR ETAPA  │ │ MOTIVOS DE PERDA             │ ║
║  │                              │ │                              │ ║
║  │ Lead → Qualif.  67%  [████]  │ │ Preço          40%  [████]  │ ║
║  │ Qualif.→Visita  49%  [███ ]  │ │ Produto         25% [██  ]  │ ║
║  │ Visita→Neg.     58%  [███ ]  │ │ Concorrente     20% [██  ]  │ ║
║  │ Neg. → Venda    34%  [██  ]  │ │ Prazo           10% [█   ]  │ ║
║  │                              │ │ Outros           5% [    ]  │ ║
║  └──────────────────────────────┘ └──────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 12.3 Filtros Disponíveis
- Período: Hoje, Esta semana, Este mês, Mês passado, Trimestre, Personalizado
- Vendedor: Todos ou seleção múltipla
- Origem do lead (fase 2)

### 12.4 Exportação
Botão "Exportar CSV" gera arquivo com todos os dados do relatório atual. Nomes de colunas em português, formatação de datas dd/mm/yyyy, valores em formato brasileiro (R$ 1.000,00).

---

## 13. TELA: CONFIGURAÇÕES

### 13.1 Objetivo
Permitir que o ADMIN personalize o sistema para a realidade operacional da sua empresa.

### 13.2 Wireframe Desktop

```
╔══════════════════════════════════════════════════════════════════════╗
║  CONFIGURAÇÕES                                                       ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  ┌─────────────────┐ ┌────────────────────────────────────────────┐ ║
║  │  Empresa        │ │  CONFIGURAÇÕES DA EMPRESA                  │ ║
║  │  Usuários       │ │                                            │ ║
║  │  Pipeline       │ │  Nome da Empresa                           │ ║
║  │  Notificações   │ │  ┌──────────────────────────────────────┐  │ ║
║  │  Minha Conta    │ │  │ Revenda XYZ Automóveis               │  │ ║
║  │                 │ │  └──────────────────────────────────────┘  │ ║
║  │                 │ │                                            │ ║
║  │                 │ │  CNPJ              Telefone               │ ║
║  │                 │ │  ┌───────────────┐ ┌──────────────────┐   │ ║
║  │                 │ │  │ 00.000.000/.. │ │ (11) 3000-0000   │   │ ║
║  │                 │ │  └───────────────┘ └──────────────────┘   │ ║
║  │                 │ │                                            │ ║
║  │                 │ │  Logo da Empresa                          │ ║
║  │                 │ │  ┌──────────────────────────────────────┐  │ ║
║  │                 │ │  │   [    Enviar logo (PNG, SVG)    ]    │  │ ║
║  │                 │ │  └──────────────────────────────────────┘  │ ║
║  │                 │ │                                            │ ║
║  │                 │ │  Fuso Horário                             │ ║
║  │                 │ │  ┌──────────────────────────────────────┐  │ ║
║  │                 │ │  │ America/Sao_Paulo (GMT-3)       [▼]  │  │ ║
║  │                 │ │  └──────────────────────────────────────┘  │ ║
║  │                 │ │                                            │ ║
║  │                 │ │               [  Salvar Alterações  ]      │ ║
║  └─────────────────┘ └────────────────────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 13.3 Sub-seções

**Usuários:**
- Tabela de usuários ativos com perfil, status (ativo/inativo), data de cadastro
- Botão "Convidar Usuário" — abre modal com e-mail e perfil
- Ações por usuário: Editar perfil, Desativar, Resetar senha

**Pipeline:**
- Lista drag-and-drop das etapas com ordem configurável
- Botão de adicionar etapa, renomear, remover (com confirmação)
- Visualização prévia de como ficará o kanban

**Notificações:**
- Checkboxes para configurar quais eventos geram notificação
- Exemplo: "Novo lead atribuído a mim", "Tarefa com prazo vencido", "Negociação precisa de aprovação"

**Minha Conta:**
- Editar nome, e-mail, telefone
- Alterar senha
- Preferências de notificação pessoal

---

## 14. COMPONENTES GLOBAIS

### 14.1 Sidebar de Navegação

```
┌────────────────────┐
│  [Logo AutoCRM]    │
│  [Empresa XYZ ▼]   │
│  ─────────────────  │
│  📊 Dashboard       │
│  👥 Leads          │
│  📋 Pipeline       │
│  ✅ Tarefas        │
│  📅 Visitas        │
│  💰 Negociações    │
│  🏆 Vendas         │
│  📈 Relatórios     │
│  ─────────────────  │
│  ⚙️  Configurações  │
│  ─────────────────  │
│  👤 Roberto G.     │
│  [Sair]            │
└────────────────────┘
```

**Comportamento:**
- Desktop: sidebar fixa de 240px, sempre visível
- Tablet/Mobile: sidebar colapsada, expande com botão hambúrguer
- Item ativo com fundo `primary-50` e texto `primary-700`
- Hover com fundo `gray-100`

### 14.2 Notificações (Sino)

Badge vermelho com contagem quando há notificações não lidas. Clique abre dropdown com lista de notificações agrupadas por tipo. Cada notificação tem link para o contexto relevante (lead, tarefa, negociação).

### 14.3 Toast Notifications

**Posição:** Canto inferior direito (desktop), topo centralizado (mobile)  
**Duração:** Sucesso e Info: 4 segundos. Warning: 6 segundos. Erro: persiste até fechar manualmente.  
**Tipos:**
- `success`: verde, ícone ✓
- `error`: vermelho, ícone ✕
- `warning`: âmbar, ícone ⚠
- `info`: azul, ícone ℹ

### 14.4 Modais

- Backdrop semi-transparente escuro
- Card central com max-width de 600px (padrão) ou 480px (confirmação)
- Header com título e botão ✕
- Footer com botões alinhados à direita (Cancelar à esquerda, Confirmar à direita)
- Modais de confirmação destrutiva: botão de confirmação em vermelho

### 14.5 Empty States

Padrão visual para todas as listas vazias:
- Ícone relevante em cinza 300 (grande, centralizado)
- Título em `text-lg font-medium text-gray-700`
- Descrição curta em `text-sm text-gray-500`
- Botão de ação primária (quando aplicável)

---

## 15. PADRÕES DE RESPONSIVIDADE

### 15.1 Breakpoints (Tailwind padrão)

| Breakpoint | Prefixo | Largura mínima |
|---|---|---|
| Mobile | (base) | 0px |
| Small | `sm:` | 640px |
| Medium | `md:` | 768px |
| Large | `lg:` | 1024px |
| Extra Large | `xl:` | 1280px |

### 15.2 Grid do Layout Principal

- **Mobile (< 768px):** Layout em coluna única, sidebar como drawer de sobreposição
- **Tablet (768px - 1023px):** Sidebar colapsada (ícones apenas), conteúdo principal em coluna única
- **Desktop (≥ 1024px):** Sidebar fixa expandida (240px) + área de conteúdo restante

### 15.3 Adaptações por Módulo

**Dashboard Mobile:**
- Cards KPI em grid 2x2
- Funil como lista de barras horizontais
- Ranking como lista simples (sem tabela)
- Agenda do dia como lista compacta

**Pipeline Mobile:**
- Tabs de etapas no topo com scroll horizontal
- Uma etapa visível por vez
- Sem drag-and-drop (substituído por botão "Mover para...")

**Formulários Mobile:**
- Todos os campos empilhados em coluna única
- Modais substituídos por páginas de tela cheia (bottom sheet pattern)
- Botões de ação fixos no rodapé da tela

### 15.4 Touch Targets

Todos os elementos interativos em mobile devem ter área mínima de 44x44px conforme diretrizes de acessibilidade. Isso inclui:
- Botões de ação nas listas
- Checkbox de tarefas
- Badges clicáveis
- Links de navegação na sidebar

---

*Documento aprovado pelo time de UX em 2026-06-01. Revisão planejada após feedback dos testes com usuários beta.*
