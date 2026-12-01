import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { definirTemaEstudio } from '../../lib/inicio'
import { mensagemErro } from '../../lib/erros'
import { definirTema, useTema, type Tema } from '../../lib/tema'

const OPCOES: { valor: Tema; nome: string; detalhe: string; cor: string }[] = [
  { valor: 'ciano', nome: 'Ciano', detalhe: 'Identidade do Rafael', cor: '#58e0e8' },
  { valor: 'lima', nome: 'Lima', detalhe: 'Verde-lima', cor: '#a3ff29' },
]

/**
 * Escolha da identidade visual (cor de destaque). Só o treinador vê este cartão — a escolha
 * vale para o estúdio inteiro (todos os alunos), não só para este aparelho.
 */
export function CartaoAparencia() {
  const { perfil } = useAuth()
  const atual = useTema()
  const [salvando, setSalvando] = useState<Tema | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  if (perfil?.papel !== 'treinador') return null

  async function escolher(tema: Tema) {
    if (tema === atual || salvando) return
    const anterior = atual
    setErro(null)
    setSalvando(tema)
    definirTema(tema) // aplica na hora, aqui no aparelho do treinador
    try {
      await definirTemaEstudio(tema) // e confirma no servidor, para todo mundo
    } catch (e) {
      definirTema(anterior) // não confirmou: desfaz
      setErro(mensagemErro(e))
    } finally {
      setSalvando(null)
    }
  }

  return (
    <section className="cartao" aria-labelledby="titulo-aparencia">
      <h2 className="cartao__titulo" id="titulo-aparencia">Aparência</h2>
      <p className="cartao__apoio">Escolha a cor de destaque do aplicativo. Vale para você e para os alunos.</p>
      <div className="aparencia" role="radiogroup" aria-label="Identidade visual">
        {OPCOES.map((o) => (
          <button key={o.valor} type="button" role="radio" aria-checked={atual === o.valor}
            className="aparencia__opcao" disabled={salvando !== null} onClick={() => void escolher(o.valor)}>
            <span className="aparencia__amostra" style={{ background: o.cor }} aria-hidden="true" />
            <span className="aparencia__texto">
              <span className="aparencia__nome">{o.nome}</span>
              <span className="aparencia__detalhe">{salvando === o.valor ? 'Aplicando…' : o.detalhe}</span>
            </span>
          </button>
        ))}
      </div>
      {erro && <p className="formulario__retorno formulario__retorno--erro" role="alert">{erro}</p>}
    </section>
  )
}
