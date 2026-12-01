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
    expect(screen.getAllByText('Semana de 09/11: 75% (semana atual)').length).toBeGreaterThan(0)
  })

  it('sem pontos, mostra um estado vazio em vez de um SVG vazio', () => {
    render(<GraficoLinha legenda="Ocupação por semana" maximo={100} pontos={[]} />)
    expect(screen.getByText(/ainda não há dados/i)).toBeInTheDocument()
  })

  it('com nomeSerie, mostra uma legenda; cada ponto tem um tooltip nativo com o texto completo', () => {
    const { container } = render(
      <GraficoLinha
        legenda="Ocupação por semana"
        nomeSerie="Ocupação"
        maximo={100}
        sufixo="%"
        pontos={[{ rotulo: '02/11', valor: 50, texto: 'Semana de 02/11: 50%' }]}
      />,
    )
    expect(screen.getByText('Ocupação')).toBeInTheDocument()
    expect(container.querySelector('circle title')?.textContent).toBe('Semana de 02/11: 50%')
  })
})
