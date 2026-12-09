import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GraficoLinha } from '../../../components/GraficoLinha'
import { Icone } from '../../../components/Icone'
import {
  buscarAlunosAtencao, buscarEstudioDiario, buscarEstudioSemanal,
  type AlunoEmAtencao, type DiaEstudio, type SemanaEstudio,
} from './api'
import { alunosAtencaoDemo, estudioDiarioDemo, estudioSemanalDemo } from './demo'

const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0)

const MOTIVO: Record<AlunoEmAtencao['motivo'], (a: AlunoEmAtencao) => string> = {
  faltas: (a) => `${a.faltas_30d} faltas em 30 dias`,
  afastado: (a) => `Sem aula há ${a.dias_sem_aula} dias`,
  faltas_e_afastado: (a) => `${a.faltas_30d} faltas em 30 dias · sem aula há ${a.dias_sem_aula} dias`,
}
/** Vermelho só quando os dois problemas se somam; os outros casos ficam em amarelo (atenção, não alarme). */
const SEVERIDADE: Record<AlunoEmAtencao['motivo'], 'perigo' | 'aviso'> = {
  faltas: 'aviso',
  afastado: 'aviso',
  faltas_e_afastado: 'perigo',
}

/* Períodos curtos mostram um ponto por DIA (precisa da migration 0023); só o de 3 meses continua
 * por SEMANA — com ~90 pontos diários a linha ficaria ilegível, então ali 12 pontos (um por
 * semana) é que fica coerente. Quanto menor o período, menos dias olhando pra trás faz sentido. */
const PERIODOS = [
  { chave: 'semana', rotulo: '1 semana', granularidade: 'dia', valor: 7 },
  { chave: 'mes', rotulo: '1 mês', granularidade: 'dia', valor: 30 },
  { chave: 'trimestre', rotulo: '3 meses', granularidade: 'semana', valor: 12 },
] as const

interface PontoBruto { chave: string; aulas: number; vagas: number; confirmados: number; compareceu: number }

