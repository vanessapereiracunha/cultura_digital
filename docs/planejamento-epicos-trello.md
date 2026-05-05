# Planejamento de Módulos, Épicos e Backlog (Trello)

Este documento descreve uma proposta de estrutura de board no Trello para organizar o desenvolvimento do sistema de Cultura Digital, usando:

- Módulos contratuais (Anexo II) como agrupadores de listas
- Épicos como cartões dentro das listas de cada módulo
- Checklists nos cartões para histórias de usuário e trabalho técnico

---

## 1. Estrutura Geral do Board no Trello

Sugestão de listas:

- M01 – Backlog de Épicos
- M01 – Em andamento
- M01 – Concluído

- M02 – Backlog de Épicos
- M02 – Em andamento
- M02 – Concluído

- M03 – Backlog de Épicos
- M03 – Em andamento
- M03 – Concluído

Fluxo:

- Criar todos os épicos como cartões em `Mxx – Backlog de Épicos`.
- Quando um épico começar a ser trabalhado, arrastar para `Mxx – Em andamento`.
- Quando todas as histórias/checklists daquele épico forem concluídas, arrastar para `Mxx – Concluído`.

Dentro de cada cartão de épico:

- Usar a descrição para registrar objetivo, alinhamento com o contrato e rastreabilidade (RF, UC, US).
- Criar dois checklists principais:
  - Histórias de Usuário
  - Trabalho Técnico

---

## 2. Módulo 01 – Base do Sistema e Governança

### 2.1 Cartão: EP-BASE01 – Autenticação e Controle de Acesso

**Lista sugerida:** M01 – Backlog de Épicos

**Nome do cartão:**

EP-BASE01 – Autenticação e Controle de Acesso

**Descrição do cartão (copiar e colar no Trello):**

Objetivo  
Garantir que usuários (Professor, Gestor, Funcionário IPAAGS) consigam acessar o sistema com segurança, com controle de sessão e permissões por perfil.

Alinhamento Contratual (Módulo 01)  
- Sistema de autenticação (login e controle de sessão)  
- Controle de acesso por perfil (Professor, Gestor e Funcionário IPAAGS)

Requisitos Relacionados  
- RF-AUTH01, RF-AUTH02, RF-AUTH03  
- RF-ADMIN03, RF-ADMIN04, RF-ADMIN09  
- RNF-SEC01, RNF-SEC02, RNF-SEC03, RNF-SEC04

Casos de Uso Relacionados  
- UC-AUTH01, UC-AUTH02, UC-AUTH03  
- UC-ADMIN02, UC-AUD02

Histórias de Usuário Relacionadas  
- US-AUTH01 – Autenticar no Sistema  
- US-AUTH02 – Encerrar Sessão  
- US-AUTH03 – Recuperar Senha  
- US-AUD02 – Restringir Visualização aos Próprios Dados

**Checklist “Histórias de Usuário”**

- [x] US-AUTH01 implementada e validada
- [x] US-AUTH02 implementada e validada
- [x] US-AUTH03 implementada e validada
- [x] US-AUD02 implementada e validada

**Checklist "Trabalho Técnico"**

- [x] Definir modelo de usuário e perfis (Professor, Gestor, Funcionário IPAAGS)
- [x] Implementar autenticação (login, hash de senha, sessão/token)
- [x] Proteger rotas por perfil (RBAC/controle de acesso)
- [x] Implementar fluxo de logout
- [x] Implementar fluxo de recuperação de senha por email
- [x] Garantir isolamento de dados por usuário/município

---

### 2.2 Cartão: EP-BASE02 – Gestão de Usuários e Perfis

**Lista sugerida:** M01 – Backlog de Épicos

**Nome do cartão:**

EP-BASE02 – Gestão de Usuários e Perfis

**Descrição do cartão:**

Objetivo  
Permitir que o IPAAGS gerencie professores e gestores, garantindo vínculos corretos com municípios e dados cadastrais consistentes.

Alinhamento Contratual (Módulo 01)  
- Cadastro, edição e exclusão de usuários

