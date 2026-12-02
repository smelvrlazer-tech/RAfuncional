import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PilhaAvatares } from './PilhaAvatares'

const PESSOAS = [
  { nome: 'Ana Souza', foto_url: null },
  { nome: 'Bruno Lima', foto_url: null },
  { nome: 'Carla Dias', foto_url: null },
  { nome: 'Davi Reis', foto_url: null },
]

describe('PilhaAvatares', () => {
  it('sem ninguém confirmado, não mostra nada', () => {
    const { container } = render(<PilhaAvatares pessoas={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('até 3 pessoas, mostra todas e nomeia no rótulo acessível', () => {
    render(<PilhaAvatares pessoas={PESSOAS.slice(0, 2)} />)
    expect(screen.getByLabelText('Ana Souza, Bruno Lima')).toBeInTheDocument()
  })

  it('com mais de 3, mostra as 3 primeiras e um selo "+N" para o resto', () => {
    render(<PilhaAvatares pessoas={PESSOAS} />)
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByLabelText('Ana Souza, Bruno Lima, Carla Dias e mais 1')).toBeInTheDocument()
  })
})
