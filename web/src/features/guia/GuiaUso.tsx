import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Icone } from '../../components/Icone'
import { Miniatura } from './Miniatura'
import { TOPICOS_ALUNO, TOPICOS_TREINADOR, type Topico } from './topicos'

type Papel = 'aluno' | 'treinador'

function TopicoCard({ topico, cor }: { topico: Topico; cor: 'cyan' | 'lime' }) {
  const [aberto, setAberto] = useState(false)
  const tituloId = `guia-topico-${cor}-${topico.numero}`
  return (
    <li className="topico-guia">
      <button type="button" className="topico-guia__cabeca" aria-expanded={aberto} aria-controls={tituloId} onClick={() => setAberto((a) => !a)}>
        <span className={`topico-guia__numero topico-guia__numero--${cor}`}>{topico.numero}</span>
        <Icone nome={topico.icone} tamanho={22} className="topico-guia__icone" />
        <span className="topico-guia__textos">
          <span className="topico-guia__titulo">{topico.titulo}</span>
          <span className="topico-guia__resumo">{topico.resumo}</span>
        </span>
        <span className="topico-guia__ver">{aberto ? 'Fechar' : 'Ver passo a passo'}</span>
      </button>
      {aberto && (
        <div className="topico-guia__corpo" id={tituloId}>
          <Miniatura tipo={topico.miniatura} cor={cor} />
          <div className="topico-guia__secao">
            <h3>O que é</h3>
            <p>{topico.oQueE}</p>
          </div>
          <div className="topico-guia__secao">
            <h3>Para que serve</h3>
            <p>{topico.paraQueServe}</p>
          </div>
          <div className="topico-guia__secao">
            <h3>Como utilizar</h3>
            <ol>
              {topico.comoUtilizar.map((passo, i) => <li key={i}>{passo}</li>)}
            </ol>
          </div>
          <p className="topico-guia__dica">
            <Icone nome="info" tamanho={16} /> {topico.dica}
          </p>
        </div>
      )}
    </li>
  )
}

function Abas({ ativa, onMudar }: { ativa: Papel; onMudar: (p: Papel) => void }) {
  return (
    <div className="guia-abas" role="tablist">
      <button type="button" role="tab" aria-selected={ativa === 'aluno'}
        className={`guia-abas__item guia-abas__item--cyan ${ativa === 'aluno' ? 'guia-abas__item--ativa' : ''}`}
        onClick={() => onMudar('aluno')}>
        <Icone nome="pessoa" tamanho={20} />
        <span>
          <strong>Sou aluno</strong>
          <small>Reservar, acompanhar e usar o app no dia a dia</small>
        </span>
      </button>
      <button type="button" role="tab" aria-selected={ativa === 'treinador'}
        className={`guia-abas__item guia-abas__item--lime ${ativa === 'treinador' ? 'guia-abas__item--ativa' : ''}`}
        onClick={() => onMudar('treinador')}>
        <Icone nome="pessoas" tamanho={20} />
        <span>
          <strong>Sou treinador</strong>
          <small>Turmas, treinos, alunos e o dia a dia do estúdio</small>
        </span>
      </button>
    </div>
  )
}

export function GuiaUso() {
  const { perfil } = useAuth()
  const ehTreinador = perfil?.papel === 'treinador'
  const [aba, setAba] = useState<Papel>(ehTreinador ? 'treinador' : 'aluno')
  const voltar = ehTreinador ? '/treinador/perfil' : '/perfil'
  const topicos = aba === 'treinador' ? TOPICOS_TREINADOR : TOPICOS_ALUNO
  const cor: 'cyan' | 'lime' = aba === 'treinador' ? 'lime' : 'cyan'

  return (
    <div className="tela tela-guia">
      <header className="guia-cabecalho">
        <p className="guia-cabecalho__etiqueta"><Icone nome="livro" tamanho={16} /> Central de aprendizagem</p>
        <h1 className="guia-cabecalho__titulo">Aprenda a usar o RA Funcional</h1>
        <p className="guia-cabecalho__subtitulo">
          Encontre orientações práticas para aproveitar todos os recursos disponíveis no aplicativo.
        </p>
      </header>

      {ehTreinador && <Abas ativa={aba} onMudar={setAba} />}

      <ul className="guia-grade">
        {topicos.map((t) => <TopicoCard key={t.titulo} topico={t} cor={cor} />)}
      </ul>

      <Link to={voltar} className="guia-voltar">
        <Icone nome="voltar" tamanho={16} /> Voltar ao Perfil
      </Link>
    </div>
  )
}
