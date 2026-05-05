-- Query performance indexes aligned with real access patterns in repositories.
-- Safe to run multiple times.

-- Text search acceleration for ilike on usuario.nome / usuario.email
create extension if not exists pg_trgm;

-- disciplinas: filter by professor_id + order by criado_em desc
create index if not exists idx_disciplinas_professor_criado_desc
  on public.disciplinas (professor_id, criado_em desc);

-- unidades: filter by disciplina_id + order by criado_em desc
create index if not exists idx_unidades_disciplina_criado_desc
  on public.unidades (disciplina_id, criado_em desc);

-- usuario listing filters in admin panel
create index if not exists idx_usuario_municipio_perfil_ativo
  on public.usuario (municipio_id, tipo_perfil, ativo);

-- ilike search in admin panel
create index if not exists idx_usuario_nome_trgm
  on public.usuario using gin (nome gin_trgm_ops);

create index if not exists idx_usuario_email_trgm
  on public.usuario using gin (email gin_trgm_ops);

-- monthly usage query: where professor_id = ? and status = 'sucesso' and data_hora range
create index if not exists idx_evento_prof_status_data
  on public.geracao_ia_evento (professor_id, status, data_hora);

create index if not exists idx_evento_prof_sucesso_data
  on public.geracao_ia_evento (professor_id, data_hora)
  where status = 'sucesso';

-- metrics queries: unidade_id IN (...) + data_geracao range
create index if not exists idx_plano_unidade_data
  on public.plano_aula (unidade_id, data_geracao);

create index if not exists idx_atividade_unidade_data
  on public.atividade_avaliativa (unidade_id, data_geracao);

create index if not exists idx_slide_unidade_data
  on public.slide (unidade_id, data_geracao);

-- Optional maintenance after large truncate/import cycles.
-- analyze helps planner pick the new indexes faster.
analyze public.usuario;
analyze public.disciplinas;
analyze public.unidades;
analyze public.geracao_ia_evento;
analyze public.plano_aula;
analyze public.atividade_avaliativa;
analyze public.slide;
