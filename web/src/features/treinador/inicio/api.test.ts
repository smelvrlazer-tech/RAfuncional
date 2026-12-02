import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { EstadoMock } from '../../../test/supabaseMock'
import { buscarConfirmadosPorAula } from './api'

const h = vi.hoisted(() => ({ estado: null as unknown as EstadoMock }))
vi.mock('../../../lib/supabase', async () => {
  const m = await import('../../../test/supabaseMock')
  h.estado = m.criarEstado()
  return { supabase: m.criarCliente(h.estado) }
})

describe('buscarConfirmadosPorAula', () => {
  beforeEach(() => h.estado.rpc.mockReset())

  it('busca quem vai em cada aula e devolve um mapa por id da sessão', async () => {
    h.estado.rpc.mockImplementation(async (...a: unknown[]) => {
      const id = (a[1] as { p_sessao_id: string } | undefined)?.p_sessao_id
      return id === 's1'
        ? { data: [{ aluno_id: 'a1', nome: 'Ana', foto_url: null }], error: null }
        : { data: [], error: null }
    })
    const mapa = await buscarConfirmadosPorAula(['s1', 's2'])
    expect(mapa.s1).toEqual([{ aluno_id: 'a1', nome: 'Ana', foto_url: null }])
    expect(mapa.s2).toEqual([])
  })

  it('lista vazia de ids não chama a RPC', async () => {
    const mapa = await buscarConfirmadosPorAula([])
    expect(mapa).toEqual({})
    expect(h.estado.rpc).not.toHaveBeenCalled()
  })

  it('uma aula com erro não derruba as outras (vira lista vazia)', async () => {
    h.estado.rpc.mockImplementation(async (...a: unknown[]) => {
      const id = (a[1] as { p_sessao_id: string } | undefined)?.p_sessao_id
      return id === 's1'
        ? { data: null, error: { message: 'falhou', code: 'x' } }
        : { data: [{ aluno_id: 'a2', nome: 'Bruno', foto_url: null }], error: null }
    })
    const mapa = await buscarConfirmadosPorAula(['s1', 's2'])
    expect(mapa.s1).toEqual([])
    expect(mapa.s2).toEqual([{ aluno_id: 'a2', nome: 'Bruno', foto_url: null }])
  })
})
