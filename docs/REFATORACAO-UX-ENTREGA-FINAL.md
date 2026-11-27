# RA Funcional — entrega de refatoração UX/UI

**Data:** 23/11/2026  
**Base de trabalho:** `RAfuncional-main.zip`, confirmado pelo responsável como a versão mais recente do GitHub.  
**Escopo:** professor e aluno; experiência mobile-first e desktop responsiva.

## Regras inegociáveis

- Preservar todas as funcionalidades solicitadas pelo cliente.
- Não alterar regras de negócio, cálculos, estados de reserva, fila de espera, presença, permissões ou autenticação.
- Não alterar tabelas, RPCs, RLS, migrations ou dados no Supabase.
- Não alterar o comportamento dos formulários, botões ou ações existentes.
- Refatorações visuais devem permanecer na camada React/CSS, salvo ajustes de navegação explicitamente documentados.
- Não executar scripts de limpeza, seed ou testes destrutivos contra o projeto Supabase atualmente usado em produção.

## Navegação final

### Professor

- Celular: barra fixa inferior com seis destinos — Hoje, Chamada, Turmas, Treinos, Alunos e Perfil.
- Desktop: menu lateral com os mesmos seis destinos.
- A rota de detalhe da sessão mantém Chamada selecionada.
- A rota `/treinador/chamada` permanece diretamente acessível pelo menu, além do atalho "Outros dias" do painel Hoje.

### Aluno

- Celular: barra fixa inferior com Início, Agenda, Aulas e Perfil.
- Notificações continuam acessíveis pelo sino no cabeçalho mobile.
- Desktop: menu lateral inclui Início, Agenda, Aulas, Avisos e Perfil.
- O detalhe de sessão mantém a barra própria de ação e não recebe a barra de abas.

## Identidade visual

- Tema padrão: ciano `#58E0E8`, conforme `web/src/lib/tema.ts`.
- Tema lima `#A3FF29` continua como alternativa configurável.
- Superfícies grafite/pretas nas áreas de navegação e destaque; conteúdo em superfícies claras.
- Bebas Neue para títulos e números; Inter para textos.
- Raios e espaçamentos seguem os tokens existentes.

## Refatorações incluídas

- Camada CSS `web/src/styles/refinamento-final.css` para polimento compartilhado e responsivo.
- Navegação mobile do professor preserva acesso direto à Chamada, totalizando seis destinos.
- Layout de professor refinado para Início, Chamada, Turmas, Treinos, Alunos e Perfil.
- Layout de aluno refinado para Início, Agenda, Minhas aulas, Notificações, Detalhe da aula e Perfil.
- Menu lateral desktop mantido nos dois perfis.
- Testes de navegação do professor atualizados para os seis destinos e seleção ativa da Chamada.
- Artes conceituais mobile e desktop em `docs/entrega-visual/`.

## Artes de apresentação

- `RA-Funcional-Professor-Mobile.png`: seis telas do professor.
- `RA-Funcional-Aluno-Mobile.png`: seis telas do aluno.
- `RA-Funcional-Desktop.png`: conceito de layout desktop para os dois perfis.
- Os arquivos HTML ao lado das imagens são fontes editáveis das artes. Os nomes e os dados apresentados são ilustrativos.

## Validação realizada nesta entrega

- Revisão manual da estrutura React, rotas e classes CSS existentes.
- Transpilação sintática de todos os arquivos `.ts` e `.tsx` com TypeScript `transpileModule`.
- Parsing dos arquivos CSS com PostCSS.
- Conferência do conteúdo do pacote final e exclusão de `node_modules`, arquivos `.env` locais, arquivos de credenciais e arquivos ZIP intermediários.

## Validação não executada

A instalação das dependências não pôde ser concluída neste ambiente porque o registry npm não estava acessível. Portanto, não foi possível executar `npm run build` nem a suíte Vitest completa nesta sessão. Execute em ambiente com acesso ao registry:

```bash
cd web
npm ci
npm run build
npm test
```

Os testes que dependem do Supabase devem continuar isolados em um projeto de desenvolvimento próprio. O projeto `ra-funcional-dev` identificado na documentação está em uso como produção; não apontar seeds ou testes destrutivos para ele.

## Publicação

O pacote é uma cópia de trabalho. Nenhum commit foi enviado ao GitHub e nenhuma publicação no Netlify foi realizada nesta entrega. Validar build e testes antes de publicar.
