import type { NomeIcone } from '../../components/Icone'
import type { TipoMiniatura } from './Miniatura'

export type Topico = {
  numero: number
  titulo: string
  icone: NomeIcone
  resumo: string
  oQueE: string
  paraQueServe: string
  comoUtilizar: string[]
  dica: string
  miniatura: TipoMiniatura
}

export const TOPICOS_ALUNO: Topico[] = [
  {
    numero: 1,
    titulo: 'Início',
    icone: 'grade',
    resumo: 'Veja sua próxima aula e o resumo do mês assim que abrir o app.',
    oQueE: 'A tela inicial é a primeira coisa que você vê ao entrar no RA Funcional.',
    paraQueServe:
      'Reúne num só lugar a sua próxima aula, quantas aulas você já fez e reservou no mês, o treino do dia (quando o treinador publica) e os avisos que ele enviar.',
    comoUtilizar: [
      'Abra o app: a tela Início já aparece primeiro.',
      'Veja o horário e o nome da próxima aula no topo.',
      'Role para baixo para conferir o treino do dia e os avisos.',
    ],
    dica: 'Se a próxima aula não aparecer, é porque você ainda não reservou — vá até a Agenda.',
    miniatura: 'inicio-aluno',
  },
  {
    numero: 2,
    titulo: 'Agenda',
    icone: 'calendario',
    resumo: 'Veja as próximas aulas e reserve ou entre na lista de espera.',
    oQueE: 'A Agenda mostra as aulas dos próximos dias, organizadas por data e horário.',
    paraQueServe: 'É onde você garante sua vaga numa aula — ou entra na lista de espera se ela estiver lotada.',
    comoUtilizar: [
      'Toque em Agenda, no menu inferior.',
      'Escolha o dia e a aula que você quer fazer.',
      'Toque em Reservar para confirmar sua vaga.',
      'Se a turma estiver lotada, toque em Entrar na lista de espera.',
    ],
    dica: 'Já reservou e não vai poder ir? Cancele com antecedência — assim sua vaga libera pra quem está esperando.',
    miniatura: 'agenda',
  },
  {
    numero: 3,
    titulo: 'Minhas aulas',
    icone: 'prancheta',
    resumo: 'Acompanhe suas reservas, sua lista de espera e seu histórico de presença.',
    oQueE: 'Minhas aulas reúne tudo o que envolve as suas reservas, organizado em três abas.',
    paraQueServe:
      'Ajuda a acompanhar o que está confirmado, o que ainda está na espera e o que já aconteceu — com a sua frequência real.',
    comoUtilizar: [
      'Toque em Minhas aulas, no menu inferior.',
      'Na aba Próximas, veja o que já está reservado.',
      'Na aba Lista de espera, veja as turmas lotadas que você está aguardando.',
      'Na aba Histórico, veja as aulas passadas e se você compareceu ou faltou.',
    ],
    dica: 'O número de frequência mostra quantas aulas você compareceu em relação às reservadas — útil pra acompanhar sua constância.',
    miniatura: 'minhas-aulas',
  },
  {
    numero: 4,
    titulo: 'Perfil',
    icone: 'pessoa',
    resumo: 'Edite seus dados, mude a aparência do app e troque sua senha.',
    oQueE: 'O Perfil é onde ficam os seus dados pessoais e as preferências do app.',
    paraQueServe:
      'Permite manter seu nome e telefone atualizados, trocar a foto, escolher o tema do app, trocar a senha e instalar o app no celular.',
    comoUtilizar: [
      'Toque em Perfil, no menu inferior.',
      'Para editar nome ou telefone, altere o campo e toque em Salvar dados.',
      'Para trocar a foto, toque em Trocar foto (ou Adicionar foto).',
      'Para trocar a senha, abra Segurança: trocar senha.',
    ],
    dica: 'No celular, instale o app pela tela de Perfil para abrir o RA Funcional em tela cheia, como um aplicativo de verdade.',
    miniatura: 'perfil-aluno',
  },
]

