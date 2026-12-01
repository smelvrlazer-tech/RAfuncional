import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AcoesRapidas } from './AcoesRapidas'

describe('AcoesRapidas', () => {
  it('lista as quatro acoes com os destinos certos', () => {
    render(<MemoryRouter><AcoesRapidas temTreinoHoje={false} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Nova turma/ })).toHaveAttribute('href', '/treinador/turmas')
    expect(screen.getByRole('link', { name: /Cadastrar treino/ })).toHaveAttribute('href', '/treinador/treinos')
    expect(screen.getByRole('link', { name: /Chamada/ })).toHaveAttribute('href', '/treinador/chamada')
    expect(screen.getByRole('link', { name: /Ver alunos/ })).toHaveAttribute('href', '/treinador/alunos')
  })

  it('quando ja tem treino hoje, o rotulo muda para editar', () => {
    render(<MemoryRouter><AcoesRapidas temTreinoHoje={true} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Editar treino/ })).toHaveAttribute('href', '/treinador/treinos')
  })
})
