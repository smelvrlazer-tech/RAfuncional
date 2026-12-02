import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { EstadoMock } from '../../../test/supabaseMock'
import { PerfilAluno } from './PerfilAluno'

const h = vi.hoisted(() => ({ estado: null as unknown as EstadoMock }))
vi.mock('../../../lib/supabase', async () => {
  const m = await import('../../../test/supabaseMock')
  h.estado = m.criarEstado()
  return { supabase: m.criarCliente(h.estado) }
})

const ALUNO = { id: 'a', nome: 'Ana Souza', telefone: '(11) 98888-1111', papel: 'aluno', ativo: true, plano_aulas_semana: 5, foto_url: null }

function montar() {
  render(
    <MemoryRouter initialEntries={['/treinador/alunos/a']}>
      <Routes><Route path="/treinador/alunos/:id" element={<PerfilAluno />} /></Routes>
    </MemoryRouter>,
  )
}

describe('PerfilAluno', () => {
  beforeEach(() => {
    h.estado.chamadas.length = 0
    h.estado.rpc.mockReset()
    h.estado.responder = (c) => ({
      data: c.tabela === 'perfis' ? ALUNO : c.tabela === 'notas_treinador' ? null : [],
      error: null,
    })
  })

  it('mostra os dados do aluno e permite editar nome e telefone', async () => {
    montar()
    expect(await screen.findByDisplayValue('Ana Souza')).toBeInTheDocument()
    const nome = screen.getByLabelText('Nome')
    await userEvent.clear(nome)
    await userEvent.type(nome, 'Ana Paula Souza')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar dados' }))
    expect(await screen.findByText('Dados do aluno atualizados.')).toBeInTheDocument()
    const upd = h.estado.chamadas.find((c) => c.tabela === 'perfis' && c.args('update'))
    expect(upd?.args('update')).toEqual([{ nome: 'Ana Paula Souza', telefone: '(11) 98888-1111' }])
  })

  it('salva a observação interna pela RPC treinador_salvar_nota', async () => {
    montar()
    await screen.findByDisplayValue('Ana Souza')
    const nota = screen.getByLabelText('Anotação')
    await userEvent.type(nota, 'Restrição no joelho')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar observação' }))
    expect(h.estado.rpc).toHaveBeenCalledWith('treinador_salvar_nota', { p_aluno_id: 'a', p_nota: 'Restrição no joelho' })
    expect(await screen.findByText('Observação salva.')).toBeInTheDocument()
  })

  it('gera nova senha provisória pelo botão do rodapé', async () => {
    h.estado.rpc.mockResolvedValue({ data: { senha_provisoria: 'AB12CD34EF' }, error: null })
    montar()
    await screen.findByDisplayValue('Ana Souza')
    await userEvent.click(screen.getByRole('button', { name: 'Nova senha' }))
    await userEvent.click(screen.getByRole('button', { name: 'Gerar senha provisória' }))
    expect(h.estado.rpc).toHaveBeenCalledWith('treinador_redefinir_senha', { p_aluno_id: 'a' })
    expect(await screen.findByText('AB12CD34EF')).toBeInTheDocument()
  })

  it('desativar aluno: confirma avisando que os check-ins futuros não são cancelados e chama a RPC', async () => {
    h.estado.rpc.mockResolvedValue({ data: { id: 'a', ativo: false }, error: null })
    montar()
    await screen.findByDisplayValue('Ana Souza')
    await userEvent.click(screen.getByRole('button', { name: 'Desativar aluno' }))
    const dialogo = screen.getByRole('dialog', { name: 'Desativar Ana Souza?' })
    expect(dialogo).toHaveAccessibleDescription(/não são cancelados automaticamente/)
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Desativar aluno' }))
    expect(h.estado.rpc).toHaveBeenCalledWith('treinador_definir_ativo', { p_perfil_id: 'a', p_ativo: false })
    expect(await screen.findByText('Ana Souza foi desativado(a).')).toBeInTheDocument()
  })

  it('aluno não encontrado', async () => {
    h.estado.responder = (c) => ({ data: c.tabela === 'perfis' ? null : [], error: null })
    montar()
    expect(await screen.findByText('Aluno não encontrado')).toBeInTheDocument()
  })
})
