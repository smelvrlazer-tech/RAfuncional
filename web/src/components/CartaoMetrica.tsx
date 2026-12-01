import type { ReactNode } from 'react'
import { Icone, type NomeIcone } from './Icone'

/** Cartão de número com ícone, para as telas de visão geral (ex.: Hoje do treinador). */
export function CartaoMetrica({ icone, rotulo, numero, apoio }: {
  icone: NomeIcone
  rotulo: string
  numero: ReactNode
  apoio: string
}) {
  return (
    <div className="cartao-metrica">
      <span className="cartao-metrica__icone" aria-hidden="true"><Icone nome={icone} tamanho={20} /></span>
      <p className="cartao-metrica__rotulo">{rotulo}</p>
      <p className="cartao-metrica__numero">{numero}</p>
      <p className="cartao-metrica__apoio">{apoio}</p>
    </div>
  )
}
