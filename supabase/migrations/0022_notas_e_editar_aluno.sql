-- Perfil do aluno (lado do treinador): o treinador já pode editar nome/telefone do aluno pela
-- API de tabela (grant de coluna + RLS em 0008_rls.sql: perfis_edicao permite "id = auth.uid()
-- OU eh_treinador()"), então isso não precisa de migration nova.
--
-- O que falta é um lugar para o treinador guardar uma observação interna sobre o aluno (ex.:
-- "tem lesão no joelho", "combinado de pagar até dia 10") que o PRÓPRIO ALUNO NÃO deve ver —
-- por isso não pode ser uma coluna em "perfis" (o aluno lê a própria linha inteira pela mesma
-- política perfis_leitura). Fica numa tabela separada, com RLS que só deixa o treinador ver.

create table notas_treinador (
  aluno_id uuid primary key references perfis(id) on delete cascade,
  nota text not null,
  atualizado_em timestamptz not null default now()
);

alter table notas_treinador enable row level security;

revoke all on notas_treinador from public, anon;
grant select, insert, update, delete on notas_treinador to authenticated;

create policy notas_treinador_treinador on notas_treinador
  for all to authenticated
  using ((select eh_treinador()))
  with check ((select eh_treinador()));

-- Salva (ou remove, se vier vazia) a observação. SECURITY DEFINER só para validar o papel do
-- aluno antes de gravar; a permissão de quem pode chamar já vem da RLS acima.
create or replace function treinador_salvar_nota(p_aluno_id uuid, p_nota text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_papel papel_usuario;
  v_nota text := btrim(coalesce(p_nota, ''));
begin
  if not eh_treinador() then
    raise exception 'acesso_negado' using errcode = '42501';
  end if;

  select papel into v_papel from perfis where id = p_aluno_id;
  if not found or v_papel <> 'aluno' then
    raise exception 'apenas_alunos' using errcode = 'P0001';
  end if;

  if v_nota = '' then
    delete from notas_treinador where aluno_id = p_aluno_id;
  else
    insert into notas_treinador (aluno_id, nota, atualizado_em)
    values (p_aluno_id, v_nota, now())
    on conflict (aluno_id) do update set nota = excluded.nota, atualizado_em = now();
  end if;
end $$;

revoke all on function treinador_salvar_nota(uuid, text) from public, anon;
grant execute on function treinador_salvar_nota(uuid, text) to authenticated;
