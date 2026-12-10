# FitControl — Sistema de gestão de academia de bairro

O FitControl é o MVP desenvolvido para o Trabalho da N1 de **Análise e Projeto de Sistemas**. A aplicação reúne cadastros de alunos, planos, matrículas e registros de presença. O fluxo principal começa na preparação de um plano e termina no primeiro check-in do aluno.

| Informação | Dados |
| --- | --- |
| Instituição | Instituto Federal de Educação, Ciência e Tecnologia do Ceará — IFCE Campus Tauá |
| Curso | Tecnologia em Análise e Desenvolvimento de Sistemas |
| Disciplina | Análise e Projeto de Sistemas |
| Professor | Júlio Martins |
| Autores | Alice Maria de Lima Melo e João Augusto Pereira França |
| Ano | 2026 |

## Como executar localmente

Para clonar o projeto, você precisa do Git. Para executar a aplicação, use o **Node.js 24**, a versão usada na validação do MVP, com o npm.

```bash
git clone https://github.com/JoaoAugusto1374/System-academy.git
cd System-academy
npm install
npm run dev
```

Se você já tem o repositório no computador, abra no terminal a pasta que contém o arquivo `package.json` e comece pelo comando `npm install`.

Mantenha o terminal aberto e acesse [http://localhost:3000](http://localhost:3000). Se o terminal mostrar outra porta na linha `Local`, use o endereço indicado. No primeiro acesso que usa o banco, a aplicação cria o arquivo `data/fitcontrol.db` e carrega dados fictícios de demonstração. O SQLite é executado localmente por meio de `node:sqlite`.

### Acessos de demonstração

A tela de login permite entrar pelos botões de demonstração ou pelo formulário de e-mail e senha.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@fitcontrol.com` | `admin123` |
| Recepcionista | `recepcao@fitcontrol.com` | `recepcao123` |
| Instrutor | `instrutor@fitcontrol.com` | `instrutor123` |
| Aluno | `aluno@fitcontrol.com` | `aluno123` |


## Funcionalidades da versão atual

| Área | Funcionalidades |
| --- | --- |
| Acesso e permissões | Login, sessão e acesso a telas e ações de acordo com o perfil. |
| Alunos | Cadastro, edição, busca por nome, CPF ou telefone e consulta ao histórico. |
| Planos | Consulta de nome, duração e valor. Cadastro, edição, ativação e desativação pelo administrador. |
| Matrículas | Criação vinculada a aluno e plano, renovação com registro no histórico e cancelamento. |
| Frequência | Registro de data e horário, consulta por período e bloqueio de mais de uma presença do mesmo aluno no mesmo dia. |
| Consultas por perfil | O instrutor consulta os alunos e a frequência. Na Minha Área, o aluno consulta o plano, a matrícula e as presenças do próprio cadastro. |
| Administração | Gestão de usuários, perfis e senhas. Relatórios com distribuição pela matrícula mais recente e frequência por período, com impressão e exportação CSV da frequência. |

### Regras de negócio e testes

Cada matrícula pertence a um aluno e a um plano. O término da vigência é calculado contando a data de início como o primeiro dia do plano. A renovação cria um novo registro de matrícula e preserva o anterior. Cada aluno com cadastro ativo pode ter uma única presença por dia, com unicidade garantida no SQLite.

Na validação local da N1, o fluxo de cadastro do plano e do aluno, matrícula e presença foi concluído. O teste de duplicidade também foi aprovado. A segunda tentativa no mesmo dia foi bloqueada e o horário original permaneceu no banco.

## Tecnologias e organização do código

A interface usa **React 19**, **TypeScript** e **Tailwind CSS 4**. O **Next.js 16** organiza as páginas e executa as Server Actions no servidor. O **Node.js** acessa o **SQLite** por meio de `node:sqlite`. Os scripts de manutenção do banco são escritos em JavaScript.

| Caminho | Responsabilidade |
| --- | --- |
| `app/` | Páginas de login, painel, alunos, planos, matrículas, frequência, relatórios, usuários e Minha Área. |
| `components/` | Componentes da interface, como menu, cartões e gráficos. |
| `lib/actions.ts` | Ações de formulário e validações no servidor. |
| `lib/data.ts` e `lib/db.ts` | Consultas, esquema do banco e dados iniciais. |
| `lib/session.ts` e `lib/password.ts` | Sessão, verificação de perfil e armazenamento de senhas com hash. |
| `scripts/` | Comandos de backup e reset do banco local. |

## Comandos úteis

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera a versão de produção. |
| `npm run start` | Inicia a aplicação após o build. |
| `npm run lint` | Executa as verificações do ESLint. |
| `npm run db:backup` | Cria uma cópia do banco SQLite local na pasta `backups/`. |
| `npm run db:reset` | Apaga o banco local. Os dados fictícios são recriados no próximo acesso que usa o banco. |

**Antes de usar o reset**, pare o servidor. Se quiser preservar os cadastros feitos durante os testes, faça o backup primeiro. O reset apaga os registros da base local.

