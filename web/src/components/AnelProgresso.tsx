/** Anel de progresso circular (0–100%). Compartilhado entre o app do aluno e o do treinador. */
export function AnelProgresso({ percentual, rotuloAria }: { percentual: number; rotuloAria: string }) {
  const raio = 34
  const comprimento = 2 * Math.PI * raio
  return (
    <svg className="anel" viewBox="0 0 80 80" role="img" aria-label={rotuloAria}>
      <circle cx="40" cy="40" r={raio} className="anel__fundo" />
      <circle cx="40" cy="40" r={raio} className="anel__valor" strokeDasharray={`${(percentual / 100) * comprimento} ${comprimento}`}
        transform="rotate(-90 40 40)" />
      <text x="40" y="46" textAnchor="middle" className="anel__texto">{percentual}%</text>
    </svg>
  )
}
