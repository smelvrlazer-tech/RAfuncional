import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  it('aluno: vê só os tópicos de aluno, sem abas', () => {
    perfil = { papel: 'aluno' }
    renderizar()
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Início/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Agenda/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Chamada/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao Perfil' })).toHaveAttribute('href', '/perfil')
  })

  it('treinador: começa na aba do treinador e pode trocar para a do aluno', async () => {
    perfil = { papel: 'treinador' }
    renderizar()
    expect(screen.getByRole('tab', { name: /Sou treinador/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: /Chamada/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Agenda/ })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: /Sou aluno/ }))
    expect(screen.getByRole('button', { name: /Agenda/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Chamada/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao Perfil' })).toHaveAttribute('href', '/treinador/perfil')
  })

  it('expande um tópico e mostra o passo a passo', async () => {
    perfil = { papel: 'aluno' }
    renderizar()
    const botao = screen.getByRole('button', { name: /Agenda/ })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('heading', { name: 'Como utilizar' })).toBeInTheDocument()
  })
})