Requisitos Relacionados  
- RF-ADMIN01, RF-ADMIN02, RF-ADMIN03  
- RF-ADMIN04, RF-ADMIN05, RF-ADMIN06  
- RF-ADMIN07, RF-ADMIN08, RF-ADMIN09  
- RF-ADMIN10, RF-ADMIN11, RF-ADMIN12, RF-ADMIN13

Casos de Uso Relacionados  
- UC-ADMIN01, UC-ADMIN02, UC-ADMIN03, UC-ADMIN04, UC-ADMIN05, UC-ADMIN06

Histórias de Usuário Relacionadas  
- US-ADMIN01 – Cadastrar e Gerenciar Professores  
- US-ADMIN02 – Gestor Visualizar Professores do Seu Município  
- US-ADMIN03 – Gerenciar Gestores Municipais

**Checklist “Histórias de Usuário”**

- [x] US-ADMIN01 implementada e validada
- [x] US-ADMIN02 implementada e validada
- [x] US-ADMIN03 implementada e validada

**Checklist "Trabalho Técnico"**

- [x] Implementar CRUD de usuários (professores, gestores) com vínculo a município
- [x] Implementar tela de listagem de usuários com filtros básicos
- [x] Implementar geração de credenciais (email real + senha provisória)
- [x] Restringir gestor a visualizar apenas professores do próprio município
- [x] Impedir cadastro de professores por gestor
- [x] Impedir cadastro de gestores por qualquer usuário que não o IPAAGS
- [x] Adicionar políticas RLS no backend para validar restrições de criação/edição de usuários

---

### 2.3 Cartão: EP-BASE03 – Disciplinas e Unidades

**Lista sugerida:** M01 – Backlog de Épicos

**Nome do cartão:**

EP-BASE03 – Disciplinas e Unidades

**Descrição do cartão:**

Objetivo  
Permitir que professores cadastrem e gerenciem disciplinas e unidades, criando a base acadêmica para geração de conteúdos.

Alinhamento Contratual (Módulo 01)  
- CRUD de Disciplinas  
- CRUD de Unidades

Requisitos Relacionados  
- RF-DISC01, RF-DISC02, RF-DISC03, RF-DISC04  
- RF-UNIT01, RF-UNIT02, RF-UNIT03, RF-UNIT04, RF-UNIT05

Casos de Uso Relacionados  
- UC-DISC01, UC-DISC02, UC-DISC03, UC-DISC04  
- UC-UNIT01, UC-UNIT02, UC-UNIT03, UC-UNIT04, UC-UNIT05

Histórias de Usuário Relacionadas  
- US-DISC01 – Gerenciar Minhas Disciplinas  
- US-UNIT01 – Gerenciar Unidades de uma Disciplina

**Checklist “Histórias de Usuário”**

- [x] US-DISC01 implementada e validada
- [x] US-UNIT01 implementada e validada

**Checklist "Trabalho Técnico"**

- [x] Implementar CRUD de disciplinas (ligadas ao professor)
- [x] Implementar CRUD de unidades (ligadas à disciplina)
- [x] Garantir que disciplina e unidade sejam filtradas pelo professor logado
- [x] Permitir criação de unidades para qualquer área de disciplina
- [x] Ajustar modelos de dados e relacionamentos (professor–disciplina–unidade)

---

### 2.4 Cartão: EP-BASE04 – Governança de Créditos e Consumo

**Lista sugerida:** M01 – Backlog de Épicos

**Nome do cartão:**

EP-BASE04 – Governança de Créditos e Consumo

**Descrição do cartão:**

Objetivo  
Controlar créditos/limites de uso por usuário e disponibilizar visão inicial de consumo.

Alinhamento Contratual (Módulo 01)  
- Sistema de gerenciamento de créditos por usuário  
- Dashboard inicial com visualização de consumo de créditos

