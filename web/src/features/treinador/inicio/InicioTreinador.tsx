import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/AuthContext'
import { AnelProgresso } from '../../../components/AnelProgresso'
import { Aviso, Avatar, Botao } from '../../../components/Basicos'
import { CartaoMetrica } from '../../../components/CartaoMetrica'
import { PilhaAvatares } from '../../../components/PilhaAvatares'
import { AcoesRapidas } from './AcoesRapidas'
import { FrequenciaEstudio } from './FrequenciaEstudio'
import { Capa } from '../../../components/Capa'
import { Chip } from '../../../components/Chip'
import { Icone } from '../../../components/Icone'
import { chaveDiaSP, formatarHora, rotuloDiaLongo } from '../../../lib/datetime'
import { mensagemErro } from '../../../lib/erros'
import { estadoAula } from '../../../lib/estadoAula'
import { inicioSemana, diasDaSemana } from '../../../lib/semana'
import { enviarAviso } from '../../../lib/inicio'
import { useAgora, useLimiteBloqueio } from '../../agenda/useAgenda'
import { relatorioMensal } from '../alunos/api'
import { Anuncio, EstadoLista, type Retorno } from '../comum'
import { buscarAulasDoDia } from '../painel/api'
import { useCarga } from '../useCarga'
import { buscarConfirmadosPorAula, buscarSemana, buscarTreinoDoDia, contarAlunosAtivos, contarPresencas } from './api'
import { DEMO_ATIVO, aulasDoDiaDemo, confirmadosPorAulaDemo, relatorioMensalDemo, semanaDemo } from './demo'

async function carregar(hoje: string) {
  if (DEMO_ATIVO()) {
    const aulas = aulasDoDiaDemo(hoje)
    return {
      aulas,
      semana: semanaDemo(hoje),
      presencas: 18,
      treino: { titulo: 'Força total', descricao: null, publicado: true },
      relatorio: relatorioMensalDemo(),
      alunosAtivos: 32,
      confirmadosPorAula: confirmadosPorAulaDemo(aulas),
    }
  }
  const aulas = await buscarAulasDoDia(hoje)
  const ativas = aulas.filter((a) => !a.cancelada)
  const [semana, presencas, treino, relatorio, alunosAtivos, confirmadosPorAula] = await Promise.all([
    buscarSemana(hoje),
    contarPresencas(ativas.map((a) => a.id)),
    buscarTreinoDoDia(hoje).catch(() => null),
    relatorioMensal(Number(hoje.slice(0, 4)), Number(hoje.slice(5, 7))).catch(() => []),
    contarAlunosAtivos().catch(() => null),
    buscarConfirmadosPorAula(ativas.map((a) => a.id)),
  ])
  return { aulas, semana, presencas, treino, relatorio, alunosAtivos, confirmadosPorAula }
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0)

