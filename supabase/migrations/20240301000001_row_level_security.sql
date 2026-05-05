-- ===============================================================================
-- CULTURA DIGITAL - POLÍTICAS DE ROW LEVEL SECURITY (RLS)
-- ===============================================================================
-- Migração 2/2: Políticas RLS em Português
-- ===============================================================================

-- ===============================================================================
-- ATIVAÇÃO DE RLS EM TODAS AS TABELAS
-- ===============================================================================

alter table municipio enable row level security;
alter table usuario enable row level security;
alter table disciplinas enable row level security;
alter table unidades enable row level security;
alter table unidade_bncc_ref enable row level security;
alter table plano_aula enable row level security;
alter table plano_aula_bncc_ref enable row level security;
alter table atividade_avaliativa enable row level security;
alter table atividade_bncc_skill enable row level security;
alter table atividade_questao enable row level security;
alter table questao_alternativa enable row level security;
alter table slide enable row level security;
alter table limite_mensal enable row level security;
alter table limite_mensal_tipo enable row level security;
alter table geracao_ia_evento enable row level security;
alter table auditoria_acao enable row level security;

-- ===============================================================================
-- POLÍTICAS: MUNICIPIO
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_municipio_all" on municipio
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: leitura do próprio município
create policy "gestor_municipio_select" on municipio
  for select
  using (is_gestor() and id = current_municipio_id());

-- Professor: leitura do próprio município
create policy "professor_municipio_select" on municipio
  for select
  using (is_professor() and id = current_municipio_id());

-- ===============================================================================
-- POLÍTICAS: USUARIO
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_usuario_all" on usuario
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: SELECT de usuários do mesmo município
create policy "gestor_usuario_select" on usuario
  for select
  using (is_gestor() and municipio_id = current_municipio_id());

-- Gestor: UPDATE de usuários do mesmo município (exceto IPAAGS)
create policy "gestor_usuario_update" on usuario
  for update
  using (is_gestor() and municipio_id = current_municipio_id() and tipo_perfil != 'ipaags')
  with check (is_gestor() and municipio_id = current_municipio_id() and tipo_perfil != 'ipaags');

-- Professor: SELECT dos próprios dados
create policy "professor_usuario_select" on usuario
  for select
  using (is_professor() and id = auth.uid());

-- Professor: UPDATE dos próprios dados
create policy "professor_usuario_update" on usuario
  for update
  using (is_professor() and id = auth.uid())
  with check (is_professor() and id = auth.uid());

-- ===============================================================================
-- POLÍTICAS: DISCIPLINAS
-- ===============================================================================

-- IPAAGS: leitura total
create policy "ipaags_disciplinas_select" on disciplinas
  for select
  using (is_ipaags());

