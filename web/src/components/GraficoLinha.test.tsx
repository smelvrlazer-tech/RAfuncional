import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GraficoLinha } from './GraficoLinha'

describe('GraficoLinha', () => {
  it('desenha um ponto por semana, com o valor acessível por leitor de tela', () => {
    render(
      <GraficoLinha
        legenda="Ocupação por semana"
        maximo={100}
        sufixo="%"
        pontos={[
          { rotulo: '02/11', valor: 50, texto: 'Semana de 02/11: 50%' },
          { rotulo: '09/11', valor: 75, texto: 'Semana de 09/11: 75% (semana atual)', atual: true },
        ]}
      />,
    )
    expect(screen.getByRole('img', { name: 'Ocupação por semana' })).toBeInTheDocument()
    expect(screen.getByText('Semana de 09/11: 75% (semana atual)')).toBeInTheDocument()
  })

  it('sem pontos, mostra um estado vazio em vez de um SVG vazio', () => {
    render(<GraficoLinha legenda="Ocupação por semana" maximo={100} pontos={[]} />)
    expect(screen.getByText(/ainda não há dados/i)).toBeInTheDocument()
  })
})
