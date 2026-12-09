export interface PontoLinha {
  /** Rótulo curto embaixo do ponto (ex.: "10/11"). */
  rotulo: string
  /** Valor do ponto (altura na escala 0–maximo). */
  valor: number
  /** Texto lido por leitor de tela. */
  texto: string
  /** Ponto mais recente (destaque). */
  atual?: boolean
}

const LARGURA = 320
const ALTURA = 125
const MARGEM_ESQUERDA = 24
// Pouquíssima margem à direita (só o raio do ponto, pra não cortar o círculo): a grade já ia
// até o fim (x2=LARGURA), mas o último ponto parava antes — a linha "não chegava no final".
const MARGEM_DIREITA = 5
const TOPO = 10
const BASE = 101

/** Gráfico de linha/área em SVG (sem dependência). Cada ponto tem seu valor lido por texto, não só pelo desenho. */
export function GraficoLinha({ pontos, maximo, legenda, sufixo = '', nomeSerie, marco, rotuloMarco }: {
  pontos: PontoLinha[]
  maximo: number
  legenda: string
  /** Texto após o número (ex.: "%"). */
  sufixo?: string
  /** Quando dado, mostra uma legenda (bolinha + nome) acima do gráfico. */
  nomeSerie?: string
  /** Linha de referência tracejada (ex.: o plano semanal do aluno). */
  marco?: number | null
  /** Texto abaixo do gráfico para o marco (padrão: "Meta: {marco}{sufixo}"). */
  rotuloMarco?: string
}) {
  if (pontos.length === 0) {
    return <p className="grafico-linha__vazio">Ainda não há dados nesse período.</p>
  }

  const topo = Math.max(maximo, 1)
  const passo = pontos.length > 1 ? (LARGURA - MARGEM_ESQUERDA - MARGEM_DIREITA) / (pontos.length - 1) : 0
  const coords = pontos.map((p, i) => ({
    x: MARGEM_ESQUERDA + passo * i,
    y: BASE - Math.min(1, p.valor / topo) * (BASE - TOPO),
    ponto: p,
  }))
  const linha = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ')
  const primeiro = coords[0]
  const ultimo = coords[coords.length - 1]
  const area = primeiro && ultimo ? `${linha} L${ultimo.x},${BASE} L${primeiro.x},${BASE} Z` : linha
  const yMarco = marco ? BASE - Math.min(1, marco / topo) * (BASE - TOPO) : null
  // Com muitos pontos (ex.: 30 dias), rotular todo mundo vira ilegível — mostra só alguns,
  // sempre espaçados, mais o mais recente; os pontos no desenho continuam todos, um por dia.
  const passoRotulo = Math.max(1, Math.ceil(pontos.length / 8))

  return (
    <figure className="grafico-linha">
      {nomeSerie && (
        <p className="grafico-linha__legenda"><span className="grafico-linha__amostra" aria-hidden="true" /> {nomeSerie}</p>
      )}
      <svg className="grafico-linha__svg" role="img" aria-label={legenda} viewBox={`0 0 ${LARGURA} ${ALTURA}`}>
        {[0, 0.5, 1].map((f) => (
          <text key={f} className="grafico-linha__eixo" x={0} y={BASE - f * (BASE - TOPO) - 2}>{Math.round(topo * f)}{sufixo}</text>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} className="grafico-linha__grade" x1={MARGEM_ESQUERDA} x2={LARGURA} y1={BASE - f * (BASE - TOPO)} y2={BASE - f * (BASE - TOPO)} />
        ))}
        {yMarco !== null && (
          <line className="grafico-linha__marco" x1={MARGEM_ESQUERDA} x2={LARGURA} y1={yMarco} y2={yMarco} />
        )}
        <path className="grafico-linha__area" d={area} />
        <path className="grafico-linha__traco" d={linha} />
        {coords.map((c, i) => (
          <circle key={`${c.ponto.rotulo}-${i}`} className={`grafico-linha__ponto ${c.ponto.atual ? 'grafico-linha__ponto--atual' : ''}`}
            cx={c.x} cy={c.y} r={c.ponto.atual ? 4.5 : 3}>
            <title>{c.ponto.texto}</title>
          </circle>
        ))}
      </svg>
      <ul className="grafico-linha__rotulos" aria-hidden="true">
        {pontos.map((p, i) => (
          <li key={`${p.rotulo}-${i}`} className={p.atual ? 'grafico-linha__rotulo--atual' : ''}>
            {(i % passoRotulo === 0 || i === pontos.length - 1) && <>{p.valor}{sufixo}<br />{p.rotulo}</>}
          </li>
        ))}
      </ul>
      {marco ? (
        <figcaption className="grafico-linha__marco-legenda">
          <span className="grafico-linha__marco-traco" aria-hidden="true" /> {rotuloMarco ?? `Meta: ${marco}${sufixo}`}
        </figcaption>
      ) : null}
      <ul className="sr-only">
        {pontos.map((p, i) => <li key={`${p.rotulo}-${i}`}>{p.texto}</li>)}
      </ul>
    </figure>
  )
}
