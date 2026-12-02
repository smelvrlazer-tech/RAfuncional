import type { ReactNode } from 'react'
import { Icone, type NomeIcone } from './Icone'

export type TomMetrica = 'neutro' | 'sucesso' | 'aviso'

/** Cartão de número com ícone, para as telas de visão geral (ex.: Hoje do treinador).
 * `tom` dá cor ao ícone com propósito (não decoração): sucesso para o que já foi cumprido,
 * aviso para o que pede atenção. Sem `tom`, fica neutro, na cor de ação. */
export function CartaoMetrica({ icone, rotulo, numero, apoio, tom = 'neutro' }: {
  icone: NomeIcone
  rotulo: string
  numero: ReactNode
  apoio: string
  tom?: TomMetrica
}) {
  return (
    <div className="cartao-metrica">
      <span className={`cartao-metrica__icone cartao-metrica__icone--${tom}`} aria-hidden="true">
        <Icone nome={icone} tamanho={20} />
      </span>
      <p className="cartao-metrica__rotulo">{rotulo}</p>
      <p className="cartao-metrica__numero">{numero}</p>
      <p className="cartao-metrica__apoio">{apoio}</p>
    </div>
  )
}
