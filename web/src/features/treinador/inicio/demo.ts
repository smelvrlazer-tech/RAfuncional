import type { AulaTreinador } from '../painel/api'
import type { LinhaRelatorio } from '../alunos/api'
import type { ColegaConfirmado } from '../../../lib/inicio'
import type { SemanaEstudio, DiaEstudio, AlunoEmAtencao } from './api'

/**
 * Só pra visualizar a tela preenchida (pedido do Pedro: "ver como vão ficar os gráficos e
 * dash"). Liga com `?demo=1` na URL; nunca ativa sozinho, nunca grava nada, nunca aparece
 * pro Rafael de verdade. Os números são inventados só aqui, nunca viram dado real.
 */
export const DEMO_ATIVO = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1'

const NOMES = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Davi Reis', 'Elisa Prado', 'Felipe Nunes', 'Giulia Rocha']

function aula(hoje: string, hora: string, nome: string, vagas: number, confirmados: number, naEspera = 0): AulaTreinador {
  return {
    id: `demo-${hora}`,
    turma_nome: nome,
    inicia_em: `${hoje}T${hora}:00-03:00`,
    duracao_min: 50,
    vagas,
    cancelada: false,
    observacao: null,
    confirmados,
    na_espera: naEspera,
    bloqueada: false,
    treino_titulo: 'Força total',
  }
}

export function aulasDoDiaDemo(hoje: string): AulaTreinador[] {
  return [
    aula(hoje, '06:00', 'Funcional Manhã', 12, 10),
    aula(hoje, '07:00', 'Funcional Cedo', 8, 7),
    aula(hoje, '18:30', 'Funcional Noite', 10, 9, 2),
  ]
}

export function semanaDemo(hoje: string): AulaTreinador[] {
  const dias = ['06:00', '07:00', '18:30']
  const vals = [10, 8, 9, 11, 7, 6]
  const semana: AulaTreinador[] = []
  for (let i = 0; i < 6; i++) {
    const data = hoje // mesmo dia só pra ocupar a mesma semana no demo
    dias.forEach((h, j) => semana.push(aula(data, h, `Turma ${i}-${j}`, 12, Math.max(0, (vals[i] ?? 0) - j))))
  }
  return semana
}

export function relatorioMensalDemo(): LinhaRelatorio[] {
  return [
    { aluno_id: 'd1', nome: 'Ana Souza', plano_aulas_semana: 4, reservas: 16, compareceu: 15, faltas: 1, sem_marcacao: 0, no_show: 0 },
    { aluno_id: 'd2', nome: 'Bruno Lima', plano_aulas_semana: 3, reservas: 12, compareceu: 9, faltas: 2, sem_marcacao: 1, no_show: 1 },
    { aluno_id: 'd3', nome: 'Carla Dias', plano_aulas_semana: 5, reservas: 20, compareceu: 19, faltas: 1, sem_marcacao: 0, no_show: 0 },
  ]
}

export function estudioSemanalDemo(): SemanaEstudio[] {
  const base = Date.parse('2026-10-19')
  const pontos = [62, 58, 70, 65, 74, 69, 80, 76]
  return pontos.map((p, i) => ({
    semana_inicio: new Date(base + i * 7 * 86400000).toISOString().slice(0, 10),
    aulas: 18,
    vagas: 180,
    confirmados: Math.round((p / 100) * 180),
    compareceu: Math.round((p / 100) * 180 * 0.9),
  }))
}

/** Uma ocupação "ondulada" plausível por dia, pro filtro de 1 semana/1 mês ter sempre `dias` pontos. */
export function estudioDiarioDemo(dias: number): DiaEstudio[] {
  const hoje = Date.parse('2026-12-09')
  return Array.from({ length: dias }, (_, i) => {
    const d = new Date(hoje - (dias - 1 - i) * 86400000)
    const diaSemana = d.getUTCDay()
    // Fins de semana com menos aulas/ocupação, igual um estúdio de verdade.
    const vagas = diaSemana === 0 ? 0 : diaSemana === 6 ? 20 : 60
    const p = diaSemana === 6 ? 55 : 60 + Math.round(15 * Math.sin(i / 2))
    return {
      dia: d.toISOString().slice(0, 10),
      aulas: vagas > 0 ? Math.round(vagas / 20) : 0,
      vagas,
      confirmados: Math.round((p / 100) * vagas),
      compareceu: Math.round((p / 100) * vagas * 0.9),
    }
  })
}

export function alunosAtencaoDemo(): AlunoEmAtencao[] {
  return [
    { aluno_id: 'd2', nome: 'Bruno Lima', faltas_30d: 3, dias_sem_aula: 20, motivo: 'faltas_e_afastado' },
    { aluno_id: 'd4', nome: 'Davi Reis', faltas_30d: 2, dias_sem_aula: null, motivo: 'faltas' },
  ]
}

export function confirmadosPorAulaDemo(aulas: AulaTreinador[]): Record<string, ColegaConfirmado[]> {
  const mapa: Record<string, ColegaConfirmado[]> = {}
  aulas.forEach((a, i) => {
    mapa[a.id] = NOMES.slice(0, a.confirmados > 5 ? 5 : a.confirmados).map((nome, j) => ({
      aluno_id: `demo-${i}-${j}`, nome, foto_url: null,
    }))
  })
  return mapa
}
