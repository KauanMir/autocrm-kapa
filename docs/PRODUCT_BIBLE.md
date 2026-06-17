# PRODUCT BIBLE — AutoCRM
**Versão:** 1.0.0  
**Data:** 2026-06-01  
**Status:** Aprovado para Desenvolvimento  
**Classificação:** Documento Estratégico Confidencial

---

## SUMÁRIO

1. Visão do Produto
2. Problema
3. Solução
4. Objetivos
5. Personas
6. Fluxos Operacionais
7. MVP
8. Roadmap
9. Regras de Negócio
10. Casos de Uso
11. Critérios de Sucesso

---

## 1. VISÃO DO PRODUTO

### 1.1 Declaração de Visão

O AutoCRM é uma plataforma SaaS de gestão de relacionamento com clientes (CRM) desenvolvida especificamente para o ecossistema de revendas de veículos no Brasil. A plataforma centraliza todo o ciclo de vida de um lead — desde o primeiro contato até o fechamento da venda — oferecendo às revendas uma visão clara, em tempo real, de cada oportunidade de negócio em andamento.

A visão central do AutoCRM é eliminar a fragmentação operacional que domina a gestão comercial de revendas de veículos no Brasil, onde equipes ainda utilizam planilhas Excel, cadernos físicos, WhatsApp pessoal e memória individual como ferramentas de CRM. O AutoCRM se posiciona como o sistema nervoso central da operação comercial de uma revenda, sendo o único lugar onde SDRs, Vendedores, Gerentes e Diretores precisam olhar para entender o estado completo do negócio.

### 1.2 Proposta de Valor Central

**Para o Proprietário/Gestor:** Visibilidade total do funil comercial, performance individual dos vendedores e previsibilidade de receita.

**Para o SDR (Sales Development Representative):** Uma ferramenta ágil para qualificar leads, agendar visitas e passar oportunidades quentes para o vendedor responsável.

**Para o Vendedor:** Um painel claro das suas negociações ativas, visitas agendadas, tarefas pendentes e histórico completo de cada cliente.

**Para a Empresa (Multiempresa):** Um único contrato SaaS que suporta múltiplas filiais ou unidades de negócio com dados completamente isolados e dashboards consolidados.

### 1.3 Posicionamento de Mercado

O AutoCRM não é um CRM genérico adaptado para veículos. É um CRM construído do zero com a jornada de compra de veículos como DNA central. Isso significa que cada campo, cada fluxo, cada relatório foi pensado para a realidade de uma revenda de veículos no Brasil — com seus desafios de sazonalidade, negociação de entrada (troca de veículo), financiamento e múltiplas fontes de leads.

**Mercado-alvo inicial:** Revendas de veículos leves (novos e seminovos) com 2 a 30 vendedores.

**Mercado-alvo secundário (Fase 2):** Redes de concessionárias com múltiplas unidades, empresas de locação de frota pequena.

### 1.4 Diferenciação Competitiva

| Atributo | AutoCRM | CRMs Genéricos | Planilha Excel |
|---|---|---|---|
| Específico para revendas | Sim | Não | Não |
| Pipeline visual | Sim | Parcial | Não |
| Gestão de visitas integrada | Sim | Não | Não |
| Multiempresa nativo | Sim | Pago extra | Não |
| Deploy em minutos | Sim | Não | N/A |
| Custo acessível (PME) | Sim | Médio/Alto | Zero |
| Relatórios de performance | Sim | Parcial | Manual |

---

## 2. PROBLEMA

### 2.1 Contexto do Mercado

O mercado de revendas de veículos no Brasil movimenta mais de R$ 400 bilhões por ano e é composto majoritariamente por pequenas e médias revendas independentes. Apesar do volume expressivo, a gestão comercial neste setor permanece surpreendentemente precária do ponto de vista tecnológico.

Segundo pesquisas realizadas com proprietários e gerentes de revendas, os principais problemas identificados são:

**Problema 1 — Leads perdidos por falta de follow-up:** A maioria das revendas recebe contatos via WhatsApp, telefone, visita física e eventualmente portais como OLX e Webmotors. Esses contatos são registrados, na melhor das hipóteses, em planilhas. Quando o vendedor responsável está ocupado, em folga ou saiu da empresa, o lead simplesmente desaparece. Não há histórico, não há transferência estruturada, não há continuidade.

**Problema 2 — Gestão de leads sem metodologia:** Sem um pipeline definido, cada vendedor trabalha como quer. Um lead pode ficar "em negociação" por 90 dias sem qualquer atividade registrada. Gestores não sabem distinguir oportunidades reais de oportunidades fantasma.

**Problema 3 — Ausência de visibilidade gerencial:** O proprietário da revenda não tem como saber, em tempo real, quantos leads foram recebidos esta semana, qual vendedor está performando melhor, qual veículo tem mais interesse ou qual é a taxa de conversão do funil. Essas informações existem, mas estão distribuídas em mensagens de WhatsApp, planilhas pessoais e conversas informais.

**Problema 4 — Rotatividade de vendedores causa perda de histórico:** Quando um vendedor sai da empresa, ele leva consigo o histórico de seus clientes — seja na cabeça, no celular pessoal ou na planilha particular. A revenda perde não apenas o vendedor, mas toda a inteligência comercial acumulada.

**Problema 5 — Agendamento de visitas sem controle:** Visitas são agendadas verbalmente ou via WhatsApp. Não há confirmação automática, não há registro de presença/ausência, não há análise de taxa de comparecimento por vendedor ou por tipo de lead.

**Problema 6 — Processos de negociação não padronizados:** Cada vendedor negocia de forma diferente. Não há registro de proposta, não há histórico de contra-proposta, não há visibilidade de quais concessões foram feitas. Isso torna impossível qualquer análise de margem ou eficiência comercial.

**Problema 7 — Escala impossível sem sistema:** Uma revenda que quer abrir uma segunda filial se vê diante de um problema operacional enorme. Como replicar os processos? Como ter visão consolidada? Como evitar que cada unidade opere como uma ilha? Sem um sistema, isso é praticamente inviável.

### 2.2 Impacto Financeiro do Problema

