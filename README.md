# Locadora — Sistema de aluguel de veículos

Sistema full-stack para gerenciamento de uma locadora: usuários, frota, locações e devoluções. Desenvolvido com **React**, **Vite**, **TypeScript**, **Node.js**, **Express**, **Prisma** e **MySQL**.

## Funcionalidades

- Cadastro e login de usuários
- Sessão JWT em cookie `HttpOnly` (não exposto ao JavaScript do navegador)
- Cadastro, edição, busca, filtragem e exclusão de veículos
- Criação de locações de veículos disponíveis
- Registro de devoluções e cálculo do valor total
- Filtros de locações: todas, em aberto e devolvidas
- Validações e mensagens de carregamento, sucesso e erro
- Layout responsivo e controles de acessibilidade

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express 5, TypeScript, Prisma 6, MySQL |
| Segurança | JWT, `HttpOnly` cookies, CORS com credenciais, bcrypt |
| Testes | Vitest, React Testing Library, GitHub Actions |

## Requisitos

- Node.js 20.19+
- npm
- MySQL 8+

## Executar localmente

### 1. Banco de dados

Crie o banco de dados:

```sql
CREATE DATABASE locadora;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:

```env
PORT=3333
JWT_SECRET="use-uma-chave-secreta-longa-e-aleatoria"
DATABASE_URL="mysql://usuario:senha@localhost:3306/locadora"
FRONTEND_URL="http://localhost:5173"
```

Aplique as migrações e inicie:

```bash
npx prisma migrate deploy
npm run dev
```

A API ficará disponível em `http://localhost:3333`.

### 3. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. Para usar outra URL de API, crie `frontend/.env` com:

```env
VITE_API_URL=http://localhost:3333
```

Em produção, configure `FRONTEND_URL` no backend com a origem pública exata do frontend. Se houver mais de uma origem autorizada (por exemplo, domínio de produção e preview), separe-as por vírgula. Configure também `VITE_API_URL` no frontend para a URL pública da API. Cookies `Secure` são usados automaticamente quando `NODE_ENV=production`.

## Segurança da sessão

O login devolve os dados do usuário e grava o JWT em cookie `HttpOnly`, `SameSite=Lax`; o token não é retornado no JSON e não fica no `localStorage`. O frontend envia cookies com `withCredentials` e consulta `/auth/sessao` para restaurar a sessão. Logout limpa o cookie. As rotas privadas validam o cookie no backend.

Para implantação, frontend e API devem estar em origens compatíveis e o CORS deve permitir somente as origens conhecidas. A política `SameSite=Lax` e a validação de origem reduzem exposição a CSRF; avalie proteção CSRF adicional se a arquitetura passar a usar cookies cross-site.

## API

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/saude` | Estado da API | Não |
| POST | `/auth/registro` | Cadastrar usuário | Não |
| POST | `/auth/login` | Criar sessão/cookie | Não |
| POST | `/auth/logout` | Encerrar sessão e limpar cookie | Não |
| GET | `/auth/sessao` | Validar sessão e retornar usuário atual | Cookie |
| GET | `/veiculos` | Listar veículos; aceita `?status=DISPONIVEL` ou `?status=ALUGADO` | Cookie |
| GET | `/veiculos/:id` | Consultar veículo | Cookie |
| POST | `/veiculos` | Cadastrar veículo | Cookie |
| PUT | `/veiculos/:id` | Atualizar veículo | Cookie |
| DELETE | `/veiculos/:id` | Excluir veículo | Cookie |
| GET | `/locacoes` | Listar locações do usuário | Cookie |
| POST | `/locacoes` | Criar locação | Cookie |
| PATCH | `/locacoes/:id/devolucao` | Registrar devolução e calcular total | Cookie |

O backend ainda aceita `Authorization: Bearer <token>` para compatibilidade com clientes antigos, mas o frontend atual usa cookies.

## Regras de negócio

- Só é possível alugar veículo disponível; a criação marca-o como alugado.
- A data prevista de devolução deve ser futura, calculada e validada no calendário local.
- A devolução libera o veículo e calcula pelo menos uma diária, arredondando a duração para cima.
- Apenas o usuário responsável pela locação pode registrar a devolução.
- Uma locação não pode ser devolvida mais de uma vez.
- Veículos alugados ou com locações registradas não podem ser excluídos.

## Testes e qualidade

```bash
# Frontend
cd frontend
npm test
npm run lint
npm run build

