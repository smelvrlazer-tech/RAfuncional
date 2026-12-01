import { useSyncExternalStore } from 'react'

/**
 * Identidade visual. Quem decide é o treinador, no cartão Aparência do Perfil — a escolha vale
 * para todo mundo (ver `treinador_definir_tema` e `info_estudio` em supabase/migrations/0021_tema_estudio.sql).
 * Guardamos uma cópia em localStorage só como cache para a primeira pintura (evita flash de cor
 * errada antes do app confirmar com o servidor em `sincronizarTemaDoEstudio`).
 * Em desenvolvimento, `?tema=` e o botão "Identidade" ainda deixam comparar lado a lado sem mexer no servidor.
 */
export type Tema = 'lima' | 'ciano'

const CHAVE = 'ra.tema'
const PADRAO: Tema = 'ciano'
const COR_BARRA: Record<Tema, string> = { lima: '#0f1113', ciano: '#050607' }
const ouvintes = new Set<() => void>()

export const ehTemaValido = (v: unknown): v is Tema => v === 'lima' || v === 'ciano'
const ehTema = ehTemaValido

function lerSalvo(): Tema {
  try {
    const v = localStorage.getItem(CHAVE)
    return ehTema(v) ? v : PADRAO
  } catch {
    return PADRAO
  }
}

let atual: Tema = lerSalvo()

function aplicar(tema: Tema) {
  document.documentElement.setAttribute('data-tema', tema)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COR_BARRA[tema])
}

/** Aplica o tema salvo (cache local) antes da primeira pintura (chamado em main.tsx). */
export function iniciarTema(): void {
  // Só em desenvolvimento o `?tema=` deixa comparar as duas identidades sem depender do servidor.
  const pedido = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('tema') : null
  if (ehTema(pedido)) definirTema(pedido)
  else aplicar(atual)
  // Outras abas e o quadro "Ver como celular" (iframe) acompanham a escolha.
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE) definirTema(lerSalvo(), false)
  })
}

/** Aplica um tema e guarda como cache local (próxima pintura já começa certa). */
export function definirTema(tema: Tema, gravar = true): void {
  atual = tema
  aplicar(tema)
  if (gravar) {
    try { localStorage.setItem(CHAVE, tema) } catch { /* vale só nesta visita */ }
  }
  ouvintes.forEach((f) => f())
}

/** Chamado depois do login (ver AuthContext) com o tema que veio de `info_estudio()`. */
export function sincronizarTemaDoEstudio(tema: Tema): void {
  if (tema !== atual) definirTema(tema)
}

export function temaAtual(): Tema {
  return atual
}

export function useTema(): Tema {
  return useSyncExternalStore(
    (f) => { ouvintes.add(f); return () => { ouvintes.delete(f) } },
    () => atual,
  )
}