Estimativas conservadoras apontam que revendas sem CRM perdem entre 15% e 30% dos leads recebidos por falta de follow-up estruturado. Considerando uma revenda que vende 20 veículos por mês com ticket médio de R$ 60.000 e margem bruta de 8%, a perda potencial de receita por mês varia de R$ 14.400 a R$ 28.800 — apenas com leads desperdiçados.

Além disso, a ausência de dados históricos impede que a revenda calcule indicadores básicos como Custo de Aquisição de Cliente (CAC), Lifetime Value (LTV) ou tempo médio de fechamento, tornando impossível otimizar qualquer estratégia comercial.

### 2.3 Soluções Atuais e Suas Limitações

**Excel/Google Sheets:** Gratuito, mas não tem tempo real, não tem controle de acesso por perfil, não tem auditoria, não tem pipeline visual, não tem alertas e quebra completamente com mais de 3 usuários simultâneos.

**WhatsApp Business:** Excelente para comunicação, mas não é CRM. Não tem pipeline, não tem relatórios, não tem histórico estruturado e mistura vida pessoal com trabalho.

**CRMs Genéricos (Salesforce, HubSpot, Pipedrive):** Poderosos mas caros para PME, complexos demais para revendas, sem campos específicos para veículos, sem integração com a realidade operacional de uma revenda e com curva de aprendizado proibitiva para equipes com baixa maturidade digital.

**Sistemas ERP de concessionárias:** Geralmente focados em estoque, financeiro e nota fiscal. A parte de CRM, quando existe, é rudimentar e pouco utilizada pela equipe comercial.

---

## 3. SOLUÇÃO

### 3.1 Abordagem Estratégica

O AutoCRM resolve o problema com uma abordagem em três pilares:

**Pilar 1 — Simplicidade Radical:** A interface do AutoCRM foi projetada para que um vendedor com baixa familiaridade com tecnologia consiga registrar um lead, agendar uma visita e atualizar o status de uma negociação em menos de 3 minutos, sem necessidade de treinamento extensivo.

**Pilar 2 — Visibilidade em Tempo Real:** Gestores e proprietários têm acesso a um dashboard que mostra o estado completo do funil comercial atualizado em tempo real, sem precisar perguntar para ninguém ou consolidar planilhas manualmente.

**Pilar 3 — Processo Estruturado:** O AutoCRM implementa um processo comercial padronizado que funciona para qualquer perfil de revenda, garantindo que todo lead seja tratado da mesma forma, independentemente de qual vendedor está responsável.

### 3.2 Solução Técnica

O AutoCRM é uma aplicação web progressiva (PWA) que funciona em qualquer dispositivo com navegador moderno — desktop, tablet e smartphone. A arquitetura multiempresa permite que cada revenda tenha seus dados completamente isolados, com personalização de pipeline, campos customizados e configurações independentes.

A plataforma é construída sobre o Supabase como backend, garantindo escalabilidade, segurança e confiabilidade de nível empresarial sem a complexidade de manter infraestrutura própria. O frontend em Next.js 15 garante performance, SEO e experiência de usuário de alto nível.

### 3.3 Jornada de Transformação

**Antes do AutoCRM:**
- Lead chega via WhatsApp → vendedor anota no bloco → esquece de ligar → lead esfria → venda perdida
- Gestor pergunta "como estamos?" → vendedor responde de cabeça → número impreciso → decisão baseada em intuição

**Depois do AutoCRM:**
- Lead chega → SDR cadastra em 2 minutos → pipeline atualizado → tarefa de follow-up criada automaticamente → vendedor notificado → nenhum lead esquecido
- Gestor abre dashboard → vê funil completo em tempo real → identifica gargalo → toma ação baseada em dados

---

## 4. OBJETIVOS

### 4.1 Objetivos Estratégicos (12-24 meses)

**OE-01:** Capturar 5% do mercado de revendas de veículos no Brasil com faturamento mensal recorrente de R$ 500.000 MRR até o final do ano 2.

**OE-02:** Tornar-se a referência em CRM para revendas de veículos no Brasil, sendo citado espontaneamente por gestores do setor como a ferramenta padrão de mercado.

**OE-03:** Construir uma base de dados proprietária do comportamento comercial de revendas brasileiras que possibilite futuras features de inteligência artificial e benchmarking setorial.

**OE-04:** Estabelecer parcerias estratégicas com portais (OLX, Webmotors, iCarros) para integração nativa de leads na Fase 2, tornando o AutoCRM o hub central de recebimento de leads de todos os canais.

### 4.2 Objetivos Táticos (6-12 meses)

**OT-01:** Lançar o MVP com todas as funcionalidades core (Login, Leads, Pipeline, Tarefas, Visitas, Negociações, Vendas, Dashboard, Relatórios) no prazo de 12 semanas.

**OT-02:** Atingir NPS (Net Promoter Score) acima de 50 nos primeiros 100 clientes ativos.

**OT-03:** Garantir tempo de resposta abaixo de 200ms para 95% das operações críticas (carregamento de dashboard, pipeline e lista de leads).

**OT-04:** Atingir taxa de ativação de 80% (percentual de usuários que completam o onboarding e cadastram pelo menos 10 leads na primeira semana).

**OT-05:** Garantir uptime de 99,9% com SLA documentado e monitoramento ativo.

### 4.3 Objetivos Operacionais (0-6 meses)

**OO-01:** Completar documentação técnica, de produto e UX antes do início do desenvolvimento (esta etapa).

**OO-02:** Implementar o banco de dados com todas as tabelas, relacionamentos, políticas RLS e auditoria conforme o DATABASE_BLUEPRINT.

**OO-03:** Implementar autenticação, multiempresa e controle de acesso por perfil antes de qualquer feature de produto.

**OO-04:** Completar o ciclo Lead → Visita → Negociação → Venda sem nenhum dado perdido ou inconsistente.

**OO-05:** Criar suite de testes automatizados com cobertura mínima de 70% das funções críticas de negócio.

---

## 5. PERSONAS

### 5.1 Persona 1 — SUPER_ADMIN: "Carlos, o Fundador da Plataforma"

