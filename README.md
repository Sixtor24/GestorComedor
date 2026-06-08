# Sistema de Gestión de Comedor

Aplicación para la gestión integral de servicios de comedor corporativo: personal, inventario, menús, horarios, registro de comidas y reportes.

## Stack

- **React 18** + TypeScript + Vite
- **TanStack Router** + **TanStack Query** + Zustand
- **Supabase** (Auth + Postgres + RLS)
- **Prisma** (schema y migraciones)
- Tailwind CSS + componentes UI propios

## Inicio rápido (modo demo sin Supabase)

```bash
pnpm install
# En .env.local: VITE_USE_MOCK=true
pnpm dev
```

Credenciales mock:

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| admin | admin | Administrador |
| supervisor | supervisor | Supervisor |

## Conectar Supabase + Prisma

### 1. Crear proyecto Supabase

1. Ve a [supabase.com](https://supabase.com) y crea un proyecto.
2. En **Settings → API**, copia:
   - Project URL → `VITE_SUPABASE_URL`
   - anon public key → `VITE_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY` (solo para seed, nunca en frontend)
3. En **Settings → Database**, copia la connection string:
   - `DATABASE_URL` (pooler, puerto 6543, `?pgbouncer=true`)
   - `DIRECT_URL` (direct, puerto 5432)

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local   # variables VITE_* para el frontend
cp .env.example .env         # DATABASE_URL, DIRECT_URL, SERVICE_ROLE para Prisma/seed
```

Edita `.env.local`:

```env
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
VITE_USE_MOCK=false
```

Edita `.env` (no commitear):

```env
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
```

### 3. Habilitar Auth

En Supabase Dashboard → **Authentication → Providers → Email**: habilitar Email.

### 4. Ejecutar migraciones

```bash
pnpm install
pnpm db:generate
pnpm db:push          # o pnpm db:migrate:dev para migraciones versionadas
```

Luego en el **SQL Editor** de Supabase, ejecuta el contenido de:

`supabase/migrations/20250607000001_rls_and_views.sql`

### 5. Seed de datos demo

```bash
pnpm db:seed
```

Credenciales tras seed:

| Email | Contraseña | Rol |
|-------|------------|-----|
| admin@comedor.local | Admin123! | Administrador |
| supervisor@comedor.local | Supervisor123! | Supervisor |

### 6. Edge Function (opcional, crear usuarios desde admin)

```bash
supabase functions deploy create-user
```

### 7. Iniciar aplicación

```bash
pnpm dev
```

Abre `http://localhost:3000` e inicia sesión con las credenciales del seed.

## Estructura

```
prisma/schema.prisma     → Esquema ER (9 tablas)
prisma/seed.ts           → Datos demo + usuarios Auth
supabase/migrations/     → RLS, vistas, funciones SQL
src/
├── domain/models/       → Entidades TypeScript
├── application/hooks/   → TanStack Query
├── infrastructure/      → Repositorios (mock | supabase)
├── lib/supabase/        → Cliente y tipos
├── components/          → UI reutilizable
└── routes/              → Páginas
```

## Módulos

| Módulo | Ruta | Roles |
|--------|------|-------|
| Dashboard | `/dashboard` | admin, supervisor |
| Horarios | `/admin/schedules` | admin, supervisor |
| Alimentos | `/admin/inventory-food` | admin, supervisor |
| Materiales | `/admin/inventory-materials` | admin, supervisor |
| Menús | `/admin/menus` | consulta: ambos; edición: supervisor |
| Registro diario | `/supervisor/daily-record` | supervisor |
| Reportes | `/supervisor/reports` | admin, supervisor |
| Usuarios | `/admin/users` | admin |
| Personal | `/admin/personal` | admin |
| Panel admin | `/admin/panel` | admin |

## Scripts

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build producción |
| `pnpm db:push` | Sincronizar schema Prisma → Postgres |
| `pnpm db:seed` | Insertar datos demo |
| `pnpm db:generate` | Generar Prisma Client |

## Paleta

- Primary: `#002B5B`
- Accent: `#F97316`
- Tipografía: **Poppins** (400–700)
