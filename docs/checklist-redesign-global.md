# Checklist de cobertura — redesign escuro global (02/12/2026)

Controle interno de execução (não é proposta — registra o que foi feito). Rotas e componentes
reais do projeto, lidos em `web/src/App.tsx` e nas pastas de `web/src/features/`.

Como a correção foi feita no nível dos tokens (`web/src/styles/tokens.css`: a paleta escura que
só existia escopada à tela Hoje virou o `:root`, e todo o CSS do projeto já usa variáveis
`--cor-*`/`--color-*`, não cores fixas — confirmado por auditoria, zero ocorrências de branco/cor
clara fixa fora de `tokens.css`), toda página, modal e formulário herda o tema escuro
automaticamente pela cascata, sem precisar de uma reescrita por tela. Por isso a maioria das
linhas abaixo diz "sim, via token global" em vez de uma mudança de arquivo própria.

| Rota / tela | Componente | Redesign aplicado | Comportamento preservado | Mobile conferido |
|---|---|---|---|---|
| `/treinador` (Hoje) | `treinador/inicio/InicioTreinador.tsx` | Sim — original, 9 rodadas dedicadas (fonte da paleta) | Sim | Sim (rodada 4) |
| `/treinador/chamada` | `treinador/painel/PainelDia.tsx` + `CartaoAula.tsx` | Sim — token global + rodada dedicada (placar colorido, faixa de estado, chip âmbar) | Sim | Não (sem login) |
| `/treinador/sessao/:id` | `treinador/sessao/SessaoTreinador.tsx` + `DialogosSessao.tsx` | Sim — token global + rodada dedicada (placar, filete lima/âmbar nas listas, selo da fila) | Sim | Não (sem login) |
| `/treinador/turmas` | `treinador/turmas/Turmas.tsx` + `FormTurma.tsx` (formulário) | Sim — token global | Sim | Não (sem login) |
| `/treinador/treinos` | `treinador/treinos/Treinos.tsx` + `FormTreino.tsx` (formulário) | Sim — token global | Sim | Não (sem login) |
| `/treinador/alunos` (abas Lista/Relatório/Convites) | `treinador/alunos/Alunos.tsx`, `ListaConvites.tsx`, `NovoConvite.tsx`, `NovaSenhaAluno.tsx`, `RelatorioMensal.tsx` | Sim — token global | Sim | Não (sem login) |
| `/treinador/perfil` | `perfil/Perfil.tsx` (compartilhado com o aluno) | Sim — token global | Sim | Não (sem login) |
| `/treinador/guia` | `guia/GuiaUso.tsx` + `Miniatura.tsx` | Sim — já era escura (rodada 7/8); agora também bate com o resto do app | Sim | Não (sem login) |
| `/` (Início do aluno) | `inicio/InicioAluno.tsx` | Sim — token global | Sim | Não (sem login) |
| `/agenda` | `agenda/Agenda.tsx` + `SeletorDias.tsx` + `CartaoSessao.tsx` | Sim — token global | Sim | Não (sem login) |
| `/minhas-aulas` | `minhas-aulas/MinhasAulas.tsx` + `Frequencia.tsx`, `Desempenho.tsx`, `EvolucaoSemanal.tsx`, `PlanoSemana.tsx`, `Historico.tsx` | Sim — token global | Sim | Não (sem login) |
| `/notificacoes` | `notificacoes/Notificacoes.tsx` | Sim — token global | Sim | Não (sem login) |
| `/perfil` | `perfil/Perfil.tsx` (compartilhado com o treinador) | Sim — token global | Sim | Não (sem login) |
| `/guia` | `guia/GuiaUso.tsx` (aba aluno) | Sim — já era escura | Sim | Não (sem login) |
| `/sessao/:id` (detalhe + reserva) | `sessao/DetalheSessao.tsx` | Sim — token global | Sim | Não (sem login) |
| `/entrar` (login) | `acesso/Entrar.tsx` + `TelaAcesso.tsx` | Sim — token global | Sim | **Conferido visualmente** (print, 390px) |
| `/convite`, `/convite/:codigo` | `acesso/Convite.tsx` + `TelaAcesso.tsx` | Sim — token global | Sim | **Conferido visualmente** (print, 390px) |
| 404 | `App.tsx` (`NaoEncontrada`) | Sim — token global | Sim | Não |
| Modais/diálogos (cancelar aula, remover aluno, desativar/reativar, trocar senha) | `components/Dialogo.tsx`, `treinador/sessao/DialogosSessao.tsx` | Sim — token global | Sim | Não (sem login) |
| Dev only: "Ver como celular" | `components/VisaoDispositivo.tsx` | Sim — token global | Sim | n/a (ferramenta de dev, não vai pro app publicado) |

## O que foi mudado de fato (não é "marcar como feito só porque o arquivo foi tocado")

- `web/src/styles/tokens.css`: a paleta escura (fundo `#090D0F`, cartões `#151B1D`, superfícies
  `#202729`, filetes `#2B3639`, texto `#F5F7F7`/`#A5B0B3`, raio de cartão 12px) virou o `:root`
  único — antes só existia escopada a `.painel__conteudo:has(.tela-inicio-treinador)`.
- `web/src/styles/camadas.css`: as regras que só existiam pra diferenciar clara/escura
  (`.nivel--bronze/prata/ouro`, `.barra-vagas`, `.botao--primario`) viraram regra única, usando a
  versão que já era aprovada para fundo escuro.
- `web/src/styles/componentes.css`: elevação no hover do `.cartao`, `.cartao--principal` (acento
  ciano) e o hover do `.botao--contorno` — que só existiam dentro do `:has()` da tela Hoje — agora
  são regra global, valendo em qualquer cartão/botão do app.
- `web/src/styles/treinador.css`: removida a redeclaração de paleta inteira (redundante com o
  `:root` novo); sobrou só a estrutura própria da tela Hoje (resumo da semana, anel de frequência).
- Bug corrigido antes de fechar: `--cor-texto-invertido` (texto sobre `--cor-marca`, usado no
  avatar e no link "pular pro conteúdo") tinha ficado escuro por engano ao copiar a paleta da
  tela Hoje — lá esse token nunca chegava a ser usado, então o erro não aparecia. Corrigido pra
  branco e confirmado via `getComputedStyle`.

## O que não foi (e por quê)

- **Conferência visual real de Chamada, Turmas, Treinos, Alunos, Perfil, Guia e de todas as telas
  do aluno**: dependem de login de treinador/aluno, que não tenho nesta máquina — simular uma
  sessão contra o banco de produção está fora de questão. Only `/entrar` e `/convite` (públicas)
  puderam ser conferidas de verdade, com print.
- **Responsividade tablet/desktop no detalhe**: o painel embutido do navegador usado aqui renderiza
  numa largura fixa (~390–400px, igual a um celular); não dá pra tirar print em 1440×900 ou
  768×1024 sem o navegador externo do Pedro.
- Nenhuma regra de negócio, rota, tabela, RPC ou controle foi alterado — só CSS (tokens e
  componentes compartilhados) e, na Chamada, duas classes de modificador adicionadas em TSX
  (ver commits `e49ad13` e `f2a4c6a`).
