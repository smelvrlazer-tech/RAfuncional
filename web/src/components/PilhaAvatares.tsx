import { Avatar } from './Basicos'

export interface PessoaConfirmada {
  nome: string
  foto_url: string | null
}

const MAX_VISIVEIS = 3

/** Fotos sobrepostas dos confirmados numa aula (até 3, com "+N" pro resto). Some se não houver ninguém. */
export function PilhaAvatares({ pessoas }: { pessoas: PessoaConfirmada[] }) {
  if (pessoas.length === 0) return null

  const visiveis = pessoas.slice(0, MAX_VISIVEIS)
  const resto = pessoas.length - visiveis.length
  const rotulo = resto > 0
    ? `${visiveis.map((p) => p.nome).join(', ')} e mais ${resto}`
    : pessoas.map((p) => p.nome).join(', ')

  return (
    <span className="pilha-avatares" aria-label={rotulo}>
      {visiveis.map((p) => (
        <Avatar key={p.nome} nome={p.nome} foto={p.foto_url} className="pilha-avatares__item" />
      ))}
      {resto > 0 && <span className="pilha-avatares__resto">+{resto}</span>}
    </span>
  )
}