-- Gestor: SELECT disciplinas do mesmo município
create policy "gestor_disciplinas_select" on disciplinas
  for select
  using (
    is_gestor() and exists (
      select 1 from usuario u
      where u.id = disciplinas.professor_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD completo das próprias disciplinas
create policy "professor_disciplinas_all" on disciplinas
  for all
  using (is_professor() and professor_id = auth.uid())
  with check (is_professor() and professor_id = auth.uid());

-- ===============================================================================
-- POLÍTICAS: UNIDADES
-- ===============================================================================

-- IPAAGS: leitura total
create policy "ipaags_unidades_select" on unidades
  for select
  using (is_ipaags());

-- Gestor: SELECT unidades de disciplinas do mesmo município
create policy "gestor_unidades_select" on unidades
  for select
  using (
    is_gestor() and exists (
      select 1 from disciplinas d
      inner join usuario u on u.id = d.professor_id
      where d.id = unidades.disciplina_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD das unidades das próprias disciplinas
create policy "professor_unidades_all" on unidades
  for all
  using (
    is_professor() and exists (
      select 1 from disciplinas d
      where d.id = unidades.disciplina_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from disciplinas d
      where d.id = unidades.disciplina_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: UNIDADE_BNCC_REF
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_unidade_bncc_select" on unidade_bncc_ref
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_unidade_bncc_select" on unidade_bncc_ref
  for select
  using (
    is_gestor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where u.id = unidade_bncc_ref.unidade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD de referências BNCC das próprias unidades
create policy "professor_unidade_bncc_all" on unidade_bncc_ref
  for all
  using (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = unidade_bncc_ref.unidade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = unidade_bncc_ref.unidade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: PLANO_AULA
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_plano_select" on plano_aula
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_plano_select" on plano_aula
  for select
  using (
    is_gestor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where u.id = plano_aula.unidade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_plano_all" on plano_aula
  for all
  using (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = plano_aula.unidade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = plano_aula.unidade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: PLANO_AULA_BNCC_REF
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_plano_bncc_select" on plano_aula_bncc_ref
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_plano_bncc_select" on plano_aula_bncc_ref
  for select
  using (
    is_gestor() and exists (
      select 1 from plano_aula pa
      inner join unidades u on u.id = pa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where pa.id = plano_aula_bncc_ref.plano_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_plano_bncc_all" on plano_aula_bncc_ref
  for all
  using (
    is_professor() and exists (
      select 1 from plano_aula pa
      inner join unidades u on u.id = pa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where pa.id = plano_aula_bncc_ref.plano_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from plano_aula pa
      inner join unidades u on u.id = pa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where pa.id = plano_aula_bncc_ref.plano_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: ATIVIDADE_AVALIATIVA
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_atividade_select" on atividade_avaliativa
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_atividade_select" on atividade_avaliativa
  for select
  using (
    is_gestor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where u.id = atividade_avaliativa.unidade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_atividade_all" on atividade_avaliativa
  for all
  using (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = atividade_avaliativa.unidade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = atividade_avaliativa.unidade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: ATIVIDADE_BNCC_SKILL
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_atividade_skill_select" on atividade_bncc_skill
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_atividade_skill_select" on atividade_bncc_skill
  for select
  using (
    is_gestor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where aa.id = atividade_bncc_skill.atividade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_atividade_skill_all" on atividade_bncc_skill
  for all
  using (
    is_professor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aa.id = atividade_bncc_skill.atividade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aa.id = atividade_bncc_skill.atividade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: ATIVIDADE_QUESTAO
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_questao_select" on atividade_questao
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_questao_select" on atividade_questao
  for select
  using (
    is_gestor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where aa.id = atividade_questao.atividade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_questao_all" on atividade_questao
  for all
  using (
    is_professor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aa.id = atividade_questao.atividade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from atividade_avaliativa aa
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aa.id = atividade_questao.atividade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: QUESTAO_ALTERNATIVA
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_alternativa_select" on questao_alternativa
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_alternativa_select" on questao_alternativa
  for select
  using (
    is_gestor() and exists (
      select 1 from atividade_questao aq
      inner join atividade_avaliativa aa on aa.id = aq.atividade_id
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where aq.id = questao_alternativa.questao_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_alternativa_all" on questao_alternativa
  for all
  using (
    is_professor() and exists (
      select 1 from atividade_questao aq
      inner join atividade_avaliativa aa on aa.id = aq.atividade_id
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aq.id = questao_alternativa.questao_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from atividade_questao aq
      inner join atividade_avaliativa aa on aa.id = aq.atividade_id
      inner join unidades u on u.id = aa.unidade_id
      inner join disciplinas d on d.id = u.disciplina_id
      where aq.id = questao_alternativa.questao_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: SLIDE
-- ===============================================================================

-- IPAAGS: leitura
create policy "ipaags_slide_select" on slide
  for select
  using (is_ipaags());

-- Gestor: SELECT
create policy "gestor_slide_select" on slide
  for select
  using (
    is_gestor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      inner join usuario usr on usr.id = d.professor_id
      where u.id = slide.unidade_id
        and usr.municipio_id = current_municipio_id()
    )
  );

-- Professor: CRUD
create policy "professor_slide_all" on slide
  for all
  using (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = slide.unidade_id
        and d.professor_id = auth.uid()
    )
  )
  with check (
    is_professor() and exists (
      select 1 from unidades u
      inner join disciplinas d on d.id = u.disciplina_id
      where u.id = slide.unidade_id
        and d.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: LIMITE_MENSAL
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_limite_all" on limite_mensal
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: SELECT limites de professores do mesmo município
create policy "gestor_limite_select" on limite_mensal
  for select
  using (
    is_gestor() and exists (
      select 1 from usuario u
      where u.id = limite_mensal.professor_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: SELECT dos próprios limites
create policy "professor_limite_select" on limite_mensal
  for select
  using (is_professor() and professor_id = auth.uid());

-- ===============================================================================
-- POLÍTICAS: LIMITE_MENSAL_TIPO
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_limite_tipo_all" on limite_mensal_tipo
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: SELECT
create policy "gestor_limite_tipo_select" on limite_mensal_tipo
  for select
  using (
    is_gestor() and exists (
      select 1 from limite_mensal lm
      inner join usuario u on u.id = lm.professor_id
      where lm.id = limite_mensal_tipo.limite_mensal_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: SELECT
create policy "professor_limite_tipo_select" on limite_mensal_tipo
  for select
  using (
    is_professor() and exists (
      select 1 from limite_mensal lm
      where lm.id = limite_mensal_tipo.limite_mensal_id
        and lm.professor_id = auth.uid()
    )
  );

-- ===============================================================================
-- POLÍTICAS: GERACAO_IA_EVENTO
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_evento_all" on geracao_ia_evento
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: SELECT eventos de professores do mesmo município
create policy "gestor_evento_select" on geracao_ia_evento
  for select
  using (
    is_gestor() and exists (
      select 1 from usuario u
      where u.id = geracao_ia_evento.professor_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: INSERT e SELECT dos próprios eventos
create policy "professor_evento_insert" on geracao_ia_evento
  for insert
  with check (is_professor() and professor_id = auth.uid());

create policy "professor_evento_select" on geracao_ia_evento
  for select
  using (is_professor() and professor_id = auth.uid());

-- ===============================================================================
-- POLÍTICAS: AUDITORIA_ACAO
-- ===============================================================================

-- IPAAGS: acesso total
create policy "ipaags_auditoria_all" on auditoria_acao
  for all
  using (is_ipaags())
  with check (is_ipaags());

-- Gestor: SELECT ações de usuários do mesmo município
create policy "gestor_auditoria_select" on auditoria_acao
  for select
  using (
    is_gestor() and exists (
      select 1 from usuario u
      where u.id = auditoria_acao.usuario_id
        and u.municipio_id = current_municipio_id()
    )
  );

-- Professor: INSERT e SELECT das próprias ações
create policy "professor_auditoria_insert" on auditoria_acao
  for insert
  with check (is_professor() and usuario_id = auth.uid());

create policy "professor_auditoria_select" on auditoria_acao
  for select
  using (is_professor() and usuario_id = auth.uid());