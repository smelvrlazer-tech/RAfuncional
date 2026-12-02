import { Link } from 'react-router-dom'
import { Icone, type NomeIcone } from '../../../components/Icone'

/** `tom` alterna o destaque do ícone entre as duas cores de apoio da identidade (ciano e
 * verde-limão), só pra dar personalidade própria a cada atalho — não muda o que ele faz. */
const ACOES: { para: string; rotulo: string; icone: NomeIcone; tom: 'ciano' | 'lima' }[] = [
  { para: '/treinador/turmas', rotulo: 'Nova turma', icone: 'mais', tom: 'ciano' },
  { para: '/treinador/treinos', rotulo: 'Cadastrar treino', icone: 'prancheta', tom: 'lima' },
  { para: '/treinador/chamada', rotulo: 'Chamada', icone: 'check', tom: 'ciano' },
  { para: '/treinador/alunos', rotulo: 'Ver alunos', icone: 'pessoas', tom: 'lima' },
]

/** Fileira de atalhos para as ações mais comuns do dia a dia do treinador. */
export function AcoesRapidas({ temTreinoHoje }: { temTreinoHoje: boolean }) {
  return (
    <nav className="acoes-rapidas" aria-label="Ações rápidas">
      {ACOES.map((a) => (
        <Link key={a.para} to={a.para} className="acoes-rapidas__item">
          <span className={`acoes-rapidas__icone acoes-rapidas__icone--${a.tom}`} aria-hidden="true">
            <Icone nome={a.icone} tamanho={22} />
          </span>
          <span className="acoes-rapidas__rotulo">{a.rotulo === 'Cadastrar treino' && temTreinoHoje ? 'Editar treino' : a.rotulo}</span>
        </Link>
      ))}
    </nav>
  )
}
