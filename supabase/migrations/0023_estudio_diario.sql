-- Ocupação do estúdio por DIA (não por semana): pros filtros curtos do gráfico "Frequência do
-- estúdio" (1 semana, 1 mês) terem um ponto exatamente em cima de cada dia, em vez de só 1-4
-- pontos semanais. O filtro de 3 meses continua usando treinador_estudio_semanal (0020): com
-- ~90 pontos diários a linha ficaria ilegível, então ali o ponto por semana já é o certo.
-- Mesmas regras de presença de 0013/0014/0020: só aula encerrada e não cancelada; sem marcação
-- conta como falta (no-show), mas aqui a gente só soma vagas/confirmados/compareceu.

create or replace function treinador_estudio_diario(p_dias int default 7)
returns table (dia date, aulas int, vagas int, confirmados int, compareceu int)
language plpgsql stable security definer set search_path = public as $$
declare
  v_fuso text := config_texto('fuso');
  v_hoje date := (now() at time zone v_fuso)::date;
  v_n    int  := least(greatest(coalesce(p_dias, 7), 1), 95);
begin
  if not eh_treinador() then
    raise exception 'acesso_negado' using errcode = '42501';
  end if;
  return query
  select g.dia,
         (count(x.id))::int,
         coalesce(sum(x.vagas), 0)::int,
         coalesce(sum(x.conf), 0)::int,
         coalesce(sum(x.comp), 0)::int
    from (select (v_hoje - (v_n - 1 - i)) as dia from generate_series(0, v_n - 1) as i) g
    left join lateral (
      select s.id, s.vagas::int as vagas,
             (select count(*) from checkins ck where ck.sessao_id = s.id and ck.status = 'confirmado') as conf,
             (select count(*) from checkins ck where ck.sessao_id = s.id and ck.status = 'confirmado' and ck.presenca = 'compareceu') as comp
        from sessoes s
        join turmas t on t.id = s.turma_id
       where not s.cancelada
         and (s.inicia_em at time zone v_fuso)::date = g.dia
         and s.inicia_em + make_interval(mins => t.duracao_min) <= now()
    ) x on true
   group by g.dia
   order by g.dia;
end $$;

revoke all on function treinador_estudio_diario(int) from public, anon;
grant execute on function treinador_estudio_diario(int) to authenticated;
