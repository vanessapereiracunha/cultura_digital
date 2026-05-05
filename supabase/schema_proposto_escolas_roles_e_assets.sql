do $$
begin
  create type public.municipio_asset_tipo_enum as enum ('letterhead', 'logo');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.perfil_enum as enum ('professor', 'gestor', 'ipaags');
exception
  when duplicate_object then null;
end $$;

create table public.municipio (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  uf text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.escola (
  id uuid primary key default gen_random_uuid(),
  municipio_id uuid not null references public.municipio(id) on delete restrict,
  nome text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint uk_escola_municipio_nome unique (municipio_id, nome)
);

create table public.usuario (
  id uuid primary key,
  nome text not null,
  email text not null unique,
  telefone text,
  endereco text,
  tipo_perfil public.perfil_enum not null,
  municipio_id uuid references public.municipio(id) on delete restrict,
  escola_id uuid references public.escola(id) on delete set null,
  ativo boolean not null default true,
  senha_provisoria boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.professor (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table public.gestor (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table public.admin (
  usuario_id uuid primary key references public.usuario(id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table public.municipio_asset (
  id uuid primary key default gen_random_uuid(),
  municipio_id uuid not null references public.municipio(id) on delete cascade,
  tipo public.municipio_asset_tipo_enum not null,
  bucket text not null,
  object_path text not null,
  mime_type text,
  size_bytes integer,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint uk_municipio_asset unique (municipio_id, tipo)
);
