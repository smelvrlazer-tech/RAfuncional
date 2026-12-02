import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar, Botao, Campo } from '../../../components/Basicos'
import { Chip } from '../../../components/Chip'
import { Dialogo } from '../../../components/Dialogo'
import { Icone } from '../../../components/Icone'
import { mensagemErro } from '../../../lib/erros'
import { Anuncio, EstadoLista, type Retorno } from '../comum'
import { useCarga } from '../useCarga'
import {
  buscarAluno, buscarNota, definirAlunoAtivo, definirPlano, editarAluno, salvarNota,
} from './api'
import { NovaSenhaAluno } from './NovaSenhaAluno'

/** Ficha do aluno: o que a lista de Alunos resume, aqui aparece por completo — e é aqui que
 * o treinador corrige o que o aluno digitou errado no próprio cadastro, ou anota algo que só
 * ele deve ver (a observação não aparece pro aluno — RLS em 0022_notas_e_editar_aluno.sql). */
export function PerfilAluno() {
  const { id } = useParams<{ id: string }>()
  const aluno = useCarga(() => buscarAluno(id ?? ''), id ?? '')
  const nota = useCarga(() => buscarNota(id ?? ''), `nota-${id ?? ''}`)

  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [notaTexto, setNotaTexto] = useState('')
  const [salvandoDados, setSalvandoDados] = useState(false)
  const [salvandoNota, setSalvandoNota] = useState(false)
  const [salvandoPlano, setSalvandoPlano] = useState(false)
  const [retorno, setRetorno] = useState<Retorno>(null)
  const [senhaPara, setSenhaPara] = useState(false)
  const [confirmarAtivo, setConfirmarAtivo] = useState(false)
  const [enviandoAtivo, setEnviandoAtivo] = useState(false)
  const [erroDialogo, setErroDialogo] = useState<string | null>(null)

  useEffect(() => {
    if (aluno.dados) { setNome(aluno.dados.nome); setTelefone(aluno.dados.telefone ?? '') }
  }, [aluno.dados])
  useEffect(() => { if (nota.dados !== undefined) setNotaTexto(nota.dados) }, [nota.dados])

  async function salvarDados(e: FormEvent) {
    e.preventDefault()
    if (!aluno.dados) return
    if (!nome.trim()) { setRetorno({ tom: 'erro', texto: 'Informe o nome do aluno.' }); return }
    setSalvandoDados(true)
    setRetorno(null)
    try {
      await editarAluno(aluno.dados.id, nome, telefone)
      setRetorno({ tom: 'sucesso', texto: 'Dados do aluno atualizados.' })
      await aluno.recarregar()
    } catch (err) {
      setRetorno({ tom: 'erro', texto: mensagemErro(err, { treinador: true }) })
    } finally {
      setSalvandoDados(false)
    }
  }

  async function salvarObservacao() {
    if (!aluno.dados) return
    setSalvandoNota(true)
    setRetorno(null)
    try {
      await salvarNota(aluno.dados.id, notaTexto)
      setRetorno({ tom: 'sucesso', texto: 'Observação salva.' })
      await nota.recarregar()
    } catch (err) {
      setRetorno({ tom: 'erro', texto: mensagemErro(err, { treinador: true }) })
    } finally {
      setSalvandoNota(false)
    }
  }

  async function mudarPlano(valor: string) {
    if (!aluno.dados) return
    setSalvandoPlano(true)
    try {
      await definirPlano(aluno.dados.id, valor ? Number(valor) : null)
      await aluno.recarregar()
    } catch (err) {
      setRetorno({ tom: 'erro', texto: mensagemErro(err, { treinador: true }) })
    } finally {
      setSalvandoPlano(false)
    }
  }

  async function confirmarAtivoHandler() {
    if (!aluno.dados) return
    const ativar = !aluno.dados.ativo
    setEnviandoAtivo(true)
    setErroDialogo(null)
    try {
      await definirAlunoAtivo(aluno.dados.id, ativar)
      setRetorno({ tom: 'sucesso', texto: ativar ? `${aluno.dados.nome} foi reativado(a).` : `${aluno.dados.nome} foi desativado(a).` })
      setConfirmarAtivo(false)
      await aluno.recarregar()
    } catch (err) {
      setErroDialogo(mensagemErro(err, { treinador: true }))
    } finally {
      setEnviandoAtivo(false)
    }
  }

  return (
    <div className="tela-treinador">
      <Link to="/treinador/alunos" className="voltar-painel">
        <Icone nome="voltar" tamanho={20} /> Alunos
      </Link>

      <EstadoLista carregando={aluno.carregando} erro={aluno.erro} vazio={!aluno.dados}
        textoCarregando="Carregando o aluno…" tituloErro="Não foi possível carregar o aluno"
        tituloVazio="Aluno não encontrado" textoVazio="Ele pode ter sido removido ou o link está errado."
        onTentar={() => void aluno.recarregar()}>
        {aluno.dados && (
          <>
            <Anuncio retorno={retorno} />

            <section className="cartao perfil-cartao">
              <div className="perfil-cartao__topo">
                <Avatar nome={aluno.dados.nome} foto={aluno.dados.foto_url} className="avatar--grande" />
                <div>
                  <p className="perfil-cartao__nome">{aluno.dados.nome}</p>
                  <p className="perfil-cartao__email">
                    {aluno.dados.ativo ? <span className="situacao-ativo">Ativo</span> : <Chip tom="cancelada">Inativo</Chip>}
                  </p>
                </div>
              </div>

              <form className="formulario" onSubmit={salvarDados} noValidate>
                <Campo rotulo="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
                <Campo rotulo="Telefone (opcional)" type="tel" inputMode="tel" value={telefone}
                  onChange={(e) => setTelefone(e.target.value)} dica="Para contato — não aparece pra outros alunos." />
                <Botao type="submit" variante="primario" carregando={salvandoDados}>Salvar dados</Botao>
              </form>
            </section>

            <section className="cartao">
              <h2 className="cartao__titulo">Plano e aulas</h2>
              <label className="aluno-card__plano">
                <span className="aluno-card__rotulo">Aulas por semana</span>
                <select className="campo__entrada plano-select" value={aluno.dados.plano_aulas_semana ?? ''}
                  aria-label="Plano do aluno" disabled={salvandoPlano} onChange={(e) => void mudarPlano(e.target.value)}>
                  <option value="">Sem plano</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}x por semana</option>)}
                </select>
              </label>
            </section>

            <section className="cartao">
              <h2 className="cartao__titulo">Observação interna</h2>
              <p className="cartao__apoio">Só você vê isso — o aluno não tem acesso.</p>
              <div className="campo">
                <label className="campo__rotulo" htmlFor="nota-aluno">Anotação</label>
                <textarea id="nota-aluno" className="campo__entrada" rows={3} value={notaTexto}
                  placeholder="Ex.: tem restrição no joelho direito"
                  onChange={(e) => setNotaTexto(e.target.value)} />
              </div>
              <Botao variante="contorno" carregando={salvandoNota} onClick={() => void salvarObservacao()}>Salvar observação</Botao>
            </section>

            <section className="cartao zona-perigo">
              <h2 className="cartao__titulo">Acesso ao app</h2>
              <p>Gerar uma senha provisória, ou {aluno.dados.ativo ? 'desativar' : 'reativar'} o acesso dele ao RA Funcional.</p>
              <div className="linha-botoes">
                <Botao variante="contorno" onClick={() => setSenhaPara(true)}>Nova senha</Botao>
                <Botao variante={aluno.dados.ativo ? 'perigo' : 'contorno'} onClick={() => { setErroDialogo(null); setConfirmarAtivo(true) }}>
                  {aluno.dados.ativo ? 'Desativar aluno' : 'Reativar aluno'}
                </Botao>
              </div>
            </section>
          </>
        )}
      </EstadoLista>

      <NovaSenhaAluno aluno={senhaPara && aluno.dados ? aluno.dados : null} onFechar={() => setSenhaPara(false)} />

      <Dialogo
        aberto={confirmarAtivo}
        titulo={aluno.dados ? `${aluno.dados.ativo ? 'Desativar' : 'Reativar'} ${aluno.dados.nome}?` : ''}
        rotuloConfirmar={aluno.dados?.ativo ? 'Desativar aluno' : 'Reativar aluno'}
        onConfirmar={() => void confirmarAtivoHandler()}
        onFechar={() => setConfirmarAtivo(false)}
        enviando={enviandoAtivo}
        erro={erroDialogo}
        perigo={aluno.dados?.ativo}
      >
        {aluno.dados?.ativo ? (
          <p>
            {aluno.dados.nome} <strong>não conseguirá mais entrar no app</strong> e será desconectado(a) dos aparelhos. Os check-ins que já
            estiverem feitos em aulas futuras <strong>não</strong> são cancelados automaticamente; remova-os na Chamada, se quiser.
          </p>
        ) : (
          <p>{aluno.dados?.nome} volta a poder entrar no app e fazer check-in nas aulas.</p>
        )}
      </Dialogo>
    </div>
  )
}
