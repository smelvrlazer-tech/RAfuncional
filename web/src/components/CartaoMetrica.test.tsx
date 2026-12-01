import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CartaoMetrica } from './CartaoMetrica'

describe('CartaoMetrica', () => {
  it('mostra icone, rotulo, numero e apoio', () => {
    render(<CartaoMetrica icone="pessoas" rotulo="Alunos ativos" numero={24} apoio="+3 este mês" />)
    expect(screen.getByText('Alunos ativos')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('+3 este mês')).toBeInTheDocument()
  })
})
