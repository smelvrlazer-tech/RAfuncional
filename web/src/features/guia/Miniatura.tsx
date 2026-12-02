export type TipoMiniatura =
  | 'inicio-aluno' | 'agenda' | 'minhas-aulas' | 'perfil-aluno'
  | 'hoje' | 'chamada' | 'turmas' | 'treinos' | 'alunos' | 'perfil-treinador'

type Cor = 'cyan' | 'lime'

/** Peças de "wireframe" reaproveitadas em todas as miniaturas: barra de texto, cartão, círculo. */
function Barra({ x, y, w, h = 6, tom = 'linha' }: { x: number; y: number; w: number; h?: number; tom?: 'linha' | 'forte' }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} style={{ fill: tom === 'forte' ? 'var(--guia-muted)' : 'var(--guia-border)' }} />
}
function Caixa({ x, y, w, h, destaque = false, acento }: { x: number; y: number; w: number; h: number; destaque?: boolean; acento: string }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx={7}
      style={{ fill: destaque ? `color-mix(in srgb, ${acento} 16%, var(--guia-surface))` : 'var(--guia-surface-elevada)', stroke: destaque ? acento : 'var(--guia-border)', strokeWidth: destaque ? 1.5 : 1 }} />
  )
}
function Bolha({ cx, cy, r = 7, destaque = false, acento }: { cx: number; cy: number; r?: number; destaque?: boolean; acento: string }) {
  return <circle cx={cx} cy={cy} r={r} style={{ fill: destaque ? acento : 'var(--guia-border)' }} />
}
/** Seta pontilhada + número: o único "destaque" apontado em cada miniatura, ligando a explicação à tela real. */
function Chamada({ x, y, numero, acento }: { x: number; y: number; numero: number; acento: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={9} style={{ fill: acento }} />
      <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight={700} style={{ fill: 'var(--guia-bg)' }}>{numero}</text>
    </g>
  )
}
function Linha({ x1, y1, x2, y2, acento }: { x1: number; y1: number; x2: number; y2: number; acento: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: acento, strokeWidth: 1.5, strokeDasharray: '3 3' }} />
}