/** Tela inicial do treinador: números do dia, turmas, treino, ocupação da semana e aviso aos alunos. */
export function InicioTreinador() {
  const agora = useAgora()
  const limiteMin = useLimiteBloqueio()
  const { perfil } = useAuth()
  const hoje = chaveDiaSP(agora)
  const { dados, erro, carregando, recarregar } = useCarga(() => carregar(hoje), hoje)
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [retorno, setRetorno] = useState<Retorno>(null)

  const aulas = dados?.aulas ?? []
  const ativas = aulas.filter((a) => !a.cancelada)
  const vagas = ativas.reduce((n, a) => n + a.vagas, 0)
  const confirmados = ativas.reduce((n, a) => n + a.confirmados, 0)
  const fila = ativas.reduce((n, a) => n + a.na_espera, 0)
  const maiorFila = [...ativas].sort((a, b) => b.na_espera - a.na_espera)[0]
  const rel = dados?.relatorio ?? []
  const reservasMes = rel.reduce((n, l) => n + l.reservas, 0)
  const compareceuMes = rel.reduce((n, l) => n + l.compareceu, 0)
  const semMarcacao = rel.reduce((n, l) => n + l.sem_marcacao, 0)

  const dias = useMemo(() => diasDaSemana(inicioSemana(hoje), hoje).filter((d) => d.semanaCurta !== 'DOM'), [hoje])
  const porDia = useMemo(() => {
    const mapa = new Map<string, { conf: number; vagas: number }>()
    for (const a of dados?.semana ?? []) {
      if (a.cancelada) continue
      const k = chaveDiaSP(a.inicia_em)
      const v = mapa.get(k) ?? { conf: 0, vagas: 0 }
      v.conf += a.confirmados
      v.vagas += a.vagas
      mapa.set(k, v)
    }
    return mapa
  }, [dados?.semana])
  const semanaConf = dias.reduce((n, d) => n + (porDia.get(d.chave)?.conf ?? 0), 0)
  const semanaVagas = dias.reduce((n, d) => n + (porDia.get(d.chave)?.vagas ?? 0), 0)
  const diasComAula = dias.filter((d) => (porDia.get(d.chave)?.vagas ?? 0) > 0).length

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const texto = aviso.trim()
    if (!texto) return
    setEnviando(true)
    setRetorno(null)
    try {
      const n = await enviarAviso(texto)
      setRetorno({ tom: 'sucesso', texto: `Aviso enviado para ${n} ${n === 1 ? 'aluno' : 'alunos'}.` })
      setAviso('')
    } catch (err) {
      setRetorno({ tom: 'erro', texto: mensagemErro(err, { treinador: true }) })
    } finally {
      setEnviando(false)
    }
  }

  const primeiroNome = (perfil?.nome ?? '').split(/\s+/)[0] ?? ''

  return (
    <div className="tela-treinador tela-inicio-treinador">
      <Capa como="header" foto="equipe" className="controle inicio-treinador__capa">
        <div className="controle__texto inicio-treinador__ola">
          <Link to="/treinador/perfil" className="inicio__avatar">
            <Avatar nome={perfil?.nome ?? ''} foto={perfil?.foto_url} className="avatar--grande" />
            <span className="sr-only">Meu perfil e foto</span>
          </Link>
          <div>
            <p className="controle__sobre">Aqui está o resumo da sua operação</p>
            <h1 className="controle__titulo">Olá, <span className="controle__destaque">{primeiroNome || 'treinador'}</span></h1>
            <p className="controle__subtitulo">{rotuloDiaLongo(hoje)}</p>
          </div>
        </div>
      </Capa>

      <div className="tela-inicio-treinador__fundo">
      <EstadoLista carregando={carregando} erro={erro} vazio={false} textoCarregando="Carregando o estúdio…"
        tituloErro="Não foi possível carregar a visão geral" tituloVazio="" onTentar={() => void recarregar()}>
        <section className="metricas metricas--cinco" aria-label="Números de hoje">
          <CartaoMetrica icone="pessoas" rotulo="Alunos ativos"
            numero={dados?.alunosAtivos ?? '–'}
            apoio="cadastrados e ativos hoje"
            explicacao="Quantos alunos têm conta ativa no estúdio. Alunos desativados não entram nessa conta." />
          <CartaoMetrica icone="calendario" rotulo="Alunos esperados hoje" tom="azul"
            numero={<>{confirmados}<span> / {vagas} vagas</span></>}
            apoio={`${pct(confirmados, vagas)}% de ocupação · ${ativas.length} ${ativas.length === 1 ? 'aula' : 'aulas'}`}
            progresso={pct(confirmados, vagas)}
            explicacao="Quantas vagas já estão reservadas nas turmas de hoje, em relação ao total de vagas disponíveis no dia." />
          <CartaoMetrica icone="check" rotulo="Presenças marcadas" tom="sucesso"
            numero={<>{dados?.presencas ?? 0}<span> / {confirmados} confirmados</span></>}
            apoio={`${pct(dados?.presencas ?? 0, confirmados)}% validados`}
            progresso={pct(dados?.presencas ?? 0, confirmados)}
            explicacao="Quantas das reservas confirmadas de hoje já tiveram a presença registrada na Chamada." />
          <CartaoMetrica icone="fila" rotulo="Fila de espera" tom={fila > 0 ? 'aviso' : 'ambar-discreto'} destaque={fila > 0}
            numero={<>{fila}<span> {fila === 1 ? 'aluno aguardando' : 'alunos aguardando'}</span></>}
            apoio={fila > 0 && maiorFila ? `${maiorFila.turma_nome} ${formatarHora(maiorFila.inicia_em)} tem a maior fila` : 'Nenhuma fila hoje'}
            explicacao="Quantos alunos estão esperando uma vaga abrir numa turma lotada hoje. Se alguém desistir, a vaga é liberada automaticamente para quem está na fila." />
          <CartaoMetrica icone="relogio" rotulo="Frequência do mês" tom="violeta"
            numero={
              <span className={`anel-frequencia-mes ${reservasMes === 0 ? 'anel-frequencia-mes--vazio' : ''}`}>
                <AnelProgresso percentual={pct(compareceuMes, reservasMes)} rotuloAria={`Frequência de ${pct(compareceuMes, reservasMes)}% no mês`} />
              </span>
            }
            apoio={semMarcacao > 0 ? `${semMarcacao} aulas sem presença marcada` : `${compareceuMes} de ${reservasMes} aulas`}
            explicacao="Quantas aulas os alunos compareceram neste mês, em relação ao total de aulas que eles reservaram." />
        </section>

        <div className="inicio-treinador__grade">
          <section className="cartao cartao--principal" aria-labelledby="titulo-turmas-hoje">
            <div className="cartao__cabeca">
              <h2 className="cartao__titulo" id="titulo-turmas-hoje">Turmas de hoje</h2>
              <Link to="/treinador/turmas" className="inicio__link">Ver agenda →</Link>
            </div>
            {aulas.length === 0 ? (
              <p className="aula__nada">Nenhuma aula hoje.</p>
            ) : (
              <ul className="turmas-hoje">
                {aulas.map((a) => {
                  const estado = estadoAula(a, agora, limiteMin)
                  return (
                    <li key={a.id} className="turmas-hoje__item">
                      <span className="turmas-hoje__hora">{formatarHora(a.inicia_em)}</span>
                      <span className="turmas-hoje__texto">
                        <span className="turmas-hoje__nome">{a.turma_nome}</span>
                        <span className="turmas-hoje__meta">{a.confirmados}/{a.vagas} vagas{a.na_espera > 0 ? ` · ${a.na_espera} na fila` : ''}</span>
                        <span className="turmas-hoje__barra" role="img" aria-label={`${pct(a.confirmados, a.vagas)}% de ocupação`}>
                          <span className="turmas-hoje__barra-preenchida" style={{ width: `${pct(a.confirmados, a.vagas)}%` }} />
                        </span>
                        <PilhaAvatares pessoas={dados?.confirmadosPorAula[a.id] ?? []} />
                      </span>
                      <Chip tom={estado.tom}>{estado.rotulo}</Chip>
                      <Link to={`/treinador/sessao/${a.id}`} className="botao botao--contorno botao--pequeno">
                        {estado.comecou ? 'Chamada' : 'Abrir'}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <div className="inicio-treinador__lado">
            <section className="cartao" aria-labelledby="titulo-treino-dia">
              <h2 className="cartao__titulo" id="titulo-treino-dia">Treino de hoje</h2>
              {dados?.treino ? (
                <>
                  <p className="treino__titulo">{dados.treino.titulo}</p>
                  {!dados.treino.publicado && <Aviso tom="alerta" titulo="Ainda é rascunho">Os alunos não veem este treino até você publicar.</Aviso>}
                </>
              ) : (
                <p className="treino__vazio">
                  <Icone nome="prancheta" tamanho={22} />
                  Nenhum treino cadastrado para hoje.
                </p>
              )}
            </section>

            <section className="cartao" aria-labelledby="titulo-aviso">
              <h2 className="cartao__titulo" id="titulo-aviso">Aviso aos alunos</h2>
              <form className="formulario" onSubmit={enviar}>
                <label className="sr-only" htmlFor="texto-aviso">Mensagem para os alunos</label>
                <textarea id="texto-aviso" className="campo__entrada campo__entrada--aviso" rows={3} maxLength={300} value={aviso}
                  placeholder="Ex.: Amanhã o treino é focado em potência. Cheguem 10 min antes!"
                  onChange={(e) => setAviso(e.target.value)} />
                <Botao type="submit" variante="primario" className="aviso__botao" carregando={enviando} disabled={!aviso.trim()}>
                  <Icone nome="mensagem" tamanho={18} /> Enviar a todos os alunos
                </Botao>
              </form>
              <Anuncio retorno={retorno} />
            </section>
          </div>
        </div>

        <AcoesRapidas temTreinoHoje={!!dados?.treino} />

        <FrequenciaEstudio demo={DEMO_ATIVO()} />

        <section className="cartao resumo-semana" aria-labelledby="titulo-semana">
          <h2 className="cartao__titulo" id="titulo-semana">Resumo da semana</h2>
          <div className="resumo-semana__colunas">
            <div className="resumo-semana__coluna resumo-semana__coluna--anel">
              <AnelProgresso tamanho="grande" percentual={pct(semanaConf, semanaVagas)} rotuloAria={`Ocupação de ${pct(semanaConf, semanaVagas)}% nesta semana`} />
            </div>
            <div className="resumo-semana__coluna">
              <strong className="resumo-semana__numero">{semanaConf}</strong>
              <p className="resumo-semana__texto">vagas preenchidas de {semanaVagas} disponíveis</p>
            </div>
            <div className="resumo-semana__coluna">
              <strong className="resumo-semana__numero">{diasComAula}</strong>
              <p className="resumo-semana__texto">{diasComAula === 1 ? 'dia com aula' : 'dias com aula'} nesta semana</p>
            </div>
          </div>
        </section>
      </EstadoLista>
      </div>
    </div>
  )
}
