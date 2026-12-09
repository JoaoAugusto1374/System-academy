# FitControl — Sistema de Gestão de Academia

Protótipo acadêmico desenvolvido para a disciplina de Engenharia de Software do
IFCE Campus Tauá, com base na elicitação de requisitos e no mockup fornecidos.
Interface em português, responsiva e com controle de acesso por perfil.

## Stack

- **Next.js 16** (App Router, Server Actions, Turbopack)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **SQLite** via `node:sqlite` (persistência local, sem serviços externos)
- **lucide-react** (ícones)
- Autenticação com cookie HttpOnly assinado (HMAC) e senhas com `scrypt`

## Como executar

Requisito: **Node.js 24** (ou 22.5+, necessário para o módulo `node:sqlite`).

```bash
npm install
npm run dev
```

Acesse http://localhost:3000. O banco `data/fitcontrol.db` é criado e populado
automaticamente no primeiro acesso.

> Para a apresentação, se quiser regenerar dados de demonstração relativos à data
> atual (matrículas vencendo, check-ins de hoje e gráfico semanal), execute
> `npm run db:reset` e reinicie a aplicação.

## Acessos de demonstração

| Perfil          | E-mail                    | Senha         |
| --------------- | ------------------------- | ------------- |
| Administrador   | `admin@fitcontrol.com`    | `admin123`    |
| Recepcionista   | `recepcao@fitcontrol.com` | `recepcao123` |
| Instrutor       | `instrutor@fitcontrol.com`| `instrutor123`|
| Aluno           | `aluno@fitcontrol.com`    | `aluno123`    |

A tela de login também permite entrar com um clique em cada perfil.

## Funcionalidades

- **Autenticação e permissões** (RF01, RF11, RNF02): sessão assinada, perfis
  Administrador, Recepcionista, Instrutor e Aluno; rotas e ações protegidas no
  servidor.
- **Alunos** (RF02): cadastro, edição, consulta, busca por nome/CPF/telefone,
  ativação/desativação e perfil individual com histórico.
- **Planos** (RF03): cadastro e edição de valor/duração, ativação e indicação de
  “Mais procurado”/“Melhor valor”.
- **Matrículas** (RF04, RF05): criação vinculada a aluno e plano, renovação com
  novo período de vigência (RN03), cancelamento e histórico preservado.
- **Frequência** (RF06, RF07, RN04): check-in com data/horário automáticos,
  bloqueio de duplicidade no mesmo dia e consulta por período/aluno.
- **Área do aluno** (RF08, RN05): plano, situação da matrícula, dias restantes e
  histórico de frequência apenas do próprio aluno.
- **Relatórios** (RF10): indicadores de alunos/matrículas, distribuição por
  plano, frequência por aluno, impressão e exportação CSV.
- **Usuários** (RF11): criação de contas, troca de perfil, vínculo com aluno,
  ativação/desativação e redefinição de senha.
- **Interface** (RNF01): layout responsivo em português inspirado no mockup,
  com sidebar, dashboard, cartões e gráfico semanal.
- **LGPD** (RNF04): acesso restrito por perfil; o aluno consulta somente os
  próprios dados.
- **Persistência** (RNF03): SQLite em `data/fitcontrol.db`, com datas de
  presença consistentes (RNF05).

## Regras de negócio atendidas

- **RN01** — Cada matrícula pertence a um único aluno e a um plano.
- **RN02** — Matrícula com início, término e situação (ativa, vencida ou
  cancelada). A situação é calculada pela data de término.
- **RN03** — Renovação exige a definição de um novo período de vigência.
- **RN04** — No máximo uma presença por aluno por dia (restrição `UNIQUE` no
  banco, além da validação na ação).
- **RN05** — O aluno visualiza apenas os próprios dados.

## Scripts

```bash
npm run dev       # desenvolvimento (http://localhost:3000)
npm run build     # build de produção
npm run start     # inicia o build de produção
npm run lint      # ESLint
npm run db:backup # backup consistente do SQLite em backups/
npm run db:reset  # remove o banco local e recria o seed no próximo start
```

## Estrutura

```
app/
  login/                 tela de login e ação de autenticação
  (app)/                 rotas protegidas (dashboard, alunos, matrículas,
                         frequência, planos, relatórios, usuários, minha área)
  (app)/relatorios/csv/  exportação CSV (somente administrador)
components/              shell (sidebar/topbar), UI e gráfico semanal
lib/
  db.ts                  conexão SQLite, schema e seed
  data.ts                consultas
  actions.ts             Server Actions (CRUD, check-in, permissões)
  session.ts             sessão, hash e guardas de perfil
scripts/                 backup e reset do banco
```

## Observações

- Projeto simplificado para apresentação: não há exclusão física de registros;
  alunos, planos e usuários são ativados/desativados para preservar o histórico.
- O seed cria 18 alunos, 3 planos, matrículas com diferentes situações,
  usuários de cada perfil e frequência dos últimos 30 dias.
- `SESSION_SECRET` pode ser definido no ambiente para assinar a sessão; há um
  valor padrão apenas para demonstração.
- Backup local em `backups/` (não versionado). Em produção, recomenda-se banco
  gerenciado, HTTPS, política de retenção/LGPD e testes automatizados.
