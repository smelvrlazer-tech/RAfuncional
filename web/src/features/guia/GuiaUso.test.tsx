import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { GuiaUso } from './GuiaUso'
import type { Perfil } from '../../lib/tipos'

let perfil: Partial<Perfil> | null = null

vi.mock('../../auth/AuthContext', () => ({ useAuth: () => ({ perfil }) }))

function renderizar() {
  return render(
    <MemoryRouter>
      <GuiaUso />
    </MemoryRouter>,
  )
}

describe('GuiaUso', () => {
  it('aluno: vê só a seção de alunos', () => {
    perfil = { papel: 'aluno' }
    renderizar()
    expect(screen.getByRole('heading', { name: 'Para alunos' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Para o treinador' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao Perfil' })).toHaveAttribute('href', '/perfil')
  })

  it('treinador: vê as duas seções', () => {
    perfil = { papel: 'treinador' }
    renderizar()
    expect(screen.getByRole('heading', { name: 'Para alunos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Para o treinador' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao Perfil' })).toHaveAttribute('href', '/treinador/perfil')
  })
})