**Perfil:**  
Carlos tem 35 anos, é desenvolvedor de software com experiência em SaaS. Ele criou o AutoCRM para resolver o problema que viu em revendas de veículos da família. Carlos é o administrador máximo da plataforma — não de uma revenda específica, mas da plataforma como um todo.

**Responsabilidades:**
- Gerenciar todas as empresas (revendas) cadastradas na plataforma
- Criar e gerenciar planos de assinatura
- Acessar dados de qualquer empresa para suporte
- Configurar funcionalidades globais
- Gerenciar billing e cobranças
- Monitorar saúde do sistema

**Necessidades:**
- Visão consolidada de todas as empresas ativas
- Capacidade de impersonar qualquer empresa para suporte técnico
- Métricas de uso da plataforma (MAU, DAU, churn, MRR)
- Ferramentas de diagnóstico e troubleshooting
- Logs de auditoria completos

**Dores:**
- Não ter visibilidade de qual empresa está com problema
- Não conseguir ajudar um cliente rapidamente sem acesso ao contexto
- Não ter dados para tomar decisões de produto

**Comportamento esperado no sistema:**
- Acessa o painel administrativo da plataforma (não o CRM)
- Nunca interage com dados de vendas ou leads diretamente
- Monitora métricas de plataforma e configura planos

**Frequência de uso:** Diária, mas em contexto de operação de plataforma, não CRM.

---

### 5.2 Persona 2 — ADMIN: "Roberto, o Gerente Geral"

**Perfil:**  
Roberto tem 42 anos, é gerente geral de uma revenda de veículos seminovos com 8 vendedores. Trabalha no setor há 15 anos, começou como vendedor e foi crescendo. É avesso a tecnologia complexa mas sabe que precisa de dados para tomar boas decisões. Acessa o sistema pelo celular frequentemente, mas prefere relatórios no desktop.

**Responsabilidades:**
- Gerenciar a equipe de vendas e SDRs
- Definir metas mensais por vendedor
- Acompanhar o funil de vendas em tempo real
- Aprovar negociações com condições especiais (desconto acima de X%)
- Configurar o sistema para a empresa (pipeline, campos, usuários)
- Analisar relatórios de performance
- Tomar decisões estratégicas de estoque baseadas em dados de leads

**Necessidades:**
- Dashboard executivo simples e direto
- Relatório diário de performance sem precisar solicitar
- Visibilidade de leads parados há mais de X dias
- Comparativo de performance entre vendedores
- Previsão de fechamentos para o mês
- Capacidade de reatribuir leads quando necessário

**Dores:**
- Vendedor diz que "está em negociação" mas o lead está parado há 30 dias
- Não saber qual canal de leads traz mais conversões
- Tomar decisão de contratação/demissão baseado em percepção, não em dados
- Perder leads na troca de turno ou quando vendedor falta

**Comportamento esperado no sistema:**
- Abre o dashboard toda manhã
- Revisa o pipeline semanalmente com a equipe
- Analisa relatórios mensalmente
- Cria/gerencia usuários e configura o sistema
- Reatribui leads e aprova condições especiais

**Frequência de uso:** Diária, múltiplos acessos curtos (mobile) e longos (desktop).

**Perfil tecnológico:** Intermediário. Usa WhatsApp, Excel básico e e-mail. Não tem paciência para sistemas complexos.

---

### 5.3 Persona 3 — SDR: "Amanda, a Pré-Vendedora"

**Perfil:**  
Amanda tem 24 anos, é o primeiro emprego formal na área comercial. Sua função é receber os contatos de clientes interessados em veículos (via telefone, WhatsApp, visita física), qualificá-los e encaminhar para o vendedor adequado. É a porta de entrada da revenda.

**Responsabilidades:**
- Cadastrar todos os novos leads que chegam
- Realizar primeiro contato com leads de portais e redes sociais
- Qualificar o interesse e capacidade de compra
- Agendar visitas à revenda
- Registrar informações básicas do lead (veículo de interesse, forma de pagamento, urgência)
- Distribuir leads qualificados para o vendedor correto
- Registrar tentativas de contato malsucedidas

**Necessidades:**
- Formulário simples e rápido para cadastro de lead
- Lista clara de leads que precisam de contato hoje
- Histórico de tentativas de contato para não ligar duas vezes seguidas
- Visibilidade de qual vendedor está disponível para receber leads
- Ferramenta para agendar visitas sem conflito de agenda
- Feedback de qual vendedor converteu os leads que ela passou

**Dores:**
- Cadastrar o mesmo cliente duas vezes por falta de busca eficiente
- Não saber se o vendedor realmente fez o follow-up após receber o lead
- Perder contexto quando o lead liga de volta e ela não lembra o que foi discutido
- Agenda de visitas desatualizada causando double-booking

**Comportamento esperado no sistema:**
- Trabalha no sistema o dia todo, principalmente na lista de leads
- Cadastra novos leads constantemente
- Agenda visitas e cria tarefas de follow-up
- Consulta histórico antes de fazer contato

**Frequência de uso:** Contínua durante o expediente, principal usuária do módulo de leads.

**Perfil tecnológico:** Alto para a faixa etária. Nativo digital, aprende rápido, espera interfaces modernas e intuitivas.

---

### 5.4 Persona 4 — SELLER: "Marcos, o Vendedor"

**Perfil:**  
Marcos tem 31 anos, é vendedor há 6 anos. Tem carteira de clientes própria e metas mensais agressivas. Usa o celular como principal ferramenta de trabalho. Recebe leads qualificados do SDR mas também prospecta ativamente através da sua rede de relacionamentos. É cético com sistemas que "só aumentam a burocracia".

**Responsabilidades:**
- Receber leads qualificados dos SDRs
- Realizar visitas com clientes interessados
- Conduzir o processo de negociação
- Registrar o progresso de cada negociação
- Fechar vendas e registrá-las no sistema
- Fazer follow-up dos leads na sua carteira
- Cumprir as tarefas agendadas para o dia

**Necessidades:**
- Visão clara do "o que preciso fazer hoje"
- Histórico completo do cliente antes de qualquer contato
- Interface mobile funcional (usa muito no celular)
- Registro rápido de informações durante ou após uma visita
- Notificação quando recebe um novo lead
- Registro de negociação simples (não burocrático)

