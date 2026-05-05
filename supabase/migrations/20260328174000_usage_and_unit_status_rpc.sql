-- RPC helpers to reduce frontend DB IO by returning aggregated data.

-- More selective index for monthly usage counts by material type.
create index if not exists idx_evento_prof_status_tipo_data
  on public.geracao_ia_evento (professor_id, status, tipo_material, data_hora);

-- Returns latest aggregated unit status considering plano/atividade/slide.
create or replace function public.get_unit_statuses(unit_ids uuid[])
returns table (
  unidade_id uuid,
  status text
)
language sql
stable
as $$
  with units as (
    select unnest(unit_ids) as id
  ), latest as (
    select
      u.id as unidade_id,
      coalesce(
        (
          select p.status::text
          from public.plano_aula p
          where p.unidade_id = u.id
          order by p.data_geracao desc nulls last
          limit 1
        ),
        'pendente'
      ) as plano_status,
      coalesce(
        (
          select a.status::text
          from public.atividade_avaliativa a
          where a.unidade_id = u.id
          order by a.data_geracao desc nulls last
          limit 1
        ),
        'pendente'
      ) as atividade_status,
      coalesce(
        (
          select s.status::text
          from public.slide s
          where s.unidade_id = u.id
          order by s.data_geracao desc nulls last
          limit 1
        ),
        'pendente'
      ) as slide_status
    from units u
  )
  select
    unidade_id,
    case
      when plano_status = 'concluida' and atividade_status = 'concluida' and slide_status = 'concluida' then 'concluida'
      when plano_status = 'concluida' or atividade_status = 'concluida' or slide_status = 'concluida' then 'andamento'
      else 'pendente'
    end as status
  from latest;
$$;
