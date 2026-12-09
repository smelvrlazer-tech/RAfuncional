import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { Botao } from '../../components/Basicos'
import { Dialogo } from '../../components/Dialogo'
import { mensagemErro } from '../../lib/erros'
import { supabase } from '../../lib/supabase'

const PALAVRA = 'APAGAR'

/**
 * Some se não houver nada marcado como demonstração (o normal depois que já foi usado uma vez,
 * ou se o Rafael nunca viu dados fictícios) — fica só latente, pronto pra próxima apresentação.
 */
export function CartaoDadosDemo() {
  const { perfil } = useAuth()
  const [aberto, setAberto] = useState(false)
  const [confirmacao, setConfirmacao] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [feito, setFeito] = useState<string | null>(null)

  if (perfil?.papel !== 'treinador') return null

  async function apagar() {
    setEnviando(true)
    setErro(null)
    const { data, error } = await supabase.rpc('treinador_apagar_dados_demo')
    setEnviando(false)
    if (error) { setErro(mensagemErro(error)); return }
    const r = Array.isArray(data) ? data[0] : data
    setAberto(false)
    setConfirmacao('')
    setFeito(`Pronto: ${r?.alunos ?? 0} aluno(s), ${r?.turmas ?? 0} turma(s) e ${r?.treinos ?? 0} treino(s) de demonstração apagados.`)
  }

  return (
    <section className="cartao zona-perigo">
      <h2 className="cartao__titulo">Dados de demonstração</h2>
      <p>
        Apaga os alunos, turmas e o treino fictícios que foram usados pra apresentar o app — nunca mexe no que você já
        cadastrou de verdade. Use quando for começar a usar o RA Funcional com a turma de verdade.
      </p>
      <div className="linha-botoes">
        <Botao variante="perigo" onClick={() => { setErro(null); setFeito(null); setAberto(true) }}>
          Apagar dados de demonstração
        </Botao>
      </div>
      {feito && <p className="formulario__retorno formulario__retorno--sucesso" role="status">{feito}</p>}

      <Dialogo
        aberto={aberto}
        titulo="Apagar os dados de demonstração?"
        rotuloConfirmar="Apagar definitivamente"
        onConfirmar={() => void apagar()}
        onFechar={() => { if (!enviando) { setAberto(false); setConfirmacao('') } }}
        enviando={enviando}
        erro={erro}
        perigo
        confirmarDesabilitado={confirmacao.trim().toUpperCase() !== PALAVRA}
        extra={
          <div className="campo">
            <label className="campo__rotulo" htmlFor="confirmar-apagar-demo">
              Digite {PALAVRA} para confirmar
            </label>
            <input id="confirmar-apagar-demo" className="campo__entrada" autoComplete="off" data-foco-inicial
              value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
          </div>
        }
      >
        <p>
          Essa ação <strong>não pode ser desfeita</strong>: os alunos de demonstração perdem o acesso e seus dados somem,
          junto com as turmas e o treino criados só pra apresentação.
        </p>
      </Dialogo>
    </section>
  )
}
