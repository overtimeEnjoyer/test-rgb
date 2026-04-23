# RGB CRM Test Assignment

Full-stack CRUD application for managing clients and deals.

## Stack

- Frontend: Next.js (App Router), TypeScript, Tailwind, shadcn-style components
- Backend: NestJS, Prisma, PostgreSQL, Swagger
- Validation: class-validator, class-transformer

## Implemented Requirements

- Clients CRUD
- Deals CRUD
- `/clients` pagination with metadata (`total`, `page`, `limit`, `totalPages`)
- `/deals` filtering (`status`, `clientId`)
- DTO validation with global `ValidationPipe`
- Prisma relation `Client -> Deal[]` with cascade delete
- Swagger docs at `http://localhost:3000/api/docs`
- Responsive UI tabs: `Clients` and `Deals`

## Extra Improvements

- Edit flow for clients and deals in UI
- Toast notifications for create/update/delete actions
- Error boundary in frontend (`app/error.tsx`)
- Request cancelation for filter race conditions
- Input normalization in backend DTOs

## Run Locally

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run start:dev
```

Backend runs on `http://localhost:3000`.

### 2) Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Frontend runs on `http://localhost:3001` or the next free port.

## Environment

### backend/.env

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rgb_test?schema=public"
PORT=3000
CORS_ORIGIN="http://localhost:3001,http://localhost:3000"
```

### frontend/.env.local

```env
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

## Testing

### Backend e2e

```bash
cd backend
RUN_E2E=true npm run test:e2e
```

Requires a running PostgreSQL and valid `DATABASE_URL`.
