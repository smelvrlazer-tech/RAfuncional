import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartaoAparencia } from './CartaoAparencia'
import type { Perfil } from '../../lib/tipos'

const definirTemaEstudio = vi.fn()
let temaAtual: 'ciano' | 'lima' = 'ciano'
const definirTema = vi.fn((t: 'ciano' | 'lima') => { temaAtual = t })
let perfil: Partial<Perfil> | null = null

vi.mock('../../auth/AuthContext', () => ({ useAuth: () => ({ perfil }) }))
vi.mock('../../lib/inicio', () => ({ definirTemaEstudio: (...a: unknown[]) => definirTemaEstudio(...a) }))
vi.mock('../../lib/tema', () => ({
  useTema: () => temaAtual,
  definirTema: (t: 'ciano' | 'lima') => definirTema(t),
}))

describe('CartaoAparencia', () => {
  beforeEach(() => {
    definirTemaEstudio.mockReset().mockResolvedValue(undefined)
    definirTema.mockClear()
    temaAtual = 'ciano'
  })

  it('aluno: não vê o cartão', () => {
    perfil = { papel: 'aluno' }
    const { container } = render(<CartaoAparencia />)
    expect(container).toBeEmptyDOMElement()
  })

  it('treinador: vê as duas opções e troca aplica para o estúdio', async () => {
    perfil = { papel: 'treinador' }
    render(<CartaoAparencia />)
    expect(screen.getByRole('heading', { name: 'Aparência' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /Lima/ }))
    expect(definirTema).toHaveBeenCalledWith('lima')
    expect(definirTemaEstudio).toHaveBeenCalledWith('lima')
  })

  it('treinador: se o servidor recusar, desfaz e mostra o erro', async () => {
    perfil = { papel: 'treinador' }
    definirTemaEstudio.mockRejectedValueOnce(new Error('falhou'))
    render(<CartaoAparencia />)
    await userEvent.click(screen.getByRole('radio', { name: /Lima/ }))
    expect(definirTema).toHaveBeenLastCalledWith('ciano')
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
