import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AnelProgresso } from './AnelProgresso'

describe('AnelProgresso', () => {
  it('mostra o percentual e o rótulo acessível', () => {
    render(<AnelProgresso percentual={75} rotuloAria="Adesão de 75% no mês" />)
    expect(screen.getByRole('img', { name: 'Adesão de 75% no mês' })).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('com tamanho="grande", ganha a classe de destaque', () => {
    const { container } = render(<AnelProgresso percentual={50} rotuloAria="x" tamanho="grande" />)
    expect(container.querySelector('svg')).toHaveClass('anel--grande')
  })
})
