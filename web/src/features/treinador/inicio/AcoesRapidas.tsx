import { Link } from 'react-router-dom'
import { Icone, type NomeIcone } from '../../../components/Icone'

const ACOES: { para: string; rotulo: string; icone: NomeIcone }[] = [
  { para: '/treinador/turmas', rotulo: 'Nova turma', icone: 'mais' },
  { para: '/treinador/treinos', rotulo: 'Cadastrar treino', icone: 'prancheta' },
  { para: '/treinador/chamada', rotulo: 'Chamada', icone: 'check' },
  { para: '/treinador/alunos', rotulo: 'Ver alunos', icone: 'pessoas' },
]

/** Fileira de atalhos para as ações mais comuns do dia a dia do treinador. */
export function AcoesRapidas({ temTreinoHoje }: { temTreinoHoje: boolean }) {
  return (
    <nav className="acoes-rapidas" aria-label="Ações rápidas">
      {ACOES.map((a) => (
        <Link key={a.para} to={a.para} className="acoes-rapidas__item">
          <Icone nome={a.icone} tamanho={20} />
          <span>{a.rotulo === 'Cadastrar treino' && temTreinoHoje ? 'Editar treino' : a.rotulo}</span>
        </Link>
      ))}
    </nav>
  )
}