/** "Frequência do estúdio" (ocupação do período escolhido) e "Precisa de atenção". Cada bloco some se a consulta falhar. */
export function FrequenciaEstudio({ demo = false }: { demo?: boolean }) {
  const [periodoChave, setPeriodoChave] = useState<typeof PERIODOS[number]['chave']>('mes')
  const periodoAtual = PERIODOS.find((p) => p.chave === periodoChave) ?? PERIODOS[1]
  const [diario, setDiario] = useState<DiaEstudio[] | null>(null)
  const [semanal, setSemanal] = useState<SemanaEstudio[] | null>(null)
  const [atencao, setAtencao] = useState<AlunoEmAtencao[] | null>(null)

  useEffect(() => {
    if (periodoAtual.granularidade !== 'dia') return
    if (demo) { setDiario(estudioDiarioDemo(periodoAtual.valor)); return }
    let vivo = true
    buscarEstudioDiario(periodoAtual.valor).then((d) => { if (vivo) setDiario(d) }).catch(() => { if (vivo) setDiario([]) })
    return () => { vivo = false }
  }, [periodoAtual.granularidade, periodoAtual.valor, demo])

  useEffect(() => {
    if (periodoAtual.granularidade !== 'semana') return
    if (demo) { setSemanal(estudioSemanalDemo()); return }
    let vivo = true
    buscarEstudioSemanal(periodoAtual.valor).then((s) => { if (vivo) setSemanal(s) }).catch(() => { if (vivo) setSemanal([]) })
    return () => { vivo = false }
  }, [periodoAtual.granularidade, periodoAtual.valor, demo])

  useEffect(() => {
    if (demo) { setAtencao(alunosAtencaoDemo()); return }
    let vivo = true
    // Em erro (ex.: migration ainda não aplicada) fica null — diferente de "veio vazio de
    // verdade" — senão o cartão "tudo certo" apareceria mesmo com a consulta quebrada.
    buscarAlunosAtencao().then((a) => { if (vivo) setAtencao(a) }).catch(() => {})
    return () => { vivo = false }
  }, [demo])

  const brutos: PontoBruto[] | null = periodoAtual.granularidade === 'dia'
    ? diario?.map((d) => ({ chave: d.dia, aulas: d.aulas, vagas: d.vagas, confirmados: d.confirmados, compareceu: d.compareceu })) ?? null
    : semanal?.map((s) => ({ chave: s.semana_inicio, aulas: s.aulas, vagas: s.vagas, confirmados: s.confirmados, compareceu: s.compareceu })) ?? null
  const serie = brutos && brutos.some((b) => b.vagas > 0) ? brutos : null
  // Sempre mostra o cartão (mesmo sem ninguém precisando de atenção agora): assim o layout de
  // duas colunas nunca vira uma coluna só esticando o gráfico — pedido depois do card ficar
  // enorme quando a lista vinha vazia.
  const atencaoPronta = atencao !== null
  if (!serie && !atencaoPronta) return null

  /* Escala do eixo vertical se ajusta ao maior valor real da série (nunca inventa dado,
   * só decide até onde desenhar o eixo) — pedido depois do gráfico ficar achatado com
   * ocupação baixa (0-3%) numa escala fixa de 0-100%. */
  const ESCALAS_EIXO = [5, 10, 25, 50, 75, 100]
  const maiorValor = serie ? Math.max(0, ...serie.map((s) => pct(s.confirmados, s.vagas))) : 0
  const escalaEixo = ESCALAS_EIXO.find((e) => maiorValor <= e) ?? 100
  const porDia = periodoAtual.granularidade === 'dia'

  return (
    <div className="frequencia-estudio">
      {serie && (
        <section className="cartao" aria-labelledby="titulo-freq-estudio">
          <div className="frequencia-estudio__cabeca">
            <h2 className="cartao__titulo" id="titulo-freq-estudio">Frequência do estúdio</h2>
            <label className="frequencia-estudio__periodo">
              <span className="sr-only">Período</span>
              <select value={periodoChave} onChange={(e) => setPeriodoChave(e.target.value as typeof PERIODOS[number]['chave'])}>
                {PERIODOS.map((p) => <option key={p.chave} value={p.chave}>{p.rotulo}</option>)}
              </select>
            </label>
          </div>
          <p className="desempenho__apoio">
            Ocupação das aulas encerradas, por {porDia ? 'dia' : 'semana'} (confirmados sobre vagas, em %).
          </p>
          <GraficoLinha
            legenda={`Ocupação por ${porDia ? 'dia' : 'semana'}, em porcentagem`}
            nomeSerie="Ocupação"
            maximo={escalaEixo}
            sufixo="%"
            pontos={serie.map((s, i) => {
              const ultimo = i === serie.length - 1
              const quando = porDia ? dm(s.chave) : `Semana de ${dm(s.chave)}`
              return {
                rotulo: dm(s.chave),
                valor: pct(s.confirmados, s.vagas),
                atual: ultimo,
                texto: `${quando}: ${pct(s.confirmados, s.vagas)}% de ocupação, ${s.confirmados} de ${s.vagas} vagas em ${s.aulas} aulas${ultimo ? (porDia ? ' (hoje)' : ' (semana atual)') : ''}`,
              }
            })}
          />
        </section>
      )}
      {atencaoPronta && (
        <section className="cartao" aria-labelledby="titulo-atencao">
          <h2 className="cartao__titulo" id="titulo-atencao">Precisa de atenção</h2>
          {atencao!.length === 0 ? (
            <p className="treino__vazio">
              <Icone nome="check" tamanho={22} />
              Nenhum aluno precisando de atenção agora.
            </p>
          ) : (
            <>
              <ul className="atencao">
                {atencao!.map((a) => (
                  <li key={a.aluno_id} className={`atencao__item atencao__item--${SEVERIDADE[a.motivo]}`}>
                    <span className={`atencao__selo atencao__selo--${SEVERIDADE[a.motivo]}`} aria-hidden="true">
                      <Icone nome="info" tamanho={16} />
                    </span>
                    <span className="atencao__texto">
                      <span className="atencao__nome">{a.nome}</span>
                      <span className="atencao__motivo">{MOTIVO[a.motivo](a)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link to="/treinador/alunos" className="inicio__link">Ver todos os alunos</Link>
            </>
          )}
        </section>
      )}
    </div>
  )
}
