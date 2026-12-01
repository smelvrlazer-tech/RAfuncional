import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Aviso, Botao, EsqueletoLista } from '../../components/Basicos'
import { formatarPrazoExtenso, rotuloDiaLongo } from '../../lib/datetime'
import { mensagemErro } from '../../lib/erros'
import { minhasAulas, textoResumoMinhasAulas } from '../../lib/minhasAulas'
import { CartaoSessao } from '../agenda/CartaoSessao'
import { useAgenda, useLimiteBloqueio } from '../agenda/useAgenda'
import { Frequencia } from './Frequencia'
import { Historico } from './Historico'
import { useMeuPainel } from '../../lib/useInicio'
import { chaveDiaSP } from '../../lib/datetime'
import { Desempenho } from './Desempenho'
import { EvolucaoSemanal } from './EvolucaoSemanal'
import { PlanoSemana } from './PlanoSemana'

/** Aba "Minhas aulas": o que a pessoa reservou (confirmado ou fila) e a frequência do mês. */
export function MinhasAulas() {
  const { perfil } = useAuth()
  const { agora, linhas, erro, recarregar } = useAgenda()
  const limiteMin = useLimiteBloqueio()
  const ativo = perfil?.ativo ?? true
  const painel = useMeuPainel()
  const resumo = useMemo(() => minhasAulas(linhas ?? [], agora), [linhas, agora])
  const [aba, setAba] = useState<'proximas' | 'fila' | 'historico'>('proximas')
  const gruposAba = useMemo(
    () => resumo.grupos
      .map((g) => ({ ...g, aulas: g.aulas.filter((s) => s.meu_status === (aba === 'fila' ? 'espera' : 'confirmado')) }))
      .filter((g) => g.aulas.length > 0),
    [resumo, aba],
  )

  return (
    <div className="tela tela--minhas-aulas">
      <header className="titulo-aba">
        <h1 className="titulo-aba__titulo">Minhas aulas</h1>
        {/* Quando não há nada reservado, o cartão vazio abaixo já explica — repetir aqui seria redundante. */}
        {linhas && (resumo.confirmadas > 0 || resumo.naFila > 0) && (
          <p className="titulo-aba__resumo">{textoResumoMinhasAulas(resumo)}</p>
        )}
        {!linhas && <p className="titulo-aba__resumo">Carregando…</p>}
      </header>

      <div className="minhas-aulas__principal">
        <div className="segmentado segmentado--tres" role="group" aria-label="Mostrar">
          <button type="button" className="segmentado__opcao" aria-pressed={aba === 'proximas'} onClick={() => setAba('proximas')}>
            Próximas <span className="segmentado__num">{resumo.confirmadas}</span>
          </button>
          <button type="button" className="segmentado__opcao" aria-pressed={aba === 'fila'} onClick={() => setAba('fila')}>
            Lista de espera <span className="segmentado__num">{resumo.naFila}</span>
          </button>
          <button type="button" className="segmentado__opcao" aria-pressed={aba === 'historico'} onClick={() => setAba('historico')}>Histórico</button>
        </div>

        {aba === 'historico' && <Historico />}

        <div className="minhas-aulas__lista" hidden={aba === 'historico'}>
          {erro != null && (
            <Aviso tom="erro" role="alert" titulo="Não foi possível carregar suas aulas">
              {mensagemErro(erro)}{' '}
              <Botao variante="texto" onClick={() => void recarregar()}>Tentar de novo</Botao>
            </Aviso>
          )}

          {linhas === null && !erro ? (
            <EsqueletoLista texto="Carregando suas aulas…" itens={2} />
          ) : gruposAba.length === 0 && !erro ? (
            <div className="vazio">
              <p className="vazio__titulo">{aba === 'fila' ? 'Você não está em nenhuma lista de espera' : 'Você ainda não reservou nenhuma aula'}</p>
              <p className="vazio__texto">{aba === 'fila' ? 'Quando uma aula estiver lotada, você pode entrar na fila e é chamado automaticamente.' : 'Escolha um horário na agenda e garanta seu lugar.'}</p>
              <Link to="/agenda" className="botao botao--primario">Ver a agenda</Link>
            </div>
          ) : (
            gruposAba.map((grupo) => (
              <section key={grupo.dia} className="dia-agenda" aria-labelledby={`dia-${grupo.dia}`}>
                <div className="dia-agenda__cabeca">
                  <h2 id={`dia-${grupo.dia}`} className="dia-agenda__titulo">{rotuloDiaLongo(grupo.dia)}</h2>
                </div>
                <ol className="lista-sessoes">
                  {grupo.aulas.map((s) => (
                    <li key={s.id}>
                      <CartaoSessao
                        sessao={s}
                        agora={agora}
                        ativo={ativo}
                        limiteMin={limiteMin}
                        onAtualizar={recarregar}
                      />
                    </li>
                  ))}
                </ol>
              </section>
            ))
          )}
        </div>
      </div>

      <div className="minhas-aulas__lateral">
        {painel ? (
          <Desempenho painel={painel} hoje={chaveDiaSP(agora)}>
            <EvolucaoSemanal versao={linhas?.length ?? 0} />
            <PlanoSemana versao={linhas?.length ?? 0} />
          </Desempenho>
        ) : (
          <div className="desempenho desempenho--carregando" aria-hidden="true" />
        )}

        <details className="calendario-detalhe">
          <summary>Calendário de presença do mês</summary>
          <Frequencia agora={agora} />
        </details>
      </div>

      <p className="lembrete">
        <strong>Lembrete:</strong> se não puder ir, cancele com pelo menos {formatarPrazoExtenso(limiteMin)} de antecedência.
        Assim a vaga é liberada para quem está na lista de espera.
      </p>
    </div>
  )
}
