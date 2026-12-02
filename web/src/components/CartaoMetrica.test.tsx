import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartaoMetrica } from './CartaoMetrica'

describe('CartaoMetrica', () => {
  it('mostra icone, rotulo, numero e apoio', () => {
    render(<CartaoMetrica icone="pessoas" rotulo="Alunos ativos" numero={24} apoio="+3 este mês" />)
    expect(screen.getByText('Alunos ativos')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('+3 este mês')).toBeInTheDocument()
  })

  it('sem tom, usa a classe neutra (cor de acao)', () => {
    const { container } = render(<CartaoMetrica icone="pessoas" rotulo="X" numero={1} apoio="y" />)
    expect(container.querySelector('.cartao-metrica__icone')).toHaveClass('cartao-metrica__icone--neutro')
  })

  it('com tom, usa a classe de status correspondente (proposito, nao decoracao)', () => {
    const { container } = render(<CartaoMetrica icone="check" rotulo="X" numero={1} apoio="y" tom="sucesso" />)
    expect(container.querySelector('.cartao-metrica__icone')).toHaveClass('cartao-metrica__icone--sucesso')
  })

  it('com progresso, mostra uma barra preenchida até o percentual (dado real, nao decorativo)', () => {
    render(<CartaoMetrica icone="check" rotulo="X" numero={1} apoio="y" progresso={70} />)
    expect(screen.getByRole('img', { name: '70% preenchido' })).toBeInTheDocument()
  })

  it('sem progresso, nao mostra a barra', () => {
    const { container } = render(<CartaoMetrica icone="pessoas" rotulo="X" numero={1} apoio="y" />)
    expect(container.querySelector('.cartao-metrica__barra')).not.toBeInTheDocument()
  })

  it('com destaque, marca o cartao pra chamar mais atencao (ex.: fila de espera)', () => {
    const { container } = render(<CartaoMetrica icone="fila" rotulo="X" numero={1} apoio="y" tom="aviso" destaque />)
    expect(container.querySelector('.cartao-metrica')).toHaveClass('cartao-metrica--destaque')
  })

  it('sem destaque, nao marca o cartao', () => {
    const { container } = render(<CartaoMetrica icone="pessoas" rotulo="X" numero={1} apoio="y" />)
    expect(container.querySelector('.cartao-metrica')).not.toHaveClass('cartao-metrica--destaque')
  })

  it('sem explicacao, nao mostra o botao de ajuda', () => {
    render(<CartaoMetrica icone="pessoas" rotulo="X" numero={1} apoio="y" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('com explicacao, o clique no botao de ajuda mostra e esconde o texto', async () => {
    render(<CartaoMetrica icone="pessoas" rotulo="Alunos ativos" numero={1} apoio="y" explicacao="Texto de ajuda." />)
    expect(screen.queryByText('Texto de ajuda.')).not.toBeInTheDocument()
    const botao = screen.getByRole('button', { name: 'O que significa "Alunos ativos"' })
    await userEvent.click(botao)
    expect(screen.getByText('Texto de ajuda.')).toBeInTheDocument()
    await userEvent.click(botao)
    expect(screen.queryByText('Texto de ajuda.')).not.toBeInTheDocument()
  })
})
