# Reformulação visual do painel do treinador ("Hoje") — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar à tela "Hoje" do treinador (`InicioTreinador.tsx`) o acabamento visual de um dashboard profissional — cards de número com ícone, um gráfico de linha/área real, a agenda do dia como linha do tempo, ações rápidas consolidadas e uma barra lateral mais forte — usando só dados que já existem hoje, sem nenhuma migration nova.

**Architecture:** Dois componentes novos e reutilizáveis (`GraficoLinha` para o gráfico, `CartaoMetrica` para os números) entram no lugar do que já existe em `InicioTreinador.tsx` e `FrequenciaEstudio.tsx`; o resto é CSS novo em cima das classes atuais (`treinador.css`, `simplificacao.css`) e pequenos ajustes de marcação. Uma função nova e trivial (`contarAlunosAtivos`) lê `perfis` direto (mesma tabela que a tela Alunos já lê), sem RPC nova.

**Tech Stack:** React + TypeScript (Vite), CSS puro com os tokens já existentes em `web/src/styles/`. Sem Tailwind, sem biblioteca de gráfico, sem Lucide — tudo com os padrões que o projeto já usa (`Icone.tsx`, tokens de cor/tipografia).

**Spec:** `docs/superpowers/specs/2026-12-01-painel-treinador-reformulacao-design.md`

## Global Constraints

- Identidade visual intocada: só ciano/lima (`--cor-acento*` existentes) e Bebas Neue/Inter. Nenhuma cor ou fonte nova.
- Nenhuma dependência nova (`package.json` não muda).
- Nenhuma migration, RPC ou mudança de regra de negócio. `contarAlunosAtivos` é uma leitura direta já permitida pelo RLS atual (a mesma consulta que `treinador/alunos/api.ts` já faz).
- Escopo só em: `web/src/features/treinador/inicio/`, `web/src/features/treinador/ShellTreinador.tsx`, e os arquivos de estilo que essas telas usam. Não tocar nas outras 5 telas do treinador nem no app do aluno.
- `npx tsc --noEmit` e `npx vitest run` (em `web/`) continuam limpos ao final de cada tarefa.
- Commits em português, rodapé `Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>`.

## Review Focus

- **Sem dados ainda** (estúdio novo, zero semanas de ocupação): o gráfico de linha não pode quebrar com uma lista vazia ou com um único ponto — precisa de um estado vazio claro, não um SVG torto.
- **Um só aluno ativo ou nenhum**: o card "Alunos ativos" precisa mostrar 0 corretamente, sem erro de divisão ou texto estranho no singular/plural.
- **Mais de 5-6 aulas hoje**: a agenda em linha do tempo precisa continuar legível (sem overflow) quando o dia tem muitas turmas, igual já é esperado da lista atual.
- **Celular estreito (375px)**: todo componente novo (card de métrica, linha do tempo, ações rápidas) precisa caber sem rolagem horizontal — é a regra de ouro já documentada no `CLAUDE.md`.
- **Falha ao carregar os dados da semana** (erro de rede): o gráfico de linha precisa se comportar como o `BarrasSemanais` de hoje — sumir em silêncio (como o teste existente de `FrequenciaEstudio` já cobre), não mostrar um gráfico quebrado.

---

### Task 1: Componente de gráfico de linha/área (`GraficoLinha`)

**Files:**
- Create: `web/src/components/GraficoLinha.tsx`
- Create: `web/src/components/GraficoLinha.test.tsx`
- Modify: `web/src/styles/simplificacao.css` (novas classes `.grafico-linha*`, ao lado das `.barras-sem*` existentes)

