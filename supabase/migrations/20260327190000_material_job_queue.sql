create table if not exists public.material_job (
  id uuid primary key default gen_random_uuid(),
  material_type text not null check (material_type in ('activity', 'lesson_plan', 'slides', 'unit')),
  payload jsonb not null,
  status text not null default 'queued' check (status in ('queued', 'processing', 'succeeded', 'failed')),
  result jsonb,
  error jsonb,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_material_job_status_created_at
  on public.material_job(status, created_at);

create or replace function public.set_material_job_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_material_job_updated_at on public.material_job;
create trigger trg_material_job_updated_at
before update on public.material_job
for each row
execute function public.set_material_job_updated_at();