**Dores:**
- Perder tempo com sistema que é mais burocracia que ajuda
- Não lembrar todos os detalhes de uma negociação anterior
- Perder follow-up de clientes por falta de organização
- Gestor não ver seu esforço porque não está registrado no sistema

**Comportamento esperado no sistema:**
- Verifica tarefas do dia pela manhã
- Atualiza status de negociações após cada contato
- Registra resultado de visitas em tempo real
- Consulta histórico do cliente antes de ligar

**Frequência de uso:** Alta (4-6 vezes por dia), acessos curtos principalmente via mobile.

**Perfil tecnológico:** Básico-intermediário. Usa WhatsApp intensamente, acostumado com apps de celular mas não com sistemas web complexos. Tem baixa tolerância a sistemas lentos ou confusos.

---

## 6. FLUXOS OPERACIONAIS

### 6.1 Fluxo Principal: Da Prospecção ao Fechamento

O fluxo central do AutoCRM segue a jornada completa de um lead desde o primeiro contato até o fechamento da venda:

```
ENTRADA DO LEAD
     ↓
[SDR] Cadastro do Lead
     ↓
[SDR] Qualificação Inicial
     ↓
[SDR] Atribuição ao Vendedor
     ↓
[SELLER] Primeiro Contato
     ↓
[SELLER] Agendamento de Visita
     ↓
[SELLER] Realização da Visita
     ↓
[SELLER] Registro da Negociação
     ↓
[ADMIN] Aprovação (se necessário)
     ↓
[SELLER] Fechamento da Venda
     ↓
[SYSTEM] Registro e Relatório
```

### 6.2 Fluxo de Cadastro e Qualificação de Lead

**Passo 1 — Recebimento do contato:**
O lead pode chegar de diversas formas: ligação telefônica, visita física à loja, contato via WhatsApp pessoal do vendedor, indicação de cliente existente. Nesta fase do MVP, todos os leads são cadastrados manualmente.

**Passo 2 — Cadastro no sistema:**
O SDR (ou vendedor) acessa o módulo de Leads e clica em "Novo Lead". Preenche os campos obrigatórios: nome, telefone, veículo de interesse. Campos opcionais incluem: e-mail, forma de pagamento preferida, possui veículo para troca, urgência percebida, observações.

**Passo 3 — Qualificação:**
O SDR registra a qualificação com base na conversa inicial. A qualificação é um conjunto de flags: tem renda comprovada, tem entrada disponível, tem prazo definido de compra, possui veículo para troca, já financiou antes. Essas informações alimentam o score de qualificação do lead.

**Passo 4 — Atribuição:**
O SDR seleciona o vendedor responsável. O sistema registra o timestamp de atribuição e cria automaticamente uma tarefa de "Primeiro Contato" para o vendedor com prazo de 2 horas.

**Passo 5 — Confirmação:**
O vendedor recebe notificação no sistema e visualiza o lead na sua lista de trabalho.

### 6.3 Fluxo de Agendamento e Realização de Visita

**Passo 1 — Agendamento:**
O vendedor (ou SDR) acessa o lead e clica em "Agendar Visita". Seleciona data, horário e observações (o que o cliente tem interesse em ver, por exemplo). O sistema registra a visita com status "Agendada".

**Passo 2 — Confirmação:**
No dia anterior à visita, aparece na lista de tarefas do vendedor uma tarefa de "Confirmar Visita". O vendedor registra se confirmou, se o cliente confirmou presença ou se precisou reagendar.

**Passo 3 — Realização:**
No dia da visita, o vendedor atualiza o status para "Em andamento" quando o cliente chega. Após a visita, registra o resultado: realizou (com notas), cliente não compareceu, ou reagendou.

**Passo 4 — Pós-visita:**
Baseado no resultado, o sistema sugere a próxima ação: criar negociação (se a visita foi positiva), agendar nova visita, ou marcar lead como perdido.

### 6.4 Fluxo de Negociação

**Passo 1 — Abertura da Negociação:**
Após uma visita positiva, o vendedor cria uma negociação vinculada ao lead. A negociação registra: veículo de interesse específico (pode ter sido refinado após a visita), valor pedido pelo cliente, condições de pagamento apresentadas, veículo para troca (se houver), valor de entrada.

**Passo 2 — Registro de Propostas:**
Cada proposta e contra-proposta é registrada com data/hora, valor, condições e quem fez (vendedor ou cliente). Isso cria um histórico cronológico da negociação.

**Passo 3 — Aprovação Gerencial:**
Se o desconto ou condição proposta ultrapassa os limites pré-configurados, o sistema sinaliza necessidade de aprovação do ADMIN. O gestor recebe notificação e pode aprovar, rejeitar ou negociar internamente.

**Passo 4 — Fechamento:**
Se a negociação for bem-sucedida, o vendedor marca como "Fechada" e o sistema converte automaticamente em Venda, registrando todos os dados relevantes.

**Passo 5 — Perda:**
Se a negociação não for bem-sucedida, o vendedor registra o motivo da perda (preço, produto, prazo, perdeu para concorrente, cliente desistiu, etc.) e o lead retorna ao pipeline ou é marcado como perdido definitivamente.

### 6.5 Fluxo de Gestão de Tarefas

As tarefas no AutoCRM são compromissos com data e hora que um usuário assume em relação a um lead. Podem ser:

- **Criadas automaticamente:** pelo sistema em pontos-chave do fluxo (ex: "Fazer primeiro contato" após atribuição)
- **Criadas manualmente:** pelo vendedor ou SDR ("Ligar amanhã às 14h para verificar se conseguiu a documentação")
- **Criadas pelo gestor:** reatribuídas ou cobranças específicas

O fluxo de uma tarefa:

```
Criada → Pendente → Em Execução → Concluída
                                 → Atrasada (se passou do prazo sem conclusão)
                                 → Cancelada (se não é mais necessária)
```

Tarefas atrasadas aparecem destacadas no dashboard do gestor e na lista do vendedor, gerando visibilidade operacional sem necessidade de cobrança manual.