Requisitos Relacionados  
- RF-LIMIT01, RF-LIMIT02, RF-LIMIT03, RF-LIMIT04, RF-LIMIT05  
- RF-DASH01, RF-DASH02, RF-DASH08, RF-DASH09  
- RNF-IA03, RNF-DASH01

Casos de Uso Relacionados  
- UC-LIMIT01, UC-LIMIT02, UC-LIMIT03  
- UC-DASH01 (recorte de consumo/limites)

Histórias de Usuário Relacionadas  
- US-LIMIT01 – Configurar Limites de Geração por Professor  
- US-LIMIT02 – Respeitar Limites e Notificar Professor  
- US-DASH01 – Visualizar Métricas em Dashboard (consumo de créditos)

**Checklist “Histórias de Usuário”**

- [x] US-LIMIT01 implementada e validada
- [x] US-LIMIT02 implementada e validada
- [x] US-DASH01 (parte de consumo de créditos) implementada

**Checklist “Trabalho Técnico”**

- [x] Modelar limites e métricas de consumo por professor e tipo de material
- [x] Implementar verificação de limites na geração de conteúdos
- [x] Implementar mensagem clara quando limite for atingido
- [x] Criar dashboard simples de consumo de créditos por usuário
- [x] Implementar logs e auditoria do uso de créditos

---

### 2.5 Cartão: EP-BASE05 – Plataforma Técnica Inicial

**Lista sugerida:** M01 – Backlog de Épicos

**Nome do cartão:**

EP-BASE05 – Plataforma Técnica Inicial

**Descrição do cartão:**

Objetivo  
Preparar a base técnica do sistema (banco de dados, APIs internas) para suportar os demais módulos.

Alinhamento Contratual (Módulo 01)  
- Estruturação inicial do banco de dados  
- Criação de APIs internas necessárias ao funcionamento do sistema

Requisitos Relacionados  
- Todos os RF e RNF impactados pela modelagem inicial

Casos de Uso Relacionados  
- Todos os UC impactados

Histórias de Usuário Relacionadas  
- Indiretas (suporta as histórias dos demais épicos do Módulo 01)

**Checklist “Trabalho Técnico”**

- [x] Definir modelo de dados inicial (usuários, disciplinas, unidades, conteúdos, créditos, logs)
- [x] Criar migrações iniciais do banco
- [x] Implementar APIs internas base (autenticação, CRUDs principais)
- [x] Definir padrão de versionamento de API e autenticação de chamadas
- [x] Configurar ambiente de desenvolvimento (seeds e dados de exemplo)

---

## 3. Módulo 02 – Ferramentas Generativas com IA

### 3.1 Cartão: EP-IA01 – Integração com APIs de IA

**Lista sugerida:** M02 – Backlog de Épicos

**Nome do cartão:**

EP-IA01 – Integração com APIs de IA

**Descrição do cartão:**

Objetivo  
Integrar o sistema com provedores de IA para geração de planos, atividades e slides.

Alinhamento Contratual (Módulo 02)  
- Integração com API externa de Inteligência Artificial

Requisitos Relacionados  
- RF-UNIT02, RF-PLAN01, RF-AVAL01, RF-SLIDE01  
- RNF-IA01, RNF-IA02, RNF-IA03

Casos de Uso Relacionados  
- UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01

Histórias de Usuário Relacionadas  
- US-UNIT01 (parte de sugestão automática de unidade)  
- US-PLAN01 – Gerar e Manter Planos de Aula  
- US-AVAL01 – Gerar e Manter Atividades Avaliativas  
- US-SLIDE01 – Gerar e Manter Slides Didáticos

**Checklist “Trabalho Técnico”**

- [ ] Escolher e parametrizar provedores de IA
- [ ] Implementar cliente de integração com IA (requisição e resposta)
- [ ] Tratar erros, timeouts e limites da API externa
- [ ] Garantir logs e auditoria de chamadas de IA
- [ ] Integrar consumo de IA com modelo de créditos/limites

---

### 3.2 Cartão: EP-IA02 – Geração de Conteúdos Didáticos via IA

**Lista sugerida:** M02 – Backlog de Épicos

