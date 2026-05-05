do $$
begin
  insert into storage.buckets (id, name, public)
  values ('municipality-assets', 'municipality-assets', false)
  on conflict (id) do update set public = excluded.public;
exception
  when undefined_table then null;
end $$;

create table if not exists public.escola (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  municipio_id uuid not null references public.municipio(id) on delete restrict,
  criado_em timestamptz not null default now()
);

create table if not exists public.admin (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  municipio_id uuid references public.municipio(id) on delete set null,
  telefone text,
  endereco text,
  criado_em timestamptz not null default now()
);

create table if not exists public.gestor (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  municipio_id uuid references public.municipio(id) on delete set null,
  telefone text,
  endereco text,
  criado_em timestamptz not null default now()
);

create table if not exists public.professor (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  escola_id uuid references public.escola(id) on delete set null,
  telefone text,
  endereco text,
  criado_em timestamptz not null default now()
);

create table if not exists public.papel_timbrado (
  id uuid primary key default gen_random_uuid(),
  municipio_id uuid not null references public.municipio(id) on delete cascade,
  nome text not null,
  arquivo_url text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

do $$
declare
  col_type text;
begin
  select format_type(a.atttypid, a.atttypmod)
    into col_type
  from pg_attribute a
  join pg_class c on c.oid = a.attrelid
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relname = 'material_job'
    and a.attname = 'professor_id'
    and a.attnum > 0
    and not a.attisdropped;

  if col_type = 'text' then
    execute 'alter table public.material_job alter column professor_id drop not null';
    execute 'update public.material_job set professor_id = null where professor_id is null or professor_id = '''' or professor_id = ''unknown''';
    execute 'alter table public.material_job alter column professor_id type uuid using nullif(professor_id, '''')::uuid';
  end if;
exception
  when undefined_table then null;
end $$;

alter table if exists public.material_job enable row level security;
drop policy if exists "owner_material_job_select" on public.material_job;
drop policy if exists "owner_material_job_insert" on public.material_job;
create policy "owner_material_job_select" on public.material_job
  for select
  using (
    auth.role() = 'authenticated'
    and professor_id = auth.uid()
  );
create policy "owner_material_job_insert" on public.material_job
  for insert
  with check (
    auth.role() = 'authenticated'
    and professor_id = auth.uid()
  );

alter table public.disciplinas drop constraint if exists disciplinas_professor_id_fkey;
alter table public.disciplinas
  add constraint disciplinas_professor_id_fkey
  foreign key (professor_id) references public.professor(usuario_id) on delete cascade;

alter table public.professor_disciplina_autorizada drop constraint if exists professor_disciplina_autorizada_professor_id_fkey;
alter table public.professor_disciplina_autorizada
  add constraint professor_disciplina_autorizada_professor_id_fkey
  foreign key (professor_id) references public.professor(usuario_id) on delete cascade;

alter table public.geracao_ia_evento drop constraint if exists geracao_ia_evento_professor_id_fkey;
alter table public.geracao_ia_evento
  add constraint geracao_ia_evento_professor_id_fkey
  foreign key (professor_id) references public.professor(usuario_id) on delete cascade;

alter table public.material_job drop constraint if exists material_job_professor_id_fkey;
alter table public.material_job
  add constraint material_job_professor_id_fkey
  foreign key (professor_id) references public.professor(usuario_id) on delete cascade;

alter table public.limite_mensal drop constraint if exists limite_mensal_professor_id_fkey;
alter table public.limite_mensal
  add constraint limite_mensal_professor_id_fkey
  foreign key (professor_id) references public.professor(usuario_id) on delete cascade;
