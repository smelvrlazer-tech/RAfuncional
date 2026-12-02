import type { ReactNode } from 'react'
import { Icone, type NomeIcone } from './Icone'

export type TomMetrica = 'neutro' | 'sucesso' | 'aviso' | 'azul' | 'violeta' | 'ambar-discreto'

/** Cartão de número com ícone, para as telas de visão geral (ex.: Hoje do treinador).
 * `tom` dá cor ao ícone com propósito (não decoração): sucesso para o que já foi cumprido,
 * aviso para o que pede atenção. Sem `tom`, fica neutro, na cor de ação.
 * `progresso` (0-100), quando informado, mostra uma barra fina com o percentual real —
 * nunca decorativo, só quando há dado de fato pra representar.
 * `destaque` marca o cartão como merecendo mais atenção agora (ex.: fila de espera com gente
 * esperando) — acabamento visual, não substitui o `tom`. */
export function CartaoMetrica({ icone, rotulo, numero, apoio, tom = 'neutro', progresso, destaque = false }: {
  icone: NomeIcone
  rotulo: string
  numero: ReactNode
  apoio: string
  tom?: TomMetrica
  progresso?: number
  destaque?: boolean
}) {
  return (
    <div className={`cartao-metrica ${destaque ? 'cartao-metrica--destaque' : ''}`}>
      <span className={`cartao-metrica__icone cartao-metrica__icone--${tom}`} aria-hidden="true">
        <Icone nome={icone} tamanho={22} />
      </span>
      <p className="cartao-metrica__rotulo">{rotulo}</p>
      <p className="cartao-metrica__numero">{numero}</p>
      <p className="cartao-metrica__apoio">{apoio}</p>
      {progresso !== undefined && (
        <div className="cartao-metrica__barra" role="img" aria-label={`${progresso}% preenchido`}>
          <div className={`cartao-metrica__barra-preenchida cartao-metrica__barra-preenchida--${tom}`} style={{ width: `${Math.min(100, Math.max(0, progresso))}%` }} />
        </div>
      )}
    </div>
  )
}