**Nome do cartão:**

EP-IA02 – Geração de Conteúdos Didáticos via IA

**Descrição do cartão:**

Objetivo  
Permitir que o professor gere planos de aula, atividades avaliativas e slides a partir de IA.

Alinhamento Contratual (Módulo 02)  
- Ferramenta de geração de: planos de aula, atividades avaliativas e materiais de apoio (slides)

Requisitos Relacionados  
- RF-PLAN01, RF-AVAL01, RF-SLIDE01  
- RNF-PERF01

Casos de Uso Relacionados  
- UC-PLAN01, UC-AVAL01, UC-SLIDE01

Histórias de Usuário Relacionadas  
- US-PLAN01 – Gerar e Manter Planos de Aula  
- US-AVAL01 – Gerar e Manter Atividades Avaliativas  
- US-SLIDE01 – Gerar e Manter Slides Didáticos

**Checklist “Histórias de Usuário”**

- [ ] US-PLAN01 – geração de plano via IA implementada
- [ ] US-AVAL01 – geração de atividade via IA implementada
- [ ] US-SLIDE01 – geração de slides via IA implementada

**Checklist “Trabalho Técnico”**

- [ ] Implementar telas e fluxos de geração de conteúdo por unidade
- [ ] Conectar chamadas de IA aos fluxos de geração
- [ ] Garantir experiência de loading e mensagens de erro adequadas
- [ ] Validar tempos de resposta de geração (RNF-PERF01)

---

### 3.3 Cartão: EP-IA03 – Associação, Histórico e Exportação

**Lista sugerida:** M02 – Backlog de Épicos

**Nome do cartão:**

EP-IA03 – Associação, Histórico e Exportação

**Descrição do cartão:**

Objetivo  
Associar conteúdos gerados a disciplinas e unidades, manter histórico por usuário e permitir exportação em PDF.

Alinhamento Contratual (Módulo 02)  
- Associação do conteúdo gerado à disciplina e unidade  
- Histórico de conteúdos gerados por usuário  
- Exportação de conteúdos em formato PDF

Requisitos Relacionados  
- RF-PLAN02, RF-PLAN03, RF-PLAN04  
- RF-AVAL02, RF-AVAL03, RF-AVAL04  
- RF-SLIDE02, RF-SLIDE03  
- RF-DASH02, RNF-PERF03

Casos de Uso Relacionados  
- UC-PLAN02, UC-PLAN03, UC-PLAN04  
- UC-AVAL02, UC-AVAL03, UC-AVAL04  
- UC-SLIDE02, UC-SLIDE03

Histórias de Usuário Relacionadas  
- US-PLAN01 – visualizar, editar e excluir planos  
- US-AVAL01 – visualizar, editar e excluir atividades avaliativas  
- US-SLIDE01 – visualizar e editar slides

**Checklist “Histórias de Usuário”**

- [ ] US-PLAN01 – visualização/edição/exclusão implementadas
- [ ] US-AVAL01 – visualização/edição/exclusão implementadas
- [ ] US-SLIDE01 – visualização/edição implementadas

**Checklist “Trabalho Técnico”**

- [ ] Modelar relacionamento conteúdo ↔ unidade ↔ disciplina ↔ professor
- [ ] Implementar histórico de conteúdos gerados por usuário
- [ ] Implementar exportação em PDF (planos, atividades, slides)
- [ ] Integrar métricas de uso com o dashboard (RF-DASH02)

---

### 3.4 Cartão: EP-IA04 – Controle de Créditos por Geração

**Lista sugerida:** M02 – Backlog de Épicos

**Nome do cartão:**

EP-IA04 – Controle de Créditos por Geração

**Descrição do cartão:**

Objetivo  
Controlar créditos por geração de conteúdo via IA, vinculando cada chamada de geração a um débito de crédito.

Alinhamento Contratual (Módulo 02)  
- Controle de consumo de créditos por geração

