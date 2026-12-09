import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { EstadoMock } from '../../test/supabaseMock'
import type { Perfil } from '../../lib/tipos'
import { CartaoDadosDemo } from './CartaoDadosDemo'

let perfil: Partial<Perfil> | null = null
vi.mock('../../auth/AuthContext', () => ({ useAuth: () => ({ perfil }) }))

const h = vi.hoisted(() => ({ estado: null as unknown as EstadoMock }))
vi.mock('../../lib/supabase', async () => {
  const m = await import('../../test/supabaseMock')
  h.estado = m.criarEstado()
  return { supabase: m.criarCliente(h.estado) }
})

describe('CartaoDadosDemo', () => {
  beforeEach(() => h.estado.rpc.mockReset())

  it('aluno: não vê o cartão', () => {
    perfil = { papel: 'aluno' }
    const { container } = render(<CartaoDadosDemo />)
    expect(container).toBeEmptyDOMElement()
  })

  it('treinador: exige digitar APAGAR antes de liberar o botão de confirmar', async () => {
    perfil = { papel: 'treinador' }
    h.estado.rpc.mockResolvedValue({ data: [{ alunos: 6, turmas: 3, treinos: 1 }], error: null })
    render(<CartaoDadosDemo />)
    await userEvent.click(screen.getByRole('button', { name: 'Apagar dados de demonstração' }))
    const confirmar = screen.getByRole('button', { name: 'Apagar definitivamente' })
    expect(confirmar).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Digite APAGAR para confirmar'), 'apagar')
    expect(confirmar).toBeEnabled()
    await userEvent.click(confirmar)
    expect(h.estado.rpc).toHaveBeenCalledWith('treinador_apagar_dados_demo')
    expect(await screen.findByText(/6 aluno\(s\), 3 turma\(s\) e 1 treino\(s\)/)).toBeInTheDocument()
  })

  it('treinador: mostra o erro do servidor sem fechar o diálogo', async () => {
    perfil = { papel: 'treinador' }
    h.estado.rpc.mockResolvedValue({ data: null, error: { message: 'falhou' } })
    render(<CartaoDadosDemo />)
    await userEvent.click(screen.getByRole('button', { name: 'Apagar dados de demonstração' }))
    await userEvent.type(screen.getByLabelText('Digite APAGAR para confirmar'), 'APAGAR')
    await userEvent.click(screen.getByRole('button', { name: 'Apagar definitivamente' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Apagar definitivamente' })).toBeInTheDocument()
  })
})