# Backend
cd backend
npm test
npm run build
```

A suíte do frontend cobre validações, cadastro, listagem/busca/filtros, criação e edição de veículos, exclusão, e criação/devolução de locações. Os testes existentes do backend cobrem saúde da API e proteção de rotas. O workflow do GitHub Actions executa verificações em push e pull request para `main`.

## Estrutura

```text
Locadora/
├── backend/
│   ├── prisma/                 # Schema e migrações
│   └── src/
│       ├── controllers/        # Auth, veículos e locações
│       ├── lib/                # Prisma e validações
│       ├── middlewares/        # Autenticação
│       └── routes/             # Rotas da API
├── frontend/
│   └── src/
│       ├── components/         # Menu e rota privada
│       ├── pages/              # Login, cadastro, veículos e locações
│       └── services/           # API, sessão, tipos e validações
└── ci/                         # Automação de CI
```

## Contribuição

1. Crie uma branch a partir de `main`.
2. Faça alterações pequenas e focadas.
3. Rode lint, build e testes do frontend/backend.
4. Abra uma pull request descrevendo mudanças e verificações.

## Licença

Projeto acadêmico e de portfólio. Consulte o repositório para detalhes de licenciamento.

---

# English

## Overview

A full-stack vehicle rental management system for users, fleet, rentals, and returns. Built with **React**, **Vite**, **TypeScript**, **Node.js**, **Express**, **Prisma**, and **MySQL**.

## Features

- User registration and login
- JWT session stored in an `HttpOnly` cookie (not accessible to browser JavaScript)
- Vehicle create, edit, search, filter, and delete
- Rentals for available vehicles
- Return registration and total price calculation
- Rental filters: all, open, and returned
- Validation plus loading, success, and error feedback
- Responsive layout and accessibility controls

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express 5, TypeScript, Prisma 6, MySQL |
| Security | JWT, `HttpOnly` cookies, credentialed CORS, bcrypt |
| Testing | Vitest, React Testing Library, GitHub Actions |

## Requirements

- Node.js 20.19+
- npm
- MySQL 8+

## Run locally

### 1. Database

Create the database:

```sql
CREATE DATABASE locadora;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Set `backend/.env`:

```env
PORT=3333
JWT_SECRET="use-a-long-random-secret"
DATABASE_URL="mysql://user:password@localhost:3306/locadora"
FRONTEND_URL="http://localhost:5173"
```

Apply migrations and start the server:

```bash
npx prisma migrate deploy
npm run dev
```

The API runs at `http://localhost:3333`.

### 3. Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. To use a different API URL, add `frontend/.env`:

```env
VITE_API_URL=http://localhost:3333
```

In production, set the backend `FRONTEND_URL` to the exact public frontend origin. For multiple allowed origins (for example, production and preview domains), separate them with commas. Set the frontend `VITE_API_URL` to the public API URL. Cookies automatically use the `Secure` flag when `NODE_ENV=production`.

## Session security

Login sets the JWT in an `HttpOnly`, `SameSite=Lax` cookie; the token is not returned in the JSON response and is never stored in `localStorage`. The frontend sends cookies with `withCredentials` and calls `/auth/sessao` to restore the session. Logout clears the cookie. Private routes validate the cookie on the backend.

For deployment, the frontend and API must use compatible origins, and CORS should allow only known origins. `SameSite=Lax` and origin validation reduce CSRF exposure; consider additional CSRF protection if the architecture later requires cross-site cookies.

## API

| Method | Route | Description | Authentication |
|---|---|---|---|
| GET | `/saude` | API health | No |
| POST | `/auth/registro` | Register a user | No |
| POST | `/auth/login` | Create a session/cookie | No |
| POST | `/auth/logout` | End the session and clear the cookie | No |
| GET | `/auth/sessao` | Validate session and return current user | Cookie |
| GET | `/veiculos` | List vehicles; accepts `?status=DISPONIVEL` or `?status=ALUGADO` | Cookie |
| GET | `/veiculos/:id` | Get a vehicle | Cookie |
| POST | `/veiculos` | Create a vehicle | Cookie |
| PUT | `/veiculos/:id` | Update a vehicle | Cookie |
| DELETE | `/veiculos/:id` | Delete a vehicle | Cookie |
| GET | `/locacoes` | List current user's rentals | Cookie |
| POST | `/locacoes` | Create a rental | Cookie |
| PATCH | `/locacoes/:id/devolucao` | Register a return and calculate total | Cookie |

The backend still accepts `Authorization: Bearer <token>` for older clients, but the current frontend uses cookies.

## Business rules

- Only available vehicles can be rented; creating a rental marks the vehicle as rented.
- The expected return date must be in the future, calculated and validated using the local calendar.
- Returning a vehicle makes it available and charges at least one day, rounding the duration up.
- Only the user who created a rental can register its return.
- A rental cannot be returned more than once.
- Rented vehicles or vehicles with rental records cannot be deleted.

## Tests and quality

```bash
# Frontend
cd frontend
npm test
npm run lint
npm run build

# Backend
cd backend
npm test
npm run build
```

Frontend tests cover validation, registration, vehicle listing/search/filters, vehicle creation and editing, deletion, and rental creation/return. Existing backend tests cover API health and route protection. GitHub Actions runs checks on pushes and pull requests to `main`.

## Project structure

```text
Locadora/
├── backend/
│   ├── prisma/                 # Schema and migrations
│   └── src/
│       ├── controllers/        # Auth, vehicles, and rentals
│       ├── lib/                # Prisma and validation
│       ├── middlewares/        # Authentication
│       └── routes/             # API routes
├── frontend/
│   └── src/
│       ├── components/         # Menu and private route
│       ├── pages/              # Login, registration, vehicles, rentals
│       └── services/           # API, session, types, and validation
└── ci/                         # CI automation
```

## Contributing

1. Create a branch from `main`.
2. Keep changes small and focused.
3. Run frontend/backend lint, builds, and tests.
4. Open a pull request describing the changes and checks.

## License

Academic and portfolio project. See the repository for licensing details.