Requisitos Relacionados  
- RF-LIMIT01, RF-LIMIT02, RF-LIMIT03, RF-LIMIT04, RF-LIMIT05  
- RNF-IA03

Histórias de Usuário Relacionadas  
- US-LIMIT01 – Configurar Limites de Geração por Professor  
- US-LIMIT02 – Respeitar Limites e Notificar Professor

**Checklist “Trabalho Técnico”**

- [ ] Registrar consumo de crédito por chamada de IA
- [ ] Integrar consumo real com limites configurados
- [ ] Exibir consumo de créditos para usuário/gestor

---

## 4. Módulo 03 – Implantação e Consolidação

### 4.1 Cartão: EP-IMPL01 – Usabilidade e Qualidade Final

**Lista sugerida:** M03 – Backlog de Épicos

**Nome do cartão:**

EP-IMPL01 – Usabilidade e Qualidade Final

**Descrição do cartão:**

Objetivo  
Realizar ajustes finais de usabilidade e qualidade antes da entrega.

Alinhamento Contratual (Módulo 03)  
- Ajustes finais de usabilidade  
- Testes funcionais completos do sistema (parcialmente aqui, parcialmente no EP-IMPL02)

Requisitos Relacionados  
- RNF-UX01, RNF-UX02, RNF-UX03  
- RNF-PERF01, RNF-PERF02, RNF-PERF03

**Checklist “Trabalho Técnico”**

- [ ] Revisar UX das principais telas (login, dashboard, geração de conteúdo)
- [ ] Ajustar responsividade em dispositivos móveis, notebook e desktop
- [ ] Corrigir bugs de usabilidade priorizados pela contratante

---

### 4.2 Cartão: EP-IMPL02 – Testes, Homologação e Go-live

**Lista sugerida:** M03 – Backlog de Épicos

**Nome do cartão:**

EP-IMPL02 – Testes, Homologação e Go-live

**Descrição do cartão:**

Objetivo  
Garantir que o sistema foi totalmente testado, homologado e preparado para go-live.

Alinhamento Contratual (Módulo 03)  
- Testes funcionais completos do sistema  
- Implantação em ambiente definido pela CONTRATANTE  
- Configuração inicial do ambiente de produção  
- Entrega do sistema

**Checklist “Trabalho Técnico”**

- [ ] Elaborar plano de testes funcionais por RF, UC e histórias de usuário
- [ ] Executar testes funcionais e registrar evidências
- [ ] Corrigir defeitos críticos identificados em testes
- [ ] Configurar ambiente de produção (infraestrutura, banco, variáveis de ambiente)
- [ ] Executar deploy inicial para produção
- [ ] Realizar smoke tests pós-deploy

---

### 4.3 Cartão: EP-IMPL03 – Treinamento e Garantia

**Lista sugerida:** M03 – Backlog de Épicos

**Nome do cartão:**

EP-IMPL03 – Treinamento e Garantia

**Descrição do cartão:**

Objetivo  
Capacitar usuários-chave, formalizar entrega e iniciar período de garantia.

Alinhamento Contratual (Módulo 03)  
- Orientação básica para utilização do sistema  
- Disponibilização para início do período de garantia

**Checklist “Trabalho Técnico”**

- [ ] Preparar material de apoio (apresentação, guia rápido ou vídeo curto)
- [ ] Conduzir sessão de orientação básica com a contratante
- [ ] Formalizar aceite da entrega (documento ou ata)
- [ ] Definir canal e fluxo de atendimento de chamados na garantia

---

## 5. Uso Prático

- Criar um board no Trello com as listas sugeridas.
- Para cada épico descrito, criar um cartão com:
  - Nome do cartão = código e nome do épico (ex.: EP-BASE01 – Autenticação e Controle de Acesso).
  - Descrição = trecho “Descrição do cartão” da seção correspondente.
  - Dois checklists:
    - “Histórias de Usuário”
    - “Trabalho Técnico”
- Conforme o andamento:
  - Arrastar cartões entre as listas de Backlog → Em andamento → Concluído dentro do módulo correspondente.