### 6.6 Fluxo Multiempresa

O AutoCRM suporta múltiplas empresas (revendas) na mesma plataforma. O fluxo de criação e gestão de uma empresa:

**Criação (SUPER_ADMIN):**
1. SUPER_ADMIN cria nova empresa com dados básicos (nome, CNPJ, plano)
2. SUPER_ADMIN cria o primeiro ADMIN da empresa
3. ADMIN recebe e-mail de boas-vindas com link de configuração inicial

**Configuração Inicial (ADMIN):**
1. ADMIN faz login e vê wizard de configuração
2. Define etapas do pipeline (pode usar template padrão ou personalizar)
3. Convida usuários (SDRs e Vendedores)
4. Configura campos customizados (se necessário)

**Isolamento de Dados:**
Cada empresa tem seus dados completamente isolados. Um ADMIN de uma empresa não pode ver, acessar ou interferir nos dados de outra empresa. O isolamento é garantido em dois níveis: aplicação (verificação de company_id em todas as queries) e banco de dados (Row Level Security no Supabase/PostgreSQL).

---

## 7. MVP

### 7.1 Definição Formal do MVP

O MVP (Minimum Viable Product) do AutoCRM é a versão mínima do produto que entrega valor real e mensurável para uma revenda de veículos, sem depender de integrações externas e com a funcionalidade suficiente para substituir planilhas e WhatsApp na gestão comercial.

### 7.2 Módulos Incluídos no MVP

**MÓDULO 1 — Autenticação e Controle de Acesso**
- Login com e-mail e senha
- Recuperação de senha por e-mail
- Sessões com refresh token automático
- Controle de acesso baseado em perfil (SUPER_ADMIN, ADMIN, SDR, SELLER)
- Logout seguro
- Proteção de rotas por perfil

**MÓDULO 2 — Multiempresa**
- Isolamento completo de dados por empresa
- SUPER_ADMIN pode gerenciar todas as empresas
- ADMIN configura e gerencia sua empresa
- Troca de empresa sem logout (para usuários vinculados a múltiplas)
- Configurações específicas por empresa

**MÓDULO 3 — Usuários**
- CRUD completo de usuários (pelo ADMIN)
- Atribuição de perfis
- Ativação e desativação de usuários
- Visualização de perfil próprio
- Histórico de atividades por usuário

**MÓDULO 4 — Leads**
- Cadastro manual de leads com campos específicos para veículos
- Lista de leads com filtros (status, vendedor, data, origem)
- Busca por nome, telefone, e-mail
- Atribuição a vendedor
- Histórico completo de atividades do lead
- Status do lead (Novo, Qualificado, Em Negociação, Convertido, Perdido)
- Detecção de duplicatas por telefone

**MÓDULO 5 — Pipeline**
- Visualização kanban das etapas do pipeline
- Drag-and-drop para mover leads entre etapas
- Configuração de etapas pelo ADMIN
- Contagem e valor agregado por coluna
- Filtros por vendedor, data e outros critérios

**MÓDULO 6 — Tarefas**
- Criação de tarefas vinculadas a leads
- Listagem de tarefas por usuário (minha agenda)
- Status: Pendente, Concluída, Atrasada, Cancelada
- Prioridade: Alta, Média, Baixa
- Notificação de tarefas atrasadas no dashboard

**MÓDULO 7 — Visitas**
- Agendamento de visitas vinculadas a leads e vendedores
- Calendário de visitas por vendedor ou por empresa
- Status: Agendada, Confirmada, Realizada, Não Compareceu, Cancelada, Reagendada
- Registro de resultado e observações pós-visita
- Visualização de agenda do dia

**MÓDULO 8 — Negociações**
- Abertura de negociação vinculada ao lead e visita
- Registro de veículo, condições de pagamento e valor
- Histórico de propostas e contra-propostas
- Status: Aberta, Em Aprovação, Aprovada, Recusada, Fechada, Perdida
- Motivo de perda estruturado

**MÓDULO 9 — Vendas**
- Registro de venda concluída (gerado a partir da negociação fechada)
- Campos de venda: veículo vendido, valor final, forma de pagamento, data de entrega prevista
- Lista de vendas com filtros
- Confirmação de entrega do veículo

**MÓDULO 10 — Dashboard**
- Cards de resumo: leads recebidos (hoje/semana/mês), visitas agendadas, negociações abertas, vendas fechadas
- Gráfico de funil de conversão
- Ranking de vendedores (volume de vendas e leads ativos)
- Leads por status
- Tarefas atrasadas (para ADMIN)
- Agenda do dia (para SELLER e SDR)

**MÓDULO 11 — Relatórios**
- Relatório de Leads: volume por período, origem, status, vendedor
- Relatório de Conversão: taxa de conversão por etapa do funil
- Relatório de Visitas: volume, taxa de comparecimento, taxa de conversão pós-visita
- Relatório de Vendas: volume, valor total, ticket médio, por vendedor
- Relatório de Performance: ranking de vendedores com métricas completas
- Exportação em CSV

**MÓDULO 12 — Configurações**
- Configurações da empresa: nome, logo, dados de contato
- Configuração do pipeline: criação/edição/remoção de etapas
- Configurações de usuários (gerenciado pelo ADMIN)
- Notificações: configurar quais eventos geram notificações

### 7.3 Funcionalidades Explicitamente Excluídas do MVP

- Integração com WhatsApp (Business API ou pessoal)
- Inteligência Artificial de qualquer natureza
- Integração com portais (OLX, Webmotors, iCarros, Mercado Livre)
- Integração com Meta (Facebook Ads, Instagram)
- Aplicativo nativo (iOS/Android)
- E-mail marketing ou automação de e-mail
- Proposta comercial PDF
- Contrato digital
- Assinatura eletrônica
- Integração com sistemas financeiros
- Módulo de estoque de veículos
- Nota fiscal ou documentação fiscal
- Chat interno entre usuários
- Videoconferência
- Importação de leads em massa via CSV

---

## 8. ROADMAP

### 8.1 Fase 1 — MVP (Semanas 1-12)

