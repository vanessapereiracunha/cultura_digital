-- ===============================================================================
-- CULTURA DIGITAL - SCHEMA COMPLETO DO BANCO DE DADOS DO SISTEMA 
-- ===============================================================================
-- Migração 1/2: Schema, funções e triggers
-- ===============================================================================

-- ===============================================================================
-- 1. EXTENSÕES
-- ===============================================================================
create extension if not exists pgcrypto;

-- ===============================================================================
-- 2. TIPOS ENUM
-- ===============================================================================

-- Perfil do usuário
create type perfil_enum as enum ('professor', 'gestor', 'ipaags');

-- Status de materiais (planos, atividades, slides)
create type material_status_enum as enum ('pendente', 'andamento', 'concluida');

-- Tipos de material que podem ser gerados
create type material_tipo_enum as enum ('unidade', 'plano', 'atividade', 'slide');

-- Tipos de limite para configuração
create type limite_tipo_enum as enum ('unidade_ia', 'plano', 'atividade', 'slide');

-- Status de geração via IA
create type geracao_status_enum as enum ('sucesso', 'erro_ia', 'bloqueado_por_limite');

-- ===============================================================================
-- 3. TABELAS BASE
-- ===============================================================================

-- Município
create table municipio (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  uf text not null check (length(uf) = 2),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table municipio is 'Municípios onde os professores e gestores atuam';
comment on column municipio.uf is 'Sigla do estado (2 caracteres)';

-- Usuário
create table usuario (
  id uuid primary key, -- DEVE ser igual a auth.uid() do Supabase
  nome text not null,
  email text not null unique,
  telefone text,
  endereco text,
  tipo_perfil perfil_enum not null,
  municipio_id uuid references municipio(id) on delete restrict,
  ativo boolean not null default true,
  senha_provisoria boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table usuario is 'Usuários do sistema (Professor, Gestor, Funcionário IPAAGS)';
comment on column usuario.id is 'UUID igual ao auth.uid() do Supabase Authentication';
comment on column usuario.senha_provisoria is 'Indica se usuário precisa trocar senha no próximo login';

-- ===============================================================================
-- 4. TABELAS ACADÊMICAS
-- ===============================================================================

-- Disciplinas (PLURAL)
create table disciplinas (
  id uuid primary key default gen_random_uuid(),
  professor_id uuid not null references usuario(id) on delete cascade,
  nome text not null,
  area_ensino text not null,
  serie text not null,
  descricao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint uk_disciplina_professor unique (professor_id, nome, serie)
);

comment on table disciplinas is 'Disciplinas cadastradas pelos professores';
comment on constraint uk_disciplina_professor on disciplinas is 'Evita duplicação de disciplina com mesmo nome e série para um professor';

-- Unidades (PLURAL)
create table unidades (
  id uuid primary key default gen_random_uuid(),
  disciplina_id uuid not null references disciplinas(id) on delete cascade,
  tema text not null,
  descricao text,
  gerado_ia boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table unidades is 'Unidades de ensino dentro de cada disciplina';
comment on column unidades.gerado_ia is 'Indica se a unidade foi sugerida por IA';

-- Referências BNCC das Unidades
create table unidade_bncc_ref (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  codigo text not null,
  criado_em timestamptz not null default now(),
  constraint uk_unidade_bncc unique (unidade_id, codigo)
);

comment on table unidade_bncc_ref is 'Códigos BNCC relacionados às unidades';

-- ===============================================================================
-- 5. TABELAS DE MATERIAIS DIDÁTICOS
-- ===============================================================================

-- Plano de Aula
create table plano_aula (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  titulo text not null,
  duracao text,
  serie_ano text,
  objetivos text[],
  conteudo_programatico text[],
  estrategias_ensino text[],
  avaliacao text,
  recursos text[],
  referencias text[],
  url_download text,
  nome_arquivo text,
  data_geracao timestamptz not null default now(),
  status material_status_enum not null default 'pendente'
);

comment on table plano_aula is 'Planos de aula gerados via IA para unidades';
comment on column plano_aula.objetivos is 'Objetivos de aprendizagem';
comment on column plano_aula.estrategias_ensino is 'Metodologias e estratégias pedagógicas';

-- Referências BNCC dos Planos de Aula
create table plano_aula_bncc_ref (
  id uuid primary key default gen_random_uuid(),
  plano_id uuid not null references plano_aula(id) on delete cascade,
  codigo text not null,
  criado_em timestamptz not null default now(),
  constraint uk_plano_bncc unique (plano_id, codigo)
);

comment on table plano_aula_bncc_ref is 'Códigos BNCC relacionados aos planos de aula';

-- Atividade Avaliativa
create table atividade_avaliativa (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  titulo text not null,
  objetivo text,
  conteudo text,
  url_download text,
  data_geracao timestamptz not null default now(),
  status material_status_enum not null default 'pendente'
);

comment on table atividade_avaliativa is 'Atividades avaliativas geradas via IA para unidades';

-- Habilidades BNCC das Atividades
create table atividade_bncc_skill (
  id uuid primary key default gen_random_uuid(),
  atividade_id uuid not null references atividade_avaliativa(id) on delete cascade,
  codigo_habilidade text not null,
  criado_em timestamptz not null default now(),
  constraint uk_atividade_skill unique (atividade_id, codigo_habilidade)
);

comment on table atividade_bncc_skill is 'Habilidades BNCC relacionadas às atividades avaliativas';

-- Questões das Atividades
create table atividade_questao (
  id uuid primary key default gen_random_uuid(),
  atividade_id uuid not null references atividade_avaliativa(id) on delete cascade,
  enunciado text not null,
  ordem integer,
  criado_em timestamptz not null default now()
);

comment on table atividade_questao is 'Questões que compõem as atividades avaliativas';

-- Alternativas das Questões
create table questao_alternativa (
  id uuid primary key default gen_random_uuid(),
  questao_id uuid not null references atividade_questao(id) on delete cascade,
  texto text not null,
  eh_correta boolean not null default false,
  ordem integer,
  criado_em timestamptz not null default now()
);

comment on table questao_alternativa is 'Alternativas de múltipla escolha das questões';

-- Constraint: apenas UMA alternativa correta por questão
create unique index uq_questao_alternativa_correta 
  on questao_alternativa(questao_id) 
  where eh_correta = true;

-- Slides
create table slide (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  titulo text,
  url_pptx text,
  url_pdf text,
  url_edicao text,
  id_apresentacao text,
  data_geracao timestamptz not null default now(),
  status material_status_enum not null default 'pendente'
);

comment on table slide is 'Slides gerados via IA para unidades (PPTX e PDF)';
comment on column slide.url_edicao is 'URL para edição online (ex: Google Slides)';

-- ===============================================================================
-- 6. TABELAS DE GOVERNANÇA E LIMITES
-- ===============================================================================

-- Limite Mensal por Professor
create table limite_mensal (
  id uuid primary key default gen_random_uuid(),
  professor_id uuid not null references usuario(id) on delete cascade,
  ano_mes date not null check (extract(day from ano_mes) = 1),
  limite_total integer not null check (limite_total >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint uk_limite_professor_mes unique (professor_id, ano_mes)
);

comment on table limite_mensal is 'Limites mensais de geração de conteúdo por professor';
comment on column limite_mensal.ano_mes is 'Primeiro dia do mês (ex: 2026-03-01)';
comment on column limite_mensal.limite_total is 'Limite total de gerações no mês';

-- Limite por Tipo de Material
create table limite_mensal_tipo (
  id uuid primary key default gen_random_uuid(),
  limite_mensal_id uuid not null references limite_mensal(id) on delete cascade,
  tipo limite_tipo_enum not null,
  limite_qtd integer not null check (limite_qtd >= 0),
  criado_em timestamptz not null default now(),
  constraint uk_limite_tipo unique (limite_mensal_id, tipo)
);

comment on table limite_mensal_tipo is 'Limites específicos por tipo de material (unidade_ia, plano, atividade, slide)';

-- Eventos de Geração via IA
create table geracao_ia_evento (
  id uuid primary key default gen_random_uuid(),
  professor_id uuid not null references usuario(id) on delete cascade,
  unidade_id uuid references unidades(id) on delete set null,
  tipo_material material_tipo_enum not null,
  status geracao_status_enum not null,
  mensagem_erro text,
  provedor text,
  duracao_ms integer check (duracao_ms is null or duracao_ms >= 0),
  data_hora timestamptz not null default now()
);

comment on table geracao_ia_evento is 'Log de todas as tentativas de geração via IA (sucesso, erro, bloqueio)';
comment on column geracao_ia_evento.provedor is 'Provedor de IA usado (ex: OpenAI, Anthropic)';
comment on column geracao_ia_evento.duracao_ms is 'Tempo de processamento em milissegundos';

-- ===============================================================================
-- 7. TABELA DE AUDITORIA
-- ===============================================================================

-- Auditoria de Ações
create table auditoria_acao (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  perfil perfil_enum not null,
  acao text not null,
  entidade text not null,
  entidade_id uuid,
  detalhes jsonb,
  data_hora timestamptz not null default now()
);

comment on table auditoria_acao is 'Registro de todas as ações relevantes no sistema para auditoria e métricas';
comment on column auditoria_acao.acao is 'Tipo de ação (ex: CRIAR_DISCIPLINA, GERAR_PLANO, EXPORTAR_DASHBOARD)';
comment on column auditoria_acao.entidade is 'Tipo de entidade afetada (ex: DISCIPLINA, PLANO_AULA)';

-- ===============================================================================
-- 8. ÍNDICES PARA PERFORMANCE
-- ===============================================================================

-- Índices de relacionamento e busca
create index idx_usuario_municipio on usuario(municipio_id);
create index idx_usuario_perfil on usuario(tipo_perfil);
create index idx_usuario_email on usuario(email);

create index idx_disciplinas_professor on disciplinas(professor_id);
create index idx_disciplinas_area on disciplinas(area_ensino);
create index idx_disciplinas_serie on disciplinas(serie);

create index idx_unidades_disciplina on unidades(disciplina_id);
create index idx_unidades_gerado_ia on unidades(gerado_ia);

create index idx_plano_unidade on plano_aula(unidade_id);
create index idx_plano_data on plano_aula(data_geracao);
create index idx_plano_status on plano_aula(status);

create index idx_atividade_unidade on atividade_avaliativa(unidade_id);
create index idx_atividade_data on atividade_avaliativa(data_geracao);
create index idx_atividade_status on atividade_avaliativa(status);

create index idx_questao_atividade on atividade_questao(atividade_id);
create index idx_alternativa_questao on questao_alternativa(questao_id);

create index idx_slide_unidade on slide(unidade_id);
create index idx_slide_data on slide(data_geracao);
create index idx_slide_status on slide(status);

create index idx_limite_prof_mes on limite_mensal(professor_id, ano_mes);
create index idx_limite_tipo_mensal on limite_mensal_tipo(limite_mensal_id, tipo);

create index idx_evento_prof_data on geracao_ia_evento(professor_id, data_hora);
create index idx_evento_tipo_status on geracao_ia_evento(tipo_material, status);

create index idx_auditoria_usuario_data on auditoria_acao(usuario_id, data_hora);
create index idx_auditoria_acao on auditoria_acao(acao);
create index idx_auditoria_entidade on auditoria_acao(entidade);

-- ===============================================================================
-- 9. FUNÇÕES AUXILIARES PARA RLS
-- ===============================================================================

-- Retorna o perfil do usuário logado
create or replace function current_perfil() 
returns perfil_enum
language sql stable
security definer
as $$
  select u.tipo_perfil
  from usuario u
  where u.id = auth.uid()
$$;

comment on function current_perfil is 'Retorna o perfil (professor/gestor/ipaags) do usuário autenticado';

-- Retorna o município do usuário logado
create or replace function current_municipio_id() 
returns uuid
language sql stable
security definer
as $$
  select u.municipio_id
  from usuario u
  where u.id = auth.uid()
$$;

comment on function current_municipio_id is 'Retorna o município_id do usuário autenticado';

-- Verifica se o usuário logado é professor
create or replace function is_professor() 
returns boolean
language sql stable
security definer
as $$
  select exists(
    select 1 from usuario u
    where u.id = auth.uid() and u.tipo_perfil = 'professor'
  )
$$;

-- Verifica se o usuário logado é gestor
create or replace function is_gestor() 
returns boolean
language sql stable
security definer
as $$
  select exists(
    select 1 from usuario u
    where u.id = auth.uid() and u.tipo_perfil = 'gestor'
  )
$$;

-- Verifica se o usuário logado é IPAAGS
create or replace function is_ipaags() 
returns boolean
language sql stable
security definer
as $$
  select exists(
    select 1 from usuario u
    where u.id = auth.uid() and u.tipo_perfil = 'ipaags'
  )
$$;

-- ===============================================================================
-- 10. TRIGGERS
-- ===============================================================================

-- Função para atualizar atualizado_em
create or replace function set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

-- Aplicar trigger nas tabelas com atualizado_em
create trigger trg_municipio_atualizado_em
  before update on municipio
  for each row execute function set_atualizado_em();

create trigger trg_usuario_atualizado_em
  before update on usuario
  for each row execute function set_atualizado_em();

create trigger trg_disciplinas_atualizado_em
  before update on disciplinas
  for each row execute function set_atualizado_em();

create trigger trg_unidades_atualizado_em
  before update on unidades
  for each row execute function set_atualizado_em();

create trigger trg_limite_mensal_atualizado_em
  before update on limite_mensal
  for each row execute function set_atualizado_em();