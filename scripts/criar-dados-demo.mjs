// Povoa o banco com alunos, turmas e um treino fictícios, pra apresentar o app funcionando
// (dashboard com números reais, Chamada com gente pra marcar presença, Turmas preenchidas).
// Tudo que este script cria fica registrado em scripts/.dados-demo.json; "--remover" apaga
// exatamente essas linhas (e só essas — nunca toca em contas ou turmas que não vieram daqui).
//
// Uso:
//   node scripts/criar-dados-demo.mjs <arquivo .env>            # cria os dados
//   node scripts/criar-dados-demo.mjs <arquivo .env> --remover  # desfaz (apaga o que foi criado)
//
// O .env precisa de SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (restaurar-segredos.ps1).
import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = path.dirname(fileURLToPath(import.meta.url))
const MANIFESTO = path.join(DIR, '.dados-demo.json')
const DOMINIO = '@demo.ra-funcional.local'

const [arquivoEnv, flag] = process.argv.slice(2)
if (!arquivoEnv) {
  console.error('Uso: node scripts/criar-dados-demo.mjs <arquivo .env> [--remover]')
  process.exit(1)
}
config({ path: arquivoEnv })

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !url.includes('mixrbjskhftungppggow')) {
  console.error('Recusado: SUPABASE_URL não aponta para o projeto ra-funcional-dev.')
  process.exit(1)
}
const admin = createClient(url, serviceKey, { auth: { persistSession: false } })

if (flag === '--remover') {
  if (!existsSync(MANIFESTO)) { console.log('Nada pra remover (manifesto não existe).'); process.exit(0) }
  const m = JSON.parse(readFileSync(MANIFESTO, 'utf8'))
  for (const id of m.sessaoIds ?? []) {
    const { error } = await admin.from('sessoes').delete().eq('id', id)
    if (error) console.error('falhou ao remover sessão', id, error.message)
  }
  for (const t of m.turmaIds ?? []) {
    const { error } = await admin.from('turmas').delete().eq('id', t)
    if (error) console.error('falhou ao remover turma', t, error.message)
  }
  for (const id of m.treinoIds ?? []) {
    const { error } = await admin.from('treinos').delete().eq('id', id)
    if (error) console.error('falhou ao remover treino', id, error.message)
  }
  for (const id of m.alunoIds ?? []) {
    const { error } = await admin.auth.admin.deleteUser(id)
    if (error) console.error('falhou ao remover aluno', id, error.message)
  }
  unlinkSync(MANIFESTO)
  console.log(`Removido: ${m.alunoIds?.length ?? 0} alunos, ${m.turmaIds?.length ?? 0} turmas, ${m.treinoIds?.length ?? 0} treino(s).`)
  process.exit(0)
}

if (existsSync(MANIFESTO)) {
  console.error('Já existe scripts/.dados-demo.json — rode com --remover antes de criar de novo.')
  process.exit(1)
}

const ALFABETO = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const senha = () => Array.from(randomBytes(12), (b) => ALFABETO[b % ALFABETO.length]).join('')

const ALUNOS = [
  { nome: 'Camila Rocha', telefone: '(11) 98001-1001', plano: 3 },
  { nome: 'Diego Ferreira', telefone: '(11) 98001-1002', plano: 2 },
  { nome: 'Juliana Prado', telefone: '(11) 98001-1003', plano: 5 },
  { nome: 'Marcos Teixeira', telefone: '(11) 98001-1004', plano: null },
  { nome: 'Patrícia Nunes', telefone: '(11) 98001-1005', plano: 4 },
  { nome: 'Thiago Martins', telefone: '(11) 98001-1006', plano: 2 },
]

const TURMAS = [
  { nome: 'Funcional', dia_semana: 1, hora_inicio: '07:00', duracao_min: 60, vagas: 10 },
  { nome: 'Yoga', dia_semana: 3, hora_inicio: '18:00', duracao_min: 50, vagas: 8 },
  { nome: 'HIIT', dia_semana: 5, hora_inicio: '19:00', duracao_min: 45, vagas: 12 },
]

// Vídeo opcional: passe uma URL de verdade como 2º argumento, no lugar de --remover
// (este script nunca inventa um link).
const videoUrl = flag && flag !== '--remover' ? flag : null

const alunoIds = []
for (const a of ALUNOS) {
  const email = `${a.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '.')}${DOMINIO}`
  const { data, error } = await admin.auth.admin.createUser({ email, password: senha(), email_confirm: true })
  if (error) throw error
  const id = data.user.id
  // Não existe trigger que crie a linha em "perfis" ao criar o usuário no Auth — é preciso inserir.
  const { error: e2 } = await admin.from('perfis')
    .upsert({ id, nome: a.nome, telefone: a.telefone, papel: 'aluno', ativo: true, plano_aulas_semana: a.plano, is_demo: true }, { onConflict: 'id' })
  if (e2) throw e2
  alunoIds.push(id)
  console.log(`Aluno: ${a.nome} (${email})`)
}

const turmaIds = []
for (const t of TURMAS) {
  const { data, error } = await admin.from('turmas').insert({ ...t, ativa: true, is_demo: true }).select('id').single()
  if (error) throw error
  turmaIds.push(data.id)
  console.log(`Turma: ${t.nome}`)
}

const { error: eSessoes } = await admin.rpc('gerar_sessoes')
if (eSessoes) console.error('Aviso: gerar_sessoes falhou —', eSessoes.message, '(as turmas foram criadas; o cron diário ainda gera as aulas)')
else console.log('Aulas geradas a partir das turmas novas.')

// Data de "hoje" no fuso do estúdio (não UTC): gerar_sessoes só cobre o dia da semana de cada
// turma, que pode não ser hoje — por isso criamos também uma aula avulsa pra hoje aparecer
// na hora no Início (e ser onde o treino do dia e o vídeo ficam visíveis).
const dataTreino = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
const sessaoIds = []
{
  const { data, error } = await admin.from('sessoes').insert({
    turma_id: turmaIds[0],
    inicia_em: `${dataTreino}T18:30:00-03:00`,
    vagas: TURMAS[0].vagas,
  }).select('id').single()
  if (error) console.error('Aviso: não consegui criar a aula de hoje —', error.message)
  else {
    sessaoIds.push(data.id)
    console.log(`Aula extra hoje às 18:30 (${TURMAS[0].nome}), pra aparecer no Início na hora.`)
  }
}

const treinoIds = []
{
  const { data, error } = await admin.from('treinos').insert({
    data: dataTreino,
    titulo: 'Corpo inteiro — intensidade moderada',
    descricao: '4 séries: 12 agachamentos, 10 flexões, 15 afundos (cada perna), 30s de prancha. Descanse 1 min entre as séries.',
    video_url: videoUrl,
    publicado_em: new Date().toISOString(),
    is_demo: true,
  }).select('id').single()
  if (error) throw error
  treinoIds.push(data.id)
  console.log(`Treino: publicado em ${dataTreino}${videoUrl ? ' (com vídeo)' : ' (sem vídeo — passe a URL como 3º argumento se quiser)'}`)
}

writeFileSync(MANIFESTO, JSON.stringify({ alunoIds, turmaIds, sessaoIds, treinoIds }, null, 2))
console.log(`\nPronto. Para desfazer: node scripts/criar-dados-demo.mjs ${arquivoEnv} --remover`)
