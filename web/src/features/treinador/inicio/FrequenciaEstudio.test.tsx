import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { EstadoMock } from '../../../test/supabaseMock'
import { FrequenciaEstudio } from './FrequenciaEstudio'

const h = vi.hoisted(() => ({ estado: null as unknown as EstadoMock }))
vi.mock('../../../lib/supabase', async () => {
  const m = await import('../../../test/supabaseMock')
  h.estado = m.criarEstado()
  return { supabase: m.criarCliente(h.estado) }
})

const DIAS = [
  { dia: '2026-12-08', aulas: 2, vagas: 20, confirmados: 10, compareceu: 9 },
  { dia: '2026-12-09', aulas: 6, vagas: 60, confirmados: 45, compareceu: 40 },
]
const SEMANAS = [
  { semana_inicio: '2026-11-02', aulas: 12, vagas: 120, confirmados: 60, compareceu: 50 },
  { semana_inicio: '2026-11-09', aulas: 6, vagas: 60, confirmados: 45, compareceu: 40 },
]

describe('FrequenciaEstudio', () => {
  beforeEach(() => h.estado.rpc.mockReset())

  it('mostra a ocupação por dia (período padrão) e a lista "Precisa de atenção"', async () => {
    h.estado.rpc.mockImplementation(async (nome) => nome === 'treinador_estudio_diario'
      ? { data: DIAS, error: null }
      : { data: [{ aluno_id: 'a1', nome: 'Bruno Lima', faltas_30d: 3, dias_sem_aula: 20, motivo: 'faltas_e_afastado' }], error: null })
    render(<MemoryRouter><FrequenciaEstudio /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Frequência do estúdio' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Ocupação por dia, em porcentagem' })).toBeInTheDocument()
    expect(screen.getAllByText('09/12: 75% de ocupação, 45 de 60 vagas em 6 aulas (hoje)').length).toBeGreaterThan(0)
    expect(screen.getByText('Bruno Lima')).toBeInTheDocument()
    expect(screen.getByText(/3 faltas em 30 dias · sem aula há 20 dias/)).toBeInTheDocument()
  })

  it('marca faltas_e_afastado como mais grave (vermelho) que faltas ou afastado sozinhos (amarelo)', async () => {
    h.estado.rpc.mockImplementation(async (nome) => nome === 'treinador_estudio_diario'
      ? { data: DIAS, error: null }
      : {
          data: [
            { aluno_id: 'a1', nome: 'Grave', faltas_30d: 3, dias_sem_aula: 20, motivo: 'faltas_e_afastado' },
            { aluno_id: 'a2', nome: 'Leve', faltas_30d: 2, dias_sem_aula: null, motivo: 'faltas' },
          ],
          error: null,
        })
    render(<MemoryRouter><FrequenciaEstudio /></MemoryRouter>)
    await screen.findByText('Grave')
    expect(screen.getByText('Grave').closest('li')).toHaveClass('atencao__item--perigo')
    expect(screen.getByText('Leve').closest('li')).toHaveClass('atencao__item--aviso')
  })

  it('sem ninguém precisando de atenção, mostra o estado "tudo certo" (nunca some)', async () => {
    h.estado.rpc.mockImplementation(async (nome) => nome === 'treinador_estudio_diario'
      ? { data: DIAS, error: null }
      : { data: [], error: null })
    render(<MemoryRouter><FrequenciaEstudio /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Precisa de atenção' })).toBeInTheDocument()
    expect(screen.getByText('Nenhum aluno precisando de atenção agora.')).toBeInTheDocument()
  })

  it('período padrão é "1 mês" (30 dias); trocar pra "3 meses" busca por semana', async () => {
    h.estado.rpc.mockImplementation(async (nome) => nome === 'treinador_estudio_diario'
      ? { data: DIAS, error: null }
      : nome === 'treinador_estudio_semanal'
        ? { data: SEMANAS, error: null }
        : { data: [], error: null })
    render(<MemoryRouter><FrequenciaEstudio /></MemoryRouter>)
    await screen.findByRole('heading', { name: 'Frequência do estúdio' })

    const chamadaInicial = h.estado.rpc.mock.calls.find((c) => c[0] === 'treinador_estudio_diario')
    expect(chamadaInicial?.[1]).toEqual({ p_dias: 30 })

    await userEvent.selectOptions(screen.getByLabelText('Período'), 'trimestre')

    expect(await screen.findByRole('img', { name: 'Ocupação por semana, em porcentagem' })).toBeInTheDocument()
    const chamadaSemanal = h.estado.rpc.mock.calls.filter((c) => c[0] === 'treinador_estudio_semanal')
    expect(chamadaSemanal.at(-1)?.[1]).toEqual({ p_semanas: 12 })
  })

  it('some em silêncio se as consultas ainda não existem no banco', async () => {
    h.estado.rpc.mockResolvedValue({ data: null, error: { message: 'function not found', code: '42883' } })
    const { container } = render(<MemoryRouter><FrequenciaEstudio /></MemoryRouter>)
    await new Promise((r) => setTimeout(r, 20))
    expect(container).toBeEmptyDOMElement()
  })
})
