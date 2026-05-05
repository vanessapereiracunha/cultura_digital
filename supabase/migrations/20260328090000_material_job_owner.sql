alter table if exists public.material_job
  add column if not exists professor_id text;

update public.material_job
set professor_id = coalesce(professor_id, 'unknown')
where professor_id is null;

alter table if exists public.material_job
  alter column professor_id set not null;

create index if not exists idx_material_job_professor_id
  on public.material_job(professor_id);

create index if not exists idx_material_job_professor_status_created_at
  on public.material_job(professor_id, status, created_at);
