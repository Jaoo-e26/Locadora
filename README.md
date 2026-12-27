# Locadora

Sistema de aluguel de veículos desenvolvido com Node.js, Express e React.

## Funcionalidades

- Cadastro e login de usuários (JWT)
- Cadastro de veículos com placa, marca, modelo, ano e valor da diária
- Edição e exclusão de veículos (com confirmação)
- Pesquisa e filtros por status (disponível/alugado)
- Validação de campos de formulário com mensagens claras
- Criação de locações e registro de devolução
- Listagem de locações com filtros (todas/abertas/devolvidas)
- Estados de carregamento, telas vazias e mensagens de sucesso/erro

## Tecnologias

- **Backend**: Node.js, Express, TypeScript, Prisma, MySQL
- **Frontend**: React, Vite, TypeScript
- **Testes**: Vitest, React Testing Library, GitHub Actions

---

# Locadora (EN)

Vehicle rental system built with Node.js, Express and React.

## Features

- User registration and login (JWT)
- Vehicle management: plate, brand, model, year and daily rate
- Vehicle edit and delete (with confirmation)
- Search and status filters (available/rented)
- Form field validation with clear messages
- Rental creation and return registration
- Rental listing with filters (all/open/returned)
- Loading states, empty screens and success/error messages

## Technologies

- **Backend**: Node.js, Express, TypeScript, Prisma, MySQL
- **Frontend**: React, Vite, TypeScript
- **Tests**: Vitest, React Testing Library, GitHub Actions

## API

### Autenticação

- `POST /auth/cadastro` — cadastrar usuário
- `POST /auth/login` — login

### Veículos

- `GET /veiculos` — listar veículos
- `GET /veiculos/:id` — buscar veículo
- `POST /veiculos` — cadastrar veículo (auth)
- `PUT /veiculos/:id` — editar veículo (auth)
- `DELETE /veiculos/:id` — excluir veículo (auth)

### Locações

- `GET /locacoes` — listar locações (auth)
- `POST /locacoes` — criar locação (auth)
- `PATCH /locacoes/:id/devolucao` — registrar devolução (auth)

## Frontend

Defina a variável `VITE_API_URL` apontando para a URL do backend.

## Testes

```bash
# Frontend
cd frontend
npm install
npm test

# Backend
cd backend
npm install
npm test
```

Os testes rodam automaticamente via GitHub Actions a cada push/pull request para a branch `main`.