export const TOPICOS_TREINADOR: Topico[] = [
  {
    numero: 1,
    titulo: 'Hoje',
    icone: 'grade',
    resumo: 'O painel do seu dia: turmas, treino, avisos e alunos que precisam de atenção.',
    oQueE: 'Hoje é o painel principal do treinador, com uma visão geral do dia.',
    paraQueServe:
      'Reúne as turmas de hoje com vagas e confirmados, o treino do dia, um atalho para enviar avisos, a frequência do estúdio nas últimas semanas e os alunos que precisam de atenção.',
    comoUtilizar: [
      'Abra o app: a tela Hoje já aparece primeiro.',
      'Veja as turmas do dia e quantas vagas ainda restam.',
      'Use Ações rápidas para ir direto a Chamada, Turmas, Treinos ou Alunos.',
      'No campo de aviso, escreva e toque em Enviar para avisar todos os alunos de uma vez.',
    ],
    dica: 'O cartão Precisa de atenção já aponta quem está afastado ou faltando muito — vale a pena checar todo dia.',
    miniatura: 'hoje',
  },
  {
    numero: 2,
    titulo: 'Chamada',
    icone: 'check',
    resumo: 'Marque presença ou falta dos alunos de cada aula.',
    oQueE: 'A Chamada é a tela onde você registra quem compareceu em cada aula do dia.',
    paraQueServe: 'É assim que a presença (ou a falta) de cada aluno fica registrada — a reserva sozinha não confirma presença.',
    comoUtilizar: [
      'Toque em Chamada, no menu.',
      'Escolha a aula do dia que você quer registrar.',
      'Para cada aluno da lista, toque em Compareceu ou Faltou.',
      'Se precisar, toque em Cancelar aula para cancelar a aula inteira.',
    ],
    dica: 'Reserva sem marcação depois da aula conta como falta automaticamente — por isso vale sempre fazer a chamada.',
    miniatura: 'chamada',
  },
  {
    numero: 3,
    titulo: 'Turmas',
    icone: 'calendario',
    resumo: 'Crie e edite as turmas recorrentes do estúdio.',
    oQueE: 'Turmas são os horários fixos do estúdio — dia da semana, horário e número de vagas.',
    paraQueServe: 'É a partir das turmas que a Agenda do aluno é montada automaticamente, toda semana.',
    comoUtilizar: [
      'Toque em Turmas, no menu.',
      'Para criar uma nova, toque em Nova turma.',
      'Escolha o dia da semana, o horário e o número de vagas.',
      'Para alterar uma turma existente, toque nela e edite os dados.',
    ],
    dica: 'Mudar o número de vagas de uma turma não afeta reservas já confirmadas — só as próximas aulas.',
    miniatura: 'turmas',
  },
  {
    numero: 4,
    titulo: 'Treinos',
    icone: 'prancheta',
    resumo: 'Registre e publique o treino do dia para os alunos.',
    oQueE: 'Treinos é onde você escreve o treino do dia.',
    paraQueServe: 'Assim que publicado, o treino aparece automaticamente na tela Início de todos os alunos.',
    comoUtilizar: [
      'Toque em Treinos, no menu.',
      'Escreva o treino do dia no campo de texto.',
      'Toque em Publicar para liberar para os alunos.',
    ],
    dica: 'Você pode editar o treino do dia quantas vezes quiser — a versão mais recente é sempre a que os alunos veem.',
    miniatura: 'treinos',
  },
  {
    numero: 5,
    titulo: 'Alunos',
    icone: 'pessoas',
    resumo: 'Convide, acompanhe e gerencie as contas dos seus alunos.',
    oQueE: 'Alunos reúne a lista de todos os seus alunos e as ferramentas para gerenciar cada conta.',
    paraQueServe:
      'É onde você convida novos alunos, monta o plano semanal de cada um, ativa ou desativa contas, gera uma nova senha e consulta o relatório mensal de frequência.',
    comoUtilizar: [
      'Toque em Alunos, no menu.',
      'Para convidar alguém novo, toque em Convidar aluno.',
      'Toque num aluno da lista para ver ou editar o plano semanal dele.',
      'Use Nova senha se o aluno esquecer a senha, e Ativar/Desativar para controlar o acesso.',
    ],
    dica: 'O relatório mensal mostra as faltas sem marcação (no-show) de cada aluno — bom ponto de partida pra uma conversa.',
    miniatura: 'alunos',
  },
  {
    numero: 6,
    titulo: 'Perfil',
    icone: 'pessoa',
    resumo: 'Seus dados, mais a aparência (cor) usada por todo o estúdio.',
    oQueE: 'Além dos seus próprios dados, aqui o treinador ajusta uma preferência que vale para todo o estúdio.',
    paraQueServe:
      'Permite manter seus dados atualizados, trocar sua senha e escolher a identidade visual (ciano ou verde-lima) que todos os alunos vão ver no app.',
    comoUtilizar: [
      'Toque em Perfil, no menu.',
      'Edite seus dados normalmente, como qualquer usuário.',
      'Em Aparência, escolha a cor de identidade do estúdio.',
    ],
    dica: 'A cor escolhida em Aparência vale para todo mundo — alunos e você — não é uma preferência só sua.',
    miniatura: 'perfil-treinador',
  },
]
