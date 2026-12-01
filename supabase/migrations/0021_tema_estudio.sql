-- Identidade visual (ciano/lima) vira configuração do estúdio: só o treinador troca,
-- e vale para todo mundo (antes cada aparelho guardava sua própria escolha em localStorage).

insert into configuracoes (chave, valor) values ('tema', 'ciano')
  on conflict (chave) do nothing;

create or replace function treinador_definir_tema(p_tema text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not eh_treinador() then
    raise exception 'acesso_negado' using errcode = '42501';
  end if;
  if p_tema not in ('lima', 'ciano') then
    raise exception 'tema_invalido' using errcode = '22023';
  end if;
  update configuracoes set valor = p_tema where chave = 'tema';
end $$;

revoke all on function treinador_definir_tema(text) from public, anon;
grant execute on function treinador_definir_tema(text) to authenticated;

-- info_estudio() passa a incluir o tema atual (lido por aluno e treinador ao entrar).
create or replace function info_estudio()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_t perfis%rowtype;
begin
  if not tem_perfil() then
    raise exception 'acesso_negado' using errcode = '42501';
  end if;
  select * into v_t from perfis where papel = 'treinador' and ativo order by criado_em limit 1;
  return jsonb_build_object(
    'treinador_nome', v_t.nome,
    'treinador_foto_url', v_t.foto_url,
    'tema', config_texto('tema')
  );
end $$;
