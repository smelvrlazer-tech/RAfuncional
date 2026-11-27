# Refatoração de UI/UX — Fase 1

**Data:** 23/11/2026  
**Base:** `RAfuncional-main.zip`, confirmado pelo responsável como a versão mais recente do GitHub.  
**Escopo:** experiência mobile do treinador, sem alteração de regras de negócio.

## Decisões preservadas

- Identidade visual e tokens atuais (`ciano` como padrão e `lima` como alternativa) permanecem inalterados.
- React, TypeScript, React Router, Supabase, PostgreSQL, PWA e arquitetura existente permanecem.
- Nenhuma migration, RPC, tabela, política RLS, autenticação ou regra de reserva/presença foi modificada.
- A navegação lateral do desktop permanece.
- A rota `/treinador/chamada` continua disponível por **Outros dias** no painel Hoje; as rotas de sessão continuam acessíveis pelos cartões de aula.

## Alterações desta fase

### 1. Navegação do treinador

- No celular, a navegação principal passa a ser uma barra fixa inferior com cinco destinos: Hoje, Turmas, Treinos, Alunos e Perfil.
- O cabeçalho superior mantém marca, identificação do treinador e ação Sair.
- No desktop (a partir de 900 px), o menu continua lateral.
- A barra inferior respeita `env(safe-area-inset-bottom)` e o conteúdo recebe espaço inferior para não ficar encoberto.
- O item ativo recebe `aria-current="page"`, inclusive quando o treinador abre Chamada ou o detalhe de uma sessão dentro de Hoje.
- A grade mobile foi corrigida para cinco colunas, de acordo com os cinco destinos reais.

### 2. Turmas no celular

- Os horários passam a ser agrupados em seções expansíveis por dia.
- O dia atual abre por padrão; se não houver turma hoje, abre o primeiro dia com turma.
- O estado de expansão é preservado durante re-renderizações e recargas da lista.
- Todas as turmas, informações, botões Editar, Desativar/Reativar e diálogos permanecem disponíveis.
- A grade semanal de computador não foi alterada.

### 3. Alunos no celular

- A tabela comprimida deixa de ser a apresentação mobile; no lugar, cada aluno recebe uma ficha responsiva.
- As fichas mantêm nome, foto/iniciais, telefone clicável, situação, aulas do mês, plano editável e ações Nova senha / Desativar / Reativar.
- A tabela existente permanece como apresentação para telas a partir de 900 px.
- Busca, filtros, contagens, convites e relatório permanecem inalterados.

## Testes adicionados/ajustados

- `ShellTreinador.test.tsx`: destinos, rota ativa e associação de Chamada/sessão a Hoje.
- `Turmas.test.tsx`: expansão/recolhimento de dias e preservação das ações.
- `Alunos.test.tsx`: presença dos dados e ações na apresentação mobile.

## Validação disponível nesta execução

- Transpilação sintática dos seis arquivos TypeScript/TSX modificados: **OK**.
- Parsing dos arquivos CSS modificados: **OK**.
- `npm run build` e Vitest: **não executados com sucesso nesta máquina**. A instalação limpa das dependências (`npm ci`) excedeu o tempo disponível e o ambiente não tinha os pacotes completos. Portanto, não declarar a suíte aprovada até executar os comandos abaixo em ambiente com acesso ao registry npm.

```bash
cd web
npm ci
npm run build
npm test
```

Não executar testes de banco, `db reset`, `seed:dev` ou migrations contra o Supabase atualmente usado em produção. O projeto precisa de um banco de desenvolvimento isolado para esses testes.

## Próxima validação visual

Testar o app com dados reais de demonstração, sem gravar no banco de produção, nas larguras 320, 375, 390, 768, 899, 900 e 1440 px. Conferir também em Android e iOS instalados como PWA, especialmente a área segura inferior, navegação por teclado, expansão de dias e edição de plano.

## Próximas telas da refatoração

- Hoje: hierarquia dos indicadores, agenda e ações principais.
- Treinos: organização da semana e estados vazios.
- Perfil: agrupamento das configurações e consistência dos controles.
- Chamada/sessão: legibilidade e prioridade das ações de presença.

Estas telas ainda não foram alteradas nesta fase.
