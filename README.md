# Locadora — Sistema de locação de veículos

Aplicação full-stack para autenticação de usuários, gestão de veículos e registro de locações e devoluções. Projeto acadêmico desenvolvido para praticar frameworks web, APIs REST e integração entre frontend, backend e banco de dados.

> **Status do deploy:** o frontend está publicado no Vercel em [locadora-gamma-one.vercel.app](https://locadora-gamma-one.vercel.app). O backend requer uma instância MySQL externa e as variáveis `DATABASE_URL` e `JWT_SECRET`; sem essa configuração, as operações que consultam ou alteram dados não funcionam no site publicado.

## Funcionalidades

- Cadastro e login com autenticação JWT.
- Cadastro, consulta, edição e exclusão de veículos.
- Validação de placa, marca, modelo, ano e valor da diária.
- Busca de veículos por placa, marca e modelo; filtros por disponibilidade.
- Registro de locações e devoluções, com cálculo do total.
- Filtros de locação por abertas e devolvidas.
- Confirmação antes de registrar uma devolução ou excluir um veículo.
- Interface responsiva, navegação móvel, feedback de sucesso/erro, carregamento e telas vazias.
- Rotas protegidas; o usuário só pode devolver as próprias locações.

## Tecnologias

| Área | Tecnologias |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express, TypeScript |
| Banco | MySQL |
| ORM | Prisma |
| Autenticação | JWT e bcryptjs |
| Testes | Vitest |

## Pré-requisitos

- Node.js 22.12 ou superior (recomendado: 24 LTS).
- npm.
- MySQL 8 local ou acessível pela rede.

## Executar localmente

### 1. Clonar e criar o banco

```bash
git clone https://github.com/Jaoo-e26/Locadora.git
cd Locadora
```

No MySQL:

```sql
CREATE DATABASE locadora;
```

### 2. Configurar e iniciar o backend

```bash
cd backend
npm install
cp .env.example .env
```

Edite `backend/.env` com os valores do seu ambiente (não publique esse arquivo):

```env
PORT=3333
JWT_SECRET="troque-por-uma-chave-secreta"
DATABASE_URL="mysql://usuario:senha@localhost:3306/locadora"
```

Depois gere o Prisma Client, aplique as migrações e inicie a API:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

A API local fica em `http://localhost:3333`.

### 3. Configurar e iniciar o frontend

Em outro terminal, na raiz do repositório:

```bash
cd frontend
npm install
npm run dev
```

O Vite abre em `http://localhost:5173`. Por padrão, o frontend chama a API em `http://localhost:3333`. Para usar outra URL, crie `frontend/.env`:

```env
VITE_API_URL=http://localhost:3333
```

`VITE_API_URL` é pública no bundle do navegador; não coloque segredos nela.

## Testes e verificações

Frontend:

```bash
cd frontend
npm test
npm run lint
npm run build
```

Backend:

```bash
cd backend
npm test
npm run build
```

Os testes do backend cobrem validação/normalização dos dados de veículo e respostas básicas da API que não precisam do banco. Os testes que usam o banco exigem uma instância MySQL configurada.

## API

Exceto pelo health check e pelas rotas de autenticação, as rotas exigem `Authorization: Bearer <token>`. O login retorna o token.

| Método | Endpoint | Descrição | Autenticação |
|---|---|---|---|
| GET | `/saude` | Verificação básica da API | Não |
| POST | `/auth/registro` | Criar conta | Não |
| POST | `/auth/login` | Entrar e receber JWT | Não |
| POST | `/veiculos` | Cadastrar veículo | Sim |
| GET | `/veiculos` | Listar veículos; filtro opcional `?status=DISPONIVEL` ou `?status=ALUGADO` | Sim |
| GET | `/veiculos/:id` | Consultar veículo | Sim |
| PUT | `/veiculos/:id` | Atualizar veículo | Sim |
| DELETE | `/veiculos/:id` | Excluir veículo sem locações | Sim |
| POST | `/locacoes` | Criar locação | Sim |
| GET | `/locacoes` | Listar locações do usuário autenticado | Sim |
| PATCH | `/locacoes/:id/devolucao` | Registrar devolução e calcular total | Sim |

### Regras principais

- Apenas veículos `DISPONIVEL` podem ser alugados.
- Uma locação muda o veículo para `ALUGADO`; a devolução o torna disponível novamente.
- A data prevista de devolução deve ser futura.
- O total usa dias arredondados para cima, com mínimo de uma diária, multiplicados pelo valor diário.
- Só o usuário que criou a locação pode devolvê-la; uma locação não pode ser devolvida duas vezes.
- Veículos alugados ou que tenham histórico de locação não podem ser excluídos.
- A placa deve seguir o formato brasileiro antigo `ABC-1234` ou Mercosul `ABC1D23`.

## Estrutura

```text
Locadora/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── controllers/
│       ├── lib/
│       ├── middlewares/
│       ├── routes/
│       └── *.test.ts
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        └── services/
```

## Autor

**João Emanuel** — [GitHub](https://github.com/Jaoo-e26)

---

# Locadora — Vehicle Rental Management System

A full-stack application for user authentication, vehicle management, and rental/return workflows. This academic project was built to practice web frameworks, REST APIs, and frontend/backend/database integration.

> **Deployment status:** the frontend is deployed on Vercel at [locadora-gamma-one.vercel.app](https://locadora-gamma-one.vercel.app). The backend requires an external MySQL instance and the `DATABASE_URL` and `JWT_SECRET` environment variables. Database-backed features will not work on the deployed site until those values are configured.

## Features

- User registration and login with JWT authentication.
- Create, view, update, and delete vehicles.
- Validation for license plate, make, model, year, and daily rate.
- Search vehicles by plate, make, or model; filter by availability.
- Create rentals and register returns, including total cost calculation.
- Filter rentals by open and returned status.
- Confirmation before registering a return or deleting a vehicle.
- Responsive UI, mobile navigation, success/error feedback, loading states, and empty states.
- Protected routes; users can only return their own rentals.

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL |
| ORM | Prisma |
| Authentication | JWT and bcryptjs |
| Tests | Vitest |

## Requirements

- Node.js 22.12 or later (recommended: 24 LTS).
- npm.
- MySQL 8, locally or remotely accessible.

## Run locally

### 1. Clone and create the database

```bash
git clone https://github.com/Jaoo-e26/Locadora.git
cd Locadora
```

In MySQL:

```sql
CREATE DATABASE locadora;
```

### 2. Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set your environment-specific values in `backend/.env` (do not commit this file):

```env
PORT=3333
JWT_SECRET="replace-with-a-secret-key"
DATABASE_URL="mysql://username:password@localhost:3306/locadora"
```

Generate the Prisma Client, apply migrations, and start the API:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

The local API is available at `http://localhost:3333`.

### 3. Configure and start the frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite runs at `http://localhost:5173`. By default, the frontend calls the API at `http://localhost:3333`. To use another URL, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3333
```

`VITE_API_URL` is exposed in the browser bundle; do not put secrets in it.

## Tests and checks

Frontend:

```bash
cd frontend
npm test
npm run lint
npm run build
```

Backend:

```bash
cd backend
npm test
npm run build
```

Backend tests cover vehicle validation/normalization and basic API responses that do not require a database. Database-backed tests require a configured MySQL instance.

## API

Except for the health check and authentication routes, endpoints require `Authorization: Bearer <token>`. Login returns the token.

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/saude` | Basic API health check | No |
| POST | `/auth/registro` | Register an account | No |
| POST | `/auth/login` | Log in and receive a JWT | No |
| POST | `/veiculos` | Create a vehicle | Yes |
| GET | `/veiculos` | List vehicles; optional `?status=DISPONIVEL` or `?status=ALUGADO` filter | Yes |
| GET | `/veiculos/:id` | Get a vehicle | Yes |
| PUT | `/veiculos/:id` | Update a vehicle | Yes |
| DELETE | `/veiculos/:id` | Delete a vehicle with no rental history | Yes |
| POST | `/locacoes` | Create a rental | Yes |
| GET | `/locacoes` | List rentals for the authenticated user | Yes |
| PATCH | `/locacoes/:id/devolucao` | Register a return and calculate the total | Yes |

### Main business rules

- Only vehicles with `DISPONIVEL` status can be rented.
- Creating a rental changes the vehicle to `ALUGADO`; returning it makes the vehicle available again.
- The expected return date must be in the future.
- Total cost is the daily rate multiplied by rental days, rounded up with a minimum of one day.
- Only the user who created a rental may return it; a rental cannot be returned twice.
- Rented vehicles and vehicles with rental history cannot be deleted.
- Plates must use the Brazilian legacy format `ABC-1234` or Mercosur format `ABC1D23`.

## Project structure

```text
Locadora/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── controllers/
│       ├── lib/
│       ├── middlewares/
│       ├── routes/
│       └── *.test.ts
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        └── services/
```

## Author

**João Emanuel** — [GitHub](https://github.com/Jaoo-e26)