**Objetivo:** Entregar o produto core completo e funcional para os primeiros clientes beta.

**Entregáveis:**
- Todos os 12 módulos do MVP funcionando em produção
- Documentação de usuário básica
- Onboarding guiado (wizard de configuração inicial)
- Infraestrutura de produção na Vercel + Supabase
- Monitoramento básico (uptime, erros críticos)

**Meta de adoção:** 10 revendas beta com uso ativo

### 8.2 Fase 2 — Integrações de Leads (Semanas 13-20)

**Objetivo:** Eliminar a entrada manual de leads das principais fontes digitais.

**Entregáveis:**
- Integração com OLX Autos (recebimento automático de leads)
- Integração com Webmotors (recebimento automático de leads)
- Integração com iCarros
- Integração com formulários de site próprio (webhook)
- Deduplicação inteligente de leads duplicados entre canais
- Dashboard de origem de leads com análise de ROI por canal

**Meta de adoção:** 50 revendas ativas, crescimento para 200 leads/dia processados

### 8.3 Fase 3 — Automação e WhatsApp (Semanas 21-32)

**Objetivo:** Automatizar comunicações repetitivas e integrar o canal de comunicação mais usado.

**Entregáveis:**
- Integração com WhatsApp Business API (envio de mensagens)
- Templates de mensagens por etapa do funil
- Automação de follow-up (regras: "se lead ficou X dias sem contato, enviar mensagem Y")
- Notificações push via WhatsApp para vendedores
- Confirmação automática de visitas via WhatsApp
- Chatbot básico para qualificação inicial de leads

**Meta de adoção:** 150 revendas ativas, NPS > 60

### 8.4 Fase 4 — Inteligência e Escala (Semanas 33-52)

**Objetivo:** Adicionar inteligência de negócio e preparar para escala nacional.

**Entregáveis:**
- Score de qualificação de leads por IA
- Previsão de fechamento baseada em dados históricos
- Sugestão de próxima ação por IA
- Benchmark setorial (comparativo anônimo entre revendas)
- Relatório avançado com BI integrado
- API pública para integrações customizadas
- App mobile nativo (iOS e Android)
- Suporte a redes de concessionárias (múltiplas unidades com visão consolidada)

**Meta de adoção:** 500 revendas ativas, R$ 500k MRR

---

## 9. REGRAS DE NEGÓCIO

### 9.1 Regras de Leads

**RN-LEAD-001:** Todo lead deve ter, obrigatoriamente, nome e pelo menos um telefone. Sem esses dados, o cadastro não é aceito.

**RN-LEAD-002:** O sistema deve verificar duplicatas por número de telefone antes de salvar um novo lead. Se encontrar duplicata, deve alertar o usuário e perguntar se deseja continuar ou ver o lead existente.

**RN-LEAD-003:** Um lead só pode ser atribuído a um vendedor da mesma empresa. É impossível atribuir um lead de uma empresa a um usuário de outra empresa.

**RN-LEAD-004:** Ao criar um lead e atribuir a um vendedor, o sistema deve criar automaticamente uma tarefa do tipo "Primeiro Contato" com prazo de 2 horas úteis a partir da atribuição.

**RN-LEAD-005:** Um lead pode ser reatribuído de um vendedor para outro, mas o histórico de atribuição anterior deve ser preservado no log de atividades.

**RN-LEAD-006:** Um lead marcado como "Convertido" (venda fechada) não pode ser reaberto ou deletado. Apenas um SUPER_ADMIN pode alterar o status de um lead convertido.

**RN-LEAD-007:** Um lead marcado como "Perdido" pode ser reativado pelo ADMIN ou pelo vendedor responsável, desde que registre o motivo da reativação.

**RN-LEAD-008:** O status do lead deve refletir automaticamente a etapa mais avançada do pipeline em que o lead se encontra. Por exemplo, se o lead está na etapa "Negociação", seu status deve ser "Em Negociação".

**RN-LEAD-009:** Leads sem nenhuma atividade (tarefa, visita, negociação ou nota) nos últimos 7 dias devem ser sinalizados como "Inativo" no dashboard do gestor.

**RN-LEAD-010:** Apenas usuários com perfil ADMIN ou SUPER_ADMIN podem deletar permanentemente um lead. Vendedores e SDRs podem apenas marcar como "Perdido".

### 9.2 Regras de Pipeline

**RN-PIPE-001:** O pipeline deve ter pelo menos 3 etapas e no máximo 10 etapas.

**RN-PIPE-002:** A primeira etapa do pipeline é sempre "Novo" e não pode ser removida nem renomeada.

**RN-PIPE-003:** A última etapa antes de "Convertido" é considerada a etapa de fechamento. Mover um lead para essa etapa deve obrigar o vendedor a vincular uma negociação ativa.

**RN-PIPE-004:** Ao mover um lead para uma etapa anterior (regressão no funil), o sistema deve registrar o motivo no log de atividades.

**RN-PIPE-005:** Um lead só pode estar em uma única etapa do pipeline por vez.

**RN-PIPE-006:** Etapas do pipeline configuradas pelo ADMIN são específicas da empresa. A alteração de uma etapa não afeta leads já naquela etapa, apenas apresentação visual futura.

**RN-PIPE-007:** Remover uma etapa do pipeline só é permitido se não há leads ativos naquela etapa. Se houver, o ADMIN deve mover os leads antes.

### 9.3 Regras de Visitas

**RN-VISIT-001:** Uma visita deve estar vinculada a pelo menos um lead.

**RN-VISIT-002:** Não é possível agendar duas visitas com o mesmo vendedor no mesmo horário. O sistema deve alertar sobre conflito.

**RN-VISIT-003:** Uma visita passada (data/hora já ocorreu) que ainda está com status "Agendada" deve ser automaticamente marcada como "Pendente de Confirmação" e aparecer no alerta do gestor.

**RN-VISIT-004:** Ao registrar resultado de uma visita como "Realizada", o vendedor deve obrigatoriamente adicionar uma observação de pelo menos 20 caracteres.

**RN-VISIT-005:** Ao registrar resultado como "Não Compareceu", o sistema deve automaticamente criar uma tarefa de "Tentativa de Reagendamento" para o vendedor com prazo de 24 horas.

