import type { CSSProperties } from 'react'
import { Icone } from '../../components/Icone'

export type TipoMiniatura =
  | 'inicio-aluno' | 'agenda' | 'minhas-aulas' | 'perfil-aluno'
  | 'hoje' | 'chamada' | 'turmas' | 'treinos' | 'alunos' | 'perfil-treinador'

type Cor = 'cyan' | 'lime'

/** Linha cinza: representa um dado que varia por usuário (nome, horário, número) — nunca um
 * valor inventado, só o espaço onde ele normalmente aparece. */
function Linha({ w }: { w: string }) {
  return <span className="mini__linha" style={{ width: w }} />
}
/** Selo numerado: aponta, dentro da própria miniatura, pro elemento que o passo a passo descreve. */
function Selo({ cor, estilo }: { cor: Cor; estilo?: CSSProperties }) {
  return <span className="mini__selo" data-cor={cor} style={estilo}>1</span>
}
function Chip({ texto, destaque, cor }: { texto: string; destaque?: boolean; cor: Cor }) {
  return <span className={`mini__chip ${destaque ? 'mini__chip--destaque' : ''}`} data-cor={destaque ? cor : undefined}>{texto}</span>
}

/**
 * Miniatura didática de cada tela real do app: textos fixos (abas, botões, rótulos) são
 * exatamente os que existem no app de verdade; o que varia por usuário (nome, horário,
 * número) fica como uma linha cinza — nunca um dado inventado. O selo numerado aponta o
 * elemento que o passo a passo do tópico descreve.
 */
