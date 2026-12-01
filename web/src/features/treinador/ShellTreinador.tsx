import { useEffect, useState } from 'react'
import { precarregarCapas } from '../../lib/precarga'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Avatar, Botao } from '../../components/Basicos'
import { Icone, type NomeIcone } from '../../components/Icone'
import { Logo } from '../../components/Logo'

const ITENS: { para: string; rotulo: string; icone: NomeIcone }[] = [
  { para: '/treinador', rotulo: 'Hoje', icone: 'grade' },
  { para: '/treinador/chamada', rotulo: 'Chamada', icone: 'check' },
  { para: '/treinador/turmas', rotulo: 'Turmas', icone: 'calendario' },
  { para: '/treinador/treinos', rotulo: 'Treinos', icone: 'prancheta' },
  { para: '/treinador/alunos', rotulo: 'Alunos', icone: 'pessoas' },
  { para: '/treinador/perfil', rotulo: 'Perfil', icone: 'pessoa' },
]

/** Casca do painel do treinador: barra lateral no computador, navegação inferior no celular. */
export function ShellTreinador() {
  const { perfil, sair } = useAuth()
  const [saindo, setSaindo] = useState(false)
  useEffect(() => { precarregarCapas() }, [])
  const primeiroNome = perfil?.nome.split(/\s+/)[0] ?? ''
  const caminho = useLocation().pathname
  const sessaoAberta = caminho.startsWith('/treinador/sessao/')
  const chamadaAberta = caminho === '/treinador/chamada' || sessaoAberta

  return (
    <div className="painel">
      <header className="lateral sup-escura">
        <div className="lateral__marca">
          <Logo altura={28} />
          <div>
            <p className="lateral__nome">RA Funcional</p>
            <p className="lateral__papel">Treinador{primeiroNome ? ` · ${primeiroNome}` : ''}</p>
          </div>
        </div>
        <nav className="lateral__nav" aria-label="Navegação principal do treinador">
          <ul>
            {ITENS.map((i) => {
              // A chamada e o detalhe da sessão mantêm o destino Chamada ativo.
              const ativo = i.para === '/treinador'
                ? caminho === '/treinador'
                : i.para === '/treinador/chamada'
                  ? chamadaAberta
                  : caminho === i.para
              return (
                <li key={i.para}>
                  <Link to={i.para} className={`lateral__item ${ativo ? 'active' : ''}`}
                    aria-current={ativo ? 'page' : undefined}>
                    <Icone nome={i.icone} tamanho={20} />
                    <span>{i.rotulo}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="lateral__rodape">
          <p className="lateral__motivacao"><Icone nome="relogio" tamanho={16} /> Disciplina gera resultados!</p>
          <Link to="/treinador/perfil" className="lateral__treinador">
            <Avatar nome={perfil?.nome ?? ''} foto={perfil?.foto_url} />
            <span>
              <strong>{perfil?.nome ?? ''}</strong>
              <small>Personal Trainer</small>
            </span>
          </Link>
          <Botao
            variante="texto"
            className="lateral__sair"
            carregando={saindo}
            onClick={() => { setSaindo(true); void sair() }}
          >
            <Icone nome="sair" /> Sair
          </Botao>
        </div>
      </header>
      <main className="painel__conteudo">
        <Outlet />
      </main>
    </div>
  )
}
