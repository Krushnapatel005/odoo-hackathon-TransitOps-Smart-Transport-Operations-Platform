# TransitOps Database

## Overview

This folder contains the **SQLite database file** for the TransitOps application.

| File | Description |
|------|-------------|
| `transitops.db` | Main SQLite database file (managed by Prisma ORM) |

---

## Database Name: `transitops`

The database is an embedded SQLite file — it does **not** require a separate server process.  
It is managed via [Prisma ORM](https://www.prisma.io/) and the schema lives in `../prisma/schema.prisma`.

---

## Tables / Models

| Table | Description |
|-------|-------------|
| `User` | Application users with roles (Fleet Manager, Dispatcher, Safety Officer, Financial Analyst) |
| `Vehicle` | Fleet vehicles with status, capacity, fuel efficiency |
| `Driver` | Registered drivers with license, safety rating, status |
| `Trip` | Trips linking vehicles and drivers, with progress tracking |
| `MaintenanceLog` | Scheduled and completed maintenance records per vehicle |
| `FuelLog` | Fuel fill-up records per vehicle |
| `ExpenseLog` | Miscellaneous and toll expenses per vehicle |

---

## Common Commands

Run from the `backend/` directory:

```bash
# Generate Prisma client (after schema changes)
npm run db:generate

# Apply new migrations to transitops.db
npm run db:migrate

# Seed the database with sample data
npm run db:seed

# Open Prisma Studio (visual DB browser in browser)
npm run db:studio
```

---

## Connection String

The database URL is configured in `backend/.env`:

```
DATABASE_URL="file:../database/transitops.db"
```

Prisma resolves this path **relative to the `prisma/` directory**, so the actual path is:
`backend/database/transitops.db`

---

## ⚠️ Do Not Commit to Git

The `transitops.db` file should be added to `.gitignore` to avoid committing sensitive data.
Only commit the schema and migrations.
