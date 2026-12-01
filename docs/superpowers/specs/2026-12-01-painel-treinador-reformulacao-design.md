# Reformulação visual — Painel do treinador ("Hoje")

**Data:** 01/12/2026
**Pedido por:** Pedro, com base numa especificação e referência visual de um dashboard
genérico ("FuncionalFit") que ele colou na conversa.

## Intenção e porquê

O Pedro acha o painel atual do treinador pouco profissional ("tudo me incomoda") e trouxe
uma referência completa de um dashboard SaaS escuro (sidebar, cards de número com ícone,
gráfico de linha de verdade, agenda em linha do tempo) como o padrão que ele quer alcançar.

## Restrição que veio da conversa

Confirmado com o Pedro: **só o logo e a cor (ciano, escolhida pelo Rafael) não podem sair** —
o resto (tipografia, layout, hierarquia) nunca foi pedido pelo Rafael especificamente, então
está livre para mudar. Ele também autorizou criar seções novas "se fizer sentido", deixando
esse julgamento comigo.

## Goals

- Elevar o acabamento visual do painel do treinador ao nível da referência: cards de número
  com ícone, gráfico real (não barras planas), agenda do dia em linha do tempo, ações rápidas
  consolidadas, sidebar com mais identidade.
- Manter 100% das regras de negócio, rotas e dados reais intactos.
- Manter a identidade do Rafael (logo, ciano `#58E0E8`/lima `#A3FF29`, Bebas Neue + Inter).

## Non-goals (por enquanto)

- Reformular as outras telas do treinador (Chamada, Turmas, Treinos, Alunos, Perfil). Este
  é o primeiro passo; se aprovado, o mesmo sistema visual se estende às outras depois.
- Mexer na tela do aluno.

## Anti-goals (o que NÃO fazer, e por quê)

A referência do Pedro tem seções que **não existem no app hoje** e que decidi não construir
agora, porque seriam um projeto novo (banco, RLS, RPCs), não uma reformulação visual:

| Da referência | Por que fica de fora |
|---|---|
| "Avaliações" (testes físicos) | Não existe no banco; exigiria tabelas e fluxo novos. Rafael nunca pediu. |
| "Biblioteca de Exercícios" com vídeo | Não existe catálogo de exercícios; exigiria armazenamento de vídeo (custo) e modelagem nova. |
| "Relatórios" como página nova | **Já existe** — é o relatório mensal dentro de Alunos. Não duplicar. |
| Gráfico de "Performance" | A própria especificação do Pedro admite que essa métrica não está definida. Sem definição de cálculo, não invento um número. |
| Trocar para Tailwind + Recharts + Lucide | O projeto decidiu de propósito usar CSS puro com tokens (`CLAUDE.md`). Trocar a base de ~30 componentes é risco grande para um ganho que dá para ter evoluindo o sistema atual. Minha decisão: continuar sem essas dependências. |
| Itens novos no menu (Configurações, Calendário, Exercícios) | O menu real (Hoje/Chamada/Turmas/Treinos/Alunos/Perfil) já cobre o equivalente (Turmas = calendário). Não vou reorganizar a navegação, que já passou por rodadas de ajuste aprovadas (ver `docs/PROJETO.md`, Fases A–E). |

## O que muda (tudo com dados reais já existentes — nenhuma migration nova)

Tela: `InicioTreinador.tsx` ("Hoje").

1. **4 cards de número com ícone**, reaproveitando os 4 números que já existem (Alunos
   esperados hoje, Presenças marcadas, Fila de espera, Frequência do mês) — hoje são só
   texto; ganham ícone (já há `Icone.tsx`) e visual de card mais forte.
2. **Gráfico real** no lugar das barras planas: um componente de linha/área em SVG (sem
   biblioteca nova) para a ocupação das últimas 8 semanas (`FrequenciaEstudio`, dado já
   existente via `treinador_estudio_semanal`). Mantém "Precisa de atenção" do lado.
3. **"Turmas de hoje" vira uma agenda em linha do tempo** (linha vertical, hora à esquerda,
   nome/vagas, selo de status) — mesmo dado de `buscarAulasDoDia`, só reapresentado.
4. **Ações rápidas**: consolida os botões que já existem espalhados (Nova turma, Editar/criar
   treino, Chamada/Outros dias, Ver alunos) numa fileira única de atalhos.
5. **Sidebar** (computador): mantém os 6 itens reais, ganha estado ativo mais forte (fundo
   ciano sólido, como a referência) e um rodapé com foto/nome do treinador (dado já existe
   no perfil).
6. Um número novo, mas com dado trivial de buscar (sem migration): **alunos ativos**, contado
   direto na tabela `perfis` (`papel='aluno' and ativo=true`), já legível pelo treinador hoje
   (mesma consulta que a tela Alunos já faz).

