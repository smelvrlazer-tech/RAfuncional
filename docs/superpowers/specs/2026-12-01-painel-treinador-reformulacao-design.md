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

## Fora do que decidi sozinho (fica para o Pedro confirmar)

- Concordar em deixar as 5 outras telas do treinador para depois (não nesta rodada).
- Concordar que "Avaliações" e "Biblioteca de Exercícios" ficam de fora por enquanto.

## O que fica para quem constrói (eu mesmo, na implementação)

- Posições exatas de grid/spacing dentro dos limites do sistema de tokens atual.
- Nome das classes CSS novas, seguindo o padrão já usado no projeto (`kebab-case`, português).
