# SEPHÉLIA Orthodox Events

Official web platform for **SEPHÉLIA Orthodox Events** — a premium Ethiopian Orthodox event planning brand (Ethiopia market, international reach).

## Tech Stack

- **Framework**: Next.js (App Router), React, TypeScript (`strict`)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL 16 + Prisma
- **Auth**: Auth.js (`next-auth`)
- **i18n**: `next-intl` (`en`, `am`, `om`)
- **Validation & Forms**: Zod, React Hook Form
- **Media & Communications**: Cloudinary (storage adapter), Resend, Cloudflare Turnstile
- **Testing & Quality**: Vitest, Testing Library, Playwright, ESLint, Prettier, Husky, lint-staged
- **Package Manager**: `pnpm`

---

## Local Setup (Windows & macOS/Linux)

### 1. Prerequisites

- **Node.js** `>= 22` (LTS)
- **pnpm** `9.x` (enable via Corepack or install globally):
  - **Windows (PowerShell)**:
    ```powershell
    corepack enable
    # Or, if corepack lacks write permissions in Program Files:
    corepack enable --install-directory "$env:LOCALAPPDATA\pnpm-bin" pnpm
    $env:Path = "$env:LOCALAPPDATA\pnpm-bin;" + $env:Path
    ```
  - **macOS / Linux**:
    ```bash
    corepack enable
    ```
- **Docker Desktop** (for local PostgreSQL 16) — or a managed PostgreSQL 16 database (see below).

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env.local
  ```
- **macOS / Linux**:
  ```bash
  cp .env.example .env.local
  ```

Generate a secure `AUTH_SECRET`:

- **Windows (PowerShell)**:
  ```powershell
  [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
  ```
- **macOS / Linux**:
  ```bash
  openssl rand -base64 32
  ```

### 4. Start the Database

#### Option A: Local PostgreSQL 16 via Docker Compose

```bash
docker compose up -d
```

The default `DATABASE_URL` in `.env.example` matches `docker-compose.yml`:

```
postgresql://sephelia:sephelia_dev_password@localhost:5432/sephelia_dev?schema=public
```

#### Option B: Managed PostgreSQL Database (Alternative)

If you prefer not to run Docker locally, provision a PostgreSQL 16 database on a managed provider (such as **Neon**, **Supabase**, **Railway**, or **AWS RDS**) and set `DATABASE_URL` in `.env.local` to your provider's connection string (with `?sslmode=require` if required by your provider).

### 5. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `pnpm dev`          | Start Next.js development server               |
| `pnpm build`        | Build production bundle                        |
| `pnpm start`        | Start production server                        |
| `pnpm lint`         | Run ESLint                                     |
| `pnpm typecheck`    | Run TypeScript compiler check (`tsc --noEmit`) |
| `pnpm test`         | Run Vitest unit tests                          |
| `pnpm test:e2e`     | Run Playwright end-to-end tests                |
| `pnpm check`        | Run `lint`, `typecheck`, and `test`            |
| `pnpm format`       | Format codebase with Prettier                  |
| `pnpm format:check` | Check formatting with Prettier                 |