**RN-VISIT-006:** Uma visita cancelada não pode ser desfeita. Para o mesmo cliente, deve ser criada uma nova visita.

**RN-VISIT-007:** O ADMIN pode ver a agenda de visitas de todos os vendedores. Um SELLER pode ver apenas a sua agenda. Um SDR pode ver a agenda de todos para fins de agendamento.

### 9.4 Regras de Negociações

**RN-NEG-001:** Uma negociação deve estar vinculada a um lead e a um vendedor responsável.

**RN-NEG-002:** Uma negociação deve ter pelo menos um veículo de interesse especificado.

**RN-NEG-003:** Um lead pode ter múltiplas negociações (histórico), mas apenas uma negociação pode estar com status "Aberta" ao mesmo tempo.

**RN-NEG-004:** O campo de valor da negociação deve aceitar apenas valores positivos maiores que zero.

**RN-NEG-005:** Ao fechar uma negociação como "Perdida", o vendedor deve obrigatoriamente selecionar o motivo de perda de uma lista pré-definida (pode adicionar texto livre complementar).

**RN-NEG-006:** Ao fechar uma negociação como "Fechada/Ganha", o sistema deve automaticamente criar um registro de Venda com os dados da negociação.

**RN-NEG-007:** O ADMIN pode definir um limite de desconto que, se ultrapassado, aciona fluxo de aprovação gerencial antes da negociação ser finalizada.

**RN-NEG-008:** Negociações com status "Aprovada" (aprovação gerencial) ou "Fechada" não podem ter seus valores editados. Para corrigi-los, o ADMIN deve reabrir a negociação e registrar motivo.

### 9.5 Regras de Vendas

**RN-VENDA-001:** Uma venda só pode ser criada a partir de uma negociação com status "Fechada". Não é permitida a criação manual de uma venda sem negociação vinculada.

**RN-VENDA-002:** O valor registrado na venda não pode ser alterado após a confirmação de entrega do veículo.

**RN-VENDA-003:** Uma venda pode ser cancelada pelo ADMIN com registro de motivo, mas o histórico deve ser preservado.

**RN-VENDA-004:** Ao confirmar a entrega do veículo, a venda muda para status "Entregue" e o lead muda para "Convertido" definitivamente.

**RN-VENDA-005:** Relatórios de vendas consideram como "Venda do mês" a data de fechamento da negociação, não a data de entrega do veículo.

### 9.6 Regras de Usuários e Perfis

**RN-USER-001:** Um SUPER_ADMIN não pertence a nenhuma empresa específica. Ele administra a plataforma globalmente.

**RN-USER-002:** Um ADMIN só pode gerenciar usuários da sua própria empresa.

**RN-USER-003:** Um usuário desativado não pode fazer login. Seus dados históricos (leads, tarefas, visitas, vendas) permanecem no sistema para consulta.

**RN-USER-004:** Um usuário não pode ser deletado permanentemente se tiver leads, visitas, negociações ou vendas vinculados a ele. Apenas desativação é permitida nesses casos.

**RN-USER-005:** Um usuário com perfil SDR não pode criar negociações. Pode apenas cadastrar leads, criar tarefas e agendar visitas.

**RN-USER-006:** Um usuário com perfil SELLER não pode configurar o sistema, criar outros usuários ou ver dados de outro vendedor (exceto no dashboard do time, onde vê apenas métricas agregadas).

**RN-USER-007:** Um ADMIN pode ter acesso a múltiplas empresas simultaneamente. Nesse caso, ao fazer login, seleciona em qual empresa deseja trabalhar.

### 9.7 Regras de Auditoria

**RN-AUDIT-001:** Toda criação, edição e exclusão de qualquer entidade principal (leads, negociações, vendas, usuários) deve gerar um registro de auditoria imutável com: usuário que fez a ação, timestamp, dados antes e dados depois.

**RN-AUDIT-002:** Logs de auditoria são acessíveis apenas por ADMIN (para sua empresa) e SUPER_ADMIN (para todas as empresas).

**RN-AUDIT-003:** Logs de auditoria não podem ser deletados por nenhum perfil de usuário, nem mesmo SUPER_ADMIN via interface.

**RN-AUDIT-004:** Tentativas de acesso negado (usuário tentando acessar recurso de outra empresa) devem ser logadas com nível de severidade "WARNING".

---

## 10. CASOS DE USO

### 10.1 UC-001: Cadastrar Novo Lead

**Ator:** SDR ou SELLER  
**Pré-condição:** Usuário autenticado e com permissão de criação de leads  
**Trigger:** Cliente faz contato com a revenda

**Fluxo Principal:**
1. Usuário acessa módulo de Leads
2. Clica em "Novo Lead"
3. Preenche nome (obrigatório)
4. Preenche telefone (obrigatório)
5. Sistema verifica duplicata em tempo real
6. Preenche demais campos (e-mail, veículo de interesse, forma de pagamento, observações)
7. Seleciona vendedor responsável (SDR) ou mantém como próprio (SELLER)
8. Clica em "Salvar"
9. Sistema cria o lead com status "Novo" na primeira etapa do pipeline
10. Sistema cria tarefa automática de "Primeiro Contato" para o vendedor responsável
11. Sistema exibe mensagem de confirmação e redireciona para o detalhe do lead

**Fluxo Alternativo — Duplicata Encontrada:**
- No passo 5, se o telefone já está cadastrado, o sistema exibe modal de alerta
- Usuário pode visualizar o lead existente, continuar mesmo assim (com justificativa) ou cancelar

**Fluxo de Exceção — Campos Inválidos:**
- Sistema exibe erros de validação em linha (inline) e impede o salvamento

**Pós-condição:** Lead criado, tarefa criada, vendedor notificado

---

### 10.2 UC-002: Mover Lead no Pipeline

**Ator:** SELLER, SDR, ADMIN  
**Pré-condição:** Lead existe e está ativo; usuário tem permissão sobre o lead