**Interfaces:**
- Produces: `GraficoLinha({ pontos, maximo, legenda, sufixo }: { pontos: { rotulo: string; valor: number; texto: string; atual?: boolean }[]; maximo: number; legenda: string; sufixo?: string })` — mesma forma de dados que `BarrasSemanais` já recebe (`BarraSemana[]`), para ser um substituto direto.
- Consumes: nada de outro task.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// GraficoLinha.test.tsx
it('desenha um ponto por semana, com o valor acessível por leitor de tela', () => {
  render(<GraficoLinha legenda="Ocupação por semana" maximo={100} sufixo="%"
    pontos={[
      { rotulo: '02/11', valor: 50, texto: 'Semana de 02/11: 50%' },
      { rotulo: '09/11', valor: 75, texto: 'Semana de 09/11: 75% (semana atual)', atual: true },
    ]} />)
  expect(screen.getByRole('img', { name: 'Ocupação por semana' })).toBeInTheDocument()
  expect(screen.getByText('Semana de 09/11: 75% (semana atual)')).toBeInTheDocument()
})

it('sem pontos, mostra um estado vazio em vez de um SVG vazio', () => {
  render(<GraficoLinha legenda="Ocupação por semana" maximo={100} pontos={[]} />)
  expect(screen.getByText(/ainda não há dados/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Rodar e confirmar que falha**

Run: `npx vitest run src/components/GraficoLinha.test.tsx`
Expected: FAIL (`Cannot find module './GraficoLinha'`)

- [ ] **Step 3: Implementar `GraficoLinha`**

SVG com `viewBox` fixo (ex.: `0 0 320 120`), caminho (`<path>`) ligando os pontos (eixo Y = `valor/maximo`), área preenchida com gradiente leve até a base, uma linha de grade horizontal discreta a cada 25%, o ponto `atual` destacado com um círculo maior. Cada ponto tem seu valor e rótulo visíveis em texto (não só no SVG), como o `BarrasSemanais` já faz — a leitura por teclado/leitor de tela não pode depender só do desenho. Quando `pontos.length === 0`, não desenha SVG: mostra um parágrafo "Ainda não há dados nesse período." Respeita `prefers-reduced-motion` (sem animação de entrada do traçado quando ligado).

- [ ] **Step 4: Rodar e confirmar que passa**

Run: `npx vitest run src/components/GraficoLinha.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/src/components/GraficoLinha.tsx web/src/components/GraficoLinha.test.tsx web/src/styles/simplificacao.css
git commit -m "feat(web): componente GraficoLinha (linha/area em SVG, sem dependencia nova)"
```

---

### Task 2: Trocar o gráfico de `FrequenciaEstudio` por `GraficoLinha`

**Files:**
- Modify: `web/src/features/treinador/inicio/FrequenciaEstudio.tsx`
- Modify: `web/src/features/treinador/inicio/FrequenciaEstudio.test.tsx`

**Interfaces:**
- Consumes: `GraficoLinha` do Task 1 (mesmo formato de dados que `BarrasSemanais`, troca direta de import).
- Produces: nada de novo para outros tasks.

- [ ] **Step 1: Atualizar o teste existente**

A asserção de `getByRole('img', { name: /Semana de 09\/11.../ })` muda para bater com o texto exposto pelo `GraficoLinha` (mesmo texto de hoje, só que a leitura é por parágrafo, não por `role=img` por barra — ajustar para `screen.getByText(...)` equivalente). Manter as duas `it(...)` existentes (com dados e "some em silêncio sem a RPC").

- [ ] **Step 2: Rodar e confirmar que falha** (ainda importa `BarrasSemanais`)

Run: `npx vitest run src/features/treinador/inicio/FrequenciaEstudio.test.tsx`
Expected: FAIL na asserção nova

- [ ] **Step 3: Trocar `BarrasSemanais` por `GraficoLinha` em `FrequenciaEstudio.tsx`**

Mesmo mapeamento de `serie` para `pontos` que já existe para `barras` hoje (linha 41-46 do arquivo atual). Mantém a seção "Precisa de atenção" como está.

- [ ] **Step 4: Rodar e confirmar que passa**

Run: `npx vitest run src/features/treinador/inicio/FrequenciaEstudio.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/src/features/treinador/inicio/FrequenciaEstudio.tsx web/src/features/treinador/inicio/FrequenciaEstudio.test.tsx
git commit -m "feat(web): FrequenciaEstudio usa o grafico de linha novo"
```

---

### Task 3: Cards de métrica com ícone + "Alunos ativos"

**Files:**
- Create: `web/src/components/CartaoMetrica.tsx`
- Create: `web/src/components/CartaoMetrica.test.tsx`
- Modify: `web/src/features/treinador/inicio/api.ts` (nova função)
- Modify: `web/src/features/treinador/inicio/InicioTreinador.tsx`
- Modify: `web/src/styles/treinador.css` (`.metricas--quatro` → `.metricas--cinco`, estilo do ícone)

**Interfaces:**
- Produces: `CartaoMetrica({ icone, rotulo, numero, apoio }: { icone: NomeIcone; rotulo: string; numero: ReactNode; apoio: string })`.
- Produces: `contarAlunosAtivos(): Promise<number>` em `inicio/api.ts` — `supabase.from('perfis').select('id', { count: 'exact', head: true }).eq('papel', 'aluno').eq('ativo', true)`, mesmo padrão de `contarPresencas` já existente no mesmo arquivo.
- Consumes: `NomeIcone` de `components/Icone.tsx` (já existe: `pessoas`, `check`, `fila`, `relogio`).

- [ ] **Step 1: Escrever o teste de `CartaoMetrica` que falha**

```tsx
it('mostra icone, rotulo, numero e apoio', () => {
  render(<CartaoMetrica icone="pessoas" rotulo="Alunos ativos" numero={24} apoio="+3 este mês" />)
  expect(screen.getByText('Alunos ativos')).toBeInTheDocument()
  expect(screen.getByText('24')).toBeInTheDocument()
  expect(screen.getByText('+3 este mês')).toBeInTheDocument()
})
```

- [ ] **Step 2: Rodar e confirmar que falha**

Run: `npx vitest run src/components/CartaoMetrica.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implementar `CartaoMetrica`** (cartão com ícone num círculo no canto, número grande em Bebas Neue, rótulo e apoio em Inter — mesma hierarquia tipográfica de `.metrica` hoje, só com o ícone novo)

- [ ] **Step 4: Rodar e confirmar que passa**

Run: `npx vitest run src/components/CartaoMetrica.test.tsx`
Expected: PASS

- [ ] **Step 5: Adicionar `contarAlunosAtivos` em `inicio/api.ts`, usar `CartaoMetrica` nas 5 métricas de `InicioTreinador.tsx`** (as 4 atuais + Alunos ativos), trocando a seção `<section className="metricas metricas--quatro">` atual. `carregar(hoje)` do `InicioTreinador.tsx` ganha `contarAlunosAtivos()` no mesmo `Promise.all` que já busca `relatorio`/`treino`.

- [ ] **Step 5b: Rodar toda a suíte do treinador** para pegar qualquer teste existente que dependia do texto/estrutura antiga das métricas.

Run: `npx vitest run src/features/treinador`
Expected: PASS (ajustar qualquer teste que faltar, nenhum deveria estar fixado numa métrica específica)

- [ ] **Step 6: Commit**

```bash
git add web/src/components/CartaoMetrica.tsx web/src/components/CartaoMetrica.test.tsx web/src/features/treinador/inicio/api.ts web/src/features/treinador/inicio/InicioTreinador.tsx web/src/styles/treinador.css
git commit -m "feat(web): cartoes de metrica com icone e numero novo de alunos ativos"
```

---

### Task 4: "Turmas de hoje" em linha do tempo

**Files:**
- Modify: `web/src/features/treinador/inicio/InicioTreinador.tsx` (marcação da lista `turmas-hoje`)
- Modify: `web/src/styles/treinador.css` (`.turmas-hoje` ganha a linha vertical e os marcadores)

**Interfaces:** nenhuma nova — mesmo dado (`aulas`, `estadoAula`, `Chip`) já usado hoje.

- [ ] **Step 1:** Não há teste de unidade dedicado para este bloco hoje (verificado: nenhum `InicioTreinador.test.tsx`). Adicionar uma verificação manual no navegador local é o teste deste task (ver Step 3).

- [ ] **Step 2: Ajustar a marcação de `<ul className="turmas-hoje">`** para incluir um marcador de linha do tempo por item (um ponto + linha conectando ao próximo, via `::before`/`::after` em CSS, sem novo elemento React) mantendo `Chip` e o botão "Chamada/Abrir" como estão.

- [ ] **Step 3: Verificação visual** no preview local (`http://localhost:5173`, logado como treinador): celular (375px) e computador (1440px), com 0, 1 e 3+ aulas no dia (usar os dados de teste existentes ou o seed).

- [ ] **Step 4: Commit**

```bash
git add web/src/features/treinador/inicio/InicioTreinador.tsx web/src/styles/treinador.css
git commit -m "feat(web): Turmas de hoje em linha do tempo"
```

---

### Task 5: Ações rápidas consolidadas

**Files:**
- Create: `web/src/features/treinador/inicio/AcoesRapidas.tsx`
- Create: `web/src/features/treinador/inicio/AcoesRapidas.test.tsx`
- Modify: `web/src/features/treinador/inicio/InicioTreinador.tsx`
- Modify: `web/src/styles/treinador.css`

**Interfaces:**
- Produces: `AcoesRapidas({ temTreinoHoje }: { temTreinoHoje: boolean })` — quatro links/rota: Nova turma (`/treinador/turmas`), Treino de hoje (`/treinador/treinos`, rótulo muda conforme `temTreinoHoje`), Chamada (`/treinador/chamada`), Ver alunos (`/treinador/alunos`).

- [ ] **Step 1: Escrever o teste que falha**

```tsx
it('lista as quatro acoes com os destinos certos', () => {
  render(<MemoryRouter><AcoesRapidas temTreinoHoje={false} /></MemoryRouter>)
  expect(screen.getByRole('link', { name: /Nova turma/ })).toHaveAttribute('href', '/treinador/turmas')
  expect(screen.getByRole('link', { name: /Cadastrar treino/ })).toHaveAttribute('href', '/treinador/treinos')
  expect(screen.getByRole('link', { name: /Chamada/ })).toHaveAttribute('href', '/treinador/chamada')
  expect(screen.getByRole('link', { name: /Ver alunos/ })).toHaveAttribute('href', '/treinador/alunos')
})
```

- [ ] **Step 2: Rodar e confirmar que falha**

- [ ] **Step 3: Implementar `AcoesRapidas`** (fileira de 4 cartões pequenos com ícone, igual ao estilo "Ações rápidas" da referência, mas com as rotas reais do app)

- [ ] **Step 4: Rodar e confirmar que passa**

- [ ] **Step 5: Encaixar `<AcoesRapidas temTreinoHoje={!!dados?.treino} />` em `InicioTreinador.tsx`**, removendo os botões que hoje ficam soltos dentro dos cartões "Turmas de hoje"/"Treino de hoje" quando duplicarem a ação (manter o link do cartão "Treino de hoje" só se o texto do cartão continuar fazendo sentido sem ele — decisão de quem implementa).

- [ ] **Step 6: Commit**

```bash
git add web/src/features/treinador/inicio/AcoesRapidas.tsx web/src/features/treinador/inicio/AcoesRapidas.test.tsx web/src/features/treinador/inicio/InicioTreinador.tsx web/src/styles/treinador.css
git commit -m "feat(web): acoes rapidas consolidadas na tela Hoje"
```

---

### Task 6: Sidebar — estado ativo mais forte + rodapé do treinador

**Files:**
- Modify: `web/src/features/treinador/ShellTreinador.tsx`
- Modify: `web/src/styles/treinador.css`

**Interfaces:** usa `Avatar` (já existe em `components/Basicos.tsx`) com `perfil.foto_url`/`perfil.nome`.

- [ ] **Step 1: Atualizar `ShellTreinador.test.tsx` só se necessário** — os testes atuais consultam por `role=link`/`aria-current`/classe `active`; adicionar o rodapé não deve quebrá-los, mas rodar antes de mexer para confirmar a base:

Run: `npx vitest run src/features/treinador/ShellTreinador.test.tsx`
Expected: PASS (linha de base)

- [ ] **Step 2: No computador, dar ao `.lateral__item.active` um fundo sólido no tom do acento** (em vez de só o traço embaixo), igual ao tratamento que o celular já usa (`background: var(--cor-superficie-2); box-shadow: inset 3px 0 0 var(--cor-acento)` — ajustar para o contexto `.sup-escura` do computador).

- [ ] **Step 3: Adicionar, abaixo de `.lateral__nav` e acima de `.lateral__sair`, um rodapé com `<Avatar nome={perfil?.nome} foto={perfil?.foto_url} />` + nome + "Personal Trainer"**, e um pequeno cartão com uma frase curta (ex.: "Disciplina gera resultados!") — só visível no computador (`@media (min-width:900px)`), para não competir por espaço com a navegação no celular.

- [ ] **Step 4: Rodar os testes de novo**

Run: `npx vitest run src/features/treinador/ShellTreinador.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/src/features/treinador/ShellTreinador.tsx web/src/styles/treinador.css
git commit -m "feat(web): barra lateral do treinador com estado ativo mais forte e rodape"
```

---

### Task 7: Verificação final, documentação e envio

**Files:**
- Modify: `docs/PROJETO.md` (registro da reformulação, igual ao padrão das entradas anteriores)

- [ ] **Step 1: Rodar a suíte inteira**

Run: `cd web && npx tsc --noEmit && npx vitest run`
Expected: PASS (só a falha conhecida e não relacionada de `Turmas.test.tsx`, dependente do dia da semana, pode continuar)

- [ ] **Step 2: Build de produção**

Run: `cd web && npm run build`
Expected: builda sem erro

- [ ] **Step 3: Verificação visual ao vivo** no preview local, logado como treinador: tela Hoje em 375px e em 1440px, conferindo os 5 cards, o gráfico de linha, a linha do tempo, as ações rápidas e a barra lateral.

- [ ] **Step 4: Atualizar `docs/PROJETO.md`** com uma entrada curta em "Já feito" descrevendo a reformulação e citando este plano.

- [ ] **Step 5: Commit e push**

```bash
git add docs/PROJETO.md
git commit -m "docs: registra a reformulacao visual da tela Hoje do treinador"
git push origin main
```

---

## Self-Review

1. **Cobertura do spec:** cards com ícone (Task 3), gráfico real (Tasks 1-2), linha do tempo (Task 4), ações rápidas (Task 5), sidebar/rodapé (Task 6) — as 6 mudanças do design doc estão todas cobertas. As exclusões (Avaliações, Exercícios, Relatórios novo, Performance, Tailwind/Recharts, itens de menu novos) não geram tasks, de propósito.
2. **Granularidade:** cada step produz uma coisa escrevível sem ambiguidade; nenhum step diz só "lidar com casos especiais".
3. **Consistência de tipos:** `GraficoLinha` usa o mesmo formato de `BarraSemana` (`rotulo`/`valor`/`texto`/`atual`) em todo o plano, para ficar uma troca direta de `BarrasSemanais`.
4. **Review Focus:** sem dados (Task 1, estado vazio), zero/um aluno ativo (Task 3), muitas aulas no dia (Task 4, verificação visual), celular estreito (Task 4 e 7, verificação visual explícita), falha de rede no gráfico (Task 2, teste "some em silêncio" mantido) — as cinco cobertas.
5. **Proporção:** plano do tamanho do spec, sem corpo de função pronto além do que a assinatura não decide.
