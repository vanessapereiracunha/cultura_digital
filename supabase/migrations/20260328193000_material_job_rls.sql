-- ===============================================================================
-- MATERIAL_JOB - ROW LEVEL SECURITY
-- ===============================================================================
-- Corrige alerta de tabela exposta via PostgREST sem RLS.
-- ===============================================================================

alter table if exists public.material_job enable row level security;

-- Remove políticas antigas para permitir reexecução segura da migração.
drop policy if exists "ipaags_material_job_all" on public.material_job;
drop policy if exists "owner_material_job_select" on public.material_job;
drop policy if exists "owner_material_job_insert" on public.material_job;

-- IPAAGS pode gerenciar todos os jobs.
create policy "ipaags_material_job_all" on public.material_job
  for all
  using (current_perfil() = 'ipaags')
  with check (current_perfil() = 'ipaags');

-- Usuário autenticado vê apenas os próprios jobs.
create policy "owner_material_job_select" on public.material_job
  for select
  using (
    auth.role() = 'authenticated'
    and professor_id = auth.uid()::text
  );

-- Usuário autenticado só pode inserir job para o próprio user_id.
create policy "owner_material_job_insert" on public.material_job
  for insert
  with check (
    auth.role() = 'authenticated'
    and professor_id = auth.uid()::text
  );
