-- ===============================================================================
-- AUTO MATERIALIZE PROFESSOR LIMITS
-- ===============================================================================
-- Garante que professores tenham limite mensal criado automaticamente quando:
-- - o usuário é criado como professor
-- - disciplinas autorizadas são inseridas/alteradas/removidas
-- - a base existente é sincronizada após o deploy
-- ===============================================================================

create or replace function public.get_latest_credit_config()
returns table (
  global_quantity integer,
  type_quantities jsonb
)
language sql
stable
as $$
  select
    coalesce((a.detalhes ->> 'limit')::integer, 0) as global_quantity,
    a.detalhes -> 'quantities' as type_quantities
  from public.auditoria_acao a
  where a.acao = 'SET_GLOBAL_LIMIT'
  order by a.data_hora desc
  limit 1;
$$;

create or replace function public.ensure_professor_monthly_limits(p_professor_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  config record;
  discipline_count integer := 0;
  total_credits integer := 0;
  type_quantities jsonb;
  has_custom_type_quantities boolean := false;
  monthly_id uuid;
  credits_per_type integer := 0;
  unit_quantity integer := 0;
  plan_quantity integer := 0;
  activity_quantity integer := 0;
  slide_quantity integer := 0;
begin
  if p_professor_id is null then
    return;
  end if;

  select count(*)::integer
    into discipline_count
  from public.professor_disciplina_autorizada
  where professor_id = p_professor_id;

  select *
    into config
  from public.get_latest_credit_config();

  if not found then
    return;
  end if;

  if config.global_quantity is null then
    return;
  end if;

  total_credits := coalesce(config.global_quantity, 0) * discipline_count;
  type_quantities := config.type_quantities;

  if type_quantities is not null and jsonb_typeof(type_quantities) = 'object' then
    unit_quantity := coalesce((type_quantities ->> 'unidade')::integer, 0);
    plan_quantity := coalesce((type_quantities ->> 'plano')::integer, 0);
    activity_quantity := coalesce((type_quantities ->> 'atividade')::integer, 0);
    slide_quantity := coalesce((type_quantities ->> 'slide')::integer, 0);

    has_custom_type_quantities := unit_quantity > 0
      or plan_quantity > 0
      or activity_quantity > 0
      or slide_quantity > 0;
  end if;

  if has_custom_type_quantities then
    unit_quantity := unit_quantity * discipline_count;
    plan_quantity := plan_quantity * discipline_count;
    activity_quantity := activity_quantity * discipline_count;
    slide_quantity := slide_quantity * discipline_count;
  else
    credits_per_type := total_credits / 4;
    unit_quantity := credits_per_type;
    plan_quantity := credits_per_type;
    activity_quantity := credits_per_type;
    slide_quantity := credits_per_type;
  end if;

  insert into public.limite_mensal (
    professor_id,
    ano_mes,
    limite_total,
    atualizado_em
  ) values (
    p_professor_id,
    date_trunc('month', now())::date,
    total_credits,
    now()
  )
  on conflict (professor_id, ano_mes)
  do update set
    limite_total = excluded.limite_total,
    atualizado_em = excluded.atualizado_em
  returning id into monthly_id;

  insert into public.limite_mensal_tipo (
    limite_mensal_id,
    tipo,
    limite_qtd
  ) values
    (monthly_id, 'unidade_ia', unit_quantity),
    (monthly_id, 'plano', plan_quantity),
    (monthly_id, 'atividade', activity_quantity),
    (monthly_id, 'slide', slide_quantity)
  on conflict (limite_mensal_id, tipo)
  do update set
    limite_qtd = excluded.limite_qtd;
end;
$$;

create or replace function public.trg_refresh_professor_monthly_limits_from_usuario()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.tipo_perfil = 'professor' and coalesce(new.ativo, true) = true then
    perform public.ensure_professor_monthly_limits(new.id);
  end if;
  return new;
end;
$$;

create or replace function public.trg_refresh_professor_monthly_limits_from_disciplina_autorizada()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  professor_uuid uuid;
begin
  professor_uuid := coalesce(new.professor_id, old.professor_id);
  perform public.ensure_professor_monthly_limits(professor_uuid);
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_refresh_professor_monthly_limits_from_usuario on public.usuario;
create trigger trg_refresh_professor_monthly_limits_from_usuario
after insert or update of tipo_perfil, ativo on public.usuario
for each row
execute function public.trg_refresh_professor_monthly_limits_from_usuario();

drop trigger if exists trg_refresh_professor_monthly_limits_from_disciplina_autorizada on public.professor_disciplina_autorizada;
create trigger trg_refresh_professor_monthly_limits_from_disciplina_autorizada
after insert or update or delete on public.professor_disciplina_autorizada
for each row
execute function public.trg_refresh_professor_monthly_limits_from_disciplina_autorizada();

-- Backfill dos professores já existentes.
do $$
declare
  professor_row record;
begin
  for professor_row in
    select id
    from public.usuario
    where tipo_perfil = 'professor'
      and coalesce(ativo, true) = true
  loop
    perform public.ensure_professor_monthly_limits(professor_row.id);
  end loop;
end $$;