**Fluxo Principal:**
1. Usuário acessa visão de Pipeline (kanban)
2. Visualiza lead no cartão da etapa atual
3. Arrasta o cartão para a nova etapa (ou clica em "Mover para" no detalhe do lead)
4. Sistema verifica regras de negócio (ex: se está indo para etapa de fechamento, tem negociação vinculada?)
5. Se regras passam: salva nova etapa, registra no log de atividades
6. Se regras falham: exibe modal de instrução sobre o que falta fazer

**Fluxo Alternativo — Progressão para Etapa de Fechamento:**
- No passo 4, se a etapa destino é a etapa de fechamento e não há negociação ativa, sistema exibe modal perguntando se deseja criar uma negociação agora
- Se usuário confirma, abre modal de criação rápida de negociação

**Pós-condição:** Lead na nova etapa, histórico registrado

---

### 10.3 UC-003: Registrar Resultado de Visita

**Ator:** SELLER  
**Pré-condição:** Visita existe com status "Agendada" ou "Confirmada"; data/hora da visita é passada ou atual

**Fluxo Principal:**
1. Vendedor acessa detalhe do lead ou lista de visitas do dia
2. Localiza a visita
3. Clica em "Registrar Resultado"
4. Seleciona status: Realizada / Não Compareceu / Reagendou
5. Se "Realizada": preenche observações (mínimo 20 caracteres) e pode criar negociação diretamente
6. Se "Não Compareceu": sistema cria automaticamente tarefa de reagendamento
7. Se "Reagendou": sistema pede nova data/hora e cria nova visita
8. Salva resultado
9. Visita anterior é marcada com o status registrado

**Pós-condição:** Visita com resultado registrado; próxima ação criada conforme necessário

---

### 10.4 UC-004: Fechar Venda

**Ator:** SELLER (com possível aprovação de ADMIN)  
**Pré-condição:** Negociação aberta existe para o lead; vendedor tem permissão

**Fluxo Principal:**
1. Vendedor acessa detalhe da negociação
2. Clica em "Fechar Venda"
3. Preenche dados finais: valor final acordado, forma de pagamento (à vista, financiamento, consórcio), entrada, valor de troca (se houver), data de entrega prevista
4. Revisa resumo da venda
5. Se todos os dados estão dentro dos limites de permissão do vendedor: salva diretamente
6. Sistema cria registro de Venda
7. Sistema move lead para etapa "Fechado/Convertido" no pipeline
8. Sistema gera entrada no log de atividades
9. Exibe tela de sucesso com resumo da venda

**Fluxo Alternativo — Desconto Acima do Limite:**
- No passo 5, se o desconto aplicado ultrapassa o limite configurado, sistema envia para aprovação do ADMIN
- Negociação fica com status "Aguardando Aprovação"
- ADMIN recebe notificação e pode aprovar ou rejeitar
- Se aprovado: fluxo continua a partir do passo 6
- Se rejeitado: vendedor é notificado e negociação retorna para "Aberta"

**Pós-condição:** Venda registrada, lead convertido, métricas atualizadas

---

### 10.5 UC-005: Gerar Relatório de Performance

**Ator:** ADMIN  
**Pré-condição:** Usuário autenticado como ADMIN; existem dados no período selecionado

**Fluxo Principal:**
1. ADMIN acessa módulo de Relatórios
2. Seleciona "Relatório de Performance da Equipe"
3. Define período (padrão: mês atual)
4. Seleciona vendedores (padrão: todos)
5. Clica em "Gerar"
6. Sistema processa e exibe: tabela comparativa por vendedor (leads recebidos, visitas realizadas, negociações abertas, vendas fechadas, taxa de conversão, ticket médio, valor total vendido)
7. ADMIN pode ordenar por qualquer coluna
8. ADMIN pode exportar em CSV

**Pós-condição:** Relatório gerado e disponível para análise/exportação

---

## 11. CRITÉRIOS DE SUCESSO

### 11.1 Critérios de Produto

**CP-001 — Funcionalidade Completa:** 100% dos módulos do MVP funcionando sem bugs críticos em ambiente de produção.

**CP-002 — Performance:** Tempo de carregamento inicial (First Contentful Paint) abaixo de 2 segundos em conexão 4G. Tempo de resposta de operações críticas (salvar lead, mover pipeline, criar tarefa) abaixo de 500ms.

**CP-003 — Confiabilidade:** Uptime de 99,9% medido mensalmente. Zero perda de dados em operações concluídas com sucesso.

**CP-004 — Segurança:** Nenhum dado de uma empresa é acessível por usuários de outra empresa. Logs de auditoria completos e imutáveis. Autenticação segura com tokens de curta duração.

**CP-005 — Usabilidade:** Usuário sem treinamento formal consegue cadastrar um lead e mover no pipeline em até 5 minutos de uso inicial.

### 11.2 Critérios de Negócio

**CN-001 — Adoção:** 10 revendas usando ativamente o sistema no primeiro mês após lançamento.

**CN-002 — Engajamento:** Usuários ativos diários (DAU) representam pelo menos 60% dos usuários cadastrados.

**CN-003 — Retenção:** Churn mensal abaixo de 5% nos primeiros 6 meses.

**CN-004 — NPS:** Net Promoter Score acima de 40 na primeira pesquisa com usuários (30 dias após onboarding).

**CN-005 — Receita:** MRR de R$ 10.000 ao final do terceiro mês de operação.

### 11.3 Critérios Técnicos

**CT-001 — Cobertura de Testes:** Mínimo de 70% de cobertura nas funções de negócio críticas (criação de leads, pipeline, vendas).

**CT-002 — Qualidade de Código:** Zero erros TypeScript no build de produção. Linting sem warnings críticos.

**CT-003 — Segurança de Dados:** Todas as políticas RLS validadas e testadas. Nenhuma query sem filtro de company_id.

**CT-004 — Escalabilidade:** Arquitetura suporta 1.000 empresas simultâneas com 10.000 usuários totais sem degradação de performance.

**CT-005 — Monitoramento:** Alertas configurados para erros críticos com SLA de resposta de 30 minutos em horário comercial.

---

*Documento aprovado pelo time de produto em 2026-06-01. Próxima revisão: 2026-09-01.*
