// Captura telas reais do app (local, http://localhost:5173) pro guia em PDF do Rafael.
// Usa o Chrome já instalado na máquina via puppeteer-core (não baixa navegador).
// Uso: node scripts/capturar-telas-guia.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = 'http://localhost:5173'
const SAIDA = path.resolve('docs/guia-rafael/capturas')
mkdirSync(SAIDA, { recursive: true })

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844, isMobile: true, hasTouch: true }

async function entrar(page, identificador, senha) {
  await page.goto(`${BASE}/entrar`, { waitUntil: 'networkidle0' })
  await page.waitForSelector('input[type="text"], input[type="email"]')
  const campoLogin = await page.$('input[type="text"], input[type="email"]')
  await campoLogin.type(identificador)
  const campoSenha = await page.$('input[type="password"]')
  await campoSenha.type(senha)
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle0' }),
    page.click('button[type="submit"]'),
  ])
}

async function capturar(page, rota, nome, { viewport = DESKTOP, espera = 600 } = {}) {
  await page.setViewport(viewport)
  if (page.url() !== `${BASE}${rota}`) {
    await page.goto(`${BASE}${rota}`, { waitUntil: 'networkidle0' })
  }
  await new Promise((r) => setTimeout(r, espera))
  await page.screenshot({ path: path.join(SAIDA, `${nome}.png`) })
  console.log(`Capturado: ${nome}.png`)
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

try {
  // --- Treinador (Rafael) ---
  const ctxTreinador = await browser.createBrowserContext()
  const pt = await ctxTreinador.newPage()
  await entrar(pt, 'rafael', process.env.SENHA_TREINADOR)
  await capturar(pt, '/treinador', 'treinador-hoje-desktop')
  await capturar(pt, '/treinador/chamada', 'treinador-chamada-desktop')
  await capturar(pt, '/treinador/turmas', 'treinador-turmas-desktop')
  await capturar(pt, '/treinador/treinos', 'treinador-treinos-desktop')
  await capturar(pt, '/treinador/alunos', 'treinador-alunos-desktop')
  await capturar(pt, '/treinador/perfil', 'treinador-perfil-desktop')
  await capturar(pt, '/treinador', 'treinador-hoje-mobile', { viewport: MOBILE })
  await capturar(pt, '/treinador/chamada', 'treinador-chamada-mobile', { viewport: MOBILE })
  await pt.close()
  await ctxTreinador.close()

  // --- Aluno (Ana) ---
  const ctxAluno = await browser.createBrowserContext()
  const pa = await ctxAluno.newPage()
  await entrar(pa, 'ana.dev@ra-funcional.local', process.env.SENHA_ALUNO)
  await capturar(pa, '/', 'aluno-inicio-desktop')
  await capturar(pa, '/agenda', 'aluno-agenda-desktop')
  await capturar(pa, '/minhas-aulas', 'aluno-minhas-aulas-desktop')
  await capturar(pa, '/perfil', 'aluno-perfil-desktop')
  await capturar(pa, '/', 'aluno-inicio-mobile', { viewport: MOBILE })
  await capturar(pa, '/agenda', 'aluno-agenda-mobile', { viewport: MOBILE })
  await pa.close()
  await ctxAluno.close()
} finally {
  await browser.close()
}
console.log('\nPronto. Capturas em docs/guia-rafael/capturas/')
