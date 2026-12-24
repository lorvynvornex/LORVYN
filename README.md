# LORVYN

**The operating system for modern agencies.**

LORVYN is a full-stack agency operations product concept for digital agencies, design studios and web development teams. It brings client relationships, project delivery, team operations, approvals and finance into one workspace.

Product identity and portfolio project by **VORNEX**.

## Product areas

### Public website
- Home / product overview
- Platform and solutions
- Illustrative pricing
- Resources and about
- Contact inquiry form

### Agency workspace
- Studio overview and metrics
- Projects and project creation
- CRM pipeline and lead creation
- Tasks and status updates
- Calendar
- Clients and client creation
- Team and workload
- Deliverables and approval states
- Finance and invoice creation
- Reports and workspace settings
- Client-facing portal concept

### Backend
- Django 5.2 and Django REST Framework
- JWT authentication and registration
- Workspace membership model
- Workspace-scoped querysets
- Clients, leads, projects, tasks, milestones, deliverables, invoices, time entries, messages and activity records
- Public contact inquiry endpoint
- Seeded demo workspace

## Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, Framer Motion, Lucide |
| Backend | Django 5.2, Django REST Framework |
| Authentication | Simple JWT |
| Database | PostgreSQL in production, SQLite locally |
| Frontend hosting | Cloudflare Pages |
| Backend hosting | EthioDeploy |

## Project structure

```text
LORVYN/
├── web/       # React application
└── api/       # Django REST API
```

## Local development

### Backend

Windows PowerShell:

```powershell
cd F:\Projects\LORVYN\api
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8001
```

API health endpoint:

`http://127.0.0.1:8001/api/health/`

### Frontend

Open a second terminal:

```powershell
cd F:\Projects\LORVYN\web
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

Open:

`http://127.0.0.1:5174`

Set the local API URL in `web/.env.local`:

```env
VITE_API_URL=http://127.0.0.1:8001/api
```

## Demo access

The public demo route initializes the sample workspace and signs in.

- Email: `demo@lorvyn.app`
- Password: `LorvynDemo!2026`

This is a portfolio demo credential. Replace or restrict the demo login before using the deployment for real customers.

## Production deployment

### Backend — EthioDeploy

Set the service root directory to:

`api`

Install command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
python manage.py migrate --noinput && python manage.py collectstatic --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120
```

Environment variables:

- `SECRET_KEY`: unique production secret
- `DEBUG=False`
- `ALLOWED_HOSTS`: API service hostname
- `DATABASE_URL`: PostgreSQL connection URL with SSL
- `CORS_ALLOWED_ORIGINS`: exact Cloudflare Pages origin(s), comma-separated

### Database — PostgreSQL / Neon

Create a PostgreSQL database and set `DATABASE_URL` in EthioDeploy. Do not commit database credentials or production secrets.

### Frontend — Cloudflare Pages

Set the project root directory to:

`web`

Build command:

`npm run build`

Build output directory:

`dist`

Production environment variable:

`VITE_API_URL=https://YOUR-API-HOST/api`

The `web/public/_redirects` file configures the React Router SPA fallback.

## Validation

Frontend:

```powershell
cd F:\Projects\LORVYN\web
npm run build
```

Backend:

```powershell
cd F:\Projects\LORVYN\api
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
```

## Scope and production notes

- Public routes are separate pages, not URL aliases.
- Dashboard and several secondary views contain seeded presentation data. Core project, task, client, lead and invoice API endpoints are implemented.
- Finance records are demo records. No payment gateway or subscription billing is connected.
- File storage, outbound email, calendar synchronization and production monitoring are not configured.
- Before commercial launch, complete a security review, configure production secrets and origins, add rate limiting and email verification, and finish role-level authorization for every operation.

---

© 2026 LORVYN. All rights reserved.

**Made by VORNEX**