## Identidade visual

- Cor: só ciano (padrão do Rafael) — sem introduzir o verde-limão da referência (`#B7F52A`).
  Para a sensação "mais escura" da referência, uso mais a camada `.sup-escura` que **já existe**
  em `tokens.css` (não é cor nova, é redistribuir o que já tem).
- Tipografia: mantém Bebas Neue (números/títulos) + Inter (texto), que já é a regra do projeto.
- Ícones: `Icone.tsx` (já existe, sem Lucide).

## Approaches consideradas

1. **Reskin pontual** (só trocar cores/sombras dos cards atuais) — rejeitada: não chega ao
   nível de acabamento pedido (gráfico ainda seria plano, agenda ainda seria lista simples).
2. **Reescrever com Tailwind/Recharts** (seguindo a sugestão de stack da referência) —
   rejeitada: contradiz a regra do projeto, duplica sistema de estilo, risco alto.
3. **Reformular com os tokens e componentes já existentes, construindo só o que falta (gráfico
   de linha, linha do tempo, card de número)** — escolhida: mesmo resultado visual, zero
   dependência nova, zero migration nova, risco controlado.

## Adendo (01/12/2026) — Rodada 2, depois do Pedro conferir a rodada 1

O Pedro viu o resultado e achou que ficou pouca coisa diferente: a rodada 1 reorganizou os
dados mas manteve o **clima visual** claro de sempre, enquanto a referência original é escura
e mais densa. Fizemos um raio-x item a item do documento original dele contra o que foi feito;
o Pedro confirmou: fazer tudo que faltou, **exceto** Avaliações e Biblioteca de Exercícios
(não existem no banco — já combinado) e os itens de menu fictícios (Avaliações/Exercícios/
Configurações como item próprio — a navegação real continua Hoje/Chamada/Turmas/Treinos/
Alunos/Perfil).

Itens desta rodada 2 (tudo ainda só na tela Hoje, só com dado real, sem migration nova):

1. **Conteúdo escuro de verdade**, não só a barra lateral — usando a camada `.sup-escura` que
   já existe em `tokens.css` (cor nova nenhuma; só mais uso do que já existe).
2. **Cabeçalho reformulado**: saudação maior, uma palavra em destaque na cor de ação.
3. **Indicador circular** no cartão de Frequência do mês (reaproveita o anel que o app do
   aluno já usa em `AnelConstancia`, componente compartilhado).
4. **Mini-gráfico de tendência**: só onde existe dado real de série temporal (a ocupação das
   8 semanas). Os outros 4 números (alunos ativos, esperados hoje, presenças, fila) não têm
   histórico guardado — não vou inventar uma tendência falsa para eles.
5. **Gráfico principal mais completo**: legenda, valor exato ao tocar/passar o mouse (tooltip
   nativo do SVG, sem biblioteca nova), e um seletor de período. A referência pede "7/30/90
   dias", mas o dado real que existe é por semana — o seletor vai ser 4/8/12 semanas.
   Segunda série ("Performance"): continua de fora, sem definição de cálculo.
6. **"Resumo da Semana" em círculo**, no lugar das barrinhas atuais da "Ocupação da semana"
   — mesmo dado, apresentação nova.
7. **Link "Ver agenda"** no cartão Turmas de hoje, apontando para `/treinador/turmas`.
8. **Acabamento**: cantos mais arredondados e sombra mais discreta nos cartões desta tela
   (só aqui — os tokens globais `--raio-g`/`--sombra-cartao`, usados em todo o app, não mudam).

Decisões que ficam comigo (consistentes com a regra "só logo e cor do Rafael não mudam"):
- Tipografia continua Bebas Neue (números/títulos) + Inter (texto) — é identidade do app
  inteiro (aluno e treinador), não só desta tela; trocar só aqui quebraria a consistência.
- Ícones continuam os do projeto (sem Lucide); sem Tailwind/Recharts (sem dependência nova).
- Os 4 breakpoints exatos da referência não entram — a tela usa o sistema de 2 faixas que
  o projeto já tem (abaixo/acima de 900px), testado nas larguras que importam (375/900/1440).

## Fora do que decidi sozinho (fica para o Pedro confirmar)

- Concordar em deixar as 5 outras telas do treinador para depois (não nesta rodada).
- Concordar que "Avaliações" e "Biblioteca de Exercícios" ficam de fora por enquanto.

## O que fica para quem constrói (eu mesmo, na implementação)

- Posições exatas de grid/spacing dentro dos limites do sistema de tokens atual.
- Nome das classes CSS novas, seguindo o padrão já usado no projeto (`kebab-case`, português).