export function Miniatura({ tipo, cor }: { tipo: TipoMiniatura; cor: Cor }) {
  const acento = cor === 'cyan' ? 'var(--guia-cyan)' : 'var(--guia-lime)'
  return (
    <svg className="miniatura-guia" viewBox="0 0 240 132" role="presentation" aria-hidden="true">
      <rect x={2} y={2} width={236} height={128} rx={10} style={{ fill: 'var(--guia-surface)', stroke: 'var(--guia-border)' }} />
      {tipo === 'inicio-aluno' && (
        <>
          <Barra x={16} y={16} w={70} />
          <Barra x={16} y={28} w={40} />
          <Caixa x={16} y={42} w={208} h={34} destaque acento={acento} />
          <Bolha cx={32} cy={59} r={8} destaque acento={acento} />
          <Barra x={48} y={52} w={90} />
          <Barra x={48} y={62} w={60} />
          <Caixa x={16} y={86} w={100} h={30} acento={acento} />
          <Caixa x={124} y={86} w={100} h={30} acento={acento} />
          <Linha x1={196} y1={30} x2={210} y2={46} acento={acento} />
          <Chamada x={196} y={28} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'agenda' && (
        <>
          {Array.from({ length: 7 }).map((_, i) => (
            <Caixa key={i} x={16 + i * 29.7} y={16} w={24} h={26} destaque={i === 3} acento={acento} />
          ))}
          <Caixa x={16} y={52} w={208} h={24} acento={acento} />
          <Bolha cx={30} cy={64} r={6} acento={acento} />
          <Barra x={44} y={61} w={80} />
          <Caixa x={178} y={56} w={38} h={16} destaque acento={acento} />
          <Caixa x={16} y={84} w={208} h={24} acento={acento} />
          <Bolha cx={30} cy={96} r={6} acento={acento} />
          <Barra x={44} y={93} w={80} />
          <Linha x1={197} y1={70} x2={210} y2={54} acento={acento} />
          <Chamada x={197} y={72} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'minhas-aulas' && (
        <>
          <Caixa x={16} y={16} w={64} h={20} destaque acento={acento} />
          <Caixa x={88} y={16} w={64} h={20} acento={acento} />
          <Caixa x={160} y={16} w={64} h={20} acento={acento} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Caixa x={16} y={46 + i * 26} w={208} h={20} acento={acento} />
              <Bolha cx={30} cy={56 + i * 26} r={6} acento={acento} />
              <Barra x={44} y={53 + i * 26} w={100} />
            </g>
          ))}
          <Linha x1={48} y1={14} x2={48} y2={6} acento={acento} />
          <Chamada x={48} y={6} numero={1} acento={acento} />
        </>
      )}
      {(tipo === 'perfil-aluno' || tipo === 'perfil-treinador') && (
        <>
          <Bolha cx={34} cy={32} r={18} destaque acento={acento} />
          <Barra x={62} y={22} w={90} />
          <Barra x={62} y={34} w={70} />
          <Caixa x={16} y={60} w={208} h={18} acento={acento} />
          <Caixa x={16} y={84} w={208} h={18} acento={acento} />
          {tipo === 'perfil-treinador' && (
            <>
              <Bolha cx={28} cy={116} r={8} acento={acento} />
              <Bolha cx={50} cy={116} r={8} destaque acento={acento} />
              <Linha x1={50} y1={108} x2={60} y2={96} acento={acento} />
              <Chamada x={50} y={106} numero={1} acento={acento} />
            </>
          )}
          {tipo === 'perfil-aluno' && (
            <>
              <Linha x1={48} y1={22} x2={62} y2={10} acento={acento} />
              <Chamada x={48} y={20} numero={1} acento={acento} />
            </>
          )}
        </>
      )}
      {tipo === 'hoje' && (
        <>
          <Bolha cx={28} cy={24} r={12} acento={acento} />
          <Barra x={46} y={18} w={80} />
          <Barra x={46} y={28} w={50} />
          <Caixa x={16} y={46} w={100} h={32} destaque acento={acento} />
          <Caixa x={124} y={46} w={100} h={32} acento={acento} />
          <Caixa x={16} y={86} w={208} h={28} acento={acento} />
          <Bolha cx={30} cy={100} r={6} acento={acento} />
          <Barra x={44} y={97} w={120} />
          <Linha x1={66} y1={44} x2={80} y2={34} acento={acento} />
          <Chamada x={66} y={42} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'chamada' && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Caixa x={16} y={16 + i * 32} w={208} h={24} acento={acento} />
              <Bolha cx={30} cy={28 + i * 32} r={7} acento={acento} />
              <Barra x={46} y={25 + i * 32} w={90} />
              <Bolha cx={186} cy={28 + i * 32} r={8} destaque={i === 0} acento={acento} />
              <Bolha cx={206} cy={28 + i * 32} r={8} acento={acento} />
            </g>
          ))}
          <Linha x1={186} y1={18} x2={186} y2={6} acento={acento} />
          <Chamada x={186} y={6} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'turmas' && (
        <>
          {Array.from({ length: 6 }).map((_, i) => (
            <Caixa key={i} x={16 + (i % 3) * 70} y={16 + Math.floor(i / 3) * 44} w={62} h={36} acento={acento} />
          ))}
          <Bolha cx={216} cy={20} r={10} destaque acento={acento} />
          <Linha x1={216} y1={32} x2={216} y2={44} acento={acento} />
          <Chamada x={216} y={46} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'treinos' && (
        <>
          <Caixa x={16} y={16} w={208} h={66} acento={acento} />
          <Barra x={28} y={28} w={184} />
          <Barra x={28} y={40} w={160} />
          <Barra x={28} y={52} w={170} />
          <Barra x={28} y={64} w={120} />
          <Caixa x={150} y={92} w={74} h={22} destaque acento={acento} />
          <Linha x1={187} y1={90} x2={187} y2={78} acento={acento} />
          <Chamada x={187} y={76} numero={1} acento={acento} />
        </>
      )}
      {tipo === 'alunos' && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Caixa x={16} y={16 + i * 32} w={208} h={24} acento={acento} />
              <Bolha cx={30} cy={28 + i * 32} r={7} acento={acento} />
              <Barra x={46} y={25 + i * 32} w={110} />
              <rect x={188} y={22 + i * 32} width={24} height={12} rx={6} style={{ fill: i === 1 ? acento : 'var(--guia-border)' }} />
              <circle cx={i === 1 ? 206 : 194} cy={28 + i * 32} r={5} style={{ fill: 'var(--guia-surface)' }} />
            </g>
          ))}
          <Linha x1={200} y1={48} x2={212} y2={60} acento={acento} />
          <Chamada x={212} y={62} numero={1} acento={acento} />
        </>
      )}
    </svg>
  )
}
