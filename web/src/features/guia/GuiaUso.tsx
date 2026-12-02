import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Icone } from '../../components/Icone'

type Topico = { titulo: string; texto: string }

const TOPICOS_ALUNO: Topico[] = [
  {
    titulo: 'Início',
    texto:
      'Mostra a sua próxima aula, os números do mês (quantas aulas você já fez e quantas reservou), ' +
      'o treino do dia (quando o seu treinador publica um) e avisos que o treinador enviar.',
  },
  {
    titulo: 'Agenda',
    texto:
      'Mostra as aulas dos próximos dias. Toque numa aula para reservar a sua vaga. Se a turma estiver ' +
      'lotada, você pode entrar na lista de espera: se alguém desistir, a sua vaga é confirmada automaticamente. ' +
      'Já reservou? O mesmo lugar permite cancelar, respeitando o prazo mínimo antes do início da aula.',
  },
  {
    titulo: 'Minhas aulas',
    texto:
      'Reúne as suas aulas em três listas: Próximas (o que está reservado), Lista de espera (turmas lotadas ' +
      'em que você aguarda uma vaga) e Histórico (aulas que já aconteceram, com presença ou falta). Também ' +
      'mostra a sua frequência: quantas aulas você compareceu em relação às reservadas.',
  },
  {
    titulo: 'Perfil',
    texto:
      'Edite seu nome e telefone, troque a foto, mude a aparência do app (claro/escuro) e troque a sua senha. ' +
      'Dá também para instalar o app na tela inicial do celular e ativar avisos (notificações push), quando o ' +
      'navegador permitir.',
  },
]

const TOPICOS_TREINADOR: Topico[] = [
  {
    titulo: 'Hoje',
    texto:
      'É o painel do seu dia: as turmas de hoje com vagas e confirmados, o treino do dia, avisos para enviar ' +
      'aos alunos, atalhos rápidos e alunos que precisam de atenção (muitas faltas ou muito tempo sem aparecer). ' +
      'Também mostra a frequência do estúdio nas últimas semanas e um resumo da semana atual.',
  },
  {
    titulo: 'Chamada',
    texto:
      'Para cada aula do dia, marque presença ou falta de cada aluno reservado. Também é aqui que você cancela ' +
      'uma aula, se precisar.',
  },
  {
    titulo: 'Turmas',
    texto: 'Crie e edite as turmas recorrentes do estúdio: dia da semana, horário e número de vagas.',
  },
  {
    titulo: 'Treinos',
    texto: 'Registre e publique o treino do dia, para que ele apareça no Início de todos os alunos.',
  },
  {
    titulo: 'Alunos',
    texto:
      'Convide novos alunos, monte o plano semanal de cada um, ative ou desative uma conta e, se precisar, ' +
      'redefina a senha de um aluno. Também dá para ver o relatório mensal de frequência de cada um.',
  },
  {
    titulo: 'Perfil',
    texto:
      'Além dos seus próprios dados, aqui o treinador também ajusta a aparência (claro/escuro) para todo o estúdio.',
  },
]

export function GuiaUso() {
  const { perfil } = useAuth()
  const ehTreinador = perfil?.papel === 'treinador'
  const voltar = ehTreinador ? '/treinador/perfil' : '/perfil'

  return (
    <div className="tela">
      <header className="titulo-aba">
        <h1 className="titulo-aba__titulo">Guia de uso</h1>
      </header>

      <p className="desempenho__apoio">
        Um resumo rápido de cada parte do RA Funcional e para que ela serve.
      </p>

      <section className="cartao" aria-labelledby="guia-aluno-titulo">
        <h2 className="cartao__titulo" id="guia-aluno-titulo">Para alunos</h2>
        {TOPICOS_ALUNO.map((t) => (
          <details className="cartao guia-uso__item" key={t.titulo}>
            <summary>
              <Icone nome="livro" tamanho={16} /> {t.titulo}
            </summary>
            <p>{t.texto}</p>
          </details>
        ))}
      </section>

      {ehTreinador && (
        <section className="cartao" aria-labelledby="guia-treinador-titulo">
          <h2 className="cartao__titulo" id="guia-treinador-titulo">Para o treinador</h2>
          {TOPICOS_TREINADOR.map((t) => (
            <details className="cartao guia-uso__item" key={t.titulo}>
              <summary>
                <Icone nome="livro" tamanho={16} /> {t.titulo}
              </summary>
              <p>{t.texto}</p>
            </details>
          ))}
        </section>
      )}

      <Link to={voltar} className="inicio__link">Voltar ao Perfil</Link>
    </div>
  )
}
