# 💰 FinanceTracker — Personal Financial Tracking Application

A full-stack financial tracking SPA built with **Next.js**, **TypeScript**, **Supabase (PostgreSQL)**, and **MVC architecture**. Track income, expenses, and visualize your financial health with interactive charts.

![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)
![MVC](https://img.shields.io/badge/Architecture-MVC-purple)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A **Supabase** project ([create one free](https://supabase.com))

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd finance-tracker
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=a_secure_random_string_at_least_32_chars
```

> ⚠️ **Never commit `.env.local`** — it's already in `.gitignore`.

### 3. Set Up the Database

1. Open your Supabase Dashboard → **SQL Editor**
2. Paste the contents of [`seed.sql`](./seed.sql) and run it
3. This creates all tables, indexes, default categories, and sample data

### 4. Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can log in with:
- **Username:** `demo`
- **Password:** `demo123`

Or register a new account.

---

## 🏗️ Architecture — MVC Pattern

The backend follows strict **Model–View–Controller** separation:

```
Request → Route Handler → Controller → Model → Supabase
                              ↑
                        Business Logic
```

| Layer | Role | Location |
|-------|------|----------|
| **Model** | Raw DB queries only. No `if/else` business logic. | `models/` |
| **Controller** | Business logic, validation, rule enforcement. No direct DB access. | `controllers/` |
| **Route** | Thin HTTP glue — parse request, call controller, return response. | `app/api/` |
| **View** | React components rendering UI. No business logic. | `app/` + `components/` |

### Enforced Rules

- ✅ Models only call Supabase
- ✅ Controllers only call Models
- ✅ Routes only call Controllers
- ✅ Components only call `/api` endpoints
- ❌ No layer skips another
- ❌ No `.js` or `.jsx` files — TypeScript everywhere (`strict: true`)
- ❌ No `any` types — all interfaces in `types/index.ts`

---

## 📦 Project Structure

```
finance-tracker/
├── app/                              ← VIEW layer (Next.js pages + API)
│   ├── page.tsx                      # Dashboard SPA (auth-guarded)
│   ├── login/page.tsx                # Login / Register page
│   ├── layout.tsx                    # Root layout + fonts
│   ├── globals.css                   # Full design system
│   └── api/                          ← Thin route handlers
│       ├── auth/
│       │   ├── register/route.ts     # POST → AuthController.register()
│       │   └── login/route.ts        # POST → AuthController.login()
│       ├── transactions/
│       │   ├── route.ts              # GET/POST → TransactionController
│       │   └── [id]/route.ts         # DELETE → TransactionController.remove()
│       ├── categories/
│       │   └── route.ts              # GET/POST → CategoryController
│       └── dashboard/
│           └── route.ts              # GET → DashboardController.getSummary()
│
├── controllers/                      ← CONTROLLER layer
│   ├── AuthController.ts             # register, login
│   ├── TransactionController.ts      # list, create, remove
│   ├── CategoryController.ts         # list, create
│   └── DashboardController.ts        # getSummary (parallel queries)
│
├── models/                           ← MODEL layer
│   ├── UserModel.ts                  # findByUsername, create
│   ├── TransactionModel.ts           # findAllByUser, create, deleteById
│   ├── CategoryModel.ts              # findAll, findById, findByNameAndType, create
│   └── DashboardModel.ts             # aggregateTotals, groupByCategory, groupByPeriod
│
├── components/                       ← VIEW layer (React components)
│   ├── Auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── Dashboard/
│   │   ├── SummaryCards.tsx
│   │   ├── CategoryChart.tsx
│   │   └── TimelineChart.tsx
│   └── Transactions/
│       ├── TransactionList.tsx
│       ├── TransactionForm.tsx
│       └── FilterBar.tsx
│
├── lib/                              ← Shared utilities
│   ├── supabase.ts                   # Supabase clients (anon + admin)
│   ├── auth.ts                       # hash, verify, sign/verify JWT
│   └── requireAuth.ts               # Route auth middleware
│
├── types/
│   └── index.ts                      # ALL TypeScript interfaces
│
├── seed.sql                          # Database schema + seed data
├── .env.example                      # Environment template
├── tsconfig.json                     # strict: true
└── package.json
```

---

## 🗃️ Database Schema

### Design Decisions

1. **UUID primary keys** — safer than sequential integers for public-facing IDs
2. **Cascade delete on users** — deleting a user removes all their transactions
3. **Separate `categories` table** — normalized design prevents category duplication and enables custom categories
4. **`numeric(12,2)` for amounts** — avoids floating-point precision issues inherent to `float`/`double`
5. **`salt` column** — stored for auditability and future algorithm migration, even though bcrypt embeds it in the hash
6. **Check constraints** — `type` is enforced at DB level to only allow `income`/`expense`

### Tables

#### `users`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, auto-generated |
| `username` | `text` | UNIQUE, NOT NULL |
| `password_hash` | `text` | NOT NULL |
| `salt` | `text` | NOT NULL |
| `created_at` | `timestamptz` | DEFAULT now() |

#### `categories`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, auto-generated |
| `name` | `text` | NOT NULL |
| `type` | `text` | CHECK: `income` or `expense` |
| `is_custom` | `boolean` | DEFAULT false |
| `created_at` | `timestamptz` | DEFAULT now() |

#### `transactions`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, auto-generated |
| `user_id` | `uuid` | FK → `users.id`, CASCADE DELETE |
| `amount` | `numeric(12,2)` | NOT NULL, CHECK > 0 |
| `type` | `text` | CHECK: `income` or `expense` |
| `category_id` | `uuid` | FK → `categories.id` |
| `date` | `date` | NOT NULL |
| `note` | `text` | Nullable |
| `created_at` | `timestamptz` | DEFAULT now() |

### ER Relationship

```
users 1──────∞ transactions ∞──────1 categories
```

---

## 🔌 API Reference

### Authentication

| Method | Path | Auth | Request Body | Response |
|--------|------|------|-------------|----------|
| `POST` | `/api/auth/register` | ❌ | `{ username, password }` | `201` — `{ data: { token, user } }` |
| `POST` | `/api/auth/login` | ❌ | `{ username, password }` | `200` — `{ data: { token, user } }` |

> Login returns the same generic error (`"Invalid username or password"`) for both "user not found" and "wrong password" — never reveals which failed.

### Transactions

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/transactions` | ✅ | List transactions. Query params: `type`, `category`, `from`, `to` |
| `POST` | `/api/transactions` | ✅ | Create transaction. Body: `{ amount, type, category_id, date, note? }` |
| `DELETE` | `/api/transactions/[id]` | ✅ | Delete transaction by ID (ownership-scoped) |

### Categories

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/categories` | ✅ | List all categories |
| `POST` | `/api/categories` | ✅ | Create custom category. Body: `{ name, type }` |

### Dashboard

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/dashboard` | ✅ | Aggregated data. Query params: `from`, `to`, `type`, `category` |

**Dashboard response shape:**
```json
{
  "data": {
    "totalIncome": 123500.00,
    "totalExpenses": 45680.00,
    "netBalance": 77820.00,
    "categoryBreakdown": [
      { "categoryId": "...", "categoryName": "Salaries", "total": 24500, "type": "expense" }
    ],
    "timeline": [
      { "period": "2026-01", "income": 65000, "expense": 13300 }
    ],
    "recentTransactions": [ ... ]
  }
}
```

All protected endpoints require: `Authorization: Bearer <JWT token>`. A `401` response means the token is missing, invalid, or expired.

---

## 🛠️ Tech Stack & Reasoning

| Technology | Why |
|-----------|-----|
| **Next.js (App Router)** | Full-stack React framework with built-in API routes, server components, and file-based routing |
| **TypeScript (strict)** | Compile-time type safety across the entire stack, eliminating runtime type errors |
| **Supabase (PostgreSQL)** | Managed PostgreSQL with realtime capabilities, auto-generated APIs, and JS client |
| **bcryptjs** | Pure JS bcrypt implementation — no native bindings needed, works in Next.js API routes |
| **jsonwebtoken** | Industry-standard JWT signing/verification for stateless auth |
| **Recharts** | React-native charting library with composable components and smooth animations |
| **Tailwind CSS** | Utility-first CSS for rapid, responsive styling with custom dark theme |
| **MVC Architecture** | Clear separation of concerns — testable, maintainable, and auditable code layers |

---

## 🔐 Auth Flow

1. **Register**: Username + password → bcrypt hash (cost 12) → store in `users` → issue JWT
2. **Login**: Verify credentials via `bcrypt.compare` → issue JWT (7-day expiry)
3. **Protected routes**: `requireAuth()` middleware extracts Bearer token, verifies JWT, returns `userId`
4. **Frontend**: JWT stored in `localStorage`, attached as `Authorization` header on every API call
5. **Logout**: Clear token from storage, redirect to login
6. **Auto-logout**: Any `401` response clears token and redirects

---

## ⚠️ Known Limitations & Future Improvements

1. **No refresh tokens** — JWT expires after 7 days with no silent renewal
2. **localStorage for tokens** — HttpOnly cookies would be more secure against XSS
3. **No edit transaction** — only add/delete is implemented (update could be added)
4. **No pagination** — transaction list loads all results (should paginate for large datasets)
5. **No RLS policies** — security relies on application-level checks, not Supabase RLS
6. **No unit tests** — controllers and models should have test coverage
7. **Demo user hash** — the seed SQL contains a pre-computed bcrypt hash that may not match across all environments; register a fresh user if login fails

---

## 📄 License

This project is for educational and assessment purposes.
