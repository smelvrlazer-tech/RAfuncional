import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ShellTreinador } from './ShellTreinador'

vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({
    perfil: { nome: 'Rafael Alvarenga' },
    sair: vi.fn(),
  }),
}))

vi.mock('../../lib/precarga', () => ({ precarregarCapas: vi.fn() }))

function montar(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/treinador" element={<ShellTreinador />}>
          <Route index element={<p>Início do treinador</p>} />
          <Route path="chamada" element={<p>Chamada de outros dias</p>} />
          <Route path="sessao/:id" element={<p>Detalhe da aula</p>} />
          <Route path="turmas" element={<p>Turmas</p>} />
          <Route path="treinos" element={<p>Treinos</p>} />
          <Route path="alunos" element={<p>Alunos</p>} />
          <Route path="perfil" element={<p>Perfil</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ShellTreinador', () => {
  it('mantém os seis destinos principais do treinador', () => {
    montar('/treinador')
    const nav = screen.getByRole('navigation', { name: 'Navegação principal do treinador' })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('href', '/treinador')
    expect(screen.getByRole('link', { name: 'Chamada' })).toHaveAttribute('href', '/treinador/chamada')
    expect(screen.getByRole('link', { name: 'Turmas' })).toHaveAttribute('href', '/treinador/turmas')
    expect(screen.getByRole('link', { name: 'Treinos' })).toHaveAttribute('href', '/treinador/treinos')
    expect(screen.getByRole('link', { name: 'Alunos' })).toHaveAttribute('href', '/treinador/alunos')
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '/treinador/perfil')
  })

  it('marca a rota principal correspondente como atual', () => {
    montar('/treinador/turmas')
    expect(screen.getByRole('link', { name: 'Turmas' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current')
  })

  it('marca Chamada como destino ativo ao abrir a chamada de outros dias', () => {
    montar('/treinador/chamada')
    expect(screen.getByRole('link', { name: 'Chamada' })).toHaveClass('active')
    expect(screen.getByRole('link', { name: 'Chamada' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current')
  })

  it('mantém Chamada ativa ao abrir o detalhe de uma sessão', () => {
    montar('/treinador/sessao/abc')
    expect(screen.getByRole('link', { name: 'Chamada' })).toHaveClass('active')
    expect(screen.getByRole('link', { name: 'Chamada' })).toHaveAttribute('aria-current', 'page')
  })
})
