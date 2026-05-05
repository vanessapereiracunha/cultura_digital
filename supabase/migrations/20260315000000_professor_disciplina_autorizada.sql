create table if not exists professor_disciplina_autorizada (
  id uuid primary key default gen_random_uuid(),
  professor_id uuid not null references usuario(id) on delete cascade,
  nome text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint uk_professor_disciplina_autorizada unique (professor_id, nome)
);

comment on table professor_disciplina_autorizada is 'Disciplinas que o professor esta autorizado a cadastrar na plataforma';

create index if not exists idx_professor_disciplina_autorizada_professor
  on professor_disciplina_autorizada(professor_id);

create or replace function set_professor_disciplina_autorizada_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists trg_professor_disciplina_autorizada_updated_at on professor_disciplina_autorizada;

create trigger trg_professor_disciplina_autorizada_updated_at
before update on professor_disciplina_autorizada
for each row
execute function set_professor_disciplina_autorizada_updated_at();

insert into professor_disciplina_autorizada (professor_id, nome)
select distinct d.professor_id, d.nome
from disciplinas d
on conflict (professor_id, nome) do nothing;

alter table professor_disciplina_autorizada enable row level security;

create policy "ipaags_professor_disciplina_autorizada_all" on professor_disciplina_autorizada
  for all
  using (is_ipaags())
  with check (is_ipaags());

create policy "gestor_professor_disciplina_autorizada_select" on professor_disciplina_autorizada
  for select
  using (
    is_gestor() and exists (
      select 1
      from usuario u
      where u.id = professor_disciplina_autorizada.professor_id
        and u.municipio_id = current_municipio_id()
    )
  );

create policy "professor_professor_disciplina_autorizada_select" on professor_disciplina_autorizada
  for select
  using (is_professor() and professor_id = auth.uid());
