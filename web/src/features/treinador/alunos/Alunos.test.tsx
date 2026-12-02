import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { EstadoMock } from '../../../test/supabaseMock'
import { Alunos } from './Alunos'

const h = vi.hoisted(() => ({ estado: null as unknown as EstadoMock }))
vi.mock('../../../lib/supabase', async () => {
  const m = await import('../../../test/supabaseMock')
  h.estado = m.criarEstado()
  return { supabase: m.criarCliente(h.estado) }
})

function montar() {
  return render(<MemoryRouter><Alunos /></MemoryRouter>)
}

const ALUNOS = [
  { id: 'a', nome: 'Ana Souza', telefone: '(11) 98888-1111', papel: 'aluno', ativo: true, plano_aulas_semana: 5 },
  { id: 'b', nome: 'Bruno Lima', telefone: null, papel: 'aluno', ativo: false, plano_aulas_semana: 2 },
]
const CONVITES = [
  { id: 'c1', codigo: 'ABCDEF123456', nome_previsto: 'Maria', status: 'pendente', expira_em: '2099-01-01T00:00:00Z', criado_em: '2026-09-20T12:00:00Z', perfis: null },
  { id: 'c2', codigo: '999999AAAAAA', nome_previsto: null, status: 'usado', expira_em: '2026-10-01T00:00:00Z', criado_em: '2026-09-01T12:00:00Z', perfis: { nome: 'Ana Souza' } },
]

describe('Alunos', () => {
  beforeEach(() => {
    h.estado.chamadas.length = 0
    h.estado.rpc.mockReset()
    h.estado.responder = (c) => ({
      data: c.tabela === 'perfis' ? ALUNOS : c.tabela === 'convites' ? (c.args('update') ? [{ id: 'c1' }] : CONVITES) : [],
      error: null,
    })
  })

  it('tabela de alunos com telefone, situação em texto e link pro perfil; convites com estado', async () => {
    montar()
    const tabela = await screen.findByRole('table')
    const linhas = within(tabela).getAllByRole('row')
    expect(linhas[1]).toHaveTextContent(/Ana Souza.*\(11\) 98888-1111.*Ativo/)
    expect(linhas[2]).toHaveTextContent(/Bruno Lima.*—.*Inativo/)
    expect(within(tabela).getAllByRole('link', { name: 'Ver perfil' })[0]).toHaveAttribute('href', '/treinador/alunos/a')
    expect(await screen.findByText('Usado por Ana Souza')).toBeInTheDocument()
    expect(screen.getByText('Pendente')).toBeInTheDocument()
    expect(h.estado.chamadas.find((c) => c.tabela === 'perfis')!.args('eq')).toEqual(['papel', 'aluno'])
  })

  it('oferece fichas mobile com telefone, frequência e link pro perfil do aluno', async () => {
    montar()
    const cards = await screen.findByRole('list', { name: 'Alunos em cartões' })
    expect(within(cards).getByText('Ana Souza')).toBeInTheDocument()
    expect(within(cards).getByRole('link', { name: '(11) 98888-1111' })).toHaveAttribute('href', 'tel:11988881111')
    expect(within(cards).getAllByRole('link', { name: 'Ver perfil' })[0]).toHaveAttribute('href', '/treinador/alunos/a')
    expect(within(cards).getByText('Ativo')).toBeInTheDocument()
  })

  it('gera convite: link com a origem do app e WhatsApp com mensagem pronta', async () => {
    h.estado.rpc.mockResolvedValue({ data: { codigo: 'A1B2C3D4E5F6' }, error: null })
    montar()
    await userEvent.click(await screen.findByRole('tab', { name: 'Convites' }))
    await userEvent.type(screen.getByLabelText('Nome do aluno (opcional)'), 'Maria Silva')
    await userEvent.click(screen.getByRole('button', { name: 'Gerar link de convite' }))
    expect(h.estado.rpc).toHaveBeenCalledWith('criar_convite', { p_nome: 'Maria Silva' })
    const link = `${window.location.origin}/convite/A1B2C3D4E5F6`
    expect(await screen.findByLabelText('Link do convite')).toHaveValue(link)
    const whats = screen.getByRole('link', { name: /Enviar no WhatsApp/ })
    expect(whats.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=Oi%2C%20Maria!/)
    expect(decodeURIComponent(whats.getAttribute('href')!)).toContain(link)
    expect(whats).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('revogar convite: confirma e só atualiza se ainda estiver pendente', async () => {
    montar()
    await userEvent.click(await screen.findByRole('tab', { name: 'Convites' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Revogar convite ABCDEF123456' }))
    await userEvent.click(screen.getByRole('button', { name: 'Revogar convite' }))
    expect(await screen.findByText(/Convite ABCDEF123456 revogado/)).toBeInTheDocument()
    const upd = h.estado.chamadas.find((c) => c.tabela === 'convites' && c.args('update'))!
    expect(upd.args('update')).toEqual([{ status: 'revogado' }])
    expect(upd.metodos.filter(([m]) => m === 'eq').map(([, a]) => a)).toEqual([['id', 'c1'], ['status', 'pendente']])
  })

  it('busca por nome filtra a tabela; sem resultado, avisa', async () => {
    montar()
    const tabela = await screen.findByRole('table')
    await userEvent.type(screen.getByLabelText('Buscar aluno'), 'bru')
    const linhas = within(tabela).getAllByRole('row')
    expect(linhas).toHaveLength(2)
    expect(linhas[1]).toHaveTextContent('Bruno Lima')
    await userEvent.clear(screen.getByLabelText('Buscar aluno'))
    await userEvent.type(screen.getByLabelText('Buscar aluno'), 'zzz')
    expect(within(tabela).getByText('Nenhum aluno encontrado.')).toBeInTheDocument()
  })

  it('filtro de situação mostra a contagem e só os alunos daquele grupo', async () => {
    montar()
    const tabela = await screen.findByRole('table')
    const inativos = screen.getByRole('button', { name: /Inativos/ })
    expect(inativos).toHaveTextContent('Inativos 1')
    await userEvent.click(inativos)
    expect(inativos).toHaveAttribute('aria-pressed', 'true')
    const linhas = within(tabela).getAllByRole('row')
    expect(linhas).toHaveLength(2)
    expect(linhas[1]).toHaveTextContent('Bruno Lima')
  })
})