export function Miniatura({ tipo, cor }: { tipo: TipoMiniatura; cor: Cor }) {
  return (
    <div className="miniatura-guia">
      {tipo === 'inicio-aluno' && (
        <>
          <div className="mini__cabeca">
            <span className="mini__avatar" />
            <div className="mini__textos"><Linha w="60%" /><Linha w="35%" /></div>
          </div>
          <div className="mini__card mini__card--destaque" data-cor={cor}>
            <Icone nome="relogio" tamanho={16} />
            <div className="mini__textos"><Linha w="70%" /><Linha w="40%" /></div>
            <Selo cor={cor} estilo={{ top: -9, right: -9 }} />
          </div>
          <div className="mini__linha-chips">
            <Chip texto="Aulas no mês" cor={cor} />
            <Chip texto="Semanas seguidas" cor={cor} />
          </div>
          <div className="mini__card">
            <Icone nome="prancheta" tamanho={16} />
            <span className="mini__rotulo">Treino de hoje</span>
          </div>
        </>
      )}
      {tipo === 'agenda' && (
        <>
          <div className="mini__semana">
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
              <span key={i} className={`mini__dia ${i === 2 ? 'mini__dia--ativo' : ''}`} data-cor={cor}>{d}</span>
            ))}
          </div>
          <div className="mini__card">
            <div className="mini__textos"><Linha w="50%" /></div>
            <Chip texto="Reservar" destaque cor={cor} />
            <Selo cor={cor} estilo={{ top: -9, right: -9 }} />
          </div>
          <div className="mini__card">
            <div className="mini__textos"><Linha w="50%" /></div>
            <Chip texto="Entrar na fila" cor={cor} />
          </div>
        </>
      )}
      {tipo === 'minhas-aulas' && (
        <>
          <div className="mini__abas">
            <span className="mini__aba mini__aba--ativa" data-cor={cor}>Próxima<Selo cor={cor} estilo={{ top: -9, right: -9 }} /></span>
            <span className="mini__aba">Na fila</span>
            <span className="mini__aba">Histórico</span>
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="mini__card">
              <span className="mini__avatar mini__avatar--peq" />
              <div className="mini__textos"><Linha w="55%" /></div>
            </div>
          ))}
        </>
      )}
      {(tipo === 'perfil-aluno' || tipo === 'perfil-treinador') && (
        <>
          <div className="mini__cabeca">
            <span className="mini__avatar">
              {tipo === 'perfil-aluno' && <Selo cor={cor} estilo={{ top: -6, right: -6 }} />}
            </span>
            <div className="mini__textos"><Linha w="50%" /><Linha w="70%" /></div>
          </div>
          <div className="mini__card"><span className="mini__rotulo">Telefone</span></div>
          <div className="mini__card mini__card--destaque" data-cor={tipo === 'perfil-treinador' ? cor : undefined}>
            <Icone nome="monitor" tamanho={16} />
            <span className="mini__rotulo">Aparência</span>
            {tipo === 'perfil-treinador' && <Selo cor={cor} estilo={{ top: -9, right: -9 }} />}
          </div>
          {tipo === 'perfil-treinador' && (
            <div className="mini__amostras">
              <span className="mini__amostra" style={{ background: 'var(--guia-cyan)' }} />
              <span className="mini__amostra mini__amostra--ativa" style={{ background: 'var(--guia-lime)' }} />
            </div>
          )}
          <div className="mini__card">
            <Icone nome="cadeado" tamanho={16} />
            <span className="mini__rotulo">Segurança: trocar senha</span>
          </div>
        </>
      )}
      {tipo === 'hoje' && (
        <>
          <div className="mini__cabeca">
            <span className="mini__avatar" />
            <div className="mini__textos"><Linha w="55%" /></div>
          </div>
          <div className="mini__duas">
            <div className="mini__card mini__card--destaque" data-cor={cor}>
              <Icone nome="check" tamanho={16} />
              <span className="mini__rotulo">Confirmados</span>
              <Selo cor={cor} estilo={{ top: -9, right: -9 }} />
            </div>
            <div className="mini__card">
              <Icone nome="fila" tamanho={16} />
              <span className="mini__rotulo">Fila</span>
            </div>
          </div>
          <div className="mini__card">
            <Icone nome="calendario" tamanho={16} />
            <div className="mini__textos"><Linha w="50%" /></div>
          </div>
        </>
      )}
      {tipo === 'chamada' && (
        <>
          {[0, 1, 2].map((i) => (
            <div key={i} className="mini__card">
              <span className="mini__avatar mini__avatar--peq" />
              <div className="mini__textos"><Linha w="40%" /></div>
              <Chip texto="Compareceu" destaque={i === 0} cor={cor} />
              <Chip texto="Faltou" cor={cor} />
              {i === 0 && <Selo cor={cor} estilo={{ top: -9, right: -9 }} />}
            </div>
          ))}
        </>
      )}
      {tipo === 'turmas' && (
        <>
          <div className="mini__grade">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mini__card mini__card--pequeno"><Linha w="70%" /></div>
            ))}
          </div>
          <div className="mini__card mini__card--destaque" data-cor={cor}>
            <Icone nome="mais" tamanho={16} />
            <span className="mini__rotulo">Nova turma</span>
            <Selo cor={cor} estilo={{ top: -9, right: -9 }} />
          </div>
        </>
      )}
      {tipo === 'treinos' && (
        <>
          <div className="mini__card mini__card--bloco">
            <Linha w="90%" /><Linha w="75%" /><Linha w="82%" />
          </div>
          <div className="mini__alinhar-direita">
            <Chip texto="Publicar" destaque cor={cor} />
            <Selo cor={cor} estilo={{ top: -9, right: -6 }} />
          </div>
        </>
      )}
      {tipo === 'alunos' && (
        <>
          <div className="mini__alinhar-direita">
            <Chip texto="Convidar aluno" destaque cor={cor} />
            <Selo cor={cor} estilo={{ top: -9, right: -6 }} />
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="mini__card">
              <span className="mini__avatar mini__avatar--peq" />
              <div className="mini__textos"><Linha w="45%" /></div>
              <Chip texto={i === 0 ? 'Ativo' : 'Inativo'} cor={cor} />
            </div>
          ))}
        </>
      )}
    </div>
  )
}
